from lib import *
import os
from PIL import Image, ImageDraw
TEX='/home/claude/palet-breton/tex/'
def im(p,srgb=True):
    i=bpy.data.images.load(p); i.colorspace_settings.name='sRGB' if srgb else 'Non-Color'; return i
def link(o): bpy.context.scene.collection.objects.link(o); return o
def tour_(nom,prof,n=128,mat=None):
    """solide de révolution à partir d'un profil (rayon, hauteur)"""
    v=[];f=[];uv=[]
    for r_,z in prof:
        for i in range(n): a=2*math.pi*i/n; v.append((r_*math.cos(a),r_*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(n): k=(i+1)%n; f.append((j*n+i,(j+1)*n+i,(j+1)*n+k,j*n+k))
    me=bpy.data.meshes.new(nom); me.from_pydata(v,[],f); me.polygons.foreach_set('use_smooth',[True]*len(f)); me.validate(); me.materials.append(mat); 
    bpy.context.view_layer.update(); return me
def fonte(nom,c='#77767a',c2='#4b4a4e',rough=.46):
    m,t,b=nodes(nom); n=tache(t,900,4); g=tache(t,55,7); cc=mix(t,rampe(t,g.outputs[0],[(.3,c2),(.68,c)]).outputs[0],rampe(t,n.outputs[0],[(.35,'#8f8f8f'),(.65,'#ffffff')]).outputs[0],.7,'MULTIPLY'); t.links.new(cc,b.inputs['Base Color']); b.inputs['Metallic'].default_value=.82
    rr=t.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value=rough-.10; rr.inputs[4].default_value=rough+.16; t.links.new(g.outputs[0],rr.inputs[0]); t.links.new(rr.outputs[0],b.inputs['Roughness'])
    bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.34; bp.inputs['Distance'].default_value=.0006; t.links.new(n.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal']); return m
def palet(kind,mat):
    r,h=(.028,.004) if kind=='p' else (.0225,.003)
    dessus=[(r*q,h-.00035*q*q) for q in(0,.3,.6,.8,.9,.955)]
    ch=[(r-.0009,h-.0005),(r-.0005,h-.0007),(r-.0002,h-.0011),(r,h-.0017),(r,-h+.0015),(r-.0002,-h+.0009),(r-.0007,-h+.0004),(r*.95,-h),(0,-h)]
    return tour_(kind,dessus+ch,128,mat)
def mettre(me,p,rot=(0,0,0),s=1):
    o=link(bpy.data.objects.new('o',me)); o.location=p; o.rotation_euler=rot; o.scale=(s,)*3; return o
def planche():
    m,t,b=nodes('peuplier'); i=t.nodes.new('ShaderNodeTexImage'); i.image=im(TEX+'planche_c.jpg'); hs=t.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=1.12; hs.inputs['Value'].default_value=.86; t.links.new(i.outputs[0],hs.inputs['Color']); t.links.new(hs.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.56
    n=t.nodes.new('ShaderNodeTexImage'); n.image=im(TEX+'planche_n.jpg',False); nm=t.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=1.1; t.links.new(n.outputs[0],nm.inputs['Color']); t.links.new(nm.outputs[0],b.inputs['Normal'])
    m2,t2,b2=nodes('chant'); i2=t2.nodes.new('ShaderNodeTexImage'); i2.image=im(TEX+'chant.jpg'); t2.links.new(i2.outputs[0],b2.inputs['Base Color']); b2.inputs['Roughness'].default_value=.7
    D=M('dessus',m); C=M('bord',m2); a=.35; e=.0025; z=.03
    D.poly([(-a+e,-a+e,z),(a-e,-a+e,z),(a-e,a-e,z),(-a+e,a-e,z)],[(0,0),(1,0),(1,1),(0,1)])
    for k in range(4):
        R_=Matrix.Rotation(k*math.pi/2,3,'Z'); q=lambda x,y,h:R_@Vector((x,y,h)); C.poly([q(-a,-a,0),q(a,-a,0),q(a,-a,z-e),q(-a,-a,z-e)],[(0,0),(2.5,0),(2.5,1),(0,1)]); D.poly([q(-a,-a,z-e),q(a,-a,z-e),q(a-e,-a+e,z),q(-a+e,-a+e,z)],[(0,.01),(1,.01),(1,.02),(0,.02)])
    D.obj();C.obj()
def brins(n,rayon,haut=(.035,.075),trou=.36,seed=3,c1='#3f5a12',c2='#87992f',cy=0):
    """vraie herbe : touffes de brins courbes, posées une à une"""
    r=random.Random(seed); m,t,b=nodes('brin'); oi=t.nodes.new('ShaderNodeObjectInfo'); cc=rampe(t,oi.outputs['Random'],[(0,c1),(.8,c2),(1,'#a89a4a')]).outputs[0]; t.links.new(cc,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.5
    tr=t.nodes.new('ShaderNodeBsdfTranslucent'); t.links.new(cc,tr.inputs[0]); mx=t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.45; t.links.new(b.outputs[0],mx.inputs[1]); t.links.new(tr.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],[x for x in t.nodes if x.type=='OUTPUT_MATERIAL'][0].inputs[0])
    T=[]
    for k in range(10):
        H=M('t%d'%k,m)
        for _ in range(46):
            x,y=r.gauss(0,.028),r.gauss(0,.028); a=r.uniform(0,6.3); h=r.uniform(*haut); p=r.uniform(.1,.9)*h; w=r.uniform(.0010,.0022); d=Vector((math.cos(a),math.sin(a),0)); s=Vector((-d.y,d.x,0)); q=[Vector((x,y,0))+d*p*u*u+Vector((0,0,h*(u-.12*u*u))) for u in(0,.35,.7,1)]
            for j,(w0,w1) in enumerate(((1,.9),(.9,.55))): H.poly([q[j]-s*w*w0,q[j]+s*w*w0,q[j+1]+s*w*w1,q[j+1]-s*w*w1])
            H.poly([q[2]-s*w*.55,q[2]+s*w*.55,q[3]])
        T.append(H.obj(False).data)
    for _ in range(n):
        d=rayon*r.random()**.72; a=r.uniform(0,6.3); x,y=d*math.cos(a),cy+d*math.sin(a)
        if abs(x)<trou and abs(y)<trou: continue
        mettre(T[r.randrange(10)],(x,y,-.004),(0,0,r.uniform(0,6.3)),r.uniform(.8,1.35))
def couchant(az=-35,el=11,force=5,horizon=(1.0,.62,.34),haut=(.10,.17,.34),k=1):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; t=w.node_tree; t.nodes.clear(); out=t.nodes.new('ShaderNodeOutputWorld'); bg=t.nodes.new('ShaderNodeBackground'); t.links.new(bg.outputs[0],out.inputs[0]); co=t.nodes.new('ShaderNodeTexCoord'); sp=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(co.outputs['Generated'],sp.inputs[0])
    mid=tuple((a+b)/2 for a,b in zip(horizon,haut)); base=rampe(t,sp.outputs[2],[(0,(*horizon,1)),(.10,(horizon[0]*.95,horizon[1]*1.02,horizon[2]*1.25,1)),(.28,(*mid,1)),(.75,(*haut,1))]).outputs[0]
    a,e=math.radians(az),math.radians(el); d=Vector((math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e)))
    dt=t.nodes.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; dt.inputs[1].default_value=d; t.links.new(co.outputs['Generated'],dt.inputs[0]); hal=rampe(t,dt.outputs['Value'],[(.72,(0,0,0,1)),(.93,(.25,.15,.06,1)),(1,(1,.72,.36,1))]).outputs[0]
    mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.1,1.1,7); mp.inputs['Location'].default_value=(3.2,.4,0); t.links.new(co.outputs['Generated'],mp.inputs[0]); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.0; n.inputs['Detail'].default_value=9; t.links.new(mp.outputs[0],n.inputs['Vector']); nu=rampe(t,n.outputs[0],[(.50,(0,0,0,1)),(.72,(1,1,1,1))]).outputs[0]
    c=mix(t,base,(1.0,.70,.50,1) if False else '#ffcfa6',t_scale(t,nu,.45)); c=mix(t,c,hal,1,'ADD'); t.links.new(c,bg.inputs[0]); bg.inputs[1].default_value=k
    L=bpy.data.lights.new('soleil','SUN'); L.energy=force; L.angle=.02; L.color=(1,.72,.44); o=link(bpy.data.objects.new('soleil',L)); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); return d
def surface(p,cible,t,e,c=(1,1,1)):
    L=bpy.data.lights.new('a','AREA'); L.energy=e; L.size=t; L.color=c; o=link(bpy.data.objects.new('a',L)); o.location=p; o.rotation_euler=(Vector(cible)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
def camera(p,cible,mm,point=None,f=2.8,ortho=None,roll=0):
    c=bpy.data.cameras.new('c'); o=link(bpy.data.objects.new('c',c)); bpy.context.scene.camera=o; o.location=p; o.rotation_euler=(Vector(cible)-Vector(p)).to_track_quat('-Z','Y').to_euler(); c.lens=mm; c.sensor_fit='VERTICAL'; c.sensor_height=36; c.clip_start=.01; c.clip_end=4000
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    if point is not None: c.dof.use_dof=True; c.dof.focus_distance=(Vector(point)-Vector(p)).length; c.dof.aperture_fstop=f
def rendu(nom,w,h,ech=96,div=1,expo=0,alpha=False,look='AgX - Medium High Contrast'):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=ech; s.cycles.use_denoising=True; s.cycles.max_bounces=6; s.cycles.transparent_max_bounces=12; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.sample_clamp_indirect=6
    s.render.resolution_x=int(w/div); s.render.resolution_y=int(h/div); s.render.resolution_percentage=100; s.render.film_transparent=alpha; s.view_settings.view_transform='AgX'; s.view_settings.look=look; s.view_settings.exposure=expo; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if alpha else 'RGB'; s.render.filepath=os.path.abspath(nom+'.png'); bpy.ops.render.render(write_still=True)
# ---------- décor de fête de village ----------
def drapeau_img():
    W,H=672,432; i=Image.new('RGB',(W,H),'#f1eee6'); d=ImageDraw.Draw(i)
    for k in range(0,9,2): d.rectangle((0,k*48,W,k*48+48),fill='#151517')
    d.rectangle((0,0,272,192),fill='#f1eee6')
    for y,n in((36,4),(96,3),(156,4)):
        for k in range(n):
            x=136+(k-(n-1)/2)*64; d.polygon([(x,y-14),(x+9,y+20),(x,y+14),(x-9,y+20)],fill='#151517')
            for a,b in((0,-16),(-10,-7),(10,-7)): d.ellipse((x+a-4,y+b-4,x+a+4,y+b+4),fill='#151517')
    p=os.path.abspath('drapeau.png'); i.save(p); return p
def drapeau(x,y,h=6.5,s=1.9,fer=None,im_=[None]):
    if im_[0] is None:
        m,t,b=nodes('drap'); i=t.nodes.new('ShaderNodeTexImage'); i.image=im(drapeau_img()); t.links.new(i.outputs[0],b.inputs['Base Color']); tr=t.nodes.new('ShaderNodeBsdfTranslucent'); t.links.new(i.outputs[0],tr.inputs[0]); mx=t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.45; t.links.new(b.outputs[0],mx.inputs[1]); t.links.new(tr.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],[q for q in t.nodes if q.type=='OUTPUT_MATERIAL'][0].inputs[0]); im_[0]=m
    D=M('dr',im_[0]); n=24; f=lambda u,v:(x+u*s*1.5,y+.16*s*u*math.sin(u*8+x),h-s+v*s-.16*s*u*u+.04*s*math.sin(u*9+v*2))
    for i in range(n):
        for j in range(6):
            a,b,c,d=i/n,(i+1)/n,j/6,(j+1)/6; D.poly([f(a,c),f(b,c),f(b,d),f(a,d)],[(a,c),(b,c),(b,d),(a,d)])
    o=D.obj(); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); fer.tube((x,y,0),(x,y,h+.1),.035,8)
