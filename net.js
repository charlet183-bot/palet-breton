/* Parties en ligne : deux joueurs, un code. Deux moyens de transport, choisis automatiquement :
   1. Supabase Realtime (site ou appli Android) si config.js donne une adresse et une clé publique ;
   2. BroadcastChannel, pour essayer avec deux onglets du même navigateur (#deux-onglets). */
(function(){
const LET='ABCDEFGHJKLMNPQRSTUVWXYZ';
const code=()=>[...Array(4)].map(()=>LET[Math.random()*LET.length|0]).join('');
const charge=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
async function transport(nom,rx){
  const c=window.PALET_CONFIG||{};
  if(c.url&&c.cle){
    if(!window.supabase)await charge(c.lib||'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js');
    const cl=window.__sb||(window.__sb=window.supabase.createClient(c.url,c.cle)),ch=cl.channel('palet4-'+nom,{config:{broadcast:{self:false}}});
    ch.on('broadcast',{event:'m'},e=>rx(e.payload));
    await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('delai')),10000);ch.subscribe(s=>{if(s=='SUBSCRIBED'){clearTimeout(t);ok()}else if(s=='CHANNEL_ERROR'||s=='TIMED_OUT'){clearTimeout(t);no(new Error(s))}})});
    return{tx:m=>ch.send({type:'broadcast',event:'m',payload:m}),fin:()=>cl.removeChannel(ch)}}
  if(location.hash=='#deux-onglets'){const b=new BroadcastChannel('palet4-'+nom);b.onmessage=e=>rx(e.data);return{tx:m=>{b.postMessage(m)},fin:()=>b.close()}}
  return null}
/* Liaison : messages numérotés, renvoyés jusqu'à l'accusé de réception */
class Lien{
  constructor(){this.id=Math.random().toString(36).slice(2,10);this.autre=null;this.n=0;this.att=new Map;this.vu=new Set;this.on={};this.vie=0}
  async ouvrir(c,hote,nom){this.code=c;this.hote=hote;this.nom=nom;this.t=await transport(c,m=>this.rx(m));if(!this.t)return false;
    this.vie=Date.now();this.tic=setInterval(()=>this.battre(),900);this.battre();return true}
  brut(m){try{const r=this.t.tx({...m,id:this.id});if(r&&r.catch)r.catch(e=>this.on.refus&&this.on.refus(e))}catch(e){this.on.refus&&this.on.refus(e)}}
  battre(){if(!this.t)return;this.brut({k:'salut',h:this.hote,nom:this.nom,p:this.perso});for(const m of this.att.values())this.brut(m);
    if(this.autre){const s=Date.now()-this.vie;this.on.reseau&&this.on.reseau(s>6000,s>45000)}}
  envoyer(t,d){const m={k:'m',n:++this.n,t,d};this.att.set(m.n,m);this.brut(m)}
  rx(m){if(!m||typeof m!='object'||m.id===this.id||typeof m.id!='string')return;
    if(m.k=='salut'){if(m.h===this.hote){if(!this.autre)this.on.conflit&&this.on.conflit();return}
      // Avant le début, un ami qui ferme puis rouvre le lien reprend sa place.
      if(this.autre&&m.id!==this.autre&&!this.joue&&Date.now()-this.vie>3500){this.autre=null;this.att.clear();this.vu.clear()}
      if(!this.autre){this.autre=m.id;this.nomAutre=String(m.nom||'Adversaire').slice(0,12);this.persoAutre=m.p;this.vie=Date.now();this.battre();this.on.pret&&this.on.pret()}}
    if(m.id!==this.autre)return;this.vie=Date.now();
    if(m.k=='ok')this.att.delete(m.n);
    if(m.k=='m'){this.brut({k:'ok',n:m.n});if(this.vu.has(m.n))return;this.vu.add(m.n);this.on.msg&&this.on.msg(m.t,m.d)}
    if(m.k=='bye')this.on.parti&&this.on.parti()}
  fermer(){if(!this.t)return;this.brut({k:'bye'});clearInterval(this.tic);const t=this.t;this.t=null;setTimeout(()=>{try{t.fin()}catch(e){}},300)}}
window.Reseau={Lien,code};
})();
