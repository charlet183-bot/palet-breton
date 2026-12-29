import bpy, math, random
from mathutils import Vector, Matrix, noise
R=random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
class M:
    """Accumulateur de faces pour une matière, avec UV en mètres."""
    def __init__(s,name,mat): s.n=name; s.mat=mat; s.v=[]; s.f=[]; s.uv=[]
    def poly(s,pts,uv=None):
        b=len(s.v); pts=[Vector(p) for p in pts]; s.v+=pts; s.f.append(tuple(range(b,b+len(pts))))
        if uv is None:
            n=(pts[1]-pts[0]).cross(pts[2]-pts[0]); n=n.normalized() if n.length>1e-9 else Vector((0,0,1))
            if abs(n.z)>.93: uv=[(p.x,p.y) for p in pts]
            else:
                t=Vector((0,0,1)).cross(n).normalized(); w=n.cross(t); uv=[(p.dot(t),p.dot(w)) for p in pts]
        s.uv+=uv
    def box(s,c,d,rz=0,bottom=False):
        x,y,z=d[0]/2,d[1]/2,d[2]; m=Matrix.Translation(Vector(c))@Matrix.Rotation(rz,4,'Z')
        P=[m@Vector(q) for q in[(-x,-y,0),(x,-y,0),(x,y,0),(-x,y,0),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]]
        for q in[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)]+([(3,2,1,0)] if bottom else []): s.poly([P[i] for i in q])
    def frus(s,c,r0,r1,h,n=16,rz=0,sx=1,sy=1,cap=True):
        A=[(math.cos(rz+2*math.pi*i/n),math.sin(rz+2*math.pi*i/n)) for i in range(n)]
        lo=[(c[0]+a*r0*sx,c[1]+b*r0*sy,c[2]) for a,b in A]; hi=[(c[0]+a*r1*sx,c[1]+b*r1*sy,c[2]+h) for a,b in A]
        for i in range(n):
            j=(i+1)%n
            if r1<1e-6: s.poly([lo[i],lo[j],(c[0],c[1],c[2]+h)])
            else: s.poly([lo[i],lo[j],hi[j],hi[i]])
        if cap and r1>1e-6: s.poly(hi)
    def tube(s,a,b,r,n=6,r2=None):
        a,b=Vector(a),Vector(b); d=(b-a).normalized(); u=d.orthogonal().normalized(); w=d.cross(u); r2=r if r2 is None else r2
        P=lambda c,q:[c+(u*math.cos(t)+w*math.sin(t))*q for t in[2*math.pi*i/n for i in range(n)]]
        A,B=P(a,r),P(b,r2)
        for i in range(n): s.poly([A[i],A[(i+1)%n],B[(i+1)%n],B[i]])
    def gable(s,c,w,d,h,rz=0,over=.35,wall=None):
        """toit à deux pentes, faîtage le long de l'axe x local ; pignons dans la matière wall"""
        m=Matrix.Translation(Vector(c))@Matrix.Rotation(rz,4,'Z'); x,y=w/2+over*.6,d/2+over; k=h*over/(d/2)
        q=lambda *p:m@Vector(p)
        s.poly([q(-x,-y,-k),q(x,-y,-k),q(x,0,h),q(-x,0,h)]); s.poly([q(x,y,-k),q(-x,y,-k),q(-x,0,h),q(x,0,h)])
        if wall:
            for e in(-1,1): wall.poly([q(e*w/2,-e*d/2,0),q(e*w/2,e*d/2,0),q(e*w/2,0,h)])
    def arc(s,c,w,h,rz,n=7,pointe=True):
        """ouverture (ogive ou plein cintre) plaquée : face plane tournée vers -y local"""
        m=Matrix.Translation(Vector(c))@Matrix.Rotation(rz,4,'Z'); x=w/2; P=[(-x,0),(x,0),(x,h-w*(.85 if pointe else .5))]
        y0=h-w*(.85 if pointe else .5); T=h-y0
        for i in range(1,n): t=i/n; P.append((x*(1-t)**(.62 if pointe else .5) if pointe else x*math.cos(t*math.pi/2),y0+T*(math.sin(t*math.pi/2) if not pointe else t**.86)))
        P.append((0,h)); P+=[(-a,b) for a,b in P[-2:2:-1]]; P.append((-x,y0))
        s.poly([m@Vector((a,0,b)) for a,b in P])
    def obj(s,link=True):
        me=bpy.data.meshes.new(s.n); me.from_pydata(s.v,[],s.f); u=me.uv_layers.new(name='UV'); 
        for i,q in enumerate(s.uv): u.data[i].uv=q
        me.materials.append(s.mat); o=bpy.data.objects.new(s.n,me)
        if link: bpy.context.scene.collection.objects.link(o)
        return o
