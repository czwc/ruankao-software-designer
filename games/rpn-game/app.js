(function () {
  'use strict';
  const R = window.RPN_RULES;
  const $ = id => document.getElementById(id);
  const LEVELS = [
    {
      v: 'convert', cases: R.data.convertCases,
      answer: c => R.convertAnswer(c),
      scene: c => '用栈模拟，把中缀表达式「' + c.expr + '」转换为后缀表达式（逆波兰式）。',
      hint: c => {
        const t = R.toPostfix(c.expr).trace[t0(c)];
        return '逐个符号扫描：操作数直接输出，左括号入栈，运算符要先弹出栈中优先级 ≥ 它的再入栈。后缀结果是 ' + R.convertAnswer(c) + '。';
      },
      derive: (c, ans) => {
        const t = R.toPostfix(c.expr).trace;
        return '<div class="step"><b>扫描轨迹</b>（符号 → 栈 | 输出）：</div>' +
          t.map(s => '<div class="step"><b>' + s.ch + '</b> → 栈[' + s.stack + '] | 输出 ' + s.out + '</div>').join('') +
          '<div class="step"><b>最终后缀式</b>：' + ans + '</div>';
      }
    },
    {
      v: 'eval', cases: R.data.evalCases,
      answer: c => R.evalAnswer(c),
      scene: c => '求后缀表达式「' + c.post + '」的值（除法取整数商）。',
      hint: c => '遇数字入栈；遇运算符弹两个数，先弹的是右操作数 b、后弹的是左操作数 a，算 a op b。结果是 ' + R.evalAnswer(c) + '。',
      derive: (c, ans) => {
        const t = R.evalPostfix(c.post).trace;
        return t.map(s => '<div class="step"><b>读 ' + s.ch + '</b> → 栈 = [' + s.stack + ']</div>').join('') +
          '<div class="step"><b>求值结果</b>：' + ans + '</div>';
      }
    },
    {
      v: 'stack', cases: R.data.stackCases,
      answer: c => R.stackAnswer(c),
      scene: c => '用栈求后缀式「' + c.post + '」的值。处理完第 ' + c.step + ' 个符号后（从 0 开始计），栈内容从底到顶是什么？格式如「3,20」。',
      hint: c => '按顺序逐个符号模拟入栈/出栈，数到第 ' + c.step + ' 个符号时看栈。完整求值结果 = ' + R.evalPostfix(c.post).value + '。',
      derive: (c, ans) => {
        const t = R.evalPostfix(c.post).trace;
        return t.map((s, i) => '<div class="step' + (i === c.step ? '' : '') + '"><b>第' + i + '步 读 ' + s.ch + '</b> → 栈 = [' + (s.stack || '空') + ']' + (i === c.step ? ' ← 题目所问' : '') + '</div>').join('');
      }
    }
  ];
  function t0(c) { return 0; }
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
    const box = $v(L.v, 'choices');
    box.innerHTML = '';
    items.forEach((item, i) => {
      const b = document.createElement('button');
      b.dataset[L.v] = String(i);
      b.textContent = String(item);
      b.addEventListener('click', () => pick(L, i));
      box.appendChild(b);
    });
  }
  function reset(L) {
    const s = S[L.v];
    s.answered = false;
    $v(L.v, 'submit').disabled = false;
    $v(L.v, 'hint').disabled = false;
    $v(L.v, 'next').hidden = true;
    $v(L.v, 'feedback').className = 'feedback';
    $v(L.v, 'feedback').textContent = '';
    $v(L.v, 'derive').innerHTML = '';
  }
  function pick(L, i) {
    const s = S[L.v];
    if (s.answered) return;
    s.picked = i;
    $v(L.v, 'choices').querySelectorAll('button').forEach((b, j) => b.classList.toggle('picked', j === i));
  }
  function show(L, cls, text) {
    const el = $v(L.v, 'feedback');
    el.className = 'feedback ' + cls;
    el.textContent = text;
  }
  function render(L) {
    const s = S[L.v], c = L.cases[s.i];
    $v(L.v, 'progress').textContent = '第 ' + (s.i + 1) + ' / ' + L.cases.length + ' 题';
    $v(L.v, 'scene').textContent = L.scene(c);
    renderChoices(L, c.choices);
    reset(L);
  }
  LEVELS.forEach(L => {
    $v(L.v, 'submit').addEventListener('click', () => {
      const s = S[L.v], c = L.cases[s.i];
      if (s.picked === null) { show(L, 'hint', '请先选择一个答案再提交。'); return; }
      const ans = L.answer(c);
      const right = c.choices[s.picked] === ans;
      const btn = $v(L.v, 'choices').querySelector('[data-' + L.v + '="' + s.picked + '"]');
      if (right) {
        btn.classList.add('correct');
        show(L, 'ok', '✓ 正确！答案 ' + ans + '。');
        $v(L.v, 'derive').innerHTML = L.derive(c, ans);
      } else {
        btn.classList.add('wrong');
        show(L, 'bad', '✗ 再想想。你选的是 ' + c.choices[s.picked] + '，拿张纸用栈重新模拟一遍。');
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
      const s = S[L.v];
      s.i = (s.i + 1) % L.cases.length;
      s.picked = null;
      render(L);
    });
    render(L);
  });
  updateMastery();
  window.APP = { S, LEVELS };
})();
