"""the lake, the dock, the cabin, the north woods, the duck float, and you"""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan
LIVE=[];JET=[]
def blobtree(x,y,s,r,i):
    v,f=ball(1,14,9);sd=r.uniform(0,90);c=[(.045,.10,.018),(.075,.13,.022),(.055,.115,.03)][i%3];m=lib._LIB.get(f'crown{i%3}')
    if not m:m=M(f'crown{i%3}',c,.8);n=N(m);q=n.co();a=n.noise(q,2.2,6,.7);n.l(n.ramp(a,(.3,dk(c,.30)),(.52,c),(.75,dk(c,1.7))),n.b.inputs[0]);n.l(n.bump(a,.6,1),n.b.inputs['Normal'])
    w=[];z0=s*.95
    for p in v:p=Vector(p);k=s*(.62+.42*noise.noise(p*1.6+Vector((sd,0,0)))+.16*noise.noise(p*4.5+Vector((sd,3,0))));w.append((x+p.x*k,y+p.y*k,z0+p.z*k*.95))
    mesh('bt',w,f,m,True);box((s*.09,s*.09,z0),(x,y,z0/2),wood('bark',(.13,.09,.06),2,.95),bev=0)
def flat(x0,x1,y0,y1,z,m,name='f'):return mesh(name,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],m)
def clouds(ALT=2000):
    """soft-edged cumulus: a cloud of overlapping shells whose rims fade out"""
    m=bpy.data.materials.new('cloud');m.use_nodes=True;n=N(m);b=n.b;b.inputs['Base Color'].default_value=(.95,.95,.96,1);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;b.inputs['Emission Color'].default_value=(.75,.82,.95,1);b.inputs['Emission Strength'].default_value=.34
    lw=n.n('LayerWeight');lw.inputs[0].default_value=.5;v=n.co();a=n.noise(v,2.4,8,.7);mt=n.n('Math');mt.operation='SUBTRACT';mt.inputs[0].default_value=1.0;n.l(lw.outputs['Facing'],mt.inputs[1]);ad=n.n('Math');ad.operation='MULTIPLY_ADD';n.l(a,ad.inputs[0]);ad.inputs[1].default_value=1.9;ad.inputs[2].default_value=-1.22;s=n.n('Math');s.operation='ADD';n.l(mt.outputs[0],s.inputs[0]);n.l(ad.outputs[0],s.inputs[1]);n.l(n.ramp(s.outputs[0],(.22,(0,)*3),(.62,(1,)*3)),b.inputs['Alpha']);n.l(n.bump(a,.05,.35),b.inputs['Normal'])
    D=[];r=random.Random(5)
    for k in range(5):
        vs=[];fs=[];v0,f0=ball(1,26,16)
        for q in range(15):
            a=r.uniform(0,6.28);d=r.uniform(0,1)**.7;c=Vector((math.cos(a)*d*1.5,math.sin(a)*d*.9,r.uniform(0,.55)*(1-d)));R_=r.uniform(.32,.62)*(1.15-.5*d);b0=len(vs);sd=r.uniform(0,99)
            for p in v0:
                p=Vector(p);kk=R_*(1+.34*noise.noise(p*1.7+Vector((sd,0,0)))+.18*noise.noise(p*4+Vector((sd,0,0))));z=p.z*kk;vs.append(c+Vector((p.x*kk,p.y*kk,z if z>-.10 else -.10+(z+.10)*.2)))
            fs+=[tuple(i+b0 for i in g) for g in f0]
        o=mesh('cl',vs,fs,m,True,True);D.append(o.data)
    CL=[]
    for i in range(150):
        a=r.uniform(0,6.28);d=r.uniform(.02,1)**.62*17000
        if d<520:continue
        s=r.uniform(240,620)*(1+d/16000);CL.append(inst(r.choice(D),(math.cos(a)*d,math.sin(a)*d,ALT+r.uniform(-90,90)),(0,0,r.uniform(0,6.28)),(s,s,s*.62)))
    return CL
def jet():
    """an airliner at 35,000 ft with its contrail, for pat five"""
    w=M('jetw',(.80,.80,.80),.3,Metallic=.3);o=[tube([(-19,0,0),(-15,0,.2),(15,0,.2),(19,0,0)],[.4,2,2,.5],w,12)]
    o.append(mesh('wing',[(-3,0,0),(4,0,0),(-6,-18,0),(-4,-18,0),(-6,18,0),(-4,18,0)],[(0,1,3,2),(1,0,4,5)],w));o.append(mesh('tail',[(-18,0,0),(-14,0,0),(-19,0,6)],[(0,1,2)],w))
    e=join(o,'jet');tr=bpy.data.materials.new('trail');tr.use_nodes=True;n=N(tr);n.b.inputs['Base Color'].default_value=(.95,.95,.96,1);n.b.inputs['Roughness'].default_value=1;lw=n.n('LayerWeight');lw.inputs[0].default_value=.6;n.l(n.ramp(lw.outputs['Facing'],(0,(.85,)*3),(1,(0,)*3)),n.b.inputs['Alpha'])
    c=tube([(-22-k*600,0,0) for k in range(31)],[3+k*1.4 for k in range(31)],tr,12,None,'trail');c.parent=e;JET.append(e);return e
def bleg(hip,knee,ankle,side,shorts,cut):
    """a bare leg in shorts: loose shorts down to cut (0..1 along the leg), skin below"""
    P=spline([hip,Vector(hip).lerp(Vector(knee),.5),knee,Vector(knee).lerp(Vector(ankle),.5),ankle],16);n=len(P)
    def rad(t):return mix3(t,[(0,.074),(.25,.064),(.45,.050),(.55,.047),(.72,.044),(.9,.036),(1,.036)])
    k=int(cut*(n-1))
    tube(P[:k+2],[rad(i/(n-1))*.95+.003 for i in range(k+2)],shorts,40,lambda i,a:.06*noise.noise((math.cos(a)*1.6+side*3,math.sin(a)*1.6,i*.4)),'shorts',1)
    tube(P[k-2:],[rad((i+k-2)/(n-1)) for i in range(n-k+2)],skin(),32,lambda i,a:.015*noise.noise((math.cos(a),math.sin(a),i*.2)),'shin',1)