def guirlande(A,B_,fil,amp,fl=.8,n=16):
    A,B_=Vector(A),Vector(B_); q=lambda u:A.lerp(B_,u)-Vector((0,0,fl*4*u*(1-u)))
    for i in range(n): fil.tube(q(i/n),q((i+1)/n),.008,4)
    for i in range(1,n): p=q(i/n)-Vector((0,0,.07)); amp.frus(p,.035,.045,.05,8); amp.frus(p+Vector((0,0,-.03)),.01,.035,.03,8)
def barnum(x,y,toile_,fer,s=3):
    for a in(-1,1):
        for b in(-1,1): fer.tube((x+a*s/2,y+b*s/2,0),(x+a*s/2,y+b*s/2,2.3),.03,6)
    toile_.frus((x,y,2.25),s*.72,s*.72,.3,4,math.pi/4,cap=False); toile_.frus((x,y,2.55),s*.72,.06,1.25,4,math.pi/4)
def gens(l,seed=1):
    """silhouettes d'arrière-plan, toujours floues"""
    r=random.Random(seed); mats=[uni('g%d'%i,c,.8) for i,c in enumerate(('#a92432','#f1eee6','#17181c','#1d3f78','#d9a21b','#2e6b45'))]; peau=uni('peau','#c9956f',.6); jean=uni('jean','#22304a',.9); ch=uni('chev','#3a2a1e',.8)
    P,J,C=M('pe',peau),M('je',jean),M('ch',ch); S=[M('s%d'%i,m) for i,m in enumerate(mats)]
    for x,y in l:
        k=S[r.randrange(6)]; h=r.uniform(.94,1.06); a=r.uniform(0,6.3); c,s=math.cos(a),math.sin(a)
        for q in(-1,1): J.tube((x+q*.10*c,y+q*.10*s,0),(x+q*.09*c,y+q*.09*s,.88*h),.07,8,.09); k.tube((x+q*.22*c,y+q*.22*s,1.42*h),(x+q*.30*c,y+q*.30*s,1.12*h),.055,8); P.tube((x+q*.30*c,y+q*.30*s,1.12*h),(x+q*.24*c-.12*s,y+q*.24*s+.12*c,.92*h),.04,7)
        k.frus((x,y,.84*h),.17,.23,.56*h,14,a,1,.68); k.frus((x,y,1.40*h),.23,.07,.10,14,a,1,.68); P.tube((x,y,1.48*h),(x,y,1.56*h),.05,8)
        for j in range(6): t0,t1=(-1+j/3)*math.pi/2,(-1+(j+1)/3)*math.pi/2; (C if j>3 else P).frus((x,y,1.66*h+.125*math.sin(t0)),.098*math.cos(t0),.098*math.cos(t1) if j<5 else 0,.125*(math.sin(t1)-math.sin(t0)),14)
    for z in(P,J,C,*S):
        if z.v: o=z.obj(); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
