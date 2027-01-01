/* La salle omnisport, ou le stade de foot (couvert=false, décor dans stade.js). Tous les matchs du tour s'y jouent en même temps : le tien au premier plan,
   les autres calculés par salle-sim.js et montrés ici, planche par planche. */
window.Salle=(T,sc,ren,h,{route,duel,BZ,BH,BT,HAND,boisTex,bruit,autres,fini,sansFin=false,noms,couvert=true,herbeTex})=>{
const PAS=2.5,ZB=-14.95,SOL=couvert?-.012:0,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),un=l=>l[Math.random()*l.length|0],borne=(x,a,b)=>Math.max(a,Math.min(b,x));
const root=new T.Group();root.name='Salle omnisport';sc.add(root);
/* ---------- plan de la salle : deux rangées qui se font face, ta planche au centre du monde ---------- */
const paires=route.pairs,NL=paires.length,col=Math.ceil(NL/2),moi=paires.indexOf(duel);
const place=paires.map((_,i)=>[i%col,i/col|0]);
{const c=place[moi][0],b=borne(c,Math.min(3,col-1>>1),Math.max(col-4,col-1>>1)),j=place[moi][1]*col+b;if(b!==c&&place[j])[place[moi],place[j]]=[place[j],place[moi]]} // jamais tout au bord
const [mc,mr]=place[moi];
const L=place.map(([c,r],i)=>({i,num:r*col+c+1,x:(c-mc)*PAS*(mr?-1:1),dos:r!==mr,p:paires[i]}));
const cx=((col-1)/2-mc)*PAS*(mr?-1:1),W2=Math.max(21,col*PAS/2+2.2),X0=cx-W2,X1=cx+W2,Z0=5.8,Z1=-22.4,HT=8.4;
const ici=(l,x,z)=>l.dos?[l.x-x,ZB-z]:[l.x+x,z];
/* ---------- lumière ---------- */
const env=!couvert?null:(()=>{const s=new T.Scene(),b=(w,q,d,x,y,z,c,k=1)=>{const m=new T.Mesh(new T.BoxGeometry(w,q,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.BackSide}));m.position.set(x,y,z);s.add(m);return m};
 b(30,9,20,0,3,0,'#b3b0a8',.62);const sol=new T.Mesh(new T.PlaneGeometry(30,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:new T.Color('#b98a55').multiplyScalar(.55)}));sol.position.y=-1.4;s.add(sol);
 for(let i=-2;i<3;i++)for(let j=-1;j<2;j++){const n=new T.Mesh(new T.BoxGeometry(1.1,.1,3.6),new T.MeshBasicMaterial({color:new T.Color('#fff6e6').multiplyScalar(11)}));n.position.set(i*5.2,7.2,j*6);s.add(n)}
 const pm=new T.PMREMGenerator(ren),e=pm.fromScene(s,.02).texture;pm.dispose();return e})();
