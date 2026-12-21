// 规则引擎自检：范式判定 / 闭包 / 候选码
const fs = require('fs'), vm = require('vm');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/rules.js', 'utf8'), ctx);
const R = ctx.NORM_RULES;
let pass = 0, fail = 0;
const ok = (n, c, extra) => { if (c) { pass++; console.log('PASS', n); } else { fail++; console.log('FAIL', n, extra || ''); } };
const kstr = a => a.slice().sort().join('');

// 每个范式案例的预期最高范式
const nfExpected = { nf1: '1NF', nf2: '2NF', nf3: '3NF', nf4: 'BCNF', nf5: '1NF' };
for (const c of R.nfCases) {
  const j = R.judgeNF(c.U, c.F);
  ok('范式 ' + c.id + ' 判定=' + nfExpected[c.id], j.level === nfExpected[c.id], '得到 ' + j.level + ' 码=' + j.keys.map(kstr).join(','));
}

// 候选码关键断言
const nfKeys = {
  nf3: ['学生课程', '学生教师'],
  nf4: ['学号课程号']
};
for (const [id, exp] of Object.entries(nfKeys)) {
  const c = R.nfCases.find(x => x.id === id);
  const j = R.judgeNF(c.U, c.F);
  ok('范式 ' + id + ' 候选码', j.keys.map(kstr).sort().join('|') === exp.slice().sort().join('|'), j.keys.map(kstr).join(','));
}

// 闭包案例
for (const c of R.closureCases) {
  const got = [...R.closure(c.X, c.F)].slice().sort().join('');
  const exp = c.answer.slice().sort().join('');
  ok('闭包 ' + c.id, got === exp, got + ' 期望 ' + exp);
}

// 候选码案例（用引擎算，并与题面 answer 对齐）
for (const c of R.keyCases) {
  const keys = R.candidateKeys(c.U, c.F).map(kstr).sort();
  ok('候选码 ' + c.id + ' 含答案 ' + kstr(c.answer), keys.includes(kstr(c.answer)), '全部码=' + keys.join(','));
}

// 附加：经典传递依赖案例的候选码
ok('传递链候选码唯一 A', kstr(R.candidateKeys(['A', 'B', 'C', 'D'], [{ l: ['A'], r: ['B'] }, { l: ['B'], r: ['C'] }, { l: ['C'], r: ['D'] }])[0]) === 'A');

console.log('\n结果：' + pass + ' 通过 / ' + fail + ' 失败');
if (fail) process.exit(1);
