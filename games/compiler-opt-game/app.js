(function () {
  'use strict';
  const R = window.COPT_RULES;
  const $ = id => document.getElementById(id);

  const LEVELS = [
    {
      v: 'classify', cases: R.data.classifyCases,
      answer: c => R.classifyAnswer(c),
      scene: c => c.text,
      hint: c => '局部优化针对基本块（常量合并/公共子表达式/复写传播/死代码删除）；循环优化针对循环（代码外提/强度削弱/归纳变量）；窥孔优化在目标代码小窗口做。',
      derive: (c, ans) => {
        const o = R.optInfo(Object.keys(R.O).find(k => R.O[k].cn === c.ans));
        return '<div class="step"><b>' + o.cn + '</b>（' + o.cat + '）</div>' +
          '<div class="step">' + o.sem + '</div>' +
          '<div class="step"><b>结论</b>：' + ans + '。</div>';
      }
    },
    {
      v: 'cse', cases: R.data.cseCases,
      answer: c => R.cseAnswer(c),
      scene: c => '代码片段：<br><span class="schedule">' + c.code + '</span><br>下列哪一项构成可复用的公共子表达式？',
      hint: c => '同一表达式出现两次以上，且两次之间其涉及的变量都没被改动，才构成公共子表达式。若中间改了变量则值不同，不能复用。',
      derive: (c, ans) => {
        const steps = c.steps.map((s,i) => '<div class="step' + (i===c.steps.length-1?'':'') + '">' + (i+1) + '. ' + s + '</div>').join('');
        return steps + '<div class="step"><b>结论</b>：' + ans + '。</div>';
      }
    },
    {
      v: 'loop', cases: R.data.loopCases,
      answer: c => R.loopAnswer(c),
      scene: c => c.text,
      hint: c => '与循环变量无关的计算移到外面=代码外提；乘法改成加法=强度削弱；多个同步变量只留一个=删除归纳变量。',
      derive: (c, ans) => {
        const o = R.optInfo(Object.keys(R.O).find(k => R.O[k].cn === c.ans));
        return '<div class="step"><b>' + o.cn + '</b>（' + o.cat + '）</div>' +
          '<div class="step">' + o.sem + '</div>' +
          '<div class="step"><b>结论</b>：' + ans + '。</div>';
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
      else{btn.classList.add('wrong');show(L,'bad','✗ 再想想。你选的是 '+c.choices[s.picked]+'，按优化定义重新判断。');}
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
