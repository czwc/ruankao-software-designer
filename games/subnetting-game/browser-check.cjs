// 浏览器实机点击验证
const { chromium } = require('F:/ga-workspace/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console:' + m.text()); });
  await page.goto('http://127.0.0.1:8202/index.html', { waitUntil: 'networkidle' });
  const ok = [], bad = [];
  const check = (n, c, e) => { if (c) { ok.push(n); console.log('PASS', n); } else { bad.push(n); console.log('FAIL', n, e || ''); } };

  // 关卡一：/26 掩码，正确答案 255.255.255.192 (index0)，故意选 index1
  check('掩码关可见', await page.isVisible('#mk-view'));
  check('题干渲染', (await page.textContent('#mk-prompt')).includes('/26'));
  await page.click('#mk-choices button[data-i="1"]');
  await page.click('#mk-submit');
  const mkBad = await page.textContent('#mk-feedback');
  check('掩码答错给推导', mkBad.includes('正确答案是') && mkBad.includes('前 26 位'), mkBad.slice(0, 70));
  check('掩码答错标红', (await page.getAttribute('#mk-choices button[data-i="1"]', 'class')).includes('wrong'));
  // 下一题 /27 主机数，答案 30 (index0)，选对
  await page.click('#mk-next');
  await page.click('#mk-choices button[data-i="0"]');
  await page.click('#mk-submit');
  const mkGood = await page.textContent('#mk-feedback');
  check('下一题可提交（按钮恢复）', mkGood.includes('正确'));
  check('掩码答对给推导链', mkGood.includes('主机位') && mkGood.includes('2^5'));

  // 关卡二：切到划分关
  await page.click('[data-view="sn"]');
  check('划分关可见且掩码关隐藏', await page.isVisible('#sn-view') && !(await page.isVisible('#mk-view')));
  // 第1题 /24 分4子网 答案 /26 (index0)，选错 index1 /25
  await page.click('#sn-choices button[data-i="1"]');
  await page.click('#sn-submit');
  const snBad = await page.textContent('#sn-feedback');
  check('划分答错给借位推导', snBad.includes('借') && snBad.includes('2^'), snBad.slice(0, 70));
  // 第2题 /8 分8子网 答案 /11 (index0)，选对
  await page.click('#sn-next');
  await page.click('#sn-choices button[data-i="0"]');
  await page.click('#sn-submit');
  check('划分答对', (await page.textContent('#sn-feedback')).includes('正确'));

  // 关卡三：地址定位
  await page.click('[data-view="lc"]');
  check('定位关可见', await page.isVisible('#lc-view') && !(await page.isVisible('#sn-view')));
  // 第1题 网络地址 192.168.1.100/26 = .64 (index0)，选错 index1
  await page.click('#lc-choices button[data-i="1"]');
  await page.click('#lc-submit');
  const lcBad = await page.textContent('#lc-feedback');
  check('定位答错给与运算推导', lcBad.includes('与') && lcBad.includes('网络地址'), lcBad.slice(0, 70));
  // 走到同网段题 lc4（index 3）：每题先作答提交再翻页
  for (let t = 0; t < 2; t++) {
    await page.click('#lc-next');
    await page.click('#lc-choices button[data-i="0"]');
    await page.click('#lc-submit');
  }
  await page.click('#lc-next'); // 到第4题
  check('到达第4题', (await page.textContent('#lc-progress')).includes('4 / 5'));
  check('同网段题干', (await page.textContent('#lc-prompt')).includes('192.168.1.50'));
  await page.click('#lc-choices button[data-i="0"]'); // 答案为“否”
  await page.click('#lc-submit');
  const lcSame = await page.textContent('#lc-feedback');
  check('同网段答对并给出网络地址对比', lcSame.includes('正确') && lcSame.includes('192.168.1.0') && lcSame.includes('192.168.1.64'), lcSame.slice(0, 120));

  await page.screenshot({ path: 'F:/ga-workspace/subnetting-game/sn-shot.png', fullPage: false });
  check('无 JS 运行时错误', errors.length === 0);
  if (errors.length) console.log('  错误:', errors.join(' | '));
  console.log(`\n浏览器结果：${ok.length} 通过 / ${bad.length} 失败`);
  await browser.close();
  if (bad.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(2); });
