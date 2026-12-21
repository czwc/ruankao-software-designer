(function (global) {
  'use strict';
  /* 有限自动机与正规式：DFA 接受判定 / 正规式匹配 / 概念辨析 */

  // DFA 模拟：逐字符按转移函数走，末态在 finals 则接受
  function run(dfa, str) {
    let s = dfa.start;
    for (const ch of str) {
      const nx = dfa.trans[s] && dfa.trans[s][ch];
      if (nx === undefined) return false;
      s = nx;
    }
    return dfa.finals.indexOf(s) >= 0;
  }
  function trace(dfa, str) {
    let s = dfa.start;
    const steps = ['初态 ' + s];
    for (const ch of str) {
      const nx = dfa.trans[s] && dfa.trans[s][ch];
      steps.push('读 ' + ch + '：' + s + ' → ' + (nx === undefined ? '无转移' : nx));
      if (nx === undefined) return steps;
      s = nx;
    }
    steps.push('终态 ' + s + (dfa.finals.indexOf(s) >= 0 ? ' ∈ 终态集 → 接受' : ' ∉ 终态集 → 拒绝'));
    return steps;
  }

  // DFA 案例
  // D1：偶数个 0（0 翻转奇/偶，1 不变），接受偶
  const D1 = { name: '偶数个 0', start: 'E', finals: ['E'], alpha: ['0','1'],
    trans: { E:{'0':'O','1':'E'}, O:{'0':'E','1':'O'} } };
  // D2：以 1 结尾
  const D2 = { name: '以 1 结尾', start: 'S', finals: ['A'], alpha: ['0','1'],
    trans: { S:{'0':'S','1':'A'}, A:{'0':'S','1':'A'} } };
  // D3：含连续两个 1
  const D3 = { name: '含子串 11', start: 'S', finals: ['H'], alpha: ['0','1'],
    trans: { S:{'0':'S','1':'T'}, T:{'0':'S','1':'H'}, H:{'0':'H','1':'H'} } };

  const dfaCases = [
    { dfa: D1, str: '00' }, { dfa: D1, str: '101' }, { dfa: D1, str: '000' },
    { dfa: D2, str: '101' }, { dfa: D2, str: '100' }, { dfa: D2, str: '111' },
    { dfa: D3, str: '0110' }, { dfa: D3, str: '101' }, { dfa: D3, str: '110' }
  ].map(c => Object.assign(c, { choices: ['接受','拒绝'] }));

  // 正规式匹配：用 JS 正则引擎枚举真值，选项里恰好一个匹配
  function matches(re, s) { return new RegExp('^(' + re + ')$').test(s); }
  const regexCases = [
    { display: '(0|1)* 01', re: '(0|1)*01', note: '以 01 结尾', choices: ['01','10','11','00'] },
    { display: '0(0|1)*', re: '0(0|1)*', note: '以 0 开头', choices: ['0','101','1','11'] },
    { display: '(01)*', re: '(01)*', note: '01 的若干次重复（含空串）', choices: ['0101','0110','0011','1010'] },
    { display: '(0|1)* 00 (0|1)*', re: '(0|1)*00(0|1)*', note: '含子串 00', choices: ['010','1001','101','0101'] },
    { display: '1(0|1)*1', re: '1(0|1)*1', note: '以 1 开头且以 1 结尾', choices: ['100','101','011','010'] }
  ].map(c => Object.assign(c, {
    answerText: c.choices.find(s => matches(c.re, s))
  }));

  // 概念辨析库
  const C = {
    nfaDfa: { cn: 'NFA 与 DFA 的区别', sem: 'DFA 每状态对同一符号只有唯一后继且无 ε 转移；NFA 可有多后继与 ε 转移。二者识别能力相同（都识别正规集）。' },
    equal:  { cn: '正规式与自动机等价', sem: '正规式、DFA、NFA 三者描述能力相同，都是正规集，可相互转换。' },
    minimal:{ cn: '最小 DFA', sem: '对任一正规集，存在状态数最少的 DFA，且在同构意义下唯一；可由划分法从 DFA 化简得到。' },
    closure:{ cn: '正规集闭合性质', sem: '正规集对并、连接、闭包（星）、补、交运算都封闭。' },
    subset: { cn: '子集构造法', sem: '把 NFA 确定化为 DFA：用 NFA 状态集合（ε-闭包）作为 DFA 的一个状态。' },
    epsilon:{ cn: 'ε-闭包', sem: '状态集 S 的 ε-闭包是从 S 出发仅经 ε 转移可达的所有状态集合，是子集构造的基础。' }
  };
  function mkChoices(seed, keys) {
    const a = keys.slice(); let x = (seed*9301+49297)%233280||1;
    for (let i=a.length-1;i>0;i--){x=(x*9301+49297)%233280;const j=x%(i+1);const t=a[i];a[i]=a[j];a[j]=t;}
    return a.map(k=>C[k].cn);
  }
  const conceptCases = [
    { seed:31, k:'nfaDfa', text:'关于 DFA 与 NFA，下列说法正确的是？', distract:['equal','minimal'], ans:C.nfaDfa.cn, choices:mkChoices(31,['nfaDfa','equal','minimal','subset']) },
    { seed:32, k:'closure', text:'正规集对下列哪些运算不封闭？（选出描述正确的一项）', distract:['equal','subset'], ans:C.closure.cn, choices:mkChoices(32,['closure','equal','subset','epsilon']) },
    { seed:33, k:'minimal', text:'关于某正规集的最小 DFA，正确的是？', distract:['nfaDfa','equal'], ans:C.minimal.cn, choices:mkChoices(33,['minimal','nfaDfa','equal','epsilon']) },
    { seed:34, k:'subset', text:'把 NFA 转换为等价 DFA 的常用方法是？', distract:['epsilon','minimal'], ans:C.subset.cn, choices:mkChoices(34,['subset','epsilon','minimal','closure']) },
    { seed:35, k:'equal', text:'正规式、DFA、NFA 三者的关系是？', distract:['nfaDfa','minimal'], ans:C.equal.cn, choices:mkChoices(35,['equal','nfaDfa','minimal','subset']) }
  ];

  function dfaAnswer(c){ return run(c.dfa,c.str)?'接受':'拒绝'; }
  function regexAnswer(c){ return c.answerText; }
  function conceptAnswer(c){ return c.ans; }
  function conceptInfo(k){ return C[k]; }

  global.AUTOMATA_RULES = {
    run, trace, matches, C, conceptInfo,
    dfaAnswer, regexAnswer, conceptAnswer,
    data: { dfaCases, regexCases, conceptCases, D1, D2, D3 }
  };
})(typeof window !== 'undefined' ? window : globalThis);
