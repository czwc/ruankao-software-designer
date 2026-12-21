// 浏览器实机点击验证：真实打开页面操作三关
const { chromium } = require('F:/ga-workspace/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console:' + m.text()); });
  await page.goto('http://127.0.0.1:8201/index.html', { waitUntil: 'networkidle' });
  const ok = [], bad = [];
  const check = (n, c) => { if (c) { ok.push(n); console.log('PASS', n); } else { bad.push(n); console.log('FAIL', n); } };

  // ---------- 范式关 ----------
  check('范式关默认可见', await page.isVisible('#nf-view'));
  check('题干已渲染', (await page.textContent('#nf-attrs')).includes('学号'));
  // 第一题答案是 1NF，故意选 2NF 看针对性原因
  await page.click('#nf-choices button[data-nf="2NF"]');
  await page.click('#nf-submit');
  const nfBad = await page.textContent('#nf-feedback');
  check('范式答错给针对性原因', nfBad.includes('部分依赖') && nfBad.includes('1NF'), nfBad.slice(0, 80));
  check('范式答错标红', (await page.getAttribute('#nf-choices button[data-nf="2NF"]', 'class')).includes('wrong'));
  check('范式答对项标绿', (await page.getAttribute('#nf-choices button[data-nf="1NF"]', 'class')).includes('correct'));
  // 下一题，答对（第二题答案 2NF）
  await page.click('#nf-next');
  await page.click('#nf-choices button[data-nf="2NF"]');
  await page.click('#nf-submit');
  const nfGood = await page.textContent('#nf-feedback');
  check('范式答对给逐级分析', nfGood.includes('正确') && nfGood.includes('候选码'), nfGood.slice(0, 60));

  // ---------- 闭包关 ----------
  await page.click('[data-view="cl"]');
  check('闭包关可见且范式关隐藏', await page.isVisible('#cl-view') && !(await page.isVisible('#nf-view')));
  // 第一题 (A)+ = {A,B,C,E}，故意漏选 E
  for (const a of ['A', 'B', 'C']) await page.click(`#cl-attrs button[data-cl="${a}"]`);
  await page.click('#cl-submit');
  const clBad = await page.textContent('#cl-feedback');
  check('闭包答错指出漏选', clBad.includes('漏') && clBad.includes('E'), clBad.slice(0, 80));
  // 下一题 (AD)+ = 全部，全选答对
  await page.click('#cl-next');
  for (const a of ['A', 'B', 'C', 'D', 'E']) await page.click(`#cl-attrs button[data-cl="${a}"]`);
  await page.click('#cl-submit');
  const clGood = await page.textContent('#cl-feedback');
  check('闭包答对给推导链', clGood.includes('正确') && clGood.includes('推导'), clGood.slice(0, 60));

  // ---------- 候选码关 ----------
  await page.click('[data-view="ky"]');
  check('候选码关可见', await page.isVisible('#ky-view') && !(await page.isVisible('#cl-view')));
  // 第一题候选码 (A)，选项0正确；故意选选项1 (B)
  await page.click('#ky-choices button[data-ky="1"]');
  await page.click('#ky-submit');
  const kyBad = await page.textContent('#ky-feedback');
  check('候选码答错给原因', kyBad.includes('正确答案是') && kyBad.includes('全部候选码') && kyBad.includes('⁺'), kyBad.slice(0, 80));
  // 下一题答案 AC，选项0正确
  await page.click('#ky-next');
  await page.click('#ky-choices button[data-ky="0"]');
  await page.click('#ky-submit');
  const kyGood = await page.textContent('#ky-feedback');
  check('候选码答对给闭包证明', kyGood.includes('正确') && kyGood.includes('全部属性'), kyGood.slice(0, 60));

  await page.screenshot({ path: 'F:/ga-workspace/database-normalization-game/nf-shot.png', fullPage: false });
  check('无 JS 运行时错误', errors.length === 0);
  if (errors.length) console.log('  错误:', errors.join(' | '));

  console.log(`\n浏览器结果：${ok.length} 通过 / ${bad.length} 失败`);
  await browser.close();
  if (bad.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(2); });