def dad(loc,rot,look=0,shirt=(.16,.20,.12),shorts=None,cap=(.05,.05,.06)):
    """a grown man in a plaid shirt and cap, busy, seen from behind"""
    e=link(bpy.data.objects.new('dad',None));bf=set(S().objects);lib.UP[0]=Vector((0,1,.3));k=1.32
    pl=cloth('coat%d'%int(shirt[0]*100),shirt)
    L=link(bpy.data.objects.new('dl',None));L.scale=(k,)*3;L.parent=e
    for s in(-1,1):
        b=set(S().objects);(bleg((s*.075,0,.66),(s*.095,.035+.03*s,.37),(s*.10,-.01+.05*s,.075),s,cloth('trunk%d'%int(shorts[0]*100),shorts),.42) if shorts else leg((s*.075,0,.66),(s*.095,.035+.03*s,.37),(s*.10,-.01+.05*s,.075),s));shoe((s*.10,-.02+.05*s,0),(0,0,-s*.12),s,(.16,.085,.04),(.05,.03,.02))
        for o in set(S().objects)-b:
            if not o.parent:o.parent=L
    def ring(z,w,d,y,kk=36):return [(w*math.cos(a),y+d*math.sin(a)*(1+.10*max(0,-math.sin(a))),z+.012*noise.noise((math.cos(a)*2,math.sin(a)*2,z*7))) for a in[2*pi*j/kk for j in range(kk)]]
    loft([ring(*q) for q in((.80,.185,.135,0),(.86,.190,.14,0),(.96,.178,.13,.01),(1.08,.185,.13,.025),(1.22,.205,.135,.045),(1.34,.215,.125,.06),(1.41,.185,.10,.07),(1.455,.10,.075,.08),(1.47,.06,.06,.085))],pl,'torso',True,2)
    tube([(0,.085,1.44),(0,.115,1.56)],[.058,.056],skin(),20);v_,f_=ball(1,32,20);hc=Vector((0,.135,1.655));mesh('head',[(p[0]*.079*(1+.05*(p[2]<0)*-1),p[1]*.098+(.012 if p[2]<-.3 and p[1]>0 else 0),p[2]*.118) for p in v_],f_,skin(),True,loc=hc)
    hr=cloth('hair',(.045,.028,.018));mesh('hr',[(p[0]*.083,p[1]*.101-.004,p[2]*.112) for p in v_],[q for q in f_ if all(v_[i][1]<.12 and v_[i][2]>-.62 for i in q)],hr,True,loc=hc)
    for s in(-1,1):mesh('ear',[(p[0]*.012+s*.083,p[1]*.022,p[2]*.034-.005) for p in v_],f_,skin(),True,loc=hc)
    cp=cloth('cap%d'%int(cap[0]*100),cap);mesh('cap',[(p[0]*.090,p[1]*.108,p[2]*.100+.020) for p in v_],[q for q in f_ if all(v_[i][2]>.12 for i in q)],cp,True,loc=hc);br=[]
    for r0,y in((.085,.02),(.088,.07)):pass
    m=mesh('brim',[(math.cos(a)*r_*.088,.045+math.sin(a)*q_,.036-.02*(q_>.12)-.012*abs(math.cos(a))) for r_,q_ in((1,.06),(.95,.15)) for a in[pi*j/14 for j in range(15)]],[(j,j+1,16+j,15+j) for j in range(14)],cp,True,loc=hc);q=m.modifiers.new('s','SOLIDIFY');q.thickness=.005
    for s in(-1,1):
        A,B,C_=Vector((s*.20,.055,1.36)),Vector((s*.285,.09,1.09)),Vector((s*.17,.34,1.02 if s>0 else 1.05));Q=spline([A,A.lerp(B,.5),B,B.lerp(C_,.55),C_],9);tube(Q,[mix3(i/(len(Q)-1),[(0,.068),(.5,.050),(1,.038)]) for i in range(len(Q))],pl,28,lambda i,a:.10*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*4,math.sin(a)*1.3,i*.3)))*3))**2,'arm',1);d=(C_-B).normalized();lib.UP[0]=Vector((0,1,.3));h=hand(C_+d*.10,(math.asin(d.z),0,math.atan2(-d.x,d.y)),s,.9);h.scale=(1.18,)*3
    for o in set(S().objects)-bf:
        if not o.parent and o is not e:o.parent=e
    e.location=loc;e.rotation_euler=(0,0,rot);lib.UP[0]=Vector((0,0,1));bpy.context.view_layer.update();j=join([e],'Dad');import numpy as np;c=np.empty(len(j.data.vertices)*3,np.float32);j.data.vertices.foreach_get('co',c);j.data.vertices.foreach_set('co',(c.reshape(-1,3)-np.array(loc,np.float32)).ravel());j.location=loc;return j
def concrete(name,c,joint=2.0):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.85);n=N(m);v=n.co();br=n.n('TexBrick');br.offset=0;br.inputs['Scale'].default_value=1/joint;br.inputs['Mortar Size'].default_value=.006;br.inputs['Brick Width'].default_value=1;br.inputs['Row Height'].default_value=1;n.l(v,br.inputs['Vector']);a=n.noise(v,.8,6,.7);f=n.noise(v,40,4,.7);wv=n.n('TexWave');wv.inputs['Scale'].default_value=6;wv.inputs['Distortion'].default_value=12;wv.inputs['Detail'].default_value=4;n.l(v,wv.inputs[0])
    col=n.ramp(a,(.3,dk(c,.86)),(.6,c),(.85,dk(c,1.06)));mx=n.n('MixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.l(col,mx.inputs[1]);n.l(n.ramp(br.outputs['Fac'],(0,(1,)*3),(1,(.45,)*3)),mx.inputs[2]);n.l(mx.outputs[0],n.b.inputs[0]);n.l(n.bump(br.outputs['Fac'],.004,.5,n.bump(wv.outputs[0],.0008,.4,n.bump(f,.001,.4))),n.b.inputs['Normal']);return m
def text3d(s,loc,size,m,rot=(0,0,0)):
    t=bpy.data.curves.new('t','FONT');t.body=s;t.size=size;t.align_x='CENTER';t.align_y='CENTER';o=link(bpy.data.objects.new('t',t));t.materials.append(m);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o);bpy.data.objects.remove(o);q=link(bpy.data.objects.new('txt',me));q.location=loc;q.rotation_euler=rot;return q
def bar(a,b,w,d,m,name='bar'):
    A,B=Vector(a),Vector(b);c=(A+B)/2;q=(B-A);o=box((w,d,q.length),c,m,bev=min(w,d)*.18,name=name);o.rotation_euler=q.to_track_quat('Z','Y').to_euler();return o
# ---------- the duck float: glossy yellow vinyl, welded seams, printed eyes, an orange beak, a valve on its back
SUBS=[];SFEET=[];DADROT=[0.];KIDS=[]
def vinyl(name,c,r=.2):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,r,Coat_Weight=.55,Coat_Roughness=.08,Specular_IOR_Level=.55);n=N(m);v=n.co();a=n.noise(v,2.2,6,.6);w=n.noise(v,7,5,.7);f=n.noise(v,90,3,.6)
    n.l(n.ramp(a,(.25,dk(c,.86)),(.6,c),(.85,dk(c,1.05))),n.b.inputs[0]);n.l(n.ramp(w,(.3,(r*.7,)*3),(.7,(r*1.5,)*3)),n.b.inputs['Roughness'])
    # soft creases where the vinyl is not quite full, and the fine pebble of the plastic
    cr=n.n('TexWave');cr.wave_type='BANDS';cr.inputs['Scale'].default_value=9;cr.inputs['Distortion'].default_value=7;cr.inputs['Detail'].default_value=3;n.l(v,cr.inputs[0])
    n.l(n.bump(f,.0004,.25,n.bump(cr.outputs[1],.0012,.12,n.bump(w,.002,.25))),n.b.inputs['Normal']);return m
