(function (global) {
  'use strict';

  /* ============================================================
   * 工具
   * ============================================================ */
  function uniq(arr) { return arr.filter((x, i) => i === arr.indexOf(x)); }
  function txns(ops) { return uniq(ops.map(o => o.t)); }
  function dataItems(ops) { return uniq(ops.map(o => o.x).filter(x => x !== undefined)); }

  // 把操作序列格式化为可读文本
  function fmtOps(ops) {
    return ops.map(o => {
      const sub = o.t.replace('T', '');
      if (o.op === 'c') return 'C' + sub;
      if (o.op === 'a') return 'A' + sub;
      if (o.op === 'lockS') return 'SL' + sub + '(' + o.x + ')';
      if (o.op === 'lockX') return 'XL' + sub + '(' + o.x + ')';
      if (o.op === 'unlock') return 'UL' + sub + '(' + o.x + ')';
      return o.op + sub + '(' + o.x + ')';
    }).join(' → ');
  }

  /* ============================================================
   * 第一关：ACID 与隔离级别（概念题）
   * ============================================================ */
  const acidCases = [
    {
      scene: '转账事务：从 A 账户扣 100、给 B 账户加 100，要么两步都成功，要么都不发生。',
      ask: '这体现了事务的哪个特性？',
      choices: ['原子性', '一致性', '隔离性', '持久性'],
      answer: 0,
      why: '原子性（Atomicity）：事务是不可分割的工作单位，所有操作要么全做、要么全不做，失败时回滚到事务前状态。'
    },
    {
      scene: '事务执行前后，数据库都满足"账户余额非负、借贷平衡"等完整性约束。',
      ask: '这体现了事务的哪个特性？',
      choices: ['原子性', '一致性', '隔离性', '持久性'],
      answer: 1,
      why: '一致性（Consistency）：事务执行的结果必须使数据库从一个一致状态变到另一个一致状态，不破坏完整性约束。'
    },
    {
      scene: '多个事务并发执行时，彼此感觉不到对方的存在，效果等同于它们串行执行。',
      ask: '这体现了事务的哪个特性？',
      choices: ['原子性', '一致性', '隔离性', '持久性'],
      answer: 2,
      why: '隔离性（Isolation）：并发事务之间互不干扰。隔离性越弱，越容易出现脏读、不可重复读、幻读。'
    },
    {
      scene: '事务提交后，即使系统随后发生故障，它对数据库的修改也不会丢失。',
      ask: '这体现了事务的哪个特性？',
      choices: ['原子性', '一致性', '隔离性', '持久性'],
      answer: 3,
      why: '持久性（Durability）：事务一旦提交，其修改就是永久的，由日志和恢复机制保证。'
    },
    {
      scene: '脏读、不可重复读、幻读这三类并发问题，都与事务的哪个特性直接相关？',
      ask: '选择对应的 ACID 特性。',
      choices: ['原子性', '一致性', '隔离性', '持久性'],
      answer: 2,
      why: '这三类问题都源于并发事务之间相互"看见"了不该看见的中间状态，属于隔离性范畴，靠不同的隔离级别来约束。'
    },
    {
      scene: 'SQL 标准中，哪个隔离级别可以避免脏读，但仍可能出现不可重复读和幻读？',
      ask: '选择正确的隔离级别。',
      choices: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
      answer: 1,
      why: 'READ COMMITTED（读已提交）只读取已提交的数据，因此避免脏读；但同一事务两次读之间别人可能提交修改，故仍有不可重复读和幻读。'
    },
    {
      scene: '哪个隔离级别能避免不可重复读，但仍可能出现幻读？',
      ask: '选择正确的隔离级别。',
      choices: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
      answer: 2,
      why: 'REPEATABLE READ（可重复读）保证同一事务多次读同一行结果一致，避免不可重复读；但其他事务插入满足条件的新行仍可能带来幻读。'
    },
    {
      scene: '哪个隔离级别最高，能同时避免脏读、不可重复读和幻读？',
      ask: '选择正确的隔离级别。',
      choices: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
      answer: 3,
      why: 'SERIALIZABLE（可串行化）强制事务串行执行，避免全部三类并发问题，但并发性能最低。'
    }
  ];

  /* ============================================================
   * 第二关：并发异常识别（纯检测算法）
   * ============================================================ */
  function detectAnomalies(ops) {
    const found = [];
    const add = x => { if (!found.includes(x)) found.push(x); };

    function lastWriteBefore(idx, x) {
      for (let k = idx - 1; k >= 0; k--) {
        if ((ops[k].op === 'w' || ops[k].op === 'i') && ops[k].x === x) return ops[k];
      }
      return null;
    }
    function lastReadByBefore(idx, x, t) {
      for (let k = idx - 1; k >= 0; k--) {
        if (ops[k].op === 'r' && ops[k].x === x && ops[k].t === t) return k;
      }
      return -1;
    }
    function committedBefore(t, idx) {
      for (let k = 0; k < idx; k++) if (ops[k].op === 'c' && ops[k].t === t) return true;
      return false;
    }
    function aborted(t) { return ops.some(o => o.op === 'a' && o.t === t); }
    function hasWriteBefore(idx, x) {
      for (let k = 0; k < idx; k++) if ((ops[k].op === 'w' || ops[k].op === 'i') && ops[k].x === x) return true;
      return false;
    }

    // 脏读：读到最后由未提交且最终回滚的事务写入的值
    ops.forEach((o, idx) => {
      if (o.op !== 'r') return;
      const lw = lastWriteBefore(idx, o.x);
      if (lw && lw.op === 'w' && lw.t !== o.t && !committedBefore(lw.t, idx) && aborted(lw.t)) add('dirty');
    });

    // 不可重复读：同一事务两次读同一数据，中间有他人写入并提交
    txns(ops).forEach(t => {
      dataItems(ops).forEach(x => {
        const reads = [];
        ops.forEach((o, i) => { if (o.op === 'r' && o.t === t && o.x === x) reads.push(i); });
        for (let a = 0; a < reads.length; a++) {
          for (let b = a + 1; b < reads.length; b++) {
            for (let k = reads[a] + 1; k < reads[b]; k++) {
              const o = ops[k];
              if (o.op === 'w' && o.t !== t && o.x === x && committedBefore(o.t, reads[b])) { add('nonrepeat'); break; }
            }
          }
        }
      });
    });

    // 幻读：同一事务两次范围查询，中间有他人插入并提交
    txns(ops).forEach(t => {
      dataItems(ops).forEach(x => {
        const qs = [];
        ops.forEach((o, i) => { if (o.op === 'q' && o.t === t && o.x === x) qs.push(i); });
        for (let a = 0; a < qs.length; a++) {
          for (let b = a + 1; b < qs.length; b++) {
            for (let k = qs[a] + 1; k < qs[b]; k++) {
              const o = ops[k];
              if (o.op === 'i' && o.t !== t && o.x === x && committedBefore(o.t, qs[b])) { add('phantom'); break; }
            }
          }
        }
      });
    });

    // 丢失更新：两个事务都基于同一旧值读 X，然后各自写 X（后写覆盖先写）
    dataItems(ops).forEach(x => {
      const writes = [];
      ops.forEach((o, i) => { if (o.op === 'w' && o.x === x) writes.push({ o, i }); });
      for (let a = 0; a < writes.length; a++) {
        for (let b = a + 1; b < writes.length; b++) {
          const wa = writes[a], wb = writes[b];
          if (wa.o.t === wb.o.t) continue;
          const ra = lastReadByBefore(wa.i, x, wa.o.t);
          const rb = lastReadByBefore(wb.i, x, wb.o.t);
          if (ra < 0 || rb < 0) continue;
          if (ra < wa.i && rb < wa.i && !hasWriteBefore(ra, x) && !hasWriteBefore(rb, x)) add('lost');
        }
      }
    });

    return found;
  }

  const ANOMALY_NAMES = { lost: '丢失更新', dirty: '脏读', nonrepeat: '不可重复读', phantom: '幻读' };
  const ANOMALY_ORDER = ['lost', 'dirty', 'nonrepeat', 'phantom'];
  const anomalyCases = [
    {
      title: '两个事务都基于旧值改写同一行',
      note: 'T1、T2 都先读 A（初值 100），再各自写回，最后都提交。',
      ops: [
        { t: 'T1', op: 'r', x: 'A' }, { t: 'T2', op: 'r', x: 'A' },
        { t: 'T1', op: 'w', x: 'A' }, { t: 'T2', op: 'w', x: 'A' },
        { t: 'T1', op: 'c' }, { t: 'T2', op: 'c' }
      ],
      expect: 'lost',
      explain: 'T1 和 T2 都读到 A 的旧值，各自基于旧值计算后写回，T2 的写覆盖了 T1 的写——T1 的更新丢失了。'
    },
    {
      title: '读到未提交且最终回滚的数据',
      note: 'T1 写 A 后回滚（A1），T2 在 T1 回滚前读了 A。',
      ops: [
        { t: 'T1', op: 'w', x: 'A' }, { t: 'T2', op: 'r', x: 'A' },
        { t: 'T1', op: 'a' }, { t: 'T2', op: 'c' }
      ],
      expect: 'dirty',
      explain: 'T2 读了 T1 尚未提交就写入的 A，而 T1 最终回滚（A1），所以 T2 读到的是"脏"数据——数据库里并不存在这个值。'
    },
    {
      title: '同一事务两次读同一行结果不同',
      note: 'T1 两次读 A，中间 T2 修改 A 并提交（C2）。',
      ops: [
        { t: 'T1', op: 'r', x: 'A' }, { t: 'T2', op: 'w', x: 'A' },
        { t: 'T2', op: 'c' }, { t: 'T1', op: 'r', x: 'A' },
        { t: 'T1', op: 'c' }
      ],
      expect: 'nonrepeat',
      explain: 'T1 第一次读 A 后，T2 修改 A 并提交（C2），T1 第二次读 A 得到不同的值——这就是不可重复读，重点是"同一行被修改"。'
    },
    {
      title: '同一事务两次范围查询行数变多',
      note: 'T1 两次按条件 P 查询，中间 T2 插入满足 P 的新行并提交（C2）。',
      ops: [
        { t: 'T1', op: 'q', x: 'P' }, { t: 'T2', op: 'i', x: 'P' },
        { t: 'T2', op: 'c' }, { t: 'T1', op: 'q', x: 'P' },
        { t: 'T1', op: 'c' }
      ],
      expect: 'phantom',
      explain: 'T1 第一次按 P 查询后，T2 插入了满足 P 的新行并提交（C2），T1 第二次按 P 查询看到"多出来"的行——这就是幻读，重点是"新行被插入"。'
    }
  ];

  /* ============================================================
   * 第三关：冲突可串行化（优先图 + 拓扑排序）
   * ============================================================ */
  function precedenceGraph(ops) {
    const ts = txns(ops);
    const adj = {};
    ts.forEach(t => { adj[t] = []; });
    const edges = [];
    for (let i = 0; i < ops.length; i++) {
      for (let j = i + 1; j < ops.length; j++) {
        const a = ops[i], b = ops[j];
        if (a.t !== b.t && a.x === b.x && (a.op === 'w' || b.op === 'w')) {
          if (!adj[a.t].includes(b.t)) { adj[a.t].push(b.t); edges.push({ from: a.t, to: b.t, x: a.x, reason: fmtOps([a]) + ' 在 ' + fmtOps([b]) + ' 之前' }); }
        }
      }
    }
    return { adj, edges, nodes: ts };
  }

  function topoSort(adj, nodes) {
    const indeg = {};
    nodes.forEach(n => { indeg[n] = 0; });
    nodes.forEach(n => { adj[n].forEach(m => { indeg[m]++; }); });
    const queue = nodes.filter(n => indeg[n] === 0);
    const order = [];
    while (queue.length) {
      const n = queue.shift();
      order.push(n);
      adj[n].forEach(m => { indeg[m]--; if (indeg[m] === 0) queue.push(m); });
    }
    return { order, complete: order.length === nodes.length };
  }

  function conflictSerializable(ops) {
    const g = precedenceGraph(ops);
    const topo = topoSort(g.adj, g.nodes);
    return {
      serializable: topo.complete,
      order: topo.complete ? topo.order : null,
      adj: g.adj,
      edges: g.edges,
      nodes: g.nodes
    };
  }

  const serialCases = [
    {
      title: '顺序读写同一数据项',
      note: 'T1 写完 A 后 T2 才读写 A，优先图无环。',
      ops: [
        { t: 'T1', op: 'r', x: 'A' }, { t: 'T1', op: 'w', x: 'A' },
        { t: 'T2', op: 'r', x: 'A' }, { t: 'T2', op: 'w', x: 'A' }
      ],
      choices: [
        { label: 'T1 → T2', seq: ['T1', 'T2'] },
        { label: 'T2 → T1', seq: ['T2', 'T1'] },
        { label: 'T1 与 T2 任意顺序都可以', seq: null },
        { label: '不可串行化', seq: null, serializable: false }
      ]
    },
    {
      title: '交叉写造成环',
      note: 'T1 读 A、T2 读 B，随后 T1 写 B、T2 写 A，形成循环依赖。',
      ops: [
        { t: 'T1', op: 'r', x: 'A' }, { t: 'T2', op: 'r', x: 'B' },
        { t: 'T1', op: 'w', x: 'B' }, { t: 'T2', op: 'w', x: 'A' }
      ],
      choices: [
        { label: 'T1 → T2', seq: ['T1', 'T2'] },
        { label: 'T2 → T1', seq: ['T2', 'T1'] },
        { label: 'T1 与 T2 任意顺序都可以', seq: null },
        { label: '不可串行化', seq: null, serializable: false }
      ]
    },
    {
      title: '三个事务顺序推进',
      note: 'T1、T2、T3 依次对 A 读后写，优先图是全序。',
      ops: [
        { t: 'T1', op: 'r', x: 'A' }, { t: 'T1', op: 'w', x: 'A' },
        { t: 'T2', op: 'r', x: 'A' }, { t: 'T2', op: 'w', x: 'A' },
        { t: 'T3', op: 'r', x: 'A' }, { t: 'T3', op: 'w', x: 'A' }
      ],
      choices: [
        { label: 'T1 → T2 → T3', seq: ['T1', 'T2', 'T3'] },
        { label: 'T3 → T2 → T1', seq: ['T3', 'T2', 'T1'] },
        { label: 'T1 → T3 → T2', seq: ['T1', 'T3', 'T2'] },
        { label: '不可串行化', seq: null, serializable: false }
      ]
    }
  ];

  /* ============================================================
   * 第四关：两段锁协议检查
   * ============================================================ */
  function check2PL(ops) {
    const isLock = o => o.op === 'lockS' || o.op === 'lockX';
    const firstUnlock = ops.findIndex(o => o.op === 'unlock');
    const violations = [];
    if (firstUnlock >= 0) {
      ops.forEach((o, i) => {
        if (i > firstUnlock && isLock(o)) violations.push({ index: i, op: o });
      });
    }
    return {
      valid: violations.length === 0,
      firstUnlock,
      growing: firstUnlock < 0 ? ops.map((o, i) => i) : ops.map((o, i) => i).filter(i => i < firstUnlock),
      shrinking: firstUnlock < 0 ? [] : ops.map((o, i) => i).filter(i => i >= firstUnlock),
      violations
    };
  }

  const lockCases = [
    {
      title: '先加锁后解锁，无交叉',
      note: '加锁阶段连续，解锁阶段连续，中间没有再申请新锁。',
      ops: [
        { t: 'T1', op: 'lockX', x: 'A' }, { t: 'T1', op: 'r', x: 'A' },
        { t: 'T1', op: 'lockX', x: 'B' }, { t: 'T1', op: 'w', x: 'B' },
        { t: 'T1', op: 'unlock', x: 'A' }, { t: 'T1', op: 'unlock', x: 'B' }
      ],
      expect: true,
      explain: '第一个解锁出现在 UL1(A)。在此之前是加锁阶段（XL1(A)、XL1(B)），之后是解锁阶段（UL1(A)、UL1(B)），释放后没有再申请新锁，遵守 2PL。'
    },
    {
      title: '释放后又申请新锁',
      note: '解锁 A 之后又对 B 加锁，两个阶段发生交叉。',
      ops: [
        { t: 'T1', op: 'lockX', x: 'A' }, { t: 'T1', op: 'r', x: 'A' },
        { t: 'T1', op: 'unlock', x: 'A' },
        { t: 'T1', op: 'lockX', x: 'B' }, { t: 'T1', op: 'w', x: 'B' },
        { t: 'T1', op: 'unlock', x: 'B' }
      ],
      expect: false,
      explain: '第一个解锁是 UL1(A)，但之后又执行 XL1(B) 申请新锁——这违反了 2PL"解锁阶段不得再加锁"的规定。'
    },
    {
      title: '共享锁到排他锁的升级',
      note: '先对 A 加共享锁，再对 B 加排他锁，最后统一释放。',
      ops: [
        { t: 'T1', op: 'lockS', x: 'A' }, { t: 'T1', op: 'r', x: 'A' },
        { t: 'T1', op: 'lockX', x: 'B' }, { t: 'T1', op: 'w', x: 'B' },
        { t: 'T1', op: 'unlock', x: 'A' }, { t: 'T1', op: 'unlock', x: 'B' }
      ],
      expect: true,
      explain: 'SL1(A)、XL1(B) 都属于加锁阶段，UL1(A)、UL1(B) 属于解锁阶段，两阶段不交叉，遵守 2PL。锁升级本身不违反 2PL。'
    },
    {
      title: '两次读之间插了解锁与加锁',
      note: '解锁 A 后又申请 B 的共享锁，加锁阶段被拆散。',
      ops: [
        { t: 'T1', op: 'lockS', x: 'A' }, { t: 'T1', op: 'r', x: 'A' },
        { t: 'T1', op: 'unlock', x: 'A' },
        { t: 'T1', op: 'lockS', x: 'B' }, { t: 'T1', op: 'r', x: 'B' },
        { t: 'T1', op: 'unlock', x: 'B' }
      ],
      expect: false,
      explain: 'UL1(A) 之后又执行 SL1(B) 申请共享锁，解锁阶段与加锁阶段交叉，违反 2PL。'
    }
  ];

  global.TX_RULES = {
    fmtOps, uniq, txns, dataItems,
    detectAnomalies, ANOMALY_NAMES, ANOMALY_ORDER,
    precedenceGraph, topoSort, conflictSerializable,
    check2PL,
    data: { acidCases, anomalyCases, serialCases, lockCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
