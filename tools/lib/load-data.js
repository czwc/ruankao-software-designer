/* 校验脚本共享的数据加载器：自动发现 data-deepen-*.js，避免脚本里写死模块列表 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '../..');
const DATA_DIR = path.join(ROOT, 'assets/js');

function dataFiles() {
  const core = [
    'data-plan.js', 'data-courses.js', 'data-lessons.js',
    'data-morning.js', 'data-afternoon.js', 'data-exam-bank.js',
    'data-book-bank.js', 'data-topics.js'
  ];
  // 动态发现新增模块的主题与深化层文件（core 之后按文件名排序加载；含 a 系列下午模块）
  const modules = fs.readdirSync(DATA_DIR)
    .filter(f => /^data-(topics|deepen)-[a-z]+\d*\.js$/.test(f))
    .sort();
  return [...core, ...modules, 'data-study-state.js'];
}

// 顶层 const 不会挂到 vm 全局，读取源码后追加显式导出
function withExport(src) {
  const names = new Set();
  const re = /^const\s+([A-Za-z_$][\w$]*)\s*=/gm;
  let m;
  while ((m = re.exec(src))) names.add(m[1]);
  const lines = [...names].map(n => `globalThis.${n} = ${n};`);
  return src + '\n' + lines.join('\n');
}

function loadContext(options = {}) {
  const withApp = !!options.withApp;
  const sandbox = { console };
  if (withApp) {
    sandbox.document = { getElementById() { return null; }, querySelectorAll() { return []; } };
    sandbox.window = { scrollTo() {} };
  }
  vm.createContext(sandbox);

  for (const f of dataFiles()) {
    const file = path.join(DATA_DIR, f);
    vm.runInContext(withExport(fs.readFileSync(file, 'utf8')), sandbox, { filename: f });
  }

  // 汇总主题注册表（data-topics-m*.js 自注册）到 TOPICS
  vm.runInContext(
    'if (globalThis.__TOPICS_REGISTRY) { TOPICS.push(...globalThis.__TOPICS_REGISTRY); globalThis.__TOPICS_REGISTRY.length = 0; }',
    sandbox
  );

  // 汇总深化层：每个文件自注册到 __DEEPEN_REGISTRY，加载器只做兼容兜底
  vm.runInContext(
    'globalThis.__ALL_DEEPEN = Object.assign({}, globalThis.__DEEPEN_REGISTRY || {});',
    sandbox
  );

  if (withApp) {
    // 原校验脚本依赖的辅助函数（浏览器里由 app.js 提供）
    vm.runInContext(
      'function allChapters(){ return (typeof MORNING_CHAPTERS!=="undefined"?MORNING_CHAPTERS:[]).concat(typeof AFTERNOON_CHAPTERS!=="undefined"?AFTERNOON_CHAPTERS:[]); }',
      sandbox
    );
    // 关键词高亮工具（app-topics.js 渲染依赖）
    const hl = fs.readFileSync(path.join(DATA_DIR, 'util-highlight.js'), 'utf8');
    vm.runInContext(hl, sandbox, { filename: 'util-highlight.js' });
    const app = fs.readFileSync(path.join(DATA_DIR, 'app-topics.js'), 'utf8');
    vm.runInContext(withExport(app) + '\nglobalThis.__api = { TOPIC_DEEPEN, renderTopic, renderTopics, topicGroupsHtml };', sandbox, { filename: 'app-topics.js' });
  }

  return sandbox;
}

module.exports = { ROOT, DATA_DIR, dataFiles, loadContext, withExport };
