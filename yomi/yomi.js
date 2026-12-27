/* 黒板の字を、この端末の中だけで読む係（Web Worker）。写真はどこにも送らない。
   使っている物：ONNX Runtime Web（MIT）、PP-OCRv6 small（Apache-2.0） */
importScripts('ort.wasm.min.js');
ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1;
let det,rec,ji,cv,cx;const STORE='shashin-yomi-v1',FILES=[['det.onnx',9929594],['rec.onnx',21234383],['ji.txt',74946],['ort-wasm-simd-threaded.wasm',14848852]],ALL=FILES.reduce((n,f)=>n+f[1],0);
// 字を読む道具は、最初の1回だけ受け取って端末に残す
async function load(){let got=0;const out=[];const box=await self.caches?.open(STORE).catch(()=>null);
  for(const[n,size]of FILES){let r=await box?.match(n).catch(()=>null),b=r&&await r.arrayBuffer();
    if(b?.byteLength!==size){r=await fetch(n);if(!r.ok)throw Error(n);const rd=r.body.getReader(),p=[];for(let c;!(c=await rd.read()).done;){p.push(c.value);got+=c.value.length;postMessage({load:Math.min(1,got/ALL)})}
      b=await new Blob(p).arrayBuffer();if(b.byteLength!==size)throw Error(n);await box?.put(n,new Response(b.slice(0))).catch(()=>{})}else{got+=size;postMessage({load:got/ALL})}
    out.push(b)}
  ort.env.wasm.wasmBinary=out[3];const o={executionProviders:['wasm'],graphOptimizationLevel:'all'};det=await ort.InferenceSession.create(out[0],o);rec=await ort.InferenceSession.create(out[1],o);
  ji=['',...new TextDecoder().decode(out[2]).split('\n'),' '];cv=new OffscreenCanvas(32,32);cx=cv.getContext('2d',{willReadFrequently:true})}
const size=(w,h)=>{if(cv.width<w||cv.height<h){cv.width=Math.max(w,cv.width);cv.height=Math.max(h,cv.height)}cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingQuality='high'};
function tensor(w,h,W=w){const d=cx.getImageData(0,0,w,h).data,f=new Float32Array(3*W*h),n=W*h;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const k=y*W+x;f[k]=d[i+2]/127.5-1;f[n+k]=d[i+1]/127.5-1;f[2*n+k]=d[i]/127.5-1}return new ort.Tensor('float32',f,[1,3,h,W])}
/* 字のある所を探す。r は写真の中の範囲、max は調べる大きさ */
async function find(im,r,max){const k=Math.min(max/Math.max(r.w,r.h),2),w=Math.max(32,Math.round(r.w*k/32)*32),h=Math.max(32,Math.round(r.h*k/32)*32);size(w,h);cx.drawImage(im,r.x,r.y,r.w,r.h,0,0,w,h);
  const o=await det.run({[det.inputNames[0]]:tensor(w,h)}),p=o[det.outputNames[0]].data,seen=new Uint8Array(w*h),st=new Int32Array(w*h),L=[],sx=r.w/w,sy=r.h/h;
  for(let s=0;s<w*h;s++){if(seen[s]||p[s]<.3)continue;let t=0,n=0,sum=0,X=0,Y=0,xx=0,yy=0,xy=0;const e=[];st[t++]=s;seen[s]=1;
    while(t){const i=st[--t],x=i%w,y=i/w|0;n++;sum+=p[i];X+=x;Y+=y;xx+=x*x;yy+=y*y;xy+=x*y;let ed=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b;if(u<0||v<0||u>=w||v>=h){ed=1;continue}const j=v*w+u;if(p[j]<.3){ed=1;continue}if(!seen[j]){seen[j]=1;st[t++]=j}}if(ed)e.push(x,y)}
    if(n<12||sum/n<.5)continue;X/=n;Y/=n;const a=.5*Math.atan2(2*(xy/n-X*Y),xx/n-X*X-yy/n+Y*Y);L.push({X,Y,a,e})}
  const box=(b,a)=>{const c=Math.cos(a),s=Math.sin(a);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<b.e.length;i+=2){const x=b.e[i],y=b.e[i+1],u=x*c+y*s,v=y*c-x*s;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}u1++;v1++;return{u0,u1,v0,v1,w:u1-u0,h:v1-v0}};
  // 横に長い行の傾きを、短い行にも使う
  const long=L.filter(b=>Math.abs(b.a)<.5&&(q=>q.w>q.h*3)(box(b,b.a))).map(b=>b.a).sort((a,b)=>a-b),mid=long[long.length>>1]||0;
  return L.map(b=>{let a=b.a,q=box(b,a);if(Math.abs(a)>.5||q.w<q.h*3)q=box(b,a=mid);const g=q.w*q.h*1.6/(2*(q.w+q.h)),c=Math.cos(a),s=Math.sin(a),u=(q.u0+q.u1)/2,v=(q.v0+q.v1)/2;return{x:r.x+(u*c-v*s)*sx,y:r.y+(u*s+v*c)*sy,w:(q.w+2*g)*sx,h:(q.h+2*g)*sy,a}}).filter(b=>b.w>5&&b.h>5&&b.h<b.w*1.6)}
