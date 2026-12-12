/* 화면(html)은 항상 새 버전을 먼저 받아오고, 인터넷이 없을 때만 저장본을 씀 */
const C='nami-v35';const F=['./','./index.html','./index-en.html','./b1.jpg','./b2.jpg','./b3.jpg','./b4.jpg','./n-winter.jpg','./manifest.json','./nami.png','./logo.png','./ph-smit.jpg','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
const put=(req,res)=>{if(res.ok&&new URL(req.url).origin===location.origin){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  const isPage=r.mode==='navigate'||/\.(html|js|json|bin)$/.test(new URL(r.url).pathname);
  if(isPage){e.respondWith(fetch(r,{cache:'no-store'}).then(res=>put(r,res)).catch(()=>caches.match(r).then(x=>x||caches.match('./index.html'))));return}
  e.respondWith(caches.match(r).then(x=>x||fetch(r).then(res=>put(r,res))))});
