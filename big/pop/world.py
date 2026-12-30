"""our living room on movie night, and the popcorn that comes ten times over with every shake of the bowl.
Every shape and size is in heap.py (and proved in facts.py); this file builds them. You sit on the couch facing +y, the TV
ahead, the door in the left wall with Dad behind it in the hall, the window in the right wall."""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan,facts,heap as H
import numpy as np
from mathutils import Quaternion,Matrix
LIVE=[];ERA=[];BODY=[];FLK=[];GRIP=[];DOOR=[];INS=[];BURST=[];DADARM=[];HIGH=[];LOW=[];BOWLS=[]
RR=random.Random(5)
HIGHZ,HIGHY=.80,.10                      # the bowl held up off the heap in shakes 2 and 3: its bottom, and how far forward
def era(eras,objs):
    for o in (objs if isinstance(objs,(list,tuple)) else [objs]):ERA.append((o,set(eras)))
    return objs
def lathe(prof,m,seg=32,loc=(0,0,0),name='lathe'):
    o=loft([[(r*math.cos(2*pi*j/seg),r*math.sin(2*pi*j/seg),z) for j in range(seg)] for r,z in prof],m,name,True);o.location=loc;return o
def flat(x0,x1,y0,y1,z,m,name='f'):return mesh(name,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],m)
def emit(name,c,k):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.3);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=k;return m
# ---------- materials
def floorm():
    if 'floor' in lib._LIB:return lib._LIB['floor']
    c=(.36,.23,.13);m=M('floor',c,.42);n=N(m);v=n.co();b=n.n('TexBrick');b.inputs['Scale'].default_value=1.0;b.inputs['Mortar Size'].default_value=.0015;b.inputs['Brick Width'].default_value=1.3;b.inputs['Row Height'].default_value=.13;b.offset=.37;b.inputs['Color1'].default_value=(*c,1);b.inputs['Color2'].default_value=(*dk(c,.78),1);b.inputs['Mortar'].default_value=(.05,.03,.02,1);n.l(v,b.inputs['Vector'])
    g=n.noise(n.co(sc=(18,1.2,18)),2.5,9,.68);mx=n.n('MixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.l(b.outputs['Color'],mx.inputs[1]);n.l(n.ramp(g,(.3,(.62,)*3),(.7,(1.2,)*3)),mx.inputs[2]);n.l(mx.outputs[0],n.b.inputs[0])
    n.l(n.bump(b.outputs['Fac'],.001,.6,n.bump(g,.0015,.3)),n.b.inputs['Normal']);n.l(n.ramp(n.noise(v,5,4),(.3,(.30,)*3),(.7,(.5,)*3)),n.b.inputs['Roughness']);return m
def rugm():
    if 'rug' in lib._LIB:return lib._LIB['rug']
    m=M('rug',(.55,.20,.12),.95,Sheen_Weight=.5);n=N(m);v=n.co();w=n.n('TexWave');w.inputs['Scale'].default_value=2.2;w.inputs['Distortion'].default_value=3;w.wave_type='RINGS';n.l(v,w.inputs[0]);f=n.noise(v,500,2)
    n.l(n.ramp(w.outputs[1],(.0,(.48,.13,.08)),(.35,(.48,.13,.08)),(.38,(.80,.66,.42)),(.46,(.80,.66,.42)),(.49,(.10,.18,.28)),(.62,(.10,.18,.28)),(.65,(.48,.13,.08))),n.b.inputs[0]);n.l(n.bump(f,.002,.9),n.b.inputs['Normal']);return m
def popm():
    """popped popcorn: creamy white puffs, yellower and more see-through where the light comes through"""
    if 'pop' in lib._LIB:return lib._LIB['pop']
    c=(.95,.85,.60);m=M('pop',c,.62,Subsurface_Weight=.35,Subsurface_Scale=.006,Subsurface_Radius=(1,.75,.45));n=N(m);v=n.co();a=n.noise(v,90,5,.65);b=n.noise(v,420,3)
    n.l(n.tint(n.ramp(a,(.30,(.86,.66,.32)),(.55,(.96,.86,.60)),(.78,(.99,.94,.80))),.08),n.b.inputs[0]);n.l(n.bump(b,.0004,.5,n.bump(a,.0012,.5)),n.b.inputs['Normal']);return m
def hullm():return M('hull',(.30,.14,.05),.4,Specular_IOR_Level=.6)
def heapm():
    """the heap seen between the pieces: the same puffs in shadow"""
    if 'heapm' in lib._LIB:return lib._LIB['heapm']
    m=M('heapm',(.62,.52,.34),.8,Subsurface_Weight=.2,Subsurface_Scale=.01);n=N(m);v=n.co();a=n.noise(v,60,5,.7)
    n.l(n.ramp(a,(.35,(.46,.34,.16)),(.65,(.82,.68,.42))),n.b.inputs[0]);n.l(n.bump(a,.012,.8),n.b.inputs['Normal']);return m
def ceramic(name,c):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.12,Specular_IOR_Level=.6);n=N(m);v=n.co();a=n.noise(v,4,6,.6);n.l(n.ramp(a,(.3,dk(c,.92)),(.7,c)),n.b.inputs[0]);return m
# ---------- the popcorn: eight different pieces, used everywhere as instances
def piece(seed):
    r=random.Random(seed);mb=bpy.data.metaballs.new('p');mb.resolution=mb.render_resolution=.0075;mb.threshold=.5;o=link(bpy.data.objects.new('pc%d'%seed,mb))
    k=r.randint(5,8);c=Vector((0,0,0))
    for i in range(k):
        d=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,.8))).normalized()*r.uniform(.004,.0095);e=mb.elements.new();e.co=(c+d)*10;e.radius=r.uniform(.0085,.0125)*10
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o)
    v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3)*.1;s=r.uniform(0,99)
    # the wrinkled skin of a popped kernel
    q=np.array([noise.noise(Vector((p[0]*260+s,p[1]*260,p[2]*260))) for p in v],np.float32);dirn=v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-6);v=v+dirn*(q[:,None]*.0011);me.vertices.foreach_set('co',v.ravel());me.update()
    me.materials.append(popm());me.shade_smooth();ob=link(bpy.data.objects.new('piece%d'%seed,me))
    # a scrap of brown hull stuck to one side
    hd=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized();vv,ff=ball(1,10,6);hh=mesh('hull',[(p[0]*.0035,p[1]*.003,p[2]*.0009) for p in vv],ff,hullm(),True);hh.location=hd*.0085;hh.rotation_euler=Vector((0,0,1)).rotation_difference(hd).to_euler()
    hh.parent=ob;j=join([ob],'piece%d'%seed,True);return j
