const treeValues=[8,3,10,1,6,14,4,7,13];
const treeAll=[1,3,4,6,7,8,10,13,14];
const treeMiss=[2,5,9,12,15];
const travNames={preorder:'先序 根-左-右',inorder:'中序 左-根-右',postorder:'后序 左-右-根',level:'层序 队列'};
const travLabel={preorder:'先序',inorder:'中序',postorder:'后序',level:'层序'};

let treeRoot,trav='inorder',travState,bstState,activeQuiz='trav',wrongFlash=null;

function makeNode(v){return{v,left:null,right:null}}
function buildTree(){
  treeRoot=null;
  for(const v of treeValues){
    if(!treeRoot){treeRoot=makeNode(v);continue}
    let n=treeRoot;
    while(true){
      if(v<n.v){if(!n.left){n.left=makeNode(v);break}n=n.left}
      else{if(!n.right){n.right=makeNode(v);break}n=n.right}
    }
  }
}

// 生成带讲解的遍历步骤：每步含正确结点、答对后的原因、答错时的提示
function buildSteps(order){
  const out=[];
  function rec(n){
    if(!n)return;
    const L=n.left,R=n.right;
    if(order==='preorder'){
      out.push({v:n.v,why:`先序口诀「根-左-右」：${n.v} 是当前子树的根，先访问它，再进入左右子树。`,hint:`先序每次都先看子树的根。${n.v} 的左孩子是 ${L?L.v:'空'}、右孩子是 ${R?R.v:'空'}，但根 ${n.v} 必须排在最前面。`});
      rec(L);rec(R);
    }else if(order==='inorder'){
      rec(L);
      out.push({v:n.v,why:L?`中序口诀「左-根-右」：${n.v} 的左子树（以 ${L.v} 为根）已访问完，现在轮到根 ${n.v}。`:`中序口诀「左-根-右」：${n.v} 没有左子树，所以现在直接访问根 ${n.v}。`,hint:L?`中序要先访问左子树。${n.v} 还有左子树 ${L.v}，此时还不能轮到 ${n.v}。`:`中序：${n.v} 没有左子树，现在正好轮到它。`});
      rec(R);
    }else{
      rec(L);rec(R);
      out.push({v:n.v,why:`后序口诀「左-右-根」：${n.v} 的左右子树都已访问完，最后访问根 ${n.v}。`,hint:`后序把根放在最后。${n.v} 的左孩子 ${L?L.v:'空'}、右孩子 ${R?R.v:'空'} 都处理完才轮到 ${n.v}。`});
    }
  }
  if(order==='level'){
    const q=[[treeRoot,'根结点']];
    while(q.length){
      const [n,src]=q.shift();
      out.push({v:n.v,why:`层序用队列按层扩展：队首 ${n.v}（${src}）出队，再把它的孩子放到队尾。`,hint:`层序是从上到下、每层从左到右。当前队首是 ${n.v}（${src}）；它的孩子要留到下一层才访问。`});
      if(n.left)q.push([n.left,`${n.v} 的左孩子`]);
      if(n.right)q.push([n.right,`${n.v} 的右孩子`]);
    }
  }else rec(treeRoot);
  return out;
}

function resetTree(){
  buildTree();
  travState={steps:buildSteps(trav),at:0,visited:[],wrong:0};
  activeQuiz='trav';wrongFlash=null;
  $('tree-feedback').className='feedback';
  $('tree-feedback').textContent=`当前为${travLabel[trav]}遍历。请从下方候选结点中选出下一个应访问的结点——先自己想，再点。`;
  travRender();
}

function travRender(){
  const st=travState,done=st.at>=st.steps.length;
  $('traversals').innerHTML=Object.entries(travNames).map(([id,n])=>`<button data-trav="${id}" class="${trav===id?'selected':''}">${n}</button>`).join('');
  $('trav-options').innerHTML=treeAll.map(v=>`<button class="choice" data-answer="${v}">${v}</button>`).join('');
  $('trav-options').querySelectorAll('button').forEach(b=>b.disabled=done);
  $('tree-result').innerHTML=`<span class="badge">进度 ${st.at}/${st.steps.length}</span><span class="badge">答错 ${st.wrong}</span>`+(done?`<span class="badge ${st.wrong===0?'good':'warn'}">${st.wrong===0?'全通过':'需复习'}</span>`:'');
  treeDraw();
}

function travAnswer(v){
  const st=travState;
  if(st.at>=st.steps.length)return;
  activeQuiz='trav';
  const step=st.steps[st.at];
  if(v===step.v){
    st.visited.push(v);st.at++;
    const tail=st.at>=st.steps.length?`全部完成！${travLabel[trav]}序列：${st.visited.join(' → ')}。${st.wrong===0?'全对，遍历顺序掌握得不错。':`过程中答错 ${st.wrong} 次，建议照着讲解再练一轮。`}`:`✓ 正确。${step.why}`;
    $('tree-feedback').className='feedback ok';
    $('tree-feedback').textContent=tail;
  }else{
    st.wrong++;wrongFlash=v;
    $('tree-feedback').className='feedback bad';
    $('tree-feedback').textContent=`✗ 再想想。${step.hint}`;
    setTimeout(()=>{wrongFlash=null;treeDraw()},700);
  }
  travRender();
}

