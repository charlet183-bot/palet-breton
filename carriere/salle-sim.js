/* Les autres matchs du concours. Ils tournent à part, hors de l'affichage, avec la même physique (phys.js)
   et les mêmes règles que le match du joueur. Chaque lancer est calculé d'avance puis rejoué à l'écran. */
self.window=self;importScripts('../phys.js');
const P_=self.Phys,BZ=P_.BOARD.z,BH=P_.BOARD.half,BT=P_.BOARD.top,OP=[-.3,P_.HAND[1],P_.HAND[2]];
/* Pas de calcul plus larges que dans le match du joueur : trois fois moins de travail, 2 cm d'écart au plus fréquent. */
P_.World.prototype.step=function(T){this.pending=(this.pending||0)+T;while(this.pending>1e-10){let dt=.002;
 for(const b of this.b)if(!b.sleep&&b.y<.10+Math.max(0,-b.vy)*.0025){const vif=Math.abs(b.vy)>.3||Math.abs(b.vx)+Math.abs(b.vz)>1.5||Math.hypot(...b.L)>.003;dt=Math.min(dt,vif?1/5000:1/3000)}
 if(this.pending+1e-10<dt)break;this.sub(dt);this.pending-=dt}};
const VT=[6.10,6.11,6.14,6.21,6.34,6.53,6.78,7.15,7.71],vJuste=l=>{const x=Math.max(0,Math.min(7.999,(l-25)/5)),i=x|0;return VT[i]+(VT[i+1]-VT[i])*(x-i)};
const rand=a=>(Math.random()*2-1)*a,gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
const pose=b=>!b.nul&&Math.abs(b.x)<=BH&&Math.abs(b.z-BZ)<=BH&&b.y>BT*.8;
class Match{
 constructor(i,o){this.i=i;this.goal=o.goal;this.lv=o.lv;this.pr=o.pr;this.style=o.style;this.duo=o.lv[0].length>1;this.s=[...o.s];this.starter=Math.random()*2|0;this.fini=Math.max(...this.s)>=this.goal;this.pret=0;this.tir=!this.s[0]&&!this.s[1];this.mene()}
 mene(){this.w=new P_.World();this.master=null;this.n=[4,4];this.turn=this.starter;this.tries=3;this.neuf=true;
  // tirer le maître : posé au centre, un palet chacun, sans point
  if(this.tir){const m=this.master=P_.body('m',0);m.x=0;m.z=BZ;m.y=BT+m.h/2;m.q=[0,0,0,1];m.n=P_.axis(m.q);m.bois=m.sleep=true;this.w.b.push(m);this.n=[1,1]}}
 palets(o){return this.w.b.filter(b=>b.kind==='p'&&b.owner===o)}
 dm(b){return Math.max(0,Math.hypot(b.x-this.master.x,b.z-this.master.z)-b.R-this.master.R)}
 dessus(a,b){return a!==b&&a.y>b.y+.0035&&Math.hypot(a.x-b.x,a.z-b.z)<a.R+b.R-.0015&&pose(a)}
 rang(b){return!pose(b)?9:this.dessus(b,this.master)?-1-b.y:this.dm(b)<.0015?0:this.dm(b)}
 best(o){return Math.min(9,...this.palets(o).map(b=>this.rang(b)))}
 /* le coup que ce joueur choisirait */
 choix(t,lv,style){const M=this.master,d=.056,q=this.palets(1-t).filter(pose).sort((a,b)=>this.dm(a)-this.dm(b))[0],perd=this.best(1-t)<this.best(t);
  if(q&&perd&&this.dm(q)<.07&&(lv>0||style===1)&&Math.random()<(style===1?.75:.4))return{l:style===1?29:34,n:2,r:0,x:q.x,z:q.z-(style===1?.16:.13),k:.7};
  if(style===2&&Math.random()<.35){const g=Math.random()<.5?1:-1;return{l:48,n:0,r:50*g,x:M.x+.24*g,z:M.z+.16,k:1}}
  const a=[[0,d+.01],[d*.85,d*.6],[-d*.85,d*.6]][lv?Math.random()*3|0:0];return{l:50,n:-20,r:0,x:M.x+a[0],z:M.z+a[1],k:style===4?.76:1}}
 /* un lancer complet : renvoie tout ce qu'il faut pour le montrer */
 coup(vite){
  const kind=this.master?'p':'m',t=this.turn,j=this.duo&&!this.tir&&(kind==='p'?this.n[t]<=2:this.jm??(this.jm=Math.random()*2|0))?1:0,lv=this.lv[t][j],style=this.style[t][j],[nl,ns,nw]=this.pr[t][j];
  const c=kind==='m'?{l:47+rand(4),n:-14,r:0,x:rand(.12),z:BZ+rand(.12),k:.7}:this.choix(t,lv,style),ez=gauss()*nl*c.k,ex=gauss()*ns*c.k,w=this.w,b=P_.body(kind,t);
  const avant=w.b.map(o=>[o.x,o.y,o.z,...o.q]);w.b.push(b);
  P_.launch(b,OP,vJuste(c.l)+(BZ-c.z-ez)*.77,c.l,Math.atan2(c.x+ex-OP[0],-(c.z+ez-OP[2])),{nose:c.n,roll:c.r,spin:c.r?0:4.5,wob:Math.abs(gauss())*nw,ph:rand(3)});
  const vol=[b.x,b.y,b.z,...b.q];let T=0,choc=0;while(w.busy()&&T<4.5){w.step(1/30);T+=1/30;if(!choc&&(b.bois||b.sol))choc=T;if(!vite)vol.push(b.x,b.y,b.z,...b.q)}
  for(const o of w.b){o.sleep=true;if(o.y<-.5)o.y=.004}
  if(b.sol&&kind==='p'&&Math.abs(b.x)<BH&&Math.abs(b.z-BZ)<BH&&b.y>BT*.8)b.nul=true;
  const e={i:this.i,kind,t,j,vol,choc,neuf:this.neuf,avant,apres:w.b.slice(0,-1).map(o=>[o.x,o.y,o.z,...o.q]),bois:!!b.bois};this.neuf=false;
  let L=w.b;
  if(kind==='m'){if(pose(b)){this.master=b;this.lanceur=t;this.jm=undefined}else{w.b=[];if(--this.tries<=0){this.turn=1-t;this.tries=3}}}
  else if(this.tir){this.n[t]--;const M=this.master;if(!pose(M)){e.fin='rejoue';this.mene();return e}
   w.b=w.b.filter(o=>o===M||pose(o));if(this.n[1-t])this.turn=1-t;else{const a=this.best(0),k=this.best(1);if(a!==k){this.starter=a<k?0:1;this.tir=false}e.fin='tire';this.mene();return e}}
  else if(!pose(this.master)){e.fin='rejoue';this.starter=this.lanceur;this.mene();return e}
  else{this.n[t]--;const dessus=w.b.filter(o=>o===this.master||pose(o));for(const o of dessus)if(o.bases)for(const s of[...o.bases])if(!dessus.includes(s))o.bases.delete(s);w.b=dessus;const a=this.best(0),k=this.best(1);
   if(!this.n[0]&&!this.n[1]){
    if(a>8&&k>8||a===k)e.fin='nulle';else{const g=a<k?0:1,lim=Math.min(9,g?a:k),pts=this.palets(g).filter(p=>this.rang(p)<lim).length;this.s[g]+=pts;this.starter=g;e.fin='mene';e.g=g;e.pts=pts;if(this.s[g]>=this.goal){this.fini=true;e.over=true}}
    e.s=[...this.s];if(!this.fini)this.mene();return e}
   const o=1-t;let q=this.n[t]%2?t:this.n[o]===4||a>8&&k>8?o:a===k?t:a<k?1:0;if(!this.n[q])q=1-q;this.turn=q}
  e.garde=L.map((o,i)=>w.b.includes(o)?1:0);return e}
}
let M=[],options=[],mode='',tic=0;
const reserve=m=>m.fini?9:m.pret; // on nourrit d'abord le match qui a le moins de lancers d'avance
function tour(){tic=0;
 if(mode==='passe'){ // le joueur ne veut plus attendre : on joue tout ce qui reste, sans l'image
  const m=M.find(m=>!m.fini);if(!m){postMessage({t:'tout',s:M.map(m=>m.s)});return}
  const f=performance.now()+30;while(!m.fini&&performance.now()<f)m.coup(true);if(m.fini)postMessage({t:'fin',i:m.i,s:m.s});return relance()}
 const m=M.reduce((a,b)=>reserve(b)<reserve(a)?b:a,M[0]);if(!m||reserve(m)>=2)return;
 const e=m.coup();m.pret++;postMessage({t:'coup',e});relance()}
const relance=()=>{if(!tic)tic=setTimeout(tour,0)};
onmessage=({data:d})=>{
 if(d.t==='init'){M=d.m.map((o,i)=>new Match(i,o));options=d.m;relance()}
 if(d.t==='neuf'){M[d.i]=new Match(d.i,{...options[d.i],s:[0,0]});relance()}
 if(d.t==='pris'){M[d.i].pret--;relance()}
 if(d.t==='passe'){mode='passe';relance()}
};