COL=[None]
def pieces():
    col=bpy.data.collections.new('pops')
    for i in range(8):col.objects.link(piece(30+i))
    COL[0]=col
    # the same pieces for the wide heaps of shakes 3 and 4, with light scattered on the surface only: from a metre away they look the same and render far faster
    c2=bpy.data.collections.new('popsfar');pm=M('popfar',(.95,.85,.60),.62);n=N(pm);a=n.noise(n.co(),90,2,.6);n.l(n.tint(n.ramp(a,(.30,(.86,.66,.32)),(.55,(.96,.86,.60)),(.78,(.99,.94,.80))),.08),n.b.inputs[0])
    for o in col.objects:
        me=o.data.copy();me.materials.clear();me.materials.append(pm);me.materials.append(hullm())
        for p in me.polygons:p.material_index=0 if o.data.materials[p.material_index].name.startswith('pop') else 1
        q=bpy.data.objects.new(o.name+'f',me);d=q.modifiers.new('d','DECIMATE');d.ratio=.25;link(q);q2=join([q],o.name+'f',True);c2.objects.link(q2)
    COL.append(c2);return col
def scatter(name,P,eras,smin=.85,smax=1.2,far=False):
    """instance pieces on the points P (n x 3), each turned and sized at random"""
    me=bpy.data.meshes.new(name);me.vertices.add(len(P));me.vertices.foreach_set('co',np.asarray(P,np.float32).ravel());me.update()
    r=np.random.default_rng(sum(map(ord,name))*7+len(P));a=me.attributes.new('rot','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',r.uniform(0,6.283,(len(P),3)).astype(np.float32).ravel())
    a=me.attributes.new('idx','INT','POINT');a.data.foreach_set('value',r.integers(0,8,len(P)).astype(np.int32))
    a=me.attributes.new('sc','FLOAT','POINT');a.data.foreach_set('value',r.uniform(smin,smax,len(P)).astype(np.float32))
    o=link(bpy.data.objects.new(name,me))
    gn='popinstf' if far else 'popinst';ng=bpy.data.node_groups.get(gn)
    if ng is None:
        ng=bpy.data.node_groups.new(gn,'GeometryNodeTree');ng.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry');ng.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry');nd=ng.nodes;l=ng.links.new
        gi=nd.new('NodeGroupInput');go=nd.new('NodeGroupOutput');ci=nd.new('GeometryNodeCollectionInfo');ci.inputs['Collection'].default_value=COL[1 if far else 0];ci.inputs['Separate Children'].default_value=True;ci.inputs['Reset Children'].default_value=True
        io=nd.new('GeometryNodeInstanceOnPoints');io.inputs['Pick Instance'].default_value=True;l(gi.outputs[0],io.inputs['Points']);l(ci.outputs[0],io.inputs['Instance'])
        def na(nm,t):q=nd.new('GeometryNodeInputNamedAttribute');q.data_type=t;q.inputs['Name'].default_value=nm;return q.outputs['Attribute']
        l(na('idx','INT'),io.inputs['Instance Index']);l(na('rot','FLOAT_VECTOR'),io.inputs['Rotation']);l(na('sc','FLOAT'),io.inputs['Scale']);l(io.outputs[0],go.inputs[0])
    o.modifiers.new('pops','NODES').node_group=ng;era(eras,o);return o