def headm(hc):
    """the head's vinyl with the printed eyes in it, worked out on the ball so they lie flat on it at any size"""
    m=vinyl('headv',(.80,.60,.0));n=N(m);t=m.node_tree;P=n.n('TexCoord').outputs['Object'];c=(hc[0],hc[1]-BEAKY,hc[2])
    sb=n.n('VectorMath');sb.operation='SUBTRACT';n.l(P,sb.inputs[0]);sb.inputs[1].default_value=c;sp=n.n('SeparateXYZ');n.l(sb.outputs[0],sp.inputs[0]);ab=n.n('Math');ab.operation='ABSOLUTE';n.l(sp.outputs['X'],ab.inputs[0]);cb=n.n('CombineXYZ');n.l(ab.outputs[0],cb.inputs[0]);n.l(sp.outputs['Y'],cb.inputs[1]);n.l(sp.outputs['Z'],cb.inputs[2]);nr=n.n('VectorMath');nr.operation='NORMALIZE';n.l(cb.outputs[0],nr.inputs[0])
    def spot(d,c0,c1,sq=(1,1,1)):
        d=Vector(d).normalized();dt=n.n('VectorMath');dt.operation='DOT_PRODUCT';n.l(nr.outputs[0],dt.inputs[0]);dt.inputs[1].default_value=d;r=n.n('MapRange');n.l(dt.outputs['Value'],r.inputs[0]);r.inputs[1].default_value=c0;r.inputs[2].default_value=c1;return r.outputs[0]
    eye=spot((.42,.80,.42),math.cos(math.radians(15.5)),math.cos(math.radians(14.8)));gl=spot((.40,.78,.50),math.cos(math.radians(4.2)),math.cos(math.radians(3.6)))
    base=[l.from_socket for l in t.links if l.to_socket==n.b.inputs[0]][0];x1=n.n('MixRGB');n.l(eye,x1.inputs[0]);n.l(base,x1.inputs[1]);x1.inputs[2].default_value=(.008,.008,.009,1);x2=n.n('MixRGB');n.l(gl,x2.inputs[0]);n.l(x1.outputs[0],x2.inputs[1]);x2.inputs[2].default_value=(.85,.85,.82,1);n.l(x2.outputs[0],n.b.inputs[0])
    return m
def sup(c,s,p):return math.copysign(abs(c)**(2/p),c),math.copysign(abs(s)**(2/p),s)
# body profile along y: (y, half width, bottom, top). The top of the back at y=-0.12 is the seat, 0.52 m over the water
PROF=[(-.68,.015,.43,.49),(-.64,.10,.25,.53),(-.56,.24,.08,.545),(-.45,.35,-.03,.532),(-.30,.43,-.07,.52),(-.12,.47,-.08,.515),(.06,.47,-.08,.512),(.22,.455,-.075,.50),
    (.36,.41,-.06,.475),(.48,.33,-.035,.43),(.57,.22,.0,.37),(.63,.11,.06,.30),(.66,.02,.12,.24)]
def body_z(x,y):
    """height of the top of the body at (x,y), metres at the 4 ft size"""
    import numpy as np
    ys=[q[0] for q in PROF];w=np.interp(y,ys,[q[1] for q in PROF]);zb=np.interp(y,ys,[q[2] for q in PROF]);zt=np.interp(y,ys,[q[3] for q in PROF]);zc=(zb+zt)/2;u=min(1,abs(x)/w);return zc+(zt-zc)*(1-u**2.6)**(1/2.6)
def duck():
    Y=vinyl('duckv',(.80,.60,.0));B=vinyl('beak',(.80,.13,.0),.38);B.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.15;O=[];k=64
    rings=[]
    for y,w,zb,zt in PROF:
        zc=(zb+zt)/2;ring=[]
        for j in range(k):
            a=2*pi*j/k;c,s=math.cos(a),math.sin(a);cx,sz=sup(c,s,2.6 if s>0 else 2.2);ring.append((w*cx,y,zc+(zt-zc if s>0 else zc-zb)*sz))
        rings.append(ring)
    o=loft(rings,Y,'dbody',True,2);O.append(o)
    # the neck rises from the front of the body into the head
    nk=[((0,.26,.26),.27),((0,.33,.50),.235),((0,.38,.66),.215),((0,.41,.80),.215)];v_,f_=ball(1,48,32)
    O.append(tube([p for p,_ in nk],[r for _,r in nk],Y,48,None,'neck',2))
    hc=Vector((0,.42,.9692));O.append(mesh('head',[(p[0]*.245,p[1]*.25,p[2]*.25) for p in v_],f_,headm(hc),True,loc=hc));O[-1].modifiers.new('s','SUBSURF').render_levels=1
    # the beak: a broad upper half over a smaller lower one
    O.append(mesh('beaku',[(p[0]*.19,p[1]*.18,p[2]*.05) for p in v_],f_,B,True,loc=(0,.68,.94)));O.append(mesh('beakl',[(p[0]*.14,p[1]*.13,p[2]*.03) for p in v_],f_,B,True,loc=(0,.64,.885)))
    # raised wings on both flanks
    for sx in(-1,1):o=mesh('wing',[(p[0]*.05,p[1]*.25,p[2]*.115) for p in v_],f_,vinyl('wingv',(.77,.55,.0)),True,loc=(sx*.425,-.10,.25));o.rotation_euler=(.18,0,0);O.append(o)
    # the welded seam round the body at its widest, and down the middle of the head
    sm=vinyl('seam',(.74,.54,.0),.3)
    P=[]
    for y,w,zb,zt in PROF[1:-1]:P.append((w+.003,y,(zb+zt)/2))
    for sx in(-1,1):O.append(tube([(sx*p[0],p[1],p[2]) for p in P],[.0045]*len(P),sm,8,None,'seam'))
    O.append(tube([hc+Vector((0,.2485*math.cos(a),.2485*math.sin(a))) for a in[math.radians(x) for x in range(-40,121,8)]],[.0025]*21,sm,8,None,'seam'))
    # the valve on its back, behind you
    va=M('valve',(.85,.85,.82),.35);z=body_z(0,-.42);O.append(tube([(-.10,-.42,z-.01),(-.10,-.42,z+.012)],[.022,.022],va,20));O.append(tube([(-.10,-.42,z+.012),(-.10,-.42,z+.022)],[.016,.012],va,20))
    # you sit on its beak, 8 cm from the tip: move the duck so that spot is over the origin, which it grows about
    o=join(O,'duck');import numpy as np;c=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',c);c=c.reshape(-1,3);c[:,1]-=BEAKY;o.data.vertices.foreach_set('co',c.ravel());o.data.update()
    print('DUCK top',round(float(c[:,2].max()),4),'length',round(float(c[:,1].max()-c[:,1].min()),3),'width',round(float(c[:,0].max()-c[:,0].min()),3),'tip ahead',round(float(c[:,1].max()),3),flush=True);SUBS.append(o);return [o]
