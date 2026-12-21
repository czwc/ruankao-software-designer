/* 函数依赖与范式 · 纯规则引擎（浏览器与自检共用） */
(function (root) {
  'use strict';

  // ---------- 基础工具 ----------
  function uniq(a) { return Array.from(new Set(a)); }
  function subsets(arr) {
    const out = [];
    for (let m = 0; m < (1 << arr.length); m++) {
      const s = [];
      for (let i = 0; i < arr.length; i++) if (m & (1 << i)) s.push(arr[i]);
      out.push(s);
    }
    return out;
  }
  // 属性集 X 关于依赖集 F 的闭包 X+
  function closure(X, F) {
    const r = new Set(X);
    let changed = true;
    while (changed) {
      changed = false;
      for (const fd of F) {
        if (fd.l.every(a => r.has(a))) {
          for (const b of fd.r) if (!r.has(b)) { r.add(b); changed = true; }
        }
      }
    }
    return r;
  }
  function isSuper(X, U, F) {
    const cl = closure(X, F);
    return U.every(a => cl.has(a));
  }
  // 候选码：所有超码中的极小者
  function candidateKeys(U, F) {
    const supers = subsets(U).filter(s => s.length && isSuper(s, U, F));
    const keys = supers.filter(s => !supers.some(t =>
      t.length < s.length && t.every(x => s.includes(x))));
    return keys.map(k => k.slice().sort());
  }
  function keyStr(k) { return k.join(''); }

  // ---------- 范式判定 ----------
  // 基于 F+ 用闭包枚举，判定最高范式并给出违反点
  function judgeNF(U, F) {
    const keys = candidateKeys(U, F);
    const prime = uniq(keys.flat());
    const nonPrime = U.filter(a => !prime.includes(a));

    // 2NF：非主属性对码无部分依赖（码的真子集不得决定非主属性）
    let violate2 = null;
    for (const k of keys) {
      for (const sub of subsets(k)) {
        if (!sub.length || sub.length >= k.length) continue;
        const cl = closure(sub, F);
        for (const a of nonPrime) if (cl.has(a)) { violate2 = { det: sub, dep: a }; break; }
        if (violate2) break;
      }
      if (violate2) break;
    }

    // 3NF：非主属性不得部分/传递依赖于非超码
    let violate3 = null;
    for (const sub of subsets(U)) {
      if (!sub.length || isSuper(sub, U, F)) continue;
      const cl = closure(sub, F);
      for (const a of nonPrime) if (!sub.includes(a) && cl.has(a)) { violate3 = { det: sub, dep: a }; break; }
      if (violate3) break;
    }

    // BCNF：每个非平凡依赖的决定因素都必须是超码
    let violateB = null;
    for (const sub of subsets(U)) {
      if (!sub.length || isSuper(sub, U, F)) continue;
      const cl = closure(sub, F);
      const extra = [...cl].filter(a => !sub.includes(a));
      if (extra.length) { violateB = { det: sub, dep: extra }; break; }
    }

    let level;
    if (violate2) level = '1NF';
    else if (violate3) level = '2NF';
    else if (violateB) level = '3NF';
    else level = 'BCNF';
    return { level, keys, prime, nonPrime, violate2, violate3, violateB };
  }

  // ---------- 关卡数据 ----------
  const nfCases = [
    {
      id: 'nf1', U: ['学号', '课程号', '姓名', '成绩'],
      F: [{ l: ['学号', '课程号'], r: ['成绩'] }, { l: ['学号'], r: ['姓名'] }],
      note: '姓名只由学号决定，与课程无关。',
      reasons: {
        '2NF': '别急：2NF 要求消除非主属性对码的部分依赖。这里「姓名」只依赖码的一部分（学号），属于部分依赖，所以还不到 2NF。',
        '3NF': '连 2NF 都没满足——先要解决“姓名仅依赖学号”的部分依赖，才谈得上 3NF。',
        'BCNF': 'BCNF 要求更严。当前连部分依赖都还存在，最高只到 1NF。'
      }
    },
    {
      id: 'nf2', U: ['学号', '姓名', '系号', '系名'],
      F: [{ l: ['学号'], r: ['姓名'] }, { l: ['学号'], r: ['系号'] }, { l: ['系号'], r: ['系名'] }],
      note: '系名由系号决定，系号由学号决定。',
      reasons: {
        '1NF': '已经是 2NF 了：候选码是单属性「学号」，不存在部分依赖。往高一级判断。',
        '3NF': '存在传递依赖：学号→系号→系名，非主属性「系名」传递依赖于码，所以只到 2NF。',
        'BCNF': '传递依赖还没消除，先满足 3NF 再说。'
      }
    },
    {
      id: 'nf3', U: ['学生', '课程', '教师'],
      F: [{ l: ['学生', '课程'], r: ['教师'] }, { l: ['教师'], r: ['课程'] }],
      note: '一个教师只教一门课；某学生某课由一位教师教。',
      reasons: {
        '1NF': '码是（学生,课程）和（学生,教师），没有非主属性，2NF、3NF 其实都已满足。',
        '2NF': '三个属性都是主属性，没有非主属性，所以不存在非主属性对码的部分依赖——已满足 2NF、3NF。',
        'BCNF': '「教师→课程」的决定因素「教师」不是超码（推不出学生），违反 BCNF，所以最高是 3NF。'
      }
    },
    {
      id: 'nf4', U: ['学号', '课程号', '成绩'],
      F: [{ l: ['学号', '课程号'], r: ['成绩'] }],
      note: '成绩由（学号,课程号）共同决定。',
      reasons: {
        '1NF': '候选码就是（学号,课程号），成绩完全依赖码，没有部分依赖——已满足 2NF。',
        '2NF': '没有非主属性对码的部分或传递依赖，已满足 3NF，再往上看看。',
        '3NF': '唯一的非平凡依赖「（学号,课程号）→成绩」决定因素就是码，已满足 BCNF。'
      }
    },
    {
      id: 'nf5', U: ['仓库号', '零件号', '数量', '仓库地点'],
      F: [{ l: ['仓库号', '零件号'], r: ['数量'] }, { l: ['仓库号'], r: ['仓库地点'] }],
      note: '仓库地点只由仓库号决定，与零件无关。',
      reasons: {
        '2NF': '「仓库地点」只依赖码的一部分（仓库号），是部分依赖，所以只到 1NF。',
        '3NF': '部分依赖还没消除，连 2NF 都不满足。',
        'BCNF': '当前存在部分依赖，最高只到 1NF。'
      }
    }
  ];

  const closureCases = [
    { id: 'cl1', U: ['A', 'B', 'C', 'D', 'E'], F: [{ l: ['A'], r: ['B'] }, { l: ['B'], r: ['C'] }, { l: ['C'], r: ['E'] }], X: ['A'], answer: ['A', 'B', 'C', 'E'], note: 'A→B→C→E，D 与其它属性无依赖，推不出。' },
    { id: 'cl2', U: ['A', 'B', 'C', 'D', 'E'], F: [{ l: ['A'], r: ['B'] }, { l: ['B'], r: ['C'] }, { l: ['C'], r: ['E'] }], X: ['A', 'D'], answer: ['A', 'B', 'C', 'D', 'E'], note: 'D 自身在 X 中；再由 A→B→C→E 补齐其余。' },
    { id: 'cl3', U: ['A', 'B', 'C', 'D'], F: [{ l: ['A'], r: ['B'] }, { l: ['B'], r: ['C'] }, { l: ['C'], r: ['D'] }], X: ['A'], answer: ['A', 'B', 'C', 'D'], note: '链式依赖一路推导，闭包覆盖全部属性。' },
    { id: 'cl4', U: ['A', 'B', 'C', 'D'], F: [{ l: ['A'], r: ['B'] }, { l: ['C'], r: ['D'] }], X: ['A'], answer: ['A', 'B'], note: 'A 只能推出 B；C、D 与 A 无关。' }
  ];

  const keyCases = [
    { id: 'ky1', U: ['A', 'B', 'C', 'D'], F: [{ l: ['A'], r: ['B'] }, { l: ['B'], r: ['C'] }, { l: ['C'], r: ['D'] }], options: [['A'], ['B'], ['A', 'C'], ['A', 'B']], answer: ['A'], note: 'A 可推出 B、C、D，且 A 已最小。' },
    { id: 'ky2', U: ['A', 'B', 'C', 'D'], F: [{ l: ['A'], r: ['B'] }, { l: ['B'], r: ['A'] }, { l: ['C'], r: ['D'] }], options: [['A', 'C'], ['B', 'C'], ['A', 'B'], ['C']], answer: ['A', 'C'], note: 'A 组与 B 组互通，还需 C 决定 D，故 AC、BC 都是码；本题选项取 AC。' },
    { id: 'ky3', U: ['A', 'B', 'C', 'D', 'E'], F: [{ l: ['A'], r: ['B'] }, { l: ['B'], r: ['C'] }, { l: ['C'], r: ['A'] }, { l: ['D'], r: ['E'] }], options: [['A', 'D'], ['A', 'E'], ['D'], ['A', 'C']], answer: ['A', 'D'], note: 'A/B/C 互通但推不出 D、E；D 推出 E；合起来才能决定全属性。' }
  ];

  root.NORM_RULES = { uniq, subsets, closure, isSuper, candidateKeys, keyStr, judgeNF, nfCases, closureCases, keyCases };
})(typeof window !== 'undefined' ? window : globalThis);