def surface_points(e,dens,box=None,seed=1,jit=.006,layers=2):
    """points on top of heap e: dens pieces per square metre and layer"""
    r=np.random.default_rng(seed);x0,x1,y0,y1=box or(-H.RX,H.RX,-H.RY,H.RY);A=(x1-x0)*(y1-y0);P=[]
    for L in range(layers):
        n=int(A*dens);x=r.uniform(x0,x1,n);y=r.uniform(y0,y1,n);t=H.top(e,x,y);ok=t>H.base(x,y)+.006
        if e==4:ok&=~((x<-2.42)&(y>H.DOOR[0]-.05)&(y<H.DOOR[1]+.05))
        P.append(np.stack([x[ok],y[ok],t[ok]-.004-L*.011+r.normal(0,jit*.5,ok.sum())],1))
    return np.concatenate(P)
def heapmesh(e,step=.02):
    """the heap's surface as one mesh, only where there is popcorn"""
    x=np.arange(-H.RX,H.RX+1e-6,step);y=np.arange(-H.RY,H.RY+1e-6,step);X,Y=np.meshgrid(x,y,indexing='xy');T=H.top(e,X,Y);B=H.base(X,Y);has=T>B+.003
    ny,nx=X.shape;idx=-np.ones((ny,nx),np.int64);vid=np.nonzero(has.ravel())[0];idx.ravel()[vid]=np.arange(len(vid));V=np.stack([X.ravel()[vid],Y.ravel()[vid],T.ravel()[vid]-.012],1)
    a=idx[:-1,:-1];b=idx[:-1,1:];c=idx[1:,1:];d=idx[1:,:-1];ok=(a>=0)&(b>=0)&(c>=0)&(d>=0);F=np.stack([a[ok],b[ok],c[ok],d[ok]],1)
    me=bpy.data.meshes.new('heap%d'%e);me.from_pydata(V.tolist(),[],F.tolist());me.update();me.materials.append(heapm());me.shade_smooth();o=link(bpy.data.objects.new('heap%d'%e,me));era([e],o);return o
def heaps():
    for e in(1,2,3,4):heapmesh(e)
    # dense where you look closely, thinner far away
    near=(-1.4,1.4,-2.25,.4)
    scatter('pops1',surface_points(1,3800,near,11),[1])
    scatter('pops2',surface_points(2,3800,near,12),[2],far=True)
    scatter('pops3n',surface_points(3,2600,near,13,layers=1),[3],far=True);scatter('pops3f',surface_points(3,2000,None,14,layers=1),[3],far=True)
    scatter('pops4n',surface_points(4,2600,(-2.5,2.5,-2.25,-.2),15,layers=1),[4],far=True);scatter('pops4f',surface_points(4,2000,(-2.5,2.5,-.2,2.25),16,layers=1),[4],far=True)
    # stray pieces on the rug and the cushions after the first shake
    r=np.random.default_rng(3);P=[]
    for _ in range(60):
        x,y=r.uniform(-1.0,1.0),r.uniform(-1.25,-.55);P.append((x,y,.012+.004))
    for _ in range(30):
        x,y=r.uniform(-.95,.95),r.uniform(-1.95,-1.3);P.append((x,y,H.SEAT+.012)) if abs(x)>.25 else 0
    scatter('stray1',P,[1]);scatter('stray2',[(x,y,z) for x,y,z in P if y>-1.2],[2])
# ---------- the bowl you hold, with its own heap
def bowl(name,eras,parent=None,big=0):
    cx,cy,z0,r,d=H.BOWL;e=link(bpy.data.objects.new(name,None));bf=set(S().objects);cm=ceramic('bowlc',(.55,.12,.10));wh=ceramic('bowlw',(.90,.88,.84))
    prof=[(.001,0),(.05,0),(.055,.006),(.06,.012)]+[(r*(.45+.55*math.sin(pi/2*k/10)),.012+(d-.012)*(k/10)**1.3) for k in range(11)]+[(r+.004,d+.002),(r+.006,d-.004)]
    o=lathe(prof,cm,48,(0,0,0),'bowl');o.data.shade_smooth();q=o.modifiers.new('s','SOLIDIFY');q.thickness=-.005
    o=lathe([(r*(.45+.55*math.sin(pi/2*k/10))-.0045,.017+(d-.017)*(k/10)**1.3) for k in range(10,-1,-1)]+[(.001,.017)],wh,48,(0,0,0),'inner');o.data.shade_smooth()
    # its heap: a dome over the rim, and pieces on it
    hh=[.020,.075,.075,.075,.075][big];X,Y=np.meshgrid(np.linspace(-r,r,40),np.linspace(-r,r,40));q=np.hypot(X,Y)/r*.97;Z=d+hh*np.sqrt(np.clip(1-q*q,0,1))-.01;ok=q<.97
    vv=[(float(X[i,j]),float(Y[i,j]),float(Z[i,j])) for i in range(40) for j in range(40)];ff=[(i*40+j,i*40+j+1,(i+1)*40+j+1,(i+1)*40+j) for i in range(39) for j in range(39) if ok[i,j] and ok[i,j+1] and ok[i+1,j] and ok[i+1,j+1]]
    mesh('bheap',vv,ff,heapm(),True)
    O=[o for o in S().objects if o not in bf and not o.parent]
    for o in O:o.parent=e
    rr=np.random.default_rng(len(name));P=[]
    for L in range(3):
        n=420;a=rr.uniform(0,6.283,n);s=np.sqrt(rr.uniform(0,1,n))*r*.93;x=s*np.cos(a);y=s*np.sin(a);qq=s/r;z=d+hh*np.sqrt(np.clip(1-qq*qq,0,1))-.004-L*.012
        P+=list(zip(x,y,z))
    if big:
        for _ in range(26):a=rr.uniform(0,6.283);P.append((math.cos(a)*(r+.01),math.sin(a)*(r+.01),d+.005))
    s=scatter(name+'p',P,eras);s.parent=e
    era(eras,O+[e]);e.location=(cx,cy,z0);BOWLS.append(e);return e