const toile=(w,q,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=q;f(c.getContext('2d'),w,q);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const std=o=>new T.MeshStandardMaterial({roughness:.85,...o}),plat=o=>new T.MeshBasicMaterial(o);
const mets=(g,m,x=0,y=0,z=0,ry=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;root.add(o);return o};
const O=new T.Object3D(),semis=(g,m,l,ombre)=>{const o=new T.InstancedMesh(g,m,l.length);l.forEach(([x,y,z,sx=1,sy=1,sz=1,ry=0,rx=0],i)=>{O.position.set(x,y,z);O.rotation.set(rx,ry,0);O.scale.set(sx,sy,sz);O.updateMatrix();o.setMatrixAt(i,O.matrix)});o.frustumCulled=false;o.receiveShadow=!!ombre;root.add(o);return o};
/* ---------- parquet et lignes ---------- */
if(couvert){
const parquet=toile(1024,1024,(k,w)=>{const n=16,e=w/n;for(let j=0;j<n;j++){let x=-Math.random()*300;while(x<w){const l=rnd(150,340),t=rnd(-9,9);k.fillStyle=`rgb(${184+t},${132+t*.95},${80+t*.8})`;k.fillRect(x,j*e,l,e);k.globalAlpha=.10;for(let q=0;q<9;q++){k.fillStyle=q%2?'#7a4c22':'#f3cf9a';k.fillRect(x+rnd(l*.2),j*e+rnd(e),l*rnd(.3,.8),rnd(.6,2.2))}k.globalAlpha=1;k.fillStyle='#6d441e88';k.fillRect(x+l-1.2,j*e,1.6,e);x+=l}k.fillStyle='#6d441e66';k.fillRect(0,j*e,w,1.4)}},1);
parquet.repeat.set((X1-X0)/1.6,(Z0-Z1)/1.6);
mets(new T.PlaneGeometry(X1-X0,Z0-Z1).rotateX(-Math.PI/2),std({map:parquet,roughness:.34,envMapIntensity:.95}),cx,SOL,(Z0+Z1)/2).receiveShadow=true;
{// reflets des rampes sur le vernis, et ombre au pied des murs
 const t=toile(512,320,(k,w,q)=>{k.clearRect(0,0,w,q);for(let i=0;i<9;i++)for(let j=0;j<4;j++){const x=(i+.5)*w/9,y=(j+.5)*q/4,g=k.createRadialGradient(x,y,0,x,y,34);g.addColorStop(0,'rgba(255,246,226,.30)');g.addColorStop(1,'rgba(255,246,226,0)');k.save();k.fillStyle=g;k.fillRect(x-40,y-40,80,80);k.restore()}
  for(const [a,b,c,d] of [[0,0,0,34],[0,q,0,q-34],[0,0,30,0],[w,0,w-30,0]]){const g=k.createLinearGradient(a,b,c||a,d||b);g.addColorStop(0,'rgba(28,16,6,.5)');g.addColorStop(1,'rgba(28,16,6,0)');k.fillStyle=g;k.fillRect(0,0,w,q)}});
 const m=mets(new T.PlaneGeometry(X1-X0,Z0-Z1).rotateX(-Math.PI/2),plat({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),cx,SOL+.001,(Z0+Z1)/2);m.renderOrder=-1}
{// terrain de hand 40 x 20, de basket et de volley : les tracés habituels
 const zc=(Z0+Z1)/2+.6,z=[[],[],[],[]],ligne=(k,x0,z0,x1,z1,e=.05)=>{const l=Math.hypot(x1-x0,z1-z0);z[k].push([(x0+x1)/2,SOL+.002+k*.0004,(z0+z1)/2,l+e,1,e,-Math.atan2(z1-z0,x1-x0)])},arc=(k,x,y,r,a,b,n=26)=>{for(let i=0;i<n;i++){const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;ligne(k,x+r*Math.cos(u),y+r*Math.sin(u),x+r*Math.cos(v),y+r*Math.sin(v))}},cadre=(k,x,y,a,b)=>{ligne(k,x-a,y-b,x+a,y-b);ligne(k,x+a,y-b,x+a,y+b);ligne(k,x+a,y+b,x-a,y+b);ligne(k,x-a,y+b,x-a,y-b)};
 cadre(0,cx,zc,20,10);ligne(0,cx,zc-10,cx,zc+10);for(const s of[-1,1]){arc(0,cx+s*20,zc-1.5,6,s>0?Math.PI:-Math.PI/2,s>0?1.5*Math.PI:0,14);arc(0,cx+s*20,zc+1.5,6,s>0?Math.PI/2:0,s>0?Math.PI:Math.PI/2,14);ligne(0,cx+s*14,zc-1.5,cx+s*14,zc+1.5)}
 cadre(1,cx,zc,14,7.5);arc(1,cx,zc,1.8,0,6.2832);for(const s of[-1,1]){cadre(1,cx+s*11.1,zc,2.9,2.45);arc(1,cx+s*12.4,zc,6.75,s>0?Math.PI*.5:-Math.PI*.5,s>0?Math.PI*1.5:Math.PI*.5,30)}
 cadre(2,cx,zc,9,4.5);for(const s of[-1,1])ligne(2,cx+s*3,zc-4.5,cx+s*3,zc+4.5);for(const q of[-1,0,1])cadre(3,cx+q*11,zc,3.05,6.7);
 z.forEach((l,k)=>semis(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),plat({color:['#f4efe2','#20498f','#c23a2b','#2b7a4b'][k],polygonOffset:true,polygonOffsetFactor:-1}),l).renderOrder=-1)}
}
/* ---------- planches, tapis de paille, lignes de lancer ---------- */
const TL=1.75,TP=2.75,TC=BZ-.32; // tapis : largeur, longueur, centre
if(couvert){const paille=toile(1024,1600,(k,w,q)=>{k.fillStyle='#a8874c';k.fillRect(0,0,w,q);
 // tressage en chevrons : des brins de paille posés en biais, une bande sur deux dans l'autre sens
 const b=44;for(let x=0,c=0;x<w;x+=b,c++)for(let y=-b;y<q+b;y+=6.5){const t=rnd(-30,28),s=c%2?1:-1;k.strokeStyle=`rgb(${186+t},${152+t*.95},${94+t*.7})`;k.lineWidth=5.2;k.beginPath();k.moveTo(x+1,y);k.lineTo(x+b-1,y+s*b*.55);k.stroke();k.strokeStyle='#4f391844';k.lineWidth=1.2;k.beginPath();k.moveTo(x+1,y+3);k.lineTo(x+b-1,y+s*b*.55+3);k.stroke()}
 for(let x=0;x<w;x+=b){k.fillStyle='#5d451f40';k.fillRect(x-1.5,0,3,q)}
 for(let i=0;i<900;i++){k.strokeStyle=un(['#e8cf9266','#7d612d55','#d8bb7a66']);k.lineWidth=1.3;const x=rnd(w),y=rnd(q),a=rnd(6.3);k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x+9*Math.cos(a),y+9*Math.sin(a),x+20*Math.cos(a+.5),y+20*Math.sin(a+.5));k.stroke()}
 k.strokeStyle='#7c5a26';k.lineWidth=26;k.strokeRect(13,13,w-26,q-26);k.strokeStyle='#8f6b32';k.lineWidth=3;k.strokeRect(30,30,w-60,q-60);
 // ombre portée douce de la planche
 const px=w/TL,x0=w/2-BH*px,y0=(TP/2-(TC-BZ)-BH)*px;k.save();k.shadowColor='rgba(30,18,4,.85)';k.shadowBlur=46;k.fillStyle='#4a3515';k.fillRect(x0+2,y0+2,2*BH*px-4,2*BH*px-4);k.restore()});
const gT=new T.PlaneGeometry(TL,TP).rotateX(-Math.PI/2),tap=std({map:paille,bumpMap:paille,bumpScale:.6,roughness:1,envMapIntensity:.7}),TA=L.map(l=>{const[x,z]=ici(l,0,TC);return[x,0,z,1,1,1,l.dos?Math.PI:0]});
semis(gT,tap,TA,1);semis(new T.BoxGeometry(TL+.01,.011,TP+.01),std({color:'#8a6a34'}),TA.map(a=>[a[0],-.0062,a[2]]))}
else{// sur l'herbe : la planche est posée à même le terrain, avec son ombre
 const t=toile(256,256,(k,w)=>{k.clearRect(0,0,w,w);k.shadowColor='rgba(10,18,2,.9)';k.shadowBlur=26;k.fillStyle='#1d2a0c';k.fillRect(48,48,160,160)});semis(new T.PlaneGeometry(BH*3.2,BH*3.2).rotateX(-Math.PI/2),plat({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-3}),L.map(l=>{const[x,z]=ici(l,-.02,BZ);return[x,.004,z]}))}
