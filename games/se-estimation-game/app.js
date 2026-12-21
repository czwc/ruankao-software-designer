(function () {
  'use strict';
  const R = window.SE_RULES;
  const $ = id => document.getElementById(id);

  const LEVELS = [
    {
      v: 'vg', cases: R.data.vgCases,
      answer: c => R.vgAnswer(c),
      scene: c => '某程序流图有 <b>' + c.N + '</b> 个结点、<b>' + c.E + '</b> 条边，含 <b>' + c.pred + '</b> 个判定结点。<br>其 McCabe 环形复杂度 V(G) 是多少？',
      hint: c => '两个公式可互相验证：V(G) = E − N + 2，也 = 判定结点数 + 1。代入即可。',
      derive: (c, ans) => {
        return '<div class="step"><b>公式一</b>：V(G) = E − N + 2 = ' + c.E + ' − ' + c.N + ' + 2 = ' + R.vgEdges(c.E,c.N) + '</div>' +
          '<div class="step"><b>公式二</b>：V(G) = 判定结点数 + 1 = ' + c.pred + ' + 1 = ' + R.vgPred(c.pred) + '</div>' +
          '<div class="step"><b>两式一致</b> → V(G) = ' + ans + '（环形复杂度即线性独立路径数上界）。</div>';
      }
    },
    {
      v: 'fp', cases: R.data.fpCases,
      answer: c => R.fpAnswer(c),
      scene: c => '某项目功能计数：' + Object.keys(c.counts).map(k=>k+'='+c.counts[k]).join('，') + '（' + c.note + '）<br>计算其功能点 FP（取整数）？',
      hint: c => '权重：EI=4、EO=5、EQ=3、ILF=10、EIF=7。先求 UFP=Σ(数量×权重)，再乘调整因子 VAF 并取整。',
      derive: (c, ans) => {
        const parts = Object.keys(c.counts).map(k => k + '：' + c.counts[k] + '×' + R.W[k] + '=' + (c.counts[k]*R.W[k]));
        return '<div class="step"><b>各类型贡献</b>：' + parts.join('，') + '</div>' +
          '<div class="step"><b>UFP</b> = ' + R.ufp(c.counts) + '</div>' +
          '<div class="step"><b>FP</b> = UFP × VAF = ' + R.ufp(c.counts) + ' × ' + c.vaf + ' = ' + ans + '（四舍五入取整）。</div>';
      }
    },
    {
      v: 'cocomo', cases: R.data.cocomoCases,
      answer: c => R.cocomoAnswer(c),
      scene: c => '用基本 COCOMO 估算：规模 <b>' + c.kloc + '</b> KLOC，开发模式为 <b>' + R.MODE[c.mode].cn + '</b>（a=' + R.MODE[c.mode].a + ', b=' + R.MODE[c.mode].b + '）。<br>工作量 E 约为多少人月（保留 1 位小数）？',
      hint: c => '基本 COCOMO：E = a × (KLOC)^b。取对应模式的 a、b 代入，结果保留一位小数。',
      derive: (c, ans) => {
        const m = R.MODE[c.mode];
        return '<div class="step"><b>公式</b>：E = a × (KLOC)^b = ' + m.a + ' × (' + c.kloc + ')^' + m.b + '</div>' +
          '<div class="step"><b>计算</b>：' + m.a + ' × ' + (Math.pow(c.kloc,m.b).toFixed(3)) + ' = ' + ans + ' 人月</div>' +
          '<div class="step"><b>结论</b>：工作量 E ≈ ' + ans + ' 人月。</div>';
      }
    }
  ];

  const S={};LEVELS.forEach(L=>{S[L.v]={i:0,picked:null,answered:false,correct:0,total:0};});
  const $v=(v,s)=>$(v+'-'+s);
  function updateMastery(){let c=0,t=0;LEVELS.forEach(L=>{c+=S[L.v].correct;t+=S[L.v].total;});$('mastery').textContent=t?c+'/'+t:'—';}
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{
    const v=b.dataset.view;document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('on',x===b));
    LEVELS.forEach(L=>{$(L.v+'-view').hidden=L.v!==v;});
  }));
  function renderChoices(L,items){const box=$v(L.v,'choices');box.innerHTML='';items.forEach((item,i)=>{
    const b=document.createElement('button');b.dataset[L.v]=String(i);b.textContent=String(item);
    b.addEventListener('click',()=>pick(L,i));box.appendChild(b);});}
  function reset(L){const s=S[L.v];s.answered=false;s.picked=null;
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
      const ans=L.answer(c),right=String(c.choices[s.picked])===String(ans);
      const btn=$v(L.v,'choices').querySelector('[data-'+L.v+'="'+s.picked+'"]');
      if(right){btn.classList.add('correct');show(L,'ok','✓ 正确！答案 '+ans+'。');$v(L.v,'derive').innerHTML=L.derive(c,ans);}
      else{btn.classList.add('wrong');show(L,'bad','✗ 再想想。你选的是 '+c.choices[s.picked]+'，按公式重算一遍。');}
      s.answered=true;s.total++;if(right)s.correct++;
      $v(L.v,'submit').disabled=true;if(right)$v(L.v,'hint').disabled=true;$v(L.v,'next').hidden=false;updateMastery();
    });
    $v(L.v,'hint').addEventListener('click',()=>show(L,'hint','思路：'+L.hint(L.cases[S[L.v].i])));
    $v(L.v,'next').addEventListener('click',()=>{const s=S[L.v];s.i=(s.i+1)%L.cases.length;s.picked=null;render(L);});
    render(L);
  });
  updateMastery();
  window.APP={S,LEVELS};
})();
