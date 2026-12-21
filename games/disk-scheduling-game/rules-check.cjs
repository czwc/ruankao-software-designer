/* 磁盘调度引擎自检：验证算法结果 + 每题唯一正确答案 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const sandbox = { console };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'rules.js'), 'utf8'), sandbox);
const R = sandbox.DISK_RULES;
const D = R.data;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
function isPermutation(order, reqs) {
  const a = order.slice().sort((x, y) => x - y);
  const b = reqs.slice().sort((x, y) => x - y);
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

console.log('=== 1. 经典样例总移动距离（教材公认值）===');
const classic = {
  FCFS: 640, SSTF: 236, SCAN: 331, CSCAN: 382, LOOK: 299, CLOOK: 322
};
for (const algo of Object.keys(classic)) {
  const r = R.run(algo, R.REQA, R.HEAD, 1);
  ok(algo + ' 总移动距离 = ' + classic[algo], r.moves === classic[algo], r.moves);
}

console.log('=== 2. 服务顺序是请求的完整排列（无重复无遗漏）===');
for (const algo of Object.keys(classic)) {
  for (const dir of [1, -1]) {
    const r = R.run(algo, R.REQA, R.HEAD, dir);
    ok(algo + ' dir=' + dir + ' 顺序完整', isPermutation(r.order, R.REQA), r.order.join(','));
  }
}

console.log('=== 3. 各算法典型顺序 ===');
ok('FCFS 首请求为 98', R.run('FCFS', R.REQA, R.HEAD).order[0] === 98);
ok('SSTF 顺序 65,67,37,...', R.run('SSTF', R.REQA, R.HEAD).order.slice(0, 3).join(',') === '65,67,37');
ok('SCAN(dir=1) 第7个为 37', R.run('SCAN', R.REQA, R.HEAD, 1).order[6] === 37);
ok('CSCAN(dir=1) 第7个为 14', R.run('CSCAN', R.REQA, R.HEAD, 1).order[6] === 14);
ok('LOOK(dir=1) 不含物理端点 199', R.run('LOOK', R.REQA, R.HEAD, 1).order.indexOf(199) < 0);
ok('CSCAN(dir=-1) 可完成', R.run('CSCAN', R.REQA, R.HEAD, -1).moves > 0);

console.log('=== 4. 关卡一 算法辨析：答案合法且唯一 ===');
D.conceptCases.forEach((c, i) => {
  ok('辨析题' + (i + 1) + ' 选项4个且答案索引合法',
    c.choices.length === 4 && Number.isInteger(c.answer) && c.answer >= 0 && c.answer < 4);
  ok('辨析题' + (i + 1) + ' 有讲解', typeof c.why === 'string' && c.why.length > 10);
});

console.log('=== 5. 关卡二 下一磁道：引擎答案在选项中恰好一个 ===');
D.orderCases.forEach((c, i) => {
  const ans = R.orderAnswer(c);
  const hits = c.choices.filter(x => x === ans).length;
  ok('顺序题' + (i + 1) + ' [' + c.algo + '] 答案 ' + ans + ' 唯一',
    hits === 1, '选项=' + c.choices.join(',') + ' 命中=' + hits);
});

console.log('=== 6. 关卡三 移动距离：引擎答案在选项中恰好一个 ===');
D.distanceCases.forEach((c, i) => {
  const ans = R.distanceAnswer(c);
  const hits = c.choices.filter(x => x === ans).length;
  ok('距离题' + (i + 1) + ' [' + c.algo + (c.avg ? ' 平均' : '') + '] 答案 ' + ans + ' 唯一',
    hits === 1, '选项=' + c.choices.join(',') + ' 命中=' + hits);
});

console.log('=== 7. 关卡四 特性对比：答案合法且唯一 ===');
D.featureCases.forEach((c, i) => {
  ok('特性题' + (i + 1) + ' 选项4个且答案索引合法',
    c.choices.length === 4 && Number.isInteger(c.answer) && c.answer >= 0 && c.answer < 4);
  ok('特性题' + (i + 1) + ' 有讲解', typeof c.why === 'string' && c.why.length > 10);
});

console.log('\n通过 ' + pass + ' / ' + (pass + fail));
if (fail) process.exit(1);
