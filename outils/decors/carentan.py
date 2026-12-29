import sys; from lib import *
reset(); r=random.Random(3)
cal=pierre('calcaire','#cfc2a0','#b9ab88','#8f8468'); gris=pierre('quai','#9a968c','#7f7b72','#55534c',1.1,.45); ard=ardoise(); vit=uni('vitre','#141c24',.08); blanc=uni('blanc','#ece9e0',.5); noir=uni('ombre','#0d0e11',.9); brique=pierre('brique','#8a4a34','#71392a','#a3978a',.22,.07); cr=uni('crepi','#d9cfb8',.9); cr2=uni('crepi2','#c9d0d0',.9)
W=M('W',cal);Q=M('Q',gris);A=M('A',ard);V=M('V',vit);B=M('B',blanc);D=M('D',noir);C=M('C',brique);P1=M('P1',cr);P2=M('P2',cr2);VB=M('VB',uni('volets','#2f5f78',.6));VR=M('VR',uni('volets2','#7a2f2a',.6)); H=M('H',herbe()); E=M('E',eau())
# pelouse devant, bassin, pelouse au loin
H.poly([(-400,-400,0),(400,-400,0),(400,27,0),(-400,27,0)]); E.poly([(-400,27.6,-1.3),(400,27.6,-1.3),(400,98,-1.3),(-400,98,-1.3)]); H.poly([(-900,99,-.1),(900,99,-.1),(900,1500,4),(-900,1500,4)])
Q.box((0,27.4,-3),(800,1.4,3.12)); Q.box((0,98.6,-3),(800,1.4,3.1)); Q.box((0,103,-.5),(800,7,.52))
for i in range(-40,41): C.frus((i*7,27.4,.1),.16,.13,.42,10)
# église Notre-Dame, flèche octogonale à la croisée
ex,ey,ea=20,262,math.radians(18); e=Matrix.Translation((ex,ey,1))@Matrix.Rotation(ea,4,'Z')
nef(W,A,D,(e@Vector((-24,0,0))),42,11,17,7,ea,7); nef(W,A,D,(e@Vector((22,0,0))),34,11,18,7,ea,6); nef(W,A,D,(e@Vector((0,0,0))),36,10,16,7,ea+math.pi/2,4,False)
tour(W,A,D,(e@Vector((0,0,0))),9.5,31,[(1,.4),(2,.7)],ea,True,25)
# rangée de maisons sur le quai d'en face
x=-190;i=0
while x<200:
    w=r.uniform(7,12.5); h=r.choice([5.6,5.9,6.3,8.4]); mur=r.choice([W,W,P1,P2,W]); maison(mur,A,V,B,(x+w/2,118+r.uniform(-.6,.6),0),w,8.5,h,0,r.uniform(3.4,4.6),3 if h>8 else 2,i,C,B if mur is not W else None,r.choice([VB,VR,None]))
    if r.random()<.5: lucarne(mur,A,V,(x+w/2,118-3.3,h+.6),0)
    x+=w+(0 if r.random()<.75 else r.uniform(3,8)); i+=1
for k in range(70): # la ville derrière
    w=r.uniform(8,14); maison(r.choice([W,P1,P2]),A,V,B,(r.uniform(-260,280),r.uniform(150,240),r.uniform(0,2)),w,8.5,r.uniform(5,7),r.choice([0,math.pi/2,.3]),4.4,2,k,C)
# derrière le lanceur : maisons basses
x=-150;i=100
while x<150:
    w=r.uniform(9,14); maison(r.choice([W,P1]),A,V,B,(x+w/2,-62,0),w,8.5,r.choice([5.6,6.2]),math.pi,4.2,2,i,C,None,r.choice([VB,VR])); x+=w+r.uniform(1,16); i+=1
