const version='palet-carriere-v3';
const needed=['./','stade.webp','index.html','partie.html','circuit.js','../lib/three.min.js','../main.js','../fete.js','../net.js','../config.js','../ligue.js','../planche.js',...[500,600,800].map(v=>'../lib/barlow-'+v+'.woff2'),...'ciel lumiere herbe_c herbe_n planche_c planche_n fibre chant toile_c toile_n peau_n ciel_soir lumiere_soir'.split(' ').map(v=>'../tex/'+v+'.jpg')];
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(version);await cache.addAll(needed);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('palet-carriere-')&&k!==version)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(async()=>await (await caches.open(version)).match(e.request,{ignoreSearch:true})||Response.error()));return}
 e.respondWith(caches.open(version).then(async cache=>(await cache.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
});