"""our kitchen, and the fridge that gets ten times bigger inside every time it is opened: 1, 10, 100 and 1,000 times.
The kitchen, the door and the milk in the door never change. The inside is built at its real size round the point plan P
and scaled about it, behind the wall, so it is only ever seen through the doorway.
You stand at plan.STAND facing +y; Dad waits at the island to your left with his cereal."""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan,facts
import numpy as np
from mathutils import Quaternion,Matrix
LIVE=[];ERA=[];BODY=[];FLK=[];GRIP=[];DOOR=[];INS=[];ILIGHT=[]
P=Vector((0,.02,1.083))                 # the inside grows about this point: the front edge of the egg shelf, on the wall plane
OX0,OX1,OZ0,OZ1=-.33,.33,.20,1.75        # the doorway
FD=facts.DEPTH0                          # inside depth, front plane to back wall
HINGE=Vector((.38,-.014,0))
HANDLE=Vector((-.69,-.125,1.10))         # in the door's own frame (the door is built along +x, then mirrored: it hangs on the right)

def bleg(hip,knee,ankle,side,shorts,cut):
    """a bare leg in shorts: loose shorts down to cut (0..1 along the leg), skin below"""
    P=spline([hip,Vector(hip).lerp(Vector(knee),.5),knee,Vector(knee).lerp(Vector(ankle),.5),ankle],16);n=len(P)
    def rad(t):return mix3(t,[(0,.074),(.25,.064),(.45,.050),(.55,.047),(.72,.044),(.9,.036),(1,.036)])
    k=int(cut*(n-1))
    tube(P[:k+2],[rad(i/(n-1))*.95+.003 for i in range(k+2)],shorts,40,lambda i,a:.06*noise.noise((math.cos(a)*1.6+side*3,math.sin(a)*1.6,i*.4)),'shorts',1)
    tube(P[k-2:],[rad((i+k-2)/(n-1)) for i in range(n-k+2)],skin(),32,lambda i,a:.015*noise.noise((math.cos(a),math.sin(a),i*.2)),'shin',1)
def dad(loc,rot,look=0,shirt=(.16,.20,.12),shorts=None,cap=(.05,.05,.06),hair=(.045,.028,.018)):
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
    hr=hairm(hair);mesh('hr',[(p[0]*.083,p[1]*.101-.004,p[2]*.112) for p in v_],[q for q in f_ if all(v_[i][1]<.12 and v_[i][2]>-.62 for i in q)],hr,True,loc=hc)
    for s in(-1,1):mesh('ear',[(p[0]*.012+s*.083,p[1]*.022,p[2]*.034-.005) for p in v_],f_,skin(),True,loc=hc)
    if cap:
        cp=cloth('cap%d'%int(cap[0]*100),cap);mesh('cap',[(p[0]*.090,p[1]*.108,p[2]*.100+.020) for p in v_],[q for q in f_ if all(v_[i][2]>.12 for i in q)],cp,True,loc=hc);br=[]
        for r0,y in((.085,.02),(.088,.07)):pass
        m=mesh('brim',[(math.cos(a)*r_*.088,.045+math.sin(a)*q_,.036-.02*(q_>.12)-.012*abs(math.cos(a))) for r_,q_ in((1,.06),(.95,.15)) for a in[pi*j/14 for j in range(15)]],[(j,j+1,16+j,15+j) for j in range(14)],cp,True,loc=hc);q=m.modifiers.new('s','SOLIDIFY');q.thickness=.005
    for s in(-1,1):
        A,B,C_=Vector((s*.20,.055,1.36)),Vector((s*.285,.09,1.09)),Vector((s*.17,.34,1.02 if s>0 else 1.05));Q=spline([A,A.lerp(B,.5),B,B.lerp(C_,.55),C_],9);tube(Q,[mix3(i/(len(Q)-1),[(0,.068),(.5,.050),(1,.038)]) for i in range(len(Q))],pl,28,lambda i,a:.10*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*4,math.sin(a)*1.3,i*.3)))*3))**2,'arm',1);d=(C_-B).normalized();lib.UP[0]=Vector((0,1,.3));h=hand(C_+d*.10,(math.asin(d.z),0,math.atan2(-d.x,d.y)),s,.9);h.scale=(1.18,)*3
    for o in set(S().objects)-bf:
        if not o.parent and o is not e:o.parent=e
    e.location=loc;e.rotation_euler=(0,0,rot);lib.UP[0]=Vector((0,0,1));bpy.context.view_layer.update();j=join([e],'Dad');import numpy as np;c=np.empty(len(j.data.vertices)*3,np.float32);j.data.vertices.foreach_get('co',c);j.data.vertices.foreach_set('co',(c.reshape(-1,3)-np.array(loc,np.float32)).ravel());j.location=loc;return j

def hairm(c):
    n_='hair%d%d'%(int(c[0]*100),int(c[2]*100))
    if n_ in lib._LIB:return lib._LIB[n_]
    m=M(n_,c,.55,Sheen_Weight=.4);n=N(m);v=n.co(sc=(1,1,4));a=n.noise(v,160,6,.7);n.l(n.ramp(a,(.3,dk(c,.7)),(.7,dk(c,1.25))),n.b.inputs[0]);n.l(n.bump(a,.002,.8),n.b.inputs['Normal']);return m
def lathe(prof,m,seg=32,loc=(0,0,0),name='lathe'):
    """turn a profile of (radius, z) round the z axis"""
    o=loft([[(r*math.cos(2*pi*j/seg),r*math.sin(2*pi*j/seg),z) for j in range(seg)] for r,z in prof],m,name,True);o.location=loc;return o
