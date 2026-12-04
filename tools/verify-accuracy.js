/* 校验：真题锚点与答案可核验性 */
const { loadContext } = require('./lib/load-data');

const ctx = loadContext();
const { REAL_EXAMS, TOPICS } = ctx;
const ALL_DEEPEN = ctx.__ALL_DEEPEN;
const bank = Object.fromEntries(REAL_EXAMS.map(e => [e.id, e]));
let issues = [], documented = [];

// 已核勘并在 source/anchor 写明差异的题号：题库 PDF 提取噪声或自编变式排版规范化
const KNOWN = new Set(['T002', 'T007', 'T030']);
const note = (t, msg) => { (KNOWN.has(t) ? documented : issues).push(`${t}: ${msg}`); };

// 1. examId 交叉核对
for (const t of TOPICS) {
  if (!t.evidence || !t.evidence.examId) continue;
  const e = bank[t.evidence.examId];
  if (!e) { issues.push(`${t.id}: examId ${t.evidence.examId} NOT IN BANK`); continue; }
  const norm = s => String(s).replace(/\s+/g, '').replace(/[（）()]/g, '');
  if (norm(e.stem) !== norm(t.evidence.stem)) note(t.id, `stem differs → bank: ${e.stem} | topic: ${t.evidence.stem}`);
  if (e.answer !== t.evidence.answer) note(t.id, `answer differs bank=${e.answer} topic=${t.evidence.answer}`);
  e.options.forEach((o, i) => {
    if (norm(o) !== norm(t.evidence.options[i])) note(t.id, `option ${i} differs → bank: ${o} | topic: ${t.evidence.options[i]}`);
  });
}

// 2. 答案下标合法 + 选项互斥（hard.answer 是纯文本答案，不参与下标校验）
const checkQ = (path, q) => {
  if (!q || !q.options) return;
  if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.options.length) issues.push(`${path}: answer index invalid: ${q.answer} (n=${q.options.length})`);
  const seen = {};
  q.options.forEach((o, i) => {
    const k = String(o).replace(/\s+/g, '');
    if (seen[k] !== undefined) issues.push(`${path}: DUPLICATE option [${i}] "${o}" == [${seen[k]}] "${q.options[seen[k]]}"`);
    seen[k] = i;
  });
};
for (const t of TOPICS) { checkQ(`${t.id}.evidence`, t.evidence); checkQ(`${t.id}.quiz`, t.quiz); }
for (const [k, d] of Object.entries(ALL_DEEPEN)) {
  (d.examples || []).forEach((ex, i) => checkQ(`${k}.examples[${i}]`, ex));
  if (!d.examples || d.examples.length === 0) issues.push(`${k}: no examples`);
  if (!d.prereq || d.prereq.length < 2) issues.push(`${k}: prereq too few`);
  (d.examples || []).forEach((ex, i) => { if (!ex.reinforce) issues.push(`${k}.examples[${i}]: no reinforce`); });
}

// 3. 例题里不得虚构真题编号
const examClaim = /\b(20\d\d年\d\d-\d+)\b/;
for (const [k, d] of Object.entries(ALL_DEEPEN)) {
  (d.examples || []).forEach((ex, i) => {
    const m = String(ex.q).match(examClaim);
    if (m && !bank[m[1]]) issues.push(`${k}.examples[${i}]: claims examId ${m[1]} NOT IN BANK`);
  });
}

console.log('Bank size:', REAL_EXAMS.length, 'Topics:', TOPICS.length);
console.log('DOCUMENTED DIFFERENCES:', documented.length, '(已写入 source/anchor 校勘说明)');
documented.forEach(x => console.log(' ~', x));
console.log('GENUINE ISSUES:', issues.length);
issues.forEach(x => console.log(' -', x));
process.exitCode = issues.length ? 1 : 0;
