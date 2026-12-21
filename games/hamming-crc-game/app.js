(function () {
  'use strict';
  const R = window.HAMMING_RULES;
  const $ = id => document.getElementById(id);
  const LEVELS = [
    {
      v: 'k', cases: R.data.kCases,
      answer: c => R.kAnswer(c),
      scene: c => '数据位为 ' + c.m + ' 位，则至少需要多少位校验位（海明码）？',
      hint: c => '找最小的 k，使 2ᵏ ≥ ' + c.m + ' + k + 1。逐个 k 试。',
      derive: (c, ans) => {
        const lines = [];
        for (let k = 0; k <= ans + 1; k++) {
          const lhs = Math.pow(2, k), rhs = c.m + k + 1;
          lines.push('<div class="step"><b>k=' + k + '</b>：2ᵏ=' + lhs + ' ' + (lhs >= rhs ? '≥' : '<') + ' m+k+1=' + rhs + (k === ans ? ' ✓ 满足' : '') + '</div>');
        }
        return lines.join('') + '<div class="step"><b>答案</b>：最少 ' + ans + ' 位校验位</div>';
      }
    },
    {
      v: 'hamming', cases: R.data.hammingCases,
      answer: c => R.hammingAnswer(c),
      scene: c => '数据位 ' + c.data + '（共 ' + c.data.length + ' 位），求偶校验海明码（校验位在 1、2、4 位，位置从 1 开始）。',
      hint: c => '校验位放 1/2/4 位，数据依次填 3/5/6/7 位，再按各组偶校验求 P1/P2/P4。',
      derive: (c, ans) => {
        const e = R.hammingEncode(c.data);
        return '<div class="step"><b>校验位位置</b>：' + e.parityPos.join('、') + '（2 的幂次）</div>' +
          '<div class="step"><b>数据位</b> ' + c.data + ' 依次填入 3、5、6、7 位</div>' +
          '<div class="step"><b>偶校验求得</b> P1=第1位、P2=第2位、P4=第4位，使各组 1 的个数为偶</div>' +
          '<div class="step"><b>完整海明码（第1→7位）</b>：' + e.code + '</div>' +
          '<div class="step"><b>答案</b>：' + ans + '</div>';
      }
    },
    {
      v: 'crc', cases: R.data.crcCases,
      answer: c => R.crcAnswer(c),
      scene: c => '数据 ' + c.data + '，生成多项式 G=' + c.gen + '。求 CRC 冗余码（FCS，模 2 除法余数）。',
      hint: c => 'G 有 ' + c.gen.length + ' 位，在数据后补 ' + (c.gen.length - 1) + ' 个 0，再逐位异或除法。',
      derive: (c, ans) => {
        const r = c.gen.length - 1;
        return '<div class="step"><b>补 0</b>：G 为 ' + c.gen.length + ' 位 → 数据后补 ' + r + ' 个 0，得 ' + c.data + '0'.repeat(r) + '</div>' +
          '<div class="step"><b>模 2 除法</b>：逐位与 G=' + c.gen + ' 异或（相同为 0、不同为 1，不借位）</div>' +
          '<div class="step"><b>余数 FCS</b>：' + ans + '</div>' +
          '<div class="step"><b>发送码字</b>：' + R.codeword(c.data, c.gen) + '</div>';
      }
    }
  ];
  const S = {};
  LEVELS.forEach(L => { S[L.v] = { i: 0, picked: null, answered: false, correct: 0, total: 0, firstTotal: 0, firstCorrect: 0, wrongs: 0, wrongItems: [], recorded: new Set() }; });
  const $v = (v, s) => $(v + '-' + s);
  function updateMastery() {
    let c = 0, t = 0, ft = 0, fc = 0, fw = 0;
    const lines = [];
    LEVELS.forEach(L => {
      const s = S[L.v];
      c += s.correct; t += s.total;
      ft += s.firstTotal; fc += s.firstCorrect; fw += s.wrongs;
      s.wrongItems.forEach(x => { const tab=document.querySelector('[data-view="'+L.v+'"]'); const vn=tab?tab.textContent.replace(/^[①②③④⑤⑥]\s*/,''):L.v; lines.push(vn+' 第 '+(x+1)+' 题'); });
    });
    $('mastery').textContent = ft ? fc + '/' + ft + ' 首次正确 · ' + fw + ' 题订正' : '—';
    let rv = $('review');
    if (!rv) {
      rv = document.createElement('div');
      rv.id = 'review';
      rv.style.cssText = 'margin:14px 0;padding:12px 16px;border:1px solid rgba(246,200,111,.4);border-radius:12px;background:rgba(246,200,111,.08);color:#f6c86f;font-size:13px;line-height:1.7';
      const anchor = $('mastery').closest('header');
      if (anchor && anchor.after) anchor.after(rv);
      else $('mastery').parentElement.appendChild(rv);
    }
    rv.hidden = !lines.length;
    if (lines.length) rv.innerHTML = '<b>本轮错题回顾</b><br>' + lines.join('、') + '：遮住解析，换一组数据重算一遍。';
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
    $v(L.v, 'choices').querySelectorAll('button').forEach((b, j) => {
      b.classList.toggle('picked', j === i);
      if (j !== i) b.classList.remove('wrong');
    });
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
      if (s.answered) return;
      const ans = L.answer(c);
      const right = c.choices[s.picked] === ans;
      const btn = $v(L.v, 'choices').querySelector('[data-' + L.v + '="' + s.picked + '"]');
      if (!s.recorded.has(s.i)) {
        s.recorded.add(s.i);
        s.firstTotal++;
        if (right) s.firstCorrect++;
        else { s.wrongs++; s.wrongItems.push(s.i); }
      }
      s.total++;
      if (right) {
        s.correct++;
        s.answered = true;
        btn.classList.add('correct');
        show(L, 'ok', '✓ 正确！答案 ' + ans + '。');
        $v(L.v, 'derive').innerHTML = L.derive(c, ans);
        $v(L.v, 'submit').disabled = true;
        $v(L.v, 'hint').disabled = true;
        $v(L.v, 'next').hidden = false;
      } else {
        btn.classList.add('wrong');
        show(L, 'bad', '✗ 还不对。点「给点提示」看线索，重新选择；订正正确后才能进入下一题。');
        s.picked = null;
        $v(L.v, 'choices').querySelectorAll('button').forEach(b => b.classList.remove('picked'));
        $v(L.v, 'next').hidden = true;
      }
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
  window.APP = { S, LEVELS };
})();
