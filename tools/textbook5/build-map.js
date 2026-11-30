const fs=require('fs'),zlib=require('zlib');
const pdf='F:/软件存放位置/chatdata/xwechat_files/wxid_muavtl7iy43512_84f4/msg/file/2026-05/01-软件设计师教程（第5版）.pdf';
const buf=fs.readFileSync(pdf);const s=buf.toString('latin1');
// 所有 Resources 对象的 XObject 映射
const resources={};
for(const m of s.matchAll(/(\d+) 0 obj\s*<<([\s\S]*?)\/XObject<<([\s\S]*?)>>[\s\S]*?>>\s*endobj/g)){
  const xo={};[...m[3].matchAll(/\/I(\d+)\s+(\d+)\s+0\s+R/g)].forEach(x=>xo[x[1]]=+x[2]);
  resources[m[1]]=xo;
}
console.log('资源对象数:',Object.keys(resources).length,'| 例:',JSON.stringify(Object.entries(resources)[0]).slice(0,150));
// Page 对象
const pages=[];let p=-1;
while((p=s.indexOf('/Type/Page',p+1))>=0){
  if(s[p+10]==='s')continue;
  const ps=s.lastIndexOf(' obj',p),pe=s.indexOf('endobj',p);
  const body=s.slice(Math.max(0,ps-20),pe);
  const cont=(body.match(/\/Contents\s+(\d+)\s+0\s+R/)||[])[1];
  const res=(body.match(/\/Resources\s+(\d+)\s+0\s+R/)||[])[1];
  if(pages.length<3)console.log('PAGE','cont='+cont,'res='+res,'resourceKeys='+Object.keys(resources).slice(0,3));
  pages.push({cont:+cont,res});
}
const map=[];
for(const pg of pages){
  const cm=new RegExp('\\b'+pg.cont+' 0 obj\\s*<<[\\s\\S]*?>>\\s*stream\\r?\\n').exec(s);
  if(!cm){map.push(null);continue}
  const ds=cm.index+cm[0].length,en=s.indexOf('endstream',ds);
  let txt='';try{txt=zlib.inflateSync(buf.slice(ds,en)).toString('latin1')}catch(e){continue}
  const im=txt.match(/\/I(\d+)\s+Do/);
  map.push(im?(resources[pg.res]?.[im[1]]||null):null);
}
console.log('总页:',map.length,'| 有图:',map.filter(Boolean).length,'| 前10:',JSON.stringify(map.slice(0,10)));
console.log('PDF500 obj:',map[499]);
fs.writeFileSync('pagemap.json',JSON.stringify(map));