/* 字の地の色（上下のふちの、まん中の値）。板の外の字を見分けるため */
const ground=w=>{const d=[cx.getImageData(0,1,w,3).data,cx.getImageData(0,44,w,3).data];return[0,1,2].map(c=>{const v=[];for(const a of d)for(let i=c;i<a.length;i+=4)v.push(a[i]);return v.sort((p,q)=>p-q)[v.length>>1]})};
/* 1行を読む */
async function read(im,b){const w=Math.min(1600,Math.max(24,Math.round(b.w*48/b.h))),W=Math.max(160,Math.ceil(w/32)*32),k=48/b.h;size(W,48);cx.save();cx.beginPath();cx.rect(0,0,w,48);cx.clip();cx.translate(w/2,24);cx.scale(k,k);cx.rotate(-b.a);cx.drawImage(im,-b.x,-b.y);cx.restore();
  const g=ground(w);const o=await rec.run({[rec.inputNames[0]]:tensor(w,48,W)}),t=o[rec.outputNames[0]],[,T,N]=t.dims,d=t.data;let s='',c=0,n=0,last=0;for(let i=0;i<T;i++){let m=0,v=-1;for(let j=i*N,e=j+N,q=j;q<e;q++)if(d[q]>v){v=d[q];m=q-j}if(m&&m!==last){s+=ji[m]??'';c+=v;n++}last=m}return{...b,t:s.trim(),c:n?c/n:0,g}}