def flat(x0,x1,y0,y1,z,m,name='f'):return mesh(name,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],m)
# ---------- materials
def steel():
    if 'steel' in lib._LIB:return lib._LIB['steel']
    m=M('steel',(.70,.71,.72),.40,Metallic=1.0,Anisotropic=.5);n=N(m);v=n.co(sc=(260,260,1.5));a=n.noise(v,6,6,.7);b=n.noise(n.co(),3,6,.6)
    n.l(n.ramp(a,(.3,(.36,)*3),(.7,(.50,)*3)),n.b.inputs['Roughness']);n.l(n.ramp(b,(.3,(.66,.67,.68)),(.7,(.76,.77,.78))),n.b.inputs[0]);n.l(n.bump(a,.0004,.2),n.b.inputs['Normal']);return m
def liner():
    if 'liner' in lib._LIB:return lib._LIB['liner']
    m=M('liner',(.90,.91,.92),.30,Specular_IOR_Level=.45);n=N(m);v=n.co();p=n.noise(v,420,2);d=n.noise(v,6,6,.6)
    n.l(n.ramp(d,(.3,(.86,.875,.89)),(.7,(.92,.93,.935))),n.b.inputs[0]);n.l(n.ramp(n.noise(v,30,4),(.3,(.22,)*3),(.7,(.36,)*3)),n.b.inputs['Roughness']);n.l(n.bump(p,.0003,.25),n.b.inputs['Normal']);return m
def glass(name='glass',c=(.93,.98,.96),r=.02):
    if name in lib._LIB:return lib._LIB[name]
    return M(name,c,r,Transmission_Weight=1.0,IOR=1.5)
def rubber():return M('rubber',(.10,.10,.11),.7)
def solid(name,c,r=.4,bumpsc=300,bd=.0004,**k):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,r,**k);n=N(m);v=n.co();a=n.noise(v,8,5,.6);p=n.noise(v,bumpsc,3)
    n.l(n.ramp(a,(.3,dk(c,.9)),(.7,dk(c,1.05))),n.b.inputs[0]);n.l(n.bump(p,bd,.3),n.b.inputs['Normal']);return m
def eggm():
    if 'egg' in lib._LIB:return lib._LIB['egg']
    c=(.90,.86,.78);m=M('egg',c,.55,Subsurface_Weight=.15,Subsurface_Scale=.004);n=N(m);v=n.co();a=n.noise(v,900,3);s=n.noise(v,260,2)
    n.l(n.tint(n.ramp(s,(.62,c),(.72,dk(c,.85))),.04),n.b.inputs[0]);n.l(n.bump(a,.00015,.5),n.b.inputs['Normal']);return m
def pulp():
    if 'pulp' in lib._LIB:return lib._LIB['pulp']
    c=(.60,.58,.53);m=M('pulp',c,.95);n=N(m);v=n.co();a=n.noise(v,700,4,.7);b=n.noise(v,40,4)
    n.l(n.ramp(b,(.3,dk(c,.85)),(.7,dk(c,1.06))),n.b.inputs[0]);n.l(n.bump(a,.0006,.7),n.b.inputs['Normal']);return m
def label(name,c1,c2,band=(.35,.65)):
    """paper label: one colour with a band of another across its middle (object Generated z)"""
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c1,.6);n=N(m);g=n.n('TexCoord');x=n.n('SeparateXYZ');n.l(g.outputs['Generated'],x.inputs[0])
    n.l(n.ramp(x.outputs[2],(band[0]-.001,c1),(band[0],c2),(band[1],c2),(band[1]+.001,c1)),n.b.inputs[0]);return m
def floorm():
    if 'floor' in lib._LIB:return lib._LIB['floor']
    c=(.40,.26,.15);m=M('floor',c,.45);n=N(m);v=n.co();b=n.n('TexBrick');b.inputs['Scale'].default_value=1.0;b.inputs['Mortar Size'].default_value=.0015;b.inputs['Brick Width'].default_value=1.2;b.inputs['Row Height'].default_value=.14;b.offset=.37;b.inputs['Color1'].default_value=(*c,1);b.inputs['Color2'].default_value=(*dk(c,.75),1);b.inputs['Mortar'].default_value=(.05,.03,.02,1);n.l(v,b.inputs['Vector'])
    g=n.noise(n.co(sc=(18,1.2,18)),2.5,9,.68);mx=n.n('MixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.l(b.outputs['Color'],mx.inputs[1]);n.l(n.ramp(g,(.3,(.62,)*3),(.7,(1.2,)*3)),mx.inputs[2]);n.l(mx.outputs[0],n.b.inputs[0])
    n.l(n.bump(b.outputs['Fac'],.001,.6,n.bump(g,.0015,.3)),n.b.inputs['Normal']);n.l(n.ramp(n.noise(v,5,4),(.3,(.32,)*3),(.7,(.5,)*3)),n.b.inputs['Roughness']);return m
def tiles():
    if 'tiles' in lib._LIB:return lib._LIB['tiles']
    c=(.88,.88,.86);m=M('tiles',c,.12);n=N(m);v=n.co(k='Object',sc=(1,1,1));b=n.n('TexBrick');b.inputs['Scale'].default_value=1.0;b.inputs['Mortar Size'].default_value=.003;b.inputs['Brick Width'].default_value=.15;b.inputs['Row Height'].default_value=.075;b.inputs['Color1'].default_value=(*c,1);b.inputs['Color2'].default_value=(*dk(c,.94),1);b.inputs['Mortar'].default_value=(.55,.54,.50,1)
    mp=n.n('Mapping');n.l(n.n('TexCoord').outputs['Object'],mp.inputs[0]);mp.inputs['Rotation'].default_value=(pi/2,0,0);n.l(mp.outputs[0],b.inputs['Vector']);n.l(b.outputs['Color'],n.b.inputs[0]);n.l(n.bump(b.outputs['Fac'],.002,-.8),n.b.inputs['Normal']);return m
def quartz():
    if 'quartz' in lib._LIB:return lib._LIB['quartz']
    c=(.80,.79,.77);m=M('quartz',c,.18);n=N(m);v=n.co();a=n.noise(v,3,9,.7);b=n.noise(v,90,3)
    n.l(n.ramp(a,(.45,c),(.5,(.55,.55,.55)),(.53,c)),n.b.inputs[0]);n.l(n.bump(b,.0003,.2),n.b.inputs['Normal']);return m
def emit(name,c,k):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.3);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=k;return m
# ---------- things in the fridge, at their real size
def egg(loc,rot):
    L,Wd=facts.EGG;prof=[]
    for i in range(25):
        u=i/24;q=math.cos(pi*(1-u));z=L/2*q;r=Wd/2*math.sqrt(max(0,1-q*q))*(1+.09*q);prof.append((max(r,1e-4),z))
    o=lathe(prof,eggm(),24,loc,'egg');o.rotation_euler=rot;o.data.shade_smooth();o.modifiers.new('s','SUBSURF').render_levels=1;return o
