"""Realistic kit: path-traced scenes in Blender (pip install bpy). Z is up, you travel along +Y, units are metres."""
import bpy,math,random,warnings
from mathutils import Vector,noise
warnings.filterwarnings('ignore');pi=math.pi;R=random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);return bpy.context.scene
def S():return bpy.context.scene
_LIB={}
def link(o,hide=False):
    if not hide:S().collection.objects.link(o)
    return o
# ---------- materials: every one has colour variation, uneven roughness and a surface you can see up close
class N:
    def __init__(s,m):s.t=m.node_tree;s.b=s.t.nodes['Principled BSDF']
    def n(s,k,**kw):
        q=s.t.nodes.new('ShaderNode'+k)
        for a,v in kw.items():
            if a in q.inputs.keys():q.inputs[a].default_value=v
            else:setattr(q,a,v)
        return q
    def l(s,a,b):s.t.links.new(a,b)
    def co(s,k='Object',sc=(1,1,1)):
        c=s.n('TexCoord');m=s.n('Mapping');m.inputs['Scale'].default_value=sc;s.l(c.outputs[k],m.inputs[0]);return m.outputs[0]
    def noise(s,v,scale,det=5,rough=.6):
        q=s.n('TexNoise');q.inputs['Scale'].default_value=scale;q.inputs['Detail'].default_value=det;q.inputs['Roughness'].default_value=rough;s.l(v,q.inputs['Vector']);return q.outputs[0]
    def ramp(s,v,*st):
        q=s.n('ValToRGB');e=q.color_ramp.elements
        while len(e)<len(st):e.new(.5)
        for i,(p,c) in enumerate(st):e[i].position=p;e[i].color=(*c,1) if len(c)==3 else c
        s.l(v,q.inputs[0]);return q.outputs[0]
    def bump(s,h,d=.01,st=.6,prev=None):
        q=s.n('Bump');q.inputs['Distance'].default_value=d;q.inputs['Strength'].default_value=st;s.l(h,q.inputs['Height'])
        if prev:s.l(prev,q.inputs['Normal'])
        return q.outputs[0]
    def tint(s,c,amt=.25):
        """a slightly different shade for every object"""
        o=s.n('ObjectInfo');h=s.n('HueSaturation');r=s.n('MapRange');r.inputs['To Min'].default_value=1-amt;r.inputs['To Max'].default_value=1+amt;s.l(o.outputs['Random'],r.inputs[0]);s.l(r.outputs[0],h.inputs['Value']);s.l(c,h.inputs['Color']);return h.outputs[0]
