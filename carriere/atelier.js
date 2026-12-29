(()=>{
'use strict';
const labels=['Fonte brute','Acier bleuté','Bronze patiné'],notes=['Finition d’origine','Reflets bleus','Reflets cuivrés'];
let model;
// Projection orthographique du maillage du match. Fonctionne aussi sans WebGL.
function makeModel(){
 const tile=4,geo=Fonte.paletGeo('p',tile),atlas=Fonte.fonderie([tile,tile+13,26]),tiles={};
 for(const n of [tile,tile+13,26]){
  const read=im=>im.getContext('2d').getImageData(n%5*384,Math.floor(n/5)*384,384,384).data;
  tiles[n]=[read(atlas.pc),read(atlas.pn),read(atlas.pm)]
 }
 return {geo,tiles};
}
function render(canvas,skin,tilt,turn){
 const {geo,tiles}=model,ctx=canvas.getContext('2d'),size=canvas.width,mid=size/2,scale=.47*size/Phys.SIZE.p.R;
 const img=ctx.createImageData(size,size),pixels=img.data,ix=geo.index.array;
 const {position,normal,uv,color}=geo.attributes,verts=[];
 const ca=Math.cos(tilt),sa=Math.sin(tilt),cb=Math.cos(turn),sb=Math.sin(turn);
 const tint=Fonte.teintes[skin].slice(1).match(/../g).map(v=>parseInt(v,16)/255);
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  const a=normal.getX(i),b=normal.getY(i),c=normal.getZ(i);
  const nx=a*cb+c*sb,ny=b*ca-(c*cb-a*sb)*sa,nz=b*sa+(c*cb-a*sb)*ca;
  const u=uv.getX(i)*5,v=(1-uv.getY(i))*6;
  const shine=Math.pow(Math.max(0,-.43*nx+.29*Math.abs(ny)+.855*nz),14)*95+Math.pow(Math.max(0,.84*nx+.22*ny+.49*nz),8)*145;
  const light=(.33+.67*Math.max(0,-nx*.54+Math.abs(ny)*.51+nz*.56)+.23*Math.max(0,nx)+.14*nz)*color.getX(i);
  verts.push({x:mid+scale*(x*cb+z*sb),y:mid-scale*(y*ca-(z*cb-x*sb)*sa),u:(u%1)*384,v:(v%1)*384,t:Math.floor(u)+5*Math.floor(v),light,shine})
 }
 for(let i=0;i<ix.length;i+=3){
  const A=verts[ix[i]],B=verts[ix[i+1]],C=verts[ix[i+2]];
  const bx=B.x-A.x,by=B.y-A.y,cx=C.x-A.x,cy=C.y-A.y,det=bx*cy-cx*by;
  if(det>=-1e-8)continue;
  const [al,nr,rm]=tiles[A.t],x0=Math.ceil(Math.min(A.x,B.x,C.x)),x1=Math.max(A.x,B.x,C.x),y1=Math.max(A.y,B.y,C.y);
  for(let y=Math.ceil(Math.min(A.y,B.y,C.y));y<=y1;y++)for(let x=x0;x<=x1;x++){
   const dx=x-A.x,dy=y-A.y,j=(dx*cy-dy*cx)/det,k=(dy*bx-dx*by)/det,h=1-j-k;
   if(j<-.00001||k<-.00001||h<-.00001)continue;
   const addr=4*(Math.floor(h*A.u+j*B.u+k*C.u)+384*Math.floor(h*A.v+j*B.v+k*C.v));
   const grain=((nr[addr]-128)*(cb+sb)+(nr[addr+1]-128)*(sb-cb))*.33;
   const spec=(h*A.shine+j*B.shine+k*C.shine)*(255-rm[addr+1])/128;
   const l=((al[addr]+grain)*(h*A.light+j*B.light+k*C.light)+spec)*rm[addr]/255;
   const o=4*(y*size+x);
   pixels[o]=l*tint[0]*1.05;pixels[o+1]=l*tint[1];pixels[o+2]=l*tint[2]*.99;pixels[o+3]=255
  }
 }
 ctx.putImageData(img,0,0)
}
window.Atelier=(root,c)=>{
 if(root.refresh){root.refresh();return}
 let pick=c.skin,tilt=.74,turn=0,drag=null,frame=0;
 root.innerHTML=`<div class="bench"><button aria-label="Finition précédente">‹</button><canvas width="640" height="640" tabindex="0" aria-label="Palet numéro 5. Glisse pour tourner et retourner le palet"></canvas><button aria-label="Finition suivante">›</button></div>
 <div class="rail"><button class="rotate" aria-label="Retourner le palet">↶ &nbsp; 360° &nbsp; ↷</button>
 <div class="info" aria-live="polite"><strong></strong><div><span></span><small>Ø 56 mm · 8 mm · 150 g</small></div></div>
 <div class="samples">${labels.map((n,i)=>'<button><canvas width="200" height="200"></canvas><b>'+n+'</b><i></i></button>').join('')}</div>
 <button class="apply"></button></div>`;
 const find=s=>root.querySelector(s),canvas=find('.bench canvas'),btn=find('.apply'),samples=[...root.querySelectorAll('.samples button')];
 function paint(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(root.isConnected&&model){const size=drag?330:640;if(canvas.width!==size)canvas.width=canvas.height=size;render(canvas,pick,tilt,turn)}})}
 root.refresh=()=>{
  const worn=c.skin===pick,owned=c.badges.includes(pick);
  find('strong').textContent=labels[pick];find('.info span').textContent=notes[pick];
  samples.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===pick));b.querySelector('i').textContent=c.skin===i?'✓':c.badges.includes(i)?'':'● '+40*i;b.setAttribute('aria-label',labels[i]+(c.skin===i?', équipé':c.badges.includes(i)?', acquis':', '+40*i+' pièces'))});
  btn.textContent=worn?'✓ Équipé':owned?'Équiper':'Acheter · '+pick*40+' pièces';
  btn.disabled=worn;btn.dataset.a='skin'+pick;paint()
 };
 const select=i=>{pick=(i+3)%3;root.refresh()};
 samples.forEach((b,i)=>b.onclick=()=>select(i));
 find('.bench button').onclick=()=>select(pick-1);find('.bench button:last-child').onclick=()=>select(pick+1);
 find('.rotate').onclick=()=>{tilt=Math.sin(tilt)>0?-.92:.74;turn=tilt<0?Math.PI:0;paint()};
 canvas.onpointerdown=e=>{if(!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);drag=e};
 canvas.onpointermove=e=>{if(!drag||drag.pointerId!==e.pointerId)return;turn+=(e.clientX-drag.clientX)*.016;tilt+=(e.clientY-drag.clientY)*.016;drag=e;paint()};
 canvas.onlostpointercapture=()=>{drag=null;paint()};
 canvas.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();turn+=e.key==='ArrowRight'?.2:e.key==='ArrowLeft'?-.2:0;tilt+=e.key==='ArrowUp'?.2:e.key==='ArrowDown'?-.2:0;paint()};
 root.refresh();
 requestAnimationFrame(()=>{if(!root.isConnected)return;model??=makeModel();samples.forEach((b,i)=>render(b.querySelector('canvas'),i,.78,0));paint()})
}
})();
