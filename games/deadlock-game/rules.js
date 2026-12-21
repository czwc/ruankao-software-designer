(function (global) {
  'use strict';

  /* ---------- 向量工具 ---------- */
  function vecAdd(a, b) { return a.map((x, i) => x + b[i]); }
  function vecSub(a, b) { return a.map((x, i) => x - b[i]); }
  function vecLe(a, b) { return a.every((x, i) => x <= b[i]); }
  function vecStr(a) { return '(' + a.join(',') + ')'; }
  function rowStr(names, row) { return names.map((n, i) => n + ':' + row[i]).join('  '); }

  /* ---------- 银行家算法核心 ---------- */
  // Need[i] = Max[i] - Allocation[i]
  function needOf(max, alloc) {
    return max.map((m, i) => vecSub(m, alloc[i]));
  }

  // 安全性检测：用 Work 算法找安全序列，并完整记录每一步推导
  function safetyCheck(avail, max, alloc, names) {
    const need = needOf(max, alloc);
    const n = max.length;
    const work = avail.slice();
    const done = new Array(n).fill(false);
    const seq = [];
    const trace = [];
    let changed = true;
    while (seq.length < n && changed) {
      changed = false;
      for (let i = 0; i < n; i++) {
        if (!done[i] && vecLe(need[i], work)) {
          const before = work.slice();
          const after = vecAdd(work, alloc[i]);
          done[i] = true;
          seq.push(names[i]);
          trace.push({
            step: seq.length,
            proc: names[i],
            need: need[i].slice(),
            workBefore: before,
            alloc: alloc[i].slice(),
            workAfter: after
          });
          work.splice(0, work.length, ...after);
          changed = true;
        }
      }
    }
    return { safe: seq.length === n, seq, trace, need };
  }

  // 验证给定序列是否真的安全（用于校验选项）
  function verifySequence(avail, max, alloc, names, sequence) {
    if (!sequence || sequence.length !== names.length) return false;
    const need = needOf(max, alloc);
    const idx = {};
    names.forEach((nm, i) => { idx[nm] = i; });
    const work = avail.slice();
    for (const nm of sequence) {
      if (idx[nm] === undefined) return false;
      const i = idx[nm];
      if (!vecLe(need[i], work)) return false;
      const after = vecAdd(work, alloc[i]);
      work.splice(0, work.length, ...after);
    }
    return true;
  }

  // 请求处理：Request_i，先查 Need、再查 Available，试分配后查安全
  function requestCheck(avail, max, alloc, names, pid, req) {
    const need = needOf(max, alloc);
    const i = names.indexOf(pid);
    const result = { pid, req: req.slice(), need: need.map(r => r.slice()), checks: [] };

    if (!vecLe(req, need[i])) {
      result.granted = false;
      result.stage = 'need';
      result.reason = '请求 ' + vecStr(req) + ' 超过 ' + pid + ' 的 Need ' + vecStr(need[i]) + '，第一步就被拒绝。';
      result.checks.push({ label: 'Request ≤ Need[' + i + ']', pass: false });
      return result;
    }
    result.checks.push({ label: 'Request ≤ Need[' + i + ']', pass: true });

    if (!vecLe(req, avail)) {
      result.granted = false;
      result.stage = 'avail';
      result.reason = '请求 ' + vecStr(req) + ' 超过当前 Available ' + vecStr(avail) + '，系统暂无足够资源，' + pid + ' 必须等待。';
      result.checks.push({ label: 'Request ≤ Available', pass: false });
      return result;
    }
    result.checks.push({ label: 'Request ≤ Available', pass: true });

    const newAvail = vecSub(avail, req);
    const newAlloc = alloc.map((a, j) => j === i ? vecAdd(a, req) : a.slice());
    const newNeed = need.map((nd, j) => j === i ? vecSub(nd, req) : nd.slice());
    const chk = safetyCheck(newAvail, max, newAlloc, names);

    result.after = { avail: newAvail, alloc: newAlloc, need: newNeed };
    result.checks.push({ label: '试分配后系统安全', pass: chk.safe });
    if (!chk.safe) {
      result.granted = false;
      result.stage = 'unsafe';
      result.reason = '试分配后不再存在安全序列，系统会进入不安全状态，因此本次请求必须推迟。';
    } else {
      result.granted = true;
      result.stage = 'ok';
      result.seq = chk.seq;
      result.reason = '三步检查全部通过，试分配后存在安全序列 ' + chk.seq.join(' → ') + '，可以立即分配。';
    }
    return result;
  }

  // 资源分配图化简：反复消去"请求可被满足"的进程结点并释放其资源
  // 数学上等价于安全性检测，但输出按图化简的语义组织
  function graphReduce(avail, max, alloc, names) {
    const chk = safetyCheck(avail, max, alloc, names);
    const steps = chk.trace.map(t => ({
      proc: t.proc,
      need: t.need,
      freeBefore: t.workBefore,
      freed: t.alloc,
      freeAfter: t.workAfter
    }));
    return {
      reducible: chk.safe,
      deadlock: !chk.safe,
      order: chk.seq,
      steps,
      need: chk.need,
      stuckLeft: chk.safe ? [] : names.filter(n => !chk.seq.includes(n))
    };
  }

  /* ---------- 题库（概念题 + 计算题，答案由引擎/结构化数据驱动） ---------- */

  // 第一关：死锁概念辨析
  const conditions = [
    {
      scene: '一台打印机在同一时刻只能被一个进程使用，别的进程必须等待。',
      ask: '这体现了死锁四个必要条件中的哪一个？',
      choices: ['互斥条件', '请求和保持条件', '不可剥夺条件', '环路等待条件'],
      answer: 0,
      why: '资源一次只能被一个进程占用，就是互斥。它是死锁的必要前提，但只有互斥并不必然死锁。'
    },
    {
      scene: '进程 P1 已占有资源 R1，又去请求被 P2 占有的 R2，但 P1 并不释放 R1。',
      ask: 'P1 的行为属于哪个必要条件？',
      choices: ['互斥条件', '请求和保持条件', '不可剥夺条件', '环路等待条件'],
      answer: 1,
      why: '"已经保持了资源，又提出新的请求且不释放"正是请求和保持（占有且等待）。'
    },
    {
      scene: '系统规定：进程已获得的资源不能被其他进程强行抢占，只能由拥有者自己释放。',
      ask: '这条规定对应哪个必要条件？',
      choices: ['互斥条件', '请求和保持条件', '不可剥夺条件', '环路等待条件'],
      answer: 2,
      why: '资源不可被剥夺，只能自愿释放，即不可剥夺条件。破坏它的方法之一是"资源剥夺法"。'
    },
    {
      scene: 'P1 等待 P2 占有的资源，P2 等待 P3 占有的资源，P3 又在等待 P1 占有的资源，形成闭环。',
      ask: '这个闭环对应哪个必要条件？',
      choices: ['互斥条件', '请求和保持条件', '不可剥夺条件', '环路等待条件'],
      answer: 3,
      why: '进程—资源请求关系构成首尾相接的循环，即环路等待条件。资源按序编号分配就是破坏它。'
    },
    {
      scene: '有人说："只要四个必要条件同时满足，就一定会发生死锁。"',
      ask: '这个说法正确吗？',
      choices: ['正确，四个条件是充分条件', '错误，四个条件只是必要条件', '正确，但仅适用于单资源系统', '错误，死锁只需要互斥一个条件'],
      answer: 1,
      why: '四个条件是必要条件而非充分条件：全满足只是"可能"死锁，还要看具体的请求时序；但死锁发生时四条件一定都成立。'
    },
    {
      scene: '系统把资源按 1、2、3 编号，规定每个进程只能按编号递增的顺序申请资源。',
      ask: '这属于哪种死锁处理策略？',
      choices: ['死锁预防', '死锁避免', '死锁检测', '死锁解除'],
      answer: 0,
      why: '资源按序分配破坏了"环路等待"条件，属于死锁预防——在系统设计时就静态地排除死锁可能。'
    },
    {
      scene: '银行家算法在每次分配资源前，先计算"假如分配出去，系统是否仍处于安全状态"。',
      ask: '这属于哪种死锁处理策略？',
      choices: ['死锁预防', '死锁避免', '死锁检测', '死锁解除'],
      answer: 1,
      why: '死锁避免允许四个条件存在，但在运行时动态检查安全状态，只把系统保持在安全状态，银行家算法是典型代表。'
    },
    {
      scene: '系统检测到死锁后，从一个死锁进程中剥夺资源并分配给其他进程，以打破僵局。',
      ask: '这属于哪种死锁处理策略？',
      choices: ['死锁预防', '死锁避免', '死锁检测', '死锁解除'],
      answer: 3,
      why: '死锁已经发生后再采取措施（剥夺资源、撤销进程、进程回退）属于死锁解除。'
    }
  ];

  // 第二关：安全序列判定（经典银行家案例 + 变体）
  const COMMON = {
    names: ['P0', 'P1', 'P2', 'P3', 'P4'],
    resources: ['A', 'B', 'C'],
    max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
    alloc: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]]
  };
  const safetyCases = [
    {
      title: '经典案例',
      note: '教材经典状态：5 个进程、3 类资源，初始 Available=(3,3,2)。',
      avail: [3, 3, 2],
      choices: [
        { label: 'P1 → P3 → P4 → P0 → P2', seq: ['P1', 'P3', 'P4', 'P0', 'P2'] },
        { label: 'P0 → P1 → P2 → P3 → P4', seq: ['P0', 'P1', 'P2', 'P3', 'P4'] },
        { label: 'P2 → P1 → P3 → P4 → P0', seq: ['P2', 'P1', 'P3', 'P4', 'P0'] },
        { label: '系统不安全，不存在安全序列', seq: null }
      ]
    },
    {
      title: '资源更充裕',
      note: 'Available 增加到 (2,3,2)，判断系统是否安全。',
      avail: [2, 3, 2],
      choices: [
        { label: 'P1 → P3 → P4 → P2 → P0', seq: ['P1', 'P3', 'P4', 'P2', 'P0'] },
        { label: 'P0 → P2 → P1 → P3 → P4', seq: ['P0', 'P2', 'P1', 'P3', 'P4'] },
        { label: 'P3 → P0 → P1 → P2 → P4', seq: ['P3', 'P0', 'P1', 'P2', 'P4'] },
        { label: '系统不安全，不存在安全序列', seq: null }
      ]
    },
    {
      title: '不安全状态',
      note: 'Available 减少到 (1,0,0)，系统是否还安全？',
      avail: [1, 0, 0],
      choices: [
        { label: 'P1 → P3 → P4 → P0 → P2', seq: ['P1', 'P3', 'P4', 'P0', 'P2'] },
        { label: 'P3 → P1 → P0 → P4 → P2', seq: ['P3', 'P1', 'P0', 'P4', 'P2'] },
        { label: 'P0 → P3 → P1 → P2 → P4', seq: ['P0', 'P3', 'P1', 'P2', 'P4'] },
        { label: '系统不安全，不存在安全序列', seq: null }
      ]
    }
  ].map(c => Object.assign({}, COMMON, c));

  // 第三关：请求处理
  const requestCases = [
    { title: 'P1 请求 (1,0,2)', note: '经典案例初始状态 Available=(3,3,2)。', avail: [3, 3, 2], pid: 'P1', req: [1, 0, 2], expect: true },
    { title: 'P4 请求 (3,3,0)', note: '请求量不超过 Need 和 Available，但可能破坏安全性。', avail: [3, 3, 2], pid: 'P4', req: [3, 3, 0], expect: false },
    { title: 'P1 请求 (3,0,3)', note: '注意先和 Need[1] 比较。', avail: [3, 3, 2], pid: 'P1', req: [3, 0, 3], expect: false }
  ].map(c => Object.assign({}, COMMON, c));

  // 第四关：资源分配图化简（同一状态，按"能否化简/化简顺序"提问）
  const graphCases = [
    {
      title: '可完全化简',
      note: '下图为经典案例的资源分配状态，判断能否通过化简消去所有进程结点。',
      avail: [3, 3, 2],
      choices: [
        { label: '可化简：P1 → P3 → P4 → P0 → P2', seq: ['P1', 'P3', 'P4', 'P0', 'P2'] },
        { label: '可化简：P0 → P1 → P2 → P3 → P4', seq: ['P0', 'P1', 'P2', 'P3', 'P4'] },
        { label: '不可化简，存在死锁', seq: null }
      ]
    },
    {
      title: '化简受阻',
      note: 'Available 降为 (1,0,0)，判断资源分配图能否化简。',
      avail: [1, 0, 0],
      choices: [
        { label: '可化简：P3 → P1 → P4 → P0 → P2', seq: ['P3', 'P1', 'P4', 'P0', 'P2'] },
        { label: '可化简：P1 → P4 → P3 → P0 → P2', seq: ['P1', 'P4', 'P3', 'P0', 'P2'] },
        { label: '不可化简，存在死锁', seq: null }
      ]
    }
  ].map(c => Object.assign({}, COMMON, c));

  global.DEADLOCK_RULES = {
    vecAdd, vecSub, vecLe, vecStr, needOf, safetyCheck, verifySequence, requestCheck, graphReduce,
    data: { conditions, safetyCases, requestCases, graphCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
