import sys; from commun import *
quoi=sys.argv[1]; div=float(sys.argv[2]); ech=int(sys.argv[3]); reset()
def studio(k=.5):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; t=w.node_tree; bg=[n for n in t.nodes if n.type=='BACKGROUND'][0]
    co=t.nodes.new('ShaderNodeTexCoord'); sp=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(co.outputs['Generated'],sp.inputs[0]); m=t.nodes.new('ShaderNodeMapRange'); m.inputs[1].default_value=-1; t.links.new(sp.outputs[2],m.inputs[0]); r_=rampe(t,m.outputs[0],[(0,'#3a2f26'),(.45,'#8b7f72'),(.55,'#cfc8bd'),(1,'#ffffff')]); t.links.new(r_.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=k
def metal(nom,c,r_=.24,c2=None,m_=1):
    m,t,b=nodes(nom); n=tache(t,14,6); t.links.new(rampe(t,n.outputs[0],[(.1,c2 or c),(.9,c)]).outputs[0],b.inputs['Base Color']); b.inputs['Metallic'].default_value=m_; mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value=r_-.05; mr.inputs[4].default_value=r_+.08; t.links.new(n.outputs[0],mr.inputs[0]); t.links.new(mr.outputs[0],b.inputs['Roughness']); return m
def bois(nom,val,sat,hue=.5):
    m,t,b=nodes(nom); co=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.42,.42,.42); mp.inputs['Location'].default_value=(.27,.3,0); t.links.new(co.outputs['Object'],mp.inputs[0]); i=t.nodes.new('ShaderNodeTexImage'); i.image=im(TEX+'planche_c.jpg'); t.links.new(mp.outputs[0],i.inputs[0]); hs=t.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Hue'].default_value=hue; hs.inputs['Saturation'].default_value=sat; hs.inputs['Value'].default_value=val; t.links.new(i.outputs[0],hs.inputs['Color']); t.links.new(hs.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.45; return m
def feuille_(nom,mat,L=.17,l=.062):
    v=[];f=[];n=8
    for i in range(n+1):
        u=i/n; w=l*.5*math.sin(math.pi*u**.8)**.9
        for s in(-1,0,1): v.append((s*w,u*L,.030*math.sin(math.pi*u)*(1 if s==0 else .25)+.002))
    for i in range(n):
        for k in(0,1): a=i*3+k; f.append((a,a+1,a+4,a+3))
    me=bpy.data.meshes.new(nom); me.from_pydata(v,[],f); me.materials.append(mat); return me
def relief(pts,z0,z1,mat,biseau=.012):
    """forme plane extrudée, arêtes adoucies"""
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'
    for P in pts:
        sp=cu.splines.new('POLY'); sp.points.add(len(P)-1); sp.use_cyclic_u=True
        for q,(x,y) in zip(sp.points,P): q.co=(x,y,0,1)
    cu.extrude=(z1-z0)/2; cu.bevel_depth=biseau; cu.bevel_resolution=3; cu.offset=-biseau; cu.materials.append(mat); o=link(bpy.data.objects.new('r',cu)); o.location=(0,0,(z0+z1)/2); return o
def hermine(s=1,cx=0,cy=0):
    """hermine bretonne : trois points et une queue évasée"""
    c=lambda x,y,r_,n=28:[(cx+s*(x+r_*math.cos(2*math.pi*i/n)),cy+s*(y+r_*math.sin(2*math.pi*i/n))) for i in range(n)]
    def b(p0,p1,p2,n=12): return[((1-u)**2*p0[0]+2*u*(1-u)*p1[0]+u*u*p2[0],(1-u)**2*p0[1]+2*u*(1-u)*p1[1]+u*u*p2[1]) for u in[i/n for i in range(n)]]
    D=b((0,.34),(.03,-.05),(.30,-.44))+b((.30,-.44),(.17,-.36),(.10,-.36))+b((.10,-.36),(.05,-.40),(0,-.56)); D=D+[(-x,y) for x,y in D[::-1]][:-1]
    return[[(cx+s*x,cy+s*y) for x,y in D],c(0,.50,.085),c(-.17,.36,.085),c(.17,.36,.085)]
