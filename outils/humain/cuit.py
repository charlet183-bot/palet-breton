# Fabrique carriere/humain.bin à partir du corps CC0 de MakeHuman : corps stylisé, habits, chaussures, variantes.
import numpy as np, json, os, sys, struct, math, gzip
import bpy
D=sys.argv[2] if len(sys.argv)>2 else 'makehuman/makehuman/data/' # git clone --depth 1 https://github.com/makehumancommunity/makehuman
V=[];F=[];UV=[];grp=[];g=None;joints={}
for l in open(D+'3dobjs/base.obj'):
    if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '):g=l.split()[1]
    elif l.startswith('f '):
        ids=[int(x.split('/')[0])-1 for x in l.split()[1:]]
        if g=='body':F.append(ids)
        elif g.startswith('joint'):joints.setdefault(g,set()).update(ids)
        elif g in('helper-l-eye','helper-r-eye'):joints.setdefault('mesh-'+g,set()).update(ids)
V=np.array(V); NV=len(V); J={k:np.array(sorted(v)) for k,v in joints.items()}
T0={}
def tgt(p):
    if p not in T0:
        d=np.zeros((NV,3))
        for l in open(D+'targets/'+p+'.target'):
            if l[0]!='#' and l.strip(): a=l.split(); d[int(a[0])]=[float(x) for x in a[1:4]]
        T0[p]=d
    return T0[p]
def lr(p,k): return k*(tgt(p.replace('/','/l-',1))+tgt(p.replace('/','/r-',1)))
def macro(sexe,age='young',mus=.62,poids=.5,eth=(.34,.33,.33),prop=.75):
    d=np.zeros((NV,3))
    for w,e in zip(eth,('caucasian','african','asian')): d+=w*tgt(f'macrodetails/{e}-{sexe}-{age}')
    M={'averagemuscle':1-abs(mus-.5)*2,('maxmuscle' if mus>.5 else 'minmuscle'):abs(mus-.5)*2}; P={'averageweight':1-abs(poids-.5)*2,('maxweight' if poids>.5 else 'minweight'):abs(poids-.5)*2}
    for m,a in M.items():
        for p,b in P.items():
            if a*b>0: d+=a*b*tgt(f'macrodetails/universal-{sexe}-{age}-{m}-{p}')+a*b*prop*tgt(f'macrodetails/proportions/{sexe}-{age}-{m}-{p}-idealproportions')
    return d
# Le style : grands yeux, mâchoire nette, mains et pieds un peu forts, épaules larges
def style(sexe):
    f=sexe=='female'; d=lr('eyes/eye-scale-incr',1.15 if f else .95)+lr('eyes/eye-height2-incr',.55 if f else .40)+lr('eyes/eye-height1-incr',.35)+.35*tgt('mouth/mouth-scale-horiz-incr')+lr('armslegs/hand-scale-incr',.35 if f else .55)+.45*tgt('nose/nose-scale-vert-decr')+.25*tgt('nose/nose-point-up')
    d+=lr('cheek/cheek-bones-incr',.45)+(.25*tgt('chin/chin-triangle')+.35*tgt('mouth/mouth-lowerlip-volume-incr')+.3*tgt('mouth/mouth-upperlip-volume-incr') if f else .55*tgt('chin/chin-width-incr')+.45*tgt('chin/chin-prominent-incr')+.35*tgt('chin/chin-bones-incr')+.35*tgt('neck/neck-scale-horiz-incr'))
    return d
HB=macro('male',mus=.56)+style('male'); FB=macro('female',mus=.55)+style('female')
def visage(*l):
    d=np.zeros((NV,3))
    for p,k in l: d+=lr(p[1:],k) if p[0]=='*' else k*tgt(p)
    return d
VAR={
 'femme':FB-HB,
 'grosM':macro('male',mus=.5,poids=1)-macro('male',mus=.56), 'grosF':macro('female',mus=.5,poids=1)-macro('female',mus=.55),
 'mincM':macro('male',mus=.45,poids=.12)-macro('male',mus=.56), 'mincF':macro('female',mus=.45,poids=.15)-macro('female',mus=.55),
 'vieuxM':macro('male','old')-macro('male'), 'vieuxF':macro('female','old',mus=.55)-macro('female',mus=.55),
 'afrM':macro('male',eth=(0,1,0))-macro('male'),'afrF':macro('female',mus=.55,eth=(0,1,0))-macro('female',mus=.55),
 'eurM':macro('male',eth=(1,0,0))-macro('male'),'eurF':macro('female',mus=.55,eth=(1,0,0))-macro('female',mus=.55),
 'nezLong':visage(('nose/nose-scale-vert-incr',.8),('nose/nose-hump-incr',.6),('nose/nose-trans-forward',.2)),
 'nezRond':visage(('nose/nose-point-width-incr',.8),('nose/nose-volume-incr',.7),('nose/nose-flaring-incr',.5)),
 'nezFin':visage(('nose/nose-width2-decr',.7),('nose/nose-point-width-decr',.6),('nose/nose-point-up',.6)),
 'machoire':visage(('chin/chin-width-incr',.9),('chin/chin-jaw-drop-incr',.4),('head/head-square',.6)),
 'ovale':visage(('head/head-oval',.7),('chin/chin-height-incr',.5)),
 'rond':visage(('head/head-round',.8),('*cheek/cheek-volume-incr',.9),('chin/chin-height-decr',.4)),
 'menton':visage(('chin/chin-prominent-incr',.9),('chin/chin-prognathism-incr',.4),('chin/chin-cleft-incr',.5)),
 'bouche':visage(('mouth/mouth-scale-horiz-incr',.8),('mouth/mouth-lowerlip-volume-incr',.5)),
 'oreilles':visage(('*ears/ear-scale-incr',.8),('*ears/ear-wing-incr',.9)),
 'joues':visage(('*cheek/cheek-bones-incr',.9),('*cheek/cheek-inner-decr',.7)),
}
U='expression/units/caucasian/'
VAR['clin']=tgt(U+'eye-left-closure')+tgt(U+'eye-right-closure')
VAR['sourire']=.75*tgt(U+'mouth-corner-puller')+.18*tgt(U+'mouth-elevation')+.15*tgt(U+'eye-left-slit')+.15*tgt(U+'eye-right-slit')+.25*lr('cheek/cheek-trans-up',1)
# ---- squelette
sk=json.load(open(D+'rigs/default.mhskel'));W=json.load(open(D+'rigs/default_weights.mhw'))['weights']; par={b:v['parent'] for b,v in sk['bones'].items()}
ordre=[];
def ajoute(b):
    if b in ordre:return
    if par[b]:ajoute(par[b])
    ordre.append(b)
