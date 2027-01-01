import sys; from commun import *
div=float(sys.argv[1]); ech=int(sys.argv[2]); vue=sys.argv[3] if len(sys.argv)>3 else 'menu'; reset(); r=random.Random(4)
couchant(-62,13,9,horizon=(1.0,.56,.27),haut=(.16,.24,.44),k=1.15)
sol=M('sol',herbe()); sol.poly([(-400,-60,-.006),(400,-60,-.006),(400,600,-.006),(-400,600,-.006)]); sol.obj()
planche(); brins(17000,5.5,(.025,.055),cy=1.6); brins(5200,1.5,(.025,.055),cy=-.9,seed=9)
g=palet('p',fonte('gris','#8d8c90','#5f5e63')); n=palet('p',fonte('noir','#26252a','#141317',.40)); ma=palet('m',fonte('maitre','#a19fa3','#6f6d72',.42))
mettre(ma,(.015,.03,.0332))
if vue=='menu':
    for me,x,y,a in((g,-.055,.005,.4),(n,.088,.065,1.1),(g,.045,-.075,2.2),(n,-.14,.14,.2),(g,.17,-.13,.9),(n,-.20,-.12,2)): mettre(me,(x,y,.0342),(0,0,a))
if vue=='duel':
    for me,x,y,a in((g,-.050,.006,.4),(n,.083,.030,1.1),(g,-.12,.13,2.2),(n,.14,.17,.2)): mettre(me,(x,y,.0342),(0,0,a))
fer=M('fer',uni('fer','#d9dadb',.4,.5)); toi=M('toi',uni('toile','#f4f1e8',.8)); fil=M('fil',uni('fil','#101010',.7)); amp=M('amp',uni('ampoule','#ffc36a',.4,0,38)); pot=M('pot',uni('poteau','#6b4a2c',.8))
for x,y in((-5.3,17),(-9.3,19),(6.0,18),(10,20),(14,22)): barnum(x,y,toi,fer)
P=[(-4.2,6.5),(0.2,9.5),(4.6,7),(-7,12),(7.5,12.5),(-1.5,15),(3.5,17)]
for x,y in P: pot.tube((x,y,0),(x,y,3.5),.05,8)
for a,b in((0,1),(1,2),(3,1),(1,4),(3,5),(5,6),(6,4),(5,1)): guirlande((*P[a],3.45),(*P[b],3.45),fil,amp,.55,16)
drapeau(-2.7,12.5,4.5,1.15,fer); drapeau(1.5,13.5,4.7,1.2,fer)
# petite tribune couverte
b=M('beton',uni('beton','#b8b2a4',.9)); si=M('sieges',uni('sieges','#a92432',.6)); to=M('toit',uni('toit','#2b3440',.5))
for j in range(5): b.box((0,34+j*.9,0),(26,.9,.45*(j+1))); [si.box((-12.5+i*.62,34+j*.9,.45*(j+1)),(.48,.4,.4)) for i in range(41)]
to.box((0,35.5,5.6),(28,7,.25)); [fer.tube((-13+i*5.2,38.6,0),(-13+i*5.2,38.6,5.6),.09) for i in range(6)]
gens([(r.uniform(-9,9),r.uniform(17,30)) for _ in range(34)]); gens([(-12+r.uniform(0,24),34+r.randrange(4)*.9) for _ in range(20)],5)
for z in(fer,toi,fil,amp,pot,b,si,to): z.obj()
ec=uni('ecorce','#4a3c2e',.95); T=[arbre('a%d'%i,h,p,feuille('f%d'%i,'#3c5a18','#7f8f2c'),ec,i+3,9000) for i,(h,p) in enumerate([(12,5),(15,6)])]
for k in range(30): pose(T[k%2],(-62+k*4.3,50+r.uniform(-4,12),0),r.uniform(0,6),r.uniform(.7,1.05))
if vue=='menu':
    c=(0,-1.40,.57); camera(c,(0,.72,.57-2.12*math.tan(math.radians(14.5))),30,(0,-.03,.034),1.7); surface((1.2,-1.6,1.9),(0,0,0),1.6,30,(1,.9,.8))
    rendu('menu',900,1600,ech,div,.45)
if vue=='duel':
    c=(.015,-.33,.105); camera(c,(.015,.25,.105-.58*math.tan(math.radians(8.5))),33,(.015,.01,.034),5); surface((.6,-.5,.7),(0,0,0),.5,3,(1,.9,.8)); rendu('duel',900,1600,ech,div,.25)
if vue=='victoire':
    from coupe import coupe; coupe((0,0,.03),.42,'or'); c=(0,-1.25,.36); camera(c,(0,0,.13),43,(0,0,.24),1.8); surface((-.8,-1.1,1.2),(0,0,.2),.7,14,(1,.9,.8)); surface((1,-.6,.5),(0,0,.2),.5,5,(1,1,1))
    co=[uni('c%d'%i,q,.5) for i,q in enumerate(('#FFC91F','#F4F0E6','#e0a92e'))]; K=[M('k%d'%i,m) for i,m in enumerate(co)]; q_=random.Random(8)
    for _ in range(230):
        x,y,z=q_.uniform(-.7,.7),q_.uniform(-.35,1.6),q_.uniform(.02,1.1); R_=Matrix.Rotation(q_.uniform(0,6),3,Vector((q_.random(),q_.random(),q_.random()+.1)).normalized()); w,h=.006,.010; K[q_.randrange(3)].poly([Vector((x,y,z))+R_@Vector(p) for p in((-w,-h,0),(w,-h,0),(w,h,0),(-w,h,0))])
    for m in K: m.obj()
    rendu('victoire',900,1600,ech,div,.45)
