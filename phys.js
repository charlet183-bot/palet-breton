/* Physique du palet breton. Unités SI (mètres, kilos, secondes).
   Palet : fonte, 56 mm de diamètre, 150 g. Maître : 45 mm. Planche : peuplier, 70 x 70 x 3 cm. La ligne de lancer est à 5 m du premier bord. */
(function(root){
const G=9.81,RHO=1.2;
const BOARD={x:0,z:-5.35,half:.35,top:.03};
const SIZE={p:{R:.028,h:.008,m:.150},m:{R:.0225,h:.006,m:.075}};
/* k : raideur par point (N/m) ; er : part d'énergie rendue ; mu : frottement ; dig : accroche quand la tranche s'enfonce */
const MAT={
  bois:{k:1.2e5,er:.006,mu:.53,dig:.8,bite:3.2},   // tendre : il garde l'empreinte et rend peu
  herbe:{k:5e3,er:.02,mu:.85,dig:.3}
};
const ROUL={garde:.42,frein:3.4,courbe:.75}; // vitesse gardée au contact, freinage du bois (m/s²), serrage de la courbe
const PTS=[];for(const s of[-1,1]){for(let i=0;i<24;i++)PTS.push([Math.cos(i*Math.PI/12),s,Math.sin(i*Math.PI/12),1]);for(let i=0;i<8;i++)PTS.push([.6*Math.cos(i*Math.PI/4),s,.6*Math.sin(i*Math.PI/4),0])}
let id=0;
function body(kind,owner){const s=SIZE[kind];return{id:id++,kind,owner,R:s.R,h:s.h,m:s.m,It:s.m*(3*s.R*s.R+s.h*s.h)/12,Ia:s.m*s.R*s.R/2,
  x:0,y:0,z:0,vx:0,vy:0,vz:0,L:[0,0,0],q:[0,0,0,1],sleep:true,c:0,still:0,t:0,sol:false,bois:false,w:new Float64Array(PTS.length*3)}}
const axis=q=>[2*(q[0]*q[1]-q[3]*q[2]),1-2*(q[0]*q[0]+q[2]*q[2]),2*(q[1]*q[2]+q[3]*q[0])];
const mulq=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
function rot(q,x,y,z,o,i){const a=q[0],b=q[1],c=q[2],w=q[3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o[i]=x+w*tx+b*tz-c*ty;o[i+1]=y+w*ty+c*tx-a*tz;o[i+2]=z+w*tz+a*ty-b*tx}
/* vitesse de rotation à partir du moment cinétique : donne la précession et la « godille » d'un vrai disque */
function omega(b,n,L){const d=(1/b.Ia-1/b.It)*(n[0]*L[0]+n[1]*L[1]+n[2]*L[2]);return[L[0]/b.It+d*n[0],L[1]/b.It+d*n[1],L[2]/b.It+d*n[2]]}
/* inverse de la masse vue au point r dans la direction u */
function im(b,n,rx,ry,rz,ux,uy,uz){const cx=ry*uz-rz*uy,cy=rz*ux-rx*uz,cz=rx*uy-ry*ux,d=n[0]*cx+n[1]*cy+n[2]*cz;return 1/b.m+(cx*cx+cy*cy+cz*cz-d*d)/b.It+d*d/b.Ia}
function kick(b,rx,ry,rz,jx,jy,jz){b.vx+=jx/b.m;b.vy+=jy/b.m;b.vz+=jz/b.m;b.L[0]+=ry*jz-rz*jy;b.L[1]+=rz*jx-rx*jz;b.L[2]+=rx*jy-ry*jx}

/* ---- Distance exacte entre deux palets (GJK sur les cylindres rétrécis de l'arrondi) ---- */
const ARR=.0008,TOUCHE=2e-5,CHOC={rebond:.5,lent:.12,frotte:.2},V3=new Float64Array(3);
function bout(b,x,y,z){const n=b.n,a=x*n[0]+y*n[1]+z*n[2],px=x-a*n[0],py=y-a*n[1],pz=z-a*n[2],l=Math.hypot(px,py,pz),h=a>0?b.h/2-ARR:ARR-b.h/2,r=l>1e-12?(b.R-ARR)/l:0;return[b.x+h*n[0]+r*px,b.y+h*n[1]+r*py,b.z+h*n[2]+r*pz]}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
/* point du simplexe le plus proche de l'origine : renvoie les poids des sommets gardés */
function proche(S){
  if(S.length==1)return[[S[0],1]];
  if(S.length==2){const[a,b]=S,ab=sub3(b.w,a.w),t=-dot(a.w,ab)/(dot(ab,ab)||1);return t<=0?[[a,1]]:t>=1?[[b,1]]:[[a,1-t],[b,t]]}
  if(S.length==3){const[a,b,c]=S,ab=sub3(b.w,a.w),ac=sub3(c.w,a.w),d1=-dot(ab,a.w),d2=-dot(ac,a.w);if(d1<=0&&d2<=0)return[[a,1]];
    const d3=-dot(ab,b.w),d4=-dot(ac,b.w);if(d3>=0&&d4<=d3)return[[b,1]];const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){const v=d1/(d1-d3);return[[a,1-v],[b,v]]}
    const d5=-dot(ab,c.w),d6=-dot(ac,c.w);if(d6>=0&&d5<=d6)return[[c,1]];const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){const w=d2/(d2-d6);return[[a,1-w],[c,w]]}
    const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));return[[b,1-w],[c,w]]}
    const s=va+vb+vc;if(!(s>0))return[[a,1]];return[[a,va/s],[b,vb/s],[c,vc/s]]}
  let best=null,bd=1/0,dedans=true;const[a,b,c,d]=S;
  for(const[p,q,r,o]of[[a,b,c,d],[a,c,d,b],[a,d,b,c],[b,d,c,a]]){const u=sub3(q.w,p.w),v=sub3(r.w,p.w),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],so=dot(n,sub3(o.w,p.w)),s0=-dot(n,p.w);
    if(so*s0<=0||Math.abs(so)<1e-22){dedans=false;const k=proche([p,q,r]),m=somme(k,'w'),l=dot(m,m);if(l<bd){bd=l;best=k}}}
  return dedans?null:best}