# ---------- the room
def couch():
    cl=cloth('couch',(.20,.27,.30));cl2=cloth('cushion',(.22,.30,.33));x0,x1,y0,y1=H.COUCH
    box((x1-x0,y1-y0-.05,.30),(0,(y0+y1)/2,.20),cl,bev=.03,name='base')
    box((x1-x0,.26,H.BACK-.05),(0,y0+.13,(H.BACK)/2+.02),cl,bev=.05,name='back')
    for s in(-1,1):box((.18,y1-y0,H.ARM-.06),(s*(x1-.09),(y0+y1)/2,(H.ARM)/2),cl,bev=.06,name='arm')
    for s in(-1,1):
        c=box((.92,.70,.13),(s*.46,-1.62,H.SEAT-.065),cl2,bev=.05,name='seat');c.modifiers['b'].segments=4
        c=box((.88,.20,.42),(s*.46,-2.00,.70),cl2,(math.radians(-10),0,0),bev=.07,name='backc');c.modifiers['b'].segments=4
    for x,c,a in((-.78,(.75,.55,.20),.3),(.80,(.60,.20,.15),-.25)):
        p=box((.40,.14,.40),(x,-1.86,.72),cloth('pil%d'%int(c[0]*100),c),(math.radians(-14),a*.3,a),bev=.08,name='pillow');p.modifiers['b'].segments=5
    # a knitted throw over the right arm
    tm=cloth('throw',(.80,.76,.66));box((.30,.70,.02),(1.0,-1.70,H.ARM+.01),tm,bev=.008,name='throw');box((.02,.70,.35),(1.10,-1.70,H.ARM-.17),tm,bev=.008,name='throw2')
    for s in(-1,1):
        for yy in(-2.15,-1.32):box((.05,.05,.06),(s*(x1-.06),yy,.03),wood('feet',(.18,.10,.05),2),bev=.01,name='foot')
def tv():
    x0,x1,y0,y1,z=H.TVSTAND;wd=wood('stand',(.30,.20,.12),0,.6)
    box((x1-x0,y1-y0,z),((x0+x1)/2,(y0+y1)/2,z/2),wd,bev=.01,name='stand')
    for s in(-1,1):box((.80,.01,.30),(s*.45,y0-.004,z/2),wood('standf',(.24,.15,.09),0,.55),bev=.004,name='sdoor')
    a,b,c,d=H.TV;box((b-a+.02,.05,d-c+.02),(0,2.08,(c+d)/2),M('tvbody',(.02,.02,.025),.3),bev=.006,name='tv')
    sm=M('screen',(0,0,0),.15);n=N(sm);g=n.n('TexCoord');x=n.n('SeparateXYZ');n.l(g.outputs['Generated'],x.inputs[0]);q=n.noise(n.co('Generated',(4,4,4)),3,4)
    ra=n.ramp(x.outputs[2],(.0,(.05,.06,.10)),(.36,(.10,.14,.22)),(.40,(.02,.02,.03)),(.55,(.60,.30,.12)),(.80,(.25,.30,.50)),(1,(.10,.15,.35)));b_=sm.node_tree.nodes['Principled BSDF'];n.l(ra,b_.inputs['Emission Color']);b_.inputs['Emission Strength'].default_value=2.2
    box((b-a,.004,d-c),(0,2.054,(c+d)/2),sm,bev=0,name='screen')
    lt=bpy.data.lights.new('tvl','AREA');lt.size=1.2;lt.size_y=.7;lt.color=(.55,.62,1.0);lt.energy=40;o=link(bpy.data.objects.new('tvl',lt));o.location=(0,2.0,.83);o.rotation_euler=(math.radians(-90),0,0)
    # a speaker each side, a game box, a plant
    for s in(-1,1):box((.12,.12,.20),(s*.82,2.02,z+.10),M('spk',(.05,.05,.05),.6),bev=.01,name='spk')
    box((.30,.20,.05),(-.40,2.05,.10),M('console',(.85,.85,.86),.3),bev=.006,name='console')