def wrapped(word,size,cx,cy,z0,r,a0,c):
    """raised lettering laid round a bottle of radius r, centred at angle a0 from -y"""
    cu=bpy.data.curves.new('wt','FONT');cu.body=word;cu.size=size;cu.align_x='CENTER';cu.align_y='CENTER';cu.extrude=.00025;t=link(bpy.data.objects.new('wt',cu));t.data.materials.append(M('ink%d'%int(c[0]*100),c,.45));t.rotation_euler=(pi/2,0,0)
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(t.evaluated_get(dg));mw=t.matrix_world.copy();bpy.data.objects.remove(t);me.transform(mw);j=link(bpy.data.objects.new('word',me));v=np.empty(len(j.data.vertices)*3,np.float32);j.data.vertices.foreach_get('co',v);v=v.reshape(-1,3);a=v[:,0]/r+a0;rr=r-v[:,1]
    v2=np.stack([cx+rr*np.sin(a),cy-rr*np.cos(a),z0+v[:,2]],1);j.data.vertices.foreach_set('co',v2.astype(np.float32).ravel());j.data.update();return [j]
def eggtray(x0,y0,z):
    """a pulp tray of twelve eggs, 2 rows of 6, long side along x"""
    O=[];m=pulp()
    O.append(box((.31,.108,.012),(x0+.155,y0+.054,z+.006),m,bev=.004,name='tray'))
    for i in range(6):
        for j in range(2):
            cx,cy=x0+.027+i*.051,y0+.028+j*.052
            O.append(lathe([(.017,z+.010),(.022,z+.022),(.024,z+.030),(.0225,z+.033),(.015,z+.020),(.011,z+.011)],m,20,(cx,cy,0),'cup'))
            if not(i==4 and j==1):O.append(egg((cx+R.uniform(-.002,.002),cy,z+.012+facts.EGG[0]/2*.98),(R.uniform(-.12,.12),R.uniform(-.12,.12),R.uniform(0,6))))
    return O
def ketchup(x,y,z):
    H=facts.KETCHUP;rd=solid('kred',(.42,.025,.02),.2,600,.0002,Specular_IOR_Level=.6)
    prof=[(.001,z),(.030,z+.002),(.034,z+.012),(.036,z+.05),(.036,z+.12),(.034,z+.15),(.028,z+.168),(.019,z+.178),(.017,z+.180)]
    O=[lathe(prof,rd,40,(x,y,0),'bottle')];O[0].modifiers.new('s','SUBSURF').render_levels=1;O[0].data.shade_smooth()
    lb=label('klab',(.90,.86,.74),(.62,.06,.04),(.08,.30));O.append(lathe([(.0365,z+.045),(.0368,z+.06),(.0368,z+.12),(.0365,z+.13)],lb,40,(x,y,0),'lab'))
    cp=solid('cap',(.88,.87,.84),.35);O.append(lathe([(.018,z+.178),(.021,z+.180),(.021,z+.195),(.019,z+H-.004),(.008,z+H),(.001,z+H)],cp,32,(x,y,0),'cap'))
    for o in O[1:]:o.data.shade_smooth()
    O+=wrapped('KETCHUP',.019,x,y,z+.098,.0372,-.65,(.50,.04,.03))+wrapped('TOMATO',.009,x,y,z+.122,.0372,-.65,(.20,.30,.10))
    return O
def jar(x,y,z):
    O=[lathe([(.001,z),(.032,z+.001),(.034,z+.01),(.034,z+.085),(.030,z+.095),(.030,z+.101)],glass('jarg',(.95,.97,.95)),36,(x,y,0),'jar')];O[0].modifiers.new('s','SOLIDIFY').thickness=.0025;O[0].data.shade_smooth()
    O.append(lathe([(.001,z+.003),(.031,z+.003),(.031,z+.07),(.020,z+.072),(.001,z+.072)],solid('jam',(.20,.015,.05),.15,200,.002),36,(x,y,0),'jam'))
    m=M('lid',(.5,.05,.05),.4);n=N(m);ch=n.n('TexChecker');ch.inputs['Scale'].default_value=40;ch.inputs['Color1'].default_value=(.55,.04,.04,1);ch.inputs['Color2'].default_value=(.85,.83,.78,1);n.l(n.co(),ch.inputs['Vector']);n.l(ch.outputs[0],n.b.inputs[0])
    O.append(lathe([(.001,z+.112),(.036,z+.112),(.037,z+.108),(.037,z+.096),(.034,z+.095)],m,36,(x,y,0),'lid'));O[-1].data.shade_smooth();return O
