/* Hors connexion : le stade, la carrière, l'entraînement et les parties libres s'ouvrent sans réseau.
   Avec du réseau, les pages et le code viennent toujours du site ; les images et les polices sont gardées.
   Une image change ? Augmente VERSION. */
const VERSION='palet-17';
const PAGES=['index.html','carriere/foule.js','carriere/salle.js','carriere/look.css','carriere/stade.js','carriere/salle-sim.js','carriere/saint-lo.js','carriere/joueur.js','carriere/perso.js','carriere/perso.css','carriere/atelier.css','carriere/atelier.js','carriere/fonte.js','carriere/stade-v5.css','carriere/index.html','carriere/circuit.js','phys.js','main.js','fete.js','net.js','config.js','ligue.js','planche.js','manifest.webmanifest'];
const FIXES=['lib/three.min.js','carriere/look/menu.webp','carriere/look/duel.webp','carriere/look/victoire.webp','carriere/look/bois.webp','carriere/look/lieu-salle.webp','carriere/look/lieu-stade.webp',...[0,1,2,3,4,5,6].map(i=>`carriere/look/ligue-${i}.webp`),...[0,1,2].map(i=>`carriere/look/coupe-${i}.webp`),'carriere/remparts.webp','carriere/humain.bin','carriere/foule.bin','carriere/visage-a.webp','carriere/visage-b.webp',...['carentan','bayeux','caen'].flatMap(l=>['avant','arriere','tour'].map(v=>`carriere/lieux/${l}-${v}.webp`)),'carriere/atelier.webp','img/icone-192.png',...[500,600,800].map(v=>`lib/barlow-${v}.woff2`),...'ciel lumiere herbe_c herbe_n planche_c planche_n fibre chant toile_c toile_n peau_n ciel_soir lumiere_soir'.split(' ').map(v=>`tex/${v}.jpg`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll([...PAGES,...FIXES].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('palet-')&&k!==VERSION)await caches.delete(k);await self.clients.claim()})()));
const cle=u=>u.origin+(u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname);
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(VERSION),garde=await c.match(cle(u));
    if(garde&&/\.(jpg|png|webp|woff2)$|three\.min\.js$/.test(u.pathname))return garde;
    const net=fetch(q.url,{cache:'no-cache'}).then(r=>{if(garde&&r.ok&&!r.redirected)c.put(cle(u),r.clone());return r});
    if(!garde)return net;
    net.catch(()=>{});
    return Promise.race([net,new Promise((ok,no)=>setTimeout(no,5000))]).catch(()=>garde)})())});