def M(name,c=(.5,.5,.5),r=.6,**k):
    if name in _LIB:return _LIB[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    _LIB[name]=m;return m
def dk(c,k):return tuple(x*k for x in c)
def paint(name,c,wear=.5):
    if name in _LIB:return _LIB[name]
    m=M(name,c,.45);n=N(m);v=n.co();a=n.noise(v,3,8,.7);f=n.noise(v,60,4);n.l(n.tint(n.ramp(a,(.25,dk(c,.88)),(.55,c),(.8,dk(c,1.05))),.05),n.b.inputs[0]);n.l(n.ramp(f,(.3,(.35,)*3),(.7,(.62,)*3)),n.b.inputs['Roughness']);n.l(n.bump(f,.002,.3),n.b.inputs['Normal']);return m
def wood(name,c,ax=1,rough=.75):
    if name in _LIB:return _LIB[name]
    m=M(name,c,rough);n=N(m);s=[14,14,14];s[ax]=.9;v=n.co(sc=s);g=n.noise(v,2.2,9,.68);h=n.noise(v,9,5,.7);n.l(n.tint(n.ramp(g,(.28,dk(c,.42)),(.5,c),(.75,dk(c,1.35))),.22),n.b.inputs[0]);n.l(n.bump(h,.004,.5,n.bump(g,.006,.5)),n.b.inputs['Normal']);return m
def plastic(name,c):
    """rotomoulded playground plastic: fine pebble, scuffs down the middle, dust"""
    if name in _LIB:return _LIB[name]
    m=M(name,c,.38,Specular_IOR_Level=.35);n=N(m);v=n.co();sx=n.co(sc=(30,.8,30));sc=n.noise(sx,3,8,.75);d=n.noise(v,2.5,8,.7);p=n.noise(v,420,2)
    n.l(n.ramp(d,(.25,dk(c,.78)),(.6,c)),n.b.inputs[0]);n.l(n.ramp(sc,(.35,(.28,)*3),(.62,(.55,)*3)),n.b.inputs['Roughness']);n.l(n.bump(p,.0006,.35,n.bump(sc,.0012,.35)),n.b.inputs['Normal']);return m
def denim():
    if 'denim' in _LIB:return _LIB['denim']
    m=M('denim',(.05,.09,.19),.95,Specular_IOR_Level=.15);n=N(m);v=n.co();a=n.n('TexWave');a.inputs['Scale'].default_value=300;a.bands_direction='DIAGONAL';n.l(v,a.inputs[0]);f=n.noise(v,7,8,.7);g=n.noise(v,500,2);mx=n.n('MixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.5;n.l(n.ramp(f,(.32,(.014,.028,.070)),(.55,(.030,.058,.125)),(.80,(.085,.135,.225))),mx.inputs[1]);n.l(n.ramp(a.outputs[0],(.2,(.82,)*3),(.8,(1.08,)*3)),mx.inputs[2]);n.l(mx.outputs[0],n.b.inputs[0]);n.l(n.bump(a.outputs[0],.0004,.15,n.bump(g,.0008,.5)),n.b.inputs['Normal']);return m
def skin():
    if 'skin' in _LIB:return _LIB['skin']
    c=(.62,.34,.23);m=M('skin',c,.48,Subsurface_Weight=.18,Subsurface_Scale=.012);n=N(m);v=n.co();a=n.noise(v,28,6);p=n.noise(v,900,3);n.l(n.ramp(a,(.3,(.55,.25,.17)),(.65,c)),n.b.inputs[0]);n.l(n.bump(p,.0006,.4),n.b.inputs['Normal']);return m
def cloth(name,c):
    if name in _LIB:return _LIB[name]
    m=M(name,c,.95,Sheen_Weight=.35);n=N(m);v=n.co();g=n.noise(v,380,3);f=n.noise(v,9,5);n.l(n.ramp(f,(.3,dk(c,.75)),(.7,c)),n.b.inputs[0]);n.l(n.bump(g,.0015,.7),n.b.inputs['Normal']);return m
def leafm(name,c):
    if name in _LIB:return _LIB[name]
    m=M(name,c,.5);n=N(m);t=n.n('BsdfTranslucent');t.inputs[0].default_value=(c[0]*1.7,c[1]*1.7,c[2]*.8,1);x=n.n('MixShader');x.inputs[0].default_value=.38;o=n.t.nodes['Material Output'];n.l(n.tint(n.ramp(n.noise(n.co('Generated'),4,2),(.3,dk(c,.75)),(.7,c)),.3),n.b.inputs[0]);n.l(n.b.outputs[0],x.inputs[1]);n.l(t.outputs[0],x.inputs[2]);n.l(x.outputs[0],o.inputs[0]);return m
# ---------- geometry
def mesh(name,v,f,m=None,smooth=False,hide=False,loc=(0,0,0)):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(p) for p in v],[],f);me.update();o=link(bpy.data.objects.new(name,me),hide);o.location=loc
    if m:me.materials.append(m)
    if smooth:me.shade_smooth()
    return o
def inst(data,loc,rot=(0,0,0),sc=1):
    o=link(bpy.data.objects.new('i',data));o.location=loc;o.rotation_euler=rot;o.scale=(sc,)*3 if isinstance(sc,(int,float)) else sc;return o
def box(sz,loc,m,rot=(0,0,0),bev=.006,name='box',hide=False):
    x,y,z=[a/2 for a in sz];v=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)];o=mesh(name,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,hide=hide,loc=loc);o.rotation_euler=rot
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2
    return o
def loft(secs,m,name='loft',cap=True,sub=0):
    """skin a list of rings (same number of points each)"""
    k=len(secs[0]);v=[p for s in secs for p in s];f=[]
    for i in range(len(secs)-1):
        for j in range(k):a=i*k+j;b=i*k+(j+1)%k;f.append((a,b,b+k,a+k))
    if cap:f+=[tuple(range(k-1,-1,-1)),tuple(range(len(v)-k,len(v)))]
    o=mesh(name,v,f,m,True)
    if sub:o.modifiers.new('s','SUBSURF').render_levels=sub
    return o
UP=[Vector((0,0,1))]
def tube(pts,rad,m,seg=16,wr=None,name='tube',sub=0):
    """tube through points; rad one per point; wr(i,a) adds wrinkles"""
    P=[Vector(p) for p in pts];S_=[];up=UP[0]
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();s=d.cross(up if abs(d.dot(up)/up.length)<.97 else Vector((0,1,.2))).normalized();u=s.cross(d);S_.append([p+(s*math.cos(a)+u*math.sin(a))*(rad[i]*(1+(wr(i,a) if wr else 0))) for a in[2*pi*j/seg for j in range(seg)]])
    return loft(S_,m,name,True,sub)
def spline(P,n):
    P=[Vector(p) for p in P];P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];o=[]
    for i in range(1,len(P)-2):
        for k in range(n):
            t=k/n;a,b,c,d=P[i-1:i+3];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o+[P[-2]]