/* 近くにある行どうしを、1つの板としてまとめる */
function groups(B){const g=B.map((_,i)=>i),f=i=>g[i]===i?i:g[i]=f(g[i]);B.forEach((a,i)=>B.slice(0,i).forEach((b,j)=>{const h=Math.max(a.h,b.h),dx=Math.abs(a.x-b.x)-(a.w+b.w)/2,dy=Math.abs(a.y-b.y)-(a.h+b.h)/2;if(dx<h*3&&dy<h*1.8&&Math.min(a.h,b.h)>h*.35)g[f(i)]=f(j)}));const m={};B.forEach((b,i)=>(m[f(i)]||=[]).push(b));return Object.values(m).filter(l=>l.length>1).sort((a,b)=>b.length-a.length)}
/* 黒板の板がどこまでかを、見出しのまわりの地の色から広げて調べ、板の外の字に印（o）を付ける */
function ita(im,r,L){const A=L.filter(b=>/工\s*[種事]|測\s*点|内\s*容|件\s*名|^[種点]/.test(b.t));if(!A.length)return;
  // 板の色の手本は、見出しと、中身が別の行になっている見出しのすぐ右の字だけ（横に写ったラベルを手本にしない）
  const bare=a=>!a.t.replace(/工\s*事?\s*(件\s*)?名|工\s*種|測\s*点|撮影|内\s*容|件\s*名|^[種点]|[\s:：|｜]/g,''),R=[...new Set(A.flatMap(a=>{if(!bare(a))return[a];const n=L.filter(b=>b!==a&&b.x>a.x&&Math.abs(a.y-b.y+(b.x-a.x)*Math.sin(a.a))<.6*Math.max(a.h,b.h)).sort((p,q)=>p.x-q.x)[0];return n&&n.x-n.w/2-a.x-a.w/2<a.h*4?[a,n]:[a]}))],M=[0,1,2].map(c=>A.map(a=>a.g[c]).sort((p,q)=>p-q)[A.length>>1]),off=g=>Math.hypot(...g.map((v,c)=>v-M[c])),G=R.filter(b=>off(b.g)<45||off(b.g)>110&&!A.includes(b)).map(b=>b.g),k=Math.min(1,360/Math.max(r.w,r.h)),w=Math.round(r.w*k),h=Math.round(r.h*k);size(w,h);cx.drawImage(im,r.x,r.y,r.w,r.h,0,0,w,h);
  const d=cx.getImageData(0,0,w,h).data,D=new Float32Array(w*h),on=new Uint8Array(w*h),st=[];for(let i=0;i<w*h;i++){let m=1e9;for(const g of G)m=Math.min(m,Math.hypot(d[i*4]-g[0],d[i*4+1]-g[1],d[i*4+2]-g[2]));D[i]=m}
  const put=i=>{on[i]=1;st.push(i)};for(const b of A){const x0=Math.max(0,(b.x-b.w/2-r.x)*k|0),x1=Math.min(w-1,(b.x+b.w/2-r.x)*k|0),y0=Math.max(0,(b.y-b.h/2-r.y)*k|0),y1=Math.min(h-1,(b.y+b.h/2-r.y)*k|0);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*w+x;if(D[i]<60&&!on[i])put(i)}}
  // 罫線（3点まで）は飛びこえる。木の枠や、色のちがう物の先へは広げない
  let X0=w,X1=0,Y0=h,Y1=0;while(st.length){const i=st.pop(),x=i%w,y=i/w|0;if(x<X0)X0=x;if(x>X1)X1=x;if(y<Y0)Y0=y;if(y>Y1)Y1=y;
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(let s=1;s<4;s++){const u=x+a*s,v=y+b*s;if(u<0||v<0||u>=w||v>=h)break;const j=v*w+u;if(on[j])break;if(D[j]<60||s===1&&D[j]<110&&Math.hypot(d[i*4]-d[j*4],d[i*4+1]-d[j*4+1],d[i*4+2]-d[j*4+2])<12){put(j);break}}}
  const out=b=>{const x=(b.x-r.x)*k,y=(b.y-r.y)*k,m=b.h*k*.3;return x<X0-m||x>X1+m||y<Y0-m||y>Y1+m};if(!R.some(out))for(const b of L)if(out(b))b.o=1}
/* 字を読まずに、行の地の色だけを見る */
const tint=(im,b)=>{const w=Math.min(400,Math.max(24,Math.round(b.w*48/b.h))),k=48/b.h;size(w,48);cx.save();cx.beginPath();cx.rect(0,0,w,48);cx.clip();cx.translate(w/2,24);cx.scale(k,k);cx.rotate(-b.a);cx.drawImage(im,-b.x,-b.y);cx.restore();return ground(w)};
const lum=g=>g[0]*.3+g[1]*.59+g[2]*.11,green=g=>lum(g)<150&&g[1]>g[0]+8,MIDASI=/工\s*種|測\s*点|工\s*事\s*名|内\s*容|件\s*名/,KANBAN=/許可票|成立票|体制|体系|作業主任者|安全第一|立入禁止|標識|お知らせ/;
/* 見出しの位置から、黒板1枚の範囲を決める */
function waku(B,A,r){const M=[0,1,2].map(c=>A.map(a=>a.g[c]).sort((p,q)=>p-q)[(A.length-1)>>1]),h=A.map(a=>a.h).sort((a,b)=>a-b)[A.length>>1],near=b=>Math.hypot(...b.g.map((v,c)=>v-M[c]))<80;
  const x0=Math.min(...A.map(a=>a.x-a.w/2))-h,row=B.filter(b=>near(b)&&A.some(a=>b===a||b.x>a.x&&Math.abs(b.y-a.y+(b.x-a.x)*Math.sin(a.a))<.6*Math.max(a.h,b.h))),x1=Math.max(...row.map(b=>b.x+b.w/2))+h*1.5,w=x1-x0;if(w<h*7)return null;
  const y0=Math.min(...A.map(a=>a.y-a.h/2))-Math.max(h*1.5,w*.12),y1=Math.max(...A.map(a=>a.y+a.h/2),y0+w*1.02),X=Math.max(r.x,x0),Y=Math.max(0,y0);return{x:X,y:Y,w:Math.min(r.x+r.w,x1)-X,h:Math.min(r.H,y1)-Y}}