const somme=(k,f)=>{const o=[0,0,0];for(const[s,w]of k)for(let i=0;i<3;i++)o[i]+=s[f][i]*w;return o};
function ecart(a,b){
  const cle='_n'+b.id;let v=a[cle]||[a.x-b.x,a.y-b.y,a.z-b.z],S=[],k=null,ok=false;if(dot(v,v)<1e-16)v=[0,1,0];
  for(let it=0;it<48;it++){const p=bout(a,-v[0],-v[1],-v[2]),q=bout(b,v[0],v[1],v[2]),w=sub3(p,q);
    if(k){const l=dot(v,v);if(l-dot(v,w)<=2e-5*l||S.some(s=>dot(sub3(s.w,w),sub3(s.w,w))<1e-20)){ok=true;break}}
    S.push({w,p,q});k=proche(S);if(!k)break;S=k.map(e=>e[0]);const m=somme(k,'w');if(dot(m,m)<1e-16){k=null;break}v=m;ok=true}
  if(!k||!ok){let n=a[cle]||[a.x-b.x,a.y-b.y,a.z-b.z];const l=Math.hypot(...n)||1;n=n.map(e=>e/l);return{d:-2*ARR,n,p:[(a.x*b.R+b.x*a.R)/(a.R+b.R),(a.y+b.y)/2,(a.z*b.R+b.z*a.R)/(a.R+b.R)]}}
  const d=Math.sqrt(dot(v,v)),n=[v[0]/d,v[1]/d,v[2]/d],p=somme(k,'p'),q=somme(k,'q');a[cle]=n;
  return{d:d-2*ARR,n,p:[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2]}}