# ---------- matières ----------
def nodes(name):
    m=bpy.data.materials.new(name)
    try:m.use_nodes=True
    except Exception:pass
    t=m.node_tree; t.nodes.clear(); out=t.nodes.new('ShaderNodeOutputMaterial'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); t.links.new(b.outputs[0],out.inputs[0]); return m,t,b
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]; return[(x/12.92 if x<.04045 else((x+.055)/1.055)**2.4) for x in c]+[1]
def uni(name,c,rough=.7,metal=0,emit=0):
    m,t,b=nodes(name); b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=lin(c); b.inputs['Emission Strength'].default_value=emit
    return m
def tache(t,scale,detail=6,coord='Object',rough=.6):
    c=t.nodes.new('ShaderNodeTexCoord'); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail; n.inputs['Roughness'].default_value=rough; t.links.new(c.outputs[coord],n.inputs['Vector']); return n
def rampe(t,src,stops):
    r=t.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for q,(p,c) in zip(e,stops): q.position=p; q.color=lin(c) if isinstance(c,str) else c
    t.links.new(src,r.inputs[0]); return r
def mix(t,a,b,f,mode='MIX'):
    m=t.nodes.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type=mode
    for s,k in((a,6),(b,7)):
        if hasattr(s,'links') or hasattr(s,'is_linked'): t.links.new(s,m.inputs[k])
        else: m.inputs[k].default_value=lin(s)
    if hasattr(f,'is_linked'): t.links.new(f,m.inputs[0])
    else: m.inputs[0].default_value=f
    return m.outputs[2]