BEAKY=.78
# ---------- the lake: 760 x 500 m, in the north woods, our dock and cabin on the west shore
LC=(350.,10.);LA,LB=380.,250.
ISL=[(300,120,38),(500,-60,26),(150,-150,18)]
def sd(x,y):
    """roughly the distance from the shore, metres, negative in the water"""
    dx,dy=(x-LC[0])/LA,(y-LC[1])/LB;a=math.atan2(dy,dx);q=math.hypot(dx,dy)/(1+.09*noise.noise((math.cos(a)*1.7,math.sin(a)*1.7,.5))+.04*noise.noise((math.cos(a)*5,math.sin(a)*5,2)));d=(q-1)*min(LA,LB)
    if x<40:w=max(0,min(1,1-(abs(y-5)-45)/30));d=d*(1-w)-(30+x)*w   # keep our shore straight by the dock
    for ix,iy,r in ISL:d=max(d,r-math.hypot(x-ix,y-iy))
    return d
def hz(x,y,edge=1.):
    d=sd(x,y)
    if d<0:return -min(4.5,.5-d*.12) if d<-4 else -.5*(-d/4)
    z=.25+min(d*.10,3.5)+16*min(1,d/120)*(.5+.5*noise.noise((x/380,y/380,1.3)))+4*min(1,d/40)*noise.noise((x/90,y/90,4))
    if -95<x<-25 and -30<y<45:z=min(z,.25+max(0,d)*.06)   # the gentle clearing round the cabin
    return .5+(z-.5)*edge
def ground():
    """forest floor, pink granite on the shore, and the sandy lake bed"""
    if 'ground' in lib._LIB:return lib._LIB['ground']
    m=bpy.data.materials.new('ground');m.use_nodes=True;n=N(m);v=n.co();gp=n.n('NewGeometry');sp=n.n('SeparateXYZ');n.l(gp.outputs['Position'],sp.inputs[0]);a=n.noise(v,.05,8,.65);b=n.noise(v,1.3,6,.7);c=n.noise(v,9,4,.7)
    floor=n.ramp(a,(.3,(.035,.032,.020)),(.55,(.060,.050,.030)),(.8,(.040,.055,.022)));moss=n.ramp(b,(.35,(1,1,1)),(.6,(.75,.95,.62)));fl=n.n('MixRGB');fl.blend_type='MULTIPLY';fl.inputs[0].default_value=1;n.l(floor,fl.inputs[1]);n.l(moss,fl.inputs[2])
    rock=n.ramp(c,(.3,(.27,.22,.20)),(.55,(.40,.33,.30)),(.8,(.30,.28,.27)));lich=n.ramp(n.noise(v,3,5,.7),(.55,(1,1,1)),(.7,(.55,.60,.45)));rk=n.n('MixRGB');rk.blend_type='MULTIPLY';rk.inputs[0].default_value=1;n.l(rock,rk.inputs[1]);n.l(lich,rk.inputs[2])
    bed=n.ramp(b,(.3,(.10,.08,.05)),(.7,(.16,.13,.08)))
    zr=n.n('MapRange');n.l(sp.outputs['Z'],zr.inputs[0]);zr.inputs[1].default_value=.9;zr.inputs[2].default_value=1.6;x1=n.n('MixRGB');n.l(zr.outputs[0],x1.inputs[0]);n.l(rk.outputs[0],x1.inputs[1]);n.l(fl.outputs[0],x1.inputs[2])
    zb=n.n('MapRange');n.l(sp.outputs['Z'],zb.inputs[0]);zb.inputs[1].default_value=-.6;zb.inputs[2].default_value=.0;x2=n.n('MixRGB');n.l(zb.outputs[0],x2.inputs[0]);n.l(bed,x2.inputs[1]);n.l(x1.outputs[0],x2.inputs[2]);n.l(x2.outputs[0],n.b.inputs[0])
    n.b.inputs['Roughness'].default_value=.9;n.l(n.bump(c,.03,.6,n.bump(a,1.5,.4)),n.b.inputs['Normal']);lib._LIB['ground']=m;return m
def lakewater():
    """dark, still northern water: it mirrors the sky and the trees, with a light breeze on it"""
    m=M('lake',(.010,.022,.026),.035,Specular_IOR_Level=.5,IOR=1.333);n=N(m);v=n.co();a=n.noise(v,.08,4,.55);c=n.noise(v,1.6,4,.5);d=n.noise(v,9,3,.5)
    n.l(n.ramp(n.noise(v,.004,3,.5),(.3,(.02,.05,.03)),(.7,(.06,.12,.06))),n.b.inputs['Roughness']);n.l(n.bump(a,.6,.25,n.bump(c,.03,.25,n.bump(d,.004,.2))),n.b.inputs['Normal']);return m
def grid(name,x0,x1,y0,y1,st,cut=None,edge=None):
    import numpy as np
    xs=np.arange(x0,x1+.01,st);ys=np.arange(y0,y1+.01,st);nx,ny=len(xs),len(ys);V=[];D=[]
    for y in ys:
        for x in xs:
            e=1. if edge is None else edge(x,y);z=hz(x,y,e);V.append((x,y,z));d=sd(x,y)
            dn=0. if d<1.5 or (-95<x<-25 and -30<y<45 and not(x<-70)) else min(1,(d-1.5)/6)*(.55+.45*min(1,max(0,.5+noise.noise((x/60,y/60,7)))))
            D.append(dn*e)
    F=[]
    for j in range(ny-1):
        for i in range(nx-1):
            if cut and cut(xs[i]+st/2,ys[j]+st/2):continue
            a=j*nx+i;F.append((a,a+1,a+nx+1,a+nx))
    o=mesh(name,V,F,ground(),True);at=o.data.attributes.new('dens','FLOAT','POINT');at.data.foreach_set('value',D);return o
PATCH=(-110,10,-60,80)
def lake():
    X0,X1,Y0,Y1=-1200,1700,-1100,1100;inp=lambda x,y:PATCH[0]<x<PATCH[1] and PATCH[2]<y<PATCH[3]
    ed=lambda x,y:max(0,min(1,(x-X0)/300,(X1-x)/300,(y-Y0)/300,(Y1-y)/300))
    T=[grid('terrain',X0,X1,Y0,Y1,8,inp,ed),grid('terrainn',*PATCH,1)]
    mesh('water',[(X0,Y0,0),(X1,Y0,0),(X1,Y1,0),(X0,Y1,0)],[(0,1,2,3)],lakewater())
    far(X0,X1,Y0,Y1);forest(T);rocks();return T
