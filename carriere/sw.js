/* Ancien gardien de la carrière, remplacé par ../sw.js : il s'efface tout seul. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('palet-carriere-'))await caches.delete(k);await self.registration.unregister()})()));
