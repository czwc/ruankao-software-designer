// 规则引擎自检
const fs = require('fs'), vm = require('vm');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/rules.js', 'utf8'), ctx);
const R = ctx.NET_RULES;
let pass = 0, fail = 0;
const ok = (n, c, e) => { if (c) { pass++; console.log('PASS', n); } else { fail++; console.log('FAIL', n, e || ''); } };

// 基础运算
ok('ipToNum/numToIp 往返', R.numToIp(R.ipToNum('192.168.1.100')) === '192.168.1.100');
ok('/24 掩码', R.maskStr(24) === '255.255.255.0', R.maskStr(24));
ok('/26 掩码', R.maskStr(26) === '255.255.255.192', R.maskStr(26));
ok('/23 掩码', R.maskStr(23) === '255.255.254.0', R.maskStr(23));
ok('掩码反推前缀 /27', R.prefixFromMask(R.maskFromPrefix(27)) === 27);
ok('/26 可用主机 62', R.usableHosts(26) === 62);
ok('/30 可用主机 2', R.usableHosts(30) === 2);
ok('网络地址 192.168.1.100/26', R.networkAddr('192.168.1.100', 26) === '192.168.1.64', R.networkAddr('192.168.1.100', 26));
ok('广播地址 192.168.1.100/26', R.broadcastAddr('192.168.1.100', 26) === '192.168.1.127', R.broadcastAddr('192.168.1.100', 26));
ok('首主机', R.firstHost('192.168.1.100', 26) === '192.168.1.65');
ok('末主机', R.lastHost('192.168.1.100', 26) === '192.168.1.126');
ok('同网段 10/60 /26', R.sameSubnet('192.168.1.10', '192.168.1.60', 26) === true);
ok('不同网段 50/100 /26', R.sameSubnet('192.168.1.50', '192.168.1.100', 26) === false);
ok('借位 4子网=2', R.borrowBitsForSubnets(4) === 2);
ok('借位 5子网=3', R.borrowBitsForSubnets(5) === 3);
ok('主机位 50台=6', R.hostBitsForHosts(50) === 6);
ok('第2个子网 /26', R.subnetAddr('192.168.1.0', 24, 26, 2) === '192.168.1.128', R.subnetAddr('192.168.1.0', 24, 26, 2));

// 每题：引擎答案必须落在 correct 指定的选项上，且讲解非空
function checkCases(list, label) {
  for (const c of list) {
    const ans = R.answerFor(c);
    ok(label + ' ' + c.id + ' 答案=' + ans, c.options[c.correct] === ans, '选项[' + c.correct + ']=' + c.options[c.correct]);
    ok(label + ' ' + c.id + ' 讲解非空', R.explainFor(c).length > 10);
  }
}
checkCases(R.maskCases, '掩码');
checkCases(R.subnetCases, '划分');
checkCases(R.locateCases, '定位');

console.log('\n结果：' + pass + ' 通过 / ' + fail + ' 失败');
if (fail) process.exit(1);
