const vm = require('vm');
const fs = require('fs');
const path = require('path');

const ctx = { console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'rules.js'), 'utf8'), ctx);
const R = ctx.TX_RULES;
const D = R.data;

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? ' | ' + detail : '')); }
}
function section(t) { console.log('\n== ' + t + ' =='); }

/* 第一关 */
section('ACID 与隔离级别');
ok('概念题数量=8', D.acidCases.length === 8);
ok('答案索引有效', D.acidCases.every(c => c.answer >= 0 && c.answer < c.choices.length));
ok('每题有讲解', D.acidCases.every(c => c.why && c.why.length > 5));
ok('ACID 四特性覆盖', [0,1,2,3].every(i => D.acidCases[i].answer === i));
ok('隔离级别题覆盖四级', D.acidCases.slice(4).every(c => c.choices.length === 4));

/* 第二关：并发异常检测 */
section('并发异常识别（每题唯一异常）');
D.anomalyCases.forEach((c, i) => {
  const got = R.detectAnomalies(c.ops);
  ok('案例' + (i + 1) + ' 检测出且仅出一种异常', got.length === 1 && got[0] === c.expect,
    'got=' + JSON.stringify(got) + ' expect=' + c.expect);
});
// 反向校验：四类异常名齐全
ok('四类异常均可检出', R.ANOMALY_ORDER.every(k =>
  D.anomalyCases.some(c => c.expect === k && R.detectAnomalies(c.ops).includes(k))));

/* 第三关：冲突可串行化 */
section('冲突可串行化（每题唯一正确选项）');
function serialChoiceCorrect(cs, choice) {
  if (choice.serializable === false) return !cs.serializable;
  if (choice.seq === null) return cs.serializable && cs.edges.length === 0; // "任意顺序"
  return cs.serializable && choice.seq.join(',') === cs.order.join(',');
}
D.serialCases.forEach((c, i) => {
  const cs = R.conflictSerializable(c.ops);
  const correct = c.choices.filter(ch => serialChoiceCorrect(cs, ch));
  ok('案例' + (i + 1) + ' 唯一正确选项', correct.length === 1,
    'correctCount=' + correct.length + ' serializable=' + cs.serializable + ' order=' + (cs.order || []).join(',') + ' edges=' + cs.edges.length);
});
const cs2 = R.conflictSerializable(D.serialCases[1].ops);
ok('案例2 优先图有环(T1→T2→T1)', cs2.serializable === false && cs2.edges.length >= 2,
  'edges=' + JSON.stringify(cs2.edges.map(e => e.from + '→' + e.to)));
const cs1 = R.conflictSerializable(D.serialCases[0].ops);
ok('案例1 边仅 T1→T2', cs1.serializable === true && cs1.edges.length === 1 && cs1.edges[0].from === 'T1' && cs1.edges[0].to === 'T2');
const cs3 = R.conflictSerializable(D.serialCases[2].ops);
ok('案例3 拓扑序 T1→T2→T3', cs3.order.join(',') === 'T1,T2,T3', cs3.order.join(','));

/* 第四关：2PL */
section('两段锁协议检查');
D.lockCases.forEach((c, i) => {
  const r = R.check2PL(c.ops);
  ok('案例' + (i + 1) + ' 判定正确', r.valid === c.expect, 'valid=' + r.valid + ' expect=' + c.expect + ' violations=' + r.violations.length);
});
const bad = R.check2PL(D.lockCases[1].ops);
ok('违规案例定位到 XL1(B)', bad.violations.length === 1 && R.fmtOps([bad.violations[0].op]) === 'XL1(B)',
  R.fmtOps(bad.violations.map(v => v.op)));
const good = R.check2PL(D.lockCases[0].ops);
ok('合规案例 firstUnlock 定位正确', good.firstUnlock === 4 && good.growing.length === 4 && good.shrinking.length === 2);

console.log('\n============================');
console.log('结果: ' + pass + ' PASS / ' + fail + ' FAIL');
console.log('============================');
process.exit(fail ? 1 : 0);
