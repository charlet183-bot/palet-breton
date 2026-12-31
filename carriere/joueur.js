/* Les joueurs du terrain. Chaque adversaire a son visage, sa coiffure, sa carrure et son maillot,
   tirés de son nom : on le reconnaît d'une partie à l'autre. Mesures en mètres, un groupe par articulation. */
const FILLES=new Set('Léna Inès Clara Anna Jade Zoé Rose Alice Lina Emma Léonie Lisa Nolwenn Enora Marie Julie Sarah Camille Manon Chloé'.split(' '));
function graine(txt){let h=2166136261;for(const c of String(txt)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}
 return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* qui : {nom, age, club, maillot} ; maillot = clé commune aux deux joueurs d'une doublette */
function allure(qui){
 if(qui.graine)return fantaisie(qui);
 const r=graine(qui.nom+'|'+(qui.id??'')),un=l=>l[Math.floor(r()*l.length)],age=qui.age||22+Math.floor(r()*45);
 const femme=FILLES.has(qui.nom.split(' ')[0]),peau=un(['#e2ac8a','#d99f7c','#e8b898','#cf9470','#c58b68','#a86f4c','#7d4f35','#5d3927','#dba680','#e0a987']);
 const fonce=['#a86f4c','#7d4f35','#5d3927'].includes(peau),teintes=fonce?['#17110e','#241813','#120d0b']:['#2a1b13','#4a2f1d','#6d4526','#9a6a35','#c79a55','#8f3f1c','#1b1411'];
 let cheveux=un(teintes);const gris=r();if(age>62)cheveux=gris<.6?'#d8d5cf':'#a9a6a1';else if(age>48&&gris<.6)cheveux='#7f7a74';
 const coupe=femme?un(['queue','long','chignon','carre','long','queue']):age>50?un(['couronne','court','rase','couronne','court']):un(['court','volume','rase','court','volume','meche']);
 const m=graine('maillot'+(qui.maillot??qui.nom)),mu=l=>l[Math.floor(m()*l.length)];
 const [fond,trait,bord]=mu([['#203961','#ffcf44','#ffcf44'],['#a51f2b','#ffffff','#ffffff'],['#f3f1ea','#1c2f55','#1c2f55'],['#17633f','#f4e9c8','#f4e9c8'],['#1b1d22','#e8531f','#e8531f'],['#f0b429','#1d2430','#1d2430'],['#5a2a6e','#f1d8ff','#f1d8ff'],['#1f87a8','#ffffff','#0e3f52'],['#7b1734','#7fc4e8','#7fc4e8'],['#e2622b','#fff3df','#1f2a3a'],['#3d4a3a','#d8c48c','#d8c48c'],['#cfd6dc','#c4212f','#c4212f']]);
 return {nom:qui.nom,club:qui.club||'',age,femme,peau,cheveux,coupe,fond,trait,bord,motif:mu(['bande','raies','verticales','moitie','echarpe','epaules','uni']),numero:1+Math.floor(r()*98),
  yeux:fonce?'#2b1a10':un(['#4a2f1b','#3b5d7a','#4f6b45','#5b3a20','#6a8296']),
  barbe:femme||age<20?0:un([0,0,1,1,2,2,3]),lunettes:r()<(age>50?.5:.2),
  tete:un(['','','','casquette','beret','','casquette','']),couvre:un(['#22262e','#a51f2b','#203961','#e9e4d6','#40503a']),
  bas:un(['#486684','#2f435c','#22252b','#a88f68','#6b7178','#39506b']),short:r()<.3,chaussure:un(['#f5f3ed','#24272d','#b8322b','#e8e2d2','#2f5d8c']),
  taille:(femme?.95:1)*(.965+.085*r()),gros:femme?r()*.55:Math.min(1,r()*.75+(age>45?.25:0))};
}
/* Le générateur : une graine de quelques lettres suffit à refaire exactement le même personnage, ici ou chez l'adversaire. */
const nouvelleGraine=()=>Array.from({length:8},()=>'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*32)]).join('');
const graineSure=g=>typeof g==='string'&&/^[a-z0-9]{4,12}$/.test(g)?g:null;
function fantaisie(qui){
 const x=graine('perso|'+qui.graine),un=l=>l[Math.floor(x()*l.length)],chance=p=>x()<p;
 const L=allure({nom:'p'+qui.graine,age:16+Math.floor(x()*62),club:qui.club});L.nom=qui.nom||'Joueur';L.femme=chance(.5);
 let r=0;const rare=(p,n,f)=>{if(chance(p)){f();r+=n}};
 L.coupe=un(L.femme?['queue','long','chignon','carre','court','volume']:['court','volume','rase','couronne','meche','court','queue','long']);
 L.taille=(L.femme?.95:1)*(.90+.16*x());L.gros=chance(.25)?.9+x()*.7:x()*.7;L.tete='';if(L.femme)L.barbe=0;else L.barbe=un([0,0,1,2,3]);
 if(chance(.30))L.tete=un(['casquette','beret','casquette','paille']);
 rare(.24,1,()=>L.cheveux=un(['#e23b8f','#2f7de0','#37b35a','#8a45d6','#ff7a1a','#e8e24a','#25c4c9']));
 rare(.13,1,()=>{L.coupe='crete';L.tete=''});rare(.10,1,()=>{L.coupe='afro';L.tete=''});
 rare(.12,1,()=>L.barbe=4);rare(.08,1,()=>L.barbe=5);
 rare(.15,1,()=>L.lunettes='soleil');rare(.08,2,()=>L.nezRouge=true);
 rare(.17,2,()=>{L.tete=un(['couronne','toque','fete','viking']);if(L.coupe==='crete'||L.coupe==='afro')L.coupe='court'});
 rare(.12,1,()=>L.crane=1.22+x()*.22);rare(.05,3,()=>L.peau=un(['#79b85f','#6f9fdb','#b57fd6','#d9574a']));rare(.08,1,()=>L.taille*=un([.80,1.13]));
 if(chance(.35))L.motif=un(['pois','damier','coeur']);
 L.niveau=[0,1,2,2,3][r]??4;L.rang=['Classique','Sympa','Rare','Épique','Légendaire'][L.niveau];
 L.surnom=un('Dédé Jojo Momo Kiki Lulu Gégé Riri Zaza Nono Titi Mimi Fanfan Bébert Coco Loulou Pépé Mamie Tonton Toto Doudou'.split(' '))+' '+un(['la Roulette','la Cloche','Main de Fonte','le Carreau','Gros Bras','Tout Mou','l’Hermine','la Bolée','du Bocage','Sans Pitié','la Rafale','Galette','Caramel','le Planté','Beurre Salé','le Menhir','Pleine Herbe','la Fusée','Kouign-Amann','Pied de Biche','le Maître','Tremblote']);
 return L}
/* Photo du personnage sur fond transparent, prise dans un petit rendu jetable. */
function photoJoueur(T,qui,w,h,joie=0,tour=.25){
 let r;try{r=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){return ''}
 const s=new T.Scene();lumierePhoto(T,s);r.setPixelRatio(1);r.setSize(w,h,false);
 const j=joueurTerrain(T,s);j.habille(qui);j.show(true);for(let i=0;i<30;i++)j.update(.05,0,0,tour,0,0,0);j.fete(joie);
 const c=new T.PerspectiveCamera(22,w/h,.1,30),H=joie?2.25:2.02,d=Math.max(H,.95*h/w)/2/Math.tan(11*Math.PI/180);c.position.set(0,H/2+.15,d+.2);c.lookAt(0,H/2-.05,0);r.render(s,c);
 const url=r.domElement.toDataURL('image/png');r.dispose();r.forceContextLoss();return url}
function lumierePhoto(T,s){s.add(new T.HemisphereLight('#e4efff','#4a5a40',1.9));const a=new T.DirectionalLight('#ffe9c4',2.6),b=new T.DirectionalLight('#9fc0ff',1.4);a.position.set(2,3,3);b.position.set(-3,2,-2);s.add(a,b)}
/* Le corps : maillage et variantes CC0 du projet MakeHuman, stylisés, habillés et rangés dans humain.bin (voir outils/humain). */
window.Humain=(()=>{
 const ici=(document.currentScript&&document.currentScript.src||location.href).replace(/[^/]*$/,''),H={d:null,masques:[]};
 const image=n=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=ici+n});
 H.pret=Promise.all([fetch(ici+'humain.bin').then(r=>{if(!r.ok)throw Error('humain');return r.arrayBuffer()}),image('visage-a.webp'),image('visage-b.webp')]).then(([b,m0,m1])=>{
  const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,K={i2:Int16Array,u2:Uint16Array,i1:Int8Array,u1:Uint8Array},lire=([a,l,t])=>new K[t](b,o+a,l);
  h.pos=Float32Array.from(lire(h.pos),v=>v*h.ech);h.uv=Float32Array.from(lire(h.uv),v=>v/65535*1.5);
  for(const k of['ao','skI','skW','paires'])h[k]=lire(h[k]);for(const k in h.idx)h.idx[k]=lire(h.idx[k]);
  for(const k in h.var)h.var[k].t=h.var[k].t.map(([a,l])=>[a*3,lire(l)]);
  H.masques=[m0,m1];H.d=h;return H});
 H.pret.catch(()=>{});
 return H})();
