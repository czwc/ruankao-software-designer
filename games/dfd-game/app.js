(function () {
  'use strict';
  const D = window.DFD_RULES;
  const $ = id => document.getElementById(id);

  const LEVELS = [
    {
      v: 'elem', cases: D.data.elemCases,
      answer: c => D.elemAnswer(c),
      scene: c => c.text + '<br><b>这是 DFD 中的哪种元素？</b>',
      hint: c => '外部实体在系统外，加工做变换（有编号），数据流是箭头，数据存储是双横线/开口矩形。',
      derive: (c, ans) => {
        const e = D.elemInfo(c.k);
        return '<div class="step"><b>' + e.cn + '</b></div>' +
          '<div class="step"><b>含义</b>：' + e.sem + '</div>' +
          '<div class="step"><b>钩子词</b>：' + e.hook + '</div>' +
          '<div class="step"><b>结论</b>：' + ans + '。</div>';
      }
    },
    {
      v: 'balance', cases: D.data.balanceCases,
      answer: c => D.balanceAnswer(c),
      scene: c => c.note + '<br><b>父图与子图是否平衡？</b>',
      hint: c => '平衡=子图对外的输入流集合=父加工的输入流集合，且输出流集合也相等。多一条或少一条都不平衡。',
      derive: (c, ans) => {
        const inOk = D.sameSet(c.parentIn, c.subIn), outOk = D.sameSet(c.parentOut, c.subOut);
        return '<div class="step"><b>父加工输入</b>：{' + c.parentIn.join('、') + '} ｜ <b>子图边界输入</b>：{' + c.subIn.join('、') + '} → ' + (inOk ? '一致 ✓' : '不一致 ✗') + '</div>' +
          '<div class="step"><b>父加工输出</b>：{' + c.parentOut.join('、') + '} ｜ <b>子图边界输出</b>：{' + (c.subOut.join('、') || '无') + '} → ' + (outOk ? '一致 ✓' : '不一致 ✗') + '</div>' +
          '<div class="step"><b>结论</b>：' + (ans === '平衡' ? '输入输出均一致 → 父子图平衡' : '输入或输出不一致 → 父子图不平衡') + '。</div>';
      }
    },
    {
      v: 'principle', cases: D.data.principleCases,
      answer: c => D.principleAnswer(c),
      scene: c => c.text,
      hint: c => '有进无出=黑洞，有出无进=奇迹，输出信息超出输入=灰洞，加工直连缺存储=违反存储中转，流/加工命名笼统=违反命名编号。',
      derive: (c, ans) => {
        const p = D.principleInfo(c.k);
        return '<div class="step"><b>' + p.cn + '</b></div>' +
          '<div class="step"><b>含义</b>：' + p.sem + '</div>' +
          '<div class="step"><b>如何修正</b>：' + p.fix + '</div>' +
          '<div class="step"><b>结论</b>：' + ans + '。</div>';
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
        show(L, 'bad', '✗ 再想想。你选的是 ' + c.choices[s.picked] + '，按 DFD 规则重新判断。');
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
