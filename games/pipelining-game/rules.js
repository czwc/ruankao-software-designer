(function (global) {
  'use strict';
  /* 流水线：k 段，各段耗时 stages[]，n 个任务。周期由最长段决定。 */
  function calc(stages, n) {
    const k = stages.length;
    const cycle = Math.max.apply(null, stages);
    const seqTime = n * stages.reduce((a, b) => a + b, 0);
    const pipeTime = (k + n - 1) * cycle;
    return {
      k, n, cycle, seqTime, pipeTime,
      tp: n / pipeTime,
      speedup: seqTime / pipeTime,
      efficiency: seqTime / (k * pipeTime)
    };
  }
  const fmt = x => Math.round(x * 1000) / 1000;

  const timeCases = [
    { stages: [1, 1, 1, 1], n: 100, choices: [103, 100, 400, 97] },
    { stages: [2, 2, 2, 2], n: 50, choices: [106, 100, 400, 104] },
    { stages: [1, 2, 1, 2, 1], n: 20, choices: [48, 24, 140, 46] },
    { stages: [3, 3, 3], n: 10, choices: [36, 30, 90, 33] }
  ];
  const metricCases = [
    { stages: [1, 1, 1, 1], n: 100, metric: 'tp', choices: [fmt(100 / 103), fmt(1), fmt(100 / 400), fmt(100 / 97)] },
    { stages: [1, 1, 1, 1], n: 100, metric: 'speedup', choices: [fmt(400 / 103), fmt(4), fmt(100 / 103), fmt(1)] },
    { stages: [1, 1, 1, 1], n: 100, metric: 'efficiency', choices: [fmt(100 / 103 / 4), fmt(1), fmt(100 / 103), fmt(0.25)] },
    { stages: [2, 2, 2, 2], n: 50, metric: 'speedup', choices: [fmt(400 / 106), fmt(4), fmt(200 / 106), fmt(1)] }
  ];
  const cycleCases = [
    { stages: [1, 2, 3, 2], choices: [3, 2, 8, 1] },
    { stages: [4, 2, 2, 2], choices: [4, 2, 10, 1] },
    { stages: [1, 1, 5, 1, 1], choices: [5, 1, 9, 3] },
    { stages: [2, 2, 2, 2], choices: [2, 8, 1, 4] }
  ];

  const METRIC_LABEL = { tp: '吞吐率（任务/单位时间）', speedup: '加速比', efficiency: '效率' };
  function metricAnswer(c) { return fmt(calc(c.stages, c.n)[c.metric]); }

  global.PIPE_RULES = {
    calc, fmt, METRIC_LABEL, metricAnswer,
    data: { timeCases, metricCases, cycleCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
