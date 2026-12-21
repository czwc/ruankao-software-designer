/* 磁盘调度游戏：浏览器实机点击验证 */
const { chromium } = require('F:/ga-workspace/node_modules/playwright');
const BASE = 'http://127.0.0.1:8205/index.html';

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 940 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });

  check('页面标题', (await page.title()).includes('磁盘调度'));
  check('四个关卡标签', (await page.locator('[data-view]').count()) === 4);
  check('初始掌握度占位', (await page.textContent('#mastery')).trim() === '—');

  const answerFns = {
    concept: i => page.evaluate(i => window.DG.R.data.conceptCases[i].answer, i),
    feature: i => page.evaluate(i => window.DG.R.data.featureCases[i].answer, i),
    order: i => page.evaluate(i => {
      const c = window.DG.R.data.orderCases[i];
      return c.choices.indexOf(window.DG.R.orderAnswer(c));
    }, i),
    distance: i => page.evaluate(i => {
      const c = window.DG.R.data.distanceCases[i];
      return c.choices.indexOf(window.DG.R.distanceAnswer(c));
    }, i)
  };

  async function testLevel(view, label) {
    await page.click('[data-view=' + view + ']');
    check(label + ' 切关可见', await page.locator('#' + view + '-view').isVisible());

    const ans0 = await answerFns[view](0);
    const wrong0 = (ans0 + 1) % 4;
    await page.click('#' + view + '-choices button[data-' + view + '="' + wrong0 + '"]');
    await page.click('#' + view + '-submit');
    const fb = await page.textContent('#' + view + '-feedback');
    check(label + ' 答错给针对性反馈', /✗|再想|不对|顺序/.test(fb), fb.slice(0, 40));
    check(label + ' 答错标红', await page.locator('#' + view + '-choices button[data-' + view + '="' + wrong0 + '"]').evaluate(el => el.classList.contains('wrong')));
    check(label + ' 答错不揭示正确项', (await page.locator('#' + view + '-choices button.correct').count()) === 0);
    check(label + ' 答错后提示可用', !(await page.locator('#' + view + '-hint').isDisabled()));
    await page.click('#' + view + '-hint');
    check(label + ' 提示能显示', (await page.textContent('#' + view + '-feedback')).length > 5);

    await page.click('#' + view + '-next');
    const ans1 = await answerFns[view](1);
    await page.click('#' + view + '-choices button[data-' + view + '="' + ans1 + '"]');
    await page.click('#' + view + '-submit');
    const fb1 = await page.textContent('#' + view + '-feedback');
    check(label + ' 换题后答对', /✓|正确/.test(fb1), fb1.slice(0, 40));
    check(label + ' 答对标绿', (await page.locator('#' + view + '-choices button.correct').count()) === 1);
    check(label + ' 答对后提示禁用', await page.locator('#' + view + '-hint').isDisabled());

    // 关键回归：答完题进入下一题后选项仍可点（上次死锁游戏抓到的 bug）
    await page.click('#' + view + '-next');
    await page.click('#' + view + '-choices button[data-' + view + '="0"]');
    check(label + ' 再换题后选项仍可点', await page.locator('#' + view + '-choices button[data-' + view + '="0"]').evaluate(el => el.classList.contains('picked')));
  }

  await testLevel('concept', '辨析关');
  await testLevel('order', '顺序关');
  await testLevel('distance', '距离关');
  await testLevel('feature', '特性关');

  // 推导面板：顺序关、距离关答对后应展开逐步链条
  await page.click('[data-view=order]');
  await page.click('#order-submit');
  check('顺序关展开推导', (await page.textContent('#order-derive')).includes('完整服务顺序'));

  await page.click('[data-view=distance]');
  await page.click('#distance-submit');
  const dtext = await page.textContent('#distance-derive');
  check('距离关展开逐段累加', dtext.includes('逐段累加') && dtext.includes('合计移动'));
  check('距离关标出空走/回绕段', dtext.includes('空走/回绕'));

  // 四关各答错1+答对1（4/8），末尾为看推导又各答对1题（6/10）
  check('掌握度累计 6/10', (await page.textContent('#mastery')).trim() === '6/10', await page.textContent('#mastery'));
  check('无 JS 错误', errors.length === 0, errors.join(' | '));

  await page.screenshot({ path: require('path').join(__dirname, 'ds-shot.png'), fullPage: true });
  await browser.close();
  console.log('\n通过 ' + pass + ' / ' + (pass + fail));
  if (fail) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