function World(){this.b=[];this.on=null;this.inf=false;this.time=0}
World.prototype={
move(b,dt){
  let n=axis(b.q);
  const v=Math.hypot(b.vx,b.vy,b.vz);
  if(v>.5){ // air : traînée et portance d'un disque plat
    const S=Math.PI*b.R*b.R,vn=(b.vx*n[0]+b.vy*n[1]+b.vz*n[2]),f=-.5*RHO*S*1.15*v*vn*dt/b.m,g=-.5*RHO*2*b.R*b.h*.9*v*dt/b.m;
    b.vx+=f*n[0]+g*b.vx;b.vy+=f*n[1]+g*b.vy;b.vz+=f*n[2]+g*b.vz}
  b.vy-=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.t+=dt;
  const w=omega(b,n,b.L),a=Math.hypot(...w)*dt;
  if(a>1e-9){const s=Math.sin(a/2)/a*dt;b.q=mulq([w[0]*s,w[1]*s,w[2]*s,Math.cos(a/2)],b.q);const l=Math.hypot(...b.q);for(let i=0;i<4;i++)b.q[i]/=l}
  b.n=axis(b.q)},
/* force d'un point de contact ; (nx,ny,nz) pousse b vers l'extérieur ; o = autre palet ou null */
contact(b,o,rx,ry,rz,sx,sy,sz,nx,ny,nz,pen,M,dt,share){
  const wb=omega(b,b.n,b.L);let vx=b.vx+wb[1]*rz-wb[2]*ry,vy=b.vy+wb[2]*rx-wb[0]*rz,vz=b.vz+wb[0]*ry-wb[1]*rx;
  if(o){const wo=omega(o,o.n,o.L);vx-=o.vx+wo[1]*sz-wo[2]*sy;vy-=o.vy+wo[2]*sx-wo[0]*sz;vz-=o.vz+wo[0]*sy-wo[1]*sx}
  const vn=vx*nx+vy*ny+vz*nz;
  // Le coefficient de décharge est fixé au premier contact de chaque impact.
  const er=M===MAT.bois?(b.ret||M.er):M.er;
  const u=vn<=0?1:Math.max(er,1-vn/.03);           // le bois écrasé ne repousse presque plus
  let j=M.k*pen*u*dt;
  if(vn<0&&M===MAT.herbe)j+=-vn*2.2*dt;              // l'herbe amortit
  const IM=im(b,b.n,rx,ry,rz,nx,ny,nz)+(o?im(o,o.n,sx,sy,sz,nx,ny,nz):0);
  j=Math.min(j,Math.max(0,-vn)/IM+er*M.k*pen*dt); // un pas de calcul ne crée jamais d'énergie
  if(j<=0)return 0;
  let tx=vx-vn*nx,ty=vy-vn*ny,tz=vz-vn*nz;const vt=Math.hypot(tx,ty,tz);let jt=0;
  if(vt>1e-6){tx/=vt;ty/=vt;tz/=vt;
    // Frottement plus fort à l'arrêt, puis glissement. L'appui se rapproche
    // du centre d'une face bombée lorsque le palet se pose à plat.
    const flat=Math.max(0,1-18*Math.hypot(b.n[0],b.n[2]));
    const drift=Math.hypot(b.vx,b.vz),twist=Math.abs(dot(wb,b.n))*b.R;
    let mu=M.mu;
    if(M===MAT.bois)mu=(mu+.13/(1+vt*15)-.055*vt/(vt+1))*(1-.52*flat*twist/(twist+drift+.005));
    if(M.dig){const lead=(rx*tx+rz*tz)/b.R,tilt=Math.hypot(b.n[0],b.n[2]),d=Math.min(1,pen/.0009);
      mu+=M.dig*d*Math.max(.25,lead)*Math.min(1,tilt*4+.15);                      // la tranche laboure le bois
      if(M.bite&&lead>.3&&tilt>.16)mu+=M.bite*d*lead*Math.min(1,(tilt-.16)*3.5)} // avant plante : la tranche fait coin et tient
    const it=im(b,b.n,rx,ry,rz,tx,ty,tz)+(o?im(o,o.n,sx,sy,sz,tx,ty,tz):0);
    jt=Math.min(mu*j,.8*vt/it/share)}
  const jx=j*nx-jt*tx,jy=j*ny-jt*ty,jz=j*nz-jt*tz;
  kick(b,rx,ry,rz,jx,jy,jz);if(o)kick(o,sx,sy,sz,-jx,-jy,-jz);
  return j},
ground(b,dt){
  const T=BOARD.top;if(b.y-b.R>T+.001)return 0;
  const W=b.w;let c=0,jb=0,jh=0,deep=0,px=0;
  const hit=[],suivi=this.touche,v0=suivi&&[b.vx,b.vy,b.vz],n0=suivi&&[...b.n],L0=suivi&&[...b.L];
  for(let i=0;i<PTS.length;i++){const p=PTS[i];rot(b.q,p[0]*b.R,p[1]*b.h/2,p[2]*b.R,W,i*3);
    const x=b.x+W[i*3],y=b.y+W[i*3+1],z=b.z+W[i*3+2];
    const ix=this.inf?1:BOARD.half-Math.abs(x-BOARD.x),iz=this.inf?1:BOARD.half-Math.abs(z-BOARD.z);
    if(ix>0&&iz>0&&y<T){const e=Math.min(ix,iz);
      if(T-y<=e+.004||T-y<.0035)hit.push(i,0,1,0,T-y,0);
      else if(ix<iz)hit.push(i,Math.sign(x-BOARD.x),0,0,Math.min(ix,.004),0);
      else hit.push(i,0,0,Math.sign(z-BOARD.z),Math.min(iz,.004),0)}
    else if(y<0)hit.push(i,0,1,0,-y,1)}
  c=hit.length/6;
  if(c&&(!b._bois||!b._bois.j)){
    const approach=Math.max(0,-b.vy),slope=Math.hypot(b.n[0],b.n[2]);
    b.ret=.002+.020*(approach/(approach+1.1))/(1+12*slope);
  }
  for(let k=0;k<hit.length;k+=6){const i=hit[k]*3,g=hit[k+5],j=this.contact(b,null,W[i],W[i+1],W[i+2],0,0,0,hit[k+1],hit[k+2],hit[k+3],hit[k+4],g?MAT.herbe:MAT.bois,dt,Math.min(c,3));
    if(g)jh+=j;else{jb+=j;if(hit[k+2]&&hit[k+4]>deep){deep=hit[k+4];px=i}}}
  if(!this.inf&&b.y<.03&&(Math.abs(b.x-BOARD.x)>BOARD.half||Math.abs(b.z-BOARD.z)>BOARD.half)){ // brins d'herbe
    const d=Math.exp(-9*dt);b.vx*=d;b.vz*=d;const e=Math.exp(-14*dt);b.L[0]*=e;b.L[1]*=e;b.L[2]*=e;if(jh&&!b.bois)b.sol=true}
  if(jb)b.bois=true;
  if(b.roule&&(jb||jh)){b.roule=false;if(deep&&jb&&!jh)this.roulePart(b)}
  if(jb&&deep&&this.touche&&!(b._bois&&b._bois.j)){ // nouveau choc : où, dans quel sens et avec quelle énergie
    const w=omega(b,n0,L0),X=W[px],Y=W[px+1],Z=W[px+2],vn=v0[1]+w[2]*X-w[0]*Z;if(vn<-.15)this.touche(b,{x:b.x+X,z:b.z+Z,E:.5*vn*vn/im(b,n0,X,Y,Z,0,1,0),vx:v0[0]+w[1]*Z-w[2]*Y,vz:v0[2]+w[0]*Y-w[1]*X,n:n0})}
  this.note(b,'bois',jb,dt);this.note(b,'herbe',jh,dt);
  return c},
/* La tranche basse accroche le bois. Le côté du contact et le sens
   de déviation sont opposés. Pas d'effet de poignet en vol. */
roulePart(b){
  const n=b.n,v=Math.hypot(b.vx,b.vz);
  if(v<.55)return false;
  const dx=b.vx/v,dz=b.vz/v,up=n[1]<0?-1:1;
  const lat=up*(-dz*n[0]+dx*n[2]),avant=up*(dx*n[0]+dz*n[2]);
  const a=Math.abs(lat),edge=Math.sign(lat);
  if(a<.075)return false;
  const th=Math.asin(Math.min(.996,a));
  // La composante avant du point d'appui renforce le changement de cap.
  const bite=Math.max(0,avant),lean=Math.min(1,a/.72);
  const angle=Math.atan2(bite,a+.14)*.76;
  const u=Math.min(v*.62,v*ROUL.garde*(.39+.72*lean)/(1+bite*.64));
  if(u<.19)return false;
  b.ro={psi:Math.atan2(dx,-dz)-edge*angle,u,th,edge,up,
    frein:ROUL.frein*(1+bite*.73),a:0};
  b.aRoule=true;return true},
roulette(b,dt){
  const o=b.ro;b.t+=dt;
  const turn=ROUL.courbe*G*Math.cos(o.th)/Math.max(.35,Math.sin(o.th));
  o.psi-=o.edge*Math.min(9,turn/Math.max(.45,o.u))*dt;
  o.u=Math.max(0,o.u-o.frein*dt);
  o.th=Math.max(0,o.th-dt*(.40+5*Math.max(0,1-o.u/.94)));
  const sx=Math.sin(o.psi),sz=-Math.cos(o.psi),rx=-sz,rz=sx,S=Math.sin(o.th),C=Math.cos(o.th);
  const ds=o.u*dt;
  b.x+=sx*ds;b.z+=sz*ds;
  // Basculement de la face vers le bois.
  const t=[rx*o.edge*S*o.up,C*o.up,rz*o.edge*S*o.up],n=b.n;
  const cx=n[1]*t[2]-n[2]*t[1],cy=n[2]*t[0]-n[0]*t[2],cz=n[0]*t[1]-n[1]*t[0];
  const cl=Math.hypot(cx,cy,cz),an=Math.atan2(cl,dot(n,t))*(1-Math.exp(-90*dt));
  if(cl>1e-7){const k=Math.sin(an/2)/cl;b.q=mulq([cx*k,cy*k,cz*k,Math.cos(an/2)],b.q)}
  b.n=axis(b.q);
  b.y=BOARD.top+b.R*Math.hypot(b.n[0],b.n[2])+b.h/2*Math.abs(b.n[1]);
  // Transporter la face avec son axe, sans rotation supplémentaire autour
  // de la normale. En cas de choc, transmettre uniquement le basculement.
  const l=Math.hypot(...b.q);for(let i=0;i<4;i++)b.q[i]/=l;
  const k=cl>1e-7?an*b.It/(cl*dt):0;
  b.vx=sx*o.u;b.vz=sz*o.u;b.vy=0;b.L=[cx*k,cy*k,cz*k];b.c=1;
  o.a+=ds;if(o.a>.03){o.a-=.03;this.on&&this.on('bois',.12+.12*o.u,b)}
  const ex=rx*o.edge*b.R*C,ez=rz*o.edge*b.R*C;
  if(o.u<.18||o.th<.07||(!this.inf&&(Math.abs(b.x+ex-BOARD.x)>BOARD.half||Math.abs(b.z+ez-BOARD.z)>BOARD.half)))b.ro=null},
/* Choc entre deux palets. La forme est exacte : un cylindre dont l'arête est arrondie sur 0,8 mm, comme le palet dessiné.
   Le contact se règle en vitesse (choc, puis glissement), jamais par un ressort : un choc ne peut pas créer d'énergie. */
pair(a,b,dt){
  const dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z,lim=Math.hypot(a.R,a.h/2)+Math.hypot(b.R,b.h/2);if(dx*dx+dz*dz+dy*dy>lim*lim)return 0;
  if(dx*dx+dz*dz>(a.R+b.R+1e-4)**2&&Math.abs(a.n[1])>.9999&&Math.abs(b.n[1])>.9999)return 0;
  const g=ecart(a,b);if(g.d>TOUCHE)return 0;
  const n=g.n,A=a.n,B=b.n,ca=n[0]*A[0]+n[1]*A[1]+n[2]*A[2],cb=n[0]*B[0]+n[1]*B[1]+n[2]*B[2],L=[];
  const pt=(x,y,z,d)=>{if(d<TOUCHE)L.push({r:[x-a.x,y-a.y,z-a.z],s:[x-b.x,y-b.y,z-b.z],d,j:0,t:[0,0,0]})};
  if(Math.abs(ca)>.94&&Math.abs(cb)>.94){ // face contre face : l'appui se répartit sur la zone commune
    pt(...g.p,g.d);
    for(const[p,o,sp,so]of[[a,b,-Math.sign(ca),Math.sign(cb)],[b,a,Math.sign(cb),-Math.sign(ca)]])for(let i=0;i<12;i++){const c=Math.cos(i*Math.PI/6)*(p.R-ARR),e=Math.sin(i*Math.PI/6)*(p.R-ARR);rot(p.q,c,sp*p.h/2,e,V3,0);
      const X=p.x+V3[0]-o.x,Y=p.y+V3[1]-o.y,Z=p.z+V3[2]-o.z,h=X*o.n[0]+Y*o.n[1]+Z*o.n[2];if(Math.hypot(X-h*o.n[0],Y-h*o.n[1],Z-h*o.n[2])<o.R-ARR)pt(p.x+V3[0],p.y+V3[1],p.z+V3[2],h*so-o.h/2)}}
  else if(Math.abs(ca)<.3&&Math.abs(cb)<.3){ // tranche contre tranche : appui sur la hauteur commune
    const hd=-(dx*A[0]+dy*A[1]+dz*A[2]),k=Math.abs(A[0]*B[0]+A[1]*B[1]+A[2]*B[2]),lo=Math.max(ARR-a.h/2,hd-(b.h/2-ARR)*k),hi=Math.min(a.h/2-ARR,hd+(b.h/2-ARR)*k);
    if(hi>lo){let ux=n[0]-ca*A[0],uy=n[1]-ca*A[1],uz=n[2]-ca*A[2];const l=Math.hypot(ux,uy,uz);ux/=l;uy/=l;uz/=l;
      for(const t of[lo,hi]){const x=a.x+t*A[0]-ux*a.R,y=a.y+t*A[1]-uy*a.R,z=a.z+t*A[2]-uz*a.R,X=x-b.x,Y=y-b.y,Z=z-b.z,h=X*B[0]+Y*B[1]+Z*B[2];pt(x,y,z,Math.hypot(X-h*B[0],Y-h*B[1],Z-h*B[2])-b.R)}}
    if(!L.length)pt(...g.p,g.d)}
  else pt(...g.p,g.d);
  if(!L.length)return 0;
  const vit=c=>{const wa=omega(a,A,a.L),wb=omega(b,B,b.L),r=c.r,s=c.s;return[a.vx+wa[1]*r[2]-wa[2]*r[1]-b.vx-wb[1]*s[2]+wb[2]*s[1],a.vy+wa[2]*r[0]-wa[0]*r[2]-b.vy-wb[2]*s[0]+wb[0]*s[2],a.vz+wa[0]*r[1]-wa[1]*r[0]-b.vz-wb[0]*s[1]+wb[1]*s[0]]};
  if(a.sleep!==b.sleep)for(const c of L)if(Math.hypot(...vit(c))>.05){
    const p=a.sleep?a:b;p.sleep=false;p.still=0;p.t=0;p.c=0;break
  }
  const fa=a.sleep?0:1,fb=b.sleep?0:1,pousse=(c,x,y,z)=>{if(fa)kick(a,...c.r,x,y,z);if(fb)kick(b,...c.s,-x,-y,-z)};
  const inv=(c,x,y,z)=>(fa?im(a,A,...c.r,x,y,z):0)+(fb?im(b,B,...c.s,x,y,z):0);
  for(const c of L){const v=vit(c),vn=v[0]*n[0]+v[1]*n[1]+v[2]*n[2];c.k=1/inv(c,...n);const flat=Math.min(Math.abs(ca),Math.abs(cb));
    const restitution=CHOC.rebond*(1-.43*flat*flat)*Math.min(1,Math.max(0,(-vn-CHOC.lent)/.55));
    c.v=vn<-CHOC.lent?-restitution*vn:c.d>0?-c.d/dt:0}
  let J=0;
  for(let it=0;it<6;it++)for(const c of L){
    let v=vit(c);const vn=v[0]*n[0]+v[1]*n[1]+v[2]*n[2],j0=c.j;c.j=Math.max(0,j0+(c.v-vn)*c.k);const dj=c.j-j0;if(dj)pousse(c,dj*n[0],dj*n[1],dj*n[2]);
    v=vit(c);const w=v[0]*n[0]+v[1]*n[1]+v[2]*n[2],x=v[0]-w*n[0],y=v[1]-w*n[1],z=v[2]-w*n[2],l=Math.hypot(x,y,z);if(l<1e-6||!c.j)continue;
    const k=1/inv(c,x/l,y/l,z/l),o=c.t;let X=o[0]-x*k,Y=o[1]-y*k,Z=o[2]-z*k;const m=Math.hypot(X,Y,Z),M=(CHOC.frotte+.11/(1+l*24))*c.j;if(m>M){X*=M/m;Y*=M/m;Z*=M/m}
    pousse(c,X-o[0],Y-o[1],Z-o[2]);c.t=[X,Y,Z]}
  for(const c of L)J+=c.j;
  const p=-g.d-2e-5;if(p>0&&fa+fb){const q=p*.2/(fa/a.m+fb/b.m),ka=fa*q/a.m,kb=fb*q/b.m;a.x+=n[0]*ka;a.y+=n[1]*ka;a.z+=n[2]*ka;b.x-=n[0]*kb;b.y-=n[1]*kb;b.z-=n[2]*kb} // les écarte sans leur donner de vitesse
  // Un palet posé en hauteur dépend de son support, même à l'arrêt.
  if(Math.abs(n[1])>.32){
    const top=n[1]>0?a:b,base=top===a?b:a;
    if(!top.sleep){if(!top.bases)top.bases=new Set();top.bases.add(base)}
  }
  a._fj=(a._fj||0)+J;
  return J>0||g.d<=0?L.length:0},
note(b,m,j,dt){ // regroupe un choc en un seul son
  const k='_'+m;let s=b[k]||(b[k]={j:0,q:1});
  if(j>0){s.j+=j;s.q=0;s.d=(s.d||0)+dt;if(s.d>.0035&&!s.e){s.e=1;this.on&&this.on(m,s.j/b.m,b)}}
  else if(s.j){s.q+=dt;if(s.q>.004){if(!s.e&&this.on)this.on(m,s.j/b.m,b);s.j=0;s.d=0;s.e=0;s.q=1}}},
sub(dt){
  const B=this.b;
  for(const b of B){
    if(b.sleep&&b.bases?.size)for(const support of b.bases){
      if(!support.sleep||!B.includes(support)){b.sleep=false;b.t=0;b.still=0;break}
    }
    if(!b.sleep)b.bases?.clear();
  }
  for(const b of B){if(!b.n)b.n=axis(b.q);if(!b.sleep)b.ro?this.roulette(b,dt):this.move(b,dt)}
  for(const b of B)if(!b.sleep&&!b.ro)b.c=this.ground(b,dt);
  for(let i=0;i<B.length;i++)for(let k=i+1;k<B.length;k++)if(!(B[i].sleep&&B[k].sleep)){const c=this.pair(B[i],B[k],dt);if(c){B[i].c+=c;B[k].c+=c;B[i].ro=B[k].ro=null}}
  for(const b of B){this.note(b,'fer',b._fj||0,dt);b._fj=0} // le son part même si les palets se séparent aussitôt
  for(const b of B)if(!b.sleep){const w=omega(b,b.n,b.L),s=Math.hypot(b.vx,b.vy,b.vz)+Math.hypot(...w)*b.R;
    b.still=b.c&&s<.018?b.still+dt:0;if(b.c&&s<.065){const d=Math.exp(-6*dt);b.vx*=d;b.vz*=d;b.L[0]*=d;b.L[1]*=d;b.L[2]*=d}
    if(b.still>.065||b.t>8||b.y<-1){b.sleep=true;b.vx=b.vy=b.vz=0;b.L=[0,0,0]}}
  this.time+=dt},
/* avance de T secondes : grands pas en vol, pas très fins au contact */
step(T){
  // Conserver les fractions de pas entre images (30, 60 ou 120 Hz).
  this.pending=(this.pending||0)+T;
  while(this.pending>1e-10){
    let dt=.001;
    for(const b of this.b)if(!b.sleep&&b.y<.10+Math.max(0,-b.vy)*.0011){
      const fast=Math.abs(b.vy)>.3||Math.abs(b.vx)+Math.abs(b.vz)>1.5||Math.hypot(...b.L)>.003;
      dt=Math.min(dt,fast?1/16000:1/8000);
    }
    if(this.pending+1e-10<dt)break;
    this.sub(dt);this.pending-=dt
  }
},
busy(){return this.b.some(b=>!b.sleep)}
};
/* nose : avant du palet relevé (degrés) ; roll : penché sur le côté ; spin : tours par seconde ; wob : godille 0..1 */
function launch(b,p,v,loft,side,{nose=10,roll=0,spin=4.5,wob=0,ph=0}={}){const D=Math.PI/180,c=Math.cos(loft*D)*v;
  b.x=p[0];b.y=p[1];b.z=p[2];b.vx=Math.sin(side)*c;b.vz=-Math.cos(side)*c;b.vy=Math.sin(loft*D)*v;
  const a=nose*D/2,r=-roll*D/2;b.q=mulq([Math.sin(a),0,0,Math.cos(a)],[0,0,Math.sin(r),Math.cos(r)]);
  const onEdge=Math.abs(roll)>=8;
  if(onEdge)b.q=mulq([0,-Math.sin(side/2),0,Math.cos(side/2)],b.q);
  const n=b.n=axis(b.q),S=onEdge?0:(roll>0?-1:1)*spin*2*Math.PI;
  // moment cinétique : rotation propre + petite composante de travers = godille
  let ux=n[1],uy=-n[0],l=Math.hypot(ux,uy)||1;ux/=l;uy/=l;const wx=uy*0-n[2]*0,W=wob*S*b.It*1.1;
  const e1=[ux,uy,0],e2=[n[1]*0-n[2]*uy,n[2]*ux-n[0]*0,n[0]*uy-n[1]*ux],C=Math.cos(ph)*W,Q=Math.sin(ph)*W;
  b.L=[0,1,2].map(i=>n[i]*S*b.Ia+e1[i]*C+e2[i]*Q);
  b.sleep=false;b.still=0;b.t=0;b.sol=false;b.bois=false;b.roule=onEdge;b.roll=roll;b.nose=nose;b.ro=null}
const HAND=[.03,1.12,-.35];
function trial(kind,v,loft,o){const w=new World();w.inf=true;const b=body(kind,0);w.b=[b];launch(b,HAND,v,loft,0,o);while(!b.sleep)w.step(1/60);return b}
/* vitesse qui arrête le palet à la distance z, pour cet angle */
function speedFor(kind,z,loft,o){let a=4,b=9.5;for(let i=0;i<10;i++){const m=(a+b)/2;trial(kind,m,loft,o).z>z?a=m:b=m}return(a+b)/2}
root.Phys={ecart,CHOC,World,body,launch,axis,omega,BOARD,SIZE,MAT,ROUL,HAND,trial,speedFor,mulq};
})(typeof window==='undefined'?globalThis:window);