# ---------- grass: real blades, a few clover leaves and dry ones, drawn as instanced tiles
def grass(area,skip=lambda x,y:False,h=(.03,.08),dens=6000,seed=1):
    r=random.Random(seed);mg=[leafm('blade1',(.10,.21,.03)),leafm('blade2',(.16,.24,.05)),leafm('blade3',(.30,.27,.10))];P=[]
    for i in range(4):
        v=[];f=[];mi=[]
        for k in range(dens):
            x,y=r.uniform(-.6,.6),r.uniform(-.6,.6);cl=noise.noise((x*4,y*4,i*9));H=r.uniform(*h)*(1+.5*cl);a=r.uniform(0,6.28);w=r.uniform(.0014,.0026);lx,ly=r.gauss(0,.022),r.gauss(0,.022);c,s=math.cos(a)*w,math.sin(a)*w;n=len(v)
            v+=[(x-c,y-s,0),(x+c,y+s,0),(x+c*.7+lx*.4,y+s*.7+ly*.4,H*.6),(x-c*.7+lx*.4,y-s*.7+ly*.4,H*.6),(x+lx,y+ly,H)];f+=[(n,n+1,n+2,n+3),(n+3,n+2,n+4)];q=0 if r.random()<.68 else 1 if r.random()<.85 else 2;mi+=[q,q]
        o=mesh('grass',v,f,None,hide=True);[o.data.materials.append(m) for m in mg];o.data.polygons.foreach_set('material_index',mi);P.append(o.data)
    x0,x1,y0,y1=area
    for i in range(int((x1-x0)/1.18)+1):
        for j in range(int((y1-y0)/1.18)+1):
            x,y=x0+i*1.18,y0+j*1.18
            if skip(x,y):continue
            if r.random()<.05:P_=(x+r.uniform(-.5,.5),y+r.uniform(-.5,.5));dandelion(P_,r)
            inst(r.choice(P),(x,y,0),(0,0,r.randrange(4)*pi/2),(1,1,r.uniform(.85,1.2)))
def dandelion(p,r):
    if '_d' not in _LIB:
        ye=M('petal',(.80,.48,.01),.6);v=[];f=[]
        for i in range(90):
            a=i*2.4;q=.021*math.sqrt(i/90);z=.012*(1-(i/90)**2);n=len(v);c,s=math.cos(a),math.sin(a);v+=[(c*q*.3-s*.002,s*q*.3+c*.002,z),(c*q*.3+s*.002,s*q*.3-c*.002,z),(c*(q+.004),s*(q+.004),z+.003)];f.append((n,n+1,n+2))
        _LIB['_d']=mesh('dand',v,f,ye,hide=True).data
    inst(_LIB['_d'],(p[0],p[1],r.uniform(.055,.085)),(r.gauss(0,.3),r.gauss(0,.3),r.uniform(0,6)),r.uniform(.8,1.3))
# ---------- trees: a branching skeleton with thousands of separate leaves
def tree(seed=1,H=8,leaf=(.10,.20,.03),nl=5200,name='tree'):
    """returns mesh datas (wood, leaves) to place with put_tree"""
    r=random.Random(seed);bark=wood('bark',(.13,.09,.06),2,.95);V_=[];F_=[];tips=[]
    def limb(p,d,L,rad,dep):
        n=6;pts=[p.copy()]
        for i in range(n):d=(d+Vector((r.gauss(0,.13),r.gauss(0,.13),.05+r.gauss(0,.06)))).normalized();pts.append(pts[-1]+d*L/n)
        sg=10 if dep==0 else 6;b=len(V_)
        for i,q in enumerate(pts):
            k=rad*(1-.55*i/n)*(1.5 if dep==0 and i==0 else 1);s=d.cross(Vector((.3,1,.1))).normalized();u=s.cross(d)
            for j in range(sg):a=2*pi*j/sg;V_.append(q+(s*math.cos(a)+u*math.sin(a))*k*(1+.12*math.sin(j*2.4+i)))
        for i in range(n):
            for j in range(sg):a=b+i*sg+j;c=b+i*sg+(j+1)%sg;F_.append((a,c,c+sg,a+sg))
        if dep>=2:tips.extend(pts[2:])
        if dep<4:
            for c in range(5 if dep==0 else 3):
                t=r.uniform(.45,1) if dep else r.uniform(.4,1);a=r.uniform(0,6.28);nd=(d*.55+Vector((math.cos(a),math.sin(a),r.uniform(-.05,.5)))*.8).normalized();limb(pts[min(n,int(t*n))],nd,L*r.uniform(.55,.78),rad*(1-.55*t)*.62,dep+1)
    limb(Vector((0,0,-.1)),Vector((0,0,1)),H*.42,H*.030,0);w=mesh(name+'w',V_,F_,bark,True,True).data
    v=[];f=[];lm=leafm(name+'leaf',leaf)
    for i in range(nl):
        c=r.choice(tips)+Vector((r.gauss(0,.16),r.gauss(0,.16),r.gauss(0,.12)))*H/8;L=r.uniform(.07,.13)*H/8*1.25;d=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(-.5,.6))).normalized();s=d.cross(Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1)))).normalized();u=s.cross(d);n=len(v);v+=[c,c+d*L*.45+s*L*.30+u*L*.06,c+d*L,c+d*L*.45-s*L*.30+u*L*.06,c+d*L*.5];f+=[(n,n+1,n+4),(n+1,n+2,n+4),(n+2,n+3,n+4),(n+3,n,n+4)]
    return w,mesh(name+'l',v,f,lm,False,True).data
