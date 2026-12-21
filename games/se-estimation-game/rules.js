(function (global) {
  'use strict';
  /* 软件工程估算：McCabe 环形复杂度 / 功能点 FP / 基本 COCOMO 人月 */

  // ---------- McCabe 环形复杂度 ----------
  // V(G) = E - N + 2（E 边数 N 结点数），也 = 判定结点数 + 1
  function vgEdges(E, N) { return E - N + 2; }
  function vgPred(pred) { return pred + 1; }
  const vgCases = [
    { E: 11, N: 9, pred: 3 },   // 11-9+2=4, 3+1=4
    { E: 13, N: 10, pred: 4 },  // 5
    { E: 10, N: 9, pred: 2 },   // 3
    { E: 16, N: 12, pred: 5 },  // 6
    { E: 9, N: 8, pred: 2 }     // 3
  ].map(c => Object.assign(c, {
    answerText: String(vgEdges(c.E, c.N)),
    choices: null
  })).map(c => Object.assign(c, {
    choices: uniqShuffle(c.seed || (c.E * 7), [c.answerText, String(vgEdges(c.E,c.N)-1), String(vgEdges(c.E,c.N)+1), String(vgPred(c.pred)+1)])
  }));

  // ---------- 功能点 FP ----------
  // 未调整功能点 UFP = Σ(功能类型数量 × 复杂度权重)
  // 权重表（中间复杂度）：外部输入 EI=4, 外部输出 EO=5, 外部查询 EQ=3, 内部逻辑文件 ILF=10, 外部接口文件 EIF=7
  const W = { EI:4, EO:5, EQ:3, ILF:10, EIF:7 };
  function ufp(counts) {
    return Object.keys(counts).reduce((s,k)=>s + (W[k]||0)*counts[k], 0);
  }
  function fp(counts, vaf) { return Math.round(ufp(counts) * vaf); }
  const fpCases = [
    { counts:{EI:3,EO:2,EQ:2,ILF:2,EIF:1}, vaf:1.0, note:'调整因子 1.0' },
    { counts:{EI:4,EO:3,EQ:2,ILF:2,EIF:1}, vaf:1.0, note:'调整因子 1.0' },
    { counts:{EI:2,EO:2,EQ:1,ILF:1,EIF:1}, vaf:1.15, note:'调整因子 1.15' },
    { counts:{EI:5,EO:4,EQ:3,ILF:3,EIF:2}, vaf:1.0, note:'调整因子 1.0' }
  ].map(c => {
    const ans = String(fp(c.counts, c.vaf));
    return Object.assign(c, { answerText: ans,
      choices: uniqShuffle(c.EI || (c.counts.EI*13+c.counts.ILF), [ans, String(Number(ans)-5), String(Number(ans)+5), String(ufp(c.counts))]) });
  });

  // ---------- 基本 COCOMO ----------
  // 工作量 E = a * (KLOC)^b （人月）
  // 有机: a=2.4 b=1.05；半分离: a=3.0 b=1.12；嵌入: a=3.6 b=1.20
  const MODE = {
    organic: { a:2.4, b:1.05, cn:'有机型' },
    semi:    { a:3.0, b:1.12, cn:'半分离型' },
    embed:   { a:3.6, b:1.20, cn:'嵌入型' }
  };
  function effort(kloc, mode) {
    const m = MODE[mode];
    return Math.round(m.a * Math.pow(kloc, m.b) * 10) / 10;
  }
  const cocomoCases = [
    { kloc:10, mode:'organic' },
    { kloc:50, mode:'semi' },
    { kloc:100, mode:'organic' },
    { kloc:20, mode:'embed' },
    { kloc:8,  mode:'semi' }
  ].map(c => {
    const ans = effort(c.kloc, c.mode);
    return Object.assign(c, { answerText: String(ans),
      choices: uniqShuffle(Math.round(c.kloc*11), [String(ans), String(Math.round(ans*0.8*10)/10), String(Math.round(ans*1.25*10)/10), String(Math.round(ans*1.5*10)/10)]) });
  });

  // 工具：去重 + 确定性洗牌
  function uniqShuffle(seed, arr) {
    const seen = new Set(), out = [];
    for (const x of arr) if (!seen.has(x)) { seen.add(x); out.push(x); }
    let s = (seed*9301+49297)%233280||1;
    for (let i=out.length-1;i>0;i--){s=(s*9301+49297)%233280;const j=s%(i+1);const t=out[i];out[i]=out[j];out[j]=t;}
    return out;
  }

  function vgAnswer(c){ return c.answerText; }
  function fpAnswer(c){ return c.answerText; }
  function cocomoAnswer(c){ return c.answerText; }

  global.SE_RULES = {
    W, MODE, vgEdges, vgPred, ufp, fp, effort,
    vgAnswer, fpAnswer, cocomoAnswer,
    data: { vgCases, fpCases, cocomoCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
