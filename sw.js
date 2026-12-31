const CACHE="yaan-pc-app-v12";
const BASE=["./index.html","./manifest.json","./icono-192.png","./icono-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(BASE.map(u=>c.add(u)))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("yaan-pc-app-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
// Con señal usa la versión nueva; sin señal o muy lenta, la guardada.
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  const propio=u.origin===location.origin, fuente=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(e.request.method!=="GET"||!(propio||fuente))return;
  const clave=e.request.mode==="navigate"?"./index.html":e.request;
  const red=fetch(e.request).then(async r=>{if(r.ok||r.type==="opaque"){const c=await caches.open(CACHE);await c.put(clave,r.clone())}return r});
  e.waitUntil(red.catch(()=>{}));
  e.respondWith(caches.match(clave,{ignoreSearch:true}).then(g=>{
    if(!g)return red;
    return Promise.race([red.then(r=>r.ok?r:g),new Promise(ok=>setTimeout(()=>ok(g),5000))]).catch(()=>g);
  }));
});