async function photo(blob){const im=await createImageBitmap(blob,{imageOrientation:'from-image'});try{const W=im.width,H=im.height,all=groups(await find(im,{x:0,y:0,w:W,h:H},960)),out=[],did=[];
  // 袋やラベルの字のかたまりが多い写真では、緑の板らしいかたまりから先に見る
  if(all.length>1)for(const l of all)l.n=l.slice(0,6).filter(b=>green(tint(im,b))).length>=Math.min(2,l.length);const g=[...all.filter(l=>l.n).slice(0,3),...all.filter(l=>!l.n)].slice(0,4);
  for(const l of g){if(did.some(r=>l.every(b=>b.x>r.x&&b.x<r.x+r.w&&b.y>r.y&&b.y<r.y+r.h)))continue;let x0=1e9,y0=1e9,x1=0,y1=0;for(const b of l){const d=Math.abs(Math.sin(b.a))*b.w/2+b.h/2;x0=Math.min(x0,b.x-b.w/2);x1=Math.max(x1,b.x+b.w/2);y0=Math.min(y0,b.y-d);y1=Math.max(y1,b.y+d)}
    const m=l.map(b=>b.h).sort((a,b)=>a-b)[l.length>>1]*1.5;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(W,x1+m*3);y1=Math.min(H,Math.max(y1+m*1.5,y0+(x1-x0)*.85)); // 内容だけ離れて下に書く黒板があるので、板1枚分の高さまで見る
    const r={x:x0,y:y0,w:x1-x0,h:y1-y0,H};let L=[];did.push(r);let B=await find(im,r,736);
    // 字が多いときは、緑の地の行から読み、見出しが見つかったら黒板だけに寄って読み直す
    if(B.length>24){for(const b of B)b.g=tint(im,b);const A=[];let n=0;for(const b of [...B].sort((a,b)=>green(b.g)-green(a.g))){if(++n>60||A.length>2)break;const q=await read(im,b);if(q.c>.5&&MIDASI.test(q.t))A.push({...b,t:q.t});L.push(q)}
      const z=A.length>1&&waku(B,A,r);if(z&&z.w*z.h<r.w*r.h*.75){L=[];B=await find(im,z,736);r.z=z;for(const b of B.slice(0,40))L.push(await read(im,b))}else{const seen=new Set(L.map(q=>q.x+'|'+q.y));for(const b of B.slice(0,40))if(!seen.has(b.x+'|'+b.y))L.push(await read(im,b))}}
    else for(const b of B)L.push(await read(im,b));
    L=L.filter(q=>q.t&&q.c>.5).sort((a,b)=>a.y-b.y);ita(im,r.z||r,L);out.push(L);const t=L.map(q=>q.t).join(' ');if(!KANBAN.test(t)&&/工\s*種/.test(t)&&/測\s*点|工\s*事\s*名|内\s*容/.test(t))break}
  return out}finally{im.close()}}
let ready;onmessage=async e=>{const{id,blob}=e.data;try{await(ready||=load());if(blob){const t=performance.now();postMessage({id,r:await photo(blob),ms:Math.round(performance.now()-t)})}else postMessage({id,r:1})}catch(x){if(!det)ready=null;postMessage({id,err:String(x?.message||x)})}};
