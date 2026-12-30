// Cache only the application shell. Never cache arbitrary same-origin responses.
const V='st14-v2', SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./logo.png'];
const allowed=new Set(SHELL.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('st14-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!allowed.has(r.url))return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok&&res.type==='basic'){const cp=res.clone();e.waitUntil(caches.open(V).then(c=>c.put(r,cp)).catch(()=>{}))}
    return res;
  }).catch(async()=>{const c=await caches.open(V);return (await c.match(r))||(r.mode==='navigate'?await c.match('./index.html'):null)||Response.error()}));
});
