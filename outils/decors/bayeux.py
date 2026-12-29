import sys; from lib import *
reset(); r=random.Random(11)
cal=pierre('calcaire','#dccba2','#c9b68c','#a3936e'); gr=pierre('cathedrale','#d3c3a0','#bdac88','#97886a',.9,.42,'#6a6252',0,.4); ard=ardoise(); cu=uni('cuivre','#6f9a86',.7); vit=uni('vitre','#141c24',.08); blanc=uni('blanc','#ece9e0',.5); noir=uni('ombre','#14130f',.9)
W=M('W',cal);G=M('G',gr);A=M('A',ard);V=M('V',vit);B=M('B',blanc);D=M('D',noir);K=M('K',cu);C=M('C',pierre('chem','#b9a67e','#a08d68','#8a7a5a',.3,.12));P=M('P',uni('enduit','#e0d5bb',.9));VB=M('VB',uni('v1','#7b8f9c',.6));VR=M('VR',uni('v2','#8c3b30',.6));VV=M('VV',uni('v3','#43604a',.6));H=M('H',herbe());PV=M('PV',pierre('paves','#8d877b','#77726a','#4b4842',.24,.16))
H.poly([(-900,-900,0),(900,-900,0),(900,44,0),(-900,44,0)]); PV.poly([(-900,44,.02),(900,44,.02),(900,68,.02),(-900,68,.02)]); H.poly([(-1200,68,0),(1200,68,0),(1200,1500,3),(-1200,1500,3)])
W.box((0,44,0),(700,.5,.95)); 
# cathédrale Notre-Dame, vue du sud-ouest : façade à deux flèches, tour-lanterne coiffée d'un dôme de cuivre
o=(13,236,3); a=math.radians(36); e=Matrix.Translation(o)@Matrix.Rotation(a,4,'Z'); q=lambda x,y,z=0:e@Vector((x,y,z))
nef(G,A,D,q(-2,0),64,13,24,8,a,8); nef(G,A,D,q(50,0),34,13,24,8,a,5); nef(G,A,D,q(33,0),42,12,24,8,a+math.pi/2,4,False)
G.frus(q(67,0),6.5,6.5,24,12); A.frus(q(67,0,24),7,0,8,12)
for s in(-1,1): tour(G,G,D,q(-39,s*11),10.5,45,[(1,.35),(2,.72),(2,.80),(3,.80)],a,True,29)
G.box(q(-38,0),(8,12,28),a); A.gable(q(-38,0,28),8,12,7,a,.2,G); D.arc(q(-42.15,0,2),4.2,10,a-math.pi/2); D.arc(q(-42.15,0,14.5),6.0,11,a-math.pi/2)
for s in(-1,1): G.arc(q(-42.3,s*0,1.6),5.6,11.5,a-math.pi/2) if s<0 else None
D.arc(q(-42.45,0,1.8),4.0,9.8,a-math.pi/2)
tour(G,G,D,q(33,0),13,52,[(1,.1),(3,.5),(3,.85)],a,True,0)
c=q(33,0,52); G.frus(c,6.6,6.4,13,8,a+math.pi/8)
for i in range(8):
    t=a+i*math.pi/4; D.arc(Vector(c)+Vector((math.sin(t)*6.2,-math.cos(t)*6.2,2)),2.4,9.5,t)
    G.frus(Vector(c)+Vector((math.cos(t+.39)*6.9,math.sin(t+.39)*6.9,0)),.8,.7,14,6); G.frus(Vector(c)+Vector((math.cos(t+.39)*6.9,math.sin(t+.39)*6.9,14)),.9,0,4.5,6)
