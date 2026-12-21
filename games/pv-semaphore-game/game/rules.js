// PV 协同实验室 — 纯规则引擎（浏览器与 headless 共用，无 DOM / 时钟依赖）
// 生产者-消费者经典同步问题：三信号量 empty/full/mutex，玩家为当前活动进程
// 选择下一条 PV 指令。引擎严格执行标准 PV 语义（含阻塞/唤醒/互斥/死锁检测），
// 并内建"标准解"基线与随机基线。规则语义来自操作系统教材与软考考纲（见 domain.source.txt）。
(() => {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const otherOf = (p) => (p === 'producer' ? 'consumer' : 'producer');

  // 三档难度：缓冲区容量、目标产品数、允许的失误数、步数上限
  const LEVELS = [
    { capacity: 2, target: 3, maxMistakes: 2, slack: 6 },
    { capacity: 3, target: 4, maxMistakes: 1, slack: 5 },
    { capacity: 4, target: 5, maxMistakes: 0, slack: 4 },
  ];
  const DEFAULT_TIER = 1;

  // 标准解：每个进程的程序计数器 pc=0..4 对应一条指令，pc=5 表示完成一轮
  const PROGRAM = {
    producer: ['P-empty', 'P-mutex', 'put', 'V-mutex', 'V-full'],
    consumer: ['P-full', 'P-mutex', 'get', 'V-mutex', 'V-empty'],
  };
  const PROGRAM_CN = {
    producer: ['P(empty)', 'P(mutex)', '放入产品', 'V(mutex)', 'V(full)'],
    consumer: ['P(full)', 'P(mutex)', '取出产品', 'V(mutex)', 'V(empty)'],
  };

  // 每个正确指令的"混淆项"——软考高频易混点，干扰项聚焦这些对比
  const DISTRACTORS = {
    'P-empty': ['P-full', 'P-mutex', 'V-empty', 'V-full'],
    'P-full': ['P-empty', 'P-mutex', 'V-full', 'V-empty'],
    'P-mutex': ['P-empty', 'P-full', 'V-mutex', 'get'],
    'put': ['get', 'V-mutex', 'V-full', 'P-mutex'],
    'get': ['put', 'V-mutex', 'V-empty', 'P-mutex'],
    'V-mutex': ['P-mutex', 'V-full', 'V-empty', 'put'],
    'V-full': ['V-empty', 'V-mutex', 'P-full', 'get'],
    'V-empty': ['V-full', 'V-mutex', 'P-empty', 'put'],
  };

  // 确定性的候选洗牌：同一 seed+steps 永远得到同一组候选，保证 snapshot/restore 一致
  function shuffleDeterministic(arr, seed, steps) {
    let word = (Math.imul((seed >>> 0) ^ (steps + 1), 2654435761) ^ 0x9e3779b9) >>> 0;
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      word = (Math.imul(word, 1664525) + 1013904223) >>> 0;
      const j = word % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // 当前可选指令集合（正确项 + 3 个混淆项），每个状态恰好 4 个候选
  function candidateOps(S) {
    const pc = S.pc[S.active];
    const correct = PROGRAM[S.active][pc];
    const pool = DISTRACTORS[correct];
    const rot = S.steps % pool.length;
    const distract = [0, 1, 2].map((k) => pool[(rot + k) % pool.length]);
    return shuffleDeterministic([correct, ...distract], S.seed, S.steps);
  }

  const isBlocked = (S, who) => (who === 'producer' ? S.waitProducer : S.waitConsumer) !== null;
  // 进程只有在「计数达标」且「当前轮次已走完(pc=0)」时才算真正完成。
  // 注意：不能仅凭产量计数判定完成——生产者 put 完就达标，但还欠 V(mutex)/V(full)，
  // 若此时停止调度会把它留在临界区，消费者将永远拿不到锁 → 死锁。
  const done = (S, who) => {
    const cnt = who === 'producer' ? S.produced : S.consumed;
    return cnt >= S.target && S.pc[who] === 0;
  };

  function initial(seed, tier, salt) {
    const L = LEVELS[clamp(tier, 0, LEVELS.length - 1)];
    const maxSteps = L.target * 10 + L.slack; // 每个产品标准解需 producer 5 步 + consumer 5 步
    void salt;
    return {
      seed, tier, tierSpec: clone(L),
      capacity: L.capacity, target: L.target, maxMistakes: L.maxMistakes,
      maxSteps,
      empty: L.capacity, full: 0, mutex: 1, // 三个信号量：空槽/产品/互斥
      buffer: [],                            // 缓冲区中的产品序号
      produced: 0, consumed: 0,
      pc: { producer: 0, consumer: 0 },      // 各进程程序计数器
      active: 'producer',                    // 当前活动进程
      waitProducer: null, waitConsumer: null,// 阻塞在哪个信号量
      inCritical: null,                      // 持有 mutex 的进程
      steps: 0, mistakes: 0, violations: 0,
      deadlock: false, wakeups: 0,
      wrongOp: '', last: '', notice: '', noticeKind: '',
      log: [], events: [],
    };
  }

  // ---- PV 语义原语 ----------------------------------------------------------
  // P(S)：S=S-1；若 S<0 进程阻塞在 S 上（pc 不前进），否则 pc 前进。
  function pOp(S, who, sem) {
    S[sem] -= 1;
    if (S[sem] < 0) {
      if (who === 'producer') S.waitProducer = sem;
      else S.waitConsumer = sem;
      return { blocked: true };
    }
    if (sem === 'mutex') S.inCritical = who;
    S.pc[who] += 1;
    return { blocked: false };
  }

  // 唤醒一个等待 sem 的进程；返回被唤醒的进程名（用于 mutex 锁移交）
  function wakeOne(S, sem) {
    for (const who of ['producer', 'consumer']) {
      const key = who === 'producer' ? 'waitProducer' : 'waitConsumer';
      if (S[key] === sem) {
        S[key] = null;
        S.pc[who] += 1; // 该进程的 P 操作完成，进入下一条指令
        S.wakeups += 1;
        return who;
      }
    }
    return null;
  }

  // V(S)：S=S+1；若 S<=0 说明有进程在等待，唤醒一个。
  function vOp(S, who, sem) {
    S[sem] += 1;
    const woke = wakeOne(S, sem);
    if (sem === 'mutex') S.inCritical = woke; // 释放互斥锁；若有等待者则移交给它
    S.pc[who] += 1;
    return { woke };
  }

  function put(S, who) {
    // 只有在临界区、且 pc 位于标准位置才合法；否则记为互斥/顺序违规
    if (S.pc[who] !== 2 || S.inCritical !== who) S.violations += 1;
    if (S.buffer.length < S.capacity) {
      S.buffer.push(S.produced + 1);
      S.produced += 1;
    } else {
      S.violations += 1; // 缓冲区溢出（正常由 P(empty) 保证不会发生）
    }
    S.pc[who] += 1;
  }

  function get(S, who) {
    if (S.pc[who] !== 2 || S.inCritical !== who) S.violations += 1;
    if (S.buffer.length > 0) {
      S.buffer.shift();
      S.consumed += 1;
    } else {
      S.violations += 1; // 下溢（正常由 P(full) 保证不会发生）
    }
    S.pc[who] += 1;
  }

  function execute(S, who, op) {
    switch (op) {
      case 'P-empty': return pOp(S, who, 'empty');
      case 'P-full': return pOp(S, who, 'full');
      case 'P-mutex': return pOp(S, who, 'mutex');
      case 'V-mutex': return vOp(S, who, 'mutex');
      case 'V-full': return vOp(S, who, 'full');
      case 'V-empty': return vOp(S, who, 'empty');
      case 'put': return put(S, who);
      case 'get': return get(S, who);
      default: return {};
    }
  }

  // 选错指令时的教学反馈：解释当前位置该做什么、为什么
  function feedback(S, who, wrong, correct) {
    const whoCn = who === 'producer' ? '生产者' : '消费者';
    const pc = S.pc[who];
    const expect = PROGRAM_CN[who][pc];
    let why = '';
    if (pc === 0) {
      why = who === 'producer'
        ? '生产者第一步必须 P(empty) 申请空槽——先用同步信号量确认有空位，不能先碰互斥锁，否则缓冲区满时会抱着锁等待，造成死锁。'
        : '消费者第一步必须 P(full) 申请产品——先确认有产品可消费，不能先碰互斥锁。';
    } else if (pc === 1) {
      why = '同步信号量确认资源后，才用 P(mutex) 进入临界区，保证同一时刻只有一个进程访问缓冲区。';
    } else if (pc === 2) {
      why = who === 'producer' ? '此时已在临界区，执行「放入产品」，把产品写入缓冲区。' : '此时已在临界区，执行「取出产品」，从缓冲区取走一个产品。';
    } else if (pc === 3) {
      why = '访问完缓冲区要用 V(mutex) 释放互斥锁，让另一个进程有机会进入临界区。';
    } else if (pc === 4) {
      why = who === 'producer'
        ? '最后用 V(full) 通知消费者「多了一个产品」——同步信号量的 V 要和开头 P(empty) 配对。'
        : '最后用 V(empty) 通知生产者「多了一个空槽」——同步信号量的 V 要和开头 P(full) 配对。';
    }
    return `${whoCn}此刻应选 ${expect}，你选了 ${wrong}。${why}`;
  }

  // 归一化：切换活动进程、检测死锁
  function normalize(S) {
    const curOk = !isBlocked(S, S.active) && !done(S, S.active);
    if (!curOk) {
      const other = otherOf(S.active);
      if (!isBlocked(S, other) && !done(S, other)) S.active = other;
    }
    const pOk = !isBlocked(S, 'producer') && !done(S, 'producer');
    const cOk = !isBlocked(S, 'consumer') && !done(S, 'consumer');
    if (!pOk && !cOk && S.consumed < S.target) S.deadlock = true;
  }

  function outcome(S) {
    if (S.deadlock || S.violations > 0 || S.mistakes > S.maxMistakes || S.steps >= S.maxSteps) return 'lost';
    // 胜利=消费达标且两个进程都走完当前轮次(pc=0)。这样最后一轮的 V(mutex)/V(empty)
    // 也会执行，信号量恰好归位（mutex=1, empty+full=capacity），语义更严谨。
    if (S.consumed >= S.target && S.pc.producer === 0 && S.pc.consumer === 0 &&
        !isBlocked(S, 'producer') && !isBlocked(S, 'consumer')) return 'won';
    return 'playing';
  }

  function status(S) { return outcome(S); }

  function register(game) {
    window.GAME_RULES = {
      ...game, status,
      LEVELS, DEFAULT_TIER, PROGRAM, PROGRAM_CN, DISTRACTORS,
      config: { levels: LEVELS },
      init(seed, tools) {
        void tools;
        const salt = (seed >>> 0) || 1;
        return game.start(initial(seed, DEFAULT_TIER, salt));
      },
      // 细粒度进度：每执行一条正确指令（pc 推进或计数增长）都会上升，wait 不动。
      // 验证器的 informed 搜索靠 progress 做贪心，稀疏进度会让它分不清正确指令与等待。
      progress(S) {
        const doneOps = S.consumed * 5 + S.produced * 5 + S.pc.producer + S.pc.consumer;
        return clamp(doneOps / (S.target * 10), 0, 1);
      },
      env: {
        observe: game.observe,
        task({ difficulty }, random) {
          return {
            tier: clamp(difficulty, 0, LEVELS.length - 1),
            salt: 1 + Math.floor(random() * 9973),
          };
        },
        setup(S, task) {
          const spec = task.spec || task;
          const tier = clamp(spec.tier ?? 0, 0, LEVELS.length - 1);
          Object.assign(S, game.start(initial(S.seed, tier, spec.salt || 1)));
        },
        verify(S) {
          const o = outcome(S);
          return {
            success: o === 'won', outcome: o,
            score: S.target - S.consumed, // 越小越好：剩余未完成产品数
            metrics: {
              produced: S.produced, consumed: S.consumed, target: S.target,
              steps: S.steps, mistakes: S.mistakes, violations: S.violations,
              wakeups: S.wakeups, deadlock: S.deadlock, maxMistakes: S.maxMistakes,
            },
          };
        },
        counterfactual(S) {
          // 改变私有 RNG 与日志，不改变玩家可见状态
          return [{ ...clone(S), _rng: (S._rng ^ 0x85ebca6b) >>> 0, log: [], notice: '', events: [] }];
        },
      },
      // 便捷导出，供 UI / 基线 / 测试脚本使用
      candidateOps, PROGRAM, PROGRAM_CN, DISTRACTORS, initial, outcome,
    };
  }

  register({
    structureParameters: () => ({ K2: { order: true } }),
    setStructureParameter(id, key, value) {
      if (id !== 'K2' || key !== 'order' || value !== true) throw new Error('Invalid witness parameter');
    },
    start(S) { return S; },
    alternate(S) { return { ...clone(S), _rng: (S._rng ^ 1) >>> 0 }; },
    actions(S) {
      if (outcome(S) !== 'playing') return [];
      const choices = candidateOps(S).map((op) => ({
        id: 'op:' + op,
        type: op.startsWith('P-') ? 'wait' : op.startsWith('V-') ? 'signal' : 'access',
        label: op,
      }));
      // 验证器契约：每个状态恰好一个 idle 动作，供挂机/基线回放推进。
      // idle = 真正的「等待」：消耗一步但不推进任何进程，最终步数超限而失败，
      // 保证「做事才有回报」（doing nothing must not win）。
      choices.push({ id: 'wait', type: 'idle', idle: true, label: 'wait', hint: 'do-nothing' });
      return choices;
    },
    tags(S, a) {
      // 消极等待标记为违规：informed 搜索会过滤掉它，只保留真正推进的指令；
      // 独立前缀 pass: 避免干扰 K1/K2/K3 的 misconception 断言。
      if (a.id === 'wait') return ['pass:violate'];
      const op = a.id.slice(3);
      const correct = PROGRAM[S.active][S.pc[S.active]];
      if (op === correct) return ['K2:follow'];
      if (S.pc[S.active] === 0 && (op === 'P-mutex' || op === 'V-mutex')) return ['K1:violate'];
      if ((op.startsWith('P-') && correct.startsWith('V-')) || (op.startsWith('V-') && correct.startsWith('P-'))) return ['K3:violate'];
      return ['K2:violate'];
    },
    phase(S) {
      if (S.consumed === 0 && S.steps < 4) return 'opening';
      if (S.full > 0 || isBlocked(S, 'producer') || isBlocked(S, 'consumer')) return 'contention';
      return 'steady';
    },
    observe(S) {
      return {
        empty: S.empty, full: S.full, mutex: S.mutex,
        buffer: clone(S.buffer), capacity: S.capacity,
        produced: S.produced, consumed: S.consumed, target: S.target,
        active: S.active, pc: clone(S.pc),
        waitProducer: S.waitProducer, waitConsumer: S.waitConsumer,
        inCritical: S.inCritical, steps: S.steps, maxSteps: S.maxSteps,
        mistakes: S.mistakes, maxMistakes: S.maxMistakes, violations: S.violations,
        candidates: candidateOps(S), notice: S.notice, wrongOp: S.wrongOp,
        deadlock: S.deadlock,
      };
    },
    apply(S, a) {
      if (outcome(S) !== 'playing') return;
      // idle「等待」：只消耗一步，不改变任何进程/信号量状态，不计入失误。
      // 挂机将耗尽步数上限而失败，但不会触发语义违规或死锁。
      if (a.id === 'wait') {
        S.steps += 1;
        S.last = 'wait';
        S.notice = null;
        S.noticeKind = '';
        S.events = ['wait'];
        normalize(S);
        return;
      }
      const who = S.active;
      const correct = PROGRAM[who][S.pc[who]];
      const op = a.id.slice(3);
      const wrong = op !== correct;

      S.steps += 1;
      if (wrong) {
        S.mistakes += 1;
        S.wrongOp = op;
      } else {
        S.wrongOp = '';
      }

      const beforePc = S.pc[who];
      const r = execute(S, who, op);

      // 结构化反馈（语言无关）；由 shell 按 locale 渲染成文字
      S.notice = {
        who, op, beforePc, wrong, expected: correct,
        blocked: Boolean(r && r.blocked), woke: r && r.woke ? r.woke : null,
      };
      S.noticeKind = wrong ? 'wrong' : (r && r.blocked) ? 'block' : (r && r.woke) ? 'wake' : 'ok';

      // 一轮完成（pc=5）→ 复位并轮转活动进程
      if (S.pc[who] >= 5) {
        S.pc[who] = 0;
        S.active = otherOf(who);
      }
      S.last = op;
      normalize(S);
      S.events = [op];
    },
  });
})();
