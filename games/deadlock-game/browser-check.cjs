const { chromium } = require('F:/ga-workspace/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 950 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  let pass = 0, fail = 0;
  const check = (name, cond, detail) => {
    if (cond) { pass++; console.log('  PASS ' + name); }
    else { fail++; console.log('  FAIL ' + name + (detail ? ' | ' + detail : '')); }
  };

  await page.goto('http://127.0.0.1:8203/index.html', { waitUntil: 'networkidle' });

  /* 第一关：概念辨析 */
  console.log('\n== 关卡一 必要条件辨析 ==');
  check('默认显示第一关', !(await page.locator('#cond-view').isHidden()));
  check('题面渲染', (await page.textContent('#cond-scene')).includes('打印机'));
  // 故意答错
  await page.click('#cond-choices button[data-cond="1"]');
  await page.click('#cond-submit');
  let fb = await page.textContent('#cond-feedback');
  check('答错标红', await page.locator('#cond-choices button[data-cond="1"]').evaluate(el => el.classList.contains('wrong')));
  check('答错不揭示答案', !fb.includes('正确！') && fb.includes('再看'));
  check('答错后下一题可见', !(await page.locator('#cond-next').isHidden()));
  check('答错后提交禁用', await page.locator('#cond-submit').isDisabled());
  // 提示
  await page.click('#cond-hint');
  check('提示给出思路', (await page.textContent('#cond-feedback')).includes('思路：'));
  // 下一题（第2题正确答案是索引1：请求和保持），答对
  await page.click('#cond-next');
  await page.click('#cond-choices button[data-cond="1"]');
  await page.click('#cond-submit');
  fb = await page.textContent('#cond-feedback');
  check('答对反馈正确', fb.includes('正确！'));
  check('答对标绿', await page.locator('#cond-choices button[data-cond="1"]').evaluate(el => el.classList.contains('correct')));
  check('掌握度统计更新', (await page.textContent('#mastery')).includes('1/2'));

  /* 第二关：安全序列 */
  console.log('\n== 关卡二 安全序列 ==');
  await page.click('[data-view="safe"]');
  check('切到安全序列关', !(await page.locator('#safe-view').isHidden()));
  check('矩阵渲染', (await page.locator('#safe-matrix table').count()) === 1);
  check('Need 行数据正确', (await page.textContent('#safe-matrix')).includes('7'));
  // 选错误序列 P0 开头
  await page.click('#safe-choices button[data-safe="1"]');
  await page.click('#safe-submit');
  fb = await page.textContent('#safe-feedback');
  check('错误序列被拒', fb.includes('✗') && fb.includes('Work'));
  check('错误序列标红', await page.locator('#safe-choices button[data-safe="1"]').evaluate(el => el.classList.contains('wrong')));
  // 提示
  await page.click('#safe-hint');
  check('提示给出起步进程', (await page.textContent('#safe-feedback')).includes('起步进程'));
  // 下一题(案例2)，选正确序列 index0
  await page.click('#safe-next');
  await page.click('#safe-choices button[data-safe="0"]');
  await page.click('#safe-submit');
  fb = await page.textContent('#safe-feedback');
  check('安全序列答对', fb.includes('正确！'));
  check('推导链渲染', (await page.locator('#safe-derive .step').count()) === 5);
  // 下一题(案例3)，选"不安全" index3
  await page.click('#safe-next');
  await page.click('#safe-choices button[data-safe="3"]');
  await page.click('#safe-submit');
  check('不安全判断答对', (await page.textContent('#safe-feedback')).includes('正确！'));

  /* 第三关：银行家请求 */
  console.log('\n== 关卡三 银行家请求 ==');
  await page.click('[data-view="req"]');
  check('切到请求关', !(await page.locator('#req-view').isHidden()));
  check('请求题面渲染', (await page.textContent('#req-note')).includes('请求') && (await page.textContent('#req-matrix')).includes('Request'));
  // 题1 P1(1,0,2) 可分配 -> index0
  await page.click('#req-choices button[data-req="0"]');
  await page.click('#req-submit');
  check('请求1答对', (await page.textContent('#req-feedback')).includes('正确！'));
  check('三步检查渲染', (await page.locator('#req-derive .step').count()) >= 3);
  // 题2 P4(3,3,0) 不安全 -> index3
  await page.click('#req-next');
  await page.click('#req-choices button[data-req="3"]');
  await page.click('#req-submit');
  fb = await page.textContent('#req-feedback');
  check('请求2答对(不安全)', fb.includes('正确！') && fb.includes('不安全'));
  // 题3 P1(3,0,3) 超Need -> index1；先答错验证
  await page.click('#req-next');
  await page.click('#req-choices button[data-req="2"]');
  await page.click('#req-submit');
  check('请求3答错被拒', (await page.textContent('#req-feedback')).includes('✗'));
  check('请求3错误项标红', await page.locator('#req-choices button[data-req="2"]').evaluate(el => el.classList.contains('wrong')));

  /* 第四关：资源图化简 */
  console.log('\n== 关卡四 资源图化简 ==');
  await page.click('[data-view="graph"]');
  check('切到资源图关', !(await page.locator('#graph-view').isHidden()));
  check('图画布渲染', (await page.locator('#graph-canvas .graph-node').count()) === 8);
  // 题1 可化简 index0
  await page.click('#graph-choices button[data-graph="0"]');
  await page.click('#graph-submit');
  fb = await page.textContent('#graph-feedback');
  check('化简题1答对', fb.includes('正确！'));
  check('化简推导渲染', (await page.locator('#graph-derive .step').count()) === 5);
  // 题2 死锁 index2
  await page.click('#graph-next');
  await page.click('#graph-choices button[data-graph="2"]');
  await page.click('#graph-submit');
  check('化简题2判死锁答对', (await page.textContent('#graph-feedback')).includes('正确！'));

  /* 全局 */
  check('无 JS 运行错误', errors.length === 0, errors.join(' | '));
  await page.screenshot({ path: 'F:/ga-workspace/deadlock-game/dl-shot.png', fullPage: true });

  console.log('\n============================');
  console.log('浏览器实机结果: ' + pass + ' PASS / ' + fail + ' FAIL');
  console.log('============================');
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
