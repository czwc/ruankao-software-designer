/* 校验：section → topic 覆盖清单。按"模块|节号"归一，忽略标题里的（必考）等修饰。 */
const { loadContext } = require('./lib/load-data');

const ctx = loadContext();
const { TOPICS, MORNING_CHAPTERS, AFTERNOON_CHAPTERS } = ctx;

function secKey(moduleId, title) {
  const m = String(title).match(/^([0-9A-Za-z]+\.[0-9]+)/);
  return moduleId + '|' + (m ? m[1] : String(title).trim());
}

const chapterSections = [];
for (const ch of [...MORNING_CHAPTERS, ...AFTERNOON_CHAPTERS]) {
  for (const s of ch.sections) {
    chapterSections.push({ moduleId: ch.id, title: s.title, key: secKey(ch.id, s.title) });
  }
}

const topicBySection = {};
TOPICS.forEach(t => {
  const k = secKey(t.moduleId, t.section);
  (topicBySection[k] = topicBySection[k] || []).push(t.id);
});

const uncovered = chapterSections.filter(s => !topicBySection[s.key]);
const covered = chapterSections.length - uncovered.length;
console.log('章节节数:', chapterSections.length, '| 已覆盖节:', covered, '| 未覆盖节:', uncovered.length);
console.log('知识点数:', TOPICS.length);

// 未覆盖按模块汇总
const byModule = {};
uncovered.forEach(s => (byModule[s.moduleId] = byModule[s.moduleId] || []).push(s.title));
Object.keys(byModule).sort().forEach(m => {
  console.log(`  ${m} (${byModule[m].length}): ` + byModule[m].join(' / '));
});

// 孤立 section：TOPICS 里有但章节里不存在
const validKeys = new Set(chapterSections.map(s => s.key));
const orphan = Object.keys(topicBySection).filter(k => !validKeys.has(k));
if (orphan.length) console.log('孤立 section（需核对）:', orphan.join(', '));

// 覆盖目标：m1+m3 已完成；其余为待开发，不判失败但打印进度。
// 用 --strict 时要求 100% 覆盖，供最终收官使用。
const strict = process.argv.includes('--strict');
if (strict && uncovered.length) {
  console.log('STRICT 模式：仍有未覆盖节，校验失败');
  process.exitCode = 1;
}