function bstNew(target){
  const pool=target!=null?[target]:(Math.random()<0.7?treeAll:treeMiss);
  const t=pool[Math.floor(Math.random()*pool.length)];
  bstState={target:t,current:treeRoot,path:[],wrong:0,done:false,found:false,message:`目标 ${t}：先拿它和根结点 ${treeRoot.v} 比较。自己判断该往左、命中还是往右。`};
  activeQuiz='bst';wrongFlash=null;bstRender();
}
function bstRender(){
  const s=bstState;
  $('bst-target').textContent=`目标：${s.target}`;
  $('bst-current').innerHTML=s.done?`本题结束：${s.found?'已命中目标':'目标不在树中'}。`:`当前结点 <b class="big">${s.current.v}</b>　目标 ${s.target} ${s.target<s.current.v?'更小':s.target>s.current.v?'更大':'相等'}`;
  $('bst-feedback').textContent=s.message;
  $('bst-feedback').className='feedback '+(s.message.startsWith('✓')?'ok':s.message.startsWith('✗')?'bad':'');
  $('bst-path').innerHTML=`<span class="badge">比较 ${s.path.length} 次</span><span class="badge">答错 ${s.wrong} 次</span><span class="badge ${s.found?'good':''}">${s.found?'命中':s.done?'未命中':'进行中'}</span>`;
  $('bst-search').innerHTML=treeAll.map(v=>`<span class="search-cell ${s.path.includes(v)?'focus':''} ${s.found&&v===s.target?'found':''}">${v}</span>`).join('');
  ['left','hit','right'].forEach(k=>{$('bst-'+k).disabled=s.done});
  treeDraw();
}
function bstAnswer(dir){
  const s=bstState;
  if(s.done)return;
  activeQuiz='bst';
  const cur=s.current.v,t=s.target;
  const correct=t===cur?'hit':(t<cur?'left':'right');
  if(dir!==correct){
    s.wrong++;
    const why=correct==='hit'?`${t} 正好等于当前结点 ${cur}，应当选「命中」。`:`比较 ${t} 和 ${cur}：${correct==='left'?`目标更小，应沿左子树（值都比 ${cur} 小）继续`:`目标更大，应沿右子树（值都比 ${cur} 大）继续`}，方向反了。`;
    s.message=`✗ 再想想。${why}`;
    bstRender();return;
  }
  s.path.push(cur);
  if(dir==='hit'){
    s.done=true;s.found=true;
    s.message=`✓ 命中 ${t}！比较路径 ${s.path.join(' → ')}，共比较 ${s.path.length} 次。`;
  }else{
    s.current=dir==='left'?s.current.left:s.current.right;
    if(!s.current){
      s.done=true;s.found=false;
      s.message=`✓ 路径正确，但走到空子树——目标 ${t} 不在树中。路径 ${s.path.join(' → ')}，比较 ${s.path.length} 次。`;
    }else{
      s.message=`✓ ${t} ${dir==='left'?'小于':'大于'} ${cur}，进入${dir==='left'?'左':'右'}子树，当前结点 ${s.current.v}。`;
    }
  }
  bstRender();
}

function treeDraw(){
  const holder=$('tree-canvas');holder.innerHTML='';
  const levels=[];
  function collect(n,d=0,x=0){if(!n)return;(levels[d]??=[]).push({n,x,d});collect(n.left,d+1,x*2);collect(n.right,d+1,x*2+1)}
  collect(treeRoot);
  const height=60+levels.length*76;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox',`0 0 600 ${height}`);
  svg.setAttribute('role','img');svg.setAttribute('aria-label','二叉搜索树');
  function pos(d,x){return[600*(x+.5)/Math.pow(2,d),40+d*76]}
  for(const row of levels)for(const item of row){
    const [x,y]=pos(item.d,item.x);
    for(const side of ['left','right'])if(item.n[side]){
      const [cx,cy]=pos(item.d+1,item.x*2+(side==='right'?1:0));
      const line=document.createElementNS(svg.namespaceURI,'line');
      line.setAttribute('x1',x);line.setAttribute('y1',y+18);
      line.setAttribute('x2',cx);line.setAttribute('y2',cy-18);
      line.setAttribute('class','tree-edge');svg.appendChild(line);
    }
  }
  const focus=activeQuiz==='bst'&&bstState&&!bstState.done?bstState.current.v:null;
  const path=activeQuiz==='bst'&&bstState?bstState.path:[];
  for(const row of levels)for(const item of row){
    const n=item.n,[x,y]=pos(item.d,item.x);
    const cls=['tree-node',
      activeQuiz==='trav'&&travState.visited.includes(n.v)?'visited':'',
      wrongFlash===n.v?'wrong':'',
      n.v===focus?'focus':'',
      path.includes(n.v)?'onpath':''].filter(Boolean).join(' ');
    const c=document.createElementNS(svg.namespaceURI,'circle');
    c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',20);c.setAttribute('class',cls);
    svg.appendChild(c);
    const t=document.createElementNS(svg.namespaceURI,'text');
    t.setAttribute('x',x);t.setAttribute('y',y);t.setAttribute('class','tree-label');t.textContent=n.v;
    svg.appendChild(t);
  }
  holder.appendChild(svg);
}

function initTree(){
  $('traversals').addEventListener('click',e=>{if(e.target.dataset.trav){trav=e.target.dataset.trav;resetTree()}});
  $('trav-options').addEventListener('click',e=>{if(e.target.dataset.answer)travAnswer(Number(e.target.dataset.answer))});
  $('tree-hint').addEventListener('click',()=>{
    const st=travState;if(st.at>=st.steps.length)return;
    activeQuiz='trav';$('tree-feedback').className='feedback';$('tree-feedback').textContent=`提示：${st.steps[st.at].hint}`;
  });
  $('tree-reset').addEventListener('click',resetTree);
  $('bst-choices').addEventListener('click',e=>{if(e.target.dataset.bst)bstAnswer(e.target.dataset.bst)});
  $('bst-new').addEventListener('click',()=>bstNew());
  $('bst-reset').addEventListener('click',()=>bstNew(bstState.target));
  resetTree();bstNew();
}
initTree();
