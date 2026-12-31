import fs from'fs';import{MeshoptSimplifier as M}from'meshoptimizer';await M.ready;
const V=JSON.parse(fs.readFileSync('brut.json')),blocs=[],tete={noms:V[0].noms,var:[]};let off=0;
const met=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),r=[off,a.length];blocs.push(b);off+=b.length;const p=(4-off%4)%4;if(p){blocs.push(Buffer.alloc(p));off+=p}return r};
for(const v of V){
 const n=v.poses[0].length/3,cat=i=>v.cat[i*2],pos0=v.poses[0];
 // soudure : même place, même matière
 const cle=new Map(),re=new Uint32Array(n),reps=[];for(let i=0;i<n;i++){const k=[cat(i),...[0,1,2].map(q=>Math.round(pos0[i*3+q]*4000))].join();let j=cle.get(k);if(j===undefined){j=reps.length;cle.set(k,j);reps.push(i)}re[i]=j}
 const pos=new Float32Array(reps.length*3);reps.forEach((i,j)=>{for(let q=0;q<3;q++)pos[j*3+q]=pos0[i*3+q]});
 const parts=new Map();for(let t=0;t<v.idx.length;t+=3){const a=[0,1,2].map(q=>re[v.idx[t+q]]);if(a[0]===a[1]||a[1]===a[2]||a[0]===a[2])continue;const c=v.part[reps[a[0]]],h=pos[a[0]*3+1]>1.42&&c===0?10:c;if(!parts.has(h))parts.set(h,[]);parts.get(h).push(...a)}
 const lods=[];
 for(const [L,B] of [[0,{10:2300,0:420,1:420,1.5:200,2:700,11:420,3:760,4:420,5:220,6:170,7:140}],[1,{10:170,0:90,1:100,1.5:56,2:24,11:60,3:60,4:110,5:44,6:16,7:12}]]){
  let idx=[];
  for(const [h,l] of parts){const I=Uint32Array.from(l),cible=Math.min(l.length,B[h]*3);let [r]=h===3?M.simplifySloppy(I,pos,3,null,cible,1):M.simplify(I,pos,3,cible,1,h===6||h===7||h===11||L?['Permissive']:[]);if(r.length>cible*1.5)[r]=M.simplifySloppy(I,pos,3,null,cible,1);idx.push(...r)}
  const m=new Map(),ord=[];idx=idx.map(i=>{let j=m.get(i);if(j===undefined){j=ord.length;m.set(i,j);ord.push(reps[i])}return j});
  const P=new Int16Array(ord.length*3*v.poses.length);v.poses.forEach((p,k)=>ord.forEach((i,j)=>{for(let q=0;q<3;q++)P[(k*ord.length+j)*3+q]=Math.round(p[i*3+q]*1e4)}));
  lods.push({n:ord.length,idx:met(Uint16Array.from(idx)),cat:met(Uint8Array.from(ord.flatMap(i=>[cat(i)*2,Math.round(v.cat[i*2+1]*255)]))),uv:met(Uint8Array.from(ord.flatMap(i=>[0,1].map(q=>Math.max(0,Math.min(255,Math.round(v.uv[i*2+q]*255))))))),pos:met(P)});
  console.log(L,ord.length,idx.length/3)}
 tete.var.push(lods)}
let j=Buffer.from(JSON.stringify(tete));j=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);const l=Buffer.alloc(4);l.writeUInt32LE(j.length);
fs.writeFileSync('/home/claude/palet-breton/carriere/foule.bin',Buffer.concat([l,j,...blocs]));console.log(off);