const bois=new T.Texture(boisTex);bois.colorSpace=T.SRGBColorSpace;bois.anisotropy=8;bois.needsUpdate=true;
const tran=std({color:'#d8b98a'});{const o=semis(new T.BoxGeometry(BH*2,BT,BH*2),[tran,tran,std({map:bois,roughness:.75,envMapIntensity:.6}),tran,tran,tran],L.filter(l=>l.i!==moi).map(l=>{const[x,z]=ici(l,0,BZ);return[x,BT/2,z,1,1,1,l.dos?Math.PI:0]}));o.name='planches'}
semis(new T.PlaneGeometry(2.2,.05).rotateX(-Math.PI/2),plat({color:'#fffdf4',polygonOffset:true,polygonOffsetFactor:-2}),L.map(l=>{const[x,z]=ici(l,0,.0);return[x,SOL+.004,z]}));
/* ---------- marqueurs : un panneau par planche ---------- */
const A8=4,AH=Math.ceil(NL/A8),CW=256,CH=150,AT=document.createElement('canvas');AT.width=1024;AT.height=CH*AH;const ak=AT.getContext('2d'),at=new T.CanvasTexture(AT);at.colorSpace=T.SRGBColorSpace;at.anisotropy=4;
const police=(k,s,p=800)=>k.font=p+' '+s+'px "Barlow Condensed","Arial Narrow",sans-serif';
let atSale=true;function marque(l,s){const x=(l.i%A8)*CW,y=(l.i/A8|0)*CH,k=ak;k.fillStyle='#12203f';k.fillRect(x,y,CW,CH);k.fillStyle=l.i===moi?'#ffc91f':'#e9edf5';k.fillRect(x,y,CW,38);k.textAlign='center';k.textBaseline='middle';k.fillStyle='#12203f';police(k,33);k.fillText('PLANCHE '+l.num,x+CW/2,y+21);
 for(const q of[0,1]){k.fillStyle=l.over?(s[q]>s[1-q]?'#ffc91f':'#26375e'):'#fff';k.fillRect(x+10+q*121,y+48,115,92);k.fillStyle=l.over&&s[q]<s[1-q]?'#8b9abb':'#12203f';police(k,96);k.fillText(s[q],x+67+q*121,y+98)}atSale=true}
{const p=[],u=[],n=[],ix=[],piq=[];for(const l of L){const w=.46,q=.27,y=.52,[x0,z0]=ici(l,-1.02,BZ-.95),cs=l.dos?-1:1,b=p.length/3,U=(l.i%A8)/A8,V=1-((l.i/A8|0)+1)/AH;
  for(const[a,c]of[[0,0],[1,0],[1,1],[0,1]]){p.push(x0+(a-.5)*w*cs,y+(c-.5)*q,z0-(c-.5)*.07*cs);u.push(U+a/A8,V+c/AH);n.push(0,.2,cs)}ix.push(b,b+1,b+2,b,b+2,b+3);for(const[a,c]of[[1,0],[0,0],[0,1],[1,1]]){p.push(x0+(a-.5)*w*cs,y+(c-.5)*q,z0-(c-.5)*.07*cs-.012*cs);u.push(U+(1-a)/A8,V+c/AH);n.push(0,.2,-cs)}ix.push(b+4,b+5,b+6,b+4,b+6,b+7);piq.push([x0-.15*cs,.20,z0-.025*cs,.016,.42,.016],[x0+.15*cs,.20,z0-.025*cs,.016,.42,.016])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);
 mets(g,plat({map:at})).frustumCulled=false;semis(new T.BoxGeometry(1,1,1),std({color:'#3a4048'}),piq)}
