(function (global) {
  'use strict';

  /* ============================================================
   * 经典例题参数（操作系统教材常用样例）
   * 请求序列：98,183,37,122,14,124,65,67；磁头起始 53；磁道范围 0~199
   * ============================================================ */
  const RANGE = [0, 199];
  const REQA = [98, 183, 37, 122, 14, 124, 65, 67];
  const HEAD = 53;

  /* ============================================================
   * 核心：根据完整磁头轨迹计算移动距离
   * order  = 实际服务的磁道顺序（不含空走的端点）
   * path   = 磁头完整经过点（含空走到端点、回绕），用于算移动距离
   * ============================================================ */
  function trace(order, head, path) {
    const p = path || order;
    let cur = head, moves = 0;
    const steps = [];
    for (const x of p) {
      const d = Math.abs(x - cur);
      moves += d;
      steps.push({ from: cur, to: x, dist: d, service: order.indexOf(x) >= 0 });
      cur = x;
    }
    return { order: order.slice(), moves, steps, end: cur, path: p.slice() };
  }

  // FCFS：按请求到达顺序服务
  function fcfs(reqs, head) {
    return trace(reqs.slice(), head);
  }

  // SSTF：每次选距当前磁头最近的请求（等距时取磁道号小者，避免歧义）
  function sstf(reqs, head) {
    const pending = reqs.slice();
    const order = [];
    let h = head;
    while (pending.length) {
      let bi = 0, bd = Math.abs(pending[0] - h);
      for (let i = 1; i < pending.length; i++) {
        const d = Math.abs(pending[i] - h);
        if (d < bd || (d === bd && pending[i] < pending[bi])) { bi = i; bd = d; }
      }
      h = pending[bi];
      order.push(h);
      pending.splice(bi, 1);
    }
    return trace(order, head);
  }

  // SCAN（电梯）：单向扫到物理端点再折返，服务途中请求
  function scan(reqs, head, dir, range) {
    const lo = range[0], hi = range[1];
    let order = [], path = [];
    if (dir === 1) {
      const up = reqs.filter(x => x >= head).sort((a, b) => a - b);
      const down = reqs.filter(x => x < head).sort((a, b) => b - a);
      order = up.concat(down);
      path = up.slice();
      if (down.length) path.push(hi);       // 走到端点 199 再反向
      path = path.concat(down);
    } else {
      const down = reqs.filter(x => x <= head).sort((a, b) => b - a);
      const up = reqs.filter(x => x > head).sort((a, b) => a - b);
      order = down.concat(up);
      path = down.slice();
      if (up.length) path.push(lo);         // 走到端点 0 再反向
      path = path.concat(up);
    }
    return trace(order, head, path);
  }

  // CSCAN（循环扫描）：单向服务到端点后无服务地回绕到另一端点
  function cscan(reqs, head, dir, range) {
    const lo = range[0], hi = range[1];
    let order = [], path = [];
    if (dir === 1) {
      const up = reqs.filter(x => x >= head).sort((a, b) => a - b);
      const down = reqs.filter(x => x < head).sort((a, b) => a - b);
      order = up.concat(down);
      path = up.slice();
      if (down.length) { path.push(hi); path.push(lo); path = path.concat(down); }
    } else {
      const down = reqs.filter(x => x <= head).sort((a, b) => b - a);
      const up = reqs.filter(x => x > head).sort((a, b) => b - a);
      order = down.concat(up);
      path = down.slice();
      if (up.length) { path.push(lo); path.push(hi); path = path.concat(up); }
    }
    return trace(order, head, path);
  }

  // LOOK：SCAN 的改进，只走到该方向最远请求就折返，不必到物理端点
  function look(reqs, head, dir) {
    let order = [];
    if (dir === 1) {
      const up = reqs.filter(x => x >= head).sort((a, b) => a - b);
      const down = reqs.filter(x => x < head).sort((a, b) => b - a);
      order = up.concat(down);
    } else {
      const down = reqs.filter(x => x <= head).sort((a, b) => b - a);
      const up = reqs.filter(x => x > head).sort((a, b) => a - b);
      order = down.concat(up);
    }
    return trace(order, head);
  }

  // CLOOK：CSCAN 的改进，回绕到最远/最近请求而非物理端点
  function clook(reqs, head, dir) {
    let order = [];
    if (dir === 1) {
      const up = reqs.filter(x => x >= head).sort((a, b) => a - b);
      const down = reqs.filter(x => x < head).sort((a, b) => a - b);
      order = up.concat(down);
    } else {
      const down = reqs.filter(x => x <= head).sort((a, b) => b - a);
      const up = reqs.filter(x => x > head).sort((a, b) => b - a);
      order = down.concat(up);
    }
    return trace(order, head);
  }

  const IMPL = { FCFS: fcfs, SSTF: sstf, SCAN: scan, CSCAN: cscan, LOOK: look, CLOOK: clook };
  function run(algo, reqs, head, dir, range) {
    const fn = IMPL[algo];
    if (!fn) throw new Error('unknown algorithm: ' + algo);
    return fn(reqs, head, dir === undefined ? 1 : dir, range || RANGE);
  }

  const ALGO_NAMES = {
    FCFS: 'FCFS 先来先服务', SSTF: 'SSTF 最短寻道时间优先',
    SCAN: 'SCAN 电梯算法', CSCAN: 'CSCAN 循环扫描',
    LOOK: 'LOOK 电梯改进', CLOOK: 'CLOOK 循环改进'
  };

  /* ============================================================
   * 关卡数据
   * ============================================================ */

  // 关卡一：算法特点辨析（概念题）
  const conceptCases = [
    {
      scene: '按请求到达的先后顺序依次服务，完全不看磁头当前在哪个磁道。',
      ask: '这是哪种磁盘调度算法？',
      choices: ['FCFS', 'SSTF', 'SCAN', 'CSCAN'], answer: 0,
      why: 'FCFS（先来先服务）：严格按请求顺序服务，最公平，但磁头可能大幅往复移动，平均寻道时间较长。'
    },
    {
      scene: '每次都选离当前磁头最近的请求，尽量缩短每一次的寻道距离。',
      ask: '这是哪种磁盘调度算法？',
      choices: ['FCFS', 'SSTF', 'SCAN', 'CSCAN'], answer: 1,
      why: 'SSTF（最短寻道时间优先）：选距当前磁头最近的请求，平均寻道短；但远处请求可能长期得不到服务，产生"饥饿"。'
    },
    {
      scene: '磁头朝一个方向移动，途中服务遇到的请求，到达端点后反向继续，像电梯上下楼。',
      ask: '这是哪种磁盘调度算法？',
      choices: ['SSTF', 'SCAN', 'CSCAN', 'CLOOK'], answer: 1,
      why: 'SCAN（电梯算法）：磁头在磁盘两端之间往返扫描，服务路径上的请求，兼顾效率与公平。'
    },
    {
      scene: '磁头单向扫描，到端点后直接跳回另一端点，返回途中不服务任何请求。',
      ask: '这是哪种磁盘调度算法？',
      choices: ['SCAN', 'CSCAN', 'LOOK', 'FCFS'], answer: 1,
      why: 'CSCAN（循环扫描）：只单向服务，到端点后无服务地回绕到起点，使各磁道等待更均匀，避免 SCAN 对两端的偏向。'
    },
    {
      scene: '与 SCAN 一样会折返，但只走到该方向最远的请求就掉头，不必走到磁盘物理端点。',
      ask: '这是哪种磁盘调度算法？',
      choices: ['SCAN', 'CSCAN', 'LOOK', 'SSTF'], answer: 2,
      why: 'LOOK（查看）：SCAN 的改进，磁头走到最远请求即折返，省去走到物理端点的空行程，实际系统更常用。'
    },
    {
      scene: '与 CSCAN 一样单向服务并循环回绕，但只回绕到最远的请求处，而不是物理端点 0 或最大磁道。',
      ask: '这是哪种磁盘调度算法？',
      choices: ['CSCAN', 'CLOOK', 'LOOK', 'FCFS'], answer: 1,
      why: 'CLOOK（循环查看）：CSCAN 的改进，回绕到最远请求处而非磁盘物理端点，减少不必要的移动。'
    }
  ];

  // 关卡二：下一个服务磁道（答案由引擎实时算出）
  const orderCases = [
    {
      algo: 'FCFS', k: 0, dir: 1,
      scene: '请求序列 98, 183, 37, 122, 14, 124, 65, 67，磁头起始在 53。按 FCFS，第一个服务哪个磁道？',
      choices: ['98', '183', '37', '65'],
      hint: 'FCFS 不看距离，直接取请求队列中的第一个。'
    },
    {
      algo: 'SSTF', k: 0, dir: 1,
      scene: '请求序列 98, 183, 37, 122, 14, 124, 65, 67，磁头起始在 53。按 SSTF，第一个服务哪个磁道？',
      choices: ['98', '65', '37', '14'],
      hint: '分别计算每个请求与 53 的距离 |x−53|，取最小的那个。'
    },
    {
      algo: 'SSTF', k: 2, dir: 1,
      scene: 'SSTF 已依次服务 65、67（磁头现在停在 67）。下一个服务哪个磁道？',
      choices: ['37', '98', '122', '14'],
      hint: '从 67 出发，比较剩余请求 98、183、37、122、14、124 与 67 的距离。'
    },
    {
      algo: 'SCAN', k: 6, dir: 1,
      scene: 'SCAN 向磁道增大方向，磁头 53。已服务 65,67,98,122,124,183 并到达端点 199 后反向。下一个服务哪个磁道？',
      choices: ['37', '14', '65', '122'],
      hint: '反向后从 199 往小磁道方向扫，先遇到的是剩余请求中磁道号最大的那个。'
    },
    {
      algo: 'CSCAN', k: 6, dir: 1,
      scene: 'CSCAN 向磁道增大方向，磁头 53。已服务 65,67,98,122,124,183 并从 199 回绕到 0。下一个服务哪个磁道？',
      choices: ['14', '37', '98', '183'],
      hint: '回绕到 0 后仍朝大磁道方向服务，先遇到的是剩余请求中磁道号最小的那个。'
    },
    {
      algo: 'LOOK', k: 6, dir: 1,
      scene: 'LOOK 向磁道增大方向，磁头 53。已服务到该方向最远请求 183 后折返。下一个服务哪个磁道？',
      choices: ['37', '14', '124', '199'],
      hint: '折返后往小磁道方向扫，先遇到剩余请求中磁道号最大的那个；LOOK 不会走到物理端点。'
    }
  ];

  // 关卡三：总移动距离 / 平均寻道（答案由引擎实时算出）
  const distanceCases = [
    {
      algo: 'FCFS', dir: 1,
      scene: '请求 98,183,37,122,14,124,65,67，磁头 53。FCFS 的总磁头移动距离是多少磁道？',
      choices: [640, 725, 236, 331],
      hint: '按请求顺序累加相邻磁道差的绝对值：|98−53|+|183−98|+…'
    },
    {
      algo: 'SSTF', dir: 1,
      scene: '同一组请求，SSTF 的总磁头移动距离是多少磁道？',
      choices: [236, 640, 299, 331],
      hint: '服务顺序是 65,67,37,14,98,122,124,183，累加相邻磁道差。'
    },
    {
      algo: 'SCAN', dir: 1,
      scene: '同一组请求，SCAN 朝大方向、到端点 199 后反向，总移动距离是多少磁道？',
      choices: [331, 299, 382, 640],
      hint: '别忘了 183 → 199 这段走到端点的距离，以及从 199 折返回 37、14 的距离。'
    },
    {
      algo: 'CSCAN', dir: 1,
      scene: '同一组请求，CSCAN 朝大方向、到 199 后回绕到 0，总移动距离是多少磁道？',
      choices: [382, 331, 299, 640],
      hint: '回绕按 199 → 0 的 199 个磁道计入移动距离，返回途中不服务请求。'
    },
    {
      algo: 'SSTF', dir: 1, avg: true,
      scene: '同一组请求，SSTF 的平均寻道时间（总移动磁道数 ÷ 请求个数）是多少？',
      choices: [29.5, 30, 40, 80],
      hint: '平均寻道 = 总移动距离 ÷ 请求数 = 236 ÷ 8。'
    }
  ];

  // 关卡四：算法特性对比（概念题）
  const featureCases = [
    {
      scene: '磁头附近不断有新请求到达，导致远处某个请求长时间得不到服务。哪种算法最容易产生这种"饥饿"？',
      choices: ['FCFS', 'SSTF', 'SCAN', 'CSCAN'], answer: 1,
      why: 'SSTF 总是优先服务近处请求，若近处请求源源不断，远处请求会被无限推迟（饥饿）。FCFS、SCAN、CSCAN 相对公平。'
    },
    {
      scene: '完全按请求到达顺序服务、最公平，但磁头可能大范围往复、平均寻道较长。',
      choices: ['FCFS', 'SSTF', 'LOOK', 'CLOOK'], answer: 0,
      why: 'FCFS 不考虑磁头当前位置，绝对公平但效率可能很低——这是它最鲜明的特点。'
    },
    {
      scene: '相比 SCAN，哪种算法让各磁道请求的等待更均匀，避免中间磁道"吃亏"？',
      choices: ['SSTF', 'CSCAN', 'LOOK', 'FCFS'], answer: 1,
      why: 'CSCAN 单向扫描并循环回绕，每个服务周期的先后顺序固定，避免 SCAN 双向扫描对中间磁道的偏向。'
    },
    {
      scene: '直接针对 SCAN 改进、仍然双向折返，但省去"必须走到磁盘物理端点"这段空行程的是？',
      choices: ['CSCAN', 'CLOOK', 'LOOK', 'SSTF'], answer: 2,
      why: 'LOOK 是 SCAN 的改进：走到该方向最远请求就折返，不再走到物理端点 0 或最大磁道。'
    }
  ];

  const data = { conceptCases, orderCases, distanceCases, featureCases };

  global.DISK_RULES = {
    RANGE, REQA, HEAD, ALGO_NAMES, data, run,
    // 供界面/自检使用
    orderAnswer: (c) => String(run(c.algo, REQA, HEAD, c.dir).order[c.k]),
    distanceAnswer: (c) => {
      const r = run(c.algo, REQA, HEAD, c.dir).moves;
      return c.avg ? r / REQA.length : r;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