def put_tree(t,loc,rot=0,sc=1):return [inst(d,loc,(0,0,rot),sc) for d in t]
# ---------- fence, house
def fence(a,b,c=(.78,.77,.73),h=1.05):
    m=paint('fence',c);A,B=Vector(a),Vector(b);L=(B-A).length;an=math.atan2(B.y-A.y,B.x-A.x);r=random.Random(5);w,t=.082,.02;v=[(-w/2,-t/2,0),(w/2,-t/2,0),(w/2,t/2,0),(-w/2,t/2,0),(-w/2,-t/2,h-.07),(w/2,-t/2,h-.07),(w/2,t/2,h-.07),(-w/2,t/2,h-.07),(0,-t/2,h),(0,t/2,h)];pk=mesh('pick',v,[(0,1,5,8,4),(2,3,7,9,6),(1,2,6,5),(3,0,4,7),(4,8,9,7),(8,5,6,9)],m,hide=True).data
    for i in range(int(L/.135)+1):p=A.lerp(B,min(1,i*.135/L));inst(pk,(p.x,p.y,.04+r.uniform(-.006,.006)),(r.gauss(0,.008),r.gauss(0,.01),an+r.gauss(0,.02)))
    mid=(A+B)/2;nx,ny=-math.sin(an)*.03,math.cos(an)*.03
    for z in(.28,.80):box((L,.035,.08),(mid.x+nx,mid.y+ny,z),m,(0,0,an))
    for i in range(int(L/2.4)+1):p=A.lerp(B,min(1,i*2.4/L));box((.1,.1,h+.08),(p.x+nx*2.2,p.y+ny*2.2,h/2),m,(0,0,an));box((.13,.13,.03),(p.x+nx*2.2,p.y+ny*2.2,h+.07),m,(0,0,an))