function joueurTerrain(T,sc,charger=()=>{}){
 const PI=Math.PI,lerp=(a,b,t)=>a+(b-a)*t,borne=(x,a,b)=>Math.max(a,Math.min(b,x)),D=window.Humain.d;
 let restes=[];const garde=o=>(restes.push(o),o);
 /* Un volume = des anneaux empilés, arrondis entre eux. rangs : [hauteur, demi-largeur, demi-profondeur, décalage avant] */
 function lisse(rangs,n){const s=[];for(let j=0;j<rangs.length-1;j++){const [p,a,b,q]=[rangs[Math.max(0,j-1)],rangs[j],rangs[j+1],rangs[Math.min(rangs.length-1,j+2)]];
  for(let k=0;k<n;k++){const t=k/n;s.push([0,1,2,3].map(i=>{const A=a[i]||0,B=b[i]||0,P=p[i]||0,Q=q[i]||0;
   if(!i)return lerp(A,B,t);const v=.5*(2*A+(B-P)*t+(2*P-5*A+4*B-Q)*t*t+(3*A-P-3*B+Q)*t*t*t);return i<3?Math.max(0,v):v}))}}
  s.push([0,1,2,3].map(i=>rangs.at(-1)[i]||0));return s}
 function atelier(N=20){
  const pos=[],rgb=[],uv=[],idx=[],coutures=[];
  function grille(col,L,f){const c=new T.Color(col),base=pos.length/3;
   for(let j=0;j<=L;j++)for(let i=0;i<=N;i++){const a=(i/N*2-1)*PI,[x,y,z,v=j/L]=f(j,a);pos.push(x,y,z);rgb.push(c.r,c.g,c.b);uv.push(i/N,v);
    if(j&&i){const k=base+j*(N+1)+i;idx.push(k-N-2,k-N-1,k-1,k-1,k-N-1,k)}
    if(i===N)coutures.push([pos.length/3-1,pos.length/3-1-N])}}
  const forme=(col,rangs,x=0,z=0,n=3)=>{const s=lisse(rangs,n),h0=s[0][0],h1=s.at(-1)[0];grille(col,s.length-1,(j,a)=>[x+s[j][1]*Math.sin(a),s[j][0],z+s[j][3]+s[j][2]*Math.cos(a),(s[j][0]-h0)/(h1-h0)])};
  const boule=(col,x,y,z,w,h,d)=>grille(col,8,(j,a)=>{const b=j*PI/8;return[x+w*Math.sin(b)*Math.sin(a),y-h*Math.cos(b),z+d*Math.sin(b)*Math.cos(a)]});
  const tige=(col,P)=>grille(col,P.length+1,(j,a)=>{const e=j===0||j>P.length,p=P[borne(j-1,0,P.length-1)],r=e?0:p[3],up=P[0][1]>P.at(-1)[1];return[p[0]+r*Math.sin(up?-a:a),p[1]+(e?(j?1:-1)*(up?-1:1)*p[3]*.6:0),p[2]+r*Math.cos(a)]});
  function maille(parent,mat){const g=garde(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
   const n=g.attributes.normal,v=new T.Vector3(),w=new T.Vector3();for(const [i,j] of coutures){v.fromBufferAttribute(n,i).add(w.fromBufferAttribute(n,j)).normalize();n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(j,v.x,v.y,v.z)}
   const o=new T.Mesh(g,mat);parent.add(o);return o}
  return {plein:()=>idx.length>0,grille,forme,boule,tige,maille,N}
 }
 const toile=(w,h,dessin)=>{const c=document.createElement('canvas');c.width=w;c.height=h;dessin(c.getContext('2d'),w,h);const t=garde(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
 const simple=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}),peauM=new T.MeshStandardMaterial({vertexColors:true,roughness:.56}),poilM=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide}),lunette=new T.MeshStandardMaterial({color:'#15171b',roughness:.3}),verre=new T.MeshStandardMaterial({color:'#0a0c10',roughness:.12,metalness:.2});
 const tissu=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide}),oeilM=new T.MeshStandardMaterial({roughness:.22});
 /* Peau du visage : une seule paire de masques pour tout le monde, les couleurs sont données à la carte graphique. */
 const masque=i=>{const t=new T.Texture(window.Humain.masques[i]);t.anisotropy=4;t.needsUpdate=true;charger(t);return t};
 const teint={mA:{value:masque(0)},mB:{value:masque(1)},cL:{value:new T.Color()},cS:{value:new T.Color()},cP:{value:new T.Color()},kP:{value:0},kL:{value:.5}};
 const visage=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,side:T.DoubleSide});visage.defines={USE_UV:''};
 visage.onBeforeCompile=s=>{Object.assign(s.uniforms,teint);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D mA,mB;uniform vec3 cL,cS,cP;uniform float kP,kL;').replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 a=texture2D(mA,vUv).rgb,b=texture2D(mB,vUv).rgb,c=diffuseColor.rgb;
  c*=.95+.10*b.b;c=mix(c,c*vec3(1.12,.60,.52),b.g*.55);c=mix(c,cL,a.r*kL);c=mix(c,cP,b.r*kP);c=mix(c,cS,a.g*.92);c=mix(c,vec3(.03,.017,.012),a.b*.80);diffuseColor.rgb=c;}`)};
 visage.customProgramCacheKey=()=>'visage3';
 const nuance=(c,k)=>{const q=new T.Color(c);q.lerp(new T.Color(k<0?'#000':'#fff'),Math.abs(k));return '#'+q.getHexString()};
 /* Crâne : largeur, profondeur et décalage à chaque hauteur */
 const CRANE=[[-.014,0,0,.040],[-.011,.026,.024,.044],[.004,.045,.050,.032],[.030,.058,.070,.018],[.060,.066,.083,.009],[.100,.073,.092,.003],[.140,.075,.095,-.002],[.172,.067,.085,-.005],[.196,.047,.060,-.006],[.208,.024,.031,-.006],[.212,0,0,-.006]],FIN=lisse(CRANE,6);
 const crane=h=>{h=borne(h,FIN[0][0],FIN.at(-1)[0]);let j=1;while(j<FIN.length-1&&FIN[j][0]<h)j++;const a=FIN[j-1],b=FIN[j],t=(h-a[0])/(b[0]-a[0]||1);return[1,2,3].map(i=>lerp(a[i],b[i],t))};
 const BANDE=248;
 function maillot(L){return toile(1024,512,(k,w,h)=>{
  k.fillStyle=L.fond;k.fillRect(0,0,w,h);k.fillStyle=L.trait;const f=L.motif;
  if(f==='bande'){k.fillRect(0,BANDE-43,w,86)}
  if(f==='raies')for(let y=60;y<h;y+=58)k.fillRect(0,y,w,22);
  if(f==='verticales')for(let x=0;x<w;x+=128)k.fillRect(x+32,0,64,h);
  if(f==='moitie')k.fillRect(512,0,512,h);
  if(f==='echarpe')for(const d of [0,-1024,512,-512]){k.beginPath();k.moveTo(330+d,60);k.lineTo(430+d,60);k.lineTo(720+d,h);k.lineTo(620+d,h);k.fill()}
  if(f==='epaules')k.fillRect(0,0,w,150);
  if(f==='pois')for(let y=0;y<10;y++)for(let x=0;x<16;x++){k.beginPath();k.arc(x*64+(y%2)*32,y*56,13,0,7);k.fill()}
  if(f==='damier')for(let y=0;y<8;y++)for(let x=0;x<16;x++)if((x+y)%2)k.fillRect(x*64,y*64,64,64);
  if(f==='coeur'){k.beginPath();k.moveTo(512,390);k.bezierCurveTo(330,250,420,130,512,215);k.bezierCurveTo(604,130,694,250,512,390);k.fill()}
  k.fillStyle=L.bord;k.fillRect(0,h-16,w,16);
  const mot=(t,x,y,s,l)=>{if(!t)return;k.font='800 '+s+'px "Barlow Condensed",sans-serif';k.textAlign='center';k.textBaseline='middle';k.lineJoin='round';k.lineWidth=s*.24;const inv=f==='bande'&&y===BANDE;k.strokeStyle=inv?L.trait:L.fond;k.strokeText(t,x,y,l);k.fillStyle=inv?L.fond:L.trait;k.fillText(t,x,y,l)};
  mot((L.club||'Palet').toUpperCase(),512,BANDE,56,230);
  for(const x of [0,w]){mot(L.nom.split(' ').at(-1).toUpperCase(),x,142,50,250);mot(String(L.numero),x,262,150,220)}
  const g=k.createLinearGradient(0,h*.55,0,h);g.addColorStop(0,'#0000');g.addColorStop(1,'#0003');k.fillStyle=g;k.fillRect(0,0,w,h)})}


 /* Œil : blanc, iris, pupille, reflet */
 const regard=c=>toile(512,256,(k,w,h)=>{k.fillStyle='#f1ede6';k.fillRect(0,0,w,h);const x=128,y=128;let g=k.createLinearGradient(0,70,0,190);g.addColorStop(0,'#5a4640cc');g.addColorStop(.42,'#5a464000');k.fillStyle=g;k.fillRect(0,0,256,h);
  k.fillStyle=nuance(c,-.62);k.beginPath();k.arc(x,y,41,0,7);k.fill();g=k.createRadialGradient(x,y+12,4,x,y,38);g.addColorStop(0,nuance(c,.42));g.addColorStop(.6,c);g.addColorStop(1,nuance(c,-.35));k.fillStyle=g;k.beginPath();k.arc(x,y,37,0,7);k.fill();
  k.strokeStyle=nuance(c,.5)+'55';k.lineWidth=1.5;for(let i=0;i<34;i++){const a=i*PI/17;k.beginPath();k.moveTo(x+19*Math.cos(a),y+19*Math.sin(a));k.lineTo(x+33*Math.cos(a),y+33*Math.sin(a));k.stroke()}
  k.fillStyle='#070506';k.beginPath();k.arc(x,y,17,0,7);k.fill();k.fillStyle='#ffffff';k.beginPath();k.arc(x+13,y-14,7.5,0,7);k.fill();k.fillStyle='#ffffff88';k.beginPath();k.arc(x-12,y+13,4,0,7);k.fill()});
 const boulet=new T.SphereGeometry(1,24,16);

 const actor=new T.Group();actor.name='Adversaire';sc.add(actor);
 const os=(p)=>{const b=new T.Bone();p.add(b);return b};
 const bassin=os(actor),body=os(actor),head=os(body);
 const sides=[-1,1].map(a=>{const arm=os(body),fore=os(arm),thigh=os(actor),shin=os(thigh),foot=os(shin);return {a,arm,fore,thigh,shin,foot}});
 const arm=sides[1],palm=new T.Object3D();arm.fore.add(palm);
 const [g,d]=sides.slice().reverse(),liste=[bassin,body,head,d.arm,d.fore,d.thigh,d.shin,d.foot,g.arm,g.fore,g.thigh,g.shin,g.foot];
 const tenues=new Map();let cle='',S=1,LJ=.86,HP=.936,PIED=.072,peauFace=null,yeux=[],mor=0;
 const neutre=new T.Matrix4();
 function applique(v){
  S=v.S;LJ=v.LJ;HP=v.HP;PIED=v.PIED;head.scale.setScalar(v.crane);if(!tissu.map!==!v.maillot)tissu.needsUpdate=true;tissu.map=v.maillot;if(!oeilM.map)oeilM.needsUpdate=true;oeilM.map=v.oeil;
  teint.cL.value.set(v.teint[0]);teint.cS.value.set(v.teint[1]);teint.cP.value.set(v.teint[2]);teint.kP.value=v.teint[3];teint.kL.value=v.teint[4];
  liste.forEach((b,i)=>b.position.copy(v.os[i]));palm.position.copy(v.paume);for(const [p,o] of v.pieces)p.add(o);peauFace=v.face;yeux=v.yeux}
 function habille(qui){
  const c=JSON.stringify([qui.graine,qui.nom,qui.id,qui.club,qui.maillot,qui.age]);if(c===cle)return;
  if(cle&&tenues.has(cle))for(const [p,o] of tenues.get(cle).pieces)p.remove(o);cle=c;
  // Garde-robe : un joueur déjà vu se rhabille sans rien recalculer.
  const vu=tenues.get(c);if(vu){tenues.delete(c);tenues.set(c,vu);applique(vu);return}
  while(tenues.size>=5){const [k,v]=tenues.entries().next().value;for(const o of v.restes)o.dispose();tenues.delete(k)}
  restes=[];
  const L=allure(qui),{peau,femme}=L,al=graine('morpho|'+(qui.graine||qui.nom)+'|'+(qui.id??'')),X=femme?'F':'M';
  /* ---- le corps : base + variantes pesées ---- */
  const P=new Float32Array(D.pos),JO={};for(const k in D.joints)JO[k]=new T.Vector3(...D.joints[k]);
  const mets=(k,w)=>{const v=D.var[k];if(!v||!w)return;const e=v.e*w;for(const [a,l] of v.t)for(let i=0;i<l.length;i++)P[a+i]+=l[i]*e;for(const j in v.j)JO[j].addScaledVector(new T.Vector3(...v.j[j]),w)};
  if(femme)mets('femme',1);
  const gr=L.gros;mets('minc'+X,Math.max(0,.42-gr)*1.9);mets('gros'+X,Math.max(0,gr-.38)*1.45);
  mets('vieux'+X,borne((L.age-46)/38,0,.72));
  const fonce=new T.Color(peau).getHSL({}).l<.40;mets((fonce?'afr':'eur')+X,.35+.55*al());
  const tir=(k,m)=>mets(k,(al()*1.7-.55)*m*(femme?.62:1));const nez=['nezLong','nezRond','nezFin'][Math.floor(al()*3)];mets(nez,.35+.75*al());for(const k of['machoire','ovale','rond','menton','bouche','oreilles','joues'])tir(k,1);
  /* ---- normales de l'ensemble, coutures soudées ---- */
  const I=D.idx,haut=['torse','manche','col','bordManche','bordBas'],jambes=L.short?['short','mollet','chaussette']:['pantalon'],chau=Object.keys(I).filter(k=>k.startsWith('ch_')),tout=['tete','peauBras',...haut,...jambes,...chau],N=new Float32Array(P.length);
  for(const k of tout){const l=I[k];for(let i=0;i<l.length;i+=3){const a=l[i]*3,b=l[i+1]*3,q=l[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[q]-P[a],vy=P[q+1]-P[a+1],vz=P[q+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const o of[a,b,q]){N[o]+=nx;N[o+1]+=ny;N[o+2]+=nz}}}
  for(let i=0;i<D.paires.length;i+=2){const a=D.paires[i]*3,b=D.paires[i+1]*3;for(let q=0;q<3;q++)N[a+q]=N[b+q]=N[a+q]+N[b+q]}
  for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}
  /* ---- squelette ---- */
  const V=(k)=>JO[k].clone(),dif=(a,b)=>V(a).sub(JO[b]);
  const po=[new T.Vector3(),new T.Vector3(),V('tete'),...['D','G'].flatMap(s=>[V('bras'+s),dif('avant'+s,'bras'+s),V('cuisse'+s),dif('tibia'+s,'cuisse'+s),dif('pied'+s,'tibia'+s)])];
  const abs=[new T.Vector3(),new T.Vector3(),V('tete'),...['D','G'].flatMap(s=>['bras','avant','cuisse','tibia','pied'].map(k=>V(k+s)))];
  const squel=garde(new T.Skeleton(liste,abs.map(p=>new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z))));
  /* ---- pièces colorées ---- */
  const pieces=[],col=new T.Color(),ombre=new T.Color();
  function habit(noms,mat,morph){
   const p=[],n=[],u=[],q=[],si=[],sw=[],ix=[],or=[];
   for(const [k,couleur,chaud] of noms){const l=I[k],m=new Map();col.set(couleur);for(let i=0;i<l.length;i++){const v=l[i];let j=m.get(v);if(j===undefined){j=or.length;m.set(v,j);or.push(v);p.push(P[v*3],P[v*3+1],P[v*3+2]);n.push(N[v*3],N[v*3+1],N[v*3+2]);u.push(D.uv[v*2],D.uv[v*2+1]);
     const a=D.ao[v]/255,s=.30+.70*a;q.push(col.r*(chaud?.42+.58*a:s),col.g*(chaud?.27+.73*a:s),col.b*(chaud?.22+.78*a:s));for(let z=0;z<4;z++){si.push(D.skI[v*4+z]);sw.push(D.skW[v*4+z]/255)}}ix.push(j)}}
   const g=garde(new T.BufferGeometry()),F=(k,a,t)=>g.setAttribute(k,new T.Float32BufferAttribute(a,t));F('position',p,3);F('normal',n,3);F('uv',u,2);F('color',q,3);F('skinWeight',sw,4);g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setIndex(ix);
   if(morph){g.morphTargetsRelative=true;g.morphAttributes.position=morph.map(k=>{const a=new Float32Array(p.length),v=D.var[k];for(const [b,l] of v.t)or.forEach((s,i)=>{for(let z=0;z<3;z++){const o=s*3+z-b;if(o>=0&&o<l.length)a[i*3+z]=l[o]*v.e}});return new T.BufferAttribute(a,3)})}
   const o=new T.SkinnedMesh(g,mat);o.frustumCulled=false;o.bind(squel,neutre);pieces.push([actor,o]);return o}
  const mEp=L.motif==='epaules'||L.motif==='moitie',peauS=peau,sem=L.chaussure==='#f5f3ed'?'#d9d7d0':'#f3f2ee',bande=L.chaussure==='#24272d'?'#e9e9e6':nuance(L.chaussure,-.45);
  const face=habit([['tete',peauS,1]],visage,['clin','sourire']);habit([['peauBras',peauS,1],...(L.short?[['mollet',peauS,1]]:[])],peauM);
  habit([['torse','#ffffff']],tissu);
  habit([['manche',mEp?L.trait:L.fond],['col',L.bord],['bordManche',L.bord],['bordBas',L.bord],...(L.short?[['short',L.bas],['chaussette','#f1efe9']]:[['pantalon',L.bas]]),['ch_tige',L.chaussure],['ch_semelle',sem],['ch_bande',bande],['ch_langue',nuance(L.chaussure,-.18)],['ch_lacet',L.chaussure==='#f5f3ed'?'#3a3f47':'#f6f5f1']],simple);
  /* ---- tête : relevé du crâne pour poser cheveux, barbe et chapeaux ---- */
  const [CA,CE,ctr]=D.crane,o0=D.deb.crane*3,T0=JO.tete,CT=new T.Vector3(...ctr).sub(new T.Vector3(...D.joints.tete)),G=(i,j,z)=>P[o0+(j*(CA+1)+i)*3+z]-T0.getComponent(z);
  const surf=(a,el)=>{a=((a+PI)%(2*PI)+2*PI)%(2*PI);const x=a/(2*PI)*CA,y=borne((el+62)/152*CE,0,CE-.001),i=Math.min(CA-1,x|0),j=y|0,u=x-i,v=y-j;return[0,1,2].map(z=>lerp(lerp(G(i,j,z),G(i+1,j,z),u),lerp(G(i,j+1,z),G(i+1,j+1,z),u),v))};
  const dehors=(a,el)=>{const e=el*PI/180;return[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)]};
  const C=L.cheveux,cp=L.coupe,chapeau=L.tete,h=graine('meches|'+(qui.graine||qui.nom)),al2=(a,b)=>a+(b-a)*h();
  let k=atelier(8);const rgb0=new T.Color(C);
  const teinteM=()=>'#'+rgb0.clone().offsetHSL(0,0,0).multiplyScalar(al2(.72,1.22)).getHexString();
  /* Une mèche : ruban bombé qui suit une liste de points [position, dehors, largeur, épaisseur] */
  function meche(pts,c=teinteM()){const n=pts.length-1,v=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],u=a=>{const l=Math.hypot(...a)||1;return a.map(q=>q/l)};
   k.grille(c,n,(j,a)=>{const [p,o,w,e]=pts[j],t=u(v(pts[Math.min(n,j+1)][0],pts[Math.max(0,j-1)][0])),s=u(x(t,o)),m=u(x(s,t)),A=Math.sin(a),B=Math.cos(a);return[0,1,2].map(q=>p[q]-s[q]*w*A+m[q]*e*B)})}
  /* sur le crâne : de (a0,e0) à (a1,e1), en se soulevant de h0 à h1 */
  const surTete=(a0,e0,a1,e1,h0,h1,w,ep,bosse=0,n=6)=>{const l=[];for(let i=0;i<=n;i++){const t=i/n,a=lerp(a0,a1,t),e=lerp(e0,e1,t),s=surf(a,e),d=dehors(a,e),r=lerp(h0,h1,t)+bosse*Math.sin(PI*t),f=Math.sin(PI*Math.min(1,.16+t*.84))**.6*(i===n?.12:1);l.push([s.map((q,z)=>q+d[z]*r),d,w*f,ep*(.35+.65*f)])}return l};
  const inter=(l,x)=>{for(let i=1;i<l.length;i++)if(x<=l[i][0])return lerp(l[i-1][1],l[i][1],(x-l[i-1][0])/(l[i][0]-l[i-1][0]));return l.at(-1)[1]};
  const recul=!femme&&L.age>40?borne((L.age-40)*.35,0,12):0,front=[[0,27+recul],[.45,27+recul*1.5],[.80,19+recul],[1.08,2],[1.32,-9],[1.52,9],[1.80,10],[2.05,-14],[2.5,-34],[PI,-38]],bord=a=>inter(front,Math.abs(a));
  const calotte=(ep,c,bas=bord,haut=()=>89.5,bruit=0)=>{const M=14,g=atelier(48);g.grille(c,M,(j,a)=>{const t=j/M,e=lerp(bas(a),haut(a),t),s=surf(a,e),d=dehors(a,e),r=ep*Math.min(1,t*6+.10)+(bruit?bruit*(Math.sin(a*11+e*.31)*Math.sin(e*.23-a*4)):0)*Math.min(1,t*4);return s.map((q,z)=>q+d[z]*r)});ajoute(g,poilM)};
  function ajoute(g,mat,parent=head){const o=g.maille(parent,mat);parent.remove(o);pieces.push([parent,o]);return o}
  const sombre='#'+rgb0.clone().multiplyScalar(.62).getHexString(),cote=()=>h()<.5?-1:1;
  /* rangées de mèches qui tombent du sommet vers la bordure */
  const tombe=(H,larg,ep,rangs=4,par=15,max=PI,min=0,ondule=.16)=>{for(let r=rangs-1;r>=0;r--)for(let i=0;i<par;i++){const a=((i+(r%2)*.5)/par*2-1)*PI+al2(-.06,.06);if(Math.abs(a)>max||Math.abs(a)<min)continue;const u=r/(rangs-1),b=bord(a),cot=1-.62*Math.sin(Math.min(1,Math.abs(a)/1.5)*PI/2)*u,basE=lerp(b+(80-b)*.36,b-2,u)+al2(-3,3),hautE=Math.min(84,basE+lerp(52,40,u)),tw=al2(-ondule,ondule)+.16*Math.sign(a||1),z=H*cot;meche(surTete(a,hautE,a+tw,basE,z*.62,z*lerp(.55,.12,u),larg*al2(.7,1.15),ep*lerp(1,.7,u),z*.42,7))}};
  const sousChapeau=!!chapeau;
  if(cp==='couronne'){calotte(.006,sombre,bord,a=>inter([[0,28],[1.0,20],[1.4,26],[PI,34]],Math.abs(a)));for(let i=0;i<34;i++){const a=(i%2?1:-1)*al2(1.12,PI),b=bord(a),e=al2(b+12,inter([[1,18],[1.4,28],[PI,36]],Math.abs(a)));meche(surTete(a,e,a+al2(.02,.16)*Math.sign(a),Math.max(b-2,e-26),.005,.007,.015,.006,.004))}}
  else if(cp==='rase'||cp==='crete'){calotte(.0022,'#'+new T.Color(peau).lerp(rgb0,.72).getHexString())}
  else if(cp==='afro'&&!sousChapeau){calotte(.066,sombre,a=>bord(a)+3,undefined,.004);for(let i=0;i<150;i++){const a=al2(-PI,PI),e=Math.asin(al2(-.45,1))*180/PI;if(e<bord(a)+8)continue;const s=surf(a,e),dd=dehors(a,e),r=.060*Math.min(1,(e-bord(a))/22);k.boule(teinteM(),s[0]+dd[0]*r,s[1]+dd[1]*r,s[2]+dd[2]*r,.021,.021,.021)}}
  else{
   const plat=sousChapeau,HH=plat?.004:({court:.010,volume:.022,meche:.014,long:.013,carre:.014,queue:.007,chignon:.007,afro:.012})[cp];calotte(plat?.004:HH*.62,sombre);
   if(cp==='queue'||cp==='chignon'){ // tirés vers l'attache
    const ta=PI,te=cp==='queue'?30:58;for(let i=0;i<46;i++){const a=(i/46*2-1)*PI,b=bord(a),v=a<0?-ta:ta;meche(surTete(a+al2(-.04,.04),b-1,lerp(a,v,.86),lerp(b,te,.93),.004,.012,.017,.0065,plat?.001:.006,7))}
    const s=surf(PI,te),dd=dehors(PI,te),at=s.map((q,z)=>q+dd[z]*.016);
    if(cp==='queue'){k.boule(L.trait,at[0],at[1],at[2],.017,.017,.013);for(let i=0;i<16;i++){const an=i/16*2*PI,r=.013,ox=Math.cos(an)*r,oy=Math.sin(an)*r,lo=al2(.20,.27),l=[];for(let j=0;j<=8;j++){const t=j/8,g=Math.sin(PI*Math.min(1,t*.9+.1))**.6;l.push([[at[0]+ox*(1+1.5*g)+.012*Math.sin(t*4+i),at[1]+oy*(1+.7*g)+.022*Math.sin(t*2.4)-lo*t**1.35,at[2]-.012-.055*Math.sin(Math.min(1,t*1.5)*PI/2)+.018*t*t],[ox*40,oy*40,-.6],.013*(j===8?.12:g),.008*g])}meche(l)}}
    else for(let i=0;i<20;i++){const an=i/20*PI*2,l=[];for(let j=0;j<=6;j++){const t=j/6,u=an+t*2.1,ph=(t-.5)*2.3,R=.040;const x=R*Math.cos(ph)*Math.cos(u),y=R*Math.cos(ph)*Math.sin(u),z=R*.85*Math.sin(ph),p=[at[0]+x,at[1]+.016+y*.8+z*.55,at[2]-.018-z*.8+y*.35];l.push([p,[x,y,z],.012*Math.sin(PI*(.12+t*.76)),.007])}meche(l)}
   }else{
    tombe(HH,.0145,.0062,plat?3:5,cp==='court'?26:23,PI,plat?1.0:0);
    if(!plat&&cp==='court'){const s=h()<.5?-1:1;for(let q=0;q<2;q++)for(let i=0;i<14;i++){const a=(i-6.5)*.135,b=bord(a);meche(surTete(a+al2(-.04,.04),b+1+q*11,a*.8+s*.16+al2(-.08,.08),b+30+q*12,.003,.016-.003*q,.0125,.0068,.010))}}
    if(!plat&&cp==='volume'){const s=h()<.5?-1:1;for(let q=0;q<3;q++)for(let i=0;i<15;i++){const a=(i-7)*.135+q*.05,b=bord(a);meche(surTete(a,b+1+q*12,a*.62+s*.30+al2(-.06,.06),b+44+q*12,.004,.028,.0155,.0088,.030-.007*q+al2(-.004,.004),8))}}
    if(!plat&&(cp==='meche'||cp==='long'||cp==='carre')){const s=h()<.5?-1:1;for(let i=0;i<19;i++){const t=i/18;meche(surTete(s*-.42+al2(-.05,.05),lerp(74,34,t),s*lerp(1.28,.62,t),lerp(13,21,t)-al2(0,5),.010,.007,.0145,.0065,.018,8))}for(let i=0;i<12;i++){const t=i/11;meche(surTete(s*-.44,lerp(74,36,t),s*-lerp(1.35,.95,t),lerp(4,16,t),.010,.006,.0140,.0062,.011,7))}}
   }
   if(cp==='long'||cp==='carre'){const bas=cp==='long'?-.150:-.022;for(let q=0;q<2;q++)for(let i=0;i<23;i++){const a=lerp(1.28,2*PI-1.28,i/22)+al2(-.03,.03),s0=surf(a,14),dd=dehors(a,0),fin=bas+al2(-.018,.012)-q*.012,l=[];for(let j=0;j<=8;j++){const t=j/8,y=lerp(s0[1],fin,t),e=.012+.010*q+.014*Math.sin(PI*t)-(cp==='carre'?.020*t**3:.004*t),el=lerp(14,-34,Math.min(1,t*1.4)),s=surf(a,Math.max(el,Math.abs(a-PI)<1?-20:-4)),x=lerp(s0[0],s[0],.4),z=lerp(s0[2],s[2],.3),av=Math.abs(a-PI)>1.45?.010*t:0;l.push([[x+dd[0]*e+.004*Math.sin(t*5+i),y,z+dd[2]*e+av],[dd[0],.1,dd[2]],.021*Math.sin(PI*Math.min(1,.30+t*.64))**.7*(j===8?.25:1),.0085])}meche(l)}}
  }
  if(cp==='crete')for(let r=0;r<13;r++)for(const q of[-1,0,1]){const e=lerp(24,206,r/12),a=e>90?PI:0,el=e>90?180-e:e,s=surf(a,el),dd=dehors(a,el),H=(.050+.050*Math.sin(PI*(r+1.5)/14))*(q?.86:1),l=[];for(let j=0;j<=5;j++){const t=j/5;l.push([[q*.009*(1-t)+s[0],s[1]+dd[1]*H*t+.010*t*t,s[2]+dd[2]*H*t-.020*t*t],[q||.3,.1,.1],.019*(1-t*.82),.010*(1-t*.8)])}meche(l)}
  // Barbe et moustache
  const bb=L.barbe,rep=D.rep,yB=rep.bouche-D.joints.tete[1],surY=(a,y)=>{let lo=-62,hi=30;for(let i=0;i<14;i++){const m=(lo+hi)/2;surf(a,m)[1]<y?lo=m:hi=m}return(lo+hi)/2};
  const poilA=(a0,y0,a1,y1,H,w,e,plus=0,n=5)=>{const l=[];for(let i=0;i<=n;i++){const t=i/n,a=lerp(a0,a1,t),y=lerp(y0,y1,t),el=surY(a,y),s=surf(a,el),dd=dehors(a,el),f=Math.sin(PI*Math.min(1,.2+t*.8))**.6*(i===n?.15:1);l.push([[s[0]+dd[0]*H,s[1]-plus*t*t,s[2]+dd[2]*H+.003*t],dd,w*f,e*f])}return l};
  if(bb===3||bb===5){const lg=bb===5?.17:.020;for(let r=0;r<3;r++)for(let i=0;i<29;i++){const a=(i/28*2-1)*1.36+al2(-.03,.03),q=Math.abs(a),yh=inter([[0,yB-.013],[.30,yB-.010],[.42,yB+.004],[.8,yB+.018],[1.36,yB+.062]],q)-r*.015,yl=Math.max(-.058,yh-.032);if(q<.24&&r===0)continue;meche(poilA(a,yh,a*.96,yl,.003+.0025*r,.0088,.0050,lg*(bb===5?Math.max(.12,1-q/1.1)*(.6+.2*r):.5*r),bb===5?7:5))}}
  if(bb===2){for(let i=0;i<21;i++){const a=(i/20*2-1)*.62,q=Math.abs(a);meche(poilA(a,inter([[0,yB-.014],[.3,yB-.010],[.62,yB-.004]],q),a*.92,yB-.040,.0025,.009,.004))}}
  if(bb===2||bb===3||bb===5)for(const s of[-1,1])for(let i=0;i<7;i++){const t=i/6;meche(poilA(s*(.03+.10*t),yB+.0185-.002*t,s*(.20+.20*t),yB+.006-.012*t,.0045,.0068,.0048))}
  if(bb===4)for(const s of[-1,1])for(let q=0;q<3;q++){const l=[];for(let j=0;j<=9;j++){const t=j/9,a=s*(.03+.62*t),el=surY(a,yB+.017-.010*Math.sin(t*3)),p=surf(a,el),dd=dehors(a,el),mo=Math.max(0,t-.55);l.push([[p[0]+dd[0]*.007+s*.030*mo,p[1]+(q-1)*.003*(1-t)+.13*mo*mo+.006*t,p[2]+dd[2]*.007+.022*t],dd,.0105*(1-t*.80),.0075*(1-t*.75)])}meche(l)}
  if(k.plein())ajoute(k,poilM);
  /* ---- chapeaux : dessinés pour l'ancienne tête, ajustés à celle-ci ---- */
  k=atelier(40);const coiffe=new T.Group();pieces.push([head,coiffe]);
  {const cx=surf(PI/2,22)[0],zf=surf(0,24)[2],zb=surf(PI,24)[2],y1=surf(0,24)[1],yt=surf(0,89)[1],m=cp==='rase'||cp==='couronne'?1.05:1.09;coiffe.scale.set(cx/.0735*m,(yt-y1)/.062*1.05,(zf-zb)/2/.0935*m);coiffe.position.set(0,y1-.150*coiffe.scale.y,(zf+zb)/2+.003*coiffe.scale.z)}
  const coque=(col,bas,haut,ep,M=12,ouvert=false)=>k.grille(col,M,(j,a)=>{const t=j/M,h=lerp(bas(a),haut(a),t),[w,d,o]=crane(h),e=ep*Math.min(1,t*5+.12)*(ouvert?Math.min(1,(1-t)*5):1);return[(w+e)*Math.sin(a),h+(h>.17?e*(h-.17)/.042:0),o+(d+e)*Math.cos(a)]});
  const pas=(x,a,b)=>{x=borne((x-a)/(b-a),0,1);return x*x*(3-2*x)},ligne=(front,tempe,nuque)=>a=>{const q=Math.abs(a);return q<1.25?lerp(front,tempe,pas(q,.55,1.2)):lerp(tempe,nuque,pas(q,1.5,2.3))},top=()=>.2119;
  if(chapeau==='casquette'){coque(L.couvre,ligne(.148,.140,.122),top,.015);k.boule(L.couvre,0,.150,.122,.066,.006,.062);k.boule(L.trait,0,.214,-.006,.008,.004,.008)}
  if(chapeau==='beret'){coque(L.couvre,ligne(.156,.140,.128),()=>.185,.011,6);k.boule(L.couvre,.014,.190,-.010,.101,.030,.112);k.boule(L.couvre,.026,.196,-.014,.088,.032,.098);k.boule(L.couvre,.020,.230,-.012,.004,.010,.004)}
  if(chapeau==='couronne'){const d=a=>.030*Math.abs(Math.cos(a*4));k.grille('#f2b81c',3,(j,a)=>{const [w,q,o]=crane(.165),t=j/3;return[(w+.013)*Math.sin(a),.158+t*(.040+d(a)),o+(q+.013)*Math.cos(a)]});for(let i=0;i<8;i++){const a=i*PI/4;k.boule(i%2?'#d11f3a':'#2b62d6',.083*Math.sin(a),.178,-.005+.103*Math.cos(a),.007,.008,.007)}}
  if(chapeau==='toque'){k.forme('#f6f4ef',[[.150,.080,.099,-.004],[.20,.081,.099,-.006],[.262,.084,.101,-.008]]);k.boule('#ffffff',0,.300,-.008,.122,.066,.128);for(const a of [-1,1])k.boule('#ffffff',a*.055,.325,.01,.066,.050,.080)}
  if(chapeau==='fete'){for(let i=0;i<8;i++){const q=t=>1-t/8;k.forme(i%2?L.trait:L.couvre,[[.176+i*.026,.066*q(i),.072*q(i),-.004],[.176+(i+1)*.026,.066*q(i+1),.072*q(i+1),-.004]],0,0,1)}k.boule('#ffd21f',0,.390,-.004,.018,.018,.018)}
  if(chapeau==='viking'){coque('#8b929b',ligne(.150,.140,.125),top,.014);k.boule('#c79a3a',0,.150,.093,.040,.009,.012);for(const a of [-1,1])k.tige('#efe6cf',[[a*.080,.165,0,.024],[a*.118,.185,0,.022],[a*.150,.222,0,.017],[a*.163,.265,0,.011],[a*.158,.305,0,.003]])}
  if(chapeau==='paille'){coque('#e3c47c',ligne(.150,.146,.142),top,.020);k.boule('#e3c47c',0,.152,-.004,.165,.007,.180);k.forme(L.couvre,[[.156,.092,.111,-.003],[.172,.089,.107,-.004]],0,0,1)}
  if(k.plein())ajoute(k,simple,coiffe);
  /* ---- yeux, lunettes, nez rouge ---- */
  const E=['D','G'].map(s=>dif('oeil'+s,'tete')),rO=JO.rayon.x,yx=E.map(p=>{const o=new T.Mesh(boulet,oeilM);o.position.copy(p);o.scale.setScalar(rO*.985);pieces.push([head,o]);return o});
  if(L.lunettes){const soleil=L.lunettes==='soleil',r=rO*1.62,g=garde(new T.TorusGeometry(r,.0019,8,28)),b=garde(new T.BoxGeometry(1,1,1)),z=E[1].z+rO+.013,y=E[1].y-.001,pose=(o)=>{pieces.push([head,o]);return o},barre=(x,y,z,w,h,d,ry=0)=>{const o=pose(new T.Mesh(b,lunette));o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=ry};
   const cote=surf(PI/2,-10)[0]+.006;for(const a of[-1,1]){const ex=Math.abs(E[1].x)*1.10*a,o=pose(new T.Mesh(g,lunette));o.position.set(ex,y,z);o.rotation.y=a*.20;o.scale.y=.88;if(soleil){const v=pose(new T.Mesh(boulet,verre));v.position.copy(o.position);v.rotation.y=a*.20;v.scale.set(r,r*.88,.0035)}
    const x0=ex+a*r*.98,z0=z-.004,x1=a*cote,z1=-.004+CT.z,l=Math.hypot(x1-x0,z1-z0);barre((x0+x1)/2,y+.004,(z0+z1)/2,.0026,.0038,l,Math.atan2(x1-x0,z1-z0))}barre(0,y+.003,z+.001,Math.abs(E[1].x)*2.2-2*r+.004,.0030,.0030)}
  if(L.nezRouge){k=atelier(16);let zm=-1,ym=0;for(let i=D.deb.tete;i<D.deb.peauBras;i++)if(Math.abs(P[i*3])<.006&&P[i*3+2]>zm){const y=P[i*3+1]-T0.y;if(y>yB+.02){zm=P[i*3+2];ym=y}}k.boule('#e01f1f',0,ym,zm-T0.z+.003,.0195,.0195,.0195);ajoute(k,simple)}
  const lib=femme?'#a83a40':'#'+new T.Color(peau).multiply(new T.Color('#d98a7c')).getHexString(),v={S:L.taille*(femme?.995:.955),LJ:-(JO.piedG.y-JO.cuisseG.y),HP:-JO.sol.y,PIED:JO.piedG.y-JO.sol.y,crane:(L.crane||1)*(femme?1.09:1.11),maillot:maillot(L),oeil:regard(L.yeux),teint:[lib,nuance(C,L.age>60?-.12:-.42),nuance(C,-.18),[0,.62,.75,.80,.35,.80][bb]||0,femme?.62:.55],restes,os:po,paume:dif('mainG','avantG').add(new T.Vector3(-.018,.006,.020)),pieces,face,yeux:yx};
  tenues.set(c,v);applique(v);charger(v.maillot);charger(v.oeil)
 }
 const shade=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x151109,transparent:true,opacity:.35,depthWrite:false}));
 shade.rotation.x=-PI/2;shade.scale.set(.32,.23,1);sc.add(shade);
 let time=0,steps=0,yaw=-1.57,disc=null,joie_=0;
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function carry(piece){
  if(disc)palm.remove(disc);disc=piece;
  if(piece){palm.add(piece);piece.rotation.x=-1.12;piece.scale.setScalar(1/S)}
 }
 function update(dt,x,z,direction,pace,swingTime,bendDown){
  time+=dt;steps+=pace*dt*PI/.62/S;
  yaw+=Math.atan2(Math.sin(direction-yaw),Math.cos(direction-yaw))*(1-Math.exp(-9*dt));
  const weight=Math.min(1,pace/1.1),look=smooth((-z-3)/2),phase=steps,calme=1-weight;
  const wind=smooth(swingTime/.52)-smooth((swingTime-.52)/.38);
  const reachOut=smooth((swingTime-.52)/.38)+.23*smooth((swingTime-.90)/.18)-1.23*smooth((swingTime-1.08)/.65);
  const haut=HP-.020-.012*weight+.020*weight*Math.cos(phase*2)+.002*Math.sin(time*2)-.44*bendDown,appui=calme*.022*Math.sin(time*.55);
  actor.scale.setScalar(S);actor.position.set(x,haut*S,z);
  actor.rotation.y=yaw;shade.position.set(x-.08,.008,z);
  body.rotation.y=weight*.13*Math.sin(phase);body.rotation.z=appui;body.rotation.x=.03+look*.06+.13*wind+.89*bendDown;
  head.rotation.x=look*.20+.03*Math.sin(time*1.3)-.02;head.rotation.y=.09*Math.sin(time*.8)+.05*Math.sin(time*1.9)-body.rotation.y*.7;head.rotation.z=-appui*.8+.025*Math.sin(time*.6);
  const a=time%3.7,b=time%9.1,clin=Math.max(0,1-Math.abs(a-.09)/.085,1-Math.abs(b-.09)/.085);
  if(peauFace){const m=peauFace.morphTargetInfluences;m[0]=Math.min(1,clin*1.25);joie_*=Math.exp(-4*dt);m[1]=.22+.10*Math.sin(time*.4)+joie_*.75}
  const vx=.16*Math.sin(Math.floor(time*.7)*2.4),vy=.05*Math.sin(Math.floor(time*.5)*1.7);for(const o of yeux){o.rotation.y+=(vx-o.rotation.y)*Math.min(1,dt*18);o.rotation.x+=(vy+look*.10-o.rotation.x)*Math.min(1,dt*18)}
  for(const limb of sides){
   const {a,arm,fore,thigh,shin,foot}=limb;
   const q=phase+(a<0?PI:0),swing=Math.sin(q)*weight;
   const lift=Math.max(0,Math.cos(q))*weight;
   const reach=.27*swing,h=haut-PIED-.105*lift;
   const bend=Math.acos(Math.min(1,Math.hypot(reach,h)/LJ));
   thigh.rotation.x=-Math.atan2(reach,h)-bend;shin.rotation.x=2*bend;thigh.rotation.z=a*.022*calme;foot.rotation.z=-thigh.rotation.z;
   foot.rotation.x=-thigh.rotation.x-shin.rotation.x;
   const vie=calme*Math.sin(time*1.1+a*1.3);
   arm.rotation.z=a*(.085+.05*look+.012*vie);arm.rotation.x=.42*swing+.06+.03*vie-.91*bendDown;
   fore.rotation.x=-.26-.16*weight-.40*Math.max(0,-swing)-.05*vie;fore.rotation.z=-a*(.06+.03*vie);
   if(a>0){arm.rotation.x+=.85*wind-.96*reachOut;fore.rotation.x-=.33*reachOut}
   else arm.rotation.x+=.45*(reachOut-wind)
  }
  if(disc)disc.rotation.x=-arm.arm.rotation.x-arm.fore.rotation.x-body.rotation.x
 }
 const fete=v=>{joie_=Math.max(joie_,v);if(peauFace)peauFace.morphTargetInfluences[1]=Math.max(peauFace.morphTargetInfluences[1],v);for(const l of sides){l.arm.rotation.z+=l.a*2.30*v;l.fore.rotation.z+=l.a*.30*v}head.rotation.x-=.10*v};
 actor.visible=shade.visible=false;
 return {actor,fete,carry,update,palm,habille,show(v){actor.visible=shade.visible=v}}
}
