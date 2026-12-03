/* 把仓库内 study-state.json 生成为页面可读的 JS 桥接文件。
 * 用法：node tools/sync-state.js
 * 原因：file:// 下浏览器无法 fetch 本地 JSON，故生成 const STUDY_STATE = {...}。
 * study-state.json 是唯一权威源；本脚本产出的 assets/js/data-study-state.js 为派生产物，一并提交。
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'study-state.json');
const out = path.join(root, 'assets/js/data-study-state.js');

const raw = fs.readFileSync(src, 'utf8');
const state = JSON.parse(raw); // 解析失败即报错，避免生成坏文件

const banner = `/* ===== 学习状态桥接（由 tools/sync-state.js 从 study-state.json 生成，勿手改） ===== */\n`;
const body = `const STUDY_STATE = ${JSON.stringify(state, null, 2)};\n`;

fs.writeFileSync(out, banner + body, 'utf8');
console.log(`已生成 ${path.relative(root, out)}`);
console.log(`  topicQA=${state.topicQA ? state.topicQA.length : 0} | weakTags=${Object.keys(state.weakPoints || {}).length} | learningLog=${state.learningLog ? state.learningLog.length : 0}`);