def house(loc,rot=0,c=(.62,.68,.70),W=8,D=7,H=5.2,roof=2.3,door=(.36,.05,.04),seed=1,detail=True):
    """front faces -Y before rotation. Lap siding, trim, real window recesses with curtains, shingles, gutter, porch"""
    r=random.Random(seed);e=link(bpy.data.objects.new('house',None));e.location=loc;e.rotation_euler[2]=rot;sid=paint(f'side{seed}',c);tr=paint('trim',(.80,.79,.75));gl=M('glass',(.02,.03,.04),.04,Specular_IOR_Level=.9);sh=wood('shingle',(.11,.10,.10),0,.95);O=[]
    B=lambda *a,**k:O.append(box(*a,**k)) or O[-1]
    B((W-.1,D-.1,H),(0,0,H/2),sid,bev=0);n=int(H/.15)
    for i in range(n):
        z=.3+i*.15
        if z>H:break
        for s in(-1,1):B((W,.02,.158),(0,s*(D/2),z),sid,(s*.09,0,0),bev=0);B((.02,D,.158),(s*(W/2),0,z),sid,(0,-s*.09,0),bev=0)
    # gables
    for s in(-1,1):
        for i in range(int(roof/.15)):
            w=W*(1-(i+.5)*.15/roof);B((w,.02,.158),(0,s*D/2,H+i*.15+.08),sid,(s*.09,0,0),bev=0)
    for sx in(-1,1):
        for sy in(-1,1):B((.13,.13,H),(sx*W/2,sy*D/2,H/2),tr)
    an=math.atan2(roof,W/2);Ls=math.hypot(W/2,roof)+.45
    for s in(-1,1):
        B((Ls,D+.8,.07),(s*(W/4+.12),0,H+roof/2-.02),tr,(0,s*an,0));q=box((.30,.335,.012),(0,0,0),sh,bev=0,hide=True).data;nr=int(Ls/.19)
        for i in range(nr):
            t=(i+.3)/nr;x=s*(W/2+.36-(W/2+.36)*t);z=H-.17+(roof+.17)*t+.075
            for j in range(int((D+.8)/.34)+1):o=inst(q,(x,-(D+.8)/2+j*.34+(i%2)*.17-.08,z+r.uniform(0,.006)),(0,s*(an-.05),r.gauss(0,.008)),1);O.append(o)
        B((.11,D+.8,.10),(s*(W/2+.42),0,H-.24),tr)
    B((.22,D+.84,.06),(0,0,H+roof+.12),sh)
    cur=cloth('curtain',(.75,.72,.65))
    def win(x,z,w,h,s=-1):
        y=s*D/2;B((w,.03,h),(x,y+s*.012,z),gl,bev=0);B((w*.24,.012,h*.96),(x-w*.36,y+s*.030,z),cur,bev=0)if 0 else None
        for a,b_,cx,cz in((w+.24,.12,0,h/2+.06),(w+.24,.10,0,-h/2-.05)):B((a,.09,b_),(x+cx,y+s*.03,z+cz),tr)
        for q_ in(-1,1):B((.11,.09,h+.1),(x+q_*(w/2+.055),y+s*.03,z),tr)
        B((w,.045,.045),(x,y+s*.022,z),tr);B((.025,.035,h),(x,y+s*.02,z),tr);B((w+.34,.15,.045),(x,y+s*.06,z-h/2-.11),tr)
    for s in(-1,1):
        for x in(-W*.28,W*.28):win(x,H*.76,1.05,1.35,s)
        win(W*.26,H*.30,1.5,1.35,s)
        if s>0:win(-W*.26,H*.30,1.1,1.35,s)
    dx=-W*.2;y=-D/2;dm=paint(f'door{seed}',door);B((1.0,.06,2.1),(dx,y-.02,1.45),dm)
    for zz,hh in((.95,.65),(1.95,.75)):
        for q_ in(-1,1):B((.34,.03,hh),(dx+q_*.22,y-.06,zz),dm,bev=.012)
    for q_ in(-1,1):B((.13,.1,2.3),(dx+q_*.57,y-.03,1.5),tr)
    B((1.3,.1,.15),(dx,y-.03,2.6),tr);k=mesh('knob',*ball(.035),M('brass',(.7,.45,.15),.25,Metallic=1),True,loc=(dx+.40,y-.10,1.4));O.append(k);deck=wood('deck',(.30,.21,.14),1)
    for i in range(22):B((.135,1.9,.035),(dx-1.5+i*.143,y-.95,.38),deck)
    for i,zz in enumerate((.24,.10)):B((1.5,.30,.035),(dx,y-2.05-i*.28,zz),deck)
    for q_ in(-1,1):B((.13,.13,2.5),(dx+q_*1.48,y-1.8,1.62),tr)
    B((3.4,2.2,.14),(dx,y-1.0,2.95),tr);B((3.5,2.3,.05),(dx,y-1.0,3.06),sh);B((W+.1,D+.1,.35),(0,0,.12),M('found',(.35,.34,.32),.95));B((.8,.8,2.2),(W*.2,1,H+roof*.75),wood('brick',(.30,.11,.07),0,.95))
    for o in O:o.parent=e
    return e
def ball(r,a=20,b=12):
    v=[(0,0,r)]+[(r*math.sin(pi*i/b)*math.cos(2*pi*j/a),r*math.sin(pi*i/b)*math.sin(2*pi*j/a),r*math.cos(pi*i/b)) for i in range(1,b) for j in range(a)]+[(0,0,-r)];f=[(0,1+j,1+(j+1)%a) for j in range(a)];f+=[(1+i*a+j,1+(i+1)*a+j,1+(i+1)*a+(j+1)%a,1+i*a+(j+1)%a) for i in range(b-2) for j in range(a)];e=len(v)-1;f+=[(e-a+j,e,e-a+(j+1)%a) for j in range(a)];return v,f