def far(X0,X1,Y0,Y1):
    """the woods and lakes to the horizon"""
    m=bpy.data.materials.new('far');m.use_nodes=True;n=N(m);v=n.co();lk=n.noise(v,.0009,6,.62);lk2=n.noise(v,.004,5,.6);wa=n.n('Math');wa.operation='MAXIMUM';n.l(n.ramp(lk,(.62,(0,)*3),(.635,(1,)*3)),wa.inputs[0]);n.l(n.ramp(lk2,(.66,(0,)*3),(.675,(1,)*3)),wa.inputs[1])
    can=n.ramp(n.noise(v,.02,8,.7),(.25,(.018,.030,.014)),(.5,(.028,.045,.018)),(.7,(.06,.075,.03)),(.85,(.030,.042,.018)));sp=n.ramp(n.noise(v,.3,6,.75),(.3,(.7,)*3),(.7,(1.25,)*3));cm=n.n('MixRGB');cm.blend_type='MULTIPLY';cm.inputs[0].default_value=1;n.l(can,cm.inputs[1]);n.l(sp,cm.inputs[2])
    x=n.n('MixRGB');n.l(wa.outputs[0],x.inputs[0]);n.l(cm.outputs[0],x.inputs[1]);x.inputs[2].default_value=(.010,.022,.03,1);n.l(x.outputs[0],n.b.inputs[0]);n.l(n.ramp(wa.outputs[0],(0,(.95,)*3),(1,(.05,)*3)),n.b.inputs['Roughness']);n.l(n.ramp(wa.outputs[0],(0,(.2,)*3),(1,(.6,)*3)),n.b.inputs['Specular IOR Level'])
    n.l(n.bump(n.noise(v,.35,6,.7),3,.6),n.b.inputs['Normal'])
    E_=6e5;mesh('land',[(-E_,-E_,.5),(E_,-E_,.5),(E_,E_,.5),(-E_,E_,.5),(X0,Y0,.5),(X1,Y0,.5),(X1,Y1,.5),(X0,Y1,.5)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
def pine(seed,H,kind=0):
    """a spruce or a white pine: a trunk and whorls of drooping, ragged branches"""
    r=random.Random(seed);bk=wood('pbark',(.10,.075,.055),2,.95);nd=leafm(f'needle{kind}',[(.020,.045,.022),(.030,.055,.025),(.040,.06,.03)][kind]);O=[tube([(0,0,-.3),(0,0,H*.5),(0,0,H)],[H*.018,H*.012,H*.002],bk,8)]
    v=[];f=[];nw=int(H*1.1)
    for i in range(nw):
        u=i/nw;z=H*(.10+.88*u);R_=H*(.24 if kind!=1 else .30)*(1-u)**(.95)+.25;nb=r.randint(6,9)
        for b in range(nb):
            a=2*pi*b/nb+r.uniform(-.3,.3);d=Vector((math.cos(a),math.sin(a),0));sd_=d.cross(Vector((0,0,1)));L=R_*r.uniform(.75,1.1);dr=r.uniform(.25,.5)*L
            for j in range(5):
                t0,t1=j/5,(j+1)/5;p0=Vector((0,0,z))+d*L*t0+Vector((0,0,-dr*t0*t0));p1=Vector((0,0,z))+d*L*t1+Vector((0,0,-dr*t1*t1));w0=(.18+.5*math.sin(pi*min(1,t0+.1)))*L*.42;w1=(.18+.5*math.sin(pi*min(1,t1+.1)))*L*.42*(.4 if j==4 else 1)
                jag=lambda t:Vector((0,0,-.25*L*.42))*(.6+.4*r.random())
                q=len(v);v+=[p0+sd_*w0+jag(t0),p0-sd_*w0+jag(t0),p1-sd_*w1+jag(t1),p1+sd_*w1+jag(t1),p0+Vector((0,0,.05*L)),p1+Vector((0,0,.05*L))];f+=[(q,q+4,q+5,q+3),(q+4,q+1,q+2,q+5)]
    O.append(mesh('pn',v,f,nd));return join(O,f'pine{seed}',True)
def birch(seed):
    t=tree(seed,H=13,leaf=(.12,.20,.04),nl=2600,name=f'birch{seed}');bb=wood('birchbark',(.62,.60,.55),2,.8);t[0].materials.clear();t[0].materials.append(bb);o=[link(bpy.data.objects.new('b',d)) for d in t];return join(o,f'birch{seed}',True)
def forest(T):
    col=bpy.data.collections.new('trees')
    for i,(H,k) in enumerate(((17,0),(21,0),(14,1),(19,2),(12,0),(23,2),(16,1),(18,0),(15,2),(20,1))):col.objects.link(pine(10+i,H,k))
    for i in range(2):col.objects.link(birch(40+i))
    ng=bpy.data.node_groups.new('forest','GeometryNodeTree');ng.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry');ng.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry');nd=ng.nodes;l=ng.links.new
    gi=nd.new('NodeGroupInput');go=nd.new('NodeGroupOutput');ds=nd.new('GeometryNodeDistributePointsOnFaces');ds.distribute_method='RANDOM';na=nd.new('GeometryNodeInputNamedAttribute');na.data_type='FLOAT';na.inputs['Name'].default_value='dens';mu=nd.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=1/26
    l(gi.outputs[0],ds.inputs['Mesh']);l(na.outputs['Attribute'],mu.inputs[0]);l(mu.outputs[0],ds.inputs['Density']);ds.inputs['Seed'].default_value=3
    ci=nd.new('GeometryNodeCollectionInfo');ci.inputs['Collection'].default_value=col;ci.inputs['Separate Children'].default_value=True;ci.inputs['Reset Children'].default_value=True
    io=nd.new('GeometryNodeInstanceOnPoints');io.inputs['Pick Instance'].default_value=True;l(ds.outputs['Points'],io.inputs['Points']);l(ci.outputs[0],io.inputs['Instance'])
    ri=nd.new('FunctionNodeRandomValue');ri.data_type='INT';ri.inputs['Min'].default_value=0;ri.inputs['Max'].default_value=99;ri.inputs['Seed'].default_value=11;l(ri.outputs[0],io.inputs['Instance Index'])
    rr=nd.new('FunctionNodeRandomValue');rr.data_type='FLOAT_VECTOR';rr.inputs[0].default_value=(0,0,0);rr.inputs[1].default_value=(0,0,6.28);l(rr.outputs[0],io.inputs['Rotation'])
    rs=nd.new('FunctionNodeRandomValue');rs.data_type='FLOAT';rs.inputs[0].default_value=.7;rs.inputs[1].default_value=1.3;rs.inputs['Seed'].default_value=5;l(rs.outputs[0],io.inputs['Scale'])
    jg=nd.new('GeometryNodeJoinGeometry');l(gi.outputs[0],jg.inputs[0]);l(io.outputs[0],jg.inputs[0]);l(jg.outputs[0],go.inputs[0])
    for o in T:o.modifiers.new('forest','NODES').node_group=ng
def rocks():
    r=random.Random(8);g=M('granite',(.33,.27,.25),.8);n=N(g);v=n.co();n.l(n.ramp(n.noise(v,4,6,.7),(.3,(.22,.18,.17)),(.7,(.42,.36,.33))),n.b.inputs[0]);n.l(n.bump(n.noise(v,12,6,.7),.02,.6),n.b.inputs['Normal']);D=[]
    v_,f_=ball(1,20,12)
    for k in range(4):sd_=r.uniform(0,99);D.append(mesh('rk',[(p[0]*(1+.35*noise.noise((p[0]*1.5+sd_,p[1]*1.5,p[2]*1.5))),p[1]*(1+.3*noise.noise((p[0]+sd_,p[1]*2,0))),p[2]*.55*(1+.3*noise.noise((p[0],p[1],p[2]+sd_)))) for p in v_],f_,g,True,True).data)
    n_=0
    while n_<70:
        x,y=r.uniform(-60,40),r.uniform(-90,110);d=sd(x,y)
        if -6<d<3 and not(-28<x<-12 and 1<y<8):inst(r.choice(D),(x,y,hz(x,y)-.1),(0,0,r.uniform(0,6)),r.uniform(.3,1.4));n_+=1
# ---------- the dock, Dad fishing off the end, the canoe, the cabin
def dock():
    dk_=wood('dockw',(.36,.27,.18),0,.85);ps=wood('post',(.20,.15,.10),2,.9);xs=-15.0;sx=-30.0
    while hz(sx,4)>.4:sx+=.5
    sx-=4;O=[]
    for i in range(int((xs-sx)/.16)):x=sx+i*.16+.07;O.append(box((.14,1.8,.04),(x,4.0,.56),dk_,(0,0,random.Random(i).gauss(0,.01)),bev=.006))
    for x in [xs+.2]+[sx+k*2.4 for k in range(int((xs-sx)/2.4)+1)]:
        for y in(3.2,4.8):O.append(tube([(x,y,-2.5),(x,y,.62)],[.07,.07],ps,10))
    for y in(3.2,4.8):O.append(box((xs-sx,.10,.16),((xs+sx)/2,y,.46),ps,bev=.01))
    join(O,'dock')
    # a cooler, a tackle box, a bucket and a life ring on the dock
    box((.62,.40,.40),(xs-2.2,4.45,.78),plastic('cooler',(.60,.06,.05)),bev=.03);box((.64,.42,.06),(xs-2.2,4.45,1.0),plastic('coolerl',(.85,.84,.80)),bev=.02)
    box((.40,.22,.18),(xs-1.3,3.45,.67),plastic('tackle',(.10,.28,.15)),bev=.015);tube([(xs-3.1,3.5,.58),(xs-3.1,3.5,.92)],[.13,.15],plastic('bucket',(.85,.55,.05)),20)
    k=40;V=[];F=[]
    for i in range(k):
        for j in range(12):a=2*pi*i/k;q=2*pi*j/12;R_=.30+.07*math.cos(q);V.append((R_*math.cos(a),R_*math.sin(a),.07*math.sin(q)))
    for i in range(k):
        for j in range(12):F.append((i*12+j,i*12+(j+1)%12,((i+1)%k)*12+(j+1)%12,((i+1)%k)*12+j))
    mesh('ring',V,F,plastic('lring',(.85,.08,.04)),True,loc=(xs-4.4,4.35,.655))
    # Dad, at the end with his rod, turned towards you
    D=dad((xs-.45,4.0,.58),0,0,shirt=(.10,.20,.30),shorts=(.40,.36,.28),cap=(.30,.05,.04));DADROT[0]=math.radians(-104)
    lo=Vector((xs-.45,4.0,.58));c,s=math.cos(DADROT[0]),math.sin(DADROT[0]);rw=lambda p:lo+Vector((p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2]))
    hand_=Vector((.19,.46,1.04));tip=Vector((.55,1.9,2.45));rod=M('rod',(.03,.03,.035),.3,Coat_Weight=.6)
    R=[tube([rw(hand_+Vector((0,-.25,-.12))),rw(hand_),rw(hand_.lerp(tip,.5)),rw(tip)],[.012,.010,.006,.002],rod,8),tube([rw(hand_+Vector((.03,-.05,-.03))),rw(hand_+Vector((.07,-.04,-.03)))],[.022,.022],M('reel',(.55,.56,.58),.3,Metallic=1),12)]
    w0=rw(tip);w1=Vector((w0.x+(w0.x-lo.x)*.6,w0.y+(w0.y-lo.y)*.6,0));R.append(tube([w0,w0.lerp(w1,.5)-Vector((0,0,.35)),w1],[.0015]*3,M('line',(.8,.8,.8),.4),5))
    J=join([D]+R,'Dad');import numpy as np;cc=np.empty(len(J.data.vertices)*3,np.float32);J.data.vertices.foreach_get('co',cc);J.data.vertices.foreach_set('co',(cc.reshape(-1,3)-np.array(lo,np.float32)).ravel());J.location=lo
    canoe((-21.5,5.55,.0),.02,(.55,.05,.03));return xs
