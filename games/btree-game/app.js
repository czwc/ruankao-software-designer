(function () {
  'use strict';
  const R = window.BTREE_RULES;
  const $ = id => document.getElementById(id);

  const LEVELS = [
    {
      v: 'range', cases: R.data.rangeCases,
      answer: c => R.rangeAnswer(c),
      scene: c => '一棵 <b>' + c.m + '</b> 阶 B 树，除根外的非叶结点，其关键字个数允许的范围是？',
      hint: c => 'm 阶：最多 m−1 个关键字；非根非叶至少 ceil(m/2)−1 个。代入 m 计算。',
      derive: (c, ans) => {
        return '<div class="step"><b>上限</b>：m − 1 = ' + c.m + ' − 1 = ' + R.maxKeys(c.m) + '</div>' +
          '<div class="step"><b>下限</b>：⌈m/2⌉ − 1 = ' + R.minChildren(c.m) + ' − 1 = ' + R.minKeys(c.m) + '（最少子树数 ⌈m/2⌉=' + R.minChildren(c.m) + '）</div>' +
          '<div class="step"><b>结论</b>：' + ans + ' 个关键字。</div>';
      }
    },
    {
      v: 'height', cases: R.data.heightCases,
      answer: c => R.heightAnswer(c),
      scene: c => '一棵 <b>' + c.m + '</b> 阶 B 树，高度 h = <b>' + c.h + '</b>（根为第 1 层）时，最多能容纳多少个关键字？',
      hint: c => '满树时每层结点数为 1, m, m², …，每结点 m−1 个关键字，总数 = m^h − 1。',
      derive: (c, ans) => {
        return '<div class="step"><b>满树模型</b>：第 i 层有 m^(i−1) 个结点，每个结点 m−1 = ' + (c.m-1) + ' 个关键字</div>' +
          '<div class="step"><b>求和</b>：(m−1)(1+m+…+m^' + (c.h-1) + ') = m^h − 1 = ' + c.m + '^' + c.h + ' − 1 = ' + ans + '</div>' +
          '<div class="step"><b>结论</b>：最多 ' + ans + ' 个关键字。</div>';
      }
    },
    {
      v: 'concept', cases: R.data.conceptCases,
      answer: c => R.conceptAnswer(c),
      scene: c => c.text,
      hint: c => 'B 树每个结点都存数据；B+树只有叶结点存数据、非叶仅索引，叶结点用链表相连便于范围查询，非叶键会在叶中重现。',
      derive: (c, ans) => {
        const info = R.conceptInfo(c.k);
        return '<div class="step"><b>' + info.cn + '</b></div>' +
          '<div class="step">' + info.sem + '</div>' +
          '<div class="step"><b>结论</b>：' + ans + '。</div>';
      }
    }
  ];

  const S={};LEVELS.forEach(L=>{S[L.v]={i:0,picked:null,answered:false,lastRight:false,correct:0,total:0,wrongs:0,recorded:new Set(),wrongItems:new Map()};});
  const $v=(v,s)=>$(v+'-'+s);
  function updateMastery(){let c=0,t=0,w=0;LEVELS.forEach(L=>{c+=S[L.v].correct;t+=S[L.v].total;w+=S[L.v].wrongs;});$('mastery').textContent=t?c+'/'+t+' 首次正确 · 错题 '+w:'—';if($('review-count'))$('review-count').textContent=String(w);}
  function renderReview(){const box=$('review-items');if(!box)return;box.innerHTML='';LEVELS.forEach(L=>S[L.v].wrongItems.forEach(({case:c,selected})=>{const row=document.createElement('div');row.className='step';row.textContent=L.v.toUpperCase()+' · '+(c.text||JSON.stringify(c))+' | 首次选择：'+selected+' | 复习时重新推导结点占用范围或层数容量公式。';box.appendChild(row);}));$('review').hidden=box.childElementCount===0;}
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
      if(s.answered)return;const ans=L.answer(c),selected=String(c.choices[s.picked]),right=selected===String(ans);s.lastRight=right;
      if(!s.recorded.has(s.i)){s.recorded.add(s.i);s.total++;if(right)s.correct++;else{s.wrongs++;s.wrongItems.set(s.i,{case:c,selected});renderReview();}}
      const btn=$v(L.v,'choices').querySelector('[data-'+L.v+'="'+s.picked+'"]');
      if(right){btn.classList.add('correct');show(L,'ok','✓ 正确！答案 '+ans+'。');$v(L.v,'derive').innerHTML=L.derive(c,ans);s.answered=true;$v(L.v,'submit').disabled=true;$v(L.v,'hint').disabled=true;$v(L.v,'next').hidden=false;}
      else{btn.classList.add('wrong');show(L,'bad','✗ 再想想。你选的是 '+selected+'，按公式/定义重算；订正前不能跳过。');s.answered=false;$v(L.v,'submit').disabled=false;$v(L.v,'next').hidden=true;$v(L.v,'choices').querySelectorAll('button').forEach(b=>b.classList.remove('picked'));s.picked=null;}
      updateMastery();
    });
    $v(L.v,'hint').addEventListener('click',()=>show(L,'hint','思路：'+L.hint(L.cases[S[L.v].i])));
    $v(L.v,'next').addEventListener('click',()=>{const s=S[L.v];if(!s.lastRight){show(L,'hint','先订正本题，再继续。');return;}s.i=(s.i+1)%L.cases.length;render(L);});
    render(L);
  });
  updateMastery();
  window.APP={S,LEVELS};
})();