/* ---------- murs, tribune, charpente ---------- */
const xl=X1-X0,ZT=couvert?-17.5:-24.5; // la tribune commence ici
if(couvert){
const bardage=toile(512,512,(k,w,q)=>{k.fillStyle='#eceae2';k.fillRect(0,0,w,q);for(let x=0;x<w;x+=32){k.fillStyle='#00000012';k.fillRect(x,0,3,q);k.fillStyle='#ffffff40';k.fillRect(x+3,0,3,q)}},1),lambris=toile(512,256,(k,w,q)=>{for(let x=0;x<w;x+=64){const t=rnd(-8,8);k.fillStyle=`rgb(${41+t},${88+t},${140+t})`;k.fillRect(x,0,64,q);k.fillStyle='#0003';k.fillRect(x,0,3,q);k.fillStyle='#ffffff18';k.fillRect(x+3,0,2,q)}},1);
const mur=(w,x,z,ry)=>{const a=bardage.clone(),b=lambris.clone();a.needsUpdate=b.needsUpdate=true;a.repeat.set(w/3,2);b.repeat.set(w/3.2,1);mets(new T.PlaneGeometry(w,HT-2.2),std({map:a,envMapIntensity:.8}),x,2.2+(HT-2.2)/2,z,ry);mets(new T.PlaneGeometry(w,2.2),std({map:b,roughness:.6,envMapIntensity:.8}),x,1.1,z,ry);
 const n=Math.floor(w/3.4);const f=[];for(let i=0;i<n;i++){const d=(i-(n-1)/2)*3.4;f.push([x+d*Math.cos(ry),6.9,z-d*Math.sin(ry),1,1,1,ry])}const v=semis(new T.PlaneGeometry(2.7,1.25),plat({color:new T.Color(route.e.night?'#1c2740':'#cfe6f7').multiplyScalar(1.15)}),f);v.position.set(.03*Math.sin(ry),0,.03*Math.cos(ry))};
mur(xl,cx,Z1,0);mur(xl,cx,Z0,Math.PI);mur(Z0-Z1,X0,(Z0+Z1)/2,Math.PI/2);mur(Z0-Z1,X1,(Z0+Z1)/2,-Math.PI/2);
mets(new T.PlaneGeometry(xl,Z0-Z1).rotateX(Math.PI/2),plat({color:'#9a9da3'}),cx,HT,(Z0+Z1)/2);
{const p=[],t=[],r=[];for(let x=X0+2.6;x<X1;x+=5.2){p.push([x,HT-.25,(Z0+Z1)/2,.16,.16,Z0-Z1],[x,HT-1.15,(Z0+Z1)/2,.13,.13,Z0-Z1]);for(let z=Z1+1;z<Z0;z+=1.5)t.push([x,HT-.7,z,.055,1.13,.055,0,z%3<1.5?.7:-.7])}
 for(const z of[Z1,Z0])for(let x=X0+2.6;x<X1;x+=5.2)if(z>0||Math.abs(x-cx)>4.2)p.push([x,HT/2,z+(z<0?.12:-.12),.3,HT,.2]);
 for(let x=X0+5.2;x<X1-2;x+=5.2)for(let z=Z1+3.5;z<Z0-1;z+=5.4)r.push([x,HT-1.32,z]);
 const acier=std({color:'#c9ccd0',roughness:.6});semis(new T.BoxGeometry(1,1,1),acier,p);semis(new T.BoxGeometry(1,1,1),acier,t);semis(new T.BoxGeometry(.55,.07,1.9),plat({color:new T.Color(2.2,2.12,1.95)}),r);semis(new T.BoxGeometry(.66,.05,2.0),std({color:'#e8e8e4'}),r.map(a=>[a[0],a[1]+.05,a[2]]))}
}
const GR=couvert?4:6,TW=couvert?Math.min(34,xl-7):42,sieges=[];
{const beton=[],bancs=[];for(let j=0;j<GR;j++){const y=.42*(j+1),z=ZT-.55-j*.95;beton.push([cx,y/2+SOL,z-.0,TW,y,.95]);const n=TW/.62|0;for(let i=0;i<n;i++){const x=cx+(i-(n-1)/2)*.62;if(Math.abs(i%14-13)<.5)continue;bancs.push([x,y+.03,z-.12,.5,.05,.42],[x,y+.24,z-.35,.5,.38,.045]);sieges.push([x,y,z-.02])}}
 semis(new T.BoxGeometry(1,1,1),std({color:'#a9a9a6'}),beton);semis(new T.BoxGeometry(1,1,1),std({color:'#b3362c',roughness:.5}),bancs);
 const b=[];for(let x=-TW/2;x<=TW/2+.01;x+=2)b.push([cx+x,.5,ZT+.05,.045,1,.045]);b.push([cx,.98,ZT+.05,TW,.05,.05],[cx,.6,ZT+.05,TW,.03,.03]);semis(new T.BoxGeometry(1,1,1),std({color:'#dfe3e6',roughness:.45}),b)}
/* bâches au mur et sur la rambarde */
const bache=(txt,fond,encre,w,q,x,y,z,ry=0,deux)=>mets(new T.PlaneGeometry(w,q),std({map:toile(1024,Math.round(1024*q/w),(k,a,b)=>{k.fillStyle=fond;k.fillRect(0,0,a,b);k.fillStyle=encre;k.fillRect(0,b*.93,a,b*.07);k.textAlign='center';k.textBaseline='middle';police(k,b*(deux?.44:.62));k.fillText(txt,a/2,b*(deux?.34:.50),a*.92);if(deux){police(k,b*.26,600);k.fillText(deux,a/2,b*.70,a*.92)}}),side:T.DoubleSide,roughness:.75}),x,y,z,ry);
const ville=route.e.city.toUpperCase();
for(let i=-2;i<=2;i++)bache(un([0])||['PALET BRETON',ville,'CLUB DE PALET','OPEN DE '+ville,'BUVETTE & GALETTES'][i+2],['#17191c','#12346b','#a92432','#12346b','#d9a21b'][i+2],['#fff','#ffc91f','#fff','#fff','#17191c'][i+2],3.6,.46,cx+i*5.4,.74,ZT+.085);
if(couvert){bache(route.e.title.toUpperCase(),'#12346b','#ffc91f',9,1.35,X0+.05,4.1,-8.5,Math.PI/2,route.e.team?'64 équipes · 32 planches':'64 joueurs · 32 planches');bache('PALET BRETON','#17191c','#fff',9,1.35,X1-.05,4.1,-8.5,-Math.PI/2,'Merci aux bénévoles')}
const breton=toile(672,432,k=>{k.fillStyle='#f6f4ee';k.fillRect(0,0,672,432);k.fillStyle='#17181a';for(let i=0;i<9;i+=2)k.fillRect(0,i*48,672,48);k.fillStyle='#f6f4ee';k.fillRect(0,0,272,192);k.fillStyle='#17181a';for(const[y,n]of[[36,4],[96,3],[156,4]])for(let i=0;i<n;i++){const x=136+(i-(n-1)/2)*64;k.beginPath();k.moveTo(x,y-14);k.lineTo(x+9,y+20);k.lineTo(x,y+14);k.lineTo(x-9,y+20);k.fill();for(const[a,b]of[[0,-16],[-10,-7],[10,-7]]){k.beginPath();k.arc(x+a,y+b,4.2,0,7);k.fill()}}});
 if(couvert)for(const s of[-1,1])mets(new T.PlaneGeometry(2.8,1.8),std({map:breton,roughness:.9}),cx+s*9.5,4.35,Z1+.06);