def lemon(x,y,z):
    v,f=ball(1,32,20);c=(.86,.68,.06);m=solid('lemon',c,.32,900,.0004)
    o=mesh('lemon',[(p[0]*.034*(1+.25*max(0,abs(p[0]))**8),p[1]*.026,p[2]*.026) for p in v],f,m,True,loc=(x,y,z+.025));o.rotation_euler=(0,0,.5);return [o]
def butter(x,y,z):
    w=solid('dish',(.90,.90,.88),.15,300,.0002);O=[box((.20,.10,.012),(x,y,z+.006),w,bev=.004,name='dish')]
    O.append(box((.13,.045,.040),(x,y,z+.032),solid('butter',(.93,.80,.42),.45,200,.0006,Subsurface_Weight=.2,Subsurface_Scale=.01),bev=.004,name='butter'));return O
def tub(x,y,z,c=(.10,.25,.55)):
    O=[box((.17,.12,.07),(x,y,z+.035),solid('tubw',(.82,.83,.82),.35,300,.0002),bev=.012,name='tub')];O.append(box((.175,.125,.012),(x,y,z+.074),solid('lid%d'%int(c[2]*100),c,.4),bev=.005,name='tlid'));return O
def yogurt(x,y,z,c):
    O=[lathe([(.001,z),(.027,z),(.034,z+.07),(.036,z+.072),(.001,z+.072)],solid('yog',(.90,.89,.85),.4),28,(x,y,0),'yog')]
    O.append(lathe([(.001,z+.0722),(.036,z+.0722),(.0365,z+.0735),(.001,z+.0735)],M('foil%d'%int(c[0]*100),c,.25,Metallic=.8),28,(x,y,0),'foil'));return O
def can(x,y,z,c):
    al=M('alu',(.72,.72,.74),.22,Metallic=1);O=[lathe([(.001,z),(.026,z+.002),(.033,z+.012),(.033,z+.105),(.027,z+.120),(.027,z+.123),(.001,z+.123)],al,32,(x,y,0),'canal')]
    O.append(lathe([(.0332,z+.016),(.0333,z+.10)],label('can%d'%int(c[0]*100),c,(.92,.9,.85),(.45,.55)),32,(x,y,0),'canp'));return O
def cheese(x,y,z):return [box((.12,.07,.045),(x,y,z+.0225),solid('cheese',(.93,.62,.15),.4,300,.0005,Subsurface_Weight=.2,Subsurface_Scale=.01),bev=.003,name='cheese')]
def jug(x,y,z):
    """a jug of orange juice with a handle"""
    O=[box((.10,.10,.23),(x,y,z+.115),solid('jug',(.95,.55,.08),.25,300,.0002,Specular_IOR_Level=.6),bev=.02,name='jug')];O.append(lathe([(.001,z+.23),(.02,z+.23),(.02,z+.255),(.001,z+.255)],solid('jcap',(.10,.45,.12),.4),20,(x,y,0),'jcap'));return O
def milk(x,y,z):
    """a half-gallon gable-top carton: 95 mm square, 245 mm to the top of its fin"""
    w=.0475;m=label('milkm',(.93,.93,.91),(.12,.30,.72),(.22,.52));b=mesh('carton',[(sx*w,sy*w,z+zz) for zz in(0,.19) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]+[(-w,0,z+.235),(w,0,z+.235)],[(0,3,2,1),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,9,8),(6,7,8,9),(5,6,9),(7,4,8)],m,loc=(x,y,0))
    bb=b.modifiers.new('b','BEVEL');bb.width=.002;bb.segments=2
    fin=box((.095,.006,.012),(x,y,z+.240),solid('fin',(.93,.93,.91),.6),bev=.001,name='fin');O=[b,fin]
    return O
def milktext(x,y,z,parent):
    """the word MILK on all four sides of the carton, in the door's frame"""
    w=.0475
    for k in range(4):
        a=k*pi/2;cu=bpy.data.curves.new('mt','FONT');cu.body='MILK';cu.size=.034;cu.align_x='CENTER';cu.align_y='CENTER';cu.extrude=.0003;t=link(bpy.data.objects.new('mt',cu));t.data.materials.append(M('milkink',(.04,.12,.45),.5))
        t.location=(x+(w+.0005)*math.cos(a),y+(w+.0005)*math.sin(a),z+.155);t.rotation_euler=(pi/2,0,a+pi/2);t.parent=parent
        cu2=bpy.data.curves.new('mt2','FONT');cu2.body='FRESH';cu2.size=.014;cu2.align_x='CENTER';cu2.align_y='CENTER';cu2.extrude=.0003;t2=link(bpy.data.objects.new('mt2',cu2));t2.data.materials.append(M('milkink2',(.92,.93,.95),.5))
        t2.location=(x+(w+.0005)*math.cos(a),y+(w+.0005)*math.sin(a),z+.098);t2.rotation_euler=(pi/2,0,a+pi/2);t2.parent=parent
