/* Ligues et accès au serveur de compétition (Supabase, voir serveur.sql et config.js). */
(function(){
const met=(a,b,c)=>`conic-gradient(from 20deg,${a},${b},${a},${c},${a},${b},${a})`;
const L=[['Sapin',0,met('#b98f58','#d8b27a','#a67c48')],['Peuplier',950,met('#d6bd8d','#f1dfb8','#c6a973')],['Fonte',1080,met('#4b4a48','#7b7975','#363534')],['Bronze',1200,met('#a8683a','#dc9f6b','#8a5029')],
['Argent',1350,met('#a9aeb3','#eef1f3','#8d9398')],['Or',1500,met('#d9a419','#ffe07a','#b98408')],['Grand Maître',1700,met('#7d2418','#cf5a3f','#5b150d')]];
const de=p=>{let i=0;while(i<L.length-1&&p>=L[i+1][1])i++;return{i,nom:L[i][0],bas:L[i][1],fond:L[i][2],haut:L[i+1]&&L[i+1][1],suite:L[i+1]&&L[i+1][0]}};
let pret=null;
async function client(){const c=window.PALET_CONFIG;if(!window.supabase)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=c.lib||'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  const k=window.__sb||(window.__sb=window.supabase.createClient(c.url,c.cle)),{data}=await k.auth.getSession();if(!data.session){const r=await k.auth.signInAnonymously();if(r.error)throw r.error}return k}
const dansClaude=()=>!!(window.claude&&window.claude.use); // la page de claude.ai bloque les serveurs extérieurs
const dispo=()=>!!(window.PALET_API||(!dansClaude()&&window.PALET_CONFIG&&PALET_CONFIG.url&&PALET_CONFIG.cle));
async function rpc(f,a){if(window.PALET_API)return PALET_API(f,a||{});if(!pret)pret=client().catch(e=>{pret=null;throw e});const k=await pret,r=await k.rpc(f,a||{});if(r.error)throw new Error(r.error.message);return r.data}
window.Ligue={dansClaude,L,de,dispo,rpc};
})();