/* tableau lumineux : les scores de toute la salle, page après page */
const YE=couvert?4.75:8.1,ZE=couvert?Z1+.215:ZT-.2;const ecr=toile(1024,512,()=>{}),ek=ecr.image.getContext('2d');mets(new T.BoxGeometry(7.0,3.6,.16),std({color:'#15181d'}),cx,YE,ZE-.095);mets(new T.PlaneGeometry(6.8,3.4),plat({map:ecr,toneMapped:false}),cx,YE,ZE);
let page=0;const nomC=id=>Circuit.name(id),duoNom=id=>nomC(id).split(' ').at(-1);
function ecran(){const n=Math.ceil(NL/8);page=(page+1)%n;const k=ek;k.fillStyle='#05080f';k.fillRect(0,0,1024,512);k.textBaseline='middle';k.textAlign='left';k.fillStyle='#ffc91f';police(k,44);k.fillText(duel.label.toUpperCase(),26,36,690);k.textAlign='right';k.fillStyle='#8fa3c7';police(k,34,600);k.fillText('page '+(page+1)+'/'+n,998,36);
 [...L].sort((a,b)=>a.num-b.num).slice(page*8,page*8+8).forEach((l,j)=>{const y=92+j*53,s=l.s;k.fillStyle=l.i===moi?'#26406f':j%2?'#0b1220':'#0f182a';k.fillRect(16,y-25,992,50);k.textAlign='left';k.fillStyle='#8fa3c7';police(k,34,600);k.fillText(l.num,30,y);
  for(const q of[0,1]){const g=l.over&&s[q]>s[1-q];k.textAlign=q?'left':'right';k.fillStyle=g?'#ffc91f':l.over?'#6d7c99':'#fff';police(k,38,g?800:600);k.fillText((l.i===moi&&noms?String(noms()[q]||'…'):duoNom(q?l.p.r:l.p.l)).toUpperCase(),q?620:404,y,310)}
  k.textAlign='center';police(k,42);k.fillStyle=l.over?'#ffc91f':'#7dff9a';k.fillText(s.join(' – '),512,y)});ecr.needsUpdate=true}
/* mobilier : table de marque, buvette, buts de hand poussés sur le côté, paniers relevés */
{const tb=[],no=[],zt=Z0-1.0;for(let i=0;i<4;i++){tb.push([cx-7+i*1.62,.74,zt,1.6,.035,.72]);no.push([cx-7+i*1.62,.36,zt-.33,1.58,.7,.02])}for(let i=0;i<5;i++){tb.push([cx+5+i*1.62,.98,zt,1.6,.04,.7]);no.push([cx+5+i*1.62,.48,zt-.33,1.6,.96,.02])}
 semis(new T.BoxGeometry(1,1,1),std({color:'#ece7da',roughness:.5}),tb);semis(new T.BoxGeometry(1,1,1),std({color:'#12346b'}),no);bache('TABLE DE MARQUE','#ffc91f','#17191c',4.6,.42,cx-4.6,.42,zt-.345,Math.PI);bache('BUVETTE','#a92432','#fff',4.2,.5,cx+8.2,.55,zt-.345,Math.PI);
 const boite=[];for(let i=0;i<26;i++)boite.push([cx+4.5+rnd(7.4),1.05,zt+rnd(-.2,.2),.065,.12,.065]);semis(new T.CylinderGeometry(.5,.42,1,10),std({color:'#e6b94a',roughness:.35}),boite);
 if(couvert){const bl=std({color:'#f4f4f2'}),rg=[],bb=[];for(const s of[-1,1]){const x=(s<0?X0+.9:X1-.9);for(const z of[Z0-1.6,Z0-4.6])bb.push([x,1,z,.08,2,.08]);bb.push([x,2,Z0-3.1,.08,.08,3.08]);for(let i=0;i<5;i++)rg.push([x,.3+i*.4,Z0-1.6,.084,.2,.084],[x,.3+i*.4,Z0-4.6,.084,.2,.084]);bb.push([x+s*.35,3.55,-8.3,.05,1.05,1.8]);rg.push([x-s*.0,3.2,-8.3,.45,.03,.45])}
 semis(new T.BoxGeometry(1,1,1),bl,bb);semis(new T.BoxGeometry(1,1,1),std({color:'#d2412f'}),rg)}}
