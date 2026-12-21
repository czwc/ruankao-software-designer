(function () {
  'use strict';
  const R = window.TX_RULES;
  const D = R.data;
  const $ = id => document.getElementById(id);
  const VIEWS = ['acid', 'anomaly', 'serial', 'lock'];

  const S = {};
  VIEWS.forEach(v => { S[v] = { i: 0, picked: null, answered: false, correct: 0, total: 0 }; });

  function updateMastery() {
    let c = 0, t = 0;
    VIEWS.forEach(v => { c += S[v].correct; t += S[v].total; });
    $('mastery').textContent = t ? c + '/' + t : '—';
  }

  document.querySelectorAll('[data-view]').forEach(b => {
    b.addEventListener('click', () => {
      const v = b.dataset.view;
      document.querySelectorAll('[data-view]').forEach(x => x.classList.toggle('on', x === b));
      VIEWS.forEach(x => { $(x + '-view').hidden = x !== v; });
    });
  });

  function renderChoices(boxId, items, attr, onPick) {
    const box = $(boxId);
    box.innerHTML = '';
    items.forEach((item, i) => {
      const b = document.createElement('button');
      b.dataset[attr] = String(i);
      b.textContent = typeof item === 'string' ? item : item.label;
      b.addEventListener('click', () => onPick(i));
      box.appendChild(b);
    });
  }
  function resetButtons(v) {
    S[v].answered = false; // 关键：进入新题必须重置，否则选项点击守卫会拦截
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
    if (isCorrect) $(v + '-hint').disabled = true; // 答错保留提示可用
    $(v + '-next').hidden = false;
    updateMastery();
  }
  function feedback(v, cls, text) {
    const el = $(v + '-feedback');
    el.className = 'feedback ' + cls;
    el.textContent = text;
  }
  function markChoice(v, boxId, idx, cls) {
    const b = $(boxId).querySelector('[data-' + v + '="' + idx + '"]');
    if (b) b.classList.add(cls);
  }
  function pick(v, boxId, i) {
    const s = S[v];
    if (s.answered) return;
    s.picked = i;
    $(boxId).querySelectorAll('button').forEach((b, j) => b.classList.toggle('picked', j === i));
  }

  // 把操作序列渲染成彩色调度条
  function scheduleHTML(ops) {
    return ops.map(o => {
      const cls = o.op === 'r' ? 'r' : o.op === 'w' ? 'w' : o.op === 'c' ? 'c' : o.op === 'a' ? 'a' : '';
      return '<span class="' + cls + '">' + R.fmtOps([o]) + '</span>';
    }).join('　');
  }

  /* ================= 第一关：ACID / 隔离级别 ================= */
  function renderAcid() {
    const s = S.acid, c = D.acidCases[s.i];
    $('acid-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.acidCases.length + ' 题';
    $('acid-scene').textContent = c.scene;
    $('acid-ask').textContent = c.ask;
    renderChoices('acid-choices', c.choices, 'acid', i => pick('acid', 'acid-choices', i));
    resetButtons('acid');
  }
  $('acid-submit').addEventListener('click', () => {
    const s = S.acid, c = D.acidCases[s.i];
    if (s.picked === null) { feedback('acid', 'hint', '请先选择一个答案再提交。'); return; }
    const right = s.picked === c.answer;
    if (right) {
      markChoice('acid', 'acid-choices', s.picked, 'correct');
      feedback('acid', 'ok', '✓ 正确！' + c.why);
    } else {
      markChoice('acid', 'acid-choices', s.picked, 'wrong');
      feedback('acid', 'bad', '✗ 再想想。你选的是"' + c.choices[s.picked] + '"，看提示回忆这个概念。');
    }
    afterAnswer('acid', right);
  });
  $('acid-hint').addEventListener('click', () => feedback('acid', 'hint', '思路：' + D.acidCases[S.acid.i].why));
  $('acid-next').addEventListener('click', () => {
    S.acid.i = (S.acid.i + 1) % D.acidCases.length;
    S.acid.picked = null;
    renderAcid();
  });

  /* ================= 第二关：并发异常 ================= */
  const anomalyChoices = R.ANOMALY_ORDER.map(k => ({ label: R.ANOMALY_NAMES[k], key: k }));
  function renderAnomaly() {
    const s = S.anomaly, c = D.anomalyCases[s.i];
    $('anomaly-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.anomalyCases.length + ' 题';
    $('anomaly-note').textContent = c.title + '：' + c.note;
    $('anomaly-schedule').innerHTML = scheduleHTML(c.ops);
    $('anomaly-derive').innerHTML = '';
    renderChoices('anomaly-choices', anomalyChoices, 'anomaly', i => pick('anomaly', 'anomaly-choices', i));
    resetButtons('anomaly');
  }
  $('anomaly-submit').addEventListener('click', () => {
    const s = S.anomaly, c = D.anomalyCases[s.i];
    if (s.picked === null) { feedback('anomaly', 'hint', '请先判断这是哪种并发异常。'); return; }
    const detected = R.detectAnomalies(c.ops);
    const chosenKey = anomalyChoices[s.picked].key;
    const right = detected.length === 1 && detected[0] === chosenKey;
    if (right) {
      markChoice('anomaly', 'anomaly-choices', s.picked, 'correct');
      feedback('anomaly', 'ok', '✓ 正确！' + c.explain);
      $('anomaly-derive').innerHTML = '<h4>检测依据</h4>' +
        '<div class="step"><b>调度序列</b>：' + R.fmtOps(c.ops) + '</div>' +
        '<div class="step"><b>检出异常</b>：' + R.ANOMALY_NAMES[detected[0]] + '（算法从序列中唯一检出）</div>';
    } else {
      markChoice('anomaly', 'anomaly-choices', s.picked, 'wrong');
      feedback('anomaly', 'bad', '✗ 判断有偏差。再看操作序列：谁读了未提交的值？谁改了同一行？谁插入了新行？点提示看线索。');
    }
    afterAnswer('anomaly', right);
  });
  $('anomaly-hint').addEventListener('click', () => {
    const c = D.anomalyCases[S.anomaly.i];
    const tips = {
      lost: '看是否有两个事务都"先读同一数据、再各自写回"——后写会覆盖先写。',
      dirty: '看是否有事务读了别人"未提交就写入"的值，而那个事务后来回滚（A 操作）。',
      nonrepeat: '看是否同一事务两次读同一行，中间有人修改并提交（C 操作）。',
      phantom: '看是否同一事务两次按条件查询，中间有人插入新行并提交。'
    };
    feedback('anomaly', 'hint', '线索：' + tips[c.expect]);
  });
  $('anomaly-next').addEventListener('click', () => {
    S.anomaly.i = (S.anomaly.i + 1) % D.anomalyCases.length;
    S.anomaly.picked = null;
    renderAnomaly();
  });

  /* ================= 第三关：冲突可串行化 ================= */
  function serialChoiceCorrect(cs, choice) {
    if (choice.serializable === false) return !cs.serializable;
    if (choice.seq === null) return cs.serializable && cs.edges.length === 0;
    return cs.serializable && choice.seq.join(',') === cs.order.join(',');
  }
  function renderSerial() {
    const s = S.serial, c = D.serialCases[s.i];
    $('serial-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.serialCases.length + ' 题';
    $('serial-note').textContent = c.title + '：' + c.note;
    $('serial-schedule').innerHTML = scheduleHTML(c.ops);
    $('serial-derive').innerHTML = '';
    renderChoices('serial-choices', c.choices, 'serial', i => pick('serial', 'serial-choices', i));
    resetButtons('serial');
  }
  $('serial-submit').addEventListener('click', () => {
    const s = S.serial, c = D.serialCases[s.i];
    if (s.picked === null) { feedback('serial', 'hint', '请先选择等价串行序列或判断是否不可串行化。'); return; }
    const cs = R.conflictSerializable(c.ops);
    const chosen = c.choices[s.picked];
    const right = serialChoiceCorrect(cs, chosen);
    if (right) {
      markChoice('serial', 'serial-choices', s.picked, 'correct');
      feedback('serial', 'ok', '✓ 正确！' + (cs.serializable
        ? '优先图无环，拓扑排序得到等价串行序列 ' + cs.order.join(' → ') + '，该调度冲突可串行化。'
        : '优先图存在环，无法拓扑排序，该调度不可串行化。'));
      let h = '<h4>优先图与推导</h4>';
      if (cs.edges.length) {
        cs.edges.forEach(e => { h += '<div class="step"><b>' + e.from + ' → ' + e.to + '</b>（数据 ' + e.x + '）：' + e.reason + '</div>'; });
      } else {
        h += '<div class="step"><b>无冲突边</b>：各事务访问的数据没有交集，任意顺序均可。</div>';
      }
      h += cs.serializable
        ? '<div class="step"><b>拓扑序</b>：' + cs.order.join(' → ') + '（无环）</div>'
        : '<div class="step bad"><b>检测到环</b>：存在循环依赖，不可串行化</div>';
      $('serial-derive').innerHTML = h;
    } else {
      markChoice('serial', 'serial-choices', s.picked, 'wrong');
      feedback('serial', 'bad', '✗ 不对。先找冲突操作（不同事务访问同一数据且至少一个写），画出优先图，再拓扑排序。点提示看第一条边。');
    }
    afterAnswer('serial', right);
  });
  $('serial-hint').addEventListener('click', () => {
    const c = D.serialCases[S.serial.i];
    const cs = R.conflictSerializable(c.ops);
    feedback('serial', 'hint', cs.edges.length
      ? '第一条优先边：' + cs.edges[0].from + ' → ' + cs.edges[0].to + '（因 ' + cs.edges[0].reason + '）。接着找全所有边，看有没有环。'
      : '这些操作之间没有冲突（访问的数据不同），优先图无边，任意串行顺序都等价。');
  });
  $('serial-next').addEventListener('click', () => {
    S.serial.i = (S.serial.i + 1) % D.serialCases.length;
    S.serial.picked = null;
    renderSerial();
  });

  /* ================= 第四关：两段锁协议 ================= */
  const lockChoices = [
    { label: '遵守两段锁协议（2PL）', ok: true },
    { label: '违反 2PL：解锁后又申请新锁', ok: false }
  ];
  function renderLock() {
    const s = S.lock, c = D.lockCases[s.i];
    $('lock-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.lockCases.length + ' 题';
    $('lock-note').textContent = c.title + '：' + c.note;
    $('lock-schedule').innerHTML = scheduleHTML(c.ops);
    $('lock-derive').innerHTML = '';
    renderChoices('lock-choices', lockChoices, 'lock', i => pick('lock', 'lock-choices', i));
    resetButtons('lock');
  }
  $('lock-submit').addEventListener('click', () => {
    const s = S.lock, c = D.lockCases[s.i];
    if (s.picked === null) { feedback('lock', 'hint', '请先判断是否遵守 2PL。'); return; }
    const res = R.check2PL(c.ops);
    const right = lockChoices[s.picked].ok === res.valid;
    if (right) {
      markChoice('lock', 'lock-choices', s.picked, 'correct');
      feedback('lock', 'ok', '✓ 正确！' + c.explain);
      let h = '<h4>阶段划分</h4>';
      h += '<div class="step"><b>增长阶段</b>：' + (res.growing.length ? res.growing.map(i => R.fmtOps([c.ops[i]])).join(' → ') : '无') + '</div>';
      h += '<div class="step"><b>收缩阶段</b>：' + (res.shrinking.length ? res.shrinking.map(i => R.fmtOps([c.ops[i]])).join(' → ') : '无') + '</div>';
      if (!res.valid) {
        h += '<div class="step bad"><b>违规点</b>：' + res.violations.map(v => R.fmtOps([v.op])).join('、') + ' 在第一个解锁之后又加锁</div>';
      }
      $('lock-derive').innerHTML = h;
    } else {
      markChoice('lock', 'lock-choices', s.picked, 'wrong');
      feedback('lock', 'bad', '✗ 再想。找到第一个"解锁 UL"的位置，检查它后面是否还出现了加锁（SL 或 XL）。点提示定位。');
    }
    afterAnswer('lock', right);
  });
  $('lock-hint').addEventListener('click', () => {
    const c = D.lockCases[S.lock.i];
    const res = R.check2PL(c.ops);
    feedback('lock', 'hint', res.firstUnlock < 0
      ? '这个序列里没有解锁操作，全部是加锁阶段，自然遵守 2PL。'
      : '第一个解锁是 ' + R.fmtOps([c.ops[res.firstUnlock]]) + '。它后面' + (res.violations.length
        ? '又出现了 ' + res.violations.map(v => R.fmtOps([v.op])).join('、') + '，所以违反 2PL。'
        : '没有加锁操作，所以遵守 2PL。'));
  });
  $('lock-next').addEventListener('click', () => {
    S.lock.i = (S.lock.i + 1) % D.lockCases.length;
    S.lock.picked = null;
    renderLock();
  });

  /* ---------- 初始化 ---------- */
  renderAcid();
  renderAnomaly();
  renderSerial();
  renderLock();
  updateMastery();

  window.DG = { S, renderAcid, renderAnomaly, renderSerial, renderLock };
})();
