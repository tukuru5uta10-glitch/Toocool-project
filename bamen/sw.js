// 一度開いたら、電波がなくても開けるようにする。電波があるときは、いつも新しい方を使う
const C='bamen-1',FILES=['./','k.bin'];
const keep=async(q,r)=>{if(r.ok||r.type==='opaque')await(await caches.open(C)).put(q,r.clone());return r};
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(!r.ok)throw 0;return keep(f,r)}))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const at=q=>caches.open(C).then(c=>c.match(q));
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(at(e.request).then(o=>o||fetch(e.request).then(r=>keep(e.request,r))));
  const f=e.request.mode==='navigate'?'./':u.pathname.endsWith('/k.bin')?'k.bin':null;if(!f||u.origin!==location.origin)return;
  const net=fetch(f,{cache:'no-cache'}).then(r=>keep(f,r));
  e.respondWith(at(f).then(o=>o?Promise.race([net.catch(()=>o),new Promise(r=>setTimeout(()=>r(o),4000))]):net));
  e.waitUntil(net.catch(()=>{}))});
