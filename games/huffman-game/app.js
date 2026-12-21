(function () {
  'use strict';
  const R = window.HUFF_RULES;
  const $ = id => document.getElementById(id);
  const wtxt = ws => ws.map(w => w.ch + ':' + w.w).join('、');
  // 注意 HTML 关卡顺序：wpl 标签=合并步骤(用 mergeCases)，merge 标签=WPL(用 wplCases)
  const LEVELS = [
    {
      v: 'wpl', cases: R.data.mergeCases,
      answer: c => R.mergeAnswer(c),
      scene: c => '权值集合：' + wtxt(c.weights) + '。按哈夫曼算法，第 ' + (c.step + 1) + ' 次合并取哪两个权值（含合并后的新权）？',
      hint: c => '把当前所有权值从小到大排序，每次取最小的两个相加。第 ' + (c.step + 1) + ' 步前记得把上一步产生的新权值也放回集合。',
      derive: (c, ans) => {
        const m = R.build(c.weights).merges;
        return m.map((x, i) => '<div class="step' + (i === c.step ? '' : '') + '"><b>第' + (i + 1) + '次</b>：' + x[0] + ' + ' + x[1] + ' = ' + x[2] + (i === c.step ? ' ← 题目所问' : '') + '</div>').join('');
      }
    },
    {
      v: 'merge', cases: R.data.wplCases,
      answer: c => R.wplAnswer(c),
      scene: c => '权值集合：' + wtxt(c.weights) + '。构造哈夫曼树后，其带权路径长度 WPL 是多少？',
      hint: c => '快捷算法：WPL 等于所有合并产生的新权值之和。把每次合并的结果加起来即可，不必真的画图数路径。',
      derive: (c, ans) => {
        const b = R.build(c.weights);
        return '<div class="step"><b>合并序列</b>：' + b.merges.map(x => x[0] + '+' + x[1] + '=' + x[2]).join(' → ') + '</div>' +
          '<div class="step"><b>内部结点权之和</b> = ' + b.merges.map(x => x[2]).join(' + ') + ' = ' + b.wpl + '</div>' +
          '<div class="step"><b>WPL</b> = ' + ans + '</div>';
      }
    },
    {
      v: 'code', cases: R.data.codeCases,
      answer: c => R.codeAnswer(c),
      scene: c => '权值集合：' + wtxt(c.weights) + '。构造哈夫曼树后，字符 ' + c.ch + ' 的编码长度（路径长度）是多少位？',
      hint: c => '编码长度 = 该叶子结点到根的路径长度（深度）。权值越大的叶子越靠近根、编码越短。',
      derive: (c, ans) => {
        const b = R.build(c.weights);
        return '<div class="step"><b>合并序列</b>：' + b.merges.map(x => x[0] + '+' + x[1] + '=' + x[2]).join(' → ') + '</div>' +
          '<div class="step"><b>各字符编码长度</b>：' + Object.keys(b.codeLen).map(k => k + '=' + b.codeLen[k]).join('，') + '</div>' +
          '<div class="step"><b>' + c.ch + ' 的编码长度</b> = ' + ans + ' 位，<b>WPL</b> = ' + b.wpl + '</div>';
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
