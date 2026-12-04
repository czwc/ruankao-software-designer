/* 校验：深化层覆盖 + 页面渲染 */
const { loadContext } = require('./lib/load-data');

const ctx = loadContext({ withApp: true });
const { TOPICS } = ctx;
const TOPIC_DEEPEN = ctx.__ALL_DEEPEN;
const { renderTopic, renderTopics } = ctx.__api;

const problems = [];
let totalExamples = 0, totalConfusions = 0, totalSupplements = 0;

TOPICS.forEach(t => {
  const d = TOPIC_DEEPEN[t.id];
  if (!d) { problems.push(t.id + ' 缺少深化层'); return; }
  if (!d.prereq || !d.prereq.length) problems.push(t.id + ' 缺前置自测');
  if (!d.confusions || !d.confusions.length) problems.push(t.id + ' 缺易混对比');
  if (!d.examples || !d.examples.length) problems.push(t.id + ' 缺分层例题');
  totalConfusions += (d.confusions || []).length;
  if (d.supplement) totalSupplements++;
  (d.examples || []).forEach((ex, i) => {
    totalExamples++;
    const tag = t.id + '-ex' + i;
    if (!ex.reinforce) problems.push(tag + ' 缺 reinforce 巩固标注');
    if (!ex.level || !['入门', '巩固', '进阶'].includes(ex.level)) problems.push(tag + ' level 非法: ' + ex.level);
    if (!ex.options || ex.options.length < 2) problems.push(tag + ' 选项不足');
    if (ex.answer === undefined || ex.answer < 0 || ex.answer >= (ex.options || []).length) problems.push(tag + ' 答案越界');
    if (!ex.why) problems.push(tag + ' 缺解析');
  });
  try {
    const html = renderTopic(t);
    ['topic-pre', 'topic-confusions', 'topic-examples'].forEach(id => {
      if (!html.includes('id="' + id + '"')) problems.push(t.id + ' 渲染缺段落 ' + id);
    });
    const lvCount = (html.match(/class="ex-opt"/g) || []).length;
    if (lvCount !== (d.examples || []).length * 4) problems.push(t.id + ' 例题选项数不符: ' + lvCount);
  } catch (e) {
    problems.push(t.id + ' 渲染异常: ' + e.message);
  }
});

try { renderTopics(); } catch (e) { problems.push('列表页渲染异常: ' + e.message); }

console.log('知识点数:', TOPICS.length);
console.log('深化层覆盖:', Object.keys(TOPIC_DEEPEN).length);
console.log('例题总数:', totalExamples, '| 易混对比:', totalConfusions, '| 深度拆解:', totalSupplements);
console.log('问题数:', problems.length);
problems.slice(0, 40).forEach(p => console.log('  - ' + p));
process.exitCode = problems.length ? 1 : 0;
