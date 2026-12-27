// 出退勤ロガー（本社版）：電波がない現場でも、QRを読んだら画面が開くようにする
const F='kintai-honsha.html',C='kintai-honsha-1';
const keep=async r=>{if(r.ok)(await caches.open(C)).put(F,r.clone());return r};
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(fetch(F,{cache:'reload'}).then(keep))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.mode!=='navigate'||!u.pathname.endsWith('/'+F))return;
  const net=fetch(F,{cache:'no-cache'}).then(keep);
  e.respondWith((async()=>{const old=await(await caches.open(C)).match(F);
    if(!old)return net;
    return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),3000))])})());
  e.waitUntil(net.catch(()=>{}))});
