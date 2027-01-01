/* Ligues et accès au serveur de compétition (Supabase, voir serveur.sql et config.js). */
(function(){
const ici=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,''),fond=i=>`url(${ici}carriere/look/ligue-${i}.webp) center/cover no-repeat`;
const L=[['Sapin',0,fond(0)],['Peuplier',950,fond(1)],['Fonte',1080,fond(2)],['Bronze',1200,fond(3)],
['Argent',1350,fond(4)],['Or',1500,fond(5)],['Grand Maître',1700,fond(6)]];
const de=p=>{let i=0;while(i<L.length-1&&p>=L[i+1][1])i++;return{i,nom:L[i][0],bas:L[i][1],fond:L[i][2],haut:L[i+1]&&L[i+1][1],suite:L[i+1]&&L[i+1][0]}};
let pret=null;
async function client(){const c=window.PALET_CONFIG;if(!window.supabase)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=c.lib||'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  const k=window.__sb||(window.__sb=window.supabase.createClient(c.url,c.cle)),{data}=await k.auth.getSession();if(!data.session){const r=await k.auth.signInAnonymously();if(r.error)throw r.error}return k}
const dansClaude=()=>!!(window.claude&&window.claude.use); // la page de claude.ai bloque les serveurs extérieurs
const dispo=()=>!!(window.PALET_API||(!dansClaude()&&window.PALET_CONFIG&&PALET_CONFIG.url&&PALET_CONFIG.cle));
async function rpc(f,a){if(window.PALET_API)return PALET_API(f,a||{});if(!pret)pret=client().catch(e=>{pret=null;throw e});const k=await pret,r=await k.rpc(f,a||{});if(r.error)throw new Error(r.error.message);return r.data}
window.Ligue={dansClaude,L,de,dispo,rpc};
})();
