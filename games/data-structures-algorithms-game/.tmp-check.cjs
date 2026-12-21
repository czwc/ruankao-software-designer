const fs = require('fs'); const vm = require('vm'); const els = {};
function el(id){return els[id]||(els[id]={id,innerHTML:'',textContent:'',disabled:false,dataset:{},namespaceURI:'svg',classList:{toggle(){}},addEventListener(){},appendChild(){}})}
const document={getElementById:el,querySelectorAll:()=>[],createElementNS:()=>({setAttribute(){},textContent:''})}; const context={document,console,Number,Object,Set,Infinity,Math}; vm.createContext(context);
for(const f of ['app.js','sort.js']) vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),context);
for(const a of ['insertion','quick','merge','heap']){const o=vm.runInContext(`(()=>{sAlgo='${a}';resetSort();let c=0;while(!sState.done&&c++<200)sortStep();return {done:sState.done,a:sState.a}})()`,context);if(!o.done||o.a.join(',')!=='2,3,5,6,7')throw Error(a+' invalid');console.log(a+':',o.a.join(','))}
