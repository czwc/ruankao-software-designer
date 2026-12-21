(function () {
  'use strict';
  const RU = window.UML_RULES;
  const $ = id => document.getElementById(id);

  const LEVELS = [
    {
      v: 'graph', cases: RU.data.graphCases,
      answer: c => RU.graphAnswer(c),
      scene: c => '需求：' + c.text + '<br><b>应使用哪种 UML 图？</b>',
      hint: c => '静态图看“结构”（类/对象/构件/部署/包），动态图看“行为与交互”（用例/顺序/通信/状态/活动/定时）。抓用途关键词。',
      derive: (c, ans) => {
        const g = RU.graphInfo(c.k);
        return '<div class="step"><b>' + g.cn + '</b>（' + g.cat + '图）</div>' +
          '<div class="step"><b>用途</b>：' + g.use + '</div>' +
          '<div class="step"><b>钩子词</b>：' + g.hook + '</div>' +
          '<div class="step"><b>结论</b>：本题需求匹配 → ' + ans + '。</div>';
      }
    },
    {
      v: 'rel', cases: RU.data.relCases,
      answer: c => RU.relAnswer(c),
      scene: c => c.text + '<br><b>这是哪种关系？</b>',
      hint: c => '实心菱形=组合（强），空心菱形=聚合（弱），空心三角实线=泛化继承，空心三角虚线=实现接口，虚线箭头=依赖，普通实线=关联。',
      derive: (c, ans) => {
        const r = RU.relInfo(c.k);
        return '<div class="step"><b>' + r.cn + '</b></div>' +
          '<div class="step"><b>语义</b>：' + r.sem + '</div>' +
          '<div class="step"><b>图形</b>：' + r.gly + ' ｜ <b>钩子词</b>：' + r.hook + '</div>' +
          '<div class="step"><b>结论</b>：' + ans + '。</div>';
      }
    },
    {
      v: 'uc', cases: RU.data.ucCases,
      answer: c => RU.ucAnswer(c),
      scene: c => c.text + '<br><b>这是哪种用例关系？</b>',
      hint: c => 'include=公共行为、必然发生；extend=条件触发、可选增强；泛化=一般与特殊的 is-a。注意二者箭头方向相反。',
      derive: (c, ans) => {
        const u = RU.ucInfo(c.k);
        return '<div class="step"><b>' + u.cn + '</b></div>' +
          '<div class="step"><b>语义</b>：' + u.sem + '</div>' +
          '<div class="step"><b>箭头方向</b>：' + u.arrow + '</div>' +
          '<div class="step"><b>结论</b>：' + ans + '。</div>';
      }
    }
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
    LEVELS.forEach(L => S[L.v].wrongItems.forEach(({ case: c, selected }, index) => {
      const row = document.createElement('div'); row.className = 'step';
      row.innerHTML = '<b>' + L.v.toUpperCase() + ' · ' + c.text + '</b><br>首次选择：' + selected + '<br>先回忆图的用途、关系语义或箭头方向，再解释为何排除其他选项。';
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
      b.addEventListener('click', () => pick(L, i));
      box.appendChild(b);
    });
  }
  function reset(L) {
    const s = S[L.v];
    s.answered = false; s.lastRight = false; s.picked = null;
    $v(L.v, 'submit').disabled = false; $v(L.v, 'hint').disabled = false;
    $v(L.v, 'next').hidden = true;
    $v(L.v, 'feedback').className = 'feedback'; $v(L.v, 'feedback').innerHTML = '';
    $v(L.v, 'derive').innerHTML = '';
  }
  function pick(L, i) {
    const s = S[L.v]; if (s.answered) return;
    s.picked = i;
    $v(L.v, 'choices').querySelectorAll('button').forEach((b, j) => b.classList.toggle('picked', j === i));
  }
  function show(L, cls, text) {
    const el = $v(L.v, 'feedback'); el.className = 'feedback ' + cls; el.innerHTML = text;
  }
  function render(L) {
    const s = S[L.v], c = L.cases[s.i];
    $v(L.v, 'progress').textContent = '第 ' + (s.i + 1) + ' / ' + L.cases.length + ' 题';
    $v(L.v, 'scene').innerHTML = L.scene(c);
    renderChoices(L, c.choices); reset(L);
  }
  LEVELS.forEach(L => {
    $v(L.v, 'submit').addEventListener('click', () => {
      const s = S[L.v], c = L.cases[s.i];
      if (s.picked === null) { show(L, 'hint', '请先选择一个答案再提交。'); return; }
      if (s.answered) return;
      const ans = L.answer(c);
      const selected = String(c.choices[s.picked]);
      const right = selected === String(ans);
      s.lastRight = right;
      if (!s.recorded.has(s.i)) {
        s.recorded.add(s.i); s.total++;
        if (right) s.correct++;
        else { s.wrongs++; s.wrongItems.set(s.i, { case: c, selected }); renderReview(); }
      }
      const btn = $v(L.v, 'choices').querySelector('[data-' + L.v + '="' + s.picked + '"]');
      if (right) {
        btn.classList.add('correct');
        show(L, 'ok', '✓ 正确！答案 ' + ans + '。');
        $v(L.v, 'derive').innerHTML = L.derive(c, ans);
        s.answered = true;
        $v(L.v, 'submit').disabled = true; $v(L.v, 'hint').disabled = true;
        $v(L.v, 'next').hidden = false;
      } else {
        btn.classList.add('wrong');
        show(L, 'bad', '✗ 再想想。你选的是 ' + selected + '。先用提示复核用途、语义或箭头方向，再重新选择；订正前不能跳过。');
        s.answered = false;
        $v(L.v, 'submit').disabled = false; $v(L.v, 'next').hidden = true;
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