def plant(x,y):
    lathe([(.001,0),(.13,0),(.16,.30),(.17,.31),(.001,.31)],ceramic('pot',(.70,.60,.45)),28,(x,y,0),'pot').data.shade_smooth()
    lm=leafm('leaf',(.10,.25,.07));r=random.Random(int(x*10))
    for k in range(22):
        a=r.uniform(0,6.28);L=r.uniform(.35,.75);P=spline([(x,y,.30),(x+math.cos(a)*L*.25,y+math.sin(a)*L*.25,.30+L*.7),(x+math.cos(a)*L*.55,y+math.sin(a)*L*.55,.30+L*.85),(x+math.cos(a)*L*.75,y+math.sin(a)*L*.75,.30+L*.65)],5)
        tube(P,[.010*(1-i/len(P))+.002 for i in range(len(P))],lm,6)
        for i in range(2,len(P),2):
            d=(P[min(i+1,len(P)-1)]-P[i-1]).normalized();s=d.cross(Vector((0,0,1))).normalized()
            for q in(-1,1):c=P[i]+s*q*.05;mesh('lf',[P[i],P[i]+d*.04+s*q*.02,c+Vector((0,0,-.01)),P[i]+d*.02+s*q*.06],[(0,1,2,3)],lm)
def room():
    wp=paint('wallp',(.74,.64,.50),.3);bb=paint('base',(.90,.89,.86),.2);ce=paint('ceil',(.86,.85,.82),.2)
    flat(-H.RX,H.RX,-H.RY,H.RY,0,floorm(),'floor');flat(-H.RX,H.RX,-H.RY,H.RY,H.CEIL,ce,'ceil').data.flip_normals()
    rg=flat(-1.3,1.3,-1.25,.75,.006,rugm(),'rug');rg.modifiers.new('s','SOLIDIFY').thickness=.006
    # walls: the back, the front, the right one with a window hole, the left one with the door hole
    box((5.1,.06,H.CEIL),(0,-H.RY-.03,H.CEIL/2),wp,bev=0,name='wb');box((5.1,.06,H.CEIL),(0,H.RY+.03,H.CEIL/2),wp,bev=0,name='wf')
    y0,y1=-.85,.85;z0,z1=.85,2.10
    for (a,b,c,d) in((-H.RY,y0,0,H.CEIL),(y1,H.RY,0,H.CEIL),(y0,y1,0,z0),(y0,y1,z1,H.CEIL)):box((.06,b-a,d-c),(H.RX+.03,(a+b)/2,(c+d)/2),wp,bev=0,name='wr')
    d0,d1,dh=H.DOOR
    for (a,b,c,d) in((-H.RY,d0,0,H.CEIL),(d1,H.RY,0,H.CEIL),(d0,d1,dh,H.CEIL)):box((.12,b-a,d-c),(-H.RX-.06,(a+b)/2,(c+d)/2),wp,bev=0,name='wl')
    # trim: skirting all round, the door's casing, the window's frame and sill
    for (sz,loc) in(((5.0,.015,.10),(0,-H.RY+.008,.05)),((5.0,.015,.10),(0,H.RY-.008,.05)),((.015,4.5,.10),(H.RX-.008,0,.05)),((.015,d0+H.RY,.10),(-H.RX+.008,(d0-H.RY)/2,.05)),((.015,H.RY-d1,.10),(-H.RX+.008,(d1+H.RY)/2,.05))):box(sz,loc,bb,bev=.003,name='skirt')
    for yy in(d0-.04,d1+.04):box((.02,.07,dh+.04),(-H.RX+.01,yy,(dh+.04)/2),bb,bev=.004,name='casing')
    box((.02,d1-d0+.15,.07),(-H.RX+.01,(d0+d1)/2,dh+.035),bb,bev=.004,name='casing')
    for yy in(y0,0,y1):box((.07,.05,z1-z0),(H.RX-.005,yy,(z0+z1)/2),bb,bev=.004,name='wfr')
    for zz in(z0,z1):box((.07,y1-y0+.05,.05),(H.RX-.005,0,zz),bb,bev=.004,name='wfr')
    box((.16,y1-y0+.2,.03),(H.RX-.06,0,z0-.02),bb,bev=.005,name='sill')
    # night outside: a dark blue sky over the houses across the street, a few lit windows, a street light
    nm=M('night',(0,0,0),.5);n=N(nm);g=n.n('TexCoord');x=n.n('SeparateXYZ');n.l(g.outputs['Generated'],x.inputs[0]);b_=nm.node_tree.nodes['Principled BSDF']
    n.l(n.ramp(x.outputs[2],(.0,(.010,.010,.012)),(.36,(.012,.012,.016)),(.37,(.035,.050,.10)),(1,(.010,.020,.06))),b_.inputs['Emission Color']);b_.inputs['Emission Strength'].default_value=1.0
    box((.02,5,3),(H.RX+3.0,0,1.5),nm,bev=0,name='night')
    for yy,zz,c in((-.5,1.15,(1.0,.75,.40)),(.35,1.22,(1.0,.80,.50)),(.62,1.05,(.9,.85,.7))):box((.02,.14,.10),(H.RX+2.98,yy,zz),emit('lit%d'%int(yy*10+5),c,3),bev=0,name='litw')
    lt=bpy.data.lights.new('street','POINT');lt.energy=60;lt.color=(1,.62,.30);lt.shadow_soft_size=.3;o=link(bpy.data.objects.new('street',lt));o.location=(H.RX+2.0,-1.4,2.8)
    cm=cloth('curtain',(.62,.55,.42))
    for s in(-1,1):
        k=26;v=[];f=[]
        for i in range(k):
            yy=s*(y1+.05)-s*i*.012;xx=H.RX-.10+.035*math.sin(i*1.1)
            v+=[(xx,yy,z0-.15),(xx,yy,z1+.18)]
        f=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(k-1)];o=mesh('curtain',v,f,cm,True);o.modifiers.new('s','SOLIDIFY').thickness=.01
    tube([(H.RX-.10,y0-.4,z1+.22),(H.RX-.10,y1+.4,z1+.22)],[.012,.012],M('rod',(.15,.12,.10),.4,Metallic=.8),12)
    # pictures on the back wall over the couch and on the left wall
    for (x,y,w,h_,rot,c) in((-.55,-H.RY+.02,.45,.35,0,(.30,.45,.55)),(.35,-H.RY+.02,.70,.50,0,(.70,.55,.35))):
        box((w,.025,h_),(x,y,1.55),wood('frame',(.12,.08,.05),0,.5),bev=.005,name='frame');box((w-.06,.004,h_-.06),(x,y+.014,1.55),paint('art%d'%int(c[0]*100),c,.4),bev=0,name='art')
    # a bookcase by the window, a side table with the lamp by the couch, a plant in the corner
    bk=wood('shelf',(.42,.30,.18),0,.6);bx=2.30
    box((.36,1.0,1.9),(bx,1.55,.95),bk,bev=.008,name='case')
    for k in range(5):
        zz=.10+k*.42;box((.32,.95,.02),(bx-.02,1.55,zz),bk,bev=.003,name='sh')
        q=random.Random(k);yy=1.10
        while yy<1.98:
            w=q.uniform(.025,.05);hh=q.uniform(.24,.36);c=q.choice(((.55,.12,.10),(.12,.25,.45),(.15,.35,.20),(.80,.70,.50),(.30,.20,.15),(.85,.82,.75)));box((.22,w,hh),(bx-.04,yy+w/2,zz+.01+hh/2),cloth('book%d'%int(c[0]*100+c[2]*10),c),bev=.003,name='book');yy+=w+.003
    box((.45,.45,.55),(1.55,-1.85,.275),wood('side',(.32,.21,.12),0,.6),bev=.01,name='sidet')
    lathe([(.001,.55),(.08,.55),(.06,.60),(.02,.62),(.015,1.05),(.001,1.05)],ceramic('lampb',(.25,.35,.30)),24,(1.55,-1.85,0),'lampb').data.shade_smooth()
    o=lathe([(.20,.92),(.13,1.22)],M('shade',(.95,.88,.72),.8,Transmission_Weight=.25),32,(1.55,-1.85,0),'shade');o.modifiers.new('s','SOLIDIFY').thickness=.004
    lt=bpy.data.lights.new('lamp','POINT');lt.energy=55;lt.color=(1,.78,.52);lt.shadow_soft_size=.08;o=link(bpy.data.objects.new('lamp',lt));o.location=(1.55,-1.85,1.06)
    plant(-2.10,-1.85)
    # the ceiling light, low for the movie
    lathe([(.001,H.CEIL-.001),(.22,H.CEIL-.001),(.21,H.CEIL-.06),(.12,H.CEIL-.09),(.001,H.CEIL-.095)],M('globe',(.95,.92,.85),.3,Transmission_Weight=.6),32,(0,0,0),'clight').data.shade_smooth()
    lt=bpy.data.lights.new('cl','AREA');lt.size=.3;lt.color=(1,.84,.62);lt.energy=60;o=link(bpy.data.objects.new('cl',lt));o.location=(0,0,H.CEIL-.12);o.rotation_euler=(0,0,0)
    # the coffee table with the remote and a mug
    a,b,c,d,z=H.TABLE;tw=wood('table',(.40,.27,.15),0,.45);box((b-a,d-c,.04),((a+b)/2,(c+d)/2,z-.02),tw,bev=.008,name='ttop')
    for xx in(a+.05,b-.05):
        for yy in(c+.05,d-.05):box((.04,.04,z-.04),(xx,yy,(z-.04)/2),tw,bev=.004,name='tleg')
    box((.05,.17,.018),(.22,-.30,z+.009),M('remote',(.04,.04,.045),.4),(0,0,.3),bev=.005,name='remote')
    lathe([(.001,z),(.04,z),(.042,z+.09),(.038,z+.092),(.036,z+.006),(.001,z+.006)],ceramic('mug',(.85,.80,.20)),24,(-.25,-.25,0),'mug').data.shade_smooth()
    ERA.append((None,set()))
