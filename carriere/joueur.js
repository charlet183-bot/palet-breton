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
function joueurTerrain(T,sc,charger=()=>{}){
 const PI=Math.PI,lerp=(a,b,t)=>a+(b-a)*t,borne=(x,a,b)=>Math.max(a,Math.min(b,x));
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
  return {grille,forme,boule,tige,maille,N}
 }
 const toile=(w,h,dessin)=>{const c=document.createElement('canvas');c.width=w;c.height=h;dessin(c.getContext('2d'),w,h);const t=garde(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
 const simple=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide}),lunette=new T.MeshStandardMaterial({color:'#15171b',roughness:.35});
 const visage=new T.MeshStandardMaterial({roughness:.68}),tissu=new T.MeshStandardMaterial({roughness:.88,side:T.DoubleSide});
 const nuance=(c,k)=>{const q=new T.Color(c);q.lerp(new T.Color(k<0?'#000':'#fff'),Math.abs(k));return '#'+q.getHexString()};
 /* Crâne : largeur, profondeur et décalage à chaque hauteur */
 const CRANE=[[-.014,0,0,.040],[-.011,.026,.024,.044],[.004,.045,.050,.032],[.030,.058,.070,.018],[.060,.066,.083,.009],[.100,.073,.092,.003],[.140,.075,.095,-.002],[.172,.067,.085,-.005],[.196,.047,.060,-.006],[.208,.024,.031,-.006],[.212,0,0,-.006]],FIN=lisse(CRANE,6);
 const crane=h=>{h=borne(h,FIN[0][0],FIN.at(-1)[0]);let j=1;while(j<FIN.length-1&&FIN[j][0]<h)j++;const a=FIN[j-1],b=FIN[j],t=(h-a[0])/(b[0]-a[0]||1);return[1,2,3].map(i=>lerp(a[i],b[i],t))};
 const PX=1024/(2*PI),py=h=>512*(1-(h+.014)/.226);
 function peindre(L,ferme){return toile(1024,512,(k,w,h)=>{
  const P=L.peau,ombre=nuance(P,-.35),halo=(x,y,r,c,a,sx=1)=>{k.save();k.translate(x,y);k.scale(sx,1);const g=k.createRadialGradient(0,0,0,0,0,r);k.globalAlpha=a;g.addColorStop(0,c);g.addColorStop(1,c+'00');k.fillStyle=g;k.fillRect(-r,-r,2*r,2*r);k.restore()};
  k.fillStyle=P;k.fillRect(0,0,w,h);k.lineCap='round';
  for(const s of [-1,1]){halo(512+s*92,py(.066),62,'#c2452f',.20);halo(512+s*74,py(.112),50,ombre,.42,1.15);halo(512+s*30,py(.073),24,ombre,.30)}
  halo(512,py(.030),46,ombre,.30,1.3);halo(512,py(-.012),120,ombre,.5,2);
  if(L.barbe){k.save();k.globalAlpha=[0,.26,.45,.6][L.barbe];k.fillStyle=L.cheveux;k.filter='blur(9px)';k.beginPath();k.moveTo(512-215,py(.095));k.quadraticCurveTo(512-150,py(.052),512-66,py(.058));k.quadraticCurveTo(512,py(.069),512+66,py(.058));k.quadraticCurveTo(512+150,py(.052),512+215,py(.095));k.lineTo(512+215,h+20);k.lineTo(512-215,h+20);k.fill();k.restore()}
  for(const s of [-1,1]){const x=512+s*74,y=py(.106);
   if(ferme){k.strokeStyle=nuance(P,-.6);k.lineWidth=5;k.beginPath();k.moveTo(x-26,y);k.quadraticCurveTo(x,y+11,x+26,y);k.stroke()}
   else{k.save();k.beginPath();k.moveTo(x-28,y+2);k.quadraticCurveTo(x,y-21,x+28,y+(s>0?-1:2));k.quadraticCurveTo(x,y+18,x-28,y+2);k.clip();k.fillStyle='#efeae3';k.fillRect(x-32,y-24,64,48);
    k.fillStyle=L.yeux;k.beginPath();k.arc(x,y-1,12.5,0,7);k.fill();k.fillStyle='#0b0908';k.beginPath();k.arc(x,y-1,6,0,7);k.fill();k.fillStyle='#fff';k.beginPath();k.arc(x+4,y-6,2.6,0,7);k.fill();k.fillStyle='#0004';k.fillRect(x-32,y-24,64,13);k.restore();
    k.strokeStyle=nuance(P,-.78);k.lineWidth=L.femme?6:4;k.beginPath();k.moveTo(x-28,y+2);k.quadraticCurveTo(x,y-21,x+28,y);k.stroke();k.strokeStyle=nuance(P,-.35);k.lineWidth=2;k.beginPath();k.moveTo(x-24,y+7);k.quadraticCurveTo(x,y+19,x+24,y+6);k.stroke()}
   k.strokeStyle=nuance(L.cheveux,-.25);k.lineWidth=L.femme?6:10;k.beginPath();k.moveTo(x-s*30,py(.121));k.quadraticCurveTo(x+s*6,py(.131),x+s*34,py(.120));k.stroke();
   if(L.age>44){k.strokeStyle=ombre;k.globalAlpha=Math.min(.6,(L.age-38)/50);k.lineWidth=2.5;for(const d of [-7,3,12]){k.beginPath();k.moveTo(x+s*36,y+d*.4);k.lineTo(x+s*52,y+d);k.stroke()}
    k.beginPath();k.moveTo(512+s*36,py(.074));k.quadraticCurveTo(512+s*62,py(.060),512+s*58,py(.044));k.stroke();k.globalAlpha=1}
   k.fillStyle=nuance(P,-.62);k.beginPath();k.ellipse(512+s*13,py(.0705),6,3.4,0,0,7);k.fill()}
  if(L.age>50){k.strokeStyle=ombre;k.globalAlpha=.4;k.lineWidth=2.5;for(const q of [.144,.151]){k.beginPath();k.moveTo(440,py(q));k.quadraticCurveTo(512,py(q+.003),584,py(q));k.stroke()}k.globalAlpha=1}
  const m=py(.047),levre=L.femme?'#b3433f':nuance(P,-.28);k.fillStyle=levre;k.beginPath();k.moveTo(470,m);k.quadraticCurveTo(495,m-12,512,m-6);k.quadraticCurveTo(529,m-12,554,m);k.quadraticCurveTo(512,m+(L.femme?22:17),470,m);k.fill();
  k.strokeStyle=nuance(P,-.68);k.lineWidth=3.5;k.beginPath();k.moveTo(466,m-2);k.quadraticCurveTo(512,m+6,558,m-2);k.stroke()})}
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

 const actor=new T.Group();actor.name='Adversaire';sc.add(actor);
 const grp=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
 const body=grp(actor,0,0,0),head=grp(body,0,.575,.004);
 const sides=[-1,1].map(a=>{const arm=grp(body,a*.192,.428,-.004),fore=grp(arm,0,-.29,0),thigh=grp(actor,.09*a,0,0),shin=grp(thigh,0,-.43,0),foot=grp(shin,0,-.43,0);return {a,arm,fore,thigh,shin,foot}});
 const arm=sides[1],palm=new T.Object3D();palm.position.set(0,-.325,.035);arm.fore.add(palm);
 const tenues=new Map();let cle='',S=1,ouverts=null,fermes=null;
 function vide(g){for(const o of [...g.children])if(o.isMesh)g.remove(o)}
 function habille(qui){
  const c=JSON.stringify([qui.graine,qui.nom,qui.id,qui.club,qui.maillot,qui.age]);if(c===cle)return;const os=[body,head,...sides.flatMap(s=>[s.arm,s.fore,s.thigh,s.shin,s.foot])];
  cle=c;for(const g of os)vide(g);
  // Garde-robe : un joueur déjà vu se rhabille sans rien recalculer.
  const vu=tenues.get(c);if(vu){tenues.delete(c);tenues.set(c,vu);S=vu.S;head.scale.setScalar(vu.crane);tissu.map=vu.maillot;ouverts=vu.ouverts;fermes=vu.fermes;visage.map=ouverts;sides.forEach((s,i)=>s.arm.position.x=vu.bras[i]);for(const [g,o] of vu.pieces)g.add(o);return}
  while(tenues.size>=5){const [k,v]=tenues.entries().next().value;for(const o of v.restes)o.dispose();tenues.delete(k)}
  restes=[];
  const L=allure(qui),{peau,femme,gros}=L,ep=femme?.90:1+.04*gros,v=.030*gros;S=L.taille;head.scale.setScalar(L.crane||1);
  // Tronc
  if(!tissu.map)tissu.needsUpdate=true;tissu.map=maillot(L);
  let k=atelier(32);k.forme('#fff',[[.055,.152+v+(femme?.010:0),.112+v,v*.5],[.10,.153+v+(femme?.004:0),.116+v*1.4,v],[.19,(femme?.138:.153)+v,.112+v*1.5,v],[.30,(femme?.155:.171)+v*.6,.122+v*.6+(femme?.010:0),v*.4+(femme?.008:0)],[.38,.180*ep,.118,0],[.43,.180*ep,.106,-.004],[.468,.160*ep,.092,-.006],[.505,.112,.076,-.004],[.533,.074,.066,.002]],0,0,5);k.maille(body,tissu);
  k=atelier(24);k.forme(L.bas,[[-.115,0,0],[-.10,.070,.060],[-.05,.142,.100],[.01,.160+v*.6,.112+v*.5],[.075,.156+v*.8,.108+v]]);
  k.forme(nuance(peau,-.08),[[.47,.060,.058,-.006],[.54,.052,.054,-.002],[.60,.050,.054,.004],[.63,.050,.054,.006]]);
  k.forme(L.bord,[[.522,.092,.076,-.002],[.536,.074,.069,.002],[.546,.062,.063,.004]],0,0,2);
  k.boule('#161c26',-.170-v,.015,.045,.034,.056,.056);k.boule('#4d5866',-.178-v,.035,.095,.026,.006,.016);k.maille(body,simple);
  // Tête
  k=atelier(40);{const s=FIN,h0=s[0][0],h1=s.at(-1)[0];k.grille('#fff',s.length-1,(j,a)=>[s[j][1]*Math.sin(a),s[j][0],s[j][3]+s[j][2]*Math.cos(a),(s[j][0]-h0)/(h1-h0)])}
  ouverts=peindre(L,false);fermes=peindre(L,true);if(!visage.map)visage.needsUpdate=true;visage.map=ouverts;k.maille(head,visage);
  k=atelier(18);const nez=nuance(peau,-.03);k.forme(nez,[[.066,0,0,.090],[.069,.008,.009,.092],[.076,.0105,.0135,.092],[.086,.0075,.010,.091],[.102,.0065,.009,.090],[.118,.006,.004,.089],[.122,0,0,.088]]);
  for(const a of [-1,1]){k.boule(nez,a*.0085,.074,.090,.0055,.005,.0075);k.boule(peau,a*.076,.090,-.004,.008,.024,.015);k.boule(nuance(peau,-.25),a*.081,.091,-.002,.004,.014,.008)}if(L.nezRouge)k.boule('#e01f1f',0,.077,.110,.0175,.0175,.0175);k.maille(head,simple);
  // Cheveux, barbe : une coque posée sur le crâne, entre deux lignes
  k=atelier(40);
  const coque=(col,bas,haut,ep,M=12,ouvert=false)=>k.grille(col,M,(j,a)=>{const t=j/M,h=lerp(bas(a),haut(a),t),[w,d,o]=crane(h),e=ep*Math.min(1,t*5+.12)*(ouvert?Math.min(1,(1-t)*5):1);return[(w+e)*Math.sin(a),h+(h>.17?e*(h-.17)/.042:0),o+(d+e)*Math.cos(a)]});
  const pas=(x,a,b)=>{x=borne((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  const ligne=(front,tempe,nuque)=>a=>{const q=Math.abs(a);return q<1.25?lerp(front,tempe,pas(q,.55,1.2)):lerp(tempe,nuque,pas(q,1.5,2.3))},C=L.cheveux,cp=L.coupe,top=()=>.2119,chapeau=L.tete;
  if(cp==='couronne')coque(C,ligne(.150,.098,.018),a=>lerp(.155,.166,pas(Math.abs(a),1,2)),.009,8,true);
  else coque(C,ligne(cp==='rase'?.166:cp==='meche'?.150:.160,.100,femme?.0:.016),top,chapeau?.007:({rase:.0035,court:.011,volume:.024,meche:.017,queue:.010,chignon:.010,long:.016,carre:.018,crete:.0025,afro:.014})[cp]);
  if(cp==='volume'&&!chapeau)for(let i=0;i<9;i++){const a=(i-4)*.34;k.boule(C,.062*Math.sin(a),.192+.012*Math.cos(i*2),.018+.055*Math.cos(a),.026,.024,.028)}
  if(cp==='meche'&&!chapeau)k.boule(C,.022,.176,.068,.050,.017,.030);
  if(cp==='long'||cp==='carre'){const b=cp==='long'?-.115:-.012;k.grille(C,10,(j,a)=>{const t=j/10,h=lerp(b,.12,t),q=a+PI,s=Math.sin(q),z=Math.cos(q),e=.016*(1-t*.4);const n=a/PI*1.75+PI;return[(.074+e)*Math.sin(n),h,-.012+(.088+e)*Math.cos(n)*(h<0?1.03:1)]})}
  if(cp==='queue'){k.boule(nuance(L.trait,0),0,.135,-.108,.016,.016,.014);k.tige(C,[[0,.140,-.118,.018],[0,.115,-.142,.027],[0,.060,-.150,.027],[0,.0,-.142,.020],[0,-.045,-.132,.008]])}
  if(cp==='chignon'&&!chapeau)k.boule(C,0,.178,-.085,.036,.034,.034);
  if(cp==='crete')for(let i=0;i<15;i++){const a=-.95+i*.17,u=Math.sin(a),v=Math.cos(a);k.boule(C,0,.120+.115*v,-.004-.105*u,.012,.026+.020*v,.026)}
  if(cp==='afro'){k.boule(C,0,.150,-.040,.142,.128,.128);k.boule(C,0,.215,.012,.105,.062,.082)}
  if(L.barbe===4)for(const a of [-1,1])for(let i=0;i<15;i++){const t=i/14;k.boule(C,a*(.006+.072*Math.sin(t*2)),.061-.012*Math.sin(t*3.6)+.030*Math.max(0,t-.45)*1.8,.100-.030*t*t,.0125-.006*t,.0110-.005*t,.0115-.005*t)}
  if(L.barbe===5){coque(C,()=>-.0139,a=>lerp(.034,.092,pas(Math.abs(a),.35,1.35))-(Math.abs(a)>1.55?.2:0),.016,8,true);for(let i=0;i<8;i++)k.boule(C,0,-.005-.026*i,.064+.004*i,.050-.0052*i,.030,.034-.0028*i);for(const a of [-1,1])k.boule(C,a*.014,.0585,.088,.017,.0055,.008)}
  if(L.barbe===2||L.barbe===3){coque(C,()=>-.0139,a=>lerp(.034,.092,pas(Math.abs(a),.35,1.35))-(Math.abs(a)>1.55?.2:0),L.barbe>2?.016:.007,8,true);for(const a of [-1,1])k.boule(C,a*.014,.0585,.088,.017,.0055,.008)}
  if(chapeau==='casquette'){coque(L.couvre,ligne(.148,.140,.122),top,.015);k.boule(L.couvre,0,.150,.122,.066,.006,.062);k.boule(L.trait,0,.214,-.006,.008,.004,.008)}
  if(chapeau==='beret'){coque(L.couvre,ligne(.156,.140,.128),()=>.185,.011,6);k.boule(L.couvre,.018,.198,-.012,.114,.026,.116);k.boule(L.couvre,.018,.226,-.012,.004,.010,.004)}
  if(chapeau==='couronne'){const d=a=>.030*Math.abs(Math.cos(a*4));k.grille('#f2b81c',3,(j,a)=>{const [w,q,o]=crane(.165),t=j/3;return[(w+.013)*Math.sin(a),.158+t*(.040+d(a)),o+(q+.013)*Math.cos(a)]});for(let i=0;i<8;i++){const a=i*PI/4;k.boule(i%2?'#d11f3a':'#2b62d6',.083*Math.sin(a),.178,-.005+.103*Math.cos(a),.007,.008,.007)}}
  if(chapeau==='toque'){k.forme('#f6f4ef',[[.150,.080,.099,-.004],[.20,.081,.099,-.006],[.262,.084,.101,-.008]]);k.boule('#ffffff',0,.300,-.008,.122,.066,.128);for(const a of [-1,1])k.boule('#ffffff',a*.055,.325,.01,.066,.050,.080)}
  if(chapeau==='fete'){for(let i=0;i<8;i++){const q=t=>1-t/8;k.forme(i%2?L.trait:L.couvre,[[.176+i*.026,.066*q(i),.072*q(i),-.004],[.176+(i+1)*.026,.066*q(i+1),.072*q(i+1),-.004]],0,0,1)}k.boule('#ffd21f',0,.390,-.004,.018,.018,.018)}
  if(chapeau==='viking'){coque('#8b929b',ligne(.150,.140,.125),top,.014);k.boule('#c79a3a',0,.150,.093,.040,.009,.012);for(const a of [-1,1])k.tige('#efe6cf',[[a*.080,.165,0,.024],[a*.118,.185,0,.022],[a*.150,.222,0,.017],[a*.163,.265,0,.011],[a*.158,.305,0,.003]])}
  if(chapeau==='paille'){coque('#e3c47c',ligne(.150,.146,.142),top,.020);k.boule('#e3c47c',0,.152,-.004,.165,.007,.180);k.forme(L.couvre,[[.156,.092,.111,-.003],[.172,.089,.107,-.004]],0,0,1)}
  if(L.lunettes==='soleil')for(const a of [-1,1])k.boule('#08090c',a*.031,.103,.093,.023,.018,.010);
  k.maille(head,simple);
  if(L.lunettes){const g=garde(new T.TorusGeometry(.0205,.0017,6,24)),b=garde(new T.BoxGeometry(1,1,1)),mets=(x,y,z,w,h,d,ry=0)=>{const o=new T.Mesh(b,lunette);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=ry;head.add(o)};
   for(const a of [-1,1]){const o=new T.Mesh(g,lunette);o.position.set(a*.030,.105,.096);o.rotation.y=a*.22;o.scale.y=.86;head.add(o);mets(a*.066,.108,.046,.002,.003,.094,-a*.30)}mets(0,.108,.099,.018,.002,.002)}
  // Membres
  for(const s of sides){const a=s.a,q=femme?.88:1+.10*gros,R=l=>l.map(([h,w,d,o=0])=>[h,w*q,d*q,o]);s.arm.position.x=a*(.196*ep-.014);
   k=atelier(20);k.forme(L.motif==='epaules'||L.motif==='moitie'&&a>0?L.trait:L.fond,R([[-.172,.052,.056],[-.15,.054,.058],[-.08,.055,.060],[-.03,.054,.062],[.005,.048,.057],[.027,.034,.043],[.040,.015,.020],[.043,0,0]]));k.forme(L.bord,R([[-.176,.047,.051],[-.176,.0535,.0575],[-.158,.0545,.0585]]),0,0,2);
   k.forme(peau,R([[-.325,0,0],[-.315,.026,.028],[-.285,.036,.038],[-.22,.039,.043],[-.13,.042,.046]]));k.maille(s.arm,simple);
   k=atelier(16);k.forme(peau,[...R([[-.262,.018,.027],[-.235,.0205,.027],[-.20,.024,.027],[-.13,.034,.034],[-.07,.040,.041],[-.02,.037,.038],[.015,.030,.032],[.028,0,0]])]);
   k.forme(peau,[[-.338,0,0,.004],[-.334,.011,.030,.004],[-.31,.0145,.038,.004],[-.28,.016,.035,.003],[-.252,.018,.027]]);
   for(let i=0;i<4;i++){const z=.031-i*.0185,l=[.062,.070,.064,.050][i];k.tige(peau,[[0,-.326,z,.0088],[-a*.004,-.326-l*.45,z,.0085],[-a*.015,-.326-l*.85,z,.0078],[-a*.026,-.326-l,z,.0066]])}
   k.tige(peau,[[-a*.004,-.272,.028,.011],[-a*.012,-.300,.047,.0105],[-a*.018,-.328,.052,.0088]]);
   if(a<0&&L.age%3)k.forme('#20242b',[[-.240,.024,.030],[-.236,.0255,.0315],[-.222,.0255,.0315],[-.218,.024,.030]],0,0,1);k.maille(s.fore,simple);
   const J=L.short;k=atelier(20);const g=1+.10*gros;
   k.forme(L.bas,[[J?-.36:-.45,J?.080:.058,J?.086:.062],[-.33,.078*g,.084*g],[-.18,.083*g,.094*g],[-.05,.087*g,.099*g],[.035,.080*g,.092*g],[.06,.05,.06]]);if(J)k.forme(peau,[[-.475,.045,.048],[-.43,.052,.058],[-.34,.058,.064]]);k.maille(s.thigh,simple);
   k=atelier(20);if(J){k.forme(peau,[[-.42,.033,.038],[-.36,.036,.042],[-.22,.050,.058,-.012],[-.12,.050,.058,-.010],[-.03,.050,.054],[.03,.046,.050]]);k.forme('#f1efe9',[[-.44,.036,.042],[-.36,.0385,.045],[-.30,.0435,.050,-.004],[-.298,.040,.046,-.004]])}
   else k.forme(L.bas,[[-.455,.054,.064],[-.41,.056,.066],[-.22,.061,.072,-.008],[-.08,.064,.070],[.02,.060,.064],[.04,.04,.045]]);k.maille(s.shin,simple);
   k=atelier(20);k.forme('#dcdcd8',[[-.078,0,0,.05],[-.078,.052,.134,.05],[-.066,.056,.139,.05],[-.056,.054,.136,.05]],0,0,2);k.forme(L.chaussure,[[-.058,.053,.133,.050],[-.030,.051,.122,.044],[-.005,.047,.092,.022],[.022,.043,.060,.002],[.040,.040,.050,0]]);for(const y of [0,1,2])k.boule(L.chaussure==='#24272d'?'#c9c9c9':'#4b4f57',0,-.004-y*.010,.078+y*.022,.022,.003,.004);k.maille(s.foot,simple)}
  tenues.set(c,{S,crane:L.crane||1,maillot:tissu.map,ouverts,fermes,restes,bras:sides.map(s=>s.arm.position.x),pieces:os.flatMap(g=>g.children.filter(o=>o.isMesh).map(o=>[g,o]))});
  for(const t of [tissu.map,ouverts,fermes])charger(t)
 }
 const shade=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x151109,transparent:true,opacity:.35,depthWrite:false}));
 shade.rotation.x=-PI/2;shade.scale.set(.32,.23,1);sc.add(shade);
 let time=0,steps=0,yaw=-1.57,disc=null;
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function carry(piece){
  if(disc)palm.remove(disc);disc=piece;
  if(piece){palm.add(piece);piece.rotation.x=-1.12;piece.scale.setScalar(1/S)}
 }
 function update(dt,x,z,direction,pace,swingTime,bendDown){
  time+=dt;steps+=pace*dt*PI/.59/S;
  yaw+=Math.atan2(Math.sin(direction-yaw),Math.cos(direction-yaw))*(1-Math.exp(-9*dt));
  const weight=Math.min(1,pace/1.1),look=smooth((-z-3)/2),phase=steps,calme=1-weight;
  const wind=smooth(swingTime/.52)-smooth((swingTime-.52)/.38);
  const reachOut=smooth((swingTime-.52)/.38)+.23*smooth((swingTime-.90)/.18)-1.23*smooth((swingTime-1.08)/.65);
  const haut=.902+.022*weight*Math.cos(phase*2)+.002*Math.sin(time*2)-.44*bendDown,appui=calme*.018*Math.sin(time*.55);
  actor.scale.setScalar(S);actor.position.set(x,haut*S,z);
  actor.rotation.y=yaw;shade.position.set(x-.08,.008,z);
  body.rotation.y=weight*.11*Math.sin(phase);body.rotation.z=appui;body.rotation.x=.045+look*.07+.13*wind+.89*bendDown;
  head.rotation.x=look*.24+.04*Math.sin(time*1.3);head.rotation.y=.09*Math.sin(time*.8)+.05*Math.sin(time*1.9)-body.rotation.y*.7;head.rotation.z=-appui*.8+.025*Math.sin(time*.6);
  const clin=time%3.7<.13||time%9.1<.12,m=clin?fermes:ouverts;if(m&&visage.map!==m)visage.map=m;
  for(const limb of sides){
   const {a,arm,fore,thigh,shin,foot}=limb;
   const q=phase+(a<0?PI:0),swing=Math.sin(q)*weight;
   const lift=Math.max(0,Math.cos(q))*weight;
   const reach=.26*swing,h=haut-.078-.105*lift;
   const bend=Math.acos(Math.min(1,Math.hypot(reach,h)/.86));
   thigh.rotation.x=-Math.atan2(reach,h)-bend;shin.rotation.x=2*bend;
   foot.rotation.x=-thigh.rotation.x-shin.rotation.x;
   const vie=calme*Math.sin(time*1.1+a*1.3);
   arm.rotation.z=a*(.10+.05*look+.012*vie);arm.rotation.x=.40*swing+.07+.03*vie-.91*bendDown;
   fore.rotation.x=-.24-.14*weight-.38*Math.max(0,-swing)-.05*vie;fore.rotation.z=-a*(.10+.03*vie);
   if(a>0){arm.rotation.x+=.85*wind-.96*reachOut;fore.rotation.x-=.33*reachOut}
   else arm.rotation.x+=.45*(reachOut-wind)
  }
  if(disc)disc.rotation.x=-arm.arm.rotation.x-arm.fore.rotation.x-body.rotation.x
 }
 const fete=v=>{for(const l of sides){l.arm.rotation.z+=l.a*2.45*v;l.fore.rotation.z-=l.a*-.25*v}head.rotation.x-=.12*v};
 actor.visible=shade.visible=false;
 return {actor,fete,carry,update,palm,habille,show(v){actor.visible=shade.visible=v}}
}
