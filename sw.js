/* Віддає збережену копію одразу, а свіжу завантажує у фоні для наступного запуску. */
const CACHE='palne-v1';
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('palne-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const key=e.request.mode==='navigate'?'./':e.request;
  const cached=caches.open(CACHE).then(c=>c.match(key));
  const update=fetch(e.request.mode==='navigate'?self.registration.scope:e.request.url,{cache:'no-cache'}).then(async r=>{
    if(r.ok)await (await caches.open(CACHE)).put(key,r.clone());
    return r;
  });
  e.respondWith(cached.then(c=>c||update));
  e.waitUntil(update.catch(()=>{}));
});
