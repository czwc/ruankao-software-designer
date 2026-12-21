(function () {
  'use strict';
  const R = window.DEADLOCK_RULES;
  const D = R.data;
  const $ = id => document.getElementById(id);
  const VIEWS = ['cond', 'safe', 'req', 'graph'];

  /* ---------- 全局状态 ---------- */
  const S = {};
  VIEWS.forEach(v => { S[v] = { i: 0, picked: null, answered: false, correct: 0, total: 0 }; });

  function updateMastery() {
    let c = 0, t = 0;
    VIEWS.forEach(v => { c += S[v].correct; t += S[v].total; });
    $('mastery').textContent = t ? c + '/' + t : '—';
  }

  /* ---------- 标签切换（单点绑定） ---------- */
  document.querySelectorAll('[data-view]').forEach(b => {
    b.addEventListener('click', () => {
      const v = b.dataset.view;
      document.querySelectorAll('[data-view]').forEach(x => x.classList.toggle('on', x === b));
      VIEWS.forEach(x => { $(x + '-view').hidden = x !== v; });
    });
  });

  /* ---------- 通用 UI 工具 ---------- */
  function renderChoices(boxId, items, attr, onPick) {
    const box = $(boxId);
    box.innerHTML = '';
    items.forEach((item, i) => {
      const b = document.createElement('button');
      b.dataset[attr] = String(i);
      b.textContent = typeof item === 'string' ? item : item.label;
      b.addEventListener('click', () => onPick(i, b));
      box.appendChild(b);
    });
  }
  function resetButtons(v) {
    // 进入新题：必须重置 answered，否则选项点击回调里的 s.answered 守卫会拦截作答
    S[v].answered = false;
    $(v + '-submit').disabled = false;
    $(v + '-hint').disabled = false;
    $(v + '-next').hidden = true;
    $(v + '-feedback').className = 'feedback';
    $(v + '-feedback').textContent = '';
  }
  function afterAnswer(v, isCorrect) {
    const s = S[v];
    s.answered = true;
    s.total++;
    if (isCorrect) s.correct++;
    $(v + '-submit').disabled = true;
    // 答错时保留提示按钮可用（此时用户最需要思路）；答对后提示无意义，禁用
    if (isCorrect) $(v + '-hint').disabled = true;
    $(v + '-next').hidden = false;
    updateMastery();
  }
  function feedback(v, cls, text) {
    const el = $(v + '-feedback');
    el.className = 'feedback ' + cls;
    el.textContent = text;
  }
  function markChoice(v, boxId, idx, cls) {
    const box = $(boxId);
    const b = box.querySelector('[data-' + v + '="' + idx + '"]');
    if (b) b.classList.add(cls);
  }

  /* ---------- 矩阵表格 ---------- */
  function matrixHTML(c, opts) {
    const names = c.names, res = ['A', 'B', 'C'];
    const need = R.needOf(c.max, c.alloc);
    const focusIdx = opts && opts.focus;
    let h = '<table><thead><tr><th>进程</th>';
    res.forEach(r => h += '<th>Alloc ' + r + '</th>');
    res.forEach(r => h += '<th>Max ' + r + '</th>');
    res.forEach(r => h += '<th>Need ' + r + '</th>');
    h += '</tr></thead><tbody>';
    names.forEach((n, i) => {
      h += '<tr><td class="name">' + n + '</td>';
      c.alloc[i].forEach(x => h += '<td>' + x + '</td>');
      c.max[i].forEach(x => h += '<td>' + x + '</td>');
      need[i].forEach(x => h += '<td class="' + (focusIdx === i ? 'focus' : '') + '">' + x + '</td>');
      h += '</tr>';
    });
    h += '<tr><td class="name">Available</td>';
    c.avail.forEach(x => h += '<td colspan="3" style="color:#57e0a0;font-weight:700">' + x + '</td>');
    h += '</tbody></table>';
    return h;
  }

  /* ---------- 序列失败原因（用于针对性提示，不揭示正确答案） ---------- */
  function seqFailReason(avail, max, alloc, names, seq) {
    if (!seq || seq.length !== names.length) return '必须给出包含全部 ' + names.length + ' 个进程的完整序列。';
    const need = R.needOf(max, alloc);
    const idx = {}; names.forEach((n, i) => { idx[n] = i; });
    const work = avail.slice();
    for (let k = 0; k < seq.length; k++) {
      const nm = seq[k];
      if (idx[nm] === undefined) return nm + ' 不在进程列表中。';
      const i = idx[nm];
      if (!R.vecLe(need[i], work)) {
        return '第 ' + (k + 1) + ' 步轮到 ' + nm + ' 时，Need=' + R.vecStr(need[i]) + '，而当前 Work=' + R.vecStr(work) + '，还不够——应换个现在就能满足的进程。';
      }
      const after = R.vecAdd(work, alloc[i]);
      work.splice(0, work.length, ...after);
    }
    return null;
  }

  function derivationHTML(trace, note) {
    let h = '<h4>逐步推导</h4>';
    if (trace && trace.length) {
      trace.forEach(t => {
        const ok = R.vecLe(t.need, t.workBefore);
        h += '<div class="step' + (ok ? '' : ' bad') + '"><b>' + t.proc + '</b>：Need ' + R.vecStr(t.need) +
          ' ≤ Work ' + R.vecStr(t.workBefore) + ' → 可执行，释放 ' + R.vecStr(t.alloc) +
          ' → Work 变为 ' + R.vecStr(t.workAfter) + '</div>';
      });
    } else {
      h += '<div class="step bad">' + (note || '无可执行进程。') + '</div>';
    }
    return h;
  }

  /* ================= 第一关：概念辨析 ================= */
  function renderCond() {
    const s = S.cond, c = D.conditions[s.i];
    $('cond-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.conditions.length + ' 题';
    $('cond-scene').textContent = c.scene;
    $('cond-ask').textContent = c.ask;
    renderChoices('cond-choices', c.choices, 'cond', i => {
      if (s.answered) return;
      s.picked = i;
      $('cond-choices').querySelectorAll('button').forEach((b, j) => b.classList.toggle('picked', j === i));
    });
    resetButtons('cond');
  }
  $('cond-submit').addEventListener('click', () => {
    const s = S.cond, c = D.conditions[s.i];
    if (s.picked === null) { feedback('cond', 'hint', '请先选择一个答案再提交。'); return; }
    const right = s.picked === c.answer;
    if (right) {
      markChoice('cond', 'cond-choices', s.picked, 'correct');
      feedback('cond', 'ok', '✓ 正确！' + c.why);
    } else {
      markChoice('cond', 'cond-choices', s.picked, 'wrong');
      feedback('cond', 'bad', '✗ 再看一看场景。提示：' + c.why.slice(0, 30) + '……点"给点提示"看完整思路。');
    }
    afterAnswer('cond', right);
  });
  $('cond-hint').addEventListener('click', () => {
    const c = D.conditions[S.cond.i];
    feedback('cond', 'hint', '思路：' + c.why);
  });
  $('cond-next').addEventListener('click', () => {
    const s = S.cond;
    s.i = (s.i + 1) % D.conditions.length;
    s.picked = null;
    renderCond();
  });

  /* ================= 第二关：安全序列 ================= */
  function renderSafe() {
    const s = S.safe, c = D.safetyCases[s.i];
    $('safe-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.safetyCases.length + ' 题';
    $('safe-note').textContent = c.title + '：' + c.note;
    $('safe-matrix').innerHTML = matrixHTML(c);
    $('safe-derive').innerHTML = '';
    renderChoices('safe-choices', c.choices, 'safe', i => {
      if (s.answered) return;
      s.picked = i;
      $('safe-choices').querySelectorAll('button').forEach((b, j) => b.classList.toggle('picked', j === i));
    });
    resetButtons('safe');
  }
  $('safe-submit').addEventListener('click', () => {
    const s = S.safe, c = D.safetyCases[s.i];
    if (s.picked === null) { feedback('safe', 'hint', '请先选一个安全序列（或选择"不安全"）再提交。'); return; }
    const chk = R.safetyCheck(c.avail, c.max, c.alloc, c.names);
    const chosen = c.choices[s.picked];
    const isCorrect = chosen.seq === null ? !chk.safe : R.verifySequence(c.avail, c.max, c.alloc, c.names, chosen.seq);
    if (isCorrect) {
      markChoice('safe', 'safe-choices', s.picked, 'correct');
      feedback('safe', 'ok', '✓ 正确！' + (chk.safe
        ? '序列 ' + chk.seq.join(' → ') + ' 中，每一步 Need ≤ 当前 Work，所有进程都能完成，系统处于安全状态。'
        : '初始 Available 无法满足任何进程的 Need，没有进程能启动，系统确实不安全。'));
      $('safe-derive').innerHTML = derivationHTML(chk.trace, '初始 Available ' + R.vecStr(c.avail) + ' 无法满足任何进程的 Need。');
    } else {
      markChoice('safe', 'safe-choices', s.picked, 'wrong');
      const reason = chosen.seq === null
        ? '你判断为"不安全"，但实际存在可行序列——从当前 Available 能满足的进程开始排。'
        : seqFailReason(c.avail, c.max, c.alloc, c.names, chosen.seq);
      feedback('safe', 'bad', '✗ ' + reason + ' 点"给点提示"看起步进程。');
    }
    afterAnswer('safe', isCorrect);
  });
  $('safe-hint').addEventListener('click', () => {
    const c = D.safetyCases[S.safe.i];
    const need = R.needOf(c.max, c.alloc);
    const starters = c.names.filter((n, i) => R.vecLe(need[i], c.avail));
    feedback('safe', 'hint', starters.length
      ? '起步进程：' + starters.join('、') + '（其 Need ≤ Available ' + R.vecStr(c.avail) + '）。从它们开始排，完成时把 Allocation 加回 Work。'
      : '没有任何进程的 Need ≤ Available ' + R.vecStr(c.avail) + '，所以系统不安全。');
  });
  $('safe-next').addEventListener('click', () => {
    const s = S.safe;
    s.i = (s.i + 1) % D.safetyCases.length;
    s.picked = null;
    renderSafe();
  });

  /* ================= 第三关：银行家请求 ================= */
  const REQ_CHOICES = [
    { label: '可以立即分配', stage: 'ok' },
    { label: 'Request 超过 Need，应拒绝', stage: 'need' },
    { label: 'Available 不足，进程等待', stage: 'avail' },
    { label: '试分配后不安全，应推迟', stage: 'unsafe' }
  ];
  function renderReq() {
    const s = S.req, c = D.requestCases[s.i];
    $('req-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.requestCases.length + ' 题';
    $('req-note').textContent = c.title + '：' + c.note;
    const focus = c.names.indexOf(c.pid);
    $('req-matrix').innerHTML = '<div class="matrix-title">' + c.pid + ' 发出请求 Request=' + R.vecStr(c.req) + '（下表高亮 ' + c.pid + ' 行）</div>' + matrixHTML(c, { focus });
    $('req-derive').innerHTML = '';
    renderChoices('req-choices', REQ_CHOICES, 'req', i => {
      if (s.answered) return;
      s.picked = i;
      $('req-choices').querySelectorAll('button').forEach((b, j) => b.classList.toggle('picked', j === i));
    });
    resetButtons('req');
  }
  $('req-submit').addEventListener('click', () => {
    const s = S.req, c = D.requestCases[s.i];
    if (s.picked === null) { feedback('req', 'hint', '请先判断处理结果再提交。'); return; }
    const res = R.requestCheck(c.avail, c.max, c.alloc, c.names, c.pid, c.req);
    const chosenStage = REQ_CHOICES[s.picked].stage;
    const isCorrect = chosenStage === res.stage;
    if (isCorrect) {
      markChoice('req', 'req-choices', s.picked, 'correct');
      feedback('req', 'ok', '✓ 正确！' + res.reason);
    } else {
      markChoice('req', 'req-choices', s.picked, 'wrong');
      feedback('req', 'bad', '✗ 判断有偏差。你选的是"' + REQ_CHOICES[s.picked].label + '"，但正确的卡点不同——' + res.reason + ' 点"给点提示"看三步检查。');
    }
    let h = '<h4>三步检查</h4>';
    res.checks.forEach((ck, i) => {
      h += '<div class="step' + (ck.pass ? '' : ' bad') + '"><b>第' + (i + 1) + '步 ' + ck.label + '</b>：' + (ck.pass ? '通过' : '未通过，请求被拒') + '</div>';
    });
    if (res.after) {
      h += '<div class="step"><b>试分配后</b> Available=' + R.vecStr(res.after.avail) +
        '，' + c.pid + ' 的 Need=' + R.vecStr(res.after.need[c.names.indexOf(c.pid)]) + '</div>';
    }
    $('req-derive').innerHTML = h;
    afterAnswer('req', isCorrect);
  });
  $('req-hint').addEventListener('click', () => {
    const c = D.requestCases[S.req.i];
    const res = R.requestCheck(c.avail, c.max, c.alloc, c.names, c.pid, c.req);
    const need = R.needOf(c.max, c.alloc)[c.names.indexOf(c.pid)];
    feedback('req', 'hint', '按顺序查：① Request ' + R.vecStr(c.req) + ' ≤ Need ' + R.vecStr(need) + '？' +
      '② ≤ Available ' + R.vecStr(c.avail) + '？③ 试分配后还安全吗？当前卡在第 ' + (res.checks.findIndex(x => !x.pass) + 1) + ' 步。');
  });
  $('req-next').addEventListener('click', () => {
    const s = S.req;
    s.i = (s.i + 1) % D.requestCases.length;
    s.picked = null;
    renderReq();
  });

  /* ================= 第四关：资源图化简 ================= */
  function graphCanvas(c) {
    const reqNeed = R.needOf(c.max, c.alloc);
    let h = '<div class="graph-col">';
    c.names.forEach((n, i) => {
      h += '<div class="graph-node proc">' + n + '<span class="edg">请求 ' + R.vecStr(reqNeed[i]) + '</span></div>';
    });
    h += '</div><div class="graph-arrow">请求边 → → →</div><div class="graph-col">';
    ['A', 'B', 'C'].forEach((r, i) => {
      const held = c.alloc.reduce((sum, a) => sum + a[i], 0);
      h += '<div class="graph-node res">R' + r + '<span class="edg">空闲 ' + c.avail[i] + ' · 已分配 ' + held + '</span></div>';
    });
    h += '</div>';
    return h;
  }
  function renderGraph() {
    const s = S.graph, c = D.graphCases[s.i];
    $('graph-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.graphCases.length + ' 题';
    $('graph-note').textContent = c.title + '：' + c.note + ' Available=' + R.vecStr(c.avail) + '。';
    $('graph-canvas').innerHTML = graphCanvas(c);
    $('graph-derive').innerHTML = '';
    renderChoices('graph-choices', c.choices, 'graph', i => {
      if (s.answered) return;
      s.picked = i;
      $('graph-choices').querySelectorAll('button').forEach((b, j) => b.classList.toggle('picked', j === i));
    });
    resetButtons('graph');
  }
  $('graph-submit').addEventListener('click', () => {
    const s = S.graph, c = D.graphCases[s.i];
    if (s.picked === null) { feedback('graph', 'hint', '请先选择化简结果再提交。'); return; }
    const red = R.graphReduce(c.avail, c.max, c.alloc, c.names);
    const chosen = c.choices[s.picked];
    const isCorrect = chosen.seq === null ? red.deadlock : (!red.deadlock && R.verifySequence(c.avail, c.max, c.alloc, c.names, chosen.seq));
    if (isCorrect) {
      markChoice('graph', 'graph-choices', s.picked, 'correct');
      feedback('graph', 'ok', '✓ 正确！' + (red.deadlock
        ? '空闲资源 ' + R.vecStr(c.avail) + ' 满足不了剩余任何进程的请求，化简卡住，这些进程构成死锁。'
        : '化简顺序 ' + red.order.join(' → ') + '：每消去一个进程就释放它占有的资源，最终全部消去，无死锁。'));
      $('graph-derive').innerHTML = derivationHTML(red.steps.map((st, k) => ({
        proc: st.proc, need: st.need, workBefore: st.freeBefore, alloc: st.freed, workAfter: st.freeAfter, step: k + 1
      })), '当前无进程可被化简，剩余进程构成死锁。');
    } else {
      markChoice('graph', 'graph-choices', s.picked, 'wrong');
      const reason = chosen.seq === null
        ? '你判断为死锁，但存在化简顺序——从请求能被空闲资源满足的进程开始。'
        : seqFailReason(c.avail, c.max, c.alloc, c.names, chosen.seq);
      feedback('graph', 'bad', '✗ ' + reason + ' 点"给点提示"看第一个可消去的进程。');
    }
    afterAnswer('graph', isCorrect);
  });
  $('graph-hint').addEventListener('click', () => {
    const c = D.graphCases[S.graph.i];
    const need = R.needOf(c.max, c.alloc);
    const can = c.names.filter((n, i) => R.vecLe(need[i], c.avail));
    feedback('graph', 'hint', can.length
      ? '第一个可消去的进程：' + can.join('、') + '（请求 ≤ 空闲资源 ' + R.vecStr(c.avail) + '）。消去后把它占有的资源加回空闲集。'
      : '空闲资源 ' + R.vecStr(c.avail) + ' 满足不了任何进程的请求，化简无法开始，存在死锁。');
  });
  $('graph-next').addEventListener('click', () => {
    const s = S.graph;
    s.i = (s.i + 1) % D.graphCases.length;
    s.picked = null;
    renderGraph();
  });

  /* ---------- 初始化 ---------- */
  renderCond();
  renderSafe();
  renderReq();
  renderGraph();
  updateMastery();

  // 暴露给浏览器实机测试脚本
  window.DG = { S, renderCond, renderSafe, renderReq, renderGraph, switch: v => document.querySelector('[data-view="' + v + '"]').click() };
})();
