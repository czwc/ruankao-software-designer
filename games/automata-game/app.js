(function () {
  'use strict';
  const R = window.AUTOMATA_RULES;
  const $ = id => document.getElementById(id);

  function dfaTable(d) {
    let s = '<div class="schedule">';
    s += '初态 ' + d.start + ' ｜ 终态 {' + d.finals.join(',') + '} ｜ 字母表 {' + d.alpha.join(',') + '}<br>';
    for (const st in d.trans) {
      const row = d.alpha.map(a => a + '→' + d.trans[st][a]).join('  ');
      s += 'δ(' + st + ', ' + row + ')<br>';
    }
    return s + '</div>';
  }

  const LEVELS = [
    {
      v: 'dfa', cases: R.data.dfaCases,
      answer: c => R.dfaAnswer(c),
      scene: c => '给定如下 DFA，输入串 <b>' + c.str + '</b> 是否被接受？' + dfaTable(c.dfa),
      hint: c => '从初态出发逐个读字符按 δ 转移，读完停在终态集则接受，中途无转移或停在非终态则拒绝。',
      derive: (c, ans) => {
        const steps = R.trace(c.dfa, c.str).map(x => '<div class="step">' + x + '</div>').join('');
        return steps + '<div class="step"><b>结论</b>：串 ' + c.str + ' → ' + ans + '。</div>';
      }
    },
    {
      v: 'regex', cases: R.data.regexCases,
      answer: c => R.regexAnswer(c),
      scene: c => '正规式 <b>' + c.display + '</b>（' + c.note + '）<br>下列哪个串被它接受？',
      hint: c => '把正规式当作模式：* 表示任意次重复，| 表示或。逐个串验证能否整体匹配该模式。',
      derive: (c, ans) => {
        const rows = c.choices.map(s => '<div class="step' + (s === ans ? '' : ' bad') + '">' + s + ' → ' + (R.matches(c.re, s) ? '匹配 ✓' : '不匹配 ✗') + '</div>').join('');
        return '<div class="step"><b>逐个验证</b>（模式 ' + c.display + '）</div>' + rows +
          '<div class="step"><b>结论</b>：只有 ' + ans + ' 被接受。</div>';
      }
    },
    {
      v: 'concept', cases: R.data.conceptCases,
      answer: c => R.conceptAnswer(c),
      scene: c => c.text,
      hint: c => 'DFA 单值转移无 ε；NFA 可多值与 ε，但识别能力相同。正规集对并/连接/星/补/交封闭。子集构造做 NFA→DFA。',
      derive: (c, ans) => {
        const info = R.conceptInfo(c.k);
        return '<div class="step"><b>' + info.cn + '</b></div>' +
          '<div class="step">' + info.sem + '</div>' +
          '<div class="step"><b>结论</b>：' + ans + '。</div>';
      }
    }
  ];

  const S = {};
  LEVELS.forEach(L => { S[L.v] = { i:0, picked:null, answered:false, lastRight:false, correct:0, total:0, wrongs:0, recorded:new Set(), wrongItems:new Map() }; });
  const $v = (v,s) => $(v+'-'+s);
  function updateMastery(){let c=0,t=0,w=0;LEVELS.forEach(L=>{c+=S[L.v].correct;t+=S[L.v].total;w+=S[L.v].wrongs;});$('mastery').textContent=t?c+'/'+t+' 首次正确 · 错题 '+w:'—';if($('review-count'))$('review-count').textContent=String(w);}
  function renderReview(){const box=$('review-items');if(!box)return;box.innerHTML='';LEVELS.forEach(L=>S[L.v].wrongItems.forEach(({case:c,selected})=>{const row=document.createElement('div');row.className='step';row.textContent=L.v.toUpperCase()+' · '+(c.text||c.str||c.display||c.expr||c.post||JSON.stringify(c))+' | 首次选择：'+selected+' | 复习时请重建状态轨迹，并解释判定依据。';box.appendChild(row);}));$('review').hidden=box.childElementCount===0;}
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{
    const v=b.dataset.view;document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('on',x===b));
    LEVELS.forEach(L=>{$(L.v+'-view').hidden=L.v!==v;});
  }));
  function renderChoices(L,items){const box=$v(L.v,'choices');box.innerHTML='';items.forEach((item,i)=>{
    const b=document.createElement('button');b.dataset[L.v]=String(i);b.textContent=String(item);
    b.addEventListener('click',()=>pick(L,i));box.appendChild(b);});}
  function reset(L){const s=S[L.v];s.answered=false;s.lastRight=false;s.picked=null;
    $v(L.v,'submit').disabled=false;$v(L.v,'hint').disabled=false;$v(L.v,'next').hidden=true;
    $v(L.v,'feedback').className='feedback';$v(L.v,'feedback').innerHTML='';$v(L.v,'derive').innerHTML='';}
  function pick(L,i){const s=S[L.v];if(s.answered)return;s.picked=i;
    $v(L.v,'choices').querySelectorAll('button').forEach((b,j)=>b.classList.toggle('picked',j===i));}
  function show(L,cls,text){const el=$v(L.v,'feedback');el.className='feedback '+cls;el.innerHTML=text;}
  function render(L){const s=S[L.v],c=L.cases[s.i];
    $v(L.v,'progress').textContent='第 '+(s.i+1)+' / '+L.cases.length+' 题';
    $v(L.v,'scene').innerHTML=L.scene(c);renderChoices(L,c.choices);reset(L);}
  LEVELS.forEach(L=>{
    $v(L.v,'submit').addEventListener('click',()=>{
      const s=S[L.v],c=L.cases[s.i];if(s.picked===null){show(L,'hint','请先选择一个答案再提交。');return;}
      if(s.answered)return;
      const ans=L.answer(c),selected=String(c.choices[s.picked]),right=selected===String(ans);s.lastRight=right;
      if(!s.recorded.has(s.i)){s.recorded.add(s.i);s.total++;if(right)s.correct++;else{s.wrongs++;s.wrongItems.set(s.i,{case:c,selected});renderReview();}}
      const btn=$v(L.v,'choices').querySelector('[data-'+L.v+'="'+s.picked+'"]');
      if(right){btn.classList.add('correct');show(L,'ok','✓ 正确！答案 '+ans+'。');$v(L.v,'derive').innerHTML=L.derive(c,ans);s.answered=true;$v(L.v,'submit').disabled=true;$v(L.v,'hint').disabled=true;$v(L.v,'next').hidden=false;}
      else{btn.classList.add('wrong');show(L,'bad','✗ 再想想。你选的是 '+selected+'。先按提示重新推一遍；订正前不能跳过。');s.answered=false;$v(L.v,'submit').disabled=false;$v(L.v,'next').hidden=true;$v(L.v,'choices').querySelectorAll('button').forEach(b=>b.classList.remove('picked'));s.picked=null;}
      updateMastery();
    });
    $v(L.v,'hint').addEventListener('click',()=>show(L,'hint','思路：'+L.hint(L.cases[S[L.v].i])));
    $v(L.v,'next').addEventListener('click',()=>{const s=S[L.v];if(!s.lastRight){show(L,'hint','先修正本题，再进入下一题。');return;}s.i=(s.i+1)%L.cases.length;render(L);});
    render(L);
  });
  updateMastery();
  window.APP={S,LEVELS};
})();
