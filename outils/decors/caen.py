import sys; from lib import *
reset(); r=random.Random(5)
cas=pierre('rempart','#cdb98f','#b19d75','#7f7152',.8,.36,'#5a5240',.35,.7); cal=pierre('caen','#d8c8a2','#c6b48c','#a09070'); ard=ardoise(); vit=uni('vitre','#0c1016',.08); blanc=uni('blanc','#cfcabc',.5); noir=uni('ombre','#0b0a09',.9); lum=uni('lum','#ffbf6a',.5,0,2.2)
W=M('W',cas);G=M('G',cal);A=M('A',ard);V=M('V',vit);B=M('B',blanc);D=M('D',noir);L=M('L',lum);H=M('H',herbe());F=M('F',uni('fer','#15171a',.4,.6));GL=M('GL',uni('globe','#ffd9a0',.5,0,14));AL=M('AL',uni('allee','#8a7c66',.95))
H.poly([(-900,-900,0),(900,-900,0),(900,62,0),(-900,62,0)])
# motte du château
N=60
for i in range(N):
    x0,x1=-420+i*14,-406+i*14; h=lambda x:8.5+1.2*math.sin(x*.03)
    H.poly([(x0,62,0),(x1,62,0),(x1,84,h(x1)-.8),(x0,84,h(x0)-.8)]); H.poly([(x0,84,h(x0)-.8),(x1,84,h(x1)-.8),(x1,420,9),(x0,420,9)])
hz=lambda x:7.6+1.2*math.sin(x*.03)
def crene(a,b,z,h,ep=2.2):
    a,b=Vector((*a,z)),Vector((*b,z)); d=b-a; l=d.length; rz=math.atan2(d.y,d.x); c=(a+b)/2; W.box(c,(l,ep,h),rz); u=d/l; n=Vector((u.y,-u.x,0)); W.box(c+n*(ep/2-.1)+Vector((0,0,h)),(l,.5,.7),rz)
    k=int(l/2.2)
    for i in range(k): W.box(a+u*((i+.5)*l/k)+n*(ep/2-.1)+Vector((0,0,h+.7)),(1.25,.5,1.0),rz)
    W.box(c+n*(ep/2+.12)+Vector((0,0,h-.35)),(l,.3,.3),rz)
    for i in range(int(l/9)): D.box(a+u*((i+.5)*9)+n*(ep/2+.02)+Vector((0,0,h*.55)),(.18,.06,1.3),rz)
def tourc(c,s,h,rond=False,toit=False):
    if rond:
        W.frus(c,s*.56,s*.5,h,28); W.frus((c[0],c[1],c[2]+h),s*.56,s*.56,.8,28)
        for i in range(12): t=i*math.pi/6; W.box((c[0]+math.cos(t)*s*.52,c[1]+math.sin(t)*s*.52,c[2]+h+.8),(.5,1.2,1.0),t)
        for t in(-1.2,-1.57,-1.95): D.box((c[0]+math.cos(t)*s*.545,c[1]+math.sin(t)*s*.545,c[2]+h*.5),(.10,.2,1.4),t)
        if toit: A.frus((c[0],c[1],c[2]+h+.6),s*.54,0,s*.95,28)
    else:
        W.box(c,(s,s,h)); W.box((c[0],c[1],c[2]+h),(s+.7,s+.7,.8))
        for f in range(4):
            for i in range(4): t=Matrix.Rotation(f*math.pi/2,3,'Z')@Vector(((i-1.5)*s*.27,-s/2,0)); W.box((c[0]+t.x,c[1]+t.y,c[2]+h+.8),(1.2,.6,1.0),f*math.pi/2)
        for z in(.35,.68): D.arc((c[0],c[1]-s/2-.03,c[2]+h*z),.7,1.9,0)
