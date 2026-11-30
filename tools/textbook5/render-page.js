const fs=require('fs'),zlib=require('zlib');
const {createCanvas}=require('@napi-rs/canvas');
const pdf=process.env.TEXTBOOK5_PDF || 'F:/软件存放位置/chatdata/xwechat_files/wxid_muavtl7iy43512_84f4/msg/file/2026-05/01-软件设计师教程（第5版）.pdf';
const buf=fs.readFileSync(pdf);const s=buf.toString('latin1');
const starts=[];let pp=-1;while((pp=s.indexOf('/Subtype/Image',pp+1))>=0)starts.push(pp);
const objIdx=require('./obj-index.json');
// 资源对象号列表（按顺序）
const resNums=[...new Set([...s.matchAll(/\/Resources\s+(\d+)\s+0\s+R/g)].map(m=>+m[1]))].sort((a,b)=>a-b);
function pngPred(raw,w,h){const rl=w,out=Buffer.alloc(rl*h);let prev=Buffer.alloc(rl),p=0;
 for(let y=0;y<h;y++){const ft=raw[p++];const cur=Buffer.from(raw.slice(p,p+rl));p+=rl;
  for(let x=0;x<rl;x++){const a=x>0?cur[x-1]:0,b=prev[x],c=x>0?prev[x-1]:0;let v=cur[x];
   if(ft===1)v+=a;else if(ft===2)v+=b;else if(ft===3)v+=(a+b)>>1;else if(ft===4){const q=a+b-c,pa=Math.abs(q-a),pb=Math.abs(q-b),pc=Math.abs(q-c);v+=(pa<=pb&&pa<=pc)?a:(pb<=pc?b:c)}cur[x]=v&255}
  cur.copy(out,y*rl);prev=cur}return out}
function getPal(num){const m=new RegExp('\\b'+num+' 0 obj').exec(s);if(!m)return null;const st=s.indexOf('stream',m.index);let ds=st+6;if(buf[ds]===13)ds+=2;else if(buf[ds]===10)ds+=1;try{return zlib.inflateSync(buf.slice(ds,s.indexOf('endstream',ds)))}catch(e){return null}}
const pno=parseInt(process.argv[2]||'5'),scale=parseFloat(process.argv[3]||'0.7');
// 找第 pno 个 Page
let p=-1,cnt=0,pageBody=null;
while((p=s.indexOf('/Type/Page',p+1))>=0){if(s[p+10]==='s')continue;cnt++;if(cnt===pno){const ps=s.lastIndexOf(' obj',p),pe=s.indexOf('endobj',p);pageBody=s.slice(Math.max(0,ps-20),pe);break}}
if(!pageBody){console.log('页码超出');process.exit(0)}
const cont=+(pageBody.match(/\/Contents\s+(\d+)/)||[])[1];
const resNum=+(pageBody.match(/\/Resources\s+(\d+)/)||[])[1];
const cm=new RegExp('\\b'+cont+' 0 obj\\s*<<[\\s\\S]*?>>\\s*stream\\r?\\n').exec(s);
const ds=cm.index+cm[0].length,en=s.indexOf('endstream',ds);
const txt=zlib.inflateSync(buf.slice(ds,en)).toString('latin1');
const iMatch=txt.match(/\/I(\d+)\s+Do/);
if(!iMatch){console.log('无图片引用:',txt.slice(0,100));process.exit(0)}
const iNum=+iMatch[1];
// 全局图片索引 = 资源组序号*50 + iNum
const group=resNums.indexOf(resNum);
const gIdx=group*50+iNum;
console.log('PDF页'+pno,'资源'+resNum,'组'+group,'I'+iNum,'→ 图索引'+gIdx);
const idx=gIdx;
if(idx<0||idx>=starts.length){console.log('索引越界');process.exit(0)}
const st=starts[idx],ds0=s.indexOf('stream',st);const dict=s.slice(Math.max(0,st-400),ds0);
const w=+(dict.match(/\/Width\s+(\d+)/)||[])[1],h=+(dict.match(/\/Height\s+(\d+)/)||[])[1];
let d2=ds0+6;if(buf[d2]===13)d2+=2;else if(buf[d2]===10)d2+=1;const en2=s.indexOf('endstream',d2);
const id=pngPred(zlib.inflateSync(buf.slice(d2,en2)),w,h);
const pr=dict.match(/\/Indexed\s*\/DeviceRGB\s+\d+\s+(\d+)\s+0\s+R/);const pal=pr?getPal(+pr[1]):null;
const cw=Math.floor(w*scale),ch=Math.floor(h*scale);
const cv=createCanvas(cw,ch),cx=cv.getContext('2d'),im=cx.createImageData(cw,ch);
for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const sy=Math.floor(y/scale)*w+Math.floor(x/scale),c=id[sy];const d=(y*cw+x)*4;
 im.data[d]=pal?pal[c*3]:c;im.data[d+1]=pal?pal[c*3+1]:c;im.data[d+2]=pal?pal[c*3+2]:c;im.data[d+3]=255}
cx.putImageData(im,0,0);
const out=process.argv[4]||('page-'+pno+'.png');fs.writeFileSync(out,cv.toBuffer('image/png'));
console.log('保存',out,cw+'x'+ch,(fs.statSync(out).size/1024).toFixed(0)+'KB');
