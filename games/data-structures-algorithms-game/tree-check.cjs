// 树关卡逻辑自检：不依赖浏览器，用最小 DOM 桩跑 tree.js
const fs=require('fs'),vm=require('vm');
const base=__dirname+'/';
function makeEl(id){return{id,innerHTML:'',textContent:'',className:'',disabled:false,dataset:{},listeners:{},
  classList:{toggle(){},add(){},remove(){}},
  addEventListener(ev,fn){(this.listeners[ev]||=[]).push(fn)},
  click(){for(const fn of this.listeners.click||[])fn({target:this})},
  querySelectorAll(){return[]},
  namespaceURI:'http://www.w3.org/2000/svg',
  setAttribute(){},appendChild(){}}}
const ids=['tree-canvas','traversals','tree-feedback','tree-result','tree-hint','tree-reset','trav-options','bst-target','bst-current','bst-feedback','bst-path','bst-search','bst-choices','bst-left','bst-hit','bst-right','bst-new','bst-reset','tree-view'];
const els={};for(const id of ids)els[id]=makeEl(id);
const svgChild=()=>({setAttribute(){},appendChild(){},textContent:'',namespaceURI:'http://www.w3.org/2000/svg'});
const document={getElementById:id=>els[id],querySelectorAll:()=>[],createElementNS:()=>svgChild()};
const ctx={document,console,Math,Number,Object,Array,setTimeout:()=>{},Infinity};
ctx.$=id=>els[id];
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(base+'tree.js','utf8'),ctx);

let pass=0,fail=0;
function ok(name,cond){if(cond){pass++;console.log('PASS',name)}else{fail++;console.log('FAIL',name)}}
function run(code){return vm.runInContext(code,ctx)}

// 遍历序列正确性
const expected={preorder:'8,3,1,6,4,7,10,14,13',inorder:'1,3,4,6,7,8,10,13,14',postorder:'1,4,7,6,3,13,14,10,8',level:'8,3,10,1,6,14,4,7,13'};
for(const order of Object.keys(expected)){
  const seq=run(`(()=>{trav='${order}';resetTree();return travState.steps.map(s=>s.v).join(',')})()`);
  ok('遍历序列 '+order,seq===expected[order]);
}

// 初始提示不泄露答案
run(`trav='inorder';resetTree()`);
const initFeedback=els['tree-feedback'].textContent;
const correctFirst=run(`travState.steps[0].v`);
ok('初始提示不泄露答案',!new RegExp('(^|[^0-9])'+correctFirst+'([^0-9]|$)').test(initFeedback));

// 答错：进度不前进、计数+1、有原因
run(`travAnswer(${correctFirst===8?10:8})`);
ok('答错不前进',run(`travState.at`)===0);
ok('答错计数',run(`travState.wrong`)===1);
ok('答错有原因',els['tree-feedback'].textContent.includes('再想想'));

// 全对完成
run(`travState.wrong=0`);
for(let i=0;i<9;i++)run(`travAnswer(travState.steps[travState.at].v)`);
ok('遍历可完成',run(`travState.at`)===9);
ok('完成总结含全对',els['tree-feedback'].textContent.includes('全对'));

// BST 命中
run(`bstNew(7)`);
const dirs=[];for(let i=0;i<8;i++){const d=run(`(()=>{const t=bstState.target,c=bstState.current.v;return t===c?'hit':(t<c?'left':'right')})()`);dirs.push(d);run(`bstAnswer('${d}')`);if(run(`bstState.done`))break}
ok('BST命中方向序列',dirs.join('>')==='left>right>right>hit');
ok('BST命中结果',run(`bstState.found`)===true);
ok('BST命中路径',run(`bstState.path.join('>')`)==='8>3>6>7');

// BST 失败
run(`bstNew(5)`);
let guard=0;while(!run(`bstState.done`)&&guard++<10){const d=run(`(()=>{const t=bstState.target,c=bstState.current.v;return t===c?'hit':(t<c?'left':'right')})()`);run(`bstAnswer('${d}')`)}
ok('BST失败判定',run(`bstState.found`)===false&&run(`bstState.done`)===true);
ok('BST失败提示合理',els['bst-feedback'].textContent.includes('不在树中'));

// BST 答错
run(`bstNew(7)`);
run(`bstAnswer('right')`);
ok('BST答错计分',run(`bstState.wrong`)===1);
ok('BST答错不推进',run(`bstState.path.length`)===0);
ok('BST答错有原因',els['bst-feedback'].textContent.includes('方向反了')||els['bst-feedback'].textContent.includes('应当选'));

// 树内所有目标可命中
let allHit=true;
for(const t of run(`treeAll`)){
  run(`bstNew(${t})`);let g=0;
  while(!run(`bstState.done`)&&g++<10){const d=run(`(()=>{const t=bstState.target,c=bstState.current.v;return t===c?'hit':(t<c?'left':'right')})()`);run(`bstAnswer('${d}')`)}
  if(!run(`bstState.found`)){allHit=false;console.log('  未命中目标',t)}
}
ok('BST全部树内目标可命中',allHit);

console.log(`\n结果：${pass} 通过 / ${fail} 失败`);
if(fail)process.exit(1);
