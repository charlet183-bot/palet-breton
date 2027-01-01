from PIL import Image
import os, numpy as np
V='/home/claude/visuels/';C='/home/claude/palet-breton/carriere/look/';os.makedirs(C,exist_ok=True)
def src(n):
    for p in(V+'fin/'+n+'.png',V+n+'.png'):
        if os.path.exists(p):
            try:
                i=Image.open(p);i.load();return i
            except Exception:pass
def segs(l):
    o=[];d=None
    for i,v in enumerate(list(l)+[False]):
        if v and d is None:d=i
        if not v and d is not None:
            if i-d>20:o.append((d,i))
            d=None
    return o
def coupe(i,ligne):
    A=np.array(i.split()[3])>20;out=[]
    for a,b in(segs(A.any(1)) if ligne else [(0,A.shape[0])]):
        for c,d in segs(A[a:b].any(0)):
            k=i.crop((c,a,d,b));out.append(k.crop(k.getbbox()))
    return out
for n in('menu','duel','victoire'):src(n).convert('RGB').save(C+n+'.webp',quality=84,method=6)
M=coupe(src('medailles'),1);print(len(M))
for k,m in enumerate(M):
    s=max(m.size);q=Image.new('RGBA',(s,s));q.paste(m,((s-m.size[0])//2,(s-m.size[1])//2));q.resize((256,256),Image.LANCZOS).save(C+f'ligue-{k}.webp',quality=90,method=6)
K=coupe(src('coupes'),0);print(len(K))
for k,m in enumerate(K[:3]):m.thumbnail((420,420),Image.LANCZOS);m.save(C+f'coupe-{k}.webp',quality=90,method=6)
