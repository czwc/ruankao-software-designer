(function(){
'use strict';
// 贯穿案例：某项目 AOE 网（事件为节点，活动为带工期的边）
// a1(1→2,3) a2(1→3,1) a3(2→4,4) a4(3→4,5) a5(2→5,6) a6(4→6,2) a7(5→6,3)
const ACTS=[
  {id:'a1',from:1,to:2,dur:3},
  {id:'a2',from:1,to:3,dur:1},
  {id:'a3',from:2,to:4,dur:4},
  {id:'a4',from:3,to:4,dur:5},
  {id:'a5',from:2,to:5,dur:6},
  {id:'a6',from:4,to:6,dur:2},
  {id:'a7',from:5,to:6,dur:3}
];
// 标准 AOE 计算：拓扑排序 + 前推 ve / 后推 vl
function computeAOE(acts){
  const nodes=[...new Set(acts.flatMap(a=>[a.from,a.to]))].sort((a,b)=>a-b);
  const indeg={};nodes.forEach(n=>indeg[n]=0);
  acts.forEach(a=>indeg[a.to]++);
  const q=nodes.filter(n=>indeg[n]===0),topo=[];
  while(q.length){const u=q.shift();topo.push(u);acts.filter(a=>a.from===u).forEach(a=>{if(--indeg[a.to]===0)q.push(a.to);});}
  const ve={};nodes.forEach(n=>ve[n]=0);
  topo.forEach(u=>acts.filter(a=>a.from===u).forEach(a=>{ve[a.to]=Math.max(ve[a.to],ve[u]+a.dur);}));
  const source=topo[0],sink=topo[topo.length-1],T=ve[sink];
  const vl={};nodes.forEach(n=>vl[n]=T);
  [...topo].reverse().forEach(u=>acts.filter(a=>a.from===u).forEach(a=>{vl[u]=Math.min(vl[u],vl[a.to]-a.dur);}));
  const isCritical=a=>ve[a.from]+a.dur===vl[a.to];
  const tf=a=>vl[a.to]-ve[a.from]-a.dur;
  const critActs=[];let cur=source;
  while(cur!==sink){const nx=acts.find(a=>a.from===cur&&isCritical(a));if(!nx)break;critActs.push(nx);cur=nx.to;}
  const criticalPath=[source,...critActs.map(a=>a.to)].map(n=>'V'+n).join('→');
  return {nodes,topo,ve,vl,T,source,sink,critActs,criticalPath,isCritical,tf};
}
const A=computeAOE(ACTS);
const byId=id=>ACTS.find(a=>a.id===id);

const data={
  network:[
    {q:'在 AOE 网中，顶点（事件）表示什么？',choices:['事件（某时刻）','活动本身','占用资源','活动工期'],answer:'事件（某时刻）',
     hint:'AOE 用"边"表示活动，顶点表示活动完成/开始的时刻。',
     derive:'AOE 网（Activity On Edge）用有向边表示活动、边权表示工期，顶点表示事件——即其所有入边活动都完成的时刻。AOV 网（Activity On Vertex）才是用顶点表示活动。软考的关键路径法基于 AOE 网。'},
    {q:'网络图中"虚活动"（dummy activity）的主要作用是？',choices:['表示活动间的依赖，不消耗时间和资源','表示关键路径','缩短项目工期','替代工期最长的活动'],answer:'表示活动间的依赖，不消耗时间和资源',
     hint:'虚活动工期为 0，只为表达"谁必须先于谁"的约束。',
     derive:'当活动之间存在依赖但无法直接用实边表达（如多对多依赖）时，引入工期为 0 的虚活动。它只表示逻辑依赖关系，不消耗时间和资源，目的是让网络图正确刻画所有前驱约束，保证后续关键路径计算准确。'},
    {q:'若活动 B 必须在活动 A 完成后才能开始，则 A 是 B 的？',choices:['直接前驱','直接后继','虚活动','并联活动'],answer:'直接前驱',
     hint:'A 在前、B 在后，紧邻的先后关系叫"直接前驱"。',
     derive:'若存在 A→B 的边，则 A 是 B 的前驱活动、B 是 A 的后继活动；紧邻的一条边对应"直接前驱/直接后继"。关键路径分析正是沿这些依赖关系逐事件推算最早/最迟时间。'},
    {q:'关于关键路径，下列说法正确的是？',choices:['是从源点到汇点的最短路径','是从源点到汇点的最长路径，其长度决定项目最短工期','一个网络图中一定只有一条关键路径','工期等于所有活动工期之和'],answer:'是从源点到汇点的最长路径，其长度决定项目最短工期',
     hint:'关键路径是"最长"的那条链，它卡住了项目的最早完成时间。',
     derive:'关键路径是从源点到汇点耗时最长的路径，其长度就是项目的最短完成工期——所有活动都得完成，最长链决定了下限。关键路径可能不止一条；工期也不是所有活动工期之和，因为大量活动可以并行。'}
  ],
  critical:[
    {q:'右侧贯穿案例中，该项目的最短完成工期是？',choices:['12','10','9','11'],answer:String(A.T),
     hint:'工期 = 汇点 V6 的最早发生时间 ve(6)，把各路径工期累加取最长。',
     derive:'前推各事件最早发生时间：ve(1)=0，ve(2)=3，ve(3)=1，ve(4)=max(3+4,1+5)=7，ve(5)=3+6=9，ve(6)=max(7+2,9+3)=12。汇点 ve(6)=12 即项目工期。注意工期由最长路径决定，不是所有活动工期简单相加。'},
    {q:'该项目的关键路径是？',choices:['V1→V2→V4→V6','V1→V2→V5→V6','V1→V3→V4→V6','V1→V4→V5→V6'],answer:A.criticalPath,
     hint:'关键活动满足 ve(起点)+工期 = vl(终点)，把它们从源点串起来。',
     derive:'后推最迟发生时间：vl(6)=12，vl(5)=9，vl(4)=10，vl(3)=5，vl(2)=3，vl(1)=0。满足 ve(起点)+工期=vl(终点) 的关键活动为 a1(V1→V2)、a5(V2→V5)、a7(V5→V6)，串成关键路径 V1→V2→V5→V6，长度 3+6+3=12。'},
    {q:'案例中事件 V4 的最早发生时间 ve(4) 是？',choices:['6','7','9','10'],answer:String(A.ve[4]),
     hint:'V4 有两条入边（V2→V4 工期4、V3→V4 工期5），取所有前驱中最晚完成的那个。',
     derive:'ve(4)=max{ve(2)+4, ve(3)+5}=max{3+4, 1+5}=max{7,6}=7。事件最早发生时间 = 所有入边活动最早完成时刻的最大值——必须等所有入边活动都完成，该事件才发生。'},
    {q:'案例中活动 a1（V1→V2，工期 3）的最早开始时间 ES 是？',choices:['0','1','3','6'],answer:String(A.ve[1]),
     hint:'活动最早开始时间 = 其起点事件的最早发生时间 ve(起点)。',
     derive:'ES(a1)=ve(V1)=0。活动最早开始时间等于起点事件的最早发生时间；最早完成时间 EF=ES+工期=0+3=3，恰好等于 ve(V2)。这条"ES=ve(起点)、EF=ve(起点)+工期"的关系是求时间参数的基本式子。'}
  ],
  float:[
    {q:'关键活动的总时差（松弛时间）为多少？',choices:['0','1','等于其工期','不确定'],answer:'0',
     hint:'关键活动没有任何机动余地，一延误就拖累整个工期。',
     derive:'总时差 TF = vl(终点) − ve(起点) − 工期。关键活动满足 ve(起点)+工期=vl(终点)，故 TF=0，没有任何机动时间。这正是"关键"的含义：它决定工期，延误它就会延误整个项目。'},
    {q:'案例中非关键活动 a3（V2→V4，工期 4）的总时差是？',choices:['2','3','4','5'],answer:String(A.tf(byId('a3'))),
     hint:'TF = vl(终点) − ve(起点) − 工期 = vl(V4) − ve(V2) − 4。',
     derive:'TF(a3)=vl(4)−ve(2)−4=10−3−4=3。表示 a3 最多可延误 3 天而不影响总工期。它虽不在关键路径上，但时差有限，一旦超过就会变成新的瓶颈。'},
    {q:'若要缩短项目总工期，应优先压缩哪类活动？',choices:['关键路径上的活动','时差最大的活动','任意活动都行','工期最短的活动'],answer:'关键路径上的活动',
     hint:'只有压缩瓶颈链上的活动才会缩短工期；压缩非关键活动只是增大它的时差。',
     derive:'项目工期由关键路径长度决定，只有压缩关键路径上的活动工期才能缩短总工期。压缩非关键活动（在其时差范围内）不改变工期，只会增大该活动的时差。若压缩后出现新的最长路径，关键路径会转移，需要重新计算。'},
    {q:'若把 a3（V2→V4）的工期从 4 天压缩 1 天到 3 天，项目总工期会？',choices:['缩短 1 天','不变','缩短 2 天','增加 1 天'],answer:'不变',
     hint:'a3 有 3 天时差，压缩 1 天仍在时差范围内；看 ve(6) 是否变化。',
     derive:'a3 原有时差 3 天。压缩后 ve(4)=max{3+3, 1+5}=max{6,6}=6，ve(6)=max{6+2, ve(5)+3}=max{8,12}=12，工期仍为 12。因为 V4→V6 这条链本就不是瓶颈（真正瓶颈是 V2→V5→V6），所以压缩 a3 不影响工期。'}
  ],
  pert:[
    {q:'PERT 三点估算中，活动期望工期 te 的公式是？',choices:['(a+m+b)/3','(a+4m+b)/6','(a+2m+b)/4','(a+b)/2'],answer:'(a+4m+b)/6',
     hint:'最可能值 m 权重最大（占 4 份），乐观 a 和悲观 b 各占 1 份，共 6 份。',
     derive:'PERT 用三点估算：乐观时间 a、最可能时间 m、悲观时间 b。期望工期 te=(a+4m+b)/6（β 分布近似），方差 σ²=[(b−a)/6]²，标准差 σ=(b−a)/6。m 权重最大体现"最可能"的主导作用。'},
    {q:'某活动 a=4 天、m=7 天、b=16 天，其期望工期 te 为？',choices:['8 天','7 天','9 天','10 天'],answer:'8 天',
     hint:'te=(4+4×7+16)/6，注意不是三项简单平均。',
     derive:'te=(a+4m+b)/6=(4+4×7+16)/6=(4+28+16)/6=48/6=8 天。不能简单取平均 (4+7+16)/3=9——PERT 让最可能值 m 占 4/6 权重，所以结果偏向 m。'},
    {q:'承上题，该活动工期的标准差 σ 为？',choices:['1 天','2 天','3 天','4 天'],answer:'2 天',
     hint:'σ=(b−a)/6=(16−4)/6。',
     derive:'σ=(b−a)/6=(16−4)/6=12/6=2 天，方差 σ²=4。标准差反映估算的不确定性：悲观与乐观差距越大，σ 越大，工期越难预测。'},
    {q:'某项目期望工期 20 天、标准差 2 天，工期落在 16~24 天（约 ±2σ）的概率最接近？',choices:['约 68%','约 95%','约 99.7%','约 50%'],answer:'约 95%',
     hint:'正态分布：±1σ≈68%，±2σ≈95%，±3σ≈99.7%。',
     derive:'项目工期近似服从正态分布。16=20−2×2、24=20+2×2，即 ±2σ 区间。正态分布下 ±1σ≈68.3%、±2σ≈95.4%、±3σ≈99.7%，故 16~24 天完工概率约 95%。这是 PERT 估算置信区间的高频考法。'}
  ]
};
window.PERT_RULES={data,ACTS,calc:A};
})();