def hall():
    """behind the door: a bright hallway, and Dad's arm coming in with his bowl"""
    d0,d1,dh=H.DOOR;wp=paint('hallp',(.80,.76,.66),.3)
    box((.06,3,2.5),(-H.RX-1.4,1.0,1.25),wp,bev=0,name='hallwall');flat(-H.RX-1.4,-H.RX,-.5,2.6,0,floorm(),'hfloor')
    lt=bpy.data.lights.new('hall','AREA');lt.size=.5;lt.color=(1,.86,.66);lt.energy=120;o=link(bpy.data.objects.new('hall',lt));o.location=(-H.RX-.7,1.1,2.4)
    # the door: hinged at its far edge (y1), opens into the room until it hits the popcorn
    h=link(bpy.data.objects.new('DOOR',None));h.location=(-H.RX+.02,d1-.01,0);bf=set(S().objects);dp=paint('doorp',(.90,.89,.86),.25);w=d1-d0-.03
    box((.04,w,dh-.025),(0,-w/2,(dh-.025)/2+.018),dp,bev=.004,name='door')
    for zz in(.30,1.25):box((.012,w-.16,.70 if zz>1 else .80),(.02,-w/2,zz+.40),dp,bev=.01,name='panel')
    br=M('brassd',(.78,.58,.30),.25,Metallic=1);lathe([(.001,0),(.028,0),(.03,.008),(.012,.012),(.012,.05),(.022,.06),(.024,.075),(.001,.08)],br,20,(0,0,0),'knob').rotation_euler=(0,math.radians(90),0)
    S().objects['knob'].location=(.02,-w+.07,1.0)
    for o in [o for o in S().objects if o not in bf and not o.parent]:o.parent=h
    DOOR.append(h)
    # Dad's arm: a plaid sleeve from the hall, his hand under a full bowl
    e=link(bpy.data.objects.new('DADARM',None));bf=set(S().objects);pl=cloth('plaid',(.30,.10,.10))
    pm=M('plaid',(.3,.1,.1),.9,Sheen_Weight=.3);n=N(pm);ch=n.n('TexChecker');ch.inputs['Scale'].default_value=60;ch.inputs['Color1'].default_value=(.35,.06,.05,1);ch.inputs['Color2'].default_value=(.10,.10,.14,1);n.l(n.co(),ch.inputs['Vector']);n.l(ch.outputs[0],n.b.inputs[0])
    tube(spline([(-.70,0,-.10),(-.40,0,-.04),(-.10,0,0)],6),[.055]*16,pm,24,lambda i,a:.05*noise.noise((math.cos(a)*2,math.sin(a)*2,i*.3)),'dsleeve',1)
    lib.UP[0]=Vector((0,0,1));hd=hand((-.02,0,.0),(0,0,math.radians(-90)),1,.35);hd.scale=(1.2,)*3
    b=bowl('dadbowl',[0,1,2,3,4],None,1);b.location=(.10,0,.03);b.scale=(1.0,)*3;b.parent=e
    for o in [o for o in S().objects if o not in bf and not o.parent and o is not e]:o.parent=e
    DADARM.append(e);LIVE.append(e)
