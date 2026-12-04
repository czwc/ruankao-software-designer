/* 校验：答案与解析一致性（含"选 X"文字比对） */
const { loadContext } = require('./lib/load-data');

const ctx = loadContext();
const { TOPICS } = ctx;
const TOPIC_DEEPEN = ctx.__ALL_DEEPEN;

const issues = [];
const LETTERS = 'ABCD';
function checkChoice(tag, q, explainField) {
  if (!q || !q.options) return;
  // 空选项 = 说明性内容（如下午案例题的应试说明），不是选择题，跳过
  if (q.options.length === 0) return;
  if (q.answer === undefined || q.answer < 0 || q.answer >= q.options.length) {
    issues.push(tag + ' 答案索引越界: ' + q.answer);
    return;
  }
  const explain = String(q[explainField] || '');
  const m = explain.match(/选\s*([A-D])/);
  if (!m) return;
  const expected = LETTERS.indexOf(m[1]);
  if (expected !== q.answer) {
    issues.push(tag + ' 答案与解析矛盾: answer=' + LETTERS[q.answer] + ' 解析写"选' + m[1] + '" | ' + explain.slice(0, 70));
  }
}

TOPICS.forEach(t => {
  checkChoice(t.id + '.evidence', t.evidence, 'analysis');
  checkChoice(t.id + '.quiz', t.quiz, 'explain');
  const d = TOPIC_DEEPEN[t.id] || {};
  (d.examples || []).forEach((ex, i) => {
    if (ex.answer === undefined || ex.answer < 0 || ex.answer >= ex.options.length) {
      issues.push(t.id + '.ex' + i + ' 答案索引越界');
    }
    const wm = String(ex.why || '').match(/选\s*([A-D])/);
    if (wm && LETTERS.indexOf(wm[1]) !== ex.answer) {
      issues.push(t.id + '.ex' + i + ' 答案与解析矛盾: answer=' + LETTERS[ex.answer] + ' 解析"选' + wm[1] + '"');
    }
  });
});

const exTotal = Object.values(TOPIC_DEEPEN).reduce((a, d) => a + (d.examples || []).length, 0);
console.log('扫描题目数:', TOPICS.length * 2 + exTotal);
console.log('问题数:', issues.length);
issues.forEach(i => console.log('  - ' + i));
process.exitCode = issues.length ? 1 : 0;
