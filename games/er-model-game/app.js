(function () {
  'use strict';
  const R = window.ER_RULES;
  const $ = id => document.getElementById(id);

  const LEVELS = [
    {
      v: 'rule', cases: R.data.ruleCases,
      answer: c => R.ruleAnswer(c),
      scene: c => c.text + '<br><b>应选择哪种处理方式？</b>',
      hint: c => '每个实体单独成关系；1:1、1:n 都不单独成模式（并入一端，加外键）；m:n 与三元 m:n 必须单独成模式，主键为各端码组合。',
      derive: (c, ans) => {
        const info = R.ruleInfo(c.k);
        return '<div class="step"><b>' + info.cn + '</b></div>' +
          '<div class="step"><b>规则</b>：' + info.sem + '</div>' +
          '<div class="step"><b>结论</b>：' + ans + '。</div>';
      }
    },
    {
      v: 'count', cases: R.data.countCases,
      answer: c => R.countAnswer(c),
      scene: c => 'E-R 结构：' + c.text,
      hint: c => '关系模式数 = 实体数 + 必须单独转换的联系数（m:n 与三元 m:n）。1:1、1:n 并入实体，不额外增加。',
      derive: (c, ans) => {
        const rels = R.convert(c.er);
        const lines = rels.map(r => '<div class="step"><b>' + r.rel + '</b>（' + r.from + '）：属性 {' + r.attrs.join('、') + '}，主键 {' + r.pk.join('、') + '}' + (r.fk.length ? '，外键 {' + r.fk.join('、') + '}' : '') + '</div>');
        lines.push('<div class="step"><b>共 ' + ans + ' 个关系模式</b>：' + rels.length + ' 个实体各转 1 个 + m:n/三元联系单独转 ' + (rels.filter(x=>x.from.indexOf('m:n')>=0).length) + ' 个。</div>');
        return lines.join('');
      }
    },
    {
      v: 'key', cases: R.data.keyCases,
      answer: c => R.keyAnswer(c),
      scene: c => c.text,
      hint: c => 'm:n 联系模式主键=各端实体码组合；1:n 在 n 端加 1 端码作外键；1:1 在一端加另一端码作外键。注意主键用“+”连接。',
      derive: (c, ans) => {
        const r = R.convert(c.er).find(x => x.rel === c.rel);
        return '<div class="step"><b>目标关系模式</b>：' + c.rel + '，属性 {' + r.attrs.join('、') + '}</div>' +
          '<div class="step"><b>主键</b>：{' + r.pk.join('、') + '} ｜ <b>外键</b>：{' + (r.fk.join('、') || '无') + '}</div>' +
          '<div class="step"><b>本题问的是' + (c.kind === 'pk' ? '主键' : '外键') + '</b> → ' + ans + '。</div>';
      }
    }
  ];

  const S = {};
  LEVELS.forEach(L => { S[L.v] = { i: 0, picked: null, answered: false, correct: 0, total: 0 }; });
  const $v = (v, s) => $(v + '-' + s);
  function updateMastery() {
    let c = 0, t = 0;
    LEVELS.forEach(L => { c += S[L.v].correct; t += S[L.v].total; });
    $('mastery').textContent = t ? c + '/' + t : '—';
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
    s.answered = false; s.picked = null;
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
      const ans = L.answer(c);
      const right = String(c.choices[s.picked]) === String(ans);
      const btn = $v(L.v, 'choices').querySelector('[data-' + L.v + '="' + s.picked + '"]');
      if (right) {
        btn.classList.add('correct');
        show(L, 'ok', '✓ 正确！答案 ' + ans + '。');
        $v(L.v, 'derive').innerHTML = L.derive(c, ans);
      } else {
        btn.classList.add('wrong');
        show(L, 'bad', '✗ 再想想。你选的是 ' + c.choices[s.picked] + '，按 E-R 转换规则重新推一遍。');
      }
      s.answered = true; s.total++;
      if (right) s.correct++;
      $v(L.v, 'submit').disabled = true;
      if (right) $v(L.v, 'hint').disabled = true;
      $v(L.v, 'next').hidden = false;
      updateMastery();
    });
    $v(L.v, 'hint').addEventListener('click', () => show(L, 'hint', '思路：' + L.hint(L.cases[S[L.v].i])));
    $v(L.v, 'next').addEventListener('click', () => {
      const s = S[L.v]; s.i = (s.i + 1) % L.cases.length; s.picked = null; render(L);
    });
    render(L);
  });
  updateMastery();
  window.APP = { S, LEVELS };
})();
