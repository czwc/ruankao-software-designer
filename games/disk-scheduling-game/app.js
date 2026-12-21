(function () {
  'use strict';
  const R = window.DISK_RULES;
  const D = R.data;
  const $ = id => document.getElementById(id);
  const VIEWS = ['concept', 'order', 'distance', 'feature'];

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
      b.textContent = (typeof item === 'string' || typeof item === 'number') ? String(item) : item.label;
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
  function renderReqs(id) {
    $(id).innerHTML = R.REQA.map(x => '<span class="chip">' + x + '</span>').join('');
  }
  // 把磁头移动过程渲染成逐步链条
  function moveSteps(res, limit) {
    const steps = res.steps.slice(0, limit === undefined ? res.steps.length : limit);
    return steps.map(s =>
      '<div class="step' + (s.service ? '' : ' empty') + '"><b>' + s.from + ' → ' + s.to + '</b>：移动 <span class="dist">' + s.dist + '</span> 磁道' + (s.service ? '' : '（空走/回绕，不服务请求）') + '</div>'
    ).join('');
  }

  /* ================= 第一关：算法辨析 ================= */
  function renderConcept() {
    const s = S.concept, c = D.conceptCases[s.i];
    $('concept-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.conceptCases.length + ' 题';
    $('concept-scene').textContent = c.scene;
    $('concept-ask').textContent = c.ask;
    renderChoices('concept-choices', c.choices, 'concept', i => pick('concept', 'concept-choices', i));
    resetButtons('concept');
  }
  $('concept-submit').addEventListener('click', () => {
    const s = S.concept, c = D.conceptCases[s.i];
    if (s.picked === null) { feedback('concept', 'hint', '请先选择一个答案再提交。'); return; }
    const right = s.picked === c.answer;
    if (right) {
      markChoice('concept', 'concept-choices', s.picked, 'correct');
      feedback('concept', 'ok', '✓ 正确！' + c.why);
    } else {
      markChoice('concept', 'concept-choices', s.picked, 'wrong');
      feedback('concept', 'bad', '✗ 再想想。你选的是「' + c.choices[s.picked] + '」，回忆一下这种算法的核心动作。');
    }
    afterAnswer('concept', right);
  });
  $('concept-hint').addEventListener('click', () => feedback('concept', 'hint', '思路：' + D.conceptCases[S.concept.i].why));
  $('concept-next').addEventListener('click', () => {
    S.concept.i = (S.concept.i + 1) % D.conceptCases.length;
    S.concept.picked = null;
    renderConcept();
  });

  /* ================= 第二关：下一磁道 ================= */
  function renderOrder() {
    const s = S.order, c = D.orderCases[s.i];
    $('order-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.orderCases.length + ' 题';
    $('order-scene').textContent = c.scene;
    renderReqs('order-reqs');
    $('order-derive').innerHTML = '';
    renderChoices('order-choices', c.choices, 'order', i => pick('order', 'order-choices', i));
    resetButtons('order');
  }
  $('order-submit').addEventListener('click', () => {
    const s = S.order, c = D.orderCases[s.i];
    if (s.picked === null) { feedback('order', 'hint', '请先判断下一个应服务的磁道。'); return; }
    const ans = R.orderAnswer(c);
    const right = c.choices[s.picked] === ans;
    if (right) {
      markChoice('order', 'order-choices', s.picked, 'correct');
      const res = R.run(c.algo, R.REQA, R.HEAD, c.dir);
      feedback('order', 'ok', '✓ 正确！下一个服务的是磁道 ' + ans + '。完整顺序：' + res.order.join(' → ') + '。');
      $('order-derive').innerHTML = '<h4>' + R.ALGO_NAMES[c.algo] + ' · 逐步推导</h4>' +
        '<div class="step"><b>完整服务顺序</b>：' + res.order.join(' → ') + '</div>' +
        moveSteps(res, c.k + 1) +
        '<div class="step"><b>所以第 ' + (c.k + 1) + ' 个</b>服务的是 ' + ans + '</div>';
    } else {
      markChoice('order', 'order-choices', s.picked, 'wrong');
      feedback('order', 'bad', '✗ 顺序不对，先别看答案。按「' + R.ALGO_NAMES[c.algo] + '」的规则在草稿上排一遍，点提示获取线索。');
    }
    afterAnswer('order', right);
  });
  $('order-hint').addEventListener('click', () => feedback('order', 'hint', '思路：' + D.orderCases[S.order.i].hint));
  $('order-next').addEventListener('click', () => {
    S.order.i = (S.order.i + 1) % D.orderCases.length;
    S.order.picked = null;
    renderOrder();
  });

  /* ================= 第三关：总移动距离 ================= */
  function renderDistance() {
    const s = S.distance, c = D.distanceCases[s.i];
    $('distance-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.distanceCases.length + ' 题';
    $('distance-scene').textContent = c.scene;
    renderReqs('distance-reqs');
    $('distance-derive').innerHTML = '';
    renderChoices('distance-choices', c.choices, 'distance', i => pick('distance', 'distance-choices', i));
    resetButtons('distance');
  }
  $('distance-submit').addEventListener('click', () => {
    const s = S.distance, c = D.distanceCases[s.i];
    if (s.picked === null) { feedback('distance', 'hint', '请先算出结果再提交。'); return; }
    const ans = R.distanceAnswer(c);
    const right = c.choices[s.picked] === ans;
    if (right) {
      markChoice('distance', 'distance-choices', s.picked, 'correct');
      const res = R.run(c.algo, R.REQA, R.HEAD, c.dir);
      feedback('distance', 'ok', '✓ 正确！答案是 ' + ans + (c.avg ? '（= 总移动 ' + res.moves + ' ÷ ' + R.REQA.length + ' 个请求）' : ' 磁道') + '。');
      let h = '<h4>' + R.ALGO_NAMES[c.algo] + ' · 逐段累加</h4>';
      h += '<div class="step"><b>服务顺序</b>：' + res.order.join(' → ') + '</div>';
      h += moveSteps(res);
      h += '<div class="step"><b>合计移动</b>：<span class="dist">' + res.moves + '</span> 磁道' +
        (c.avg ? '，平均寻道 = ' + res.moves + ' ÷ ' + R.REQA.length + ' = ' + ans : '') + '</div>';
      $('distance-derive').innerHTML = h;
    } else {
      markChoice('distance', 'distance-choices', s.picked, 'wrong');
      feedback('distance', 'bad', '✗ 不对。逐段累加相邻磁道差，特别注意空走到端点和回绕段也要计入。点提示看线索。');
    }
    afterAnswer('distance', right);
  });
  $('distance-hint').addEventListener('click', () => feedback('distance', 'hint', '思路：' + D.distanceCases[S.distance.i].hint));
  $('distance-next').addEventListener('click', () => {
    S.distance.i = (S.distance.i + 1) % D.distanceCases.length;
    S.distance.picked = null;
    renderDistance();
  });

  /* ================= 第四关：特性对比 ================= */
  function renderFeature() {
    const s = S.feature, c = D.featureCases[s.i];
    $('feature-progress').textContent = '第 ' + (s.i + 1) + ' / ' + D.featureCases.length + ' 题';
    $('feature-scene').textContent = c.scene;
    $('feature-ask').textContent = c.ask || '选择最符合描述的算法。';
    renderChoices('feature-choices', c.choices, 'feature', i => pick('feature', 'feature-choices', i));
    resetButtons('feature');
  }
  $('feature-submit').addEventListener('click', () => {
    const s = S.feature, c = D.featureCases[s.i];
    if (s.picked === null) { feedback('feature', 'hint', '请先选择一个答案。'); return; }
    const right = s.picked === c.answer;
    if (right) {
      markChoice('feature', 'feature-choices', s.picked, 'correct');
      feedback('feature', 'ok', '✓ 正确！' + c.why);
    } else {
      markChoice('feature', 'feature-choices', s.picked, 'wrong');
      feedback('feature', 'bad', '✗ 再想想。你选的是「' + c.choices[s.picked] + '」，对比一下各算法的核心差异。');
    }
    afterAnswer('feature', right);
  });
  $('feature-hint').addEventListener('click', () => feedback('feature', 'hint', '思路：' + D.featureCases[S.feature.i].why));
  $('feature-next').addEventListener('click', () => {
    S.feature.i = (S.feature.i + 1) % D.featureCases.length;
    S.feature.picked = null;
    renderFeature();
  });

  /* ---------- 初始化 ---------- */
  renderConcept();
  renderOrder();
  renderDistance();
  renderFeature();
  updateMastery();

  window.DG = { S, R };
})();
