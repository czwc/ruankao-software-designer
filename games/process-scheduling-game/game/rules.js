// 进程调度实验室：纯规则引擎。明确采用 FCFS / 非抢占 SJF / RR(q=2) / 非抢占优先级。
(() => {
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const ALGOS = ['fcfs', 'sjf', 'rr', 'priority'];
  const ALG_LABEL = { fcfs: 'FCFS', sjf: 'SJF', rr: 'RR', priority: 'Priority' };
  const JOBS = [
    { id: 'A', arrival: 0, burst: 5, priority: 2 },
    { id: 'B', arrival: 1, burst: 3, priority: 1 },
    { id: 'C', arrival: 2, burst: 1, priority: 3 },
    { id: 'D', arrival: 4, burst: 2, priority: 2 },
  ];
  const QUANTUM = 2;
  const cloneJobs = () => JOBS.map(j => ({ ...j, remaining: j.burst, firstStart: null, finish: null }));
  function initial(seed, tier = 0) {
    return { seed, tier, jobs: cloneJobs(), time: 0, algo: null, queue: [], running: null,
      quantumLeft: 0, completed: 0, mistakes: [], started: false, trace: [], notice: null };
  }
  function enqueueArrivals(S) {
    const present = new Set(S.queue);
    for (const j of S.jobs) if (j.arrival <= S.time && j.remaining > 0 && j.id !== S.running && !present.has(j.id)) S.queue.push(j.id);
  }
  function chooseNext(S) {
    enqueueArrivals(S);
    if (S.running || !S.queue.length) return;
    let ix = 0;
    if (S.algo === 'sjf') ix = S.queue.reduce((best,id,i) => {
      const a=S.jobs.find(j=>j.id===id), b=S.jobs.find(j=>j.id===S.queue[best]);
      return a.remaining < b.remaining || (a.remaining===b.remaining && (a.arrival<b.arrival || (a.arrival===b.arrival && a.id<b.id))) ? i : best;
    },0);
    if (S.algo === 'priority') ix = S.queue.reduce((best,id,i) => {
      const a=S.jobs.find(j=>j.id===id), b=S.jobs.find(j=>j.id===S.queue[best]);
      return a.priority < b.priority || (a.priority===b.priority && (a.arrival<b.arrival || (a.arrival===b.arrival && a.id<b.id))) ? i : best;
    },0);
    S.running = S.queue.splice(ix,1)[0];
    if (S.algo === 'rr') S.quantumLeft = QUANTUM;
  }
  function tick(S) {
    chooseNext(S);
    if (!S.running) { S.trace.push({time:S.time, id:null}); S.time++; return; }
    const j=S.jobs.find(x=>x.id===S.running);
    if(j.firstStart===null) j.firstStart=S.time;
    S.trace.push({time:S.time,id:j.id});
    j.remaining--; S.time++;
    if(S.algo==='rr') S.quantumLeft--;
    if(j.remaining===0) { j.finish=S.time; S.completed++; S.running=null; S.quantumLeft=0; }
    else if(S.algo==='rr' && S.quantumLeft===0) { S.queue.push(j.id); S.running=null; }
  }
  function finished(S) { return S.completed===S.jobs.length; }
  function computeMetrics(S) {
    const rows=S.jobs.map(j=>{
      const turnaround=j.finish-j.arrival;
      const waiting=turnaround-j.burst;
      const response=j.firstStart-j.arrival;
      return {id:j.id,finish:j.finish,turnaround,weighted:+(turnaround/j.burst).toFixed(2),waiting,response};
    });
    const avg=k=>+(rows.reduce((s,x)=>s+x[k],0)/rows.length).toFixed(2);
    return {rows, avgTurnaround:avg('turnaround'), avgWeighted:+(rows.reduce((s,x)=>s+x.weighted,0)/rows.length).toFixed(2), avgWaiting:avg('waiting'), avgResponse:avg('response')};
  }
  function status(S) { return finished(S)&&S.algo ? 'won' : 'playing'; }
  function register() {
    window.GAME_RULES={
      status, LEVELS:[{name:'调度比较'}], DEFAULT_TIER:0, config:{levels:[{name:'调度比较'}]},
      structureParameters:()=>({K1:{order:true}}), setStructureParameter(id,key,value){if(id!=='K1'||key!=='order'||value!==true)throw new Error('Invalid witness parameter');},
      init(seed){return initial(seed,0);}, start(S){return S;}, alternate(S){return {...clone(S),_rng:(S._rng^1)>>>0};},
      actions(S){if(status(S)!=='playing')return []; if(S.started)return [{id:'tick',type:'access',label:'推进 1 时间单位'},{id:'wait',type:'idle',idle:true,label:'等待'}]; return [...ALGOS.map(a=>({id:'algo:'+a,type:'choose',label:ALG_LABEL[a]})),{id:'wait',type:'idle',idle:true,label:'暂不选择'}];},
      tags(S,a){if(a.id==='wait')return ['K2:violate']; return ['K1:follow'];},
      phase(S){return S.started?'simulation':'selection';},
      observe(S){return {time:S.time,algo:S.algo,started:S.started,completed:S.completed,queue:clone(S.queue),running:S.running,quantumLeft:S.quantumLeft,jobs:clone(S.jobs),trace:clone(S.trace),notice:S.notice,metrics:finished(S)?computeMetrics(S):null};},
      progress(S){return S.started?S.completed/4:0;},
      apply(S,a){if(status(S)!=='playing')return; if(a.id==='wait'){S.notice={kind:'wait'};return;} if(!S.started){S.algo=a.id.slice(5);S.started=true;S.notice={kind:'selected',algo:S.algo};return;} tick(S);S.notice={kind:'tick'};},
      env:{observe(S){return window.GAME_RULES.observe(S);},task(){return {tier:0};},setup(S){Object.assign(S,initial(S.seed,0));},verify(S){const done=finished(S);const m=done?computeMetrics(S):null;return {success:done,outcome:done?'won':'playing',score:m?m.avgTurnaround:999,metrics:m};},counterfactual(S){return [clone(S)];}},
      candidateOps(S){return S.started?['tick']:ALGOS.slice();}, initial, computeMetrics, JOBS, ALGOS, ALG_LABEL, QUANTUM,
    };
  }
  register();
})();