def canoe(loc,rot,c):
    """an open canoe tied alongside, its inside visible from above"""
    hull=M('canoe',c,.3,Coat_Weight=.6);gw=wood('gunw',(.30,.20,.12),0,.7);secs=[]
    for i in range(21):
        u=i/20;x=-2.45+4.9*u;w=.44*math.sin(pi*u)**.6+.01;d=.33*math.sin(pi*u)**.35+.02;zt=.36+.10*abs(2*u-1)**3
        secs.append([(x,w*math.cos(a),zt-d*math.sin(a)) for a in[pi*j/16 for j in range(17)]])
    v=[p for s_ in secs for p in s_];f=[(i*17+j,i*17+j+1,(i+1)*17+j+1,(i+1)*17+j) for i in range(20) for j in range(16)];o=mesh('canoe',v,f,hull,True);o.modifiers.new('s','SOLIDIFY').thickness=.008;O=[o]
    for s in(-1,1):O.append(tube([(secs[i][0 if s>0 else 16][0],secs[i][0 if s>0 else 16][1],secs[i][0][2]+.01) for i in range(1,20)],[.018]*19,gw,8))
    for x in(-1.3,0,1.3):O.append(box((.06,.9*(.44*math.sin(pi*(x+2.45)/4.9)**.6)*2,.03),(x,0,.30),gw,bev=.008))
    for x in(-1.8,1.6):O.append(box((.32,.6*(.44*math.sin(pi*(x+2.45)/4.9)**.6)*2,.025),(x,0,.24),cloth('seat',(.20,.15,.10)),bev=.008))
    O.append(box((.16,.05,.75),(.5,.05,.20),wood('paddle',(.45,.32,.18),2,.6),(0,1.35,.3),bev=.01))
    e=join(O,'canoe');e.location=loc;e.rotation_euler[2]=rot