# ---------- the inside: liner, shelves, light, and what is on the shelves
def inside():
    e=link(bpy.data.objects.new('INSIDE',None));e.location=P;bf=set(S().objects);ln=liner()
    x0,x1,y0,y1,z0,z1=OX0,OX1,.02,.02+FD,OZ0,OZ1
    v=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
    bx=mesh('liner',v,[(0,1,2,3),(4,7,6,5),(0,3,7,4),(1,5,6,2),(3,2,6,7)],ln);b=bx.modifiers.new('b','BEVEL');b.width=.025;b.segments=4
    # back: the air duct panel with slots, and shelf rails on both side walls
    box((.20,.018,1.2),(0,y1-.009,.95),ln,bev=.006,name='duct')
    for k in range(7):box((.12,.006,.008),(0,y1-.019,1.35-k*.09+.6*0),M('slot',(.06,.06,.07),.6),bev=0,name='slot')
    for zz in(.60,.70,.80,.90,1.00,1.17,1.27,1.37,1.52,1.62):
        for s in(-1,1):box((.008,FD-.10,.008),(s*(x1-.004),y0+.08+(FD-.10)/2,zz),ln,bev=.003,name='rail')
    # shelves: thin glass with a white front trim
    gl=glass();tr=solid('trim',(.86,.87,.87),.3,300,.0002)
    for zz in(.62,1.075,1.45):
        box((x1-x0-.016,FD-.13,.006),(0,y0+.11+(FD-.13)/2,zz+.002),gl,bev=.001,name='shelf');box((x1-x0-.010,.022,.026),(0,y0+.11+.011,zz),tr,bev=.004,name='strim')
        for s in(-1,1):box((.012,FD-.13,.014),(s*(x1-.012),y0+.11+(FD-.13)/2,zz),tr,bev=.003,name='sside')
    # crisper drawers below the bottom shelf: frosted white tubs with a grey grip
    for s in(-1,1):box((.30,FD-.12,.24),(s*.162,y0+.10+(FD-.12)/2,.33),solid('crisp',(.80,.83,.84),.25,300,.0002),bev=.012,name='crisp');box((.16,.012,.022),(s*.162,y0+.095,.41),M('grip',(.45,.47,.48),.4),bev=.004,name='grip')
    box((x1-x0-.01,FD-.10,.012),(0,y0+.09+(FD-.10)/2,.463),tr,bev=.004,name='ccover')
    # the light: a strip across the top front and a soft panel
    box((.40,.04,.008),(0,y0+.07,z1-.006),emit('led',(.93,.97,1.0),22),bev=.002,name='led')
    for s in(-1,1):box((.006,.03,.9),(s*(x1-.006),y0+.05,1.15),emit('led',(.93,.97,1.0),22),bev=.002,name='ledside')
    # the egg shelf (z 1.081 top): eggs at the front, the ketchup further back, jam, butter, a lemon, leftovers
    zs=1.081;eggtray(-.29,.145,zs);ketchup(.15,.37,zs);jar(-.13,.44,zs);butter(.16,.19,zs);lemon(.025,.21,zs);tub(-.19,.55,zs);tub(.12,.55,zs,(.55,.10,.08))
    # top shelf (1.456): yogurts, cheese
    zt=1.456
    for i,c in enumerate(((.75,.12,.15),(.85,.65,.10),(.20,.40,.75))):yogurt(-.22+i*.08,.22,zt,c)
    cheese(.12,.25,zt);tub(.05,.50,zt,(.15,.45,.20))
    # bottom shelf (.626): cans, the orange juice
    zb=.626
    for i,c in enumerate(((.70,.05,.06),(.70,.05,.06),(.05,.40,.40),(.05,.40,.40))):can(-.25+i*.072,.24,zb,c)
    jug(.18,.30,zb)
    O=[o for o in S().objects if o not in bf and not o.parent]
    for o in O:
        mw=o.matrix_world.copy();o.parent=e;o.matrix_parent_inverse=Matrix.Translation(-P)
    lt=bpy.data.lights.new('il','AREA');lt.shape='RECTANGLE';lt.size=.45;lt.size_y=.30;lt.color=(.92,.96,1.0);lt.energy=11;L_=link(bpy.data.objects.new('il',lt));L_.location=Vector((0,.34,1.70))-P;L_.parent=e;ILIGHT.append((lt,11.0))
    INS.append(e);return e