# voiliers
def bateau(nom,L,coq,bache):
    K=[M(nom+'c',coq),M(nom+'p',uni(nom+'p','#f2efe6',.35)),M(nom+'m',uni(nom+'m','#b9bec4',.3,.9)),M(nom+'b',uni(nom+'b',bache,.8)),M(nom+'v',vit)]; n=14; S=[]
    for i in range(n+1):
        t=i/n; l=(math.sin(math.pi*min(1,.12+t*.88))**.75 if t<1 else 0)*L*.155*(1 if t<.5 else (1-(t-.5)*2)**.55); z=.95+.35*t*t; S.append([(l*a,(t-.5)*L,zz) for a,zz in((-1,z),(-.92,.35),(-.5,-.15),(0,-.3),(.5,-.15),(.92,.35),(1,z))])
    for i in range(n):
        for j in range(6): K[0].poly([S[i][j],S[i+1][j],S[i+1][j+1],S[i][j+1]])
        K[1].poly([S[i][6],S[i+1][6],S[i+1][0],S[i][0]])
    K[1].poly(S[0]); K[1].box((0,.02*L,.95),(L*.17,L*.36,.55)); 
    for s in(-1,1): K[4].box((s*L*.087,.03*L,1.12),(.03,L*.26,.22))
    H=L*1.28; K[2].tube((0,.08*L,.9),(0,.08*L,H),.075,8,.05); K[2].tube((0,.08*L,2.1),(0,-.36*L,2.0),.05); K[3].tube((0,.06*L,2.22),(0,-.35*L,2.13),.17,8,.12); K[2].tube((-.09*L,.07*L,H*.62),(.09*L,.07*L,H*.62),.02)
    for q in[(0,.5*L,1.25),(0,-.5*L,1),(-.14*L,.06*L,1),(.14*L,.06*L,1)]: K[2].tube(q,(0,.08*L,H*.97),.012,4)
    return[k.obj(False).data for k in K]
fl=[bateau('b0',9,uni('q0','#f4f2ea',.25),'#1d3f7a'),bateau('b1',10.5,uni('q1','#17305e',.2),'#efeadb'),bateau('b2',8,uni('q2','#8d2320',.25),'#26303a'),bateau('b3',11.5,uni('q3','#f1efe8',.25),'#2e6b4d')]
for k in range(34):
    x=-118+k*7.1+r.uniform(-.5,.5)
    if abs(x+2)>1: pose(fl[r.randrange(4)],(x,90,-1.3),math.pi+r.uniform(-.04,.04),r.uniform(.8,1.0))
for k,x in enumerate((-46,-33,-19,23,37,52,-62,68)): pose(fl[k%4],(x,33.2,-1.3),math.pi/2*(1 if k%2 else -1)+.03,.9)
Q.box((0,83,-1.0),(300,1.8,.35))
for o in(W,Q,A,V,B,D,C,P1,P2,VB,VR,H,E): o.obj()
ec=uni('ecorce','#5a4b3a',.95); f1=feuille('f1','#3f6a1c','#6f9a2e'); f2=feuille('f2','#2f5a1e','#557f2a')
T=[arbre('a%d'%i,h,q,f,ec,i,18000) for i,(h,q,f) in enumerate([(12,4.6,f1),(14,5.2,f2),(10.5,4.2,f1),(13,4.4,f2)])]
for k in range(30):
    x=-160+k*11
    if not 0<x<22: pose(T[r.randrange(4)],(x+r.uniform(-1,1),105.5,0),r.uniform(0,6),r.uniform(.55,.72))
for s in(-1,1): # alignements de part et d'autre du terrain
    for k in range(7): pose(T[(k+s)%4],(s*(17+k*1.6),24-k*13.5,0),r.uniform(0,6),r.uniform(.85,1.05))
for k in range(16): pose(T[r.randrange(4)],(-110+k*15+r.uniform(-3,3),-50+r.uniform(-4,3),0),r.uniform(0,6),r.uniform(.7,1.0))
for k in range(90): pose(T[r.randrange(4)],(r.uniform(-420,420),r.uniform(300,620),2),r.uniform(0,6),r.uniform(.9,1.4))
ciel(False,118 if sys.argv[2]!='arriere' else 62,36,4,.54)
if __name__=='__main__':
    for v in sys.argv[2].split(','): rendre('carentan',v,int(sys.argv[3]),int(sys.argv[1]),.55)