# ---------- you: jeans, laced sneakers, hands, sleeves
def leg(hip,knee,ankle,side):
    P=spline([hip,Vector(hip).lerp(Vector(knee),.5),knee,Vector(knee).lerp(Vector(ankle),.5),ankle],16);n=len(P)
    def rad(t):return mix3(t,[(0,.076),(.25,.068),(.45,.056),(.55,.055),(.72,.052),(.9,.050),(1,.054)])
    def wr(i,a):
        t=i/(n-1);kn=math.exp(-((t-.5)/.07)**2);an=max(0,(t-.80)/.2);q=lambda f,o:abs(noise.noise((math.cos(a)*f+side*3+o,math.sin(a)*f,t*f*5)));fold=(1-min(1,q(1.5,0)*3.2))**2;fine=(1-min(1,q(2.8,7)*3))**2;hip=max(0,1-t/.22);return .05*noise.noise((math.cos(a)*1.4+side*3,math.sin(a)*1.4,t*7))+(.05+.09*kn+.10*an+.06*hip)*fold+(.02+.05*kn+.06*an)*fine-.03
    tube(P,[rad(i/(n-1)) for i in range(n)],denim(),56,wr,'leg',1);st=M('stitch',(.55,.27,.06),.8);up=UP[0]
    # outer seam: a raised welt and a row of stitches, and a turned hem
    for off in(.0,.0055):
        Q=[]
        for i in range(4,n-1):
            t=i/(n-1);d=(P[min(i+1,n-1)]-P[i-1]).normalized();sx=d.cross(up).normalized();u=sx.cross(d);a=(.62 if side>0 else pi-.62)+off*18*side;Q.append(P[i]+(sx*math.cos(a)+u*math.sin(a))*rad(t)*(1.012+wr(i,a)))
        if off==0:tube(Q,[.0028]*len(Q),denim(),8,None,'welt')
        else:
            for i in range(len(Q)-1):
                for k_ in range(2):A=Q[i].lerp(Q[i+1],k_/2);B_=Q[i].lerp(Q[i+1],k_/2+.32);tube([A,B_],[.0009,.0009],st,5,None,'st')
    d=(P[-1]-P[-3]).normalized();tube([P[-1]-d*.022,P[-1]-d*.018,P[-1]-d*.002,P[-1]+d*.002],[.0545,.0575,.0575,.0545],denim(),40,lambda i,a:.02*math.sin(a*3+side),'hem',1)
def mix3(t,L):
    for (a,x),(b,y) in zip(L,L[1:]):
        if t<=b:u=(t-a)/(b-a);u=u*u*(3-2*u);return x+(y-x)*u
    return L[-1][1]
def shoe(loc,rot,side,c=(.72,.70,.66),acc=(.42,.03,.03)):
    """heel at the origin, toe along +Y, sole down"""
    e=link(bpy.data.objects.new('shoe',None));e.location=loc;e.rotation_euler=rot;O=[]
    def ring(y,w,z0,z1,p,x=0,k=28):return [(x+w*abs(math.cos(a))**(2/p)*(1 if math.cos(a)>0 else -1),y,z0+(z1-z0)*(.5+.5*abs(math.sin(a))**(2/p)*(1 if math.sin(a)>0 else -1))) for a in[2*pi*j/k for j in range(k)]]
    st=[(-.045,.012),(-.040,.026),(-.02,.034),(.03,.035),(.09,.036),(.15,.043),(.19,.043),(.22,.034),(.238,.018),(.243,.008)];xs=lambda y:side*-.008*math.sin(max(0,y)*12)
    O.append(loft([ring(y,w+.004,0,.030+.012*max(0,(y-.17)/.07)**2,5,xs(y)) for y,w in st],M('sole',(.70,.69,.64),.65),'sole',True,1))
    O.append(loft([ring(y,w+.0055,.013,.018,4,xs(y)) for y,w in st],M('stripe',acc,.5),'stripe',True,1))
    up=[(-.040,.022,.080),(-.02,.032,.098),(.02,.034,.100),(.055,.035,.094),(.09,.036,.080),(.13,.040,.066),(.17,.041,.057),(.205,.034,.050),(.228,.019,.040)]
    O.append(loft([ring(y,w,.022,z,2.5,xs(y)) for y,w,z in up],cloth('canvas',c),'upper',True,2));O.append(loft([ring(y,w+.0015,.022,z+.0012,2.6,xs(y)) for y,w,z in((.180,.0395,.0555),(.20,.036,.052),(.218,.0275,.045),(.2315,.017,.038))],M('toe',(.74,.72,.66),.4),'toe',True,2))
    lc=cloth('lace',(.80,.79,.75))
    for i in range(5):
        y=.062+i*.021;z=mix3(y,[(.05,.096),(.09,.082),(.13,.068),(.17,.059)]);P=spline([(-.024,y-.004,z-.012),(-.012,y,z+.002),(.012,y+.005,z+.002),(.024,y+.009,z-.012)],6);O.append(tube(P,[.0030]*len(P),lc,8));P=spline([(.024,y-.004,z-.012),(.012,y,z+.005),(-.012,y+.005,z+.005),(-.024,y+.009,z-.012)],6);O.append(tube(P,[.0030]*len(P),lc,8))
        for q in(-1,1):t=mesh('eye',*ball(.0045,10,6),M('eyelet',(.6,.6,.6),.25,Metallic=1),True,loc=(q*.0265,y,z-.013));O.append(t)
    for q in(-1,1):
        P=spline([(0,.052,.100),(q*.022,.056,.116),(q*.038,.066,.104),(q*.020,.060,.098),(0,.054,.100)],8);O.append(tube(P,[.0028]*len(P),lc,8));P=spline([(0,.052,.100),(q*.018,.078,.099),(q*.030,.098,.085)],8);O.append(tube(P,[.0028]*len(P),lc,8))
    for o in O:o.parent=e
    return e
