from commun import *
C={'bronze':('#c27c45','#8f5529'),'argent':('#dfe3e8','#aab0b8'),'or':('#f0b432','#cc8d1c')}
def coupe(p,H,nom):
    """coupe classique à deux anses : socle de peuplier, pied tourné, vasque ; H hauteur totale"""
    c,c2=C[nom]; m,t,b=nodes('coupe_'+nom); b.inputs['Base Color'].default_value=lin(c); b.inputs['Metallic'].default_value=1; b.inputs['Roughness'].default_value=.13
    mb,tb,bb=nodes('socle_'+nom); i=tb.nodes.new('ShaderNodeTexImage'); i.image=im(TEX+'planche_c.jpg'); co=tb.nodes.new('ShaderNodeTexCoord'); mp=tb.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(math.pi/2,0,0); mp.inputs['Scale'].default_value=(.9/H,.9/H,.9/H); tb.links.new(co.outputs['Object'],mp.inputs[0]); tb.links.new(mp.outputs[0],i.inputs[0]); hs=tb.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=1.3; hs.inputs['Value'].default_value=.62; tb.links.new(i.outputs[0],hs.inputs['Color']); tb.links.new(hs.outputs[0],bb.inputs['Base Color']); bb.inputs['Roughness'].default_value=.35
    k=lambda l:[(r*H,z*H) for r,z in l]; av=[]
    av.append(link(bpy.data.objects.new('s',tour_('s',k([(0,.14),(.148,.14),(.158,.133),(.160,.12),(.160,.045),(.166,.035),(.178,.03),(.180,.02),(.180,0),(0,0)]),96,mb))))
    def cour(P,n=10):
        o=[]
        for a in range(len(P)-1):
            p0,p1,p2,p3=P[max(a-1,0)],P[a],P[a+1],P[min(a+2,len(P)-1)]
            for q in range(n):
                u=q/n; o.append(tuple(.5*(2*p1[d]+(p2[d]-p0[d])*u+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*u*u+(3*p1[d]-p0[d]-3*p2[d]+p3[d])*u**3) for d in(0,1)))
        return o+[P[-1]]
    pied=cour([(.118,.14),(.120,.150),(.108,.162),(.062,.180),(.034,.215),(.026,.260),(.030,.290)])+cour([(.030,.290),(.050,.300),(.055,.315),(.047,.330),(.030,.338)])+cour([(.030,.338),(.085,.362),(.150,.420),(.186,.510),(.190,.620),(.186,.740),(.196,.840),(.214,.900)],14)+[(.222,.905),(.225,.913),(.222,.921),(.214,.923),(.206,.915)]+cour([(.206,.915),(.186,.840),(.176,.740),(.180,.620),(.170,.500),(.10,.400),(.0005,.372)],10)
    av.append(link(bpy.data.objects.new('v',tour_('v',k(pied),128,m))))
    for z,r,e in((.560,.1885,.0045),(.578,.190,.003),(.790,.1895,.0045)): av.append(link(bpy.data.objects.new('j',tour_('j',k([(r-.004,z-e),(r+e*.6,z-e*.7),(r+e,z),(r+e*.6,z+e*.7),(r-.004,z+e)]),128,m))))
    for s in(-1,1):
        cu=bpy.data.curves.new('a','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0135*H; cu.bevel_resolution=5; cu.resolution_u=14; sp=cu.splines.new('BEZIER'); P=[(.172,.455),(.262,.500),(.325,.640),(.300,.800),(.235,.820),(.192,.770)]; sp.bezier_points.add(len(P)-1)
        for q,(x,z),ra in zip(sp.bezier_points,P,(.9,1.05,1.15,1.05,.95,.8)): q.co=(s*x*H,0,z*H); q.handle_left_type=q.handle_right_type='AUTO'; q.radius=ra
        cu.materials.append(m); av.append(link(bpy.data.objects.new('a',cu)))
    for o in av: o.location=p
    return av
