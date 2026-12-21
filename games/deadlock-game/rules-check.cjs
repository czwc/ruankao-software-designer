const vm = require('vm');
const fs = require('fs');
const path = require('path');

const ctx = { console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'rules.js'), 'utf8'), ctx);
const R = ctx.DEADLOCK_RULES;
const D = R.data;

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? ' | ' + detail : '')); }
}
function section(t) { console.log('\n== ' + t + ' =='); }

/* 1. 向量工具与 Need */
section('向量工具 / Need 计算');
ok('vecAdd', R.vecAdd([1, 2, 3], [4, 5, 6]).join(',') === '5,7,9');
ok('vecSub', R.vecSub([7, 5, 3], [2, 1, 1]).join(',') === '5,4,2');
ok('vecLe 真', R.vecLe([1, 2, 2], [3, 3, 2]) === true);
ok('vecLe 假', R.vecLe([7, 4, 3], [3, 3, 2]) === false);
const need = R.needOf(D.safetyCases[0].max, D.safetyCases[0].alloc);
ok('Need 表', JSON.stringify(need) === JSON.stringify([[7,4,3],[1,2,2],[6,0,0],[0,1,1],[4,3,1]]), JSON.stringify(need));

/* 2. 安全序列题目唯一解 */
section('安全序列判定（每题唯一正确）');
D.safetyCases.forEach((c, ci) => {
  const chk = R.safetyCheck(c.avail, c.max, c.alloc, c.names);
  let correctCount = 0, correctIdx = -1;
  c.choices.forEach((ch, i) => {
    const isCorrect = ch.seq === null ? !chk.safe : R.verifySequence(c.avail, c.max, c.alloc, c.names, ch.seq);
    if (isCorrect) { correctCount++; correctIdx = i; }
  });
  ok('案例' + (ci + 1) + ' 唯一正确答案', correctCount === 1, 'correctCount=' + correctCount + ' engineSeq=' + chk.seq.join(','));
  ok('案例' + (ci + 1) + ' 引擎序列与选项一致', chk.safe ? c.choices[correctIdx].seq.join(',') === chk.seq.join(',') : c.choices[correctIdx].seq === null);
});
ok('案例1 系统安全', R.safetyCheck([3,3,2], D.safetyCases[0].max, D.safetyCases[0].alloc, D.safetyCases[0].names).safe === true);
ok('案例3 系统不安全', R.safetyCheck([1,0,0], D.safetyCases[2].max, D.safetyCases[2].alloc, D.safetyCases[2].names).safe === false);

/* 3. 安全序列推导链完整 */
section('安全序列推导链');
const tr = R.safetyCheck([3,3,2], D.safetyCases[0].max, D.safetyCases[0].alloc, D.safetyCases[0].names).trace;
ok('推导步数=进程数', tr.length === 5, 'len=' + tr.length);
ok('每步 Work 单调不减', tr.every((t, i) => i === 0 || R.vecLe(t.workBefore, t.workAfter)));
ok('每步 Need ≤ Work', tr.every(t => R.vecLe(t.need, t.workBefore)));
ok('末步 Work = 总资源', tr[tr.length - 1].workAfter.join(',') === '10,5,7', tr[tr.length - 1].workAfter.join(','));

/* 4. 请求处理 */
section('银行家算法请求处理');
D.requestCases.forEach((c, i) => {
  const res = R.requestCheck(c.avail, c.max, c.alloc, c.names, c.pid, c.req);
  ok('请求' + (i + 1) + ' 结果符合预期', res.granted === c.expect, 'granted=' + res.granted + ' stage=' + res.stage + ' reason=' + res.reason);
});
const r1 = R.requestCheck([3,3,2], COMMONMAX(), COMMONALLOC(), D.requestCases[0].names, 'P1', [1,0,2]);
function COMMONMAX() { return D.safetyCases[0].max; }
function COMMONALLOC() { return D.safetyCases[0].alloc; }
ok('请求1 三步检查全过', r1.checks.every(c => c.pass) && r1.checks.length === 3);
ok('请求1 试分配后 Avail=(2,3,0)', r1.after.avail.join(',') === '2,3,0', r1.after.avail.join(','));
const r2 = R.requestCheck([3,3,2], D.safetyCases[0].max, D.safetyCases[0].alloc, D.safetyCases[0].names, 'P4', [3,3,0]);
ok('请求2 卡在安全性检查', r2.stage === 'unsafe', 'stage=' + r2.stage);
const r3 = R.requestCheck([3,3,2], D.safetyCases[0].max, D.safetyCases[0].alloc, D.safetyCases[0].names, 'P1', [3,0,3]);
ok('请求3 卡在 Need 检查', r3.stage === 'need', 'stage=' + r3.stage);

/* 5. 资源分配图化简 */
section('资源分配图化简（每题唯一正确）');
D.graphCases.forEach((c, ci) => {
  const red = R.graphReduce(c.avail, c.max, c.alloc, c.names);
  let correctCount = 0;
  c.choices.forEach(ch => {
    const isCorrect = ch.seq === null ? red.deadlock : (!red.deadlock && R.verifySequence(c.avail, c.max, c.alloc, c.names, ch.seq));
    if (isCorrect) correctCount++;
  });
  ok('图案例' + (ci + 1) + ' 唯一正确答案', correctCount === 1, 'correctCount=' + correctCount + ' order=' + red.order.join(','));
});
const gd = R.graphReduce([1,0,0], D.safetyCases[0].max, D.safetyCases[0].alloc, D.safetyCases[0].names);
ok('不可化简时死锁成立', gd.deadlock === true && gd.stuckLeft.length === 5);

/* 6. 概念题 */
section('概念辨析题');
ok('概念题数量=8', D.conditions.length === 8);
ok('每题答案索引有效', D.conditions.every(c => c.answer >= 0 && c.answer < c.choices.length));
ok('每题选项数=4', D.conditions.every(c => c.choices.length === 4));
ok('每题有讲解', D.conditions.every(c => c.why && c.why.length > 5));

console.log('\n============================');
console.log('结果: ' + pass + ' PASS / ' + fail + ' FAIL');
console.log('============================');
process.exit(fail ? 1 : 0);