const plein=!couvert&&window.Stade({T,root,semis,mets,std,plat,toile,bache,breton,herbeTex,cx,ZT,GR,TW,Z0,ville,route,rnd,un})
/* ---------- les gens ---------- */
const lum={uSol:{value:new T.Color('#b48a5c').multiplyScalar(.50)},uHaut:{value:new T.Color('#fff4e2').multiplyScalar(.98)},uDir:{value:new T.Vector3(.35,.85,.40).normalize()},uSoleil:{value:new T.Color('#fff3df').multiplyScalar(.75)}};
if(!couvert){lum.uSol.value.set('#6f8a3c').multiplyScalar(.42);lum.uHaut.value.set('#cfe4ff').multiplyScalar(.80);lum.uDir.value.set(5.2,3.7,-1.1).normalize();lum.uSoleil.value.set('#ffe9c4').multiplyScalar(1.75)}
const F=window.Foule(T,sc,h,lum),Po=F.poses,PW=n=>Po['pas'+n],SW=[0,.26,.52,.68,.82,.95,1.15,1.5];
const qui=(id,club,maillot)=>{const v=Circuit.rival(id);return allure({nom:v.nom,id,age:v.age,club,maillot})};
const poseLance=t=>{let i=0;while(i<6&&SW[i+1]<t)i++;return[Po['lance'+i],Po['lance'+(i+1)],borne((t-SW[i])/(SW[i+1]-SW[i]),0,1)]};
const calmes=['repos0','repos1','croises','hanches'].map(n=>Po[n]);
class Gars{constructor(L_,l,eq,j){this.p=F.personne(L_,{y:SOL});this.l=l;this.eq=eq;this.j=j;this.t=rnd(20);this.ph=rnd(8);this.at=un(calmes);this.v=rnd(1.25,1.6);this.cib=null;this.sw=-1;this.acte=''}
 pose(x,z,cap){[this.p.x,this.p.z]=ici(this.l,x,z);this.lx=x;this.lz=z;this.p.cap=this.cap=this.l.dos?cap+Math.PI:cap;return this}
 va(x,z,cap,v){this.cib=[x,z,cap];if(v)this.v=v}
 get la(){return!this.cib}
 tick(dt){const p=this.p;this.t+=dt;let marche=0;
  if(this.cib){const[x,z,cap]=this.cib,dx=x-this.lx,dz=z-this.lz,d=Math.hypot(dx,dz),s=this.v*dt*(this.pas||1);if(d<=s){this.lx=x;this.lz=z;this.cib=null;this.capf=cap}else{this.lx+=dx/d*s;this.lz+=dz/d*s;this.capf=Math.atan2(dx,dz);marche=1}[p.x,p.z]=ici(this.l,this.lx,this.lz)}
  if(this.capf!==undefined){const c=this.capf+(this.l.dos?Math.PI:0),e=Math.atan2(Math.sin(c-this.cap),Math.cos(c-this.cap));this.cap+=e*(1-Math.exp(-8*dt));p.cap=this.cap}
  if(this.sw>=0){this.sw+=dt*(this.pas||1);[p.a,p.b,p.m]=poseLance(this.sw);if(this.sw>1.62)this.sw=-1;return}
  if(marche){this.ph=(this.ph+this.v*(this.pas||1)*dt/1.24*8/p.ech)%8;const i=this.ph|0;p.a=PW(i);p.b=PW((i+1)%8);p.m=this.ph-i;return}
  if(this.acte){const[n,d]=this.acte;this.ta+=dt;const u=Math.sin(Math.PI*borne(this.ta/d,0,1));if(n==='baisse'){p.a=Po.repos0;p.b=Po.baisse1;p.m=u}else if(n==='joie'){p.a=Po.repos0;p.b=Po.joie;p.m=Math.min(1,u*1.8)}else{p.a=Po.clap0;p.b=Po.clap1;p.m=.5+.5*Math.sin(this.ta*24)}if(this.ta>=d)this.acte='';return}
  if(this.t>this.ch){this.ch=this.t+rnd(5,14);this.de=this.at;this.at=un(calmes);this.t0=this.t}p.a=this.de??this.at;p.b=this.at;p.m=borne((this.t-(this.t0??0))/.8,0,1)}
 fait(n,d){if(this.sw<0){this.acte=[n,d];this.ta=0}}}
Gars.prototype.ch=0;
const cote=[[-.95,BZ+.25,1.2],[.95,BZ+.1,-1.2],[-1.0,BZ-.55,1.0],[1.0,BZ-.6,-1.0]],arr=[[-.62,1.15,Math.PI],[.55,1.0,Math.PI],[-.15,1.75,Math.PI],[.95,1.7,Math.PI]]; // places près de la planche et derrière la ligne
const duo=!!route.e.team;
for(const l of L){l.s=[...(autres[l.i]||[0,0])];if(l.i===moi)continue;const ids=[l.p.l,l.p.r];l.g=[];
 for(let q=0;q<2;q++){const v=Circuit.rival(ids[q]||1).city;for(let j=0;j<(duo?2:1);j++){const g=new Gars(qui(j?route.mates[ids[q]]:ids[q],v,'equipe-'+ids[q]),l,q,j);g.pose(...arr[q*2+j].map((v,i)=>v+(i<2?rnd(-.12,.12):0)));l.g.push(g)}}
 l.q=[];l.att=rnd(.2,5);l.et='attend';l.over=Math.max(...l.s)>=l.p.goal}