def pierre(name,c1,c2,joint,w=.55,h=.28,sale='#5a5548',mousse=0,bump=.5):
    m,t,b=nodes(name); uv=t.nodes.new('ShaderNodeTexCoord'); br=t.nodes.new('ShaderNodeTexBrick')
    d=tache(t,1.7,3,'UV'); add=t.nodes.new('ShaderNodeMix'); add.data_type='VECTOR'; add.inputs[0].default_value=.035; t.links.new(uv.outputs['UV'],add.inputs[4]); t.links.new(d.outputs['Color'],add.inputs[5]); t.links.new(add.outputs[1],br.inputs['Vector'])
    br.inputs['Color1'].default_value=lin(c1); br.inputs['Color2'].default_value=lin(c2); br.inputs['Mortar'].default_value=lin(joint); br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=.014; br.inputs['Mortar Smooth'].default_value=.4; br.inputs['Brick Width'].default_value=w; br.inputs['Row Height'].default_value=h
    n=tache(t,.25,8); s=rampe(t,n.outputs[0],[(.40,(0,0,0,1)),(.72,(1,1,1,1))]); c=mix(t,br.outputs[0],sale,t_scale(t,s.outputs[0],.55))
    g=tache(t,6,6); c=mix(t,c,rampe(t,g.outputs[0],[(.3,'#8a8a8a'),(.7,'#ffffff')]).outputs[0],.6,'MULTIPLY')
    if mousse:
        q=tache(t,.6,6); c=mix(t,c,'#4a5a24',t_scale(t,rampe(t,q.outputs[0],[(.52,(0,0,0,1)),(.66,(1,1,1,1))]).outputs[0],mousse))
    t.links.new(c,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.92
    bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.06; ad=t.nodes.new('ShaderNodeMath'); ad.operation='SUBTRACT'; t.links.new(g.outputs[0],ad.inputs[0]); t.links.new(br.outputs[1],ad.inputs[1]); t.links.new(ad.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal']); return m
def t_scale(t,s,k):
    m=t.nodes.new('ShaderNodeMath'); m.operation='MULTIPLY'; t.links.new(s,m.inputs[0]); m.inputs[1].default_value=k; return m.outputs[0]
def ardoise(name='ardoise',c1='#4a525c',c2='#363d47'): return pierre(name,c1,c2,'#20242a',.30,.18,'#5b6250',.25,.35)
def feuille(name,c1,c2):
    m,t,b=nodes(name); n=tache(t,.9,3); oi=t.nodes.new('ShaderNodeObjectInfo'); r=rampe(t,n.outputs[0],[(.3,c1),(.7,c2)]); hs=t.nodes.new('ShaderNodeHueSaturation'); mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value=.475; mr.inputs[4].default_value=.515; t.links.new(oi.outputs['Random'],mr.inputs[0]); t.links.new(mr.outputs[0],hs.inputs['Hue']); t.links.new(r.outputs[0],hs.inputs['Color']); t.links.new(hs.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.55
    tr=t.nodes.new('ShaderNodeBsdfTranslucent'); t.links.new(hs.outputs[0],tr.inputs[0]); mx=t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.42; t.links.new(b.outputs[0],mx.inputs[1]); t.links.new(tr.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],[x for x in t.nodes if x.type=='OUTPUT_MATERIAL'][0].inputs[0]); return m
def herbe():
    m,t,b=nodes('herbe'); a=tache(t,.12,5); f=tache(t,9,8,rough=.75); c=mix(t,rampe(t,a.outputs[0],[(.3,'#5f7d22'),(.7,'#7d9630')]).outputs[0],rampe(t,f.outputs[0],[(.3,'#6b7a55'),(.7,'#ffffff')]).outputs[0],.75,'MULTIPLY'); t.links.new(c,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.9
    bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.6; bp.inputs['Distance'].default_value=.05; t.links.new(f.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal']); return m
def eau():
    m,t,b=nodes('eau'); b.inputs['Base Color'].default_value=lin('#1d3a3a'); b.inputs['Roughness'].default_value=.06; b.inputs['IOR'].default_value=1.33
    n=tache(t,1.3,4); bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.12; bp.inputs['Distance'].default_value=.10; t.links.new(n.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal']); return m
# ---------- végétation ----------
def arbre(nom,h,rayon,matf,mattr,seed,n=15000,tronc=.28,forme=1.0):
    r=random.Random(seed); T=M(nom+'t',mattr); base=h*tronc; T.tube((0,0,-.2),(0,0,base*1.25),h*.022,9,h*.016)
    blobs=[]
    for i in range(46):
        a=r.uniform(0,6.28); k=r.random(); z=base+(h-base)*(.12+.80*k); e=math.sin(math.pi*min(1,max(.05,(.10+.86*k)**.8)))**.6; q=rayon*e*forme*r.uniform(.30,.80); p=Vector((math.cos(a)*q,math.sin(a)*q,z)); blobs.append((p,rayon*r.uniform(.28,.46)))
        T.tube((0,0,base*r.uniform(.8,1.5)),p,h*.008,5,h*.002)
    blobs.append((Vector((0,0,h*.88)),rayon*.35)); F=M(nom+'f',matf)
    for i in range(n):
        c,q=blobs[r.randrange(len(blobs))]; d=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized(); p=c+Vector((d.x,d.y,d.z*.72))*q*(r.random()**.28); u=(d+Vector((r.gauss(0,.8),r.gauss(0,.8),r.gauss(0,.8)))).normalized(); a=u.orthogonal().normalized(); a=(Matrix.Rotation(r.uniform(0,6.3),3,u)@a); b=u.cross(a); s=r.uniform(.10,.19)*(h/11)**.4
        F.poly([p-a*s,p+b*s*.6,p+a*s*1.15,p-b*s*.6],[(0,0)]*4)
    return [T.obj(False).data,F.obj(False).data]
def pose(meshes,p,rz=0,s=1,sz=None):
    for me in meshes:
        o=bpy.data.objects.new('i',me); o.location=p; o.rotation_euler=(0,0,rz); o.scale=(s,s,sz or s); bpy.context.scene.collection.objects.link(o)
# ---------- maisons ----------
def maison(W,Rf,V,B,c,w,d,h,rz,toit=3.6,et=2,seed=0,chem=None,enc=None,volet=None,lum=None):
    r=random.Random(seed); W.box(c,(w,d,h),rz); Rf.gable((c[0],c[1],c[2]+h),w,d,toit,rz,wall=W); m=Matrix.Translation(Vector(c))@Matrix.Rotation(rz,4,'Z'); n=max(2,int(w/2.6)); st=h/et
    for cote,ry in((-1,0),(1,math.pi)):
        for e in range(et):
            for i in range(n):
                x=(i+.5)/n*w-w/2; porte=e==0 and i==(seed%n); ww,hh=(1.05,2.25) if porte else(.95,1.5 if e else 1.45); z=e*st+(0 if porte else .85)
                p=m@Vector((x,cote*(d/2+.012),z)); a=rz+ry; k=lambda dx,dz,off:p+Matrix.Rotation(a,3,'Z')@Vector((dx,-off,dz))
                if enc: enc.box(k(0,-.10,.02),(ww+.34,.10,hh+.26),a)
                g=lum if lum and r.random()<.34 else V; g.box(k(0,0,.05),(ww,.08,hh),a)
                B.box(k(0,0,.07),(.055,.10,hh),a)
                for q in(0,.5,1): B.box(k(0,q*(hh-.05),.07),(ww,.10,.055),a)
                for q in(-1,1): B.box(k(q*(ww/2-.02),0,.07),(.06,.10,hh),a)
                if volet and not porte:
                    for q in(-1,1): volet.box(k(q*(ww/2+.28),0,.04),(.46,.07,hh),a)
    if chem:
        for q in(-1,1):
            p=m@Vector((q*(w/2-.55),0,h+toit*.62)); chem.box(p,(.62,1.1,toit*.75),rz)
def lucarne(W,Rf,V,c,rz,w=1.2):
    W.box(c,(w,1.4,1.3),rz); Rf.gable((c[0],c[1],c[2]+1.3),1.4,w,.7,rz+math.pi/2,.12,W); m=Matrix.Rotation(rz,3,'Z'); V.box(Vector(c)+m@Vector((0,-.72,.2)),(w*.6,.05,.95),rz)
# ---------- flèche gothique ----------
def tour(W,Rf,D,c,w,h,etages,rz=0,contre=True,flèche=0,n=8,pin=True,abat=True):
    """tour carrée : baies en ogive sur 4 faces, contreforts, clochetons et flèche"""
    m=Matrix.Translation(Vector(c))@Matrix.Rotation(rz,4,'Z'); W.box(c,(w,w,h),rz); z=0; q=h/len(etages)
    for (nb,part) in etages:
        W.box(m@Vector((0,0,z+q-.35)),(w+.55,w+.55,.35),rz)
        for f in range(4):
            a=rz+f*math.pi/2; fm=Matrix.Rotation(f*math.pi/2,4,'Z')
            for i in range(nb):
                x=(i+.5)/nb*(w*.74)-w*.37; ww=w*.74/nb*.62
                for k,(e,mt) in enumerate(((1.35,W),(1.0,D))): mt.arc(m@fm@Vector((x,-(w/2+.10+.05*k),z+q*(.5-part/2)-(.15 if k==0 else 0))),ww*e,q*part*(1.06 if k==0 else 1),a)
                if abat:
                    for j in range(int(q*part/.9)): W.box(m@fm@Vector((x,-(w/2+.2),z+q*(.5-part/2)+j*.9+.3)),(ww*.72,.12,.16),a)
                W.box(m@fm@Vector((x,-(w/2+.2),z+q*(.5-part/2))),(ww*.09,.14,q*part*.86),a)
        z+=q
    if contre:
        for sx in(-1,1):
            for sy in(-1,1):
                for k,(H,t) in enumerate(((h*.98,.11),(h*.72,.17),(h*.42,.23))):
                    W.box(m@Vector((sx*(w/2-.02),sy*(w/2-.02),0)),(w*t*1.6,w*t*1.6,H),rz)
    if flèche:
        W.box(m@Vector((0,0,h)),(w+.7,w+.7,.9),rz); a=rz+math.pi/n; W.frus(m@Vector((0,0,h+.9)),w*.50,.10,flèche,n,a)
        for i in range(n):
            t=a+2*math.pi*i/n; W.tube(Vector(c)+Vector((math.cos(t)*w*.5,math.sin(t)*w*.5,h+.9)),Vector(c)+Vector((0,0,h+.9+flèche)),.16,4,.06)
        for lv in(.10,.34,.56):
            for f in range(4):
                ag=rz+f*math.pi/2; rr=w*.5*(1-lv)*.93; p=Vector(c)+Matrix.Rotation(ag,3,'Z')@Vector((0,-rr,h+.9+flèche*lv)); s=(1-lv)*w*.17; W.box(p,(s,s*1.1,s*2),ag); W.frus(p+Vector((0,0,s*2)),s*.75,0,s*2.2,4,ag+math.pi/4); D.arc(p+Matrix.Rotation(ag,3,'Z')@Vector((0,-s*.58,s*.2)),s*.55,s*1.6,ag)
        W.frus(Vector(c)+Vector((0,0,h+flèche)),.34,0,2.4,6)
        if pin:
            for sx in(-1,1):
                for sy in(-1,1): p=m@Vector((sx*w*.44,sy*w*.44,h)); W.frus(p,w*.095,w*.085,flèche*.13,8); W.frus(p+Vector((0,0,flèche*.13)),w*.12,0,flèche*.20,8)
def nef(W,Rf,D,c,L,w,h,toit,rz,n=8,bas=True,arcs=True):
    """vaisseau : murs percés, bas-côtés, arcs-boutants. axe long = x local"""
    m=Matrix.Translation(Vector(c))@Matrix.Rotation(rz,4,'Z'); W.box(c,(L,w,h),rz); Rf.gable((c[0],c[1],c[2]+h),L,w,toit,rz,wall=W); b=w*.42; hb=h*.48
    for s,a in((-1,0),(1,math.pi)):
        if bas:
            W.box(m@Vector((0,s*(w/2+b/2),0)),(L,b,hb),rz); q=lambda *p:m@Vector(p); P=[q(-L/2,s*(w/2+b+.3),hb-.1),q(L/2,s*(w/2+b+.3),hb-.1),q(L/2,s*w/2,hb+b*.55),q(-L/2,s*w/2,hb+b*.55)]; Rf.poly(P if s<0 else P[::-1])
        for i in range(n):
            x=(i+.5)/n*L-L/2; ex=L/n
            D.arc(m@Vector((x,s*(w/2+.05),hb+b*.6)),ex*.46,h-hb-b*.6-.8,rz+a)
            if bas:
                W.arc(m@Vector((x,s*(w/2+b+.04),1.6)),ex*.62,hb-2.0,rz+a); D.arc(m@Vector((x,s*(w/2+b+.09),1.9)),ex*.44,hb-2.7,rz+a)
        for i in range(n+1):
            x=i/n*L-L/2; y=w/2+(b if bas else 0)
            W.box(m@Vector((x,s*(y+.55),0)),(.95,1.5,hb+(3.2 if bas else 0)),rz); W.frus(m@Vector((x,s*(y+.55),hb+(3.2 if bas else 0))),.62,0,2.6,4,rz+math.pi/4)
            if bas and arcs: W.tube(m@Vector((x,s*(y+.4),hb+2.6)),m@Vector((x,s*w/2,h-1.0)),.26,4)
            W.box(m@Vector((x,s*(w/2+.2),hb)),(.7,.7,h-hb),rz)
        W.box(m@Vector((0,s*(w/2+.12),h-.1)),(L,.6,.9),rz)
# ---------- ciel, lumière, rendu ----------
def ciel(nuit=False,az=80,el=33,graine=0,couv=.53):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w
    try:w.use_nodes=True
    except Exception:pass
    t=w.node_tree; t.nodes.clear(); out=t.nodes.new('ShaderNodeOutputWorld'); bg=t.nodes.new('ShaderNodeBackground'); t.links.new(bg.outputs[0],out.inputs[0]); co=t.nodes.new('ShaderNodeTexCoord'); sp=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(co.outputs['Generated'],sp.inputs[0])
    if nuit: base=rampe(t,sp.outputs[2],[(0,(.030,.026,.050,1)),(.05,(.040,.032,.062,1)),(.16,(.016,.020,.052,1)),(.5,(.004,.007,.026,1))]).outputs[0]
    else: base=rampe(t,sp.outputs[2],[(0,(.62,.78,.95,1)),(.06,(.46,.68,.95,1)),(.22,(.17,.40,.86,1)),(.65,(.050,.17,.60,1))]).outputs[0]
    # nuages : bruit projeté sur un plafond
    ad=t.nodes.new('ShaderNodeMath'); ad.operation='ADD'; ad.inputs[1].default_value=.16; t.links.new(sp.outputs[2],ad.inputs[0]); dv=t.nodes.new('ShaderNodeVectorMath'); dv.operation='DIVIDE'; cb=t.nodes.new('ShaderNodeCombineXYZ'); 
    for i in range(3): t.links.new(ad.outputs[0],cb.inputs[i])
    t.links.new(co.outputs['Generated'],dv.inputs[0]); t.links.new(cb.outputs[0],dv.inputs[1]); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(graine*3.1,graine*1.7,graine); mp.inputs['Scale'].default_value=(1,1,.25); t.links.new(dv.outputs[0],mp.inputs[0])
    n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.1; n.inputs['Detail'].default_value=11; n.inputs['Roughness'].default_value=.55; t.links.new(mp.outputs[0],n.inputs['Vector']); f=rampe(t,n.outputs[0],[(couv,(0,0,0,1)),(couv+.10,(1,1,1,1))]).outputs[0]; omb=rampe(t,n.outputs[0],[(couv+.03,(1,1,1,1) if not nuit else (.040,.036,.062,1)),(couv+.24,(.62,.68,.78,1) if not nuit else (.028,.027,.048,1))]).outputs[0]
    fi=t.nodes.new('ShaderNodeMapRange'); fi.inputs[1].default_value=-.0; fi.inputs[2].default_value=.05; t.links.new(sp.outputs[2],fi.inputs[0]); mu=t.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; t.links.new(f,mu.inputs[0]); t.links.new(fi.outputs[0],mu.inputs[1])
    c=mix(t,base,omb,t_scale(t,mu.outputs[0],.94))
    if nuit:
        v=t.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=130; t.links.new(co.outputs['Generated'],v.inputs['Vector']); st=rampe(t,v.outputs[0],[(.0,(1,1,1,1)),(.035,(0,0,0,1))]).outputs[0]; inv=t.nodes.new('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; t.links.new(mu.outputs[0],inv.inputs[1]); c=mix(t,c,st,t_scale(t,inv.outputs[0],.55),'ADD')
    t.links.new(c,bg.inputs[0]); bg.inputs[1].default_value=1.0 if not nuit else .9
    L=bpy.data.lights.new('soleil','SUN'); L.energy=6.0 if not nuit else .35; L.angle=.012; L.color=(1,.88,.70) if not nuit else (.55,.65,1); o=bpy.data.objects.new('soleil',L); bpy.context.scene.collection.objects.link(o); a,e=math.radians(az),math.radians(el); d=Vector((math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e))); o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def spot(p,cible,energie,c=(1,.62,.28),angle=70,taille=.3):
    L=bpy.data.lights.new('s','SPOT'); L.energy=energie; L.color=c; L.spot_size=math.radians(angle); L.spot_blend=.7; L.shadow_soft_size=taille; o=bpy.data.objects.new('s',L); o.location=p; o.rotation_euler=(Vector(cible)-Vector(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def point(p,energie,c=(1,.68,.36),r=.12):
    L=bpy.data.lights.new('p','POINT'); L.energy=energie; L.color=c; L.shadow_soft_size=r; o=bpy.data.objects.new('p',L); o.location=p; bpy.context.scene.collection.objects.link(o)
VUES={'avant':(0,(-32,32),(-12,36),2048,1536),'arriere':(180,(-46,46),(-12,42),2048,1202),'tour':(0,(-180,180),(-28,90),2880,944)}
def rendre(nom,vue,ech=64,div=1,expo=0):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=ech; s.cycles.use_denoising=True; s.cycles.max_bounces=6; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.sample_clamp_indirect=4
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o; dirv,lo,la,w,h=VUES[vue]; o.location=(0,0,1.55); o.rotation_euler=(math.pi/2,0,math.radians(-dirv)); c.type='PANO'; c.clip_end=5000
    k=c if hasattr(c,'panorama_type') else c.cycles; k.panorama_type='EQUIRECTANGULAR'; k.latitude_min=math.radians(la[0]); k.latitude_max=math.radians(la[1]); k.longitude_min=math.radians(lo[0]); k.longitude_max=math.radians(lo[1])
    s.render.resolution_x=w//div; s.render.resolution_y=h//div; s.render.resolution_percentage=100; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Punchy' if 'AgX - Punchy' in [x.name for x in s.view_settings.bl_rna.properties['look'].enum_items] else 'None'; s.view_settings.exposure=expo; s.render.image_settings.file_format='PNG'; s.render.filepath=f'./{nom}-{vue}.png'; bpy.ops.render.render(write_still=True)
