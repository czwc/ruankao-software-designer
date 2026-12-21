// 浏览器实机点击验证：真实打开页面操作树关卡
const {chromium}=require('F:/ga-workspace/node_modules/playwright');
const path=require('path');
(async()=>{
  const browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push('console:'+m.text())});
  await page.goto('http://127.0.0.1:8199/index.html',{waitUntil:'networkidle'});
  const ok=[],bad=[];
  const check=(n,c)=>{if(c){ok.push(n);console.log('PASS',n)}else{bad.push(n);console.log('FAIL',n)}};

  // 切到树关卡
  await page.click('[data-view="tree"]');
  check('树关卡可见',await page.isVisible('#tree-view'));
  check('其他关卡隐藏',!(await page.isVisible('#graph-view')));

  // 候选按钮存在且初始不含答案
  const choices=await page.$$('#trav-options button');
  check('候选按钮数量',choices.length===9);
  const initFeedback=await page.textContent('#tree-feedback');
  check('初始提示不泄答案',!initFeedback.includes('应访问的是'));

  // 遍历中序：故意答错第一个(正确应为1，点8)
  await page.click('#trav-options button[data-answer="8"]');
  const afterWrong=await page.textContent('#tree-feedback');
  check('答错有针对性原因',afterWrong.includes('再想想')&&afterWrong.includes('左子树'));
  check('答错不前进',(await page.textContent('#tree-result')).includes('进度 0/9'));

  // 逐步答对完成中序
  const seq=[1,3,4,6,7,8,10,13,14];
  for(const v of seq)await page.click(`#trav-options button[data-answer="${v}"]`);
  const finalFeedback=await page.textContent('#tree-feedback');
  check('遍历完成有总结',finalFeedback.includes('全部完成')&&finalFeedback.includes('中序序列'));
  check('掌握度徽章',(await page.textContent('#tree-result')).includes('答错 1'));
  check('完成后候选禁用',await page.getAttribute('#trav-options button[data-answer="1"]','disabled')!==null);

  // 切换先序，候选重置
  await page.click('#traversals button[data-trav="preorder"]');
  check('切换先序重置进度',(await page.textContent('#tree-result')).includes('进度 0/9'));

  // BST：强制目标 7（初始目标是随机的，属于正常设计）
  await page.evaluate(()=>bstNew(7));
  check('BST 目标显示', (await page.textContent('#bst-target')).includes('7'));
  // 故意答错：根8，目标7应去左，点右
  await page.click('#bst-right');
  check('BST答错有原因',(await page.textContent('#bst-feedback')).includes('方向反了'));
  check('BST答错不推进',(await page.textContent('#bst-path')).includes('比较 0 次'));
  // 正确走完 7
  for(const d of ['left','right','right','hit'])await page.click(`#bst-${d}`);
  const bstDone=await page.textContent('#bst-feedback');
  check('BST命中路径',bstDone.includes('命中 7')&&bstDone.includes('8 → 3 → 6 → 7'));
  check('BST方向按钮禁用',await page.getAttribute('#bst-hit','disabled')!==null);

  // 换目标：多次点击应出现不同/有效目标
  await page.click('#bst-new');
  const t1=await page.textContent('#bst-target');
  check('换目标有效',/目标：\d+/.test(t1));

  await page.screenshot({path:'F:/ga-workspace/data-structures-algorithms-game/tree-practice-shot.png',fullPage:false});
  check('无 JS 运行时错误',errors.length===0);
  if(errors.length)console.log('  错误:',errors.join(' | '));

  console.log(`\n浏览器结果：${ok.length} 通过 / ${bad.length} 失败`);
  await browser.close();
  if(bad.length)process.exit(1);
})().catch(e=>{console.error(e);process.exit(2)});