/* les deux absents de ton terrain : ton équipier et le second adversaire quand ce n'est pas leur tour */
const mienne=L[moi],miens=duo?[[duel.r,0],[route.mates[duel.r],1],[route.mates[0],2]].map(([id,k])=>{const g=new Gars(k===2?qui(id,Circuit.towns[Circuit.c.base]?.city,'equipe-joueur'):qui(id,Circuit.rival(duel.r).city,'equipe-'+duel.r),mienne,k===2?0:1,k);g.id=id;return g.pose(...[[1.12,BZ-1.05,-.45],[1.35,BZ-.35,-.9],[-1.30,BZ-.45,.8]][k])}):[];
/* le public */
const public_=[];{const n=Math.min(couvert?66:74,sieges.length);for(let i=0;i<n;i++){const k=sieges.splice(Math.random()*sieges.length|0,1)[0],P=F.personne(allure({nom:un(['Léna','Hugo','Inès','Yann','Clara','Paul','Anna','Jules','Rose','Malo'])+' '+i,id:i,age:12+Math.random()*68|0}),{x:k[0],y:k[1]-.03,z:k[2],cap:rnd(-.3,.3),a:Po.assis,b:Po.assis,ombre:false});if(Math.random()<.3)P.ech*=.8;public_.push(P)}
 for(let i=0;i<7;i++){const P=F.personne(allure({nom:un(['Marie','Bruno','Loïc','Manon','Erwan'])+' b'+i,id:900+i}),{x:cx+(i<3?-6.5+i*2.1:3.6+(i-3)*2.2),y:SOL,z:i<3?Z0-.45:i%2?Z0-.45:Z0-1.9,cap:i<3||i%2?Math.PI:0,a:un(calmes),b:Po.repos0,m:.2});public_.push(P)}}
/* ---------- palets des autres planches ---------- */
const gP=new T.CylinderGeometry(.028,.028,.008,20),gM=new T.CylinderGeometry(.0225,.0225,.006,16),NP=NL*9,fer=std({color:'#fff',metalness:.55,roughness:.5,envMapIntensity:1.1}),pal=new T.InstancedMesh(gP,fer,NP),mai=new T.InstancedMesh(gM,fer,NL*2),gris=new T.Color('#a7a49d'),noir=new T.Color('#2c2b2a'),clair=new T.Color('#c3beb2');
for(const o of[pal,mai]){o.frustumCulled=false;for(let i=0;i<o.count;i++)o.setColorAt(i,gris);root.add(o)}
const V=new T.Vector3(),Q=new T.Quaternion(),Q2=new T.Quaternion(),QY=new T.Quaternion(0,1,0,0),U1=new T.Vector3(1,1,1),MM=new T.Matrix4();
/* ---------- déroulé d'un match ---------- */
let travail=null,vite=1;const pris=l=>travail&&travail.postMessage({t:'pris',i:l.i});
function deroule(l,dt){dt*=vite;for(const g of l.g){g.pas=vite;g.tick(dt/vite)}
 if(l.over&&l.et==='attend'){// en ligne ou en partie libre, une planche libérée accueille vite un nouveau match
  if(sansFin&&travail&&(l.att-=dt)<-12){l.over=false;l.s=[0,0];l.pal=[];l.q=[];l.att=1;marque(l,l.s);l.g.forEach((g,i)=>g.va(...arr[i]));travail.postMessage({t:'neuf',i:l.i})}return}
 l.att-=dt;const e=l.e;
 if(l.et==='attend'){if(l.att>0||!l.q.length)return;const n=l.e=l.q.shift();pris(l);
  if(n.neuf){l.pal=n.avant.map(a=>[a,'m',0]);l.g.forEach((g,i)=>{if(g.lz<-2)g.va(...arr[i])})}
  l.qui=l.g.find(g=>g.eq===n.t&&g.j===(duo?n.j:0));l.et='vient';l.qui.va(-.275-.025+.275,.225,Math.PI);return}
 if(l.et==='vient'){if(!l.qui.la)return;l.et='vise';l.att=rnd(.5,1.5);return}
 if(l.et==='vise'){if(l.att>0)return;l.et='arme';l.att=.9;l.qui.sw=0;return}
 if(l.et==='arme'){if(l.att>0)return;l.et='vol';l.tv=0;l.son=0;return}
 if(l.et==='vol'){l.tv+=dt;if(!l.son&&l.tv>=e.choc){l.son=1;const[x,z]=ici(l,0,BZ);bruit(e.bois?'bois':'herbe',x,z)}
  const T_=(e.vol.length/7-1)/30;if(l.tv>=Math.min(T_,e.choc+1.1)){l.et='pose';l.att=rnd(.35,.9);
   l.pal=e.apres.map((a,i)=>[a,l.pal[i]?l.pal[i][1]:'p',l.pal[i]?l.pal[i][2]:0]);l.pal.push([e.vol.slice(-7),e.kind,e.t]);
   if(e.garde)l.pal=l.pal.filter((_,i)=>e.garde[i]);
   const dern=e.fin||l.q[0]&&(l.q[0].t!==e.t||l.q[0].j!==e.j);if(dern&&e.kind==='p'){const k=l.g.indexOf(l.qui);l.qui.va(...cote[k%4])}}return}
 if(l.et==='pose'){if(l.att>0)return;if(!e.fin){l.et='attend';l.att=rnd(.1,.5);return}
  l.et='compte';l.att=2.4;l.g.forEach((g,i)=>{if(g.lz>-3)g.va(...cote[i%4],1.9)});return}
 if(l.et==='compte'){if(l.att>0||l.g.some(g=>!g.la))return;
  if(e.s){l.s=e.s;marque(l,l.s)}l.et='ramasse';l.att=1.5;l.g.forEach((g,i)=>setTimeout(()=>g.fait('baisse',1.4),i*130));l.fond=1;return}
 if(l.et==='ramasse'){if(l.att<.7&&l.pal.length)l.pal=[];if(l.att>0)return;l.et='attend';l.att=rnd(.2,1);
  if(e.over){l.over=true;marque(l,l.s);l.g.filter(g=>g.eq===e.g).forEach(g=>g.fait('joie',2.6));l.g.filter(g=>g.eq!==e.g).forEach(g=>g.fait('clap',2));const[x,z]=ici(l,0,BZ);bruit('bravo',x,z);fini&&fini(l)}else l.g.forEach((g,i)=>g.va(...arr[i],1.45))}}