def cabin(x,y,rot,big=True,seed=0):
    """a log cabin: round logs with notched corners, a green steel roof, a stone chimney, a porch to the lake"""
    r=random.Random(seed);W,D,Hh=(9.,7.,3.1) if big else (r.uniform(6,8),r.uniform(5,6.5),2.8);lg=wood(f'log{seed%3}',[(.30,.19,.10),(.36,.24,.13),(.24,.15,.08)][seed%3],0,.85);rf=paint(f'roof{seed%3}',[(.08,.20,.12),(.35,.08,.05),(.10,.11,.12)][seed%3]);O=[]
    nl=int(Hh/.27)
    for i in range(nl):
        z=.14+i*.27
        for s in(-1,1):O.append(tube([(-W/2-.35,s*D/2,z+(.135 if 0 else 0)),(W/2+.35,s*D/2,z)],[.15,.15],lg,10 if big else 6));O.append(tube([(s*W/2,-D/2-.35,z+.135),(s*W/2,D/2+.35,z+.135)],[.15,.15],lg,10 if big else 6))
    rh=2.4;O.append(mesh('gab',[(-W/2,-D/2,Hh),(W/2,-D/2,Hh),(0,-D/2,Hh+rh),(-W/2,D/2,Hh),(W/2,D/2,Hh),(0,D/2,Hh+rh)],[(0,1,2),(4,3,5)],lg))
    O.append(box((W-.2,D-.2,Hh),(0,0,Hh/2),lg,bev=0));an=math.atan2(rh,W/2);Ls=math.hypot(W/2,rh)+.6
    for s in(-1,1):O.append(box((Ls,D+1.0,.06),(s*(W/4+.15),0,Hh+rh/2+.02),rf,(0,s*an,0),bev=.01))
    if big:
        st_=M('stone',(.30,.28,.26),.9);n=N(st_);v=n.co();br=n.n('TexVoronoi');br.inputs['Scale'].default_value=5;n.l(v,br.inputs['Vector']);n.l(n.ramp(br.outputs['Distance'],(0,(.40,.36,.33)),(.35,(.25,.23,.22)),(.45,(.06,.06,.06))),n.b.inputs[0]);n.l(n.bump(br.outputs['Distance'],.03,.8),n.b.inputs['Normal'])
        O.append(box((1.1,1.0,Hh+rh+1.4),(-W/2-.5,1.2,(Hh+rh+1.4)/2),st_,bev=.03))
        gl=M('glass',(.02,.03,.04),.04,Specular_IOR_Level=.9);tr=paint('trimc',(.78,.74,.62))
        for yy in(-1.8,1.8):O.append(box((.06,1.2,1.1),(W/2+.17,yy,1.6),gl,bev=0));O.append(box((.08,1.4,1.3),(W/2+.15,yy,1.6),tr,bev=.01))
        O.append(box((.06,1.0,2.0),(W/2+.17,0,1.05),paint('cdoor',(.35,.10,.06)),bev=.01))
        pd=wood('porch',(.34,.25,.16),1,.8)
        for i in range(20):O.append(box((.14,D,.04),(W/2+.25+i*.15,0,.42),pd,bev=.005))
        for yy in(-D/2+.2,D/2-.2):O.append(tube([(W/2+3.1,yy,0),(W/2+3.1,yy,2.6)],[.09,.09],lg,8))
        O.append(box((3.4,D+.6,.06),(W/2+1.6,0,2.65),rf,(0,-.12,0),bev=.01))
    e=join(O,'cabin');e.location=(x,y,hz(x,y)-.1);e.rotation_euler[2]=rot;return e
def chair(x,y,rot,c):
    """an Adirondack chair facing the lake"""
    m=paint(f'adk{int(c[0]*100)}',c);O=[]
    for i in range(6):O.append(box((.085,.55,.02),(-.24+i*.095,.0,.36),m,(.12,0,0),bev=.004))
    for i in range(7):a=(i-3)*.07;O.append(box((.085,.02,.85),(math.sin(a)*.5-.0,-.33-.05,.75),m,(-.35,a*.3,0),bev=.004))
    for s in(-1,1):O.append(box((.12,.75,.02),(s*.36,.05,.58),m,bev=.004));O.append(box((.05,.05,.58),(s*.33,.35,.29),m,bev=.004));O.append(box((.05,.9,.05),(s*.30,-.05,.30),m,(-.25,0,0),bev=.004))
    e=join(O,'chair');e.location=(x,y,hz(x,y));e.rotation_euler[2]=rot
def loon(x,y,rot):
    """a loon on the water: black head, checkered back, a dagger bill"""
    m=M('loon',(.02,.02,.022),.35);n=N(m);v=n.co();ch=n.n('TexChecker');ch.inputs['Scale'].default_value=60;ch.inputs['Color1'].default_value=(.02,.02,.022,1);ch.inputs['Color2'].default_value=(.7,.7,.7,1);n.l(v,ch.inputs[0]);gp=n.n('NewGeometry');sp=n.n('SeparateXYZ');n.l(gp.outputs['Position'],sp.inputs[0]);mr=n.n('MapRange');n.l(sp.outputs['Z'],mr.inputs[0]);mr.inputs[1].default_value=.10;mr.inputs[2].default_value=.13;mx=n.n('MixRGB');n.l(mr.outputs[0],mx.inputs[0]);n.l(ch.outputs['Color'],mx.inputs[1]);mx.inputs[2].default_value=(.02,.02,.022,1);n.l(mx.outputs[0],n.b.inputs[0])
    v_,f_=ball(1,24,14);O=[mesh('lb',[(p[0]*.13,p[1]*.40,p[2]*.10+.04) for p in v_],f_,m,True),tube([(0,.26,.08),(0,.32,.22),(0,.36,.27)],[.055,.045,.05],m,14),mesh('lh',[(p[0]*.055,p[1]*.075,p[2]*.055) for p in v_],f_,m,True,loc=(0,.38,.28)),tube([(0,.44,.28),(0,.54,.265)],[.012,.002],M('bill',(.03,.03,.03),.3),8)]
    e=join(O,'loon');e.location=(x,y,-.02);e.rotation_euler[2]=rot;LIVE.append((e,rot))
def pontoon(x,y,rot):
    w=M('alu2',(.70,.71,.72),.3,Metallic=1);O=[]
    for s in(-1,1):O.append(tube([(s*1.0,-3.4,.15),(s*1.0,-3.2,.25),(s*1.0,3.2,.25),(s*1.0,3.5,.32)],[.05,.30,.30,.08],w,16))
    O.append(box((2.5,7,.08),(0,0,.60),M('carpet',(.25,.22,.18),.95),bev=.01));O.append(box((2.5,7,.5),(0,0,.85),paint('fenceb',(.82,.80,.76)),bev=.02))
    O.append(box((2.4,3,.05),(0,.5,2.2),cloth('bimini',(.10,.18,.40))));e=join(O,'pontoon');e.location=(x,y,0);e.rotation_euler[2]=rot