# ---------- the door, on its hinge
def door():
    h=link(bpy.data.objects.new('DOOR',None));h.location=HINGE;bf=set(S().objects);st=steel();ln=liner()
    box((.76,.07,1.79),(.38,-.035,.955),st,bev=.008,name='panel')
    box((.68,.035,1.50),(.38,.0175,.97),ln,bev=.010,name='inliner')
    gk=[(.012,0,.075),(.748,0,.075),(.748,0,1.835),(.012,0,1.835)];P_=[]
    for a,b in zip(gk,gk[1:]+gk[:1]):
        for k in range(12):P_.append(Vector(a).lerp(Vector(b),k/12))
    P_.append(P_[0]);tube(P_,[.010]*len(P_),M('gasket',(.62,.63,.63),.55),10,None,'gasket')
    bn=solid('bin',(.85,.86,.86),.3,300,.0002)
    for zz in(.40,.80,1.22):
        box((.60,.085,.008),(.38,.035+.0425,zz),bn,bev=.003,name='binfloor');box((.60,.008,.10),(.38,.035+.085,zz+.05),bn,bev=.003,name='binlip')
        for s in(-1,1):box((.008,.085,.10),(.38+s*.296,.035+.0425,zz+.05),bn,bev=.003,name='binside')
    milk(.50,.078,1.224);mustard=solid('must',(.85,.62,.05),.3)
    o=lathe([(.001,.404),(.022,.405),(.023,.53),(.012,.55),(.006,.575),(.001,.58)],mustard,24,(.44,.078,0),'mustard');o.data.shade_smooth()
    o=lathe([(.001,.404),(.030,.405),(.031,.60),(.016,.64),(.014,.66),(.001,.66)],glass('bottle',(.80,.92,.85),.05),28,(.56,.078,0),'water');o.modifiers.new('s','SOLIDIFY').thickness=.002
    jug(.47,.078,.804)
    for i,c in enumerate(((.95,.85,.70),(.30,.10,.05),(.10,.30,.10))):
        o=lathe([(.001,1.224),(.025,1.225),(.026,1.33),(.014,1.36),(.012,1.38),(.001,1.38)],solid('sauce%d'%i,c,.25),24,(.14+i*.09,.078,0),'sauce');o.data.shade_smooth()
    # the handle: a steel bar on two posts
    for zz in(.78,1.42):tube([(-HANDLE.x,-.07,zz),(-HANDLE.x,-.125,zz)],[.010,.010],st,16)
    tube([(-HANDLE.x,HANDLE.y,.74),(-HANDLE.x,HANDLE.y,1.46)],[.0125,.0125],st,24,None,'bar')
    dm=M('drawing',(.95,.94,.90),.8);n=N(dm);w=n.n('TexWave');w.inputs['Scale'].default_value=3;w.inputs['Distortion'].default_value=9;w.inputs['Detail'].default_value=4;n.l(n.co('Generated'),w.inputs[0]);q=n.noise(n.co('Generated'),4,3)
    mx=n.n('MixRGB');mx.inputs[0].default_value=1;n.l(n.ramp(w.outputs[1],(.0,(.95,.94,.90)),(.60,(.95,.94,.90)),(.62,(.10,.35,.80)),(.70,(.95,.94,.90)),(.86,(.95,.94,.90)),(.88,(.85,.15,.10)),(.94,(.95,.94,.90))),mx.inputs[1]);n.l(n.ramp(q,(.0,(1,1,1)),(.72,(1,1,1)),(.74,(.95,.75,.10)),(.80,(1,1,1))),mx.inputs[2]);mx.blend_type='MULTIPLY';n.l(mx.outputs[0],n.b.inputs[0])
    pp=box((.215,.0006,.28),(.40,-.0705,1.32),dm,(0,0,.03),bev=0,name='paper')
    for xx,zz,c in((.33,1.44,(.85,.10,.08)),(.47,1.43,(.10,.40,.80)),(.31,1.21,(.95,.75,.10))):o=lathe([(.001,0),(.014,0),(.015,-.004),(.013,-.008),(.001,-.008)],solid('mag%d'%int(c[0]*100),c,.3),20,(xx,-.0712,zz),'magnet');o.rotation_euler=(-pi/2,0,0);o.data.shade_smooth()
    j=join([o for o in S().objects if o not in bf and not o.parent],'doorm')
    c=np.empty(len(j.data.vertices)*3,np.float32);j.data.vertices.foreach_get('co',c);c=c.reshape(-1,3);c[:,0]*=-1;j.data.vertices.foreach_set('co',c.ravel());j.data.flip_normals();j.data.update()
    j.parent=h;milktext(-.50,.078,1.224,h);DOOR.append(h);return h