const met=(o,i,l,a)=>{const[x,z]=ici(l,a[0],a[2]);V.set(x,a[1],z);Q.set(a[3],a[4],a[5],a[6]);if(l.dos)Q.premultiply(QY);MM.compose(V,Q,U1);o.setMatrixAt(i,MM)};
const W7=new Array(7);
function pose_palets(){let n=0,m=0;for(const l of L){if(l.i===moi||!l.pal)continue;const e=l.e,vol=l.et==='vol',u=vol?borne((l.tv-e.choc)/.12,0,1):0;
  l.pal.forEach(([a,k,t],i)=>{if(vol&&u>0&&e.apres[i]){const b=e.apres[i];for(let q=0;q<7;q++)W7[q]=a[q]+(b[q]-a[q])*u;a=W7}if(k==='m'){mai.setColorAt(m,clair);met(mai,m++,l,a)}else{pal.setColorAt(n,t?noir:gris);met(pal,n++,l,a)}});
  if(vol){const f=l.tv*30,i=Math.min(f|0,e.vol.length/7-2),r=Math.min(1,f-i);for(let q=0;q<7;q++)W7[q]=e.vol[i*7+q]*(1-r)+e.vol[(i+1)*7+q]*r;if(e.kind==='m'){mai.setColorAt(m,clair);met(mai,m++,l,W7)}else{pal.setColorAt(n,e.t?noir:gris);met(pal,n++,l,W7)}}}
 for(const[o,k]of[[pal,n],[mai,m]]){o.count=k;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}}
/* ---------- départ ---------- */
for(const l of L)marque(l,l.s);ecran();
/* le calcul des autres matchs vit dans son propre fil : physique et règles y sont recopiées telles quelles */
Promise.all(['phys.js','carriere/salle-sim.js'].map(f=>fetch(f).then(r=>{if(!r.ok)throw Error(f);return r.text()}))).then(([a,b])=>{travail=new Worker(URL.createObjectURL(new Blob(['self.window=self;self.importScripts=()=>{};\n'+a+'\n;'+b],{type:'text/javascript'})));
 const niv=(id)=>Circuit.rival(id||1).lvl,pre=id=>Circuit.adresse(Circuit.rival(id||1).note),sty=id=>Circuit.rival(id||1).style;
 travail.postMessage({t:'init',m:L.map(l=>l.i===moi?{goal:0,lv:[[0],[0]],pr:[[],[]],style:[[0],[0]],s:[0,0]}:{goal:l.p.goal,lv:[l.p.l,l.p.r].map(i=>duo?[niv(i),niv(route.mates[i])]:[niv(i)]),pr:[l.p.l,l.p.r].map(i=>duo?[pre(i),pre(route.mates[i])]:[pre(i)]),style:[l.p.l,l.p.r].map(i=>duo?[sty(i),sty(route.mates[i])]:[sty(i)]),s:l.s})});
 travail.onmessage=({data:d})=>{if(d.t==='coup')L[d.e.i].q.push(d.e);if(d.t==='fin'&&!L[d.i].over){const l=L[d.i];l.s=d.s;l.over=true;l.et='attend';l.pal=[];l.q=[];marque(l,l.s);S_.maj&&S_.maj()}if(d.t==='tout'&&S_.tout)S_.tout()};
 travail.onerror=e=>{console.warn('salle-sim',e.message);S_.panne=true}}).catch(e=>{console.warn(e);S_.panne=true});
let te=0,tr=0;const V2=new T.Vector3();
const S_={env,L,moi,F,root,panne:false,duoNom,nomC,
 /* cache : numéro du joueur déjà montré en grand sur ton terrain (0 adversaire, 1 son équipier, 2 le tien) */
 tick(dt,cam,cache,moment){for(const l of L)if(l.i!==moi)deroule(l,dt);miens.forEach((g,k)=>{g.p.vu=k!==cache;g.tick(dt)});
  
  if(plein)plein.tick(dt);pose_palets();F.dessine(cam);te+=dt;tr+=dt;if(te>5){te=0;ecran()}if(atSale&&tr>.4){tr=0;atSale=false;at.needsUpdate=true}},
 score(s){if(mienne.s.join()!==s.join()){mienne.s=[...s];marque(mienne,mienne.s)}},
 finMoi(s){mienne.s=[...s];mienne.over=true;marque(mienne,mienne.s)},
 scores:()=>L.map(l=>[...l.s]),reste:()=>L.filter(l=>!l.over).length,
 /* Visite d'une planche : derrière les lanceurs pendant le tir, puis au-dessus de la planche quand le palet arrive */
 visite(i,cp,cl,dt,sec){const l=L[i],e=l.e,pres=l.i!==moi&&(l.et==='pose'||l.et==='compte'||l.et==='vol'&&l.tv>e.choc-.12),[ex,ey,ez,tx,ty,tz]=pres?[.62,1.12,BZ+1.35,0,.02,BZ+.20]:[1.22,1.62,-4.25,-.12,.72,.2],a=ici(l,ex,ez),b=ici(l,tx,tz),k=sec?1:1-Math.exp(-(pres?6:3)*dt);cp.lerp(V2.set(a[0],ey,a[1]),k);cl.lerp(V2.set(b[0],ty,b[1]),k);return pres},
 allure(v){vite=v},passe(){travail&&travail.postMessage({t:'passe'})},leger(){F.leger()}};
return S_};
