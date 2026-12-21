(function (global) {
  'use strict';
  /* 编译优化：优化分类 / 局部优化(公共子表达式) / 循环优化 */

  // 优化方法库
  const O = {
    constant: { cn:'常量合并(折叠)', cat:'局部优化', sem:'把编译期能确定的常量表达式直接算出结果，如 3+5 → 8。' },
    cse:      { cn:'公共子表达式消除', cat:'局部优化', sem:'同一子表达式若值未变，只计算一次并复用结果。' },
    copy:     { cn:'复写传播', cat:'局部优化', sem:'把 t=a 的复写中 t 的后续引用直接替换为 a（若 a 未被改）。' },
    dead:     { cn:'死代码删除', cat:'局部优化', sem:'删除结果永不被使用的赋值/不可达代码。' },
    strength: { cn:'强度削弱', cat:'循环优化', sem:'用开销更小的运算替代：如循环内 i*4 改为增量 +4。' },
    hoist:    { cn:'代码外提', cat:'循环优化', sem:'把循环中值与循环无关的计算移到循环外。' },
    induction:{ cn:'删除归纳变量', cat:'循环优化', sem:'多个同步变化的归纳变量只保留一个，其余用它表示。' },
    peephole: { cn:'窥孔优化', cat:'目标代码优化', sem:'在目标代码的小窗口内做局部替换，如删除多余存取、合并指令。' },
    regalloc: { cn:'寄存器分配', cat:'目标代码优化', sem:'尽量把频繁使用的变量放在寄存器，减少访存。' }
  };
  function mkChoices(seed,keys){
    const a=keys.slice();let x=(seed*9301+49297)%233280||1;
    for(let i=a.length-1;i>0;i--){x=(x*9301+49297)%233280;const j=x%(i+1);const t=a[i];a[i]=a[j];a[j]=t;}
    return a.map(k=>O[k].cn);
  }

  // 关卡一：优化分类（机器无关/相关、局部/循环/全局）
  const classifyCases = [
    { seed:11,k:'cse',text:'“若表达式 a+b 的值此前已算出且 a、b 未被改动，则复用旧结果”——属于哪类优化？',distract:['strength','peephole'],ans:O.cse.cn,choices:mkChoices(11,['cse','strength','peephole','regalloc']) },
    { seed:12,k:'hoist',text:'把循环体内与循环变量无关的计算移到循环之外——属于哪类优化？',distract:['constant','peephole'],ans:O.hoist.cn,choices:mkChoices(12,['hoist','constant','peephole','dead']) },
    { seed:13,k:'strength',text:'把循环中的乘法 i*4 改成每次加 4——属于哪类优化？',distract:['cse','constant'],ans:O.strength.cn,choices:mkChoices(13,['strength','cse','constant','copy']) },
    { seed:14,k:'constant',text:'把 3*5 在编译期直接算成 15——属于哪类优化？',distract:['peephole','strength'],ans:O.constant.cn,choices:mkChoices(14,['constant','peephole','strength','hoist']) },
    { seed:15,k:'peephole',text:'在生成的目标代码中，删除紧接着的“存后再取同一变量”的冗余指令——属于哪类优化？',distract:['cse','copy'],ans:O.peephole.cn,choices:mkChoices(15,['peephole','cse','copy','dead']) },
    { seed:16,k:'induction',text:'循环中 i 与 j 同步递增（j=i*2），只保留 i 并用它表示 j——属于哪类优化？',distract:['constant','dead'],ans:O.induction.cn,choices:mkChoices(16,['induction','constant','dead','cse']) }
  ];

  // 关卡二：局部优化——公共子表达式识别（引擎按表达式真值构造）
  // 代码片段里给出若干表达式，问哪些构成公共子表达式（值相同可复用）
  function cseCandidates(seq){
    // seq: [{expr, varsChangedAfter}]——返回出现>=2次且中间未改变量的表达式
    const seen = new Map();
    seq.forEach((it,i)=>{
      if(!seen.has(it.expr)) seen.set(it.expr,[]);
      seen.get(it.expr).push(it);
    });
    const res=[];
    seen.forEach((list,expr)=>{
      if(list.length>=2){
        // 检查相邻两次之间是否改动了表达式涉及的变量
        let ok=false;
        for(let i=0;i<list.length-1;i++){
          const changed=list[i].changed;
          if(!changed || !expr.split(/[+\-*/()]/).map(s=>s.trim()).filter(Boolean).some(v=>changed.includes(v))){ok=true;break;}
        }
        if(ok)res.push(expr);
      }
    });
    return res;
  }
  const cseCases = [
    { seed:21, code:'t1 = a + b;  x = t1 * 2;  t2 = a + b;  y = t2 * 3;',
      exprs:['a + b','a * b','t1 * 2'], answerExpr:'a + b',
      steps:['t1 = a+b 先算出 a+b 的值','中间没有改动 a、b','t2 = a+b 与 t1 完全相同 → 可复用 t1，消除第二次 a+b'],
      distract:['a * b','t1 * 2'] },
    { seed:22, code:'t1 = x * y;  x = x + 1;  t2 = x * y;',
      exprs:['x * y','x + 1','y * 2'], answerExpr:'无（不构成公共子表达式）',
      steps:['t1 = x*y 算出一次','但中间执行了 x = x+1，x 被改动','t2 = x*y 中 x 已变，值不同 → 不能复用'],
      distract:['x * y','x + 1'] },
    { seed:23, code:'t1 = c * d;  t2 = e + f;  t3 = c * d;  g = t3 - t1;',
      exprs:['c * d','e + f','t3 - t1'], answerExpr:'c * d',
      steps:['t1 = c*d 先算','中间只算了 e+f，未改 c、d','t3 = c*d 与 t1 相同 → 可复用'],
      distract:['e + f','t3 - t1'] },
    { seed:24, code:'a = b + c;  b = 1;  d = b + c;',
      exprs:['b + c','b + 1','a + c'], answerExpr:'无（不构成公共子表达式）',
      steps:['a = b+c 先算','随后 b 被改为 1','d = b+c 中 b 已变 → 值不同，不能复用'],
      distract:['b + c','a + c'] }
  ].map(c=>Object.assign(c,{
    choices:(function(seed,arr){const a=arr.slice();let x=(seed*9301+49297)%233280||1;
      for(let i=a.length-1;i>0;i--){x=(x*9301+49297)%233280;const j=x%(i+1);const t=a[i];a[i]=a[j];a[j]=t;}return a;})(c.seed,[c.answerExpr].concat(c.distract))
  }));

  // 关卡三：循环优化识别
  const loopCases = [
    { seed:31,k:'hoist',text:'for(i=0;i<n;i++){ a[i] = x*y + i; } 其中 x、y 在循环中不变，把 x*y 移到循环外。',distract:['strength','induction'],ans:O.hoist.cn,choices:mkChoices(31,['hoist','strength','induction','cse']) },
    { seed:32,k:'strength',text:'for(i=0;i<n;i++){ ... i*8 ... } 把乘法 i*8 改成初值 0、每次 +8。',distract:['hoist','induction'],ans:O.strength.cn,choices:mkChoices(32,['strength','hoist','induction','dead']) },
    { seed:33,k:'induction',text:'循环中 i 每轮 +1、j 每轮 +2 且始终 j=2i，删除 j 改用 2*i 表示。',distract:['hoist','strength'],ans:O.induction.cn,choices:mkChoices(33,['induction','hoist','strength','copy']) }
  ];

  function classifyAnswer(c){return c.ans;}
  function cseAnswer(c){return c.answerExpr;}
  function loopAnswer(c){return c.ans;}
  function optInfo(k){return O[k];}

  global.COPT_RULES = {
    O, optInfo, cseCandidates,
    classifyAnswer, cseAnswer, loopAnswer,
    data: { classifyCases, cseCases, loopCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
