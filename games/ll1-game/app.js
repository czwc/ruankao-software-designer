(function () {
  'use strict';
  const R = window.LL1_RULES;
  const $ = id => document.getElementById(id);
  const LEVELS = [
    {
      v: 'first', cases: R.data.firstCases,
      answer: c => R.firstAnswer(c),
      scene: c => '对文法 ' + c.g + '，求非终结符 ' + c.sym + ' 的 FIRST 集。',
      hint: c => 'FIRST 是非终结符能推出的首个终结符集合；能推出空串则含 ε。',
      derive: (c, ans) => {
        const g = R.gram(c.g);
        const prods = g.filter(p => p.left === c.sym);
        return '<div class="step"><b>' + c.sym + ' 的产生式</b>：' + (prods.map(p => c.sym + '→' + (p.right.join(' ') || 'ε')).join(' | ') || '（无）') + '</div>' +
          '<div class="step"><b>逐个终结符求 FIRST</b>，ε 表示可推出空串</div>' +
          '<div class="step"><b>FIRST(' + c.sym + ')</b> = ' + ans + '</div>';
      }
    },
    {
      v: 'follow', cases: R.data.followCases,
      answer: c => R.followAnswer(c),
      scene: c => '对文法 ' + c.g + '（开始符 ' + R.startOf(c.g) + '），求 FOLLOW(' + c.sym + ')。',
      hint: c => '开始符 FOLLOW 含 $。若 A→αBβ，则 FIRST(β) 去 ε 加入 FOLLOW(B)；β 可空则 FOLLOW(A) 也加入。',
      derive: (c, ans) => {
        return '<div class="step"><b>开始符</b> ' + R.startOf(c.g) + ' 的 FOLLOW 含结束符 $</div>' +
          '<div class="step"><b>不动点迭代</b>：对每条产生式 A→αBβ 反复加入 FIRST(β)\\{ε} 与 FOLLOW(A)</div>' +
          '<div class="step"><b>FOLLOW(' + c.sym + ')</b> = ' + ans + '</div>';
      }
    },
    {
      v: 'll1', cases: R.data.ll1Cases,
      answer: c => R.ll1Answer(c),
      scene: c => '文法 ' + c.g + ' 是否为 LL(1) 文法？',
      hint: c => '同一非终结符的各产生式 SELECT 集两两不相交，才是 LL(1)。',
      derive: (c, ans) => {
        const g = R.gram(c.g), start = R.startOf(c.g);
        const { FIRST, FOLLOW, NT } = R.computeFOLLOW(g, start);
        const byLeft = {};
        g.forEach(p => { (byLeft[p.left] = byLeft[p.left] || []).push(p); });
        const lines = [];
        for (const left in byLeft) {
          byLeft[left].forEach(p => {
            lines.push('<div class="step"><b>SELECT(' + left + '→' + (p.right.join(' ') || 'ε') + ')</b> = ' + R.fmtSet(R.selectSet(p, FIRST, FOLLOW, NT)) + '</div>');
          });
        }
        lines.push('<div class="step"><b>判定</b>：' + (ans === '是' ? '各 SELECT 集两两不相交 → 是 LL(1)' : '存在 SELECT 集相交 → 不是 LL(1)') + '</div>');
        return lines.join('');
      }
    }
  ];
  const S = {};
  LEVELS.forEach(L => { S[L.v] = { i: 0, picked: null, answered: false, lastRight:false, correct: 0, total: 0, wrongs:0, recorded:new Set(), wrongItems:new Map() }; });
  const $v = (v, s) => $(v + '-' + s);
  function updateMastery() {
    let c = 0, t = 0, w=0;
    LEVELS.forEach(L => { c += S[L.v].correct; t += S[L.v].total; w+=S[L.v].wrongs; });
    $('mastery').textContent = t ? c + '/' + t + ' 首次正确 · 错题 '+w : '—';
    if($('review-count'))$('review-count').textContent=String(w);
  }
  function renderReview(){const box=$('review-items');if(!box)return;box.innerHTML='';LEVELS.forEach(L=>S[L.v].wrongItems.forEach(({case:c,selected})=>{const row=document.createElement('div');row.className='step';row.textContent=L.v.toUpperCase()+' · '+(c.text||c.grammar||c.expr||JSON.stringify(c))+' | 首次选择：'+selected+' | 复习时请重新构造集合或预测分析表，并解释冲突来源。';box.appendChild(row);}));$('review').hidden=box.childElementCount===0;}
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
    s.answered = false; s.lastRight=false;
    $v(L.v, 'submit').disabled = false; $v(L.v, 'hint').disabled = false;
    $v(L.v, 'next').hidden = true;
    $v(L.v, 'feedback').className = 'feedback'; $v(L.v, 'feedback').textContent = '';
    $v(L.v, 'derive').innerHTML = '';
  }
  function pick(L, i) {
    const s = S[L.v]; if (s.answered) return;
    s.picked = i;
    $v(L.v, 'choices').querySelectorAll('button').forEach((b, j) => b.classList.toggle('picked', j === i));
  }
  function show(L, cls, text) {
    const el = $v(L.v, 'feedback'); el.className = 'feedback ' + cls; el.textContent = text;
  }
  function render(L) {
    const s = S[L.v], c = L.cases[s.i];
    $v(L.v, 'progress').textContent = '第 ' + (s.i + 1) + ' / ' + L.cases.length + ' 题';
    $v(L.v, 'scene').textContent = L.scene(c);
    renderChoices(L, c.choices); reset(L);
  }
  LEVELS.forEach(L => {
    $v(L.v, 'submit').addEventListener('click', () => {
      const s = S[L.v], c = L.cases[s.i];
      if (s.picked === null) { show(L, 'hint', '请先选择一个答案再提交。'); return; }
      if(s.answered)return;
      const ans = L.answer(c);
      const selected=String(c.choices[s.picked]),right = selected === String(ans);s.lastRight=right;
      if(!s.recorded.has(s.i)){s.recorded.add(s.i);s.total++;if(right)s.correct++;else{s.wrongs++;s.wrongItems.set(s.i,{case:c,selected});renderReview();}}
      const btn = $v(L.v, 'choices').querySelector('[data-' + L.v + '="' + s.picked + '"]');
      if (right) {
        btn.classList.add('correct');
        show(L, 'ok', '✓ 正确！答案 ' + ans + '。');
        $v(L.v, 'derive').innerHTML = L.derive(c, ans);
        s.answered=true;$v(L.v,'submit').disabled=true;$v(L.v,'hint').disabled=true;$v(L.v,'next').hidden=false;
      } else {
        btn.classList.add('wrong');
        show(L, 'bad', '✗ 再想想。你选的是 ' + selected + '，按 FIRST/FOLLOW 规则重新推一遍；订正前不能跳过。');
        s.answered=false;$v(L.v,'submit').disabled=false;$v(L.v,'next').hidden=true;
        $v(L.v,'choices').querySelectorAll('button').forEach(b=>b.classList.remove('picked'));s.picked=null;
      }
      updateMastery();
    });
    $v(L.v, 'hint').addEventListener('click', () => show(L, 'hint', '思路：' + L.hint(L.cases[S[L.v].i])));
    $v(L.v, 'next').addEventListener('click', () => {
      const s=S[L.v];if(!s.lastRight){show(L,'hint','先订正本题，再继续。');return;}s.i=(s.i+1)%L.cases.length;render(L);
    });
    render(L);
  });
  updateMastery();
  window.APP = { S, LEVELS };
})();