def hand(loc,rot,side,curl=.9):
    """metaball hand, fingers along +Y curling down, thumb inside. Turned into one smooth mesh"""
    mb=bpy.data.metaballs.new('h');mb.resolution=mb.render_resolution=.0045;mb.threshold=.35;o=link(bpy.data.objects.new('h',mb));NL=[]
    def seg(a,b,ra,rb):
        a,b=Vector(a),Vector(b);n=max(3,int((b-a).length/.0055))
        for i in range(n+1):t=i/n;e=mb.elements.new();e.co=a.lerp(b,t);e.radius=(ra+(rb-ra)*t)*1.55
    s=side
    for i,x in enumerate((-.030,-.010,.010,.029)):seg((x*.75,-.045,0),(x,.035,.003-.004*abs(i-1.3)),.0155,.0125)
    seg((-.012,-.085,-.002),(.012,-.085,-.002),.021,.021);seg((0,-.13,-.002),(0,-.07,-.002),.023,.022)
    for x,L,r in((-.030,.92,.0088),(-.010,1.04,.0094),(.010,1.0,.0092),(.029,.80,.0080)):
        x=x*s*-1;p=Vector((x,.038,.002));a=0;sp=1+x*3*0
        for k,l in enumerate((.040,.026,.021)):a+=curl*(.55,.75,.5)[k];q=p+Vector((x*.06,math.cos(a),-math.sin(a)))*l*L;seg(p,q,r*(1.12-.08*k),r*(1.0-.07*k));NL.append((q,a,x)) if k==2 else 0;p=q
    a=Vector((-s*.024,-.055,-.004));b=Vector((-s*.047,-.018,-.012));c=Vector((-s*.050,.016,-.024));d=Vector((-s*.042,.040,-.034));seg(a,b,.0145,.0125);seg(b,c,.0118,.0108);seg(c,d,.0104,.0088)
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o);me.materials.clear();me.materials.append(skin());me.shade_smooth();h=link(bpy.data.objects.new('hand',me));nm=M('nail',(.72,.43,.34),.22,Subsurface_Weight=.1,Subsurface_Scale=.004);v,f=ball(1,16,10)
    for q,a,x in NL:n=mesh('nail',[(p[0]*.0056,p[1]*.0072,p[2]*.0022) for p in v],f,nm,True,loc=q+Vector((0,-.001,.0)) +Vector((0,math.sin(a),math.cos(a)))*.0082);n.rotation_euler=(-a,0,0);n.parent=h
    h.location=loc;h.rotation_euler=rot;return h
def sockfoot(loc,rot,side,m,m2):
    """foot in a sock, heel at the origin, toes along +Y"""
    e=link(bpy.data.objects.new('foot',None));e.location=loc;e.rotation_euler=rot
    def ring(y,w,z0,z1,k=28,p=2.3):return [(side*-.010*math.sin(max(0,y)*11)+w*abs(math.cos(a))**(2/p)*(1 if math.cos(a)>0 else -1),y,z0+(z1-z0)*(.5+.5*abs(math.sin(a))**(2/p)*(1 if math.sin(a)>0 else -1))) for a in[2*pi*j/k for j in range(k)]]
    L=[(-.045,.012,.012,.050),(-.038,.026,.004,.075),(-.02,.032,0,.092),(.01,.033,0,.092),(.04,.033,.004,.080),(.075,.036,.005,.066),(.11,.040,.002,.054),(.145,.041,0,.044),(.172,.037,.001,.036),(.190,.026,.004,.029),(.198,.012,.009,.022)]
    a=loft([ring(*q) for q in L[:9]],m,'sock',True,2);b=loft([ring(y,w+.001,z0-.0008,z1+.001) for y,w,z0,z1 in L[7:]],m2,'toe',True,2);c=loft([ring(y,w+.0012,z0-.0008,z1*.72) for y,w,z0,z1 in L[:3]],m2,'heel',True,2)
    for o in(a,b,c):o.parent=e
    return e
