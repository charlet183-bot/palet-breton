// Matrices, forme et teintes partagées entre terrain et vestiaire.
window.Fonte=(()=>{
const P_=window.Phys,T=window.THREE;
const teintes=['#ffffff','#9abad6','#e1b081'];
function fonderie(only){
 const L=384,W=5*L,H=6*L;
 function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
 const al=surface(W,H),nr=surface(W,H),rm=surface(W,H),mask=surface(L,L);
 const a=al.createImageData(L,L),n=nr.createImageData(L,L),m=rm.createImageData(L,L);
 let seed=413;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const heights=new Float32Array(L*L);
 const leaf=new Path2D('M-65 47 C-58 -19 -19 -54 65 -47 C58 19 19 54 -65 47 Z M-65 47 Q-16 8 -4 1 T65 -47 M-24 13 Q-15 -12 -22 -21 M15 -10 Q10 13 24 22');
 for(let t=0;t<=26;t++){
  // Conserver les cinq tirages par pixel pour retrouver exactement le grain du match.
  if(only&&!only.includes(t)){for(let i=0;i<5*L*L;i++)random();continue}
  mask.fillStyle='black';mask.fillRect(0,0,L,L);mask.save();mask.translate(L/2,L/2);
  mask.fillStyle=mask.strokeStyle='white';mask.textAlign='center';mask.textBaseline='middle';
  mask.lineJoin=mask.lineCap='round';mask.lineWidth=10;
  if(t<12){
   mask.scale(.76,1);mask.font='100px Arial, sans-serif';mask.fillText(String(t+1),0,4)
  }else if(t<26){
   mask.stroke(leaf);
   if(t!==12){
    mask.font='bold 34px Arial, sans-serif';mask.fillText(t===25?'M':String(t-12),0,112);
    mask.font='bold 29px Arial, sans-serif';
    for(let j=0;j<6;j++){mask.save();mask.rotate((j-2.5)*.165);mask.fillText('PALETS'[j],0,-137);mask.restore()}
   }
  }
  mask.restore();
  const raw=mask.getImageData(0,0,L,L).data;
  for(let i=0;i<L*L;i++){
   const k=i*4;
   let d=0;
   if(raw[k]||raw[k-8]||raw[k+8]||raw[k-8*L]||raw[k+8*L]){
    for(let r=-2;r<=2;r++)for(let q=-2;q<=2;q++)d+=raw[k+4*(r*L+q)]*(3-Math.abs(q))*(3-Math.abs(r));
   }
   d/=20655;
   const grit=(random()+random()-1)*.39-(random()<.009?.46:0);
   heights[i]=grit*(1-.45*d)-d*3.1;
   const grey=128+grit*72+(random()-.5)*17-39*d;
   a.data[k]=grey+2;a.data[k+1]=grey+1;a.data[k+2]=grey;a.data[k+3]=255;
   m.data[k]=255-117*d;m.data[k+1]=117+grit*53+30*d+random()*15;m.data[k+2]=213-26*d;m.data[k+3]=255;
  }
  for(let i=L+1;i<heights.length-L-1;i++){
   const dx=(heights[i-1]-heights[i+1])*.68,dy=(heights[i+L]-heights[i-L])*.68;
   const inv=127/Math.sqrt(1+dx*dx+dy*dy),k=i*4;
   n.data[k]=128+dx*inv;n.data[k+1]=128+dy*inv;n.data[k+2]=128+inv;n.data[k+3]=255;
  }
  const x=t%5*L,y=Math.floor(t/5)*L;
  al.putImageData(a,x,y);nr.putImageData(n,x,y);rm.putImageData(m,x,y)
 }
 return {pc:al.canvas,pn:nr.canvas,pm:rm.canvas}
}
const geo={};
function paletGeo(kind,tile){
 const key=kind+tile;
 if(geo[key])return geo[key];
 const {R,h}=P_.SIZE[kind],N=96,p=[],n=[],u=[],ix=[],colors=[],back=tile+13;
 const uv=(t,x,z)=>[((t%5)+.5+x*.477)/5,1-(Math.floor(t/5)+.5+z*.477)/6];
 // Profil en millimètres depuis le bord extérieur. Face légèrement bombée et congé sur la tranche.
 const r=R*1000,H=h*500;
 const dessus=[0,.24,.46,.68,.79,.84,.87,.89,.91,.925,.94,.951].map(t=>[r*t,H-.78*t*t]);
 const chant=[[r-.91,H-.75],[r-.61,H-.84],[r-.34,H-.99],[r-.16,H-1.21],
 [r-.064,H-1.48],[r-.03,H-1.7],[r,0],[r-.03,-H+1.35],
 [r-.064,-H+1.08],[r-.16,-H+.81],[r-.34,-H+.59],[r-.61,-H+.44],[r-.91,-H+.32]];
 const dessous=dessus.slice().reverse().map(([x])=>[x,-H+.30*(x/r)**2]);
 const profil=[...dessus,...chant,...dessous];
 function bande(a,b,face){
   let base=p.length/3;
   for(let j=a;j<=b;j++){
    const [rad,y]=profil[j],prev=profil[Math.max(j-1,0)],next=profil[Math.min(j+1,profil.length-1)];
    const dr=next[0]-prev[0],dy=prev[1]-next[1],len=Math.hypot(dr,dy);
    for(let i=0;i<=N;i++){
      const angle=2*Math.PI*i/N,c=Math.cos(angle),s=Math.sin(angle);
      const patine=.5+.3*Math.sin(13*angle+tile)+.2*Math.sin(31*angle-tile);
      const bord=Math.max(0,(rad/r-.95)*20);
      const rayon=(rad-.043*bord*patine)*.001;
      p.push(c*rayon,y*.001,s*rayon);
      n.push(j===0||j===profil.length-1?0:c*dy/len,j===0?1:j===profil.length-1?-1:dr/len,j===0||j===profil.length-1?0:s*dy/len);
      if(face)u.push(...uv(face>0?tile:back,face*c*rad/r,s*rad/r));
      else u.push(...uv(26,c*(.78+y*.041),s*(.78+y*.041)));
      const ton=kind==='m'?.95:1.12;
      const v=ton*(1-bord*(.35+.14*patine))*(1+.09*patine*Math.abs(y/H));
      colors.push(v,v,v);
      if(j<b&&i<N){
        const k=base+(j-a)*(N+1)+i,l=k+N+1;
        if(j>0)ix.push(k,k+1,l);
        if(j<profil.length-2)ix.push(k+1,l+1,l);
      }
    }
   }
 }
 bande(0,11,1);bande(11,25,0);bande(25,profil.length-1,-1);
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',p,3],['normal',n,3],['uv',u,2],['color',colors,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(ix);return geo[key]=g
}
return {fonderie,paletGeo,teintes}
})();