# ---------- the kitchen
def kitchen():
    wp=paint('wallp',(.78,.74,.66),.3);cab=paint('cab',(.33,.41,.38),.3);br=M('brass',(.78,.58,.30),.28,Metallic=1);st=steel()
    flat(-3.4,2.9,-4.1,.02,0,floorm(),'floor');c_=flat(-3.4,2.9,-4.1,.02,2.5,paint('ceil',(.86,.85,.82),.2),'ceil')
    # the back wall, with the hole for the fridge
    for (a,b,c,d) in((-3.4,OX0-.05,0,2.5),(OX1+.05,2.9,0,2.5),(OX0-.05,OX1+.05,0,.05),(OX0-.05,OX1+.05,1.86,2.5)):box((b-a,.04,d-c),((a+b)/2,.02,(c+d)/2),wp,bev=0,name='wall')
    box((.06,.04,1.81),(OX0-.025,.02,.955),wp,bev=0,name='wall');box((.06,.04,1.81),(OX1+.025,.02,.955),wp,bev=0,name='wall')
    # behind the wall the inside's own front, closing it everywhere but the doorway
    big=4000
    for (a,b,c,d) in((-big,OX0,-big,big),(OX1,big,-big,big),(OX0,OX1,-big,OZ0),(OX0,OX1,OZ1,big)):mesh('ifront',[(a,.041,c),(b,.041,c),(b,.041,d),(a,.041,d)],[(0,1,2,3)],liner())
    box((3.5,.04,2.5),(-3.42,-2.0,1.25),wp,(0,0,pi/2),bev=0,name='lwall');box((3.5,.04,2.5),(2.92,-2.0,1.25),wp,(0,0,pi/2),bev=0,name='rwall')
    box((6.3,.04,2.5),(-.25,-4.1,1.25),wp,bev=0,name='fwall')
    # the fridge cabinet: steel frame round the doorway, a grille below, a cupboard above
    for (a,b,c,d) in((-.38,OX0,.05,1.86),(OX1,.38,.05,1.86),(OX0,OX1,1.75,1.86),(OX0,OX1,.05,OZ0)):box((b-a,.014,d-c),((a+b)/2,-.007,(c+d)/2),st,bev=.002,name='frame')
    for k in range(8):box((.62,.004,.006),(0,-.015,.07+k*.015),M('grille',(.05,.05,.05),.5),bev=0,name='grille')
    box((.82,.36,.50),(0,-.18,2.17),cab,bev=.004,name='above');box((.38,.02,.42),(-.20,-.37,2.17),cab,bev=.003,name='adoor');box((.38,.02,.42),(.20,-.37,2.17),cab,bev=.003,name='adoor')
        # right of the fridge: base cupboards, quartz top, a sink and tap, tiles, wall cupboards, a window in the side wall
    box((1.92,.60,.86),(1.91,-.30,.43),cab,bev=.004,name='base')
    for i in range(4):
        x=.95+i*.48;box((.46,.02,.62),(x+.23,-.61,.47),cab,bev=.004,name='cdoor');box((.36,.006,.50),(x+.23,-.621,.47),cab,bev=.003,name='panel');box((.46,.02,.14),(x+.23,-.61,.80),cab,bev=.004,name='drawer');tube([(x+.17,-.64,.80),(x+.29,-.64,.80)],[.006,.006],br,10)
    box((1.95,.64,.04),(1.91,-.32,.88),quartz(),bev=.004,name='top');box((1.95,.012,.53),(1.91,-.006,1.165),tiles(),bev=0,name='tiles')
    box((.56,.40,.02),(1.85,-.30,.902),M('sinkm',(.70,.70,.72),.25,Metallic=1),bev=.01,name='sink');box((.50,.34,.02),(1.85,-.30,.905),M('sinkin',(.18,.18,.19),.3,Metallic=1),bev=.01,name='sinkhole')
    tube(spline([(1.85,-.06,.90),(1.85,-.06,1.18),(1.85,-.16,1.25),(1.85,-.24,1.18)],8),[.014]*25,st,16,None,'tap')
    for i in range(4):
        x=.95+i*.48;box((.46,.33,.80),(x+.23,-.165,1.92),cab,bev=.004,name='wall cup');box((.36,.006,.68),(x+.23,-.333,1.92),cab,bev=.003,name='wpanel');tube([(x+.40,-.35,1.62),(x+.40,-.35,1.74)],[.006,.006],br,10)
    # things on the counter: a kettle, a bread board, a plant on the sill
    o=lathe([(.001,.90),(.09,.90),(.10,.96),(.09,1.08),(.05,1.12),(.001,1.12)],M('kettle',(.75,.12,.08),.25),32,(1.15,-.25,0),'kettle');o.data.shade_smooth()
    box((.36,.24,.025),(2.45,-.20,.913),wood('board',(.55,.36,.18)),bev=.006,name='board')
    # window in the right wall, bright with afternoon outside
    for zz in(1.0,2.12):box((.06,1.6,.06),(2.90,-1.65,zz),paint('wframe',(.92,.91,.88),.2),bev=.004,name='wf')
    for yy in(-2.45,-.85,-1.65):box((.06,.06,1.18),(2.90,yy,1.56),paint('wframe',(.92,.91,.88),.2),bev=.004,name='wf')
    # the island where Dad waits, with his empty bowl, spoon and the cereal box
    box((.66,1.5,.90),(-2.45,-1.0,.45),cab,bev=.004,name='island');box((.74,1.58,.04),(-2.45,-1.0,.92),quartz(),bev=.004,name='itop')
    o=lathe([(.001,.94),(.035,.94),(.07,.97),(.085,1.00),(.083,1.005),(.066,.975),(.001,.952)],solid('bowl',(.85,.86,.88),.12,300,.0002),36,(-2.22,-.85,0),'bowl');o.data.shade_smooth()
    for k in range(18):
        a=R.uniform(0,6.28);r=R.uniform(0,.045);o=mesh('flake',*ball(.007,8,5),solid('flk',(.78,.55,.22),.6),True,loc=(-2.22+r*math.cos(a),-.85+r*math.sin(a),.958+.04*r/.045));o.scale=(1,1,.35)
    tube([(-2.17,-.75,.945),(-2.08,-.70,.95)],[.004,.004],st,8);box((.07,.20,.29),(-2.42,-1.18,1.085),label('cereal',(.85,.25,.10),(.95,.82,.20),(.55,.80)),bev=.003,name='cereal')
    # ceiling lights
    for x,y in((.3,-1.4),(-1.9,-1.4)):
        lt=bpy.data.lights.new('cl','AREA');lt.size=.7;lt.color=(1.0,.88,.72);lt.energy=160;o=link(bpy.data.objects.new('cl',lt));o.location=(x,y,2.47)
        lathe([(.001,2.46),(.18,2.46),(.18,2.50)],emit('lamp',(1,.92,.80),4),24,(x,y,0),'lamp')
    sn=bpy.data.lights.new('sun','SUN');sn.energy=3.2;sn.angle=math.radians(1.5);sn.color=(1,.93,.82);o=link(bpy.data.objects.new('sun',sn));o.rotation_euler=(math.radians(68),0,math.radians(-70))
def world():
    kitchen();inside();door()
    D=dad((0,0,0),0,shirt=(.22,.28,.40),hair=(.06,.04,.025),cap=None);D.location=(-1.72,-.86,0);D.rotation_euler=(0,0,pi/2);D.name='Dad'
