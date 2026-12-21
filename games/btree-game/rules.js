(function (global) {
  'use strict';
  /* B树与B+树：阶数与关键字范围 / 高度与容量 / B+树辨析 */

  // m 阶 B 树：每个结点最多 m 棵子树、最多 m-1 个关键字；
  // 除根外的非叶结点至少 ceil(m/2) 棵子树、至少 ceil(m/2)-1 个关键字。
  function maxKeys(m) { return m - 1; }
  function minKeys(m) { return Math.ceil(m/2) - 1; }
  function minChildren(m) { return Math.ceil(m/2); }

  // 高度 h（根为第1层）的 m 阶 B 树最多关键字数：
  // 满树时根 m-1，其余每层 (ceil(m/2)-1) 个结点... 用经典上界：n_max = (m^h - 1) 个关键字近似
  // 精确：全满 m 阶 B 树，每层结点数 m^(i-1)，每个结点 m-1 个关键字
  // 总数 = (m-1)(1 + m + m^2 + ... + m^(h-1)) = m^h - 1
  function maxTotalKeys(m, h) { return Math.pow(m, h) - 1; }

  function shuffle(seed, arr) {
    const a=arr.slice();let x=(seed*9301+49297)%233280||1;
    for(let i=a.length-1;i>0;i--){x=(x*9301+49297)%233280;const j=x%(i+1);const t=a[i];a[i]=a[j];a[j]=t;}
    return a;
  }

  // ---------- 关卡一：阶数与关键字范围 ----------
  const rangeCases = [
    { seed:11, m:3 }, { seed:12, m:4 }, { seed:13, m:5 }, { seed:14, m:6 }
  ].map(c => {
    const mn = minKeys(c.m), mx = maxKeys(c.m);
    const ans = mn + ' ~ ' + mx;
    const opts = [ans, (mn-1)+' ~ '+mx, mn+' ~ '+(mx+1), '0 ~ '+mx];
    return Object.assign(c, { answerText: ans, choices: shuffle(c.seed, opts.filter((v,i,a)=>a.indexOf(v)===i)) });
  });

  // ---------- 关卡二：高度与容量 ----------
  const heightCases = [
    { seed:21, m:3, h:3 }, { seed:22, m:4, h:2 }, { seed:23, m:5, h:3 }, { seed:24, m:10, h:2 }
  ].map(c => {
    const ans = String(maxTotalKeys(c.m, c.h));
    const opts = [ans, String(maxTotalKeys(c.m,c.h)-c.m), String(maxTotalKeys(c.m,c.h)+c.m), String(Math.pow(c.m,c.h))];
    return Object.assign(c, { answerText: ans, choices: shuffle(c.seed, opts.filter((v,i,a)=>a.indexOf(v)===i)) });
  });

  // ---------- 关卡三：B+树辨析 ----------
  const C = {
    bpLeaf: { cn: '数据都在叶结点', sem: 'B+树所有数据记录都存在叶结点，非叶结点只存索引（键），不存数据。' },
    bpLink: { cn: '叶结点链表相连', sem: 'B+树叶结点按关键字顺序用指针链相连，便于顺序范围查询。' },
    bBoth:  { cn: 'B 树每个结点都存数据', sem: 'B 树的每个结点（含非叶）都存放数据记录，这是与 B+树的关键区别。' },
    bpRange:{ cn: '范围查询效率高', sem: 'B+树因叶结点有序链表，范围查询只需定位起点后顺序扫描，效率高于 B 树。' },
    bpSameKey:{ cn: '非叶关键字在叶中重现', sem: 'B+树非叶结点的关键字会作为叶结点关键字再次出现（叶含全部键）。' }
  };
  function mkChoices(seed,keys){return shuffle(seed,keys.map(k=>C[k].cn));}
  const conceptCases = [
    { seed:31, k:'bBoth', text:'关于 B 树与 B+树的区别，下列说法正确的是？', distract:['bpLeaf','bpLink'], ans:C.bBoth.cn, choices:mkChoices(31,['bBoth','bpLeaf','bpLink','bpRange']) },
    { seed:32, k:'bpLeaf', text:'B+树中数据记录存放在哪里？', distract:['bBoth','bpLink'], ans:C.bpLeaf.cn, choices:mkChoices(32,['bpLeaf','bBoth','bpLink','bpSameKey']) },
    { seed:33, k:'bpLink', text:'B+树为什么适合范围查询？', distract:['bpLeaf','bBoth'], ans:C.bpLink.cn, choices:mkChoices(33,['bpLink','bpLeaf','bBoth','bpRange']) },
    { seed:34, k:'bpRange', text:'数据库索引多采用 B+树，主要因为它？', distract:['bBoth','bpSameKey'], ans:C.bpRange.cn, choices:mkChoices(34,['bpRange','bBoth','bpSameKey','bpLeaf']) }
  ];

  function rangeAnswer(c){return c.answerText;}
  function heightAnswer(c){return c.answerText;}
  function conceptAnswer(c){return c.ans;}
  function conceptInfo(k){return C[k];}

  global.BTREE_RULES = {
    maxKeys, minKeys, minChildren, maxTotalKeys, C, conceptInfo,
    rangeAnswer, heightAnswer, conceptAnswer,
    data: { rangeCases, heightCases, conceptCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
