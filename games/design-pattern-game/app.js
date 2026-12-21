(function () {
  'use strict';
  const R = window.DP_RULES;
  const $ = id => document.getElementById(id);

  function explainPattern(key) {
    const p = R.info(key);
    return '<div class="step"><b>' + p.cn + '</b>（' + p.en + '，' + p.cat + '）</div>' +
      '<div class="step"><b>意图</b>：' + p.intent + '</div>' +
      '<div class="step"><b>识别钩子词</b>：' + p.hook + '</div>';
  }
  const LEVELS = [
    { v: 'class', cases: R.data.classCases, answer: c => R.classAnswer(c), scene: c => '某模式描述如下：<em>' + c.text + '</em><br>它属于哪一类设计模式？', hint: c => '创建型管“怎么创建对象”，结构型管“类与对象如何组合成结构”，行为型管“对象间如何交互与职责分配”。', derive: (c, ans) => explainPattern(c.p) + '<div class="step"><b>归类</b>：' + R.info(c.p).cn + ' 属于 ' + ans + '。</div>' },
    { v: 'scene', cases: R.data.sceneCases, answer: c => R.sceneAnswer(c), scene: c => '场景：' + c.text + '<br><b>应选哪种设计模式？</b>', hint: c => '先找场景里的“钩子词”：唯一实例→单例，接口不兼容→适配器，部分-整体树→组合，动态加功能→装饰，控制访问→代理。', derive: (c, ans) => explainPattern(c.p) + '<div class="step"><b>本题场景</b>：' + c.text + '</div><div class="step"><b>结论</b>：钩子词与 ' + R.info(c.p).hook + ' 对应 → 选 ' + ans + '。</div>' },
    { v: 'mix', cases: R.data.mixCases, answer: c => R.mixAnswer(c), scene: c => c.text + '<br><b>这里用的是哪种模式？</b>', hint: c => '适配器=转换接口（补救），桥接=双维度分离，装饰=增强功能，代理=控制访问，中介者=集中交互，观察者=广播通知。', derive: (c, ans) => explainPattern(c.p) + '<div class="step"><b>辨析关键</b>：' + c.text + '</div><div class="step"><b>结论</b>：' + ans + '。</div>' }
  ];
  const S = {};
  LEVELS.forEach(L => { S[L.v] = { i: 0, picked: null, answered: false, lastRight: false, correct: 0, total: 0, wrongs: 0, recorded: new Set(), wrongItems: new Map() }; });
  const $v = (v, s) => $(v + '-' + s);
  function updateMastery() {
    let c = 0, t = 0, w = 0;
    LEVELS.forEach(L => { c += S[L.v].correct; t += S[L.v].total; w += S[L.v].wrongs; });
    $('mastery').textContent = t ? c + '/' + t + ' 首次正确 · 错题 ' + w : '—';
    if ($('review-count')) $('review-count').textContent = String(w);
  }
  function renderReview() {
    const box = $('review-items');
    if (!box) return;
    box.innerHTML = '';
    LEVELS.forEach(L => S[L.v].wrongItems.forEach(({case: c, selected}) => {
      const row = document.createElement('div'); row.className = 'step';
      row.innerHTML = '<b>' + L.v.toUpperCase() + ' · ' + c.text + '</b><br>首次选择：' + selected + '<br>建议复习本页对应考点，再过一会儿遮住讲解重新回忆。';
      box.appendChild(row);
    }));
    $('review').hidden = box.childElementCount === 0;
  }
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.view;
    document.querySelectorAll('[data-view]').forEach(x => x.classList.toggle('on', x === b));
    LEVELS.forEach(L => { $(L.v + '-view').hidden = L.v !== v; });
  }));
  function renderChoices(L, items) {
    const box = $v(L.v, 'choices'); box.innerHTML = '';
    items.forEach((item, i) => {
      const b = document.createElement('button');
      b.dataset[L.v] = String(i); b.textContent = String(item);
      b.addEventListener('click', () => pick(L, i)); box.appendChild(b);
    });
  }
  function reset(L) {
    const s = S[L.v]; s.answered = false; s.lastRight = false; s.picked = null;
    $v(L.v, 'submit').disabled = false; $v(L.v, 'hint').disabled = false; $v(L.v, 'next').hidden = true;
    $v(L.v, 'feedback').className = 'feedback'; $v(L.v, 'feedback').textContent = '';
    $v(L.v, 'derive').innerHTML = '';
  }
  function pick(L, i) {
    const s = S[L.v]; if (s.answered) return;
    s.picked = i; $v(L.v, 'choices').querySelectorAll('button').forEach((b, j) => b.classList.toggle('picked', j === i));
  }
  function show(L, cls, text) { const el = $v(L.v, 'feedback'); el.className = 'feedback ' + cls; el.textContent = text; }
  function render(L) {
    const s = S[L.v], c = L.cases[s.i];
    $v(L.v, 'progress').textContent = '第 ' + (s.i + 1) + ' / ' + L.cases.length + ' 题';
    $v(L.v, 'scene').innerHTML = L.scene(c); renderChoices(L, c.choices); reset(L);
  }
  LEVELS.forEach(L => {
    $v(L.v, 'submit').addEventListener('click', () => {
      const s = S[L.v], c = L.cases[s.i];
      if (s.picked === null) { show(L, 'hint', '请先选择一个答案再提交。'); return; }
      if (s.answered) return;
      const ans = String(L.answer(c)), selected = String(c.choices[s.picked]), right = selected === ans;
      s.lastRight = right;
      if (!s.recorded.has(s.i)) {
        s.recorded.add(s.i); s.total++;
        if (right) s.correct++;
        else {
          s.wrongs++; s.wrongItems.set(s.i, { case: c, selected });
          renderReview();
        }
      }
      const btn = $v(L.v, 'choices').querySelector('[data-' + L.v + '="' + s.picked + '"]');
      if (right) {
        btn.classList.add('correct'); show(L, 'ok', '✓ 正确！答案 ' + ans + '。');
        $v(L.v, 'derive').innerHTML = L.derive(c, ans);
        s.answered = true; $v(L.v, 'submit').disabled = true; $v(L.v, 'hint').disabled = true;
        $v(L.v, 'next').hidden = false;
      } else {
        btn.classList.add('wrong');
        show(L, 'bad', '还不对。你选了“' + selected + '”。先用提示找出判断依据，再重新选择；修正前不能跳过。');
        s.answered = false; $v(L.v, 'submit').disabled = false; $v(L.v, 'next').hidden = true;
        $v(L.v, 'choices').querySelectorAll('button').forEach(b => b.classList.remove('picked'));
        s.picked = null;
      }
      updateMastery();
    });
    $v(L.v, 'hint').addEventListener('click', () => show(L, 'hint', '思路：' + L.hint(L.cases[S[L.v].i])));
    $v(L.v, 'next').addEventListener('click', () => {
      const s = S[L.v];
      if (!s.lastRight) { show(L, 'hint', '先修正本题，再进入下一题。'); return; }
      s.i = (s.i + 1) % L.cases.length; render(L);
    });
    render(L);
  });
  updateMastery();
  window.APP = { S, LEVELS };
})();