def world():
    pieces();room();hall();heaps();couch();tv();burst()
    sn=S().world or bpy.data.worlds.new('w');S().world=sn;sn.use_nodes=True;sn.node_tree.nodes['Background'].inputs[0].default_value=(.004,.006,.012,1)
# ---------- you
def you():
    hd=cloth('hoodie',(.20,.32,.46));cf=cloth('cuff',(.15,.25,.37))
    root=link(bpy.data.objects.new('YOU',None));A=[]
    # sitting: legs forward over the edge of the cushion, socks on the rug; built in world metres from eye EYE0, then parented
    ex,ey,ez=plan.EYE0;b=set(S().objects);lib.UP[0]=Vector((0,1,.45))
    for s in(-1,1):
        leg((s*.10,-1.60,.50),(s*.125,-1.16,.53),(s*.13,-1.06,.10),s);sockfoot(Vector((s*.13,-1.10,.012)),(0,0,-s*.12),s,cloth('sock',(.82,.80,.76)),cloth('sock2',(.60,.60,.62)))
    L=join([o for o in S().objects if o not in b and not o.parent],'legs');lib.UP[0]=Vector((0,0,1))
    def ring(z,wd,dp,y,k=48):
        wv=lambda q:.010*noise.noise((math.cos(q)*3,math.sin(q)*3,z*11))
        return [((wd+wv(q))*math.cos(q),y+(dp+wv(q+2))*math.sin(q),z) for q in[2*pi*j/k for j in range(k)]]
    BD=loft([ring(*q) for q in((ez-.30,.150,.080,ey+.01),(ez-.40,.155,.085,ey+.01),(ez-.50,.158,.088,ey+.01),(ez-.58,.162,.092,ey+.01),(ez-.64,.165,.094,ey))],hd,'belly',True,2)
    # the arms, two ways: holding the bowl on your knees, and holding it up off the heap
    for nm,bz,by,grp in(('low',H.BOWL[2],0,LOW),('high',HIGHZ,HIGHY,HIGH)):
        for s in(-1,1):
            b=set(S().objects);Sh=Vector((s*.20,ey+.04,ez-.22));W=Vector((s*.215,H.BOWL[1]+by-.04,bz+H.BOWL[4]+.010));E_=Sh.lerp(W,.5)+Vector((s*.10,-.03,-.10 if nm=='low' else -.13))
            Q=spline([Sh-(E_-Sh).normalized()*.10,Sh,Sh.lerp(E_,.5),E_,E_.lerp(W,.5),W],10);tube(Q,[mix3(i/(len(Q)-1),[(0,.075),(.15,.066),(.55,.053),(1,.040)]) for i in range(len(Q))],hd,40,lambda i,a:.16*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*5,math.sin(a)*1.3,i*.22)))*3))**2,'sl',1)
            d=(W-E_).normalized();tube([W-d*.004,W+d*.004,W+d*.03,W+d*.038],[.036,.039,.036,.033],cf,32,lambda i,a:.03*math.sin(a*26))
            hand(W+d*.075+Vector((0,0,.012)),(math.radians(-10),s*math.radians(25),math.radians(90 if s>0 else -90)),s,1.05)
            o=join([o for o in S().objects if o not in b and not o.parent],f'arm{nm}{s}');grp.append(o);A.append(o)
    bl=bowl('mybowl',[0,1,2,3,4],None,0);bb=bowl('mybowl2',[1,2,3,4],None,1);BOWLS[:]=[bl,bb]
    for o in [L,BD]+A:
        mw=o.matrix_world.copy();o.parent=root;o.matrix_parent_inverse=Matrix.Translation(-Vector(plan.EYE0))
    for o in(bl,bb):o.parent=root;o.matrix_parent_inverse=Matrix.Translation(-Vector(plan.EYE0))
    BODY.extend([BD]);root.location=plan.EYE0
    for o in[L,BD]+A:o.visible_shadow=False
    return root,L,A
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.03;c.clip_end=200;return C
def burst():
    """pieces that fly up out of the bowl on every shake"""
    r=random.Random(9)
    for i in range(70):
        o=link(bpy.data.objects.new('fly',COL[0].objects[i%8].data));o.hide_render=True
        a=r.uniform(0,6.283);sp=r.uniform(.6,2.6);v=Vector((math.cos(a)*sp*.45,math.sin(a)*sp*.45-.15,r.uniform(1.6,3.6)));o['v']=list(v);o['w']=[r.uniform(-14,14) for _ in range(3)];o['d']=r.uniform(0,.12);BURST.append(o);LIVE.append(o)
