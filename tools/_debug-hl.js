const path = require('path');
const { loadContext, withExport } = require(path.join(__dirname, 'lib', 'load-data.js'));
const fs = require('fs'), vm = require('vm');
const ctx = loadContext({ withApp: true });
ctx.localStorage = { getItem() { return null }, setItem() {}, removeItem() {} };
ctx.window = { scrollTo() {}, top: {}, addEventListener() {}, innerWidth: 1200 };
ctx.document = {
  getElementById() { return { setAttribute() {}, addEventListener() {}, classList: { toggle() {}, add() {}, remove() {} } }; },
  querySelectorAll() { return [] }, addEventListener() {},
  createElement() { return { style: {}, classList: { add() {}, toggle() {} }, setAttribute() {}, appendChild() {} }; },
  body: { appendChild() {}, classList: { toggle() {} } }, setAttribute() {}, appendChild() {},
};
function load(f) { vm.runInContext(withExport(fs.readFileSync(path.join(__dirname, '..', 'assets/js', f), 'utf8')), ctx, { filename: f }); }
load('data-java-lessons.js');
console.log('Java titles:', ctx.JAVA_LESSONS.map(l => l.title).slice(0, 4));
const terms = ctx.extractTitleTerms(ctx.JAVA_LESSONS[0].title);
console.log('J01 extracted terms:', JSON.stringify(terms));
load('util-highlight.js');
const t = ctx.TOPICS.find(x => x.id === 'T001');
console.log('T001 terms:', JSON.stringify(t.concepts.map(c => c.term)));
const h = ctx.renderTopic(t);
console.log('has navigate attr:', h.includes("navigate('topic:"));
console.log('has jump attr:', h.includes("jumpTopicBlock('topic-"));
const i = h.indexOf('navigate');
console.log('around navigate:', JSON.stringify(h.slice(Math.max(0, i - 40), i + 70)));
console.log('term-hl count:', (h.match(/term-hl/g) || []).length);
