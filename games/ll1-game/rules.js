(function (global) {
  'use strict';
  /* LL(1) 分析：FIRST 集、FOLLOW 集、LL(1) 判定（SELECT 集冲突检测） */

  // 文法表示：productions = [{left:'E', right:['T',"E'"]}, {left:"E'", right:[]}]  right=[] 表示 ε
  // 终结符约定：单字符且不在非终结符集合中（如 + * ( ) id a b c）
  function nonTerminals(prods) {
    const s = new Set(); prods.forEach(p => s.add(p.left)); return s;
  }
  function isNT(sym, NT) { return NT.has(sym); }
  function seqFirst(seq, FIRST, NT) {
    const res = new Set();
    if (seq.length === 0) { res.add('ε'); return res; }
    for (const sym of seq) {
      if (!isNT(sym, NT)) { res.add(sym); return res; } // 终结符：加入即停止
      const fs = FIRST.get(sym) || new Set();
      let eps = false;
      for (const x of fs) { if (x === 'ε') eps = true; else res.add(x); }
      if (!eps) return res; // 本符号不含 ε，停止
    }
    res.add('ε'); // 所有符号都可能为 ε
    return res;
  }
  function computeFIRST(prods) {
    const NT = nonTerminals(prods), FIRST = new Map();
    NT.forEach(n => FIRST.set(n, new Set()));
    let changed = true, guard = 0;
    while (changed && guard++ < 50) {
      changed = false;
      for (const p of prods) {
        const add = seqFirst(p.right, FIRST, NT);
        const set = FIRST.get(p.left), before = set.size;
        add.forEach(x => set.add(x));
        if (set.size !== before) changed = true;
      }
    }
    return { FIRST, NT };
  }
  function computeFOLLOW(prods, start) {
    const { FIRST, NT } = computeFIRST(prods);
    const FOLLOW = new Map(); NT.forEach(n => FOLLOW.set(n, new Set()));
    FOLLOW.get(start).add('$');
    let changed = true, guard = 0;
    while (changed && guard++ < 50) {
      changed = false;
      for (const p of prods) {
        for (let i = 0; i < p.right.length; i++) {
          const B = p.right[i];
          if (!isNT(B, NT)) continue;
          const beta = p.right.slice(i + 1);
          const fbeta = seqFirst(beta, FIRST, NT);
          const fset = FOLLOW.get(B), before = fset.size;
          for (const x of fbeta) if (x !== 'ε') fset.add(x);
          if (fbeta.has('ε') || beta.length === 0) {
            FOLLOW.get(p.left).forEach(x => fset.add(x));
          }
          if (fset.size !== before) changed = true;
        }
      }
    }
    return { FIRST, FOLLOW, NT };
  }
  function fmtSet(s) {
    return '{' + Array.from(s).sort().join(',') + '}';
  }
  function selectSet(p, FIRST, FOLLOW, NT) {
    const f = seqFirst(p.right, FIRST, NT);
    const sel = new Set();
    f.forEach(x => { if (x !== 'ε') sel.add(x); });
    if (f.has('ε')) FOLLOW.get(p.left).forEach(x => sel.add(x));
    return sel;
  }
  function isLL1(prods, start) {
    const { FIRST, FOLLOW, NT } = computeFOLLOW(prods, start);
    const byLeft = new Map();
    for (const p of prods) {
      if (!byLeft.has(p.left)) byLeft.set(p.left, []);
      byLeft.get(p.left).push(p);
    }
    for (const [left, ps] of byLeft) {
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
        const a = selectSet(ps[i], FIRST, FOLLOW, NT), b = selectSet(ps[j], FIRST, FOLLOW, NT);
        for (const x of a) if (b.has(x)) return false;
      }
    }
    return true;
  }

  // ===== 文法样例 =====
  // G1 经典表达式文法（LL(1)）
  const G1 = [
    { left: 'E', right: ['T', "E'"] },
    { left: "E'", right: ['+', 'T', "E'"] },
    { left: "E'", right: [] },
    { left: 'T', right: ['F', "T'"] },
    { left: "T'", right: ['*', 'F', "T'"] },
    { left: "T'", right: [] },
    { left: 'F', right: ['(', 'E', ')'] },
    { left: 'F', right: ['id'] }
  ];
  // G2 含左递归/冲突（非 LL(1)）
  const G2 = [
    { left: 'S', right: ['a', 'S', 'b'] },
    { left: 'S', right: ['a', 'c'] },
    { left: 'S', right: ['d'] }
  ];
  // G3 简单 if 语句文法（LL(1)）
  const G3 = [
    { left: 'S', right: ['if', 'E', 'then', 'S'] },
    { left: 'S', right: ['other'] },
    { left: 'E', right: ['b'] }
  ];

  const firstCases = [
    { g: 'G1', sym: 'F', choices: ['{(,id}', '{id}', '{+,(,id}', '{(,id,ε}'] },
    { g: 'G1', sym: "E'", choices: ['{+,ε}', '{+}', '{ε}', '{+,id}'] },
    { g: 'G3', sym: 'S', choices: ['{if,other}', '{if}', '{b}', '{if,other,ε}'] },
    { g: 'G1', sym: 'T', choices: ['{(,id}', '{id}', '{*,(,id}', '{(,id,ε}'] }
  ];
  const followCases = [
    { g: 'G1', sym: 'E', choices: ['{$,)}', '{$}', '{$,+,)}', '{$)}'] },
    { g: 'G1', sym: 'E\'', choices: ['{$,)}', '{$}', '{+,)}', '{+,$}'] },
    { g: 'G1', sym: 'F', choices: ['{$,),*,+}', '{$}', '{*,+}', '{$,)}'] }
  ];
  const ll1Cases = [
    { g: 'G1', choices: ['是', '否'] },
    { g: 'G2', choices: ['否', '是'] },
    { g: 'G3', choices: ['是', '否'] }
  ];
  function gram(name) { return name === 'G1' ? G1 : name === 'G2' ? G2 : G3; }
  function startOf(name) { return name === 'G3' ? 'S' : name === 'G2' ? 'S' : 'E'; }
  function firstAnswer(c) { return fmtSet(computeFIRST(gram(c.g)).FIRST.get(c.sym)); }
  function followAnswer(c) { return fmtSet(computeFOLLOW(gram(c.g), startOf(c.g)).FOLLOW.get(c.sym)); }
  function ll1Answer(c) { return isLL1(gram(c.g), startOf(c.g)) ? '是' : '否'; }

  global.LL1_RULES = {
    computeFIRST, computeFOLLOW, fmtSet, isLL1, selectSet,
    G1, G2, G3, gram, startOf,
    firstAnswer, followAnswer, ll1Answer,
    data: { firstCases, followCases, ll1Cases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
