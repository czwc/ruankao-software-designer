(function (global) {
  'use strict';
  /* TCP Reno 拥塞控制：慢启动（每 RTT 翻倍）→ 达到 ssthresh 后拥塞避免（每 RTT +1） */

  // 返回 rounds 轮结束后的 cwnd 序列（每轮一个值），并记录每轮所处阶段
  function cwndTrace(ssthresh, initCwnd, rounds) {
    let cwnd = initCwnd;
    const seq = [], phase = [];
    for (let r = 1; r <= rounds; r++) {
      const ph = cwnd < ssthresh ? '慢启动' : '拥塞避免';
      cwnd = ph === '慢启动' ? cwnd * 2 : cwnd + 1;
      seq.push(cwnd); phase.push(ph);
    }
    return { seq, phase };
  }
  // 累计发送 MSS 数 = 各轮 cwnd 之和
  function sentTotal(ssthresh, initCwnd, rounds) {
    return cwndTrace(ssthresh, initCwnd, rounds).seq.reduce((a, b) => a + b, 0);
  }
  // 拥塞事件响应：timeout → ssthresh=cwnd/2(向下取整), cwnd=1；3dup → ssthresh=cwnd/2, cwnd=ssthresh(快恢复)
  function eventResponse(cwnd, event) {
    const ss = Math.floor(cwnd / 2);
    if (event === 'timeout') return { ssthresh: ss, cwnd: 1, phase: '慢启动' };
    return { ssthresh: ss, cwnd: ss, phase: '拥塞避免' }; // 3dup ACK
  }
  function fmtPair(o) { return 'ssthresh=' + o.ssthresh + ', cwnd=' + o.cwnd; }

  const seqCases = [
    { ssthresh: 16, initCwnd: 1, rounds: 6, ask: 6, choices: [18, 17, 16, 32] },
    { ssthresh: 8, initCwnd: 1, rounds: 5, ask: 4, choices: [8, 9, 4, 16] },
    { ssthresh: 32, initCwnd: 2, rounds: 5, ask: 5, choices: [33, 32, 16, 18] },
    { ssthresh: 10, initCwnd: 1, rounds: 6, ask: 6, choices: [18, 17, 10, 16] }
  ];
  const eventCases = [
    { cwnd: 32, event: 'timeout', choices: ['ssthresh=16, cwnd=1', 'ssthresh=16, cwnd=16', 'ssthresh=32, cwnd=1', 'ssthresh=8, cwnd=1'] },
    { cwnd: 24, event: '3dup', choices: ['ssthresh=12, cwnd=12', 'ssthresh=12, cwnd=1', 'ssthresh=24, cwnd=12', 'ssthresh=6, cwnd=6'] },
    { cwnd: 20, event: 'timeout', choices: ['ssthresh=10, cwnd=1', 'ssthresh=10, cwnd=10', 'ssthresh=20, cwnd=1', 'ssthresh=5, cwnd=1'] },
    { cwnd: 40, event: '3dup', choices: ['ssthresh=20, cwnd=20', 'ssthresh=20, cwnd=1', 'ssthresh=40, cwnd=20', 'ssthresh=10, cwnd=10'] }
  ];
  const sentCases = [
    { ssthresh: 8, initCwnd: 1, rounds: 5, choices: [33, 31, 30, 32] },
    { ssthresh: 16, initCwnd: 1, rounds: 6, choices: [65, 63, 64, 47] },
    { ssthresh: 4, initCwnd: 1, rounds: 5, choices: [24, 22, 23, 20] }
  ];

  function seqAnswer(c) { return cwndTrace(c.ssthresh, c.initCwnd, c.rounds).seq[c.ask - 1]; }
  function eventAnswer(c) { return fmtPair(eventResponse(c.cwnd, c.event)); }
  function sentAnswer(c) { return sentTotal(c.ssthresh, c.initCwnd, c.rounds); }

  global.TCP_RULES = {
    cwndTrace, sentTotal, eventResponse, fmtPair,
    seqAnswer, eventAnswer, sentAnswer,
    data: { seqCases, eventCases, sentCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
