// 页面置换实验室 — 纯规则引擎（浏览器与 headless 共用，无 DOM / 时钟依赖）
// 每次访问一个页面：命中则自动推进；缺页且有空帧则自动装入；缺页且帧满时，
// 玩家必须选择淘汰哪一帧。规则用真实 OS 页面置换语义结算，并内建 OPT / LRU / FIFO 基线。
(() => {
  const EMPTY = -1;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const clone = (v) => JSON.parse(JSON.stringify(v));

  // 三档难度：页框数与序列长度递增
  const LEVELS = [
    { frames: 3, len: 18, pages: 5 },
    { frames: 4, len: 26, pages: 7 },
    { frames: 5, len: 34, pages: 9 },
  ];
  const DEFAULT_TIER = 1;

  // 由种子生成"工作集轮转"序列：在若干页面间循环，周期性切换工作集。
  // 这种结构能真实区分 OPT / LRU / FIFO：早期装入的页会被反复用到，
  // FIFO 因盲目淘汰最早装入的页而多缺页；随机淘汰代价更大；OPT 理论最优。
  function makeSequence(random, len, pages, salt) {
    let word = (Math.imul((salt | 1) >>> 0, 2654435761) ^ 0x9e3779b9) >>> 0;
    const rand = () => {
      word = (Math.imul(word, 1664525) + 1013904223) >>> 0;
      return word / 4294967296;
    };
    void random;
    const seq = [];
    const cycleLen = 2 + Math.floor(rand() * 2);   // 每轮工作集大小 2~3
    let base = Math.floor(rand() * pages);         // 起始页
    while (seq.length < len) {
      // 一个工作集：连续访问 cycleLen 个页（可能重复），形成一个"热点区间"
      const set = [];
      for (let k = 0; k < cycleLen; k++) set.push((base + k) % pages);
      const reps = 1 + Math.floor(rand() * 2); // 该工作集重复 1~2 遍
      for (let r = 0; r < reps && seq.length < len; r++) {
        for (const p of set) {
          if (seq.length >= len) break;
          seq.push(p);
        }
      }
      // 切换到新工作集（与上一组部分重叠，制造 FIFO 易错的"旧页复用"）
      base = (base + cycleLen + 1 - Math.floor(rand() * 2) + pages) % pages;
    }
    return seq.slice(0, len);
  }

  // 给定访问序列与页框数，模拟某算法的缺页次数
  function simulateFaults(seq, frameCount, policy) {
    const frames = Array(frameCount).fill(EMPTY);
    const loadedAt = Array(frameCount).fill(-1);
    const lastUsed = Array(frameCount).fill(-1);
    let faults = 0;
    for (let i = 0; i < seq.length; i++) {
      const p = seq[i];
      let idx = frames.indexOf(p);
      if (idx >= 0) { lastUsed[idx] = i; continue; }
      faults++;
      let slot = frames.indexOf(EMPTY);
      if (slot < 0) {
        if (policy === 'FIFO') {
          slot = 0;
          for (let k = 1; k < frameCount; k++) if (loadedAt[k] < loadedAt[slot]) slot = k;
        } else if (policy === 'LRU') {
          slot = 0;
          for (let k = 1; k < frameCount; k++) if (lastUsed[k] < lastUsed[slot]) slot = k;
        } else { // OPT：淘汰未来最晚使用、或以后永不使用的页
          let bestNext = -1, bestSlot = 0;
          for (let k = 0; k < frameCount; k++) {
            let next = Infinity;
            for (let j = i + 1; j < seq.length; j++) { if (seq[j] === frames[k]) { next = j; break; } }
            const score = next === Infinity ? 1e9 : next; // 永不使用 → 最该淘汰
            if (score > bestNext) { bestNext = score; bestSlot = k; }
          }
          slot = bestSlot;
        }
      }
      frames[slot] = p; loadedAt[slot] = i; lastUsed[slot] = i;
    }
    return faults;
  }

  // 当前帧中，OPT 视角下最该淘汰的帧下标（用于知识标签与判定）
  function optVictim(S) {
    let bestNext = -1, bestSlot = 0;
    for (let k = 0; k < S.frames.length; k++) {
      let next = Infinity;
      for (let j = S.i + 1; j < S.seq.length; j++) { if (S.seq[j] === S.frames[k]) { next = j; break; } }
      const score = next === Infinity ? 1e9 : next;
      if (score > bestNext) { bestNext = score; bestSlot = k; }
    }
    return bestSlot;
  }

  function result(S, notice) {
    S.last = notice;
    S.notice = notice;
    S.events = [notice];
  }

  function initial(seed, tier, salt) {
    const L = LEVELS[clamp(tier, 0, LEVELS.length - 1)];
    const seq = makeSequence(null, L.len, L.pages, salt);
    const optFaults = simulateFaults(seq, L.frames, 'OPT');
    const lruFaults = simulateFaults(seq, L.frames, 'LRU');
    const fifoFaults = simulateFaults(seq, L.frames, 'FIFO');
    return {
      seed, tier, salt, seq, frameCount: L.frames,
      i: 0, frames: Array(L.frames).fill(EMPTY),
      loadedAt: Array(L.frames).fill(-1), lastUsed: Array(L.frames).fill(-1),
      faults: 0, hits: 0, correct: 0, decisions: 0,
      optFaults, lruFaults, fifoFaults,
      target: optFaults, // 达标线：达到 OPT 理论最优（严格；随机/朴素策略大概率不达标）
      log: [], last: '', notice: '', events: [],
    };
  }

  function register(game) {
    const status = (S) => S.i >= S.seq.length ? (S.faults <= S.target ? 'won' : 'lost') : 'playing';
    window.GAME_RULES = {
      ...game, status, LEVELS, DEFAULT_TIER,
      config: { levels: LEVELS },
      init(seed, tools) {
        // tools.rand 提供种子化随机；这里用 seed 派生 salt
        const salt = (seed >>> 0) || 1;
        return game.start(initial(seed, DEFAULT_TIER, salt), tools.rand);
      },
      progress(S) { return clamp(S.i / S.seq.length, 0, 1); },
      env: {
        observe: game.observe,
        task({ difficulty }, random) {
          return { tier: clamp(difficulty, 0, 2), salt: 1 + Math.floor(random() * 9973) };
        },
        setup(S, task) {
          const spec = task.spec;
          Object.assign(S, game.start(initial(S.seed, spec.tier, spec.salt || 1), null));
        },
        verify(S) {
          const outcome = status(S);
          return {
            success: outcome === 'won', outcome, score: S.faults,
            metrics: { faults: S.faults, hits: S.hits, target: S.target,
              opt: S.optFaults, lru: S.lruFaults, fifo: S.fifoFaults,
              decisions: S.decisions, correct: S.correct },
          };
        },
        counterfactual(S) {
          // 改变私有 RNG 与未展示的历史日志，不改变玩家可见的 seq / frames / 统计
          return [{ ...clone(S), _rng: (S._rng ^ 0x85ebca6b) >>> 0, log: [] }];
        },
      },
    };
  }

  register({
    structureParameters: () => ({ K1: { opt: true } }),
    setStructureParameter(id, key, value) {
      if (id !== 'K1' || key !== 'opt' || value !== true) throw new Error('Invalid witness parameter');
    },
    start(S, random) { void random; return S; },
    alternate(S) { return { ...clone(S), _rng: (S._rng ^ 1) >>> 0 }; },
    actions(S) {
      if (S.i >= S.seq.length) return [];
      const page = S.seq[S.i];
      // 每个状态恰好一个 idle 动作：命中/装帧自动推进；满帧缺页可用 auto(FIFO) 自动处理
      if (S.frames.indexOf(page) >= 0) return [{ id: 'advance', type: 'advance', idle: true, label: '命中，继续' }];
      const full = S.frames.every((f) => f !== EMPTY);
      if (!full) return [{ id: 'load', type: 'load', idle: true, label: '装入空闲页框' }];
      return [
        { id: 'auto', type: 'auto', idle: true, label: '自动淘汰(FIFO)' },
        ...Array.from({ length: S.frameCount }, (_, k) => ({
          id: 'evict-' + k, type: 'evict', label: '淘汰页框 ' + (k + 1),
        })),
      ];
    },
    tags(S, a) {
      if (a.id !== 'evict-' && a.id.slice(0, 6) !== 'evict-') return [];
      const k = Number(a.id.slice(6));
      return [k === optVictim(S) ? 'K1:follow' : 'K1:violate'];
    },
    phase(S) { return S.i === 0 ? 'opening' : S.i < 4 ? 'early' : 'late'; },
    observe(S) {
      return {
        i: S.i, seqLen: S.seq.length, page: S.i < S.seq.length ? S.seq[S.i] : EMPTY,
        frames: clone(S.frames), frameCount: S.frameCount,
        // 完整未来访问序列是公开信息（界面上展示整条引用串），玩家与策略都可据此决策
        future: S.seq.slice(S.i + 1),
        faults: S.faults, hits: S.hits, target: S.target,
        last: S.last, notice: S.notice, decisions: S.decisions,
      };
    },
    advanceHint(S) { return S.i < S.seq.length ? S.seq[S.i] : EMPTY; },
    apply(S, a) {
      if (S.i >= S.seq.length) return;
      const page = S.seq[S.i];
      const inFrame = S.frames.indexOf(page);
      if (inFrame >= 0) {
        // 命中：更新 LRU 时间戳，自动推进
        S.lastUsed[inFrame] = S.i;
        S.hits++;
        result(S, 'hit');
      } else {
        let slot = S.frames.indexOf(EMPTY);
        if (slot < 0) {
          if (a.id.slice(0, 6) === 'evict-') {
            slot = clamp(Number(a.id.slice(6)), 0, S.frameCount - 1);
            S.decisions++;
            if (slot === optVictim(S)) S.correct++;
            result(S, 'evict');
          } else {
            // auto：按 FIFO 淘汰最早装入的页（教学中的朴素基线）
            slot = 0;
            for (let k = 1; k < S.frameCount; k++) if (S.loadedAt[k] < S.loadedAt[slot]) slot = k;
            result(S, 'evict-auto');
          }
        } else {
          result(S, 'load');
        }
        S.frames[slot] = page;
        S.loadedAt[slot] = S.i;
        S.lastUsed[slot] = S.i;
        S.faults++;
      }
      S.last = a.id;
      S.i++;
    },
    // 供 UI / 结算与 informed 策略使用
    optVictim, simulateFaults, EMPTY,
  });
})();