pts=[(-230,96),(-150,90),(-96,86),(-52,84),(-17,86)]
for a,b in zip(pts,pts[1:]): crene(a,b,hz((a[0]+b[0])/2)-1.5,10.5)
pt2=[(13,86),(48,84),(92,86),(150,92),(235,98)]
for a,b in zip(pt2,pt2[1:]): crene(a,b,hz((a[0]+b[0])/2)-1.5,10.5)
for x,y in pts[1:4]+pt2[1:4]: tourc((x,y-1.5,hz(x)-2),7.5,13.5)
# porte fortifiée : deux tours rondes, arche éclairée, herse
z=hz(0)-3
for s in(-1,1): tourc((-2+s*7.6,83,z),9.5,16,True)
W.box((-2,85,z),(9,6,14)); W.box((-2,82.2,z+14),(9.4,.6,.8))
for i in range(4): W.box((-5.4+i*2.3,82.2,z+14.8),(1.25,.5,1.0))
L.arc((-2,81.93,z+1.4),4.4,7.2,0); 
for i in range(7): F.box((-3.8+i*.6,81.85,z+1.4),(.09,.06,6.6))
for i in range(5): F.box((-2,81.84,z+2+i*1.2),(4.2,.06,.09))
for x in(-4.6,.6): L.arc((x,81.9,z+10.2),.55,1.6,0)
AL.poly([(-5.4,21,.02),(1.4,21,.02),(.5,62,.03),(-4.5,62,.03)]); AL.poly([(-4.5,62,.03),(.5,62,.03),(.8,80.5,z+1.35),(-4.8,80.5,z+1.35)])
# église Saint-Pierre et ville au loin
ex,ey=56,250; ea=math.radians(-24); e=Matrix.Translation((ex,ey,4))@Matrix.Rotation(ea,4,'Z'); nef(G,A,D,e@Vector((30,0,0)),52,12,20,8,ea,7); tour(G,G,D,e@Vector((-2,0,0)),10,40,[(1,.4),(2,.8),(2,.86)],ea,True,31)
G.box((-70,150,9),(44,12,9),.12); A.gable((-70,150,18),44,12,9,.12,.4,G)
for i in range(8): L.box((-88+i*5.2,143.6-0.05+ (i-3.5)*.62*0+.0,11.5),(1.2,.1,2.4),.12) if i%3 else None
for k in range(60): maison(G,A,V,B,(r.uniform(-300,300),r.uniform(170,330),r.uniform(4,8)),r.uniform(9,15),9,r.uniform(9,13),r.choice([0,.4,-.3]),4,3,k,G,None,None,L)
# derrière le lanceur : parc et immeubles en pierre de Caen aux fenêtres allumées
x=-190;i=300
while x<190:
    w=r.uniform(12,20); maison(G,A,V,B,(x+w/2,-88,0),w,11,r.choice([12.5,13.5,15]),math.pi,3.6,4,i,G,None,None,L); x+=w+(0 if r.random()<.8 else 6); i+=1
def lampe(x,y):
    F.tube((x,y,0),(x,y,3.6),.06,8,.045); F.frus((x,y,0),.16,.08,.5,8); GL.frus((x,y,3.6),.20,.26,.42,10); F.frus((x,y,4.02),.32,.03,.22,10); point((x,y,3.3),330)
LP=[(-7.5,24),(3.8,24),(-7,40),(3.2,40),(-6.4,56),(2.8,56),(-30,34),(28,34),(-16,-26),(16,-26),(-34,-40),(34,-40),(0,-46),(-18,4),(18,4)]
for p in LP: lampe(*p)
for z_ in(W,G,A,V,B,D,L,H,F,GL,AL): z_.obj()
ec=uni('ecorce','#4a3d30',.95); f1=feuille('f1','#3f6a1c','#6f9a2e'); f2=feuille('f2','#2f5a1e','#557f2a')
T=[arbre('a%d'%i,h,p,f,ec,i+40,18000) for i,(h,p,f) in enumerate([(13,5,f1),(15,5.6,f2),(11,4.4,f1),(14,4.8,f2)])]
for s in(-1,1):
    for k in range(7): pose(T[(k+s)%4],(s*(19+k*1.8),36-k*14,0),r.uniform(0,6),r.uniform(.8,1.0))
for k in range(20): pose(T[r.randrange(4)],(r.uniform(-110,110),r.uniform(-74,-46),0),r.uniform(0,6),r.uniform(.8,1.1))
for x in(-120,-75,-36,34,70,110): pose(T[r.randrange(4)],(x,100,8.5),r.uniform(0,6),r.uniform(.9,1.15))
# projecteurs au pied des murs
for x in list(range(-150,-15,9))+list(range(22,160,9)): spot((x,75.5,hz(x)-1.2),(x,87,hz(x)+7),13000,(1,.60,.25),95)
for s in(-1,1): spot((-2+s*8,73,4),(-2+s*7,83,z+10),13000,(1,.66,.32),70)
spot((-2,72,4),(-2,83,z+10),6000,(1,.68,.36),60)
for dx,dy in((-14,-14),(12,-16),(-16,6)): spot((ex+dx-2,ey+dy,22),(ex-2,ey,50),95000,(1,.72,.42),75,1)
spot((ex-30,ey-40,18),(ex-2,ey,62),160000,(1,.72,.42),40,1)
ciel(True,-120,40,3,.50)
for v in sys.argv[2].split(','): rendre('caen',v,int(sys.argv[3]),int(sys.argv[1]),1.0)