z=c.z+13
for i in range(8): u=i/8; w=(i+1)/8; K.frus((c.x,c.y,z+8*math.sin(u*1.45)),6.5*math.cos(u*1.45),6.5*math.cos(w*1.45),8*(math.sin(w*1.45)-math.sin(u*1.45)),16)
G.frus((c.x,c.y,z+7.6),1.3,1.2,4,8); K.frus((c.x,c.y,z+11.6),1.6,0,6,8)
# maisons de pierre blonde autour de la place
x=-170;i=0
while x<175:
    w=r.uniform(7.5,12); h=r.choice([5.4,5.7,6.0]); mur=r.choice([W,W,W,P]); y=74+r.uniform(-.5,.5)
    maison(mur,A,V,B,(x+w/2,y,0),w,8.5,h,0,r.uniform(3.6,4.8),3 if h>8 else 2,i,C,W if mur is P else None,r.choice([VB,VR,VV]))
    for l in((-.25,.25) if r.random()<.6 else()): lucarne(mur,A,V,(x+w/2+l*w,y-3.1,h+.5),0,1.1)
    x+=w+(0 if r.random()<.8 else r.uniform(3,7)); i+=1
for k in range(90): maison(r.choice([W,W,P]),A,V,B,(r.uniform(-280,280),r.uniform(100,170),r.uniform(0,1)),r.uniform(8,14),8.5,r.uniform(5,6),r.choice([0,math.pi/2,.4,-.3]),4.6,2,k,C)
x=-160;i=200
while x<160:
    w=r.uniform(8,13); h=r.choice([5.8,6.3]); maison(r.choice([W,W,P]),A,V,B,(x+w/2,-54,0),w,8.5,h,math.pi,4.4,2,i,C,None,r.choice([VB,VR,VV])); x+=w+(0 if r.random()<.6 else r.uniform(3,10)); i+=1
W.box((0,-44,0),(700,.5,.9))
# marché : étals rayés
et=[M('e%d'%i,uni('e%d'%i,c,.8)) for i,c in enumerate(('#b5322c','#24577b','#2f6b43','#e0a92e'))]
for k,x in enumerate((-33,-25,-17,12,20,28,37)):
    y=36; m=et[k%4]
    for i in range(8):
        X=x-2.2+i*.55; g=m if i%2 else B; g.poly([(X,y-1.7,2.15),(X+.55,y-1.7,2.15),(X+.55,y+1.2,2.95),(X,y+1.2,2.95)]); g.poly([(X,y-1.7,1.9),(X+.55,y-1.7,1.9),(X+.55,y-1.7,2.15),(X,y-1.7,2.15)])
    for sx in(-2.1,2.1):
        for sy in(-1.5,1.1): B.tube((x+sx,y+sy,0),(x+sx,y+sy,2.5),.04)
    C.box((x,y-.7,0),(4,1.2,.85))
    for j in range(16): et[r.randrange(4)].frus((x-1.8+(j%8)*.5,y-1.0+(j//8)*.5,.85),.17,.12,.18,7)
for z in(W,G,A,V,B,D,K,C,P,VB,VR,VV,H,PV,*et): z.obj()
ec=uni('ecorce','#5a4b3a',.95); f1=feuille('f1','#44701c','#7aa030'); f2=feuille('f2','#33601e','#5c862a')
T=[arbre('a%d'%i,h,p,f,ec,i+20,18000) for i,(h,p,f) in enumerate([(12,4.6,f1),(14,5.4,f2),(10.5,4.4,f1),(13,4.4,f2)])]
for s in(-1,1):
    for k in range(6): pose(T[(k+s)%4],(s*(17+k*2.2),30-k*13,0),r.uniform(0,6),r.uniform(.8,1.0))
for k in range(12): pose(T[r.randrange(4)],(-90+k*17+r.uniform(-3,3),-41+r.uniform(-1,2),0),r.uniform(0,6),r.uniform(.6,.85))
for x in(-62,-48,46,60,78,-80): pose(T[r.randrange(4)],(x,57,0),r.uniform(0,6),r.uniform(.6,.75))
for k in range(80): pose(T[r.randrange(4)],(r.uniform(-450,450),r.uniform(230,600),2),r.uniform(0,6),r.uniform(1,1.5))
ciel(False,122 if sys.argv[2]!='arriere' else 60,38,9,.55)
for v in sys.argv[2].split(','): rendre('bayeux',v,int(sys.argv[3]),int(sys.argv[1]),.55)
