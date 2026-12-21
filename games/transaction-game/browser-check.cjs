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
  await page.goto('http://127.0.0.1:8204/index.html', { waitUntil: 'networkidle' });

  /* 第一关 ACID */
  console.log('\n== 关卡一 ACID/隔离级别 ==');
  check('默认显示第一关', !(await page.locator('#acid-view').isHidden()));
  check('题面渲染', (await page.textContent('#acid-scene')).includes('转账'));
  // 答错(第1题正确=0，选1)
  await page.click('#acid-choices button[data-acid="1"]');
  await page.click('#acid-submit');
  let fb = await page.textContent('#acid-feedback');
  check('答错标红', await page.locator('#acid-choices button[data-acid="1"]').evaluate(el => el.classList.contains('wrong')));
  check('答错不揭示答案', fb.includes('✗') && !fb.includes('正确！'));
  check('答错后提示仍可用', !(await page.locator('#acid-hint').isDisabled()));
  await page.click('#acid-hint');
  check('提示有内容', (await page.textContent('#acid-feedback')).includes('思路：'));
  // 下一题(第2题正确=1)，验证下一题能作答
  await page.click('#acid-next');
  await page.click('#acid-choices button[data-acid="1"]');
  await page.click('#acid-submit');
  check('下一题可作答且答对', (await page.textContent('#acid-feedback')).includes('正确！'));
  check('答对标绿', await page.locator('#acid-choices button[data-acid="1"]').evaluate(el => el.classList.contains('correct')));
  check('答对后提示禁用', await page.locator('#acid-hint').isDisabled());
  check('掌握度统计', (await page.textContent('#mastery')).includes('1/2'));

  /* 第二关 并发异常 */
  console.log('\n== 关卡二 并发异常 ==');
  await page.click('[data-view="anomaly"]');
  check('切到并发异常关', !(await page.locator('#anomaly-view').isHidden()));
  check('调度条渲染', (await page.textContent('#anomaly-schedule')).includes('r1(A)'));
  // 第1题正确=0(丢失更新)，先选错(1=脏读)
  await page.click('#anomaly-choices button[data-anomaly="1"]');
  await page.click('#anomaly-submit');
  check('异常答错被拒', (await page.textContent('#anomaly-feedback')).includes('✗'));
  await page.click('#anomaly-hint');
  check('异常提示有线索', (await page.textContent('#anomaly-feedback')).includes('线索：'));
  // 下一题(第2题正确=1=脏读)
  await page.click('#anomaly-next');
  await page.click('#anomaly-choices button[data-anomaly="1"]');
  await page.click('#anomaly-submit');
  check('脏读题答对', (await page.textContent('#anomaly-feedback')).includes('正确！'));
  check('检测依据渲染', (await page.locator('#anomaly-derive .step').count()) >= 2);
  // 第4题幻读(正确=3)：逐题作答到第4题
  for (let t = 0; t < 2; t++) {
    await page.click('#anomaly-next');
    // 第3题正确=2, 第4题正确=3
    const ans = t === 0 ? 2 : 3;
    await page.click('#anomaly-choices button[data-anomaly="' + ans + '"]');
    await page.click('#anomaly-submit');
  }
  check('幻读题答对', (await page.textContent('#anomaly-feedback')).includes('正确！'));

  /* 第三关 冲突可串行化 */
  console.log('\n== 关卡三 冲突可串行化 ==');
  await page.click('[data-view="serial"]');
  check('切到串行化关', !(await page.locator('#serial-view').isHidden()));
  check('调度条渲染', (await page.textContent('#serial-schedule')).includes('w1(A)'));
  // 第1题正确=0
  await page.click('#serial-choices button[data-serial="0"]');
  await page.click('#serial-submit');
  check('串行化题1答对', (await page.textContent('#serial-feedback')).includes('正确！'));
  check('优先图推导渲染', (await page.locator('#serial-derive .step').count()) >= 2);
  // 第2题正确=3(不可串行化，有环)
  await page.click('#serial-next');
  await page.click('#serial-choices button[data-serial="3"]');
  await page.click('#serial-submit');
  fb = await page.textContent('#serial-feedback');
  check('有环判不可串行化答对', fb.includes('正确！') && fb.includes('环'));
  check('环被标红', (await page.locator('#serial-derive .step.bad').count()) >= 1);
  // 第3题正确=0(拓扑序T1→T2→T3)
  await page.click('#serial-next');
  await page.click('#serial-choices button[data-serial="0"]');
  await page.click('#serial-submit');
  check('三事务拓扑序答对', (await page.textContent('#serial-feedback')).includes('正确！'));

  /* 第四关 两段锁 */
  console.log('\n== 关卡四 两段锁 ==');
  await page.click('[data-view="lock"]');
  check('切到2PL关', !(await page.locator('#lock-view').isHidden()));
  check('加锁序列渲染', (await page.textContent('#lock-schedule')).includes('XL1(A)'));
  // 第1题正确=0(遵守)
  await page.click('#lock-choices button[data-lock="0"]');
  await page.click('#lock-submit');
  check('2PL题1答对', (await page.textContent('#lock-feedback')).includes('正确！'));
  check('阶段划分渲染', (await page.locator('#lock-derive .step').count()) >= 2);
  // 第2题正确=1(违反)
  await page.click('#lock-next');
  await page.click('#lock-choices button[data-lock="1"]');
  await page.click('#lock-submit');
  fb = await page.textContent('#lock-feedback');
  check('违规题答对', fb.includes('正确！'));
  check('违规点标红', (await page.locator('#lock-derive .step.bad').count()) >= 1);
  // 第3题正确=0(遵守)
  await page.click('#lock-next');
  await page.click('#lock-choices button[data-lock="0"]');
  await page.click('#lock-submit');
  check('2PL题3答对', (await page.textContent('#lock-feedback')).includes('正确！'));

  check('无 JS 运行错误', errors.length === 0, errors.join(' | '));
  await page.screenshot({ path: 'F:/ga-workspace/transaction-game/tx-shot.png', fullPage: true });

  console.log('\n============================');
  console.log('浏览器实机结果: ' + pass + ' PASS / ' + fail + ' FAIL');
  console.log('============================');
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
