'use strict';
const Circuit=(()=>{
const regions=[
['Normandie',35,24,'Saint-Lô|Carentan|Bayeux|Caen|Granville|Rouen|Cherbourg|Honfleur'],
['Bretagne',12,33,'Rennes|Saint-Malo|Vannes|Brest|Quimper|Lorient|Fougères|Dinan'],
['Pays de la Loire',28,43,'Nantes|Laval|Angers|Le Mans|Clisson|Pornic|Saumur|La Baule'],
['Centre-Val de Loire',46,44,'Tours|Orléans|Blois|Bourges|Amboise|Chinon|Chartres|Vendôme'],
['Hauts-de-France',53,12,'Lille|Arras|Amiens|Calais|Beauvais|Lens|Laon|Douai'],
['Île-de-France',52,30,'Paris|Versailles|Meaux|Provins|Melun|Sceaux|Pontoise|Fontainebleau'],
['Grand Est',75,26,'Strasbourg|Nancy|Reims|Metz|Colmar|Troyes|Épinal|Verdun'],
['Bourgogne-Franche-Comté',68,46,'Dijon|Besançon|Beaune|Auxerre|Dole|Nevers|Mâcon|Belfort'],
['Nouvelle-Aquitaine',33,62,'Bordeaux|La Rochelle|Limoges|Poitiers|Biarritz|Pau|Cognac|Agen'],
['Auvergne-Rhône-Alpes',64,63,'Lyon|Annecy|Grenoble|Clermont-Ferrand|Vichy|Chambéry|Valence'],
['Occitanie',46,79,'Toulouse|Montpellier|Nîmes|Albi|Rodez|Perpignan|Carcassonne'],
['Provence-Alpes-Côte d’Azur',78,78,'Marseille|Nice|Avignon|Arles|Toulon|Cannes|Gap'],
['Corse',94,90,'Ajaccio|Bastia|Calvi|Corte|Bonifacio|Porto-Vecchio|Sartène']
];
const venues=['Fête du bocage','Quai des pêcheurs','Place du marché','Parc municipal','Guinguette','Sous les halles'];
const towns=regions.flatMap(([reg,x,y,list],r)=>list.split('|').map((city,j)=>({city,r,j,place:([0,1,2,3,4,5][(r*3+j)%6]),team:j%3===1,night:j%4===3})));
const departments='50 50 14 14 50 76 50 14 35 35 56 29 29 56 35 22 44 53 49 72 44 44 49 44 37 45 41 18 37 37 28 41 59 62 80 62 60 62 02 59 75 78 77 77 77 92 95 77 67 54 51 57 68 10 88 55 21 25 21 89 39 58 71 90 33 17 87 86 64 64 16 47 69 74 38 63 03 73 26 31 34 30 81 12 66 11 13 06 84 13 83 06 05 2A 2B 2B 2B 2A 2A 2A'.split(' ');
towns.forEach((v,i)=>v.dept=departments[i]);
const first='Maël Léna Hugo Inès Yann Clara Paul Anna Jules Jade Louis Zoé Enzo Rose Noah Alice Malo Lina Tom Emma Lucas Léonie Nathan Lisa Adrien'.split(' ');
const last='Le-Gall Morel Martin Petit Leroy Colin Hamon Marchand Renault Simon Duval Dubois Marie Fontaine Laurent Robin Bernard Gérard Lefèvre Aubert'.split(' ');
const styles=['Pointeur','Tireur','Spécialiste de la roulette','Tacticien','Vétéran'];
const nine=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const key='palet.route.1';
let c;
try{c=JSON.parse(localStorage.getItem(key))}catch{}
if(!c)c={name:'Joueur',home:0,base:0,club:'Les Amis du palet',season:1,done:[],archive:[],history:[],pts:0,xp:0,coins:0,badges:[0],skin:0,ratings:Array(500).fill(0),runs:[],totals:{lance:0,pose:0,chasse:0,menes:0,dist:0},revision:0};
function save(){
 try{
 const prev=JSON.parse(localStorage.getItem(key));
 if((prev&&prev.revision!==c.revision)||(!prev&&c.revision)){alert('La carrière a avancé dans un autre onglet. Recharge la page.');location.reload();return false}
 c.revision++;localStorage.setItem(key,JSON.stringify(c));return true
 }catch{c.revision--;alert('Sauvegarde impossible. Vérifie le stockage de ton navigateur.');return false}
}
function rival(id){
 const i=id-1,style=i%5,base=20+((i*73)%500)/499*79;
 // Note sur 100 : elle règle la vraie précision de ses lancers. Tous les trois ans, le circuit progresse.
 const note=Math.round(99-(99-base)*.5**Math.floor((c.season-1)/3)),level=note<47?0:note<73?1:2;
 return {note,id,nom:first[i%25]+' '+last[Math.floor(i/25)],age:18+(i*37)%57,base:i*43%100,city:towns[(i*43)%100].city,style,lvl:level,points:c.ratings[i]}
}
// Erreur d'un lancer selon la note : longueur et côté en mètres, flottement du palet.
const reperes=[[33,.27,.12,.09],[59,.14,.07,.05],[86,.06,.032,.02]];
function adresse(note){const[a,b]=note<59?reperes:reperes.slice(1),t=(note-a[0])/(b[0]-a[0]);return[1,2,3].map(k=>a[k]*(b[k]/a[k])**t)}
// Un point d'XP par palet lancé. Le compteur vit à part : il avance à chaque lancer, le menu l'ajoute ensuite à la carrière.
const cleXp='palet.lances',lances=()=>{try{return+localStorage.getItem(cleXp)||0}catch{return 0}};
const palet=()=>{try{localStorage.setItem(cleXp,lances()+1)}catch{}};
// Niveau 1 à 2 : 20 palets, puis 5 de plus à chaque niveau.
function niveau(xp){let n=1,reste=Math.max(0,xp),pas=20;while(reste>=pas){reste-=pas;pas+=5;n++}return{n,reste,pas}}
// Ce qui s'est passé depuis le dernier passage au menu. null s'il n'y a rien de neuf.
function bilan(){
 const n=Math.max(0,lances()-(c.xpVu||0)),b=c.bilan;if(!n&&!b)return null;
 const r={palets:n,avant:c.xp,apres:c.xp+n,matchs:[],pts:0,pieces:0,...b,rang2:world().rank};
 c.xp+=n;c.xpVu=lances();c.bilan=null;return save()?r:null
}
const name=id=>id?rival(id).nom:c.name;
function shuffle(list){
 const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a
}
function unlocked(r){return r===c.home||r<Math.min(13,2+2*c.done.length+11*(c.season-1))}
function available(id){return !c.active&&c.done.length<8&&towns[id]&&unlocked(towns[id].r)&&!c.done.some(e=>e.id===id)}
// La saison suit l'année : l'hiver en salle, la belle saison au stade. Les nocturnes et les finales se jouent en salle.
const lieu=(night,step)=>night||step<2||step>5?'salle':'stade';
function event(id,step=c.done.length){
 const t=towns[id],regional=step===6,national=step===7;
 return {...t,id,title:national?'Finale nationale':regional?'Coupe régionale':t.j===5?'Interclubs':'Open de '+t.city,
 team:!national&&!regional&&(t.team||t.j===5),place:national?5:t.place,night:national||t.night,lieu:lieu(national||t.night,step),level:Math.min(2,Math.floor(step/3))}
}
// Le premier tirage reste le même quand on consulte la carte ou son profil.
const draws=new Map();
function preview(id){
 if(!available(id))return null;
 const key=c.season+'-'+c.done.length+'-'+id;
 if(draws.has(key))return draws.get(key);
 const draft=enter(id,true);draws.set(key,draft);return draft
}
function enter(id,dry=false){
 if(!available(id))return;
 if(!dry){c.active=preview(id);draws.clear();return save()}
 const e=event(id);
 const roster=shuffle(nine(500,i=>i+1)).sort((a,b)=>Math.abs(rival(a).lvl-e.level)-Math.abs(rival(b).lvl-e.level));
 // Quelques habitués reviennent à chaque étape.
 const past=c.history.slice(-12).map(m=>m.id);
 const ids=[0,...new Set([...past,...roster])].slice(0,64);
 const pool=roster.filter(x=>!ids.includes(x));
 c.active={e,ids,mates:e.team?Object.fromEntries(ids.map((x,i)=>[x,pool[i]])):{},wins:{},q:0,rounds:[],groups:null,mine:[],stamp:Date.now()};
 for(const id of ids)c.active.wins[id]=0;
 prepare();const draft=c.active;c.active=null;return draft
}
function stage(n){return n===2?'Finale':n===4?'Demi-finale':n===8?'Quart de finale':n===16?'Huitième de finale':'Tour préliminaire'}
function prepare(){
 const a=c.active;a.pairs=[];a.auto={};
 for(let g=0;g<=4;g++){
 let ids=a.groups?a.groups[g]:shuffle(a.ids.filter(i=>a.wins[i]===g));
 if(ids.length<2)continue;
 if(!a.groups)for(let k=0;k<ids.length;k+=2){
 const avoid=j=>a.rounds.some(rr=>rr.some(p=>(p.l===ids[k]&&p.r===ids[j])||(p.r===ids[k]&&p.l===ids[j])));
 if(avoid(k+1))for(let j=k+2;j<ids.length;j++)if(!avoid(j)){[ids[k+1],ids[j]]=[ids[j],ids[k+1]];break}
 }
 const len=ids.length,cut=a.groups?2**Math.ceil(Math.log2(len))-len:0;
 a.auto[g]=ids.slice(0,cut);
 const final=a.groups&&len===2;
 for(let j=cut;j<len;j+=2){
 let l=ids[j],r=ids[j+1];if(!r)[l,r]=[r,l];
 a.pairs.push({l,r,g,goal:!a.groups?12:final?15:g===4?12:g===3?8:6,label:a.groups?stage(len):'Qualification '+(a.q+1)+' / 4',final:!!final})
 }
 }
}
const current=()=>c.active?.pairs.find(p=>p.l===0);
function sim(p){
 const diff=(rival(p.l).note-rival(p.r).note)/26;
 let win=Math.random()<1/(1+Math.exp(-diff*.6)),lose=Math.floor(p.goal*(.13+.87*Math.random()));
 return win?[p.goal,lose]:[lose,p.goal]
}
function resolve(userScore){
 const a=c.active,knock=!!a.groups,next={};
 for(let g=0;g<=4;g++)next[g]=a.groups?.[g].length===1?a.groups[g]:[...(a.auto[g]||[])];
 for(const p of a.pairs){
 p.s=p.l===0?userScore:api.direct&&api.direct(p)||sim(p);
 const win=p.s[0]>p.s[1]?p.l:p.r;
 if(knock)next[p.g].push(win);else a.wins[win]++;
 if(win)c.ratings[win-1]+=p.final?35:knock?12:8;
 if(p.l===0)a.mine.push(p)
 }
 a.rounds.push(a.pairs);
 if(knock)a.groups=next;
 else if(++a.q===4)a.groups=nine(5,g=>shuffle(a.ids.filter(i=>a.wins[i]===g)));
 if(a.groups&&Object.values(a.groups).every(v=>v.length===1))return true;
 prepare();return false
}
// Le circuit mondial de carrière est simulé. La cote évolue indépendamment des points de saison.
function world(){
 let score=0,previous=10000,rank=10000;
 for(const m of c.history){
  previous=rank;
  const delta=m.s[0]-m.s[1],final=m.label==='Finale';
  score=Math.max(0,score+(delta>0?32+Math.min(12,delta)+(final?24:0):-(10+Math.min(10,-delta))));
  rank=Math.max(1,10000-Math.floor(10000*score/(score+2800))-Math.floor(score/2));
 }
 return {rank,change:previous-rank}
}
function finish(s,stats){
 const a=c.active,p=current();if(!p||s[0]===s[1]||Math.max(...s)<p.goal)return;
 const won=s[0]>s[1],gain=won?(p.final?35:a.groups?12:8):0;
 const b=c.bilan||(c.bilan={matchs:[],pts:0,pieces:0,rang:world().rank}),avant=c.coins;
 b.matchs.push({id:p.r,s,label:p.label});b.pts+=gain;
 c.pts+=gain;c.coins+=won?8:2;
 for(const k of Object.keys(c.totals))c.totals[k]+=stats[k]||0;
 c.history.push({season:c.season,city:a.e.city,id:p.r,s,label:p.label});
 a.check=null;a.direct=null;a.fait=null;
 let done=resolve([...s]);
 // Le tableau à 24 comporte 8 exemptions au premier tour.
 while(!done&&!current())done=resolve(null);
 if(done){
 const g=a.wins[0],champ=a.groups[g][0]===0;
 const summary={id:a.e.id,city:a.e.city,title:a.e.title,g,champ,step:c.done.length,season:c.season};
 c.done.push(summary);c.archive.push(summary);if(champ)c.coins+=25+g*5;
 c.last={...a,summary};c.active=null;if(champ)b.coupe=a.e.city
 }
 b.pieces+=c.coins-avant;
 save()
}
function season(){
 if(c.done.length!==8||c.active)return;
 c.runs.push([c.season,c.pts]);c.season++;c.done=[];c.pts=0;c.ratings.fill(0);c.last=null;save()
}
// Un concours de figuration autour d'une partie en ligne, d'une coupe ou d'une partie libre. Rien n'est enregistré.
function figuration(titre,ville){
 const ids=shuffle(nine(500,i=>i+1)).slice(0,63),pairs=nine(32,i=>({l:i?ids[2*i-1]:0,r:ids[2*i],goal:12,label:titre}));
 return {e:{title:titre,city:ville,team:false,night:false},mates:{},pairs:shuffle(pairs),direct:nine(32,()=>[Math.random()*10|0,Math.random()*10|0])}
}
const api={direct:null,adresse,palet,niveau,bilan,figuration,nomLieu:e=>e.lieu==='stade'?'Stade municipal':e.lieu==='salle'?'Salle omnisport':venues[e.place],preview,world,c,regions,towns,venues,styles,rival,name,unlocked,event,available,enter,current,finish,save,season};
// Un concours commencé avant l'arrivée de la salle et du stade y passe aussi, à la même étape.
if(c.active&&!c.active.e.lieu){c.active.e.lieu=lieu(c.active.e.night,c.done.length);save()}
// Ton match était fini mais l'appli a été fermée pendant que les autres jouaient : le résultat compte quand même.
const f=c.active?.fait;if(f){const a=c.active,d=f.direct;api.direct=p=>{const x=d[a.pairs.indexOf(p)];return x&&Math.max(...x)>=p.goal?x:null};finish(f.s,f.st);api.direct=null;if(c.active?.fait){c.active.fait=null;save()}}
return api
})();