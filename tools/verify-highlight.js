/* 冒烟测试：关键词自动高亮
 * 用法：node tools/verify-highlight.js
 * 校验：1) hlTerms 基础行为（中文/英文边界/标签与属性不被误改）
 *       2) 知识点详情 / 课堂讲义 / Java 课渲染输出含高亮标记且无异常
 */
const path = require('path');
const { loadContext } = require(path.join(__dirname, 'lib', 'load-data.js'));

const ctx = loadContext({ withApp: true });
ctx.window = { scrollTo() {}, top: {}, addEventListener() {}, innerWidth: 1200 };
ctx.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
ctx.document = {
  getElementById() { return { setAttribute() {}, addEventListener() {}, classList: { toggle() {}, add() {}, remove() {} } }; },
  querySelectorAll() { return []; },
  addEventListener() {},
  createElement() { return { style: {}, classList: { add() {}, toggle() {} }, setAttribute() {}, appendChild() {} }; },
  body: { appendChild() {}, classList: { toggle() {}, add() {}, remove() {} } },
  setAttribute() {},
  appendChild() {},
};

function load(file) {
  const fs = require('fs');
  const vm = require('vm');
  const { withExport } = require(path.join(__dirname, 'lib', 'load-data.js'));
  const src = fs.readFileSync(path.join(__dirname, '..', 'assets/js', file), 'utf8');
  vm.runInContext(withExport(src), ctx, { filename: file });
}

// app-topics.js 已由 loadContext(withApp) 加载，这里补其余入口文件与 Java 课数据
['data-java-lessons.js', 'util-highlight.js', 'app-java.js', 'app.js'].forEach(load);

let fail = 0;
function check(name, cond) {
  console.log((cond ? '  ✓  ' : '  ✗  ') + name);
  if (!cond) fail++;
}

// ---- 1. hlTerms 基础行为 ----
const out1 = ctx.hlTerms('学习<b>二叉树</b>与链表、LRU 算法，onclick="f(1)"', ['树', '二叉树', 'LRU', '链表']);
check('中文长词优先：输出含 <mark class="term-hl">二叉树</mark>', out1.includes('<mark class="term-hl">二叉树</mark>'));
check('正文术语命中（链表）', out1.includes('与<mark class="term-hl">链表</mark>、'));
check('单字术语按设计跳过（树）', !out1.includes('<mark class="term-hl">树</mark>'));
check('英文词边界：LRU 被标', out1.includes('<mark class="term-hl">LRU</mark>'));
check('属性值未被误改', out1.includes('onclick="f(1)"'));
check('无嵌套 mark', !out1.includes('<mark class="term-hl"><mark'));

const out2 = ctx.hlTerms('TCP/IP 协议里 TCP 可靠', ['TCP']);
check('英文 TCP 出现 2 次都命中', (out2.match(/term-hl/g) || []).length === 2);
check('TCP/IP 未被截断误标为 "IP"', !out2.includes('<mark class="term-hl">IP</mark>'));

const out3 = ctx.hlTerms('<svg><text>顺序表</text></svg><p>顺序表存储</p>', ['顺序表']);
check('SVG 内部不标，正文正常标', !out3.includes('<svg><text><mark') && out3.includes('<p><mark class="term-hl">顺序表</mark>存储</p>'));

// ---- 2. 页面渲染冒烟 ----
const topics = ctx.TOPICS;
const t = topics.find(x => x.concepts && x.concepts.length) || topics[0];
const topicHtml = ctx.renderTopic(t);
check('renderTopic(' + t.id + ') 无异常', !!topicHtml && topicHtml.length > 500);
check('知识点页含术语高亮', topicHtml.includes('term-hl'));
const term = t.concepts[0].term;
check('首个概念术语被标：' + term, topicHtml.includes('<mark class="term-hl">' + term + '</mark>'));

const ls = ctx.LESSONS[0];
const lessonHtml = ctx.renderLesson(ls);
check('renderLesson(' + ls.id + ') 无异常', !!lessonHtml && lessonHtml.length > 500);
check('讲义页含标题术语高亮', lessonHtml.includes('term-hl'));

const jl = ctx.JAVA_LESSONS[2]; // "继承：extends、super 与方法重写"
const javaHtml = ctx.renderLesson(jl, ctx.JAVA_LESSONS);
check('Java 课渲染无异常', !!javaHtml && javaHtml.length > 500);
check('Java 课含术语高亮', javaHtml.includes('term-hl'));

// ---- 3. 高亮不破坏交互属性 ----
check('知识点页交互属性完整', topicHtml.includes("jumpTopicBlock('topic-") && topicHtml.includes("answerTopicQuiz('" + t.id + "'"));
check('讲义页 onclick 属性完整', lessonHtml.includes("answerLessonQuiz('" + ls.id + "'"));

console.log(fail ? '\n失败 ' + fail + ' 项' : '\n全部通过');
process.exit(fail ? 1 : 0);