def join(objs,name,hide=False):
    """bake objects (modifiers applied) into one mesh, keeping materials. Removes the originals"""
    import numpy as np
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();ms=[];V=[];Lv=[];Ls=[];Lt=[];Mi=[];Sm=[];nv=nl=0;al=[]
    def walk(o):
        al.append(o)
        for c in o.children:walk(c)
    for o in objs:walk(o)
    al=list(dict.fromkeys(al))
    for o in al:
        if o.type!='MESH':continue
        ev=o.evaluated_get(dg);me=ev.to_mesh();n=len(me.vertices);co=np.empty(n*3,np.float32);me.vertices.foreach_get('co',co);mw=np.array(o.matrix_world);V.append(co.reshape(-1,3)@mw[:3,:3].T+mw[:3,3]);k=len(me.loops);lv=np.empty(k,np.int32);me.loops.foreach_get('vertex_index',lv);Lv.append(lv+nv);p=len(me.polygons);a=np.empty(p,np.int32);me.polygons.foreach_get('loop_start',a);Ls.append(a+nl);b=np.empty(p,np.int32);me.polygons.foreach_get('loop_total',b);Lt.append(b);mi=np.empty(p,np.int32);me.polygons.foreach_get('material_index',mi);sm=np.empty(p,bool);me.polygons.foreach_get('use_smooth',sm);Sm.append(sm);mp=[]
        for m in(o.data.materials or [None]):
            if m not in ms:ms.append(m)
            mp.append(ms.index(m))
        Mi.append(np.array(mp,np.int32)[np.clip(mi,0,len(mp)-1)]);nv+=n;nl+=k;ev.to_mesh_clear()
    c=np.concatenate;me=bpy.data.meshes.new(name);me.vertices.add(nv);me.vertices.foreach_set('co',c(V).ravel());me.loops.add(nl);me.loops.foreach_set('vertex_index',c(Lv));Ls=c(Ls);me.polygons.add(len(Ls));me.polygons.foreach_set('loop_start',Ls);[me.materials.append(m) for m in ms];me.polygons.foreach_set('material_index',c(Mi));me.polygons.foreach_set('use_smooth',c(Sm));me.update(calc_edges=True)
    for o in al:bpy.data.objects.remove(o)
    return link(bpy.data.objects.new(name,me),hide)
def new_objects(fn,*a,**k):
    b=set(S().objects);fn(*a,**k);return [o for o in S().objects if o not in b and not o.parent]
# ---------- sky, camera, render settings
def sky(elev=28,az=130,strength=.12,cloud=.55,sun=.6,horizon=(.75,.82,.88),scale=1.7,cseed=0):
    w=bpy.data.worlds.new('w');S().world=w;w.use_nodes=True;t=w.node_tree;n=t.nodes;s=n.new('ShaderNodeTexSky');s.sky_type='MULTIPLE_SCATTERING';s.sun_elevation=math.radians(elev);s.sun_rotation=math.radians(az);s.sun_intensity=sun;s.sun_size=math.radians(1.2);l=t.links.new
    g=n.new('ShaderNodeTexCoord');x=n.new('ShaderNodeSeparateXYZ');l(g.outputs['Generated'],x.inputs[0]);m=lambda op,a,b:(lambda q:(setattr(q,'operation',op),[l(v,q.inputs[i]) if hasattr(v,'links') else setattr(q.inputs[i],'default_value',v) for i,v in enumerate((a,b))],q.outputs[0])[2])(n.new('ShaderNodeMath'))
    zz=m('ADD',m('MAXIMUM',x.outputs[2],0.0),.14);c=n.new('ShaderNodeCombineXYZ');l(m('DIVIDE',x.outputs[0],zz),c.inputs[0]);l(m('DIVIDE',x.outputs[1],zz),c.inputs[1]);c.inputs[2].default_value=cseed
    def ns(sc,d):q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=d;q.inputs['Roughness'].default_value=.58;q.inputs['Distortion'].default_value=.25;l(c.outputs[0],q.inputs['Vector']);return q.outputs[0]
    a=ns(scale,9);r=n.new('ShaderNodeMapRange');r.interpolation_type='SMOOTHSTEP';l(a,r.inputs[0]);r.inputs[1].default_value=1-cloud;r.inputs[2].default_value=1-cloud+.20;f=n.new('ShaderNodeMapRange');l(x.outputs[2],f.inputs[0]);f.inputs[1].default_value=.01;f.inputs[2].default_value=.16;k=m('MULTIPLY',r.outputs[0],m('MULTIPLY',f.outputs[0],.92))
    sh=n.new('ShaderNodeMapRange');l(a,sh.inputs[0]);sh.inputs[1].default_value=1-cloud+.05;sh.inputs[2].default_value=1-cloud+.32;sh.inputs[3].default_value=1.0;sh.inputs[4].default_value=.55;cc=n.new('ShaderNodeCombineColor');br=1.05/strength
    for i,v in enumerate((1.0,.98,.96)):l(m('MULTIPLY',sh.outputs[0],br*v),cc.inputs[i])
    mx=n.new('ShaderNodeMixRGB');l(k,mx.inputs[0]);l(s.outputs[0],mx.inputs[1]);l(cc.outputs[0],mx.inputs[2]);b=n['Background'];l(mx.outputs[0],b.inputs[0]);b.inputs[1].default_value=strength;return s
def setup(W=540,H=960,spp=16,fps=24,blur=True):
    sc=S();sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6;c.diffuse_bounces=2;c.glossy_bounces=2;c.transmission_bounces=3;c.transparent_max_bounces=6;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4
    sc.render.use_persistent_data=True;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.fps=fps;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.use_motion_blur=blur;sc.render.motion_blur_shutter=.45;return sc