for b in par:ajoute(b)
wb=np.zeros((NV,len(ordre)))
for b,l in W.items():
    if b in ordre:
        for i,w in l: wb[int(i),ordre.index(b)]=w
s=wb.sum(1); wb[s<=0,ordre.index('spine03')]=1; wb/=wb.sum(1,keepdims=True)
def os_(b):
    while b:
        n,_,c=b.partition('.')
        c={'L':'G','R':'D'}.get(c,'')
        if n.startswith('upperarm'):return'bras'+c
        if n.startswith(('lowerarm','wrist')):return'avant'+c
        if n.startswith('upperleg'):return'cuisse'+c
        if n.startswith('lowerleg'):return'tibia'+c
        if n.startswith('foot'):return'pied'+c
        if n in('head','neck03','neck02'):return'tete'
        if n in('root',) or n.startswith('pelvis'):return'bassin'
        if n.startswith(('spine','clavicle','shoulder','breast','neck')):return'corps'
        b=par[b]
    return'corps'
OS=['bassin','corps','tete','brasD','avantD','cuisseD','tibiaD','piedD','brasG','avantG','cuisseG','tibiaG','piedG'] # D : x<0, G : x>0
wj=np.zeros((NV,len(OS)))
for i,b in enumerate(ordre): wj[:,OS.index(os_(b))]+=wb[:,i]
def jt(P,n): return P[J['joint-'+n]].mean(0)
def rot(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def axe(u,t):
    u=u/np.linalg.norm(u);K=np.array([[0,-u[2],u[1]],[u[2],0,-u[0]],[-u[1],u[0],0]]);return np.eye(3)+math.sin(t)*K+(1-math.cos(t))*K@K
def pose(P):
    """bras et jambes à la verticale, doigts détendus ; mètres, origine entre les hanches"""
    M={b:(np.eye(3),np.zeros(3)) for b in ordre}
    def suite(b,R,c):  # tourne l'os b et sa descendance autour de c (position déjà posée)
        fils=[x for x in ordre if x==b or any_par(x,b)]
        for x in fils: r,t=M[x]; M[x]=(R@r,R@(t-c)+c)
    def any_par(x,b):
        x=par[x]
        while x:
            if x==b:return True
            x=par[x]
        return False
    ap=lambda b,p:M[b][0]@p+M[b][1]
    for c,l,sx in(('L','l',1),('R','r',-1)):
        sh,el,ha,hh=[jt(P,l+'-'+n) for n in('shoulder','elbow','hand','hand-3')]
        suite('upperarm01.'+c,rot(el-sh,np.array([sx*.045,-1,0])),ap('upperarm01.'+c,sh)); e=ap('lowerarm01.'+c,el); h=ap('wrist.'+c,ha); suite('lowerarm01.'+c,rot(h-e,np.array([0,-1,0.])),e)
        h=ap('wrist.'+c,ha); m=ap('wrist.'+c,jt(P,l+'-finger-3-1')); suite('wrist.'+c,rot(m-h,np.array([-sx*.10,-1,.03])),h)
        for f in range(1,6):
            for q,t in((1,.20),(2,.34),(3,.26)):
                if f==1:t*=.35
                b=f'finger{f}-{q}.{c}'; suite(b,axe(np.array([0,0,1.]),-sx*t*(1+.12*(f-2))),ap(b,jt(P,f'{l}-finger-{f}-{q}')))
        hi,kn,an=[jt(P,l+'-'+n) for n in('upper-leg','knee','ankle')]
        suite('upperleg01.'+c,rot(kn-hi,np.array([sx*.02,-1,0])),hi); k=ap('lowerleg01.'+c,kn); a=ap('foot.'+c,an); R=rot(a-k,np.array([0,-1,0.])); suite('lowerleg01.'+c,R,k); a=ap('foot.'+c,an)
        r=M['foot.'+c][0]; suite('foot.'+c,axe(np.array([0,1.,0]),-sx*.10)@r.T,a)
    Q=np.zeros_like(P)
    for i,b in enumerate(ordre):
        r,t=M[b]; w=wb[:,i:i+1]; n=w[:,0]>0; Q[n]+=w[n]*(P[n]@r.T+t)
    jn={}
    for c,l,sx in(('D','r',-1),('G','l',1)):
        cc='R' if c=='D' else 'L'
        jn['bras'+c]=ap('upperarm01.'+cc,jt(P,l+'-shoulder')); jn['avant'+c]=ap('lowerarm01.'+cc,jt(P,l+'-elbow')); jn['main'+c]=ap('wrist.'+cc,jt(P,l+'-finger-3-1'));jn['cuisse'+c]=jt(P,l+'-upper-leg'); jn['tibia'+c]=ap('lowerleg01.'+cc,jt(P,l+'-knee')); jn['pied'+c]=ap('foot.'+cc,jt(P,l+'-ankle')); jn['orteil'+c]=ap('foot.'+cc,jt(P,l+'-toe-2-1')); jn['oeil'+c]=P[J['mesh-helper-'+l+'-eye']].mean(0)
    jn['tete']=jt(P,'head'); jn['cou']=jt(P,'neck')
    o=np.array([0,(jn['cuisseD'][1]+jn['cuisseG'][1])/2,(jn['cuisseD'][2]+jn['cuisseG'][2])/2]); sol=Q[:13380,1].min()
    jn['sol']=np.array([0,sol,0]); jn['rayon']=o+np.array([np.ptp(P[J['mesh-helper-l-eye']],0)[1]/2,0,0])
    return (Q-o)*.1,{k:(v-o)*.1 for k,v in jn.items()}
# ---- outils maillage
def voisins(faces,n):
    E=set()
    for f in faces:
        for i in range(len(f)): a,b=f[i],f[(i+1)%len(f)]; E.add((min(a,b),max(a,b)))
    from collections import Counter
    C=Counter()
    for f in faces:
        for i in range(len(f)): a,b=f[i],f[(i+1)%len(f)]; C[(min(a,b),max(a,b))]+=1
    bord=np.zeros(n,bool); eb=[]
    for (a,b),k in C.items():
        if k==1: bord[a]=bord[b]=True; eb.append((a,b))
    E=np.array(sorted(E)); eb=np.array(eb) if eb else np.zeros((0,2),int); return E,bord,eb
def lapl(P,E,bord,eb,n,lam=.5,mu=None,poids=None):
    keep=np.ones(len(E),bool); keep=~(bord[E[:,0]]&bord[E[:,1]]) if len(eb) else keep
    I=np.concatenate([E[:,0],E[:,1]]);K=np.concatenate([E[:,1],E[:,0]]); ok=~bord[I]; I,K=I[ok],K[ok]
    if len(eb): I=np.concatenate([I,eb[:,0],eb[:,1]]);K=np.concatenate([K,eb[:,1],eb[:,0]])
    d=np.bincount(I,minlength=len(P)).astype(float); d[d==0]=1; P=P.copy()
    for it in range(n):
        for l in ([lam] if mu is None else [lam,mu]):
            M=np.stack([np.bincount(I,P[K,c],minlength=len(P)) for c in range(3)],1)/d[:,None]; m=np.bincount(I,minlength=len(P))>0; w=l if poids is None else l*poids[:,None]
            P[m]+=(w*(M-P))[m] if poids is not None else l*(M-P)[m]
    return P
def tri(faces): return np.array([t for f in faces for t in ([(f[0],f[1],f[2]),(f[0],f[2],f[3])] if len(f)==4 else [tuple(f)])])
def normales(P,tr):
    n=np.cross(P[tr[:,1]]-P[tr[:,0]],P[tr[:,2]]-P[tr[:,0]]); N=np.zeros_like(P)
    for c in range(3): np.add.at(N,tr[:,c],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
ref,jr=pose(V+HB)
fc=np.array([ref[f].mean(0) for f in F]); fw=np.array([wj[f].mean(0) for f in F]); iw={b:i for i,b in enumerate(OS)}
bras=fw[:,iw['brasD']]+fw[:,iw['brasG']]; avant=fw[:,iw['avantD']]+fw[:,iw['avantG']]; membre=bras+avant
hx=np.abs(fc[:,0]); y=fc[:,1]; ycou=jr['cou'][1]; yep=jr['brasD'][1]; yco=jr['avantD'][1]; ygen=jr['tibiaD'][1]; ych=jr['piedD'][1]; ysol=jr['sol'][1]
print('repères',{k:np.round(v,3).tolist() for k,v in jr.items()})
def sel(m): return [F[i] for i in np.where(m)[0]]
isbras=(membre>.42)&(hx>jr['brasG'][0]*.80); jambe=(fw[:,iw['cuisseD']]+fw[:,iw['cuisseG']]+fw[:,iw['tibiaD']]+fw[:,iw['tibiaG']]+fw[:,iw['bassin']]+fw[:,iw['piedD']]+fw[:,iw['piedG']])
tronc=~isbras
R={}
R['peauTete']=sel((~isbras)&(y>ycou-.030+ .55*np.maximum(0,hx-.045)))
R['peauBras']=sel(isbras&(y<yep-.198))
R['peauJambe']=sel((~isbras)&(y<ygen+.022)&(y>ych-.02)&(jambe>.5))
ligneCol=ycou+.012-.30*np.maximum(0,fc[:,2]-.02)+.10*np.maximum(0,-fc[:,2]-.02)
R['haut']=sel(((~isbras)&(y>.005)&(y<ligneCol))|(isbras&(y>yep-.215)))
R['bas']=sel((~isbras)&(y<.095)&(y>ych+.012)&(jambe>.35))
R['court']=sel((~isbras)&(y<.095)&(y>ygen-.015)&(jambe>.35))
def nettoie(fs): # garde les îlots importants
    p={}
    def f(a):
        while p.setdefault(a,a)!=a: p[a]=p[p[a]]; a=p[a]
        return a
    for q in fs:
        for v in q[1:]: p[f(v)]=f(q[0])
    from collections import Counter
    C=Counter(f(q[0]) for q in fs); return [q for q in fs if C[f(q[0])]>120]
for k in('haut','bas','court'):R[k]=nettoie(R[k])
print({k:len(v) for k,v in R.items()})
hsh=lambda x:np.modf(np.sin(x)*43758.5453)[0]
class Piece: pass
def prepare(nom,fs):
    p=Piece();p.nom=nom;p.v=np.array(sorted({i for f in fs for i in f}));m={v:i for i,v in enumerate(p.v)};p.f=[[m[i] for i in f] for f in fs];p.t=tri(p.f);p.E,p.bord,p.eb=voisins(p.f,len(p.v));p.w=wj[p.v];p.r=ref[p.v];return p
PC={k:prepare(k,v) for k,v in R.items()}
_q=PC['haut']; _c=[int(np.argmax((ref[:13380,2]+.0)*((ref[:13380,0]*sx>.045)&(ref[:13380,0]*sx<.15)&(ref[:13380,1]>.20)&(ref[:13380,1]<.40)))) for sx in(1,-1)]
SEIN=np.clip(1.5-np.min([np.linalg.norm(_q.r-ref[c],axis=1) for c in _c],0)/.034,0,1)
def drape(p,P,N0,jn):
    """habille : lisse le corps, décolle le tissu, dessine les plis"""
    X=P[p.v]; r=p.r; av=np.abs(r[:,0]); lam=.5
    if p.nom=='haut':
        a=(p.w[:,iw['brasD']]+p.w[:,iw['brasG']]); S=lapl(lapl(X,p.E,p.bord,p.eb,34,.5),p.E,p.bord,p.eb,90,.5,poids=SEIN); n=normales(S,p.t); t=np.clip((yep-.02-r[:,1])/.19,0,1)*(a>.3)
        dec=.018-.005*np.clip(1-np.abs(r[:,1]-yep)/.07,0,1)*(av>.12)+.018*t**1.5*(a>.3); bas=np.clip((.20-r[:,1])/.19,0,1)*(a<.3); dec=dec+.013*bas+.006*np.clip(1-abs(r[:,1]-.12)/.10,0,1)*(a<.3)
        # plis : obliques à la taille, en éventail sous les bras
        an=np.arctan2(r[:,0],r[:,2]); pl=np.sin(an*5+r[:,1]*46)*np.clip(1-abs(r[:,1]-.12)/.14,0,1)*.0075+np.sin(an*9-r[:,1]*30+1)*np.clip(1-abs(r[:,1]-.06)/.09,0,1)*.0050+np.sin((av-.12)*95+(r[:,1])*70)*np.clip(1-np.hypot(av-.155,r[:,1]-(yep-.07))/.11,0,1)*.0065+np.sin(r[:,1]*120+an*2)*(a>.5)*.0040*t
        dec=dec+pl
    else:
        S=lapl(X,p.E,p.bord,p.eb,30,.5); n=normales(S,p.t); g=np.clip((r[:,1]-ygen)/.40,0,1); mol=np.clip((ygen-r[:,1])/.36,0,1); dec=.012+.007*(1-g)+.017*mol**1.2
        if p.nom=='court': dec=dec+.020*(1-g)**1.6
        cx=np.where(r[:,0]>0,jr['cuisseG'][0],jr['cuisseD'][0]); an=np.arctan2(r[:,0]-cx,r[:,2]); pl=np.sin(r[:,1]*88+an*1.6)*np.clip(1-abs(r[:,1]-ygen)/.11,0,1)*.0065+np.sin(r[:,1]*105+np.sin(an)*2.2)*np.clip((ych+.17-r[:,1])/.16,0,1)*.0085+np.sin(an*4+r[:,1]*30)*np.clip(1-abs(r[:,1]+.06)/.11,0,1)*.0055
        dec=dec+pl
    Q=S+n*dec[:,None]; # jamais sous la peau
    X8=lapl(X,p.E,p.bord,p.eb,9,.5)
    if p.nom=='haut': X8=lapl(X8,p.E,p.bord,p.eb,90,.5,poids=SEIN)
    n8=normales(X8,p.t); e=((Q-X8)*n8).sum(1); m=.0075; Q+=n8*np.maximum(0,m-e)[:,None]
    Q=lapl(Q,p.E,p.bord,p.eb,1,.35)
    for b in p.bcl: # bords réguliers
        c=np.array(b); q=Q[c]; col=p.nom=='haut' and p.r[c][:,1].mean()>.25 and abs(p.r[c][:,0].mean())<.1
        for _ in range(26): q=.5*q+.25*(np.roll(q,1,0)+np.roll(q,-1,0))
        if not col:
            m=q[:,1].mean(); q[:,1]=m+(q[:,1]-m)*.12
        # l'ourlet lissé a rétréci : on lui rend son tour de taille
        g=q.mean(0); k=np.linalg.norm((Q[c]-Q[c].mean(0))[:,[0,2]],axis=1).mean()/np.linalg.norm((q-g)[:,[0,2]],axis=1).mean(); q=g+(q-g)*np.array([k,1,k]); Q[c]=q
    return lapl(Q,p.E,p.bord,p.eb,3,.4)
# contours : ourlets (double épaisseur) aux bords
def boucles(eb):
    nx={}
    for a,b in eb: nx.setdefault(a,[]).append(b); nx.setdefault(b,[]).append(a)
    vu=set();out=[]
    for s in nx:
        if s in vu: continue
        c=[s];vu.add(s);p=None;q=s
        while True:
            l=[z for z in nx[q] if z not in vu]
            if not l:break
            q=l[0];vu.add(q);c.append(q)
        if len(c)>8: out.append(c)
    return out
btr=tri(F)
# chaussures : tige + semelle, dessinées autour de la cheville
def chaussure(L,sx):
    """repère cheville ; L = longueur du pied. renvoie sommets, faces, étiquettes"""
    P=[];Fz=[];tag=[];N=36
    ar=-.062-.0; av=ar+L
    def contour(a,g=0):
        z=(ar+av)/2+(L/2+g)*math.cos(a); t=(z-ar)/L; w=.0455-.006*math.cos(2*math.pi*np.clip(t,0,1)*1.05+.4)+.008*np.clip(t-.35,0,.4)/.4; x=(w+g)*math.copysign(abs(math.sin(a))**.80,math.sin(a)); x+=sx*-.008*np.clip(t-.4,0,1)**1.5*1.4; return x,z
    def anneau(f,etq):
        b=len(P)
        for i in range(N): P.append(f(2*math.pi*i/N))
        return b
    def relie(a,b,e):
        for i in range(N): j=(i+1)%N; Fz.append([a+i,a+j,b+j,b+i]); tag.append(e)
    S=lambda g,y,rel=0:(lambda a:(lambda c:(c[0],y+(.014*np.clip((c[1]-av+.07)/.07,0,1)**2 if rel else 0),c[1]))(contour(a,g)))
    y0=-CHEV; r=[anneau(S(.001,y0,1),0),anneau(S(.0055,y0+.006,1),0),anneau(S(.0065,y0+.022,1),0),anneau(S(.003,y0+.028,1),0)]
    c=len(P);P.append((0,y0,(ar+av)/2))
    for i in range(N): Fz.append([r[0]+(i+1)%N,r[0]+i,c]);tag.append('semelle')
    for a,b in zip(r,r[1:]): relie(a,b,'semelle')
    def tige(t):
        def f(a):
            x,z=contour(a,0); ox,oz=.0415*math.sin(a),-.012+.050*math.cos(a); k=t; h0=y0+.026; av_=max(0,math.cos(a)); H=.020-.018*av_; # col plus haut derrière
            e=1-(1-k)**(1.35+1.5*av_); lar=k**(2.4-.9*av_*0+1.0*(1-av_)); X=x+(ox-x)*lar; Z=z+(oz-z)*(k**(1.05+1.7*(1-av_))); Y=h0+(H-h0)*(e if av_<.02 else (e*.55+.45*k)); bomb=.006*math.sin(math.pi*k)*(1 if av_<.5 else .3); return X+math.sin(a)*bomb,Y,Z+math.cos(a)*bomb*.6
        return f
    q=[anneau(tige(k/9),0) for k in range(10)]; relie(r[3],q[0],'tige')
    for i,(a,b) in enumerate(zip(q,q[1:])):
        for j in range(N):
            an=2*math.pi*(j+.5)/N; e='tige'
            if math.cos(an)>.80 and i<4:e='semelle' if i<2 else 'tige'
            elif abs(math.cos(an)-.05)<.22 and 1<=i<=6:e='bande'
            elif math.cos(an)>.80:e='langue'
            Fz.append([a+j,a+(j+1)%N,b+(j+1)%N,b+j]);tag.append(e)
    o=anneau(lambda a:(.034*math.sin(a),.006-.012*max(0,math.cos(a)),-.012+.042*math.cos(a)),0); relie(q[-1],o,'bande')
    for l in range(4): # lacets
        z=.046+l*.017; b=len(P); k=1-(z-.030)/.085
        # hauteur de la tige à cet endroit
        pts=[p for p in P[q[0]:q[-1]+N] if abs(p[0])<.012 and p[2]>.02]; pts.sort(key=lambda p:abs(p[2]-z)); y=pts[0][1]+.002
        M=5
        for i in range(M+1):
            u=i/M*2-1; x=.024*u; yy=y+.0035-.009*u*u
            for dz,dy in((-.0036,0),(0,.0035),(.0036,0)): P.append((x,yy+dy,z+dz+.003*u))
        for i in range(M):
            for m in range(2): Fz.append([b+i*3+m,b+i*3+m+1,b+(i+1)*3+m+1,b+(i+1)*3+m]);tag.append('lacet')
    return np.array(P),Fz,tag
CHEV=jr['piedD'][1]-jr['sol'][1]
# ---- texture du visage : cylindre autour du crâne, le devant élargi
yT=jr['tete'][1]; tm=PC['peauTete']; X=tm.r; hautT=X[:,1].max(); basT=X[:,1].min(); zc=(X[X[:,1]>yT+.05][:,2].max()+X[X[:,1]>yT+.05][:,2].min())/2-.004
def uvT(P): a=np.arctan2(P[:,0],P[:,2]-zc); return np.stack([.5+.5*np.sign(a)*(np.abs(a)/math.pi)**.80,(P[:,1]-basT)/(hautT-basT)],1)
uvb=uvT(X)
# découpe de la couture arrière
f2=[];ex=[];exu=[];mp={}
for f in tm.f:
    u=uvb[f,0]
    if u.max()-u.min()>.5:
        g_=[]
        for i in f:
            if uvb[i,0]<.5:
                if i not in mp: mp[i]=len(X)+len(ex);ex.append(i);exu.append([uvb[i,0]+1,uvb[i,1]])
                g_.append(mp[i])
            else:g_.append(i)
        f2.append(g_)
    else:f2.append(list(f))
tm.src=np.concatenate([np.arange(len(X)),np.array(ex,int)]); tm.f2=f2; tm.uv=np.concatenate([uvb,np.array(exu).reshape(-1,2)])
# ---- crâne : relevé en rayons (azimut, élévation)
from mathutils.bvhtree import BVHTree; from mathutils import Vector
CA,CE=40,18; ctr=np.array([0,yT+(hautT-yT)*.50,zc]); ore=sum(np.linalg.norm(tgt('ears/'+q+'-ear-scale-incr'),axis=1) for q in'lr')[tm.v]; tt=tri(tm.f); tt=tt[~(ore[tt].max(1)>.012)]; bv=BVHTree.FromPolygons([Vector(p) for p in X],[tuple(int(q) for q in t) for t in tt])
cr=[]
for j in range(CE+1):
    el=math.radians(-62+152*j/CE)
    for i in range(CA+1):
        a=(i/CA*2-1)*math.pi; d=Vector((math.sin(a)*math.cos(el),math.sin(el),math.cos(a)*math.cos(el))); o=Vector(ctr)+d*.6; h,n,ti,_=bv.ray_cast(o,-d)
        if ti is None or (Vector(h)-Vector(ctr)).length<.055: h,n,ti,_=bv.find_nearest(Vector(ctr)+d*.088)
        t=tt[ti]; A,B,C=X[t]; v0,v1,v2=B-A,C-A,np.array(h)-A; d00,d01,d11,d20,d21=v0@v0,v0@v1,v1@v1,v2@v0,v2@v1; dn=d00*d11-d01*d01; b=(d11*d20-d01*d21)/dn; c=(d00*d21-d01*d20)/dn; cr.append((t,(1-b-c,b,c)))
crT=np.array([t for t,_ in cr]);crB=np.array([b for _,b in cr])
# ---- assemblage
sortie=[];INFO=[];base=0
def pieces(P,jn):
    N0=normales(P,btr); out=[]
    H=P[tm.v]; out.append(('tete',H[tm.src])); out.append(('peauBras',P[PC['peauBras'].v])); out.append(('peauJambe',P[PC['peauJambe'].v]))
    for k in('haut','bas','court'):
        p=PC[k];Q=drape(p,P,N0,jn);n=normales(Q,p.t);
        ou=[Q]
        for b in p.bcl:
            c=np.array(b);m=Q[c].mean(0); up=1 if p.r[c][:,1].mean()>.25 and k=='haut' and abs(p.r[c][:,0].mean())<.1 or (k!='haut' and p.r[c][:,1].mean()>0) else -1
            dehors=Q[c]-m; dehors[:,1]=0; dehors/=np.maximum(np.linalg.norm(dehors,axis=1,keepdims=True),1e-9)
            ou+= [Q[c]+dehors*.0016+np.array([0,.0035*up,0]),Q[c]-dehors*.0055+np.array([0,.0015*up,0]),Q[c]-dehors*.0070-np.array([0,.018*up,0])]
        out.append((k,np.concatenate(ou)))
    L=(jn['orteilG'][2]-jn['piedG'][2])*1.0
    for c,sx in(('D',-1),('G',1)):
        s,_,_=CH[c]; k=max(.86,min(1.1,(jn['orteilG'][2]-jn['piedG'][2]+.115)/.262)); y=s[:,1]; q=s*np.array([k,1,k]); q[:,1]=np.where(y<0,y*(jn['piedD'][1]-jn['sol'][1])/CHEV,y); out.append(('chaussure'+c,q+jn['pied'+c]))
    X_=H[crT]; out.append(('crane',(X_*crB[:,:,None]).sum(1)))
    return out
for k in('haut','bas','court'):PC[k].bcl=boucles(PC[k].eb);print(k,'ourlets',[len(b) for b in PC[k].bcl])
CH={c:chaussure(.262,sx) for c,sx in(('D',-1),('G',1))}
B0=pieces(ref,jr); noms=[k for k,_ in B0]; deb={};n=0
for k,a in B0: deb[k]=n;n+=len(a)
NT=n; base=np.concatenate([a for _,a in B0]); print('sommets',NT)
poids=np.zeros((NT,len(OS)))
def setw(k,w): poids[deb[k]:deb[k]+len(w)]=w
setw('tete',PC['peauTete'].w[tm.src]); setw('peauBras',PC['peauBras'].w); setw('peauJambe',PC['peauJambe'].w)
for k in('haut','bas','court'):
    p=PC[k]; w=lapl(p.w,p.E,p.bord*False,p.eb[:0],3,.5) if False else p.w; l=[w]
    for b in p.bcl: l+=[w[np.array(b)]]*3
    setw(k,np.concatenate(l))
for c in'DG': w=np.zeros((len(CH[c][0]),len(OS)));w[:,iw['pied'+c]]=1;setw('chaussure'+c,w)
w=np.zeros((len(crT),len(OS)));w[:,iw['tete']]=1;setw('crane',w)
# AO par sommet
import bpy
def ao(P,polys,verts,N,ray=.35,n=72):
    bv=BVHTree.FromPolygons([Vector(p) for p in P],polys); rng=np.random.default_rng(1); d=rng.normal(size=(n,3));d/=np.linalg.norm(d,axis=1,keepdims=True); o=np.ones(len(verts))
    for q,i in enumerate(verts):
        nn=N[i]; h=0;t=0
        for v in d:
            c=v@nn
            if c<0:v=-v;c=-c
            if c<.08:continue
            t+=c
            if bv.ray_cast(Vector(P[i]+nn*.0015),Vector(v),ray)[0]:h+=c
        o[q]=1-h/t if t else 1
    return o
IDX={}
def ajoutf(nom,fs,off): IDX.setdefault(nom,[]).extend([[i+off for i in t] for t in tri(fs).tolist()])
ajoutf('tete',tm.f2,deb['tete']);ajoutf('peauBras',PC['peauBras'].f,deb['peauBras'])
pj=PC['peauJambe']; JAMBE=[[deb['peauJambe']+int(i) for i in t] for t in pj.t]
p=PC['haut']; XT=[]
def coupe(T,f):
    mp={}; A=[];B=[]
    def m(a,b):
        k=(min(a,b),max(a,b))
        if k not in mp: t=f(k[0])/(f(k[0])-f(k[1])); mp[k]=NT+len(XT); XT.append((k[0],k[1],float(np.clip(t,.02,.98))))
        return mp[k]
    for t in T:
        s=[f(i)>0 for i in t]
        if all(s):A.append(list(t));continue
        if not any(s):B.append(list(t));continue
        k=[i for i in range(3) if s[i]!=s[(i+1)%3] and s[i]!=s[(i+2)%3]][0]; a,b,c=t[k],t[(k+1)%3],t[(k+2)%3]; x,y=m(a,b),m(a,c); (A if s[k] else B).append([a,x,y]); (B if s[k] else A).extend([[x,b,c],[x,c,y]])
    return A,B
bm=base[deb['haut']:deb['haut']+len(p.v)]; xs=jr['brasG'][0]
bw=lapl((p.w[:,iw['brasD']]+p.w[:,iw['brasG']]+p.w[:,iw['avantD']]+p.w[:,iw['avantG']])[:,None].repeat(3,1),p.E,p.bord,p.eb,7,.5)[:,0]
emm=lambda i:bw[i-deb['haut']]-.50+.9*min(0,abs(bm[i-deb['haut'],0])-(xs-.055))
mt,tt0=coupe([[deb['haut']+int(i) for i in t] for t in p.t],emm); IDX['manche']=mt; torse=tt0
def ourlet(k,etq):
    p=PC[k]; o=deb[k]+len(p.v)
    ori={}
    for f in p.f:
        for i in range(len(f)): ori[(f[i],f[(i+1)%len(f)])]=1
    for b in p.bcl:
        n=len(b); a=[deb[k]+i for i in b]; r1=list(range(o,o+n));r2=list(range(o+n,o+2*n));r3=list(range(o+2*n,o+3*n)); o+=3*n
        inv=(b[0],b[1]) in ori
        for x,y_ in((a,r1),(r1,r2),(r2,r3)):
            q=[[x[i],x[(i+1)%n],y_[(i+1)%n],y_[i]] for i in range(n)]
            ajoutf(etq(b),[z[::-1] for z in q] if inv else q,0)
def etq(b): m=PC['haut'].r[np.array(b)]; return 'bordManche' if abs(m[:,0].mean())>.1 else 'col' if m[:,1].mean()>.25 else 'bordBas'
ourlet('haut',etq); ajoutf('pantalon',PC['bas'].f,deb['bas']); ourlet('bas',lambda b:'pantalon'); ajoutf('short',PC['court'].f,deb['court']); ourlet('court',lambda b:'short')
for c in'DG':
    _,fs,tg=CH[c]
    for e in set(tg): ajoutf('ch_'+e,[f for f,t in zip(fs,tg) if t==e],deb['chaussure'+c])
IDX['mollet'],IDX['chaussette']=coupe(JAMBE,lambda i:pj.r[i-deb['peauJambe'],1]-(ych+.125))
Xa=np.array([a for a,_,_ in XT]);Xb=np.array([b for _,b,_ in XT]);Xt=np.array([t for *_,t in XT])[:,None]; mel=lambda A:A[Xa]*(1-Xt)+A[Xb]*Xt; NT0=NT;NT+=len(XT)
# torse : couture arrière + uv
uv=np.zeros((NT0,2)); uv[deb['tete']:deb['tete']+len(tm.uv)]=tm.uv
hp=base[deb['haut']:deb['haut']+len(p.v)]; y0,y1=-.012,jr['cou'][1]+.03; ztr=np.median(hp[:,2])
u=np.arctan2(hp[:,0],hp[:,2]-ztr)/(2*math.pi)+.5; uv[deb['haut']:deb['haut']+len(p.v)]=np.stack([u,np.clip((hp[:,1]-y0)/(y1-y0),0,1)],1)
uv=np.concatenate([uv,mel(uv)]);poids=np.concatenate([poids,mel(poids)])
extra=[];mp={};tt_=[]
for f in torse:
    q=list(f); uu=uv[q,0]
    if uu.max()-uu.min()>.5:
        z=[]
        for i in q:
            if uv[i,0]<.5:
                if i not in mp: mp[i]=NT+len(extra);extra.append(i)
                z.append(mp[i])
            else:z.append(i)
        tt_.append(z)
    else:tt_.append(q)
ajoutf('torse',tt_,0); extra=np.array(extra,int); uvx=uv[extra].copy();uvx[:,0]+=1
uv=np.concatenate([uv,uvx]);poids=np.concatenate([poids,poids[extra]])
complet=lambda B:(lambda a:np.concatenate([a,a[extra]]))((lambda a:np.concatenate([a,mel(a)]))(np.concatenate([a for _,a in B])))
base=complet(B0); NT=len(base)
tous=[tuple(t) for k in('tete','peauBras','torse','manche','pantalon','ch_tige','ch_semelle') for t in IDX[k]]
allt=np.array([t for k in IDX for t in IDX[k]]); N=normales(base,allt)
# soude les normales de couture pour l'ombrage
nu=[tuple(t) for k in('tete','peauBras','torse','manche','short','mollet','chaussette','ch_tige','ch_semelle') for t in IDX[k]]
AO=np.ones(NT0); a=ao(base,tous,range(deb['peauJambe']),N); AO[:len(a)]=a
for k,n,po in(('peauJambe',len(pj.v),nu),('haut',deb['bas']-deb['haut'],tous),('bas',deb['court']-deb['bas'],tous),('court',deb['chaussureD']-deb['court'],nu),('chaussureD',deb['crane']-deb['chaussureD'],nu)): AO[deb[k]:deb[k]+n]=ao(base,po,range(deb[k],deb[k]+n),N)
for k in('haut','bas','court','peauJambe'):
    q=PC[k]; a=AO[deb[k]:deb[k]+len(q.v)][:,None]; AO[deb[k]:deb[k]+len(q.v)]=lapl(a.repeat(3,1),q.E,q.bord,q.eb,5,.5)[:,0]
AO=np.concatenate([AO,mel(AO[:,None])[:,0]]); AO=np.concatenate([AO,AO[extra]])
AO=np.clip(AO*1.12,0,1)**.85
print('triangles',{k:len(v) for k,v in IDX.items()},sum(len(v) for v in IDX.values()))
# ---- variantes
jnoms=list(jr);DV={};DJ={}
for k,d in VAR.items():
    bs=HB+(VAR['femme'] if k.endswith('F') else 0); Pa,ja=(ref,jr) if bs is HB or not k.endswith('F') else pose(V+bs)
    Pb,jb=pose(V+bs+d); A=base if Pa is ref else complet(pieces(Pa,ja)); B=complet(pieces(Pb,jb)); q=B-A
    if k in('clin','sourire') or k[0] in'nmorbj' and k not in('mincM','mincF'): q[deb['peauBras']:deb['crane']]=0; q[NT0:]=0
    DV[k]=q; DJ[k]=np.stack([jb[x]-ja[x] for x in jnoms]); print(k,'max',round(float(np.abs(q).max()),3))

# ---- écriture : en-tête JSON + blocs
bl=[];off=0
def bloc(a):
    global off
    b=a.tobytes(); b+=b'\0'*(-len(b)%4); r=[off,a.size,{'int16':'i2','uint16':'u2','int8':'i1','uint8':'u1'}[a.dtype.name]]; bl.append(b); off+=len(b); return r
ech=float(np.abs(base).max()/32000); h={'n':NT,'os':OS,'deb':deb,'crane':[CA,CE,ctr.tolist()],'ech':ech,'pos':bloc((base/ech).round().astype(np.int16)),'uv':bloc((np.clip(uv/1.5,0,1)*65535).round().astype(np.uint16)),'ao':bloc((AO*255).round().astype(np.uint8))}
o4=np.argsort(-poids,1)[:,:4]; w4=np.take_along_axis(poids,o4,1); w4/=w4.sum(1,keepdims=True); h['skI']=bloc(o4.astype(np.uint8)); h['skW']=bloc((w4*255).round().astype(np.uint8))
h['idx']={k:bloc(np.array(v,np.uint16).ravel()) for k,v in IDX.items()}
h['joints']={k:np.round(v,4).tolist() for k,v in jr.items()}; h['var']={}
for k,q in DV.items():
    nz=np.where(np.abs(q).max(1)>2e-4)[0]; a,b=int(nz.min()),int(nz.max())+1
    # deux tronçons : la plupart des variantes de visage ne touchent que la tête et le crâne
    T=[(0,deb['peauBras']),(deb['crane'],deb['crane']+len(crT))] if np.abs(q[deb['peauBras']:deb['crane']]).max()<2e-4 and np.abs(q[NT0:]).max()<2e-4 else [(0,NT)]
    e=float(np.abs(q).max()/127); h['var'][k]={'e':e,'t':[[a,bloc((q[a:b]/e).round().astype(np.int8))] for a,b in T],'j':{x:np.round(DJ[k][i],4).tolist() for i,x in enumerate(jnoms) if np.abs(DJ[k][i]).max()>2e-4}}
h['paires']=bloc(np.array([[deb['tete']+int(i),deb['tete']+len(X)+q] for q,i in enumerate(tm.src[len(X):])]+[[int(i),NT-len(extra)+q] for q,i in enumerate(extra)],np.uint16).ravel())
# ---- masques du visage
from PIL import Image, ImageFilter
G=1024; tf=tri(tm.f2); Pv=X[tm.src]; lm=sum(np.linalg.norm(tgt('mouth/mouth-'+n),axis=1) for n in('upperlip-volume-incr','lowerlip-volume-incr'))[tm.v][tm.src]; lm/=lm.max()
rayE=float(jr['rayon'][0])
im=np.zeros((G,G,4)); vu=np.zeros((G,G),bool); px=np.stack([tm.uv[:,0]*G,(1-tm.uv[:,1])*G],1); at=np.concatenate([Pv,lm[:,None]],1)
ordre_=np.argsort([np.hypot(Pv[t][:,0],Pv[t][:,2]-zc).mean() for t in tf])
for ti in ordre_:
    t=tf[ti]; a,b,c=px[t]; x0,x1=int(max(0,min(a[0],b[0],c[0])-1)),int(min(G-1,max(a[0],b[0],c[0])+1)); y0_,y1_=int(max(0,min(a[1],b[1],c[1])-1)),int(min(G-1,max(a[1],b[1],c[1])+1)); dn=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
    if abs(dn)<1e-9 or x1<x0 or y1_<y0_: continue
    yy,xx=np.mgrid[y0_:y1_+1,x0:x1+1]; u_=((b[1]-c[1])*(xx+.5-c[0])+(c[0]-b[0])*(yy+.5-c[1]))/dn; v_=((c[1]-a[1])*(xx+.5-c[0])+(a[0]-c[0])*(yy+.5-c[1]))/dn; w_=1-u_-v_; ok=(u_>-.02)&(v_>-.02)&(w_>-.02)
    im[y0_:y1_+1,x0:x1+1][ok]=(u_[...,None]*at[t[0]]+v_[...,None]*at[t[1]]+w_[...,None]*at[t[2]])[ok]; vu[y0_:y1_+1,x0:x1+1]|=ok
x_,y_,z_,l_=[im[...,i] for i in range(4)]; ax=np.abs(x_); ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); ey=float(jr['oeilG'][1]); ex=float(jr['oeilG'][0]); ez=float(jr['oeilG'][2])
yb=float((Pv[:,1]*lm).sum()/lm.sum()); nz=Pv[(np.abs(Pv[:,0])<.004)&(Pv[:,1]>yb+.012)&(Pv[:,1]<ey)]; yn=float(nz[nz[:,2].argmax()][1]); print('bouche',yb,'nez',yn,'yeux',ey,'haut',hautT)
rng=np.random.default_rng(3); br=np.array(Image.fromarray((rng.random((G,G))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255; br=(br-br.mean())/br.std()
levres=ss(.20,.42,l_)*(z_>0); t=np.clip((ax-.011)/.043,0,1); yc=ey+.0245+.0068*np.sin(np.pi*t**.75)-.002*t; ep=.0062*(1-.70*t**1.6)*ss(0,.10,t+.03)
sour=(1-ss(.62,1.12,np.abs(y_-yc)/np.maximum(ep,1e-5)+.10*br))*(ax>.0095)*(ax<.0545)*(z_>zc+.02)
dE=np.sqrt((ax-ex)**2+(y_-ey)**2+(z_-ez)**2); cil=(1-ss(rayE*1.03,rayE*1.17,dE))*(.55+.45*ss(-.002,.003,y_-ey))
az=np.abs(np.arctan2(x_,z_-zc)); haute=np.interp(az,[0,.35,.75,1.25,1.6,3.2],[yn-.006,yn-.012,yb+.004,yn+.004,ey-.004,-9]); poil=ss(-.004,.012,haute-y_+.0016*br)*ss(yT-.075,yT-.035,y_)*(1-ss(.10,.26,l_))*(1-.55*np.exp(-((ax-.030)/.010)**2-((y_-yb-.010)/.012)**2)); poil*=np.clip(1+.16*br,0,1.4)
joue=np.exp(-((ax-.044)/.020)**2-((y_-(ey-.034))/.020)**2)*(z_>zc)+.8*np.exp(-(ax/.013)**2-((y_-yn)/.013)**2)*(z_>zc)+.5*np.exp(-((ax-.080)/.012)**2)*(y_>yn-.02)*(z_<zc+.03)*(y_<ey+.03)
grain=.5+.13*br
def ecrit(nom,c):
    a=np.stack([np.clip(q,0,1) for q in c],2); a=(a*255).astype('uint8'); i=Image.fromarray(a); f=i.filter(ImageFilter.MaxFilter(5)); m=Image.fromarray((vu*255).astype('uint8')); f.paste(i,(0,0),m); f.save(O+nom,quality=90,method=6); print(nom,os.path.getsize(O+nom)//1024,'Ko')
ecrit('visage-a.webp',(levres,sour,cil)); ecrit('visage-b.webp',(poil,joue,grain))
h['rep']={'bouche':yb,'nez':yn,'nezZ':float(nz[:,2].max())}
h['uvT']=[float(basT),float(hautT),float(zc)]; js=json.dumps(h,separators=(',',':'),default=float).encode(); js+=b' '*(-len(js)%4)
raw=struct.pack('<I',len(js))+js+b''.join(bl); open(O+'humain.bin','wb').write(raw); print('fichier',len(raw)//1024,'Ko, compressé',len(gzip.compress(raw,9))//1024)