if quoi=='medailles':
    studio(.55)
    J=[('sapin',bois('m0',1.02,.95),bois('m0b',.42,1.25)),('peuplier',bois('m1',.80,1.45,.485),bois('m1b',.30,1.6,.48)),('fonte',metal('m2','#4b4b50',.36,'#35353a'),metal('m2b','#8d8d93',.30)),('bronze',metal('m3','#b0703c',.26,'#8f5529'),metal('m3b','#d99a62',.22)),('argent',metal('m4','#bfc3c9',.24,'#a2a6ad'),metal('m4b','#eef1f4',.18)),('or',metal('m5','#e2a62c',.22,'#c98a1a'),metal('m5b','#ffd268',.18)),('maitre',metal('m6','#8f0f1c',.16,'#75091a',.35),metal('m6b','#ffcf5e',.18))]
    for i,(nom,fond,rel) in enumerate(J):
        x,y=((i-1.5)*2.45,1.25) if i<4 else((i-5)*2.45,-1.25)
        av=set(bpy.data.objects); bord=rel
        link(bpy.data.objects.new('f',tour_('f',[(0,.06),(.80,.06),(.83,.05),(.83,-.1),(0,-.1)],128,fond)))
        link(bpy.data.objects.new('b',tour_('b',[(.82,.04),(.84,.10),(.87,.125),(.93,.13),(.975,.115),(1,.07),(1,-.06),(.97,-.1),(.82,-.1)],160,bord)))
        fe=feuille_('fe',rel,.155,.062)
        for s in(-1,1):
            for k in range(13):
                a=math.radians(-78+k*11.4); rr=.675
                for d,q in((.24,1),(-.50,.92)):
                    o=link(bpy.data.objects.new('l',fe)); xx,yy=rr*math.cos(a),rr*math.sin(a); rz=a+(d); o.location=(s*xx,yy,.058); o.rotation_euler=(0,0,s*(rz)); o.scale=(q,q,1.15)
        for P in(hermine(.80,0,.02),): relief(P,.05,.115,rel,.014)
        if nom=='maitre':
            for k in range(20): a=2*math.pi*k/20; o=link(bpy.data.objects.new('p',tour_('p',[(0,.030),(.011,.027),(.021,.016),(.025,0)],20,metal('perle','#fff3cf',.12) if k==0 else bpy.data.materials['perle']))); o.location=(.925*math.cos(a),.925*math.sin(a),.128)
        for o in set(bpy.data.objects)-av: o.location.x+=x; o.location.y+=y
    surface((-5,6,7),(0,0,0),3,900,(1,.95,.86)); surface((7,3,5),(0,0,0),2,420,(.9,.95,1)); surface((0,-7,5),(0,0,0),4,260,(1,.85,.65)); surface((0,1,11),(0,0,0),1.2,160)
    camera((0,0,20),(0,0,0),50,ortho=5.1); bpy.context.scene.camera.rotation_euler=(0,0,0); bpy.context.scene.render.film_transparent=True
    rendu('medailles',2048,1024,ech,div,.1,True)

if quoi=='coupes':
    from coupe import coupe
    studio(1.25)
    for x,h,m in((-1.55,1.55,'bronze'),(-.20,1.95,'argent'),(1.45,2.4,'or')): coupe((x,0,0),h,m)
    surface((-5,-6,6),(0,0,1),3,900,(1,.95,.86)); surface((6,-5,3),(0,0,1),2,420,(.92,.96,1)); surface((0,4,5),(0,0,1),3,300)
    camera((0,-14,1.9),(0,0,1.18),50,ortho=4.9); rendu('coupes',2048,1180,ech,div,.15,True)
