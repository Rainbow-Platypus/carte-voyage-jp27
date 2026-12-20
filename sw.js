/* Service worker : garde l'app pour un usage sans réseau, et prend toujours la dernière version en ligne */
const V="carte-v9";
const SHELL=["./","index.html","lib/maplibre-gl.js","lib/maplibre-gl.css","lib/pmtiles.js","data/voyage.json","data/carte.json","data/fonts.json","data/masque.json","data/transit.json","sat/index.json","manifest.webmanifest","icon-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>fetch(u,{cache:"no-store"}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=location.origin)return;
 const fresh=e.request.mode=="navigate"||/\.(html|json)$/.test(u.pathname)||u.pathname.endsWith("/");
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});
  if(fresh)return fetch(e.request,{cache:"no-store"}).then(r=>{if(r.ok&&r.status==200)c.put(e.request,r.clone());return r}).catch(()=>hit||Response.error());
  return hit||fetch(e.request).then(r=>{if(r.ok&&r.status==200)c.put(e.request,r.clone());return r})}))});
