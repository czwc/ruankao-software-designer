(function (global) {
  'use strict';
  /* 关系代数：选择 σ、投影 π、连接 ⋈ 的运算结果实时计算 */

  // 关系表示为 {attrs:[列名], rows:[[值...]]}
  // 选择：cond = {col:'列名'|索引, op:'='|'>'|'<'|'>=', val:值}
  function selectRows(rel, cond) {
    const idx = typeof cond.col === 'number' ? cond.col : rel.attrs.indexOf(cond.col);
    return rel.rows.filter(r => {
      const v = r[idx], t = cond.val;
      if (cond.op === '=') return String(v) === String(t);
      if (cond.op === '>') return Number(v) > Number(t);
      if (cond.op === '<') return Number(v) < Number(t);
      if (cond.op === '>=') return Number(v) >= Number(t);
      if (cond.op === '<=') return Number(v) <= Number(t);
      return false;
    });
  }
  // 投影：保留指定列，去重
  function projectRows(rel, cols) {
    const idxs = cols.map(c => typeof c === 'number' ? c : rel.attrs.indexOf(c));
    const seen = new Set(), out = [];
    for (const r of rel.rows) {
      const row = idxs.map(i => r[i]);
      const key = row.join('|');
      if (!seen.has(key)) { seen.add(key); out.push(row); }
    }
    return out;
  }
  // 自然连接/等值连接：按同名列相等连接，输出列 = 左列 + 右列非同名
  function joinRows(A, B, onCol) {
    const ai = A.attrs.indexOf(onCol), bi = B.attrs.indexOf(onCol);
    const rightCols = B.attrs.map((c, i) => ({ c, i })).filter(x => x.c !== onCol);
    const out = [];
    for (const ra of A.rows) for (const rb of B.rows) {
      if (String(ra[ai]) !== String(rb[bi])) continue;
      out.push(ra.concat(rightCols.map(x => rb[x.i])));
    }
    return out;
  }
  function fmtRows(rows) {
    return rows.map(r => '(' + r.join(',') + ')').join(' ');
  }

  const R1 = { attrs: ['Sno', 'Sname', 'Age'], rows: [
    ['S1', '张三', 20], ['S2', '李四', 19], ['S3', '王五', 21], ['S4', '赵六', 19]
  ] };
  const R2 = { attrs: ['Sno', 'Cno', 'Grade'], rows: [
    ['S1', 'C1', 90], ['S1', 'C2', 85], ['S2', 'C1', 70], ['S3', 'C2', 95]
  ] };

  const selectCases = [
    { cond: { col: 'Age', op: '>', val: 19 }, choices: ['(S1,张三,20) (S3,王五,21)', '(S2,李四,19) (S4,赵六,19)', '(S1,张三,20)', '(S3,王五,21) (S4,赵六,19)'] },
    { cond: { col: 'Age', op: '=', val: 19 }, choices: ['(S2,李四,19) (S4,赵六,19)', '(S2,李四,19)', '(S1,张三,20) (S2,李四,19)', '(S3,王五,21) (S4,赵六,19)'] },
    { cond: { col: 'Sno', op: '=', val: 'S1' }, source: 'SC', choices: ['(S1,C1,90) (S1,C2,85)', '(S1,C1,90)', '(S1,C1,90) (S2,C1,70)', '(S1,C2,85) (S3,C2,95)'] }
  ];
  const projectCases = [
    { cols: ['Sname', 'Age'], choices: ['(张三,20) (李四,19) (王五,21) (赵六,19)', '(张三,20) (李四,19) (王五,21)', '(S1,20) (S2,19) (S3,21) (S4,19)', '(张三,李四,王五,赵六)'] },
    { cols: ['Age'], choices: ['(20) (19) (21)', '(20) (19) (21) (19)', '(19) (20) (21)', '(20) (19)'] },
    { cols: ['Cno'], source: 'SC', choices: ['(C1) (C2)', '(C1) (C2) (C1) (C2)', '(C1) (C1)', '(C2) (C2)'] }
  ];
  const joinCases = [
    { onCol: 'Sno', proj: ['Sname', 'Grade'], choices: ['(张三,90) (张三,85) (李四,70) (王五,95)', '(张三,90) (李四,70) (王五,95)', '(张三,90) (张三,85) (李四,70)', '(S1,90) (S1,85) (S2,70) (S3,95)'] },
    { onCol: 'Sno', proj: ['Sno', 'Grade'], choices: ['(S1,90) (S1,85) (S2,70) (S3,95)', '(S1,90) (S2,70) (S3,95)', '(张三,90) (张三,85) (李四,70) (王五,95)', '(S1,90) (S1,85) (S2,70)'] }
  ];

  function sourceRel(c) { return c.source === 'SC' ? R2 : R1; }
  function selectAnswer(c) {
    return fmtRows(selectRows(sourceRel(c), c.cond));
  }
  function projectAnswer(c) {
    return fmtRows(projectRows(sourceRel(c), c.cols));
  }
  function joinAnswer(c) {
    const joined = joinRows(R1, R2, c.onCol);
    const idxs = c.proj.map(x => R1.attrs.concat(R2.attrs.filter(a => a !== c.onCol)).indexOf(x));
    return fmtRows(joined.map(r => idxs.map(i => r[i])));
  }

  global.REL_RULES = {
    R1, R2, selectRows, projectRows, joinRows, fmtRows,
    selectAnswer, projectAnswer, joinAnswer,
    data: { selectCases, projectCases, joinCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