# ---------- you
def you():
    hd=cloth('hoodie',(.46,.10,.10));cf=cloth('cuff',(.36,.07,.07))
    P_={'stand':[((.09,0,-.63),(.105,.085,-.985),(.115,.03,-1.300),0)]*2,'tip':[((.09,0,-.63),(.105,.105,-.975),(.115,.04,-1.300),-22)]*2}
    G=[];lib.UP[0]=Vector((0,1,.45))
    for nm,ps in P_.items():
        b=set(S().objects)
        for s,(a,k,c,pt) in zip((-1,1),ps):
            f=lambda p:(s*p[0],p[1],p[2]);leg(f(a),f(k),f(c),s);sockfoot(Vector(f(c))+Vector((0,-.05,-.075)),(math.radians(pt),0,-s*.10),s,cloth('sock',(.82,.80,.76)),cloth('sock2',(.60,.60,.62)))
        G.append(join([o for o in S().objects if o not in b and not o.parent],nm))
    L=G[0];L.shape_key_add(name='stand')
    for o in G[1:]:
        c=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',c);k=L.shape_key_add(name=o.name);k.data.foreach_set('co',c);bpy.data.objects.remove(o)
    lib.UP[0]=Vector((0,0,1));A=[]
    # the left arm hangs; the right arm is built reaching the handle of the shut door
    root0=Vector(plan.STAND)-Vector((0,0,.045))
    for s in(-1,1):
        b=set(S().objects);Sh=Vector((s*.20,-.06,-.22))
        if s>0:W=Vector((.235,.0,-.67));E_=Vector((.255,-.07,-.44))
        else:
            hw=HINGE+HANDLE-root0;d0=(hw-Sh).normalized();W=hw-d0*.115+Vector((0.012,0,0));E_=Sh.lerp(W,.48)+Vector((-.07,-.02,-.10))
        Q=spline([Sh-(E_-Sh).normalized()*.12,Sh,Sh.lerp(E_,.5),E_,E_.lerp(W,.5),W],10);tube(Q,[mix3(i/(len(Q)-1),[(0,.075),(.15,.066),(.55,.053),(1,.037)]) for i in range(len(Q))],hd,44,lambda i,a:.16*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*5,math.sin(a)*1.3,i*.22)))*3))**2+.05*noise.noise((math.cos(a),math.sin(a),i*.12)),'sl',1);d=(W-E_).normalized();tube([W-d*.004,W+d*.004,W+d*.03,W+d*.038],[.034,.0365,.034,.031],cf,32,lambda i,a:.03*math.sin(a*26))
        if s>0:h_=hand(W+d*.095,(math.asin(d.z)+.06,s*.45,math.atan2(-d.x,d.y)),s,.5)
        else:h_=hand(W+d*.10,(math.asin(d.z),pi/2-.15,math.atan2(-d.x,d.y)),s,1.45)
        o=join([o for o in S().objects if o not in b and not o.parent],f'arm{s}');A.append(o)
        if s<0:
            c=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',c);o.data.vertices.foreach_set('co',(c.reshape(-1,3)-np.array(Sh,np.float32)).ravel());o.location=Sh;o['d0']=list(d0);o['grip']=list(W+d*.10-Sh)
    v,f=ball(1,24,16);sh=mesh('bodyshadow',[(p[0]*.085,p[1]*.10-.10,p[2]*.12+.05) for p in v],f,hd,True);sh.visible_camera=False
    wv=lambda x,y,z:.010*noise.noise((x*16,y*16,z*11))+.006*noise.noise((x*40,y*40,z*30))
    def ring(z,wd,dp,y,k=48):return [((wd+wv(math.cos(q),math.sin(q),z))*math.cos(q),y+(dp+wv(math.cos(q)+3,math.sin(q),z))*math.sin(q),z) for q in[2*pi*j/k for j in range(k)]]
    BD=[loft([ring(*q) for q in((-.30,.130,.070,-.110),(-.36,.150,.082,-.100),(-.44,.155,.086,-.090),(-.52,.156,.088,-.082),(-.58,.162,.094,-.072),(-.625,.170,.102,-.060),(-.655,.172,.104,-.055))],hd,'belly',True,2),loft([ring(*q,96) for q in((-.640,.174,.106,-.055),(-.655,.179,.111,-.053),(-.690,.179,.112,-.050),(-.704,.174,.107,-.049),(-.700,.160,.095,-.049))],cf,'hem',False,1),loft([ring(-.69,.170,.102,-.040),ring(-.76,.155,.095,-.02),ring(-.79,.10,.07,.0)],denim(),'seat',True,1)]
    root=link(bpy.data.objects.new('YOU',None));BODY.extend(BD)
    for o in[L,sh]+A+BD:o.parent=root;o.visible_shadow=False
    return root,L,A
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.03;c.clip_end=4e4;return C
SUN=[None];LAST=[-1]
def handle_world(t):
    a=math.radians(plan.door(t));return HINGE+Matrix.Rotation(a,3,'Z')@HANDLE
def pose(t,root,L,A,C,swallow=None):
    """put everything where it is at time t, world metres"""
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw))
    e=plan.era(t);s=facts.K[e];INS[0].scale=(s,s,s)
    if LAST[0]!=e:
        for lt,en in ILIGHT:lt.energy=en*s*s
        LAST[0]=e
    DOOR[0].rotation_euler=(0,0,math.radians(plan.door(t)))
    kb=L.data.shade_key if False else L.data.shape_keys.key_blocks;l=plan.lean(t);kb['tip'].value=max(0,min(1,l))
    root.location=(x,y,z-.045);bd=max(-35,min(35,.5*yw)) if abs(yw)<60 else .5*yw
    root.rotation_euler=(math.radians(10)*max(0,l),0,math.radians(bd))
    L.rotation_euler=(0,0,-math.radians(bd)*.6)
    A[1].rotation_euler=(-.03+.02*math.sin(t*1.9),-.02*math.sin(t*1.4-2),0)
    # the right hand: on the handle while it reaches, lowered out of the way otherwise
    r=plan.reach(t);a=A[0];Sh=Vector((-.20,-.06,-.22));d0=Vector(a['d0']);gr=Vector(a['grip'])
    mw=Matrix.LocRotScale(root.location,root.rotation_euler,None);hw=mw.inverted()@handle_world(t);dn=(hw-Sh).normalized();q=d0.rotation_difference(dn)
    lo=Quaternion(Vector((1,0,0)),-math.radians(80)*(1-r))@Quaternion(Vector((0,0,1)),-math.radians(12)*(1-r))
    qq=Quaternion().slerp(q,r)
    R_=lo@qq;a.rotation_euler=R_.to_euler('XYZ');w=plan.es((r-.6)/.4);a.location=Sh+(hw-(Sh+R_@gr))*w