SUN=[None];LAST=[-1]
def pose(t,root,L,A,C,swallow=None):
    """put everything where it is at time t, world metres"""
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw));C.data.angle=math.radians(plan.fov(t))
    e=plan.era(t)
    if LAST[0]!=e:
        for o,es in ERA:
            if o is not None:o.hide_render=e not in es;o.hide_viewport=e not in es
        hi=plan.high(t)
        for o in HIGH:o.hide_render=not hi
        for o in LOW:o.hide_render=hi
        L.hide_render=e>=2
        BOWLS[0].hide_render=e>=1
        for o in BOWLS[0].children_recursive:o.hide_render=e>=1
        for o in BOWLS[1].children_recursive:o.hide_render=e<1
        LAST[0]=e
    ex,ey,ez=plan.EYE4 if e>=4 else plan.EYE0;sk=plan.shake(t);j=sk*math.sin(t*2*math.pi*7.5)
    root.location=(ex,ey,ez);root.rotation_euler=(0,0,math.radians(max(-40,min(40,.8*yw))))
    bz=(HIGHZ-H.BOWL[2]) if plan.high(t) else 0;by=HIGHY if plan.high(t) else 0
    for b in BOWLS:b.location=Vector((H.BOWL[0],H.BOWL[1]+by+.006*j,H.BOWL[2]+bz+.018*j));b.rotation_euler=(.05*j,.04*math.sin(t*2*math.pi*6.1)*sk,0)
    for a in A:a.location=Vector((0,.006*j,.018*j));a.rotation_euler=(0,0,0)
    # the burst: pieces thrown up out of the bowl, falling back
    d=plan.burst(t);bw=Vector((H.BOWL[0],H.BOWL[1]+by,H.BOWL[2]+bz+H.BOWL[4]+.03))+(root.location-Vector(plan.EYE0))
    for o in BURST:
        if d is None or d<o['d']:o.hide_render=True;o.location=bw;continue
        q=d-o['d'];v=Vector(o['v']);o.location=bw+v*q+Vector((0,0,-4.9*q*q));o.rotation_euler=[w*q for w in o['w']];o.hide_render=False
    DOOR[0].rotation_euler=(0,0,math.radians(plan.door(t)))
    k=plan.dadarm(t);d0,d1,dh=H.DOOR;DADARM[0].location=Vector((-H.RX-.75+1.05*k,d0+.14,1.62+.03*math.sin(t*3)*k));DADARM[0].rotation_euler=(0,0,0);DADARM[0].hide_render=k<=0
    for o in DADARM[0].children_recursive:o.hide_render=k<=0
