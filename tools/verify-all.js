/* 一键全量校验：语法 → 深化层渲染 → 答案一致性 → 真题可核验 → T025 穷举 → 覆盖清单 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { ROOT, DATA_DIR, loadContext } = require('./lib/load-data');

let failed = 0;
const step = (name, fn) => {
  const r = fn();
  if (r && r.status !== 0) {
    console.log('  ✗ ' + name + ' 失败');
    failed++;
  } else {
    console.log('  ✓ ' + name);
  }
};

console.log('[1/6] JS 语法');
const jsFiles = fs.readdirSync(path.join(ROOT, 'assets/js')).filter(f => f.endsWith('.js'))
  .map(f => path.join('assets/js', f)).concat(['tools/sync-state.js']);
for (const f of jsFiles) {
  const r = spawnSync(process.execPath, ['--check', path.join(ROOT, f)], { encoding: 'utf8' });
  if (r.status !== 0) { console.log('  ✗ ' + f + '\n' + r.stderr); failed++; }
}

console.log('[2/6] 数据加载');
try { loadContext({ withApp: true }); } catch (e) { console.log('  ✗ ' + e.message); failed++; }

console.log('[3/6] 深化层渲染');
for (const s of ['verify-deepen', 'verify-answers', 'verify-accuracy', 'verify-t025']) {
  step('  ' + s, () => spawnSync(process.execPath, [path.join(ROOT, 'tools', s + '.js')], { cwd: ROOT, stdio: 'inherit' }));
}

console.log('[4/6] 覆盖清单（默认进度模式；--strict 要求 100%）');
if (process.argv.includes('--strict')) {
  step('  verify-coverage --strict', () => spawnSync(process.execPath, [path.join(ROOT, 'tools/verify-coverage.js'), '--strict'], { cwd: ROOT, stdio: 'inherit' }));
} else {
  step('  verify-coverage', () => spawnSync(process.execPath, [path.join(ROOT, 'tools/verify-coverage.js')], { cwd: ROOT, stdio: 'inherit' }));
}

console.log(failed ? `\n校验失败：${failed} 项` : '\n全部校验通过');
process.exitCode = failed ? 1 : 0;