def shore():
    xs=dock();cabin(-50,14,0,True,0)
    chair(-33.5,-3.5,math.radians(-80),(.70,.14,.08));chair(-33.8,-1.8,math.radians(-100),(.12,.35,.55))
    loon(9,15,1.8)
    pad=M('pad',(.05,.14,.03),.5);r=random.Random(3)
    for k in range(26):px,py=-27+r.uniform(-3,3),-12+r.uniform(-6,6);mesh('pad',[(px+.18*math.cos(a)*(1 if a<5.9 else .0),py+.18*math.sin(a)*(1 if a<5.9 else .0),.004) for a in[2*pi*j/16 for j in range(16)]],[tuple(range(16))],pad)
    pontoon(280,40,.6);r=random.Random(9)
    for k,(a,dd) in enumerate(((.3,8),(.9,9),(1.5,10),(2.2,9),(2.9,8),(3.6,7),(4.4,9),(5.2,8))):
        cx,cy=LC[0]+LA*1.08*math.cos(a),LC[1]+LB*1.08*math.sin(a)
        for _ in range(30):
            if sd(cx,cy)<dd:cx+=(cx-LC[0])*.02;cy+=(cy-LC[1])*.02
        cabin(cx,cy,math.atan2(LC[1]-cy,LC[0]-cx)-pi/2+pi/2,False,k+1)

# ---------- you (kept from the dive episode, posed for sitting)
def you():
    sk=skin();bs=cloth('trunks',(.03,.06,.16));n=N(bs);v=n.co();n.l(n.ramp(n.noise(v,9,4),(.3,(.02,.04,.12)),(.7,(.04,.07,.19))),n.b.inputs[0]);rg=cloth('rash',(.07,.30,.36));cf=cloth('rashcuff',(.80,.78,.72))
    # hang: legs either side of the small duck, feet in the water. flat: sitting with legs along its broad back
    P={'hang':[((.09,0,-.63),(.10,.24,-.70),(.11,.30,-1.10),-25)]*2,'flat':[((.09,0,-.63),(.11,.32,-.71),(.11,.64,-.82),55)]*2}
    G=[];lib.UP[0]=Vector((0,1,.45))
    for nm,ps in P.items():
        b=set(S().objects)
        for s,(a,k,c,pt) in zip((-1,1),ps):
            f=lambda p:(s*p[0],p[1],p[2]);bleg(f(a),f(k),f(c),s,bs,.50);d=(Vector(f(c))-Vector(f(k))).normalized();hl=Vector(f(c))+d*.045;sockfoot(hl+Vector((0,-.012,0)),(math.radians(pt),0,-s*.10),s,cloth('aqua',(.015,.015,.02)),M('aquasole',(.10,.10,.11),.7));tube([Vector(f(c))-d*.03,Vector(f(c))+d*.02,hl+d*.0,hl+d*.02],[.036,.034,.033,.031],sk,20)
        G.append(join([o for o in S().objects if o not in b and not o.parent],nm))
    L=G[0];L.shape_key_add(name='hang')
    import numpy as np
    for o in G[1:]:
        assert len(o.data.vertices)==len(L.data.vertices),(len(o.data.vertices),len(L.data.vertices));c=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',c);k=L.shape_key_add(name=o.name);k.data.foreach_set('co',c);bpy.data.objects.remove(o)
    lib.UP[0]=Vector((0,0,1));A=[]
    for s in(-1,1):
        b=set(S().objects);W=Vector((s*.19,.04,-.60));E=Vector((s*.27,-.06,-.40));Sh=Vector((s*.20,-.06,-.22));Q=spline([Sh,Sh.lerp(E,.5),E,E.lerp(W,.5),W],10);tube(Q,[mix3(i/(len(Q)-1),[(0,.062),(.5,.050),(1,.036)]) for i in range(len(Q))],rg,44,lambda i,a:.10*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*5,math.sin(a)*1.3,i*.22)))*3))**2+.03*noise.noise((math.cos(a),math.sin(a),i*.12)),'sl',1);d=(W-E).normalized();tube([W-d*.004,W+d*.004,W+d*.03,W+d*.038],[.033,.0345,.033,.030],cf,32,lambda i,a:.02*math.sin(a*26));tube([W+d*.03,W+d*.075],[.028,.026],sk,20);h_=hand(W+d*.150,(math.asin(d.z)+.06,s*.45,math.atan2(-d.x,d.y)),s,.55);h_.scale=(.86,.90,.86);o=join([o for o in S().objects if o not in b and not o.parent],f'arm{s}');A.append(o)
    v,f=ball(1,24,16);sh=mesh('bodyshadow',[(p[0]*.085,p[1]*.10-.10,p[2]*.12+.05) for p in v],f,rg,True);sh.visible_camera=False
    wv=lambda x,y,z:.006*noise.noise((x*16,y*16,z*11))+.004*noise.noise((x*40,y*40,z*30))
    def ring(z,wd,dp,y,k=48):return [((wd+wv(math.cos(q),math.sin(q),z))*math.cos(q),y+(dp+wv(math.cos(q)+3,math.sin(q),z))*math.sin(q),z) for q in[2*pi*j/k for j in range(k)]]
    BD=[loft([ring(*q) for q in((-.30,.118,.062,-.120),(-.36,.124,.066,-.112),(-.44,.126,.068,-.104),(-.52,.127,.069,-.098),(-.58,.131,.072,-.090),(-.625,.136,.076,-.082),(-.655,.138,.078,-.078))],rg,'belly',True,2),loft([ring(*q,96) for q in((-.640,.140,.080,-.078),(-.655,.143,.083,-.077),(-.672,.143,.083,-.076),(-.680,.138,.078,-.075))],cf,'hem',False,1),loft([ring(-.67,.142,.082,-.07),ring(-.73,.148,.088,-.04),ring(-.725,.12,.08,.0)],bs,'seat',True,1)]
    root=link(bpy.data.objects.new('YOU',None));BODY.extend(BD)
    for o in[L,sh]+A+BD:o.parent=root
    return root,L,A
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.04;c.clip_end=3e6;return C
BODY=[]
def pose(t,root,L,A,C,swallow=None):
    """put everything where it is at time t, world metres"""
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw))
    tp=plan.press(t);kb=L.data.shape_keys.key_blocks;kb['flat'].value=plan.flat(t)
    root.location=(0,plan.YS,plan.h(t)+plan.EYE);w_=plan.es((abs(yw)-50)/40);bd=yw*w_+max(-35,min(35,.45*yw))*(1-w_)
    root.rotation_euler=(.02*math.sin(t*1.3)+.06*tp,.015*math.sin(t*1.7),math.radians(bd))
    L.rotation_euler=(0,0,-math.radians(bd))
    for s_,o in zip((-1,1),A):o.rotation_euler=(-.03+.02*math.sin(t*1.9+s_)+.10*tp,.02*math.sin(t*1.4+s_*2),0);o.location=(0,0,-.03*tp)
    sc=plan.s(t)
    for o in SUBS:o.scale=(sc,sc,sc)
    for i,(o,a) in enumerate(LIVE):o.rotation_euler=(.01*math.sin(t*1.5+i),.01*math.sin(t*1.1+2*i),a+.05*math.sin(t*.7+i))
    D=bpy.data.objects.get('Dad')
    if D:D.rotation_euler=(.006*math.sin(t*1.6),.008*math.sin(t*1.3),DADROT[0]+.04*math.sin(t*.9)+.02*math.sin(t*3.3))
    for o in JET:o.location=(JX(t),2000,10668)
def JX(t):return 260*(t-plan.lines[13]-.7)
KIDS=[]