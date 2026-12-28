"""Boston's North End, 1919, as a storybook: the street, the tank, the elevated railway, the firehouse, the harbor, and small rooms for the cutaways"""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib;from lib import *;from people import *;import numpy as np
G={}            # named groups of objects, shown per shot
def grp(name,objs):G.setdefault(name,[]).extend(objs);return objs
def newobjs(fn,*a,**k):
    b=set(S().objects);r=fn(*a,**k);return [o for o in S().objects if o not in b],r
def brick(name,c,sc=1.0):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.85);n=N(m);v=n.co();br=n.n('TexBrick');br.inputs['Scale'].default_value=4.2*sc;br.inputs['Mortar Size'].default_value=.012;br.inputs['Brick Width'].default_value=.5;br.inputs['Row Height'].default_value=.25;br.inputs['Color1'].default_value=(*c,1);br.inputs['Color2'].default_value=(*dk(c,.78),1);br.inputs['Mortar'].default_value=(.42,.38,.33,1);n.l(v,br.inputs['Vector']);a=n.noise(v,1.5,4)
    x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.5;n.l(br.outputs['Color'],x.inputs[1]);n.l(n.ramp(a,(.3,(.8,)*3),(.7,(1.15,)*3)),x.inputs[2]);n.l(x.outputs[0],n.b.inputs[0]);n.l(n.bump(br.outputs['Fac'],.01,.5),n.b.inputs['Normal']);return m
def cobble():
    m=M('cobble',(.30,.28,.26),.8);n=N(m);v=n.co();vo=n.n('TexVoronoi');vo.inputs['Scale'].default_value=6.5;vo.feature='DISTANCE_TO_EDGE';n.l(v,vo.inputs['Vector']);c=n.n('TexVoronoi');c.inputs['Scale'].default_value=6.5;n.l(v,c.inputs['Vector'])
    col=n.ramp(c.outputs['Color'],(0,(.20,.19,.17)),(.5,(.30,.28,.24)),(1,(.38,.34,.28)));x=n.n('MixRGB');n.l(n.ramp(vo.outputs['Distance'],(0,(1,)*3),(.06,(0,)*3)),x.inputs[0]);n.l(col,x.inputs[1]);x.inputs[2].default_value=(.10,.09,.08,1);n.l(x.outputs[0],n.b.inputs[0]);n.l(n.bump(vo.outputs['Distance'],.03,.8),n.b.inputs['Normal']);return m
def molm():
    if 'molasses' in lib._LIB:return lib._LIB['molasses']
    m=M('molasses',(.16,.065,.015),.28,Coat_Weight=.3,Coat_Roughness=.12,Specular_IOR_Level=.3,Subsurface_Weight=.35,Subsurface_Scale=.08);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Subsurface Radius'].default_value=(1,.38,.06)
    n=N(m);v=n.co();fl=n.n('Mapping');fl.inputs['Scale'].default_value=(1,1,1);n.l(n.n('TexCoord').outputs['Object'],fl.inputs[0]);st=n.noise(fl.outputs[0],1.4,6,.65)
    n.l(n.ramp(st,(.35,(.07,.026,.006)),(.6,(.15,.06,.014)),(.8,(.24,.10,.025))),n.b.inputs[0]);n.l(n.ramp(st,(.3,(.18,)*3),(.7,(.40,)*3)),n.b.inputs['Roughness'])
    n.l(n.bump(st,.15,.45,n.bump(n.noise(v,.5,5,.6),.4,.3,n.bump(n.noise(v,9,3),.01,.12))),n.b.inputs['Normal']);lib._LIB['molasses']=m;return m
def rowhouse(x,y,side,w,h,c,seed):
    """a brick rowhouse facing the street (side -1: on the left, facing +x)"""
    r=random.Random(seed);O=[];b=brick(f'brick{seed%5}',c);tr=paint('trim',(.80,.77,.70));gl=M('glassw',(.06,.07,.08),.05,Specular_IOR_Level=.9);fx=x+side*.0
    O.append(box((7,w,h),(x+side*3.5,y,h/2),b,bev=0))
    nf=int(h/3.2)
    for fl in range(nf):
        z=1.9+fl*3.2 if fl else 1.6
        for k in range(2 if w<7 else 3):
            yy=y-w/2+(k+.5)*w/(2 if w<7 else 3)
            if fl==0 and k==0:
                O.append(box((.12,1.0,2.2),(x-side*.02,yy,1.1),paint(f'door{seed%4}',[(.25,.10,.07),(.10,.18,.15),(.12,.12,.20),(.35,.28,.12)][seed%4]),bev=.01));O.append(box((.16,1.25,.16),(x-side*.04,yy,2.3),tr,bev=.01));continue
            O.append(box((.12,.95,1.45),(x-side*.01,yy,z),gl,bev=0));O.append(box((.06,.04,1.45),(x-side*.07,yy,z),tr,bev=0));O.append(box((.06,.95,.04),(x-side*.07,yy,z+.15),tr,bev=0))
            O.append(box((.16,1.15,.12),(x-side*.06,yy,z-.80),tr,bev=.01));O.append(box((.16,1.1,.18),(x-side*.06,yy,z+.84),b,bev=.01))
            if r.random()<.3:O.append(box((.05,.80,.70),(x-side*.03,yy,z-.1),cloth(f'curt{seed%3}',[(.70,.62,.45),(.55,.20,.15),(.65,.65,.60)][seed%3]),bev=0))
    O.append(box((.6,w+.1,.35),(x-side*.15,y,h+.1),tr,bev=.02));O.append(box((.4,w+.1,.2),(x-side*.12,y,3.0),tr,bev=.01))
    if r.random()<.5:
        aw=cloth(f'awn{seed%3}',[(.55,.12,.10),(.15,.30,.22),(.60,.50,.20)][seed%3]);O.append(box((1.6,w*.8,.06),(x-side*.8,y,2.8),aw,(0,side*-.35,0),bev=0))
    return O
def street():
    """the street at the origin, running along +y toward the harbor. Left: rowhouses. Right: rowhouses, then the firehouse, the tank and the water"""
    O=[];O.append(box((14,240,.2),(0,40,-.1),cobble(),bev=0));sw=wood('walk',(.50,.47,.42),0,.9)
    for s in(-1,1):O.append(box((3,240,.3),(s*8.5,40,0),sw,bev=.02))
    cs=[(.50,.22,.15),(.42,.18,.13),(.56,.30,.20),(.38,.22,.18),(.60,.36,.26)];r=random.Random(3);y=-70
    while y<150:
        w=r.uniform(6,9);h=r.choice([9.6,12.8,12.8,16]);O+=rowhouse(-10,y+w/2,-1,w,h,r.choice(cs),int(y)+500);y+=w
    y=-70
    while y<44:
        w=r.uniform(6,9);h=r.choice([9.6,12.8,16]);O+=rowhouse(10,y+w/2,1,w,h,r.choice(cs),int(y)+900);y+=w
    O.append(box((80,60,.2),(46,92,-.15),wood('yard',(.36,.33,.28),0,.9),bev=0))
    wt=M('harbor',(.02,.07,.09),.06,Specular_IOR_Level=.6);n=N(wt);v=n.co();n.l(n.bump(n.noise(v,.15,5),.3,.3),n.b.inputs['Normal']);O.append(mesh('water',[(-200,124,-.6),(400,124,-.6),(400,800,-.6),(-200,800,-.6)],[(0,1,2,3)],wt));O.append(mesh('water2',[(68,-200,-.6),(400,-200,-.6),(400,124,-.6),(68,124,-.6)],[(0,1,2,3)],wt))
    O.append(box((140,4,1.0),(30,122,-.3),wood('pier',(.30,.24,.18),0,.8),bev=0))
    for k in range(5):
        x=-40+k*45;O.append(box((14,5,3),(x,170+k*9,.8),paint(f'hull{k%3}',[(.15,.15,.18),(.45,.10,.08),(.12,.25,.30)][k%3]),bev=.4));O.append(box((5,3,3),(x+2,170+k*9,3.5),paint('cabin',(.80,.78,.72)),bev=.2));O.append(tube([(x-2,170+k*9,3),(x-2,170+k*9,7)],[.4,.35],paint('funnel',(.10,.10,.10)),12))
    for k in range(4):
        x=-120+k*80;O.append(box((70,20,r.uniform(10,22)),(x,260,8),brick('brickfar',(.45,.35,.30)),bev=0))
    return grp('street',O)
def elevated():
    st=M('steel',(.12,.14,.14),.45,Metallic=.6);O=[];LEGS=[]
    for y in range(-64,128,8):
        for x in(1.5,5.5):l=box((.35,.35,6.4),(x,y,3.2),st,bev=.03);LEGS.append(l)
        O.append(box((4.6,.4,.5),(3.5,y,6.5),st,bev=.02))
    for x in(1.5,5.5):O.append(box((.4,192,.7),(x,32,6.9),st,bev=.02))
    O.append(box((4.6,192,.25),(3.5,32,7.3),wood('ties',(.28,.20,.14),1),bev=0))
    for x in(2.75,4.25):O.append(box((.12,192,.14),(x,32,7.5),M('rail',(.4,.4,.42),.3,Metallic=1),bev=0))
    car=[box((3.2,14,3.0),(3.5,22,9.0),paint('car',(.20,.32,.20)),bev=.25),box((3.4,14.4,.3),(3.5,22,10.6),paint('carroof',(.18,.18,.18)),bev=.1)]
    for k in range(6):car.append(box((3.25,1.2,1.0),(3.5,16.5+k*2.2,9.4),M('glassw',(.06,.07,.08),.05),bev=0))
    G['legs']=LEGS;return grp('street',O+LEGS+car)
def firehouse():
    b=brick('firebr',(.55,.20,.14));tr=paint('trim',(.80,.77,.70));O=[box((12,11,11),(14,57,5.5),b,bev=0)]
    for k,yy in enumerate((54,60)):O.append(box((.2,3.6,4.2),(7.95,yy,2.1),paint('firedoor',(.55,.08,.06)),bev=.02));O.append(box((.25,4.0,.3),(7.92,yy,4.35),tr,bev=.01))
    for yy in(53.5,57,60.5):O.append(box((.15,1.2,1.6),(7.98,yy,7.5),M('glassw',(.06,.07,.08),.05),bev=0))
    O.append(box((.6,11.2,.5),(8.1,57,11.1),tr,bev=.02))
    return grp('fire',O)
TANKS=[]
def tank():
    """the tank: 90 ft wide, 50 ft tall, riveted steel painted brown, built as 16 staves so it can split"""
    R_=13.7;H_=15.2;cx,cy=24,96;br=M('tankpaint',(.22,.12,.055),.5,Coat_Weight=.15);n=N(br);co=n.n('TexCoord').outputs['Object']
    # steel plates in rows, a ring of rivets along every seam, rust-brown paint, dark molasses streaks low down
    sp=n.n('SeparateXYZ');n.l(co,sp.inputs[0]);ang=n.n('Math');ang.operation='ARCTAN2';n.l(sp.outputs['Y'],ang.inputs[0]);n.l(sp.outputs['X'],ang.inputs[1]);u=n.n('Math');u.operation='MULTIPLY';n.l(ang.outputs[0],u.inputs[0]);u.inputs[1].default_value=R_
    cc=n.n('CombineXYZ');n.l(u.outputs[0],cc.inputs[0]);n.l(sp.outputs['Z'],cc.inputs[1]);pl=n.n('TexBrick');pl.offset=.5;pl.inputs['Scale'].default_value=1;pl.inputs['Brick Width'].default_value=4.0;pl.inputs['Row Height'].default_value=2.5;pl.inputs['Mortar Size'].default_value=.025;pl.inputs['Mortar Smooth'].default_value=.6;n.l(cc.outputs[0],pl.inputs['Vector'])
    rv=n.n('TexBrick');rv.offset=0;rv.inputs['Scale'].default_value=1;rv.inputs['Brick Width'].default_value=.16;rv.inputs['Row Height'].default_value=2.5;rv.inputs['Mortar Size'].default_value=.0;n.l(cc.outputs[0],rv.inputs['Vector'])
    vo=n.n('TexVoronoi');vo.inputs['Scale'].default_value=6.2;n.l(cc.outputs[0],vo.inputs['Vector']);dots=n.ramp(vo.outputs['Distance'],(.10,(1,)*3),(.16,(0,)*3))
    seam=n.ramp(pl.outputs['Fac'],(.0,(0,)*3),(.9,(0,)*3),(1,(1,)*3));rr=n.n('Math');rr.operation='MULTIPLY';n.l(dots,rr.inputs[0]);n.l(n.ramp(pl.outputs['Fac'],(0,(0,)*3),(.6,(0,)*3),(1,(1,)*3)),rr.inputs[1])
    var=n.noise(co,.25,5,.6);base=n.ramp(var,(.3,(.17,.09,.04)),(.7,(.25,.14,.065)))
    lowm=n.n('MapRange');n.l(sp.outputs['Z'],lowm.inputs[0]);lowm.inputs[1].default_value=4;lowm.inputs[2].default_value=0;st=n.n('TexWave');st.bands_direction='X';st.inputs['Scale'].default_value=.6;st.inputs['Distortion'].default_value=2;n.l(cc.outputs[0],st.inputs[0]);stm=n.n('Math');stm.operation='MULTIPLY';n.l(n.ramp(st.outputs[0],(.92,(0,)*3),(.97,(1,)*3)),stm.inputs[0]);n.l(lowm.outputs[0],stm.inputs[1])
    col=n.n('MixRGB');n.l(stm.outputs[0],col.inputs[0]);n.l(base,col.inputs[1]);col.inputs[2].default_value=(.06,.025,.008,1);n.l(col.outputs[0],n.b.inputs[0]);n.l(n.ramp(stm.outputs[0],(0,(.5,)*3),(1,(.15,)*3)),n.b.inputs['Roughness'])
    hb=n.n('Math');hb.operation='ADD';n.l(seam,hb.inputs[0]);n.l(rr.outputs[0],hb.inputs[1]);n.l(n.bump(hb.outputs[0],.03,.7,n.bump(var,.05,.2)),n.b.inputs['Normal'])
    k=16;O=[]
    for i in range(k):
        a0,a1=2*pi*i/k,2*pi*(i+1)/k;V=[];F=[]
        for j in range(5):
            a=a0+(a1-a0)*j/4
            for z in(0,H_):V.append((R_*math.cos(a),R_*math.sin(a),z))
        F=[(2*j,2*j+2,2*j+3,2*j+1) for j in range(4)];o=mesh('stave',V,F,br,True);o.modifiers.new('s','SOLIDIFY').thickness=.25;pv=link(bpy.data.objects.new('pv',None));pv.location=(cx+R_*math.cos((a0+a1)/2),cy+R_*math.sin((a0+a1)/2),0);o.parent=pv;o.location=(cx-pv.location.x,cy-pv.location.y,0);TANKS.append((pv,(a0+a1)/2));O.append(o)
    roof=mesh('roof',[(cx,cy,H_+3.5)]+[(cx+R_*1.01*math.cos(2*pi*j/48),cy+R_*1.01*math.sin(2*pi*j/48),H_) for j in range(48)],[(0,1+j,1+(j+1)%48) for j in range(48)],br,False);O.append(roof)
    G['roof']=[roof];return grp('street',O)
WAVE={}
def wave():
    """a wall of molasses, its front at y=0 of its own frame, spreading across the street; behind it a flood a metre deep"""
    nx,ny=60,70;V=[]
    for j in range(ny+1):
        yy=120*(j/ny)**1.7
        for i in range(nx+1):
            x=-22+44*i/nx;fo=3.5*noise.noise((x*.05,7,0))+1.2*noise.noise((x*.2,9,0));u=yy-fo;prof=(1.0*math.exp(-((u-7)/5.5)**2) if u<7 else 1.0*math.exp(-((u-7)/9)**2))+.22*math.exp(-max(u,0)/28)+.06
            z=prof*(1+.28*noise.noise((x*.07,yy*.05,1))+.10*noise.noise((x*.3,yy*.3,4)))+.025*noise.noise((x*.8,yy*.8,2))
            if u<2.5:z*=max(0,u/2.5)**.7
            lean=-1.2*max(0,prof-.6)*math.exp(-((u-6)/3)**2)
            V.append((x,yy+lean,max(z,0)))
    F=[(j*(nx+1)+i,(j+1)*(nx+1)+i,(j+1)*(nx+1)+i+1,j*(nx+1)+i+1) for j in range(ny) for i in range(nx)];o=mesh('wave',V,F,molm(),True);o.modifiers.new('s','SUBSURF').render_levels=1;WAVE['o']=o
    v_,f_=ball(1,48,30);b=mesh('gush',[(p[0]*(1+.35*noise.noise((p[0]*1.6,p[1]*1.6,p[2]*1.6)))-.4*max(0,-p[0]),p[1]*(1+.3*noise.noise((p[1]*2,p[2]*2,4))),max(p[2],-.3)*(1+.25*noise.noise((p[2]*2,p[0]*2,7)))) for p in v_],f_,molm(),True);b.modifiers.new('s','SUBSURF').render_levels=1;WAVE['gush']=b;D=[];r=random.Random(8)
    for k in range(0):
        x=r.uniform(-12,12);yy=r.uniform(3.2,7);z=1.0*math.exp(-((yy-4.5)/3.2)**2)+.22*math.exp(-yy/28)+.06
        if k%3==0:q=tube([(0,0,-.5),(0,0,.5)],[.38,.42],wood('barrel',(.40,.24,.12),2),18)
        else:q=box((r.uniform(1.5,3.5),.25,.12),(0,0,0),wood('plank',(.45,.32,.18),0),bev=.02)
        q.location=(x,yy,z);q.rotation_euler=(r.uniform(0,3),r.uniform(0,3),r.uniform(0,3));q.parent=o;D.append(q)
    WAVE['deb']=D;return grp('wave',[o,b]+D)
def crowd():
    O=[]
    cs=[(.30,.28,.25),(.45,.18,.12),(.20,.22,.30),(.40,.35,.22),(.25,.30,.22)];r=random.Random(11)
    spots=[(-7.6,6),(-8.2,14),(8.0,9),(7.4,22),(-8.0,30),(8.3,36),(-7.7,44),(-2.5,18),(1.5,30),(8.8,78),(9.5,82.5),(7.8,84)]
    for i,(x,y) in enumerate(spots):
        p=person(f'cr{i}',top=r.choice(cs),pants=(.18,.16,.15),hat=r.choice(['cap','bowler','bun']),hatc=r.choice([(.2,.18,.16),(.10,.10,.10),(.35,.28,.2)]),dress=r.random()<.35,skin=r.randrange(4),mouth='smile' if r.random()<.6 else 'flat',kid=r.random()<.2,mustache=r.random()<.3,arms=((r.uniform(0,.3),.1),(r.uniform(0,.3),.1)))
        p.location=(x,y,0);p.rotation_euler[2]=r.uniform(-1,1)+(pi/2 if x<0 else -pi/2)*.5;O.append(p)
    wg=[box((1.8,3.2,1.0),(-3.5,40,1.2),wood('wagon',(.40,.26,.14),1),bev=.05)]
    for s in(-1,1):
        for yy in(39,41.2):wg.append(tube([(-3.5+s*1.0,yy,.55),(-3.5+s*1.1,yy,.55)],[.55,.55],wood('wheel',(.30,.18,.10),0),20))
    G['crowd']=O;return grp('street',O+wg)
def kids():
    a=person('kid1',top=(.62,.20,.12),pants=(.22,.20,.16),hat='cap',hatc=(.40,.30,.18),kid=True,mouth='smile',skin=0,arms=((1.15,.15),(1.15,-.05)),iris=(.30,.45,.25))
    b=person('kid2',top=(.25,.38,.55),dress=True,hat='bun',hair=(.30,.15,.06),kid=True,mouth='o',skin=3,arms=((1.2,0),(1.2,.1)))
    cup=M('tin',(.60,.60,.58),.3,Metallic=1);O=[a,b]
    for p,x in((a,-1.2),(b,.2)):p.location=(cx_k-.5,cy_k+x,0);p.rotation_euler[2]=math.atan2(8.6-(cx_k-.5),-(87.6-(cy_k+x)))*.55+(-pi/2)*.45
    for x in(-1.2,.2):c=tube([(cx_k-.12,cy_k+x+.25,.0),(cx_k-.12,cy_k+x+.25,.13)],[.055,.065],cup,16);O.append(c)
    drops=[mesh('drop',[(p[0]*.04,p[1]*.04,p[2]*.07) for p in ball(1,12,8)[0]],ball(1,12,8)[1],molm(),True) for _ in range(3)];G['drops']=drops
    return grp('kids',O+drops)
cx_k,cy_k=10.6,90.5     # under the tank wall, on the street side (tank centre 24,96, r 13.7)
def painter():
    w=person('painter',top=(.55,.50,.42),pants=(.22,.20,.18),hat='cap',hatc=(.28,.24,.20),susp=(.30,.12,.08),mustache=True,mouth='flat',arms=((1.2,.05),(.4,.1)),brows=-.6)
    w.location=(10.0,99,2.0);w.rotation_euler[2]=-3.23;wd=wood('ladder',(.45,.32,.18),2)
    L=[w];[L.append(box((.08,.08,4.2),(9.6,99+s*.3,2.0),wd,(0,-.25,0),bev=0)) for s in(-1,1)];[L.append(box((.06,.6,.06),(9.6-.25*z/4,99,z),wd,bev=0)) for z in (.5,1.2,1.9,2.6,3.3)]
    br=box((.06,.12,.06),(10.55,98.7,3.95),wood('brush',(.5,.35,.2),2),bev=.01);L.append(br);ptc=box((.02,1.6,1.4),(10.50,98.4,3.8),M('freshpaint',(.12,.06,.022),.45,Coat_Weight=.2),(0,0,-.18),bev=0);G['patch']=[ptc];L.append(ptc)
    lk=box((.03,.12,2.4),(10.49,97.9,3.4),molm(),(0,0,-.18),bev=0);L.append(lk);G['leak']=[lk];return grp('painter',L)
# ---------- small rooms for cutaways (x = 1000 and on)
def room(x0,wallc=(.42,.30,.22),paper=True):
    O=[box((8,.2,6),(x0,2.5,3),soft(f'wall{x0}',wallc,.85),bev=0),box((8,8,.2),(x0,0,-.1),wood('floorw',(.30,.20,.13),0,.8),bev=0),box((.2,8,6),(x0-4,0,3),soft(f'wall{x0}',wallc,.85),bev=0),box((.2,8,6),(x0+4,0,3),soft(f'wall{x0}',wallc,.85),bev=0)]
    O.append(box((6,1.4,.08),(x0,.3,.86),wood('desk',(.36,.22,.12),0,.6),bev=.02));O.append(box((5.6,1.2,.8),(x0,.35,.42),wood('desk',(.36,.22,.12),0,.6),bev=.02))
    O.append(box((1.6,.1,1.8),(x0+1.8,2.38,2.6),M('winsky',(.7,.8,.9),.5,Emission_Color=(.75,.85,1,1),Emission_Strength=2.5),bev=0));O.append(box((1.8,.12,2.0),(x0+1.8,2.42,2.6),paint('trim',(.80,.77,.70)),bev=0))
    for k,(px,pz,e,c) in enumerate(((-2.5,4.5,500,(1,.85,.65)),(2.5,4.0,280,(.8,.88,1)))):
        L=bpy.data.lights.new(f'rl{x0}{k}','AREA');L.energy=e;L.size=2.5;L.color=c;o=link(bpy.data.objects.new(f'rl{x0}{k}',L));o.location=(x0+px,-2.5,pz);o.rotation_euler=Vector((-px,2.5,-pz+1)).to_track_quat('-Z','Y').to_euler();O.append(o)
    lamp=[tube([(x0-2.2,.5,.9),(x0-2.2,.5,1.5)],[.03,.03],M('brass',(.7,.48,.18),.3,Metallic=1),10),mesh('shade',[(x0-2.2+math.cos(a)*r_,.5+math.sin(a)*r_,z) for r_,z in((.12,1.62),(.28,1.42)) for a in[2*pi*j/24 for j in range(24)]],[(j,(j+1)%24,24+(j+1)%24,24+j) for j in range(24)],M('lampsh',(.25,.45,.25),.4,Emission_Color=(1,.9,.6,1),Emission_Strength=.6),True)]
    return O+lamp
def tex_image(name,w,h,draw):
    import cairocffi as C
    sf=C.ImageSurface(C.FORMAT_ARGB32,w,h);c=C.Context(sf);draw(c,w,h);p=f'/tmp/claude-0/{name}.png';sf.write_to_png(p);im=bpy.data.images.load(p);return im
def imgmat(name,im,rough=.7):
    m=M(name,(1,1,1),rough);n=N(m);t=n.n('TexImage');t.image=im;t.interpolation='Cubic';n.l(n.n('TexCoord').outputs['UV'],t.inputs[0]);n.l(t.outputs[0],n.b.inputs[0]);return m
def plane(name,w,h,loc,rot,m):
    o=mesh(name,[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],m,loc=loc);o.rotation_euler=rot;uv=o.data.uv_layers.new();uv.data.foreach_set('uv',[0,0,1,0,1,1,0,1]);return o
def blueprint(stamp):
    def d(c,w,h):
        c.set_source_rgb(.10,.25,.48);c.paint();c.set_source_rgba(1,1,1,.12);c.set_line_width(1)
        for i in range(0,w,32):c.move_to(i,0);c.line_to(i,h);c.stroke()
        for i in range(0,h,32):c.move_to(0,i);c.line_to(w,i);c.stroke()
        c.set_source_rgba(.92,.95,1,.95);c.set_line_width(5);cx,cy=w*.42,h*.55;c.rectangle(cx-260,cy-170,520,340);c.stroke();c.save();c.translate(cx,cy-170);c.scale(1,.25);c.arc(0,0,260,0,2*pi);c.restore();c.stroke()
        for k in range(1,6):c.move_to(cx-260,cy-170+k*57);c.line_to(cx+260,cy-170+k*57);c.set_line_width(2);c.stroke()
        c.select_font_face('Fira Sans',0,1);c.set_font_size(52);c.move_to(60,110);c.show_text('MOLASSES TANK');c.set_font_size(34);c.move_to(60,165);c.show_text('COMMERCIAL ST.  50 FT x 90 FT');c.move_to(cx+290,cy);c.show_text('50 FT')
        c.set_font_size(40);c.move_to(80,h-140);c.show_text('WATER TEST');c.rectangle(380,h-180,48,48);c.set_line_width(4);c.stroke()
        if stamp=='test':c.set_source_rgba(.92,.12,.10,.95);c.select_font_face('Anton',0,0);c.set_font_size(78);c.move_to(460,h-128);c.show_text('NEVER');c.set_line_width(7);c.move_to(380,h-180);c.line_to(428,h-132);c.move_to(428,h-180);c.line_to(380,h-132);c.stroke();c.set_source_rgba(.92,.95,1,.95);c.select_font_face('Fira Sans',0,1)
        if stamp=='law':
            c.set_source_rgba(.85,.10,.08,.9);c.set_line_width(8);c.arc(w-230,h-190,120,0,2*pi);c.stroke();c.arc(w-230,h-190,96,0,2*pi);c.set_line_width(3);c.stroke();c.set_font_size(30);c.move_to(w-330,h-200);c.show_text('LICENSED');c.move_to(w-325,h-160);c.show_text('ENGINEER')
            c.set_source_rgba(.92,.95,1,.95);c.set_line_width(4);c.move_to(380,h-150);c.line_to(398,h-136);c.line_to(430,h-178);c.stroke()
    return imgmat(f'bp{stamp}',tex_image(f'bp{stamp}',1400,1000,d),.6)
def cutaways():
    x0=1000;O=room(x0);r=random.Random(2)
    # use: a barrel, bottles, a shell
    U=[tube([(x0-.72,.3,.9),(x0-.72,.3,1.6)],[.28,.31],wood('barrel',(.40,.24,.12),2),24,lambda i,a:0,'barrel')]
    for z in(.97,1.25,1.53):U.append(tube([(x0-.72,.3,z-.03),(x0-.72,.3,z+.03)],[.32,.32],M('hoop',(.25,.25,.25),.4,Metallic=.8),24))
    for k in range(3):U.append(tube([(x0-.22+k*.2,-.05,.9),(x0-.22+k*.2,-.05,1.18),(x0-.22+k*.2,-.05,1.24),(x0-.22+k*.2,-.05,1.36)],[.07,.07,.03,.025],M('amber',(.55,.25,.05),.05,Transmission_Weight=.85),16))
    U.append(tube([(x0+.62,.1,.9),(x0+.62,.1,1.35),(x0+.62,.1,1.55),(x0+.62,.1,1.62)],[.13,.13,.10,.03],M('brassb',(.75,.52,.20),.25,Metallic=1),24))
    G['use']=U
    G['bp']=[plane('bpt',2.1,1.5,(x0,.15,.91),(0,0,0),blueprint('test'))];G['bp'][0].rotation_euler=(-pi/2+.0,0,0)
    G['bpl']=[plane('bpl',2.1,1.5,(x0,.15,.912),(-pi/2,0,0),blueprint('law'))];G['bp0']=[plane('bp0',2.1,1.5,(x0,.15,.911),(-pi/2,0,0),blueprint('plain'))]
    stamp=[tube([(0,0,0),(0,0,.10)],[.13,.13],wood('stampw',(.30,.18,.08),2),20),tube([(0,0,.10),(0,0,.30)],[.04,.05],wood('stampw',(.30,.18,.08),2),12),mesh('knob2',*ball(.07,16,10),wood('stampw',(.30,.18,.08),2),True,loc=(0,0,.34))];st=join(stamp,'stamp');G['stamp']=[st]
    boss=person('boss',top=(.80,.78,.72),pants=(.12,.12,.14),jacket=(.14,.14,.17),hat='bowler',hatc=(.08,.08,.08),mustache=True,mouth='flat',brows=-.8,arms=((.9,.15),(.9,.15)),iris=(.35,.30,.20));boss.location=(x0,1.2,0);G['boss']=[boss]
    led=[box((.9,.6,.06),(x0-.3,-.05,.93),M('ledger',(.85,.82,.72),.7),(0,0,.1),bev=.01),box((.45,.4,.25),(x0+.8,-.05,1.02),M('adder',(.10,.10,.11),.3,Metallic=.5),bev=.04)];G['ledger']=led
    hand=[tube([(x0+.55,-.9,1.5),(x0+.25,-.45,1.25)],[.06,.055],soft('sleeve',(.80,.80,.76)),16),mesh('hnd',*ball(.06,16,10),skinm('skin0',SK[0]),True,loc=(x0+.22,-.40,1.22))];G['hand']=hand
    eng=person('engineer',top=(.82,.82,.80),pants=(.20,.20,.22),jacket=(.25,.28,.32),hat=None,mouth='smile',arms=((.9,.15),(.9,.15)),skin=1,iris=(.30,.25,.18));eng.location=(x0,1.2,0);G['eng']=[eng]
    grp('room',O)
    # the thermometer, against the sky
    x1=2000;th=[box((.9,.12,3.6),(x1,0,2.2),wood('board',(.55,.40,.22),2,.7),bev=.05),tube([(x1,-.12,.75),(x1,-.12,3.7)],[.09,.09],M('glass2',(.9,.95,1),.05,Transmission_Weight=.9,IOR=1.05),16),mesh('bulb',*ball(.16,24,14),M('merc',(.75,.05,.03),.25,Emission_Color=(.9,.1,.05,1),Emission_Strength=.6),True,loc=(x1,-.12,.68))]
    def d(c,w,h):
        c.set_source_rgb(.90,.86,.76);c.paint();c.set_source_rgb(.12,.08,.05);c.select_font_face('Fira Sans',0,1);c.set_font_size(54)
        for k,tv in enumerate(range(0,61,10)):y=h-160-k*(h-320)/6;c.move_to(40,y+14);c.show_text(f'{tv}°');c.rectangle(150,y-2,60,5);c.fill()
    th.append(plane('scale',.8,3.3,(x1+.0,-.065,2.25),(0,0,0),imgmat('thscale',tex_image('thscale',300,1200,d),.6)))
    mc=tube([(x1,-.12,0),(x1,-.12,1)],[.045,.045],M('merc',(.75,.05,.03),.25),12);mc.location=(0,0,.75);G['merc']=[mc];th.append(mc)
    G['thermo']=th+[box((40,.2,30),(x1,30,10),M('skyback',(.4,.6,.85),.5,Emission_Color=(.45,.65,.95,1),Emission_Strength=1.2),bev=0),box((40,40,.2),(x1,0,-.1),wood('grassb',(.20,.35,.12),0,.9),bev=0)]
    # the newspaper
    x2=3000
    def nd(c,w,h):
        c.set_source_rgb(.88,.85,.76);c.paint();c.set_source_rgb(.1,.09,.08);c.select_font_face('Gelasio',0,1);c.set_font_size(84);c.move_to(80,140);c.show_text('THE EVENING COURIER');c.set_line_width(4);c.move_to(60,175);c.line_to(w-60,175);c.stroke()
        c.select_font_face('Anton',0,0);c.set_font_size(170);c.move_to(80,380);c.show_text('BOMB BLAMED');c.set_font_size(110);c.move_to(80,520);c.show_text('FOR TANK BURST')
        c.select_font_face('Gelasio',0,0);c.set_font_size(30)
        for k in range(14):
            c.rectangle(80+(k%2)*560,580+(k//2)*48,500,14);c.set_source_rgba(.1,.09,.08,.35);c.fill()
    G['news']=[plane('paper',2.0,1.45,(x2,0,.912),(-pi/2+.0,0,.06),imgmat('news',tex_image('news',1400,1000,nd),.8)),box((5,3,.08),(x2,.4,.86),wood('desk',(.36,.22,.12),0,.6),bev=.02)]
    grp('news',G['news']+room(x2,(.30,.32,.28)))
    # the court
    x3=4000;C_=room(x3,(.30,.20,.13));C_.append(box((4.5,1.2,1.6),(x3,1.0,.8),wood('bench',(.28,.15,.08),0,.5),bev=.04));C_.append(box((4.7,1.3,.1),(x3,1.0,1.65),wood('bench',(.28,.15,.08),0,.5),bev=.02))
    jd=person('judge',top=(.06,.06,.07),dress=True,hat=None,hair=(.75,.74,.72),mouth='flat',brows=-.5,arms=((1.0,.15),(1.3,.05)),skin=0,iris=(.25,.25,.25));jd.location=(x3,1.75,.85);G['judge']=[jd]
    gv=join([tube([(0,-.12,0),(0,.12,0)],[.06,.06],wood('gavel',(.35,.18,.08),1),16),tube([(0,0,0),(.35,0,-.05)],[.018,.022],wood('gavel',(.35,.18,.08),1),10)],'gavel');gv.location=(x3+.42,1.05,1.75);G['gavel']=[gv]
    for k in range(2):C_.append(box((.6,.05,2.4),(x3-1.6+k*3.2,2.38,3.4),cloth('flagc',[(.55,.08,.06),(.12,.15,.35)][k]),bev=0))
    grp('court',C_)
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.lens=35;c.clip_start=.05;c.clip_end=5000;return C
def build():
    street();elevated();firehouse();tank();wave();crowd();kids();painter();cutaways()
    s=sky(24,40,.20,.30,1.0,scale=1.0,cseed=1.2);G['sky']=s
    sun=bpy.data.lights.new('sun','SUN');sun.energy=4.5;sun.color=(1,.86,.68);sun.angle=math.radians(3);so=link(bpy.data.objects.new('sun',sun));so.rotation_euler=(math.radians(62),0,math.radians(220));G['sun']=so
def extras():
    s=person('stuckman',top=(.40,.35,.25),pants=(.20,.18,.16),hat='cap',hatc=(.25,.22,.2),arms=((2.2,.3),(1.6,-.2)),mouth='o',brows=.8);s.location=(-2,10,-.55);s.rotation_euler=(.25,0,pi*.15);G['stuck']=[s]
    m=person('modern',top=(.85,.30,.25),pants=(.18,.25,.45),hat=None,hair=(.12,.07,.04),skin=2,mouth='smile',arms=((.1,.12),(.1,.12)),iris=(.20,.15,.10),brows=.4);m.location=(-1,8.6,0);m.rotation_euler[2]=-.12;G['modern']=[m]
def pose(t,C):
    from plan import es
    import plan
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw));C.data.lens=plan.lens(t);C.data.dof.use_dof=plan.dof(t)>0;C.data.dof.focus_distance=max(.3,plan.dof(t));C.data.dof.aperture_fstop=2.4
    sn=plan.shot(t);vis=set(plan.S_[sn][4])
    for g,objs in G.items():
        if g in('sky','sun','legs','roof','drops','patch','leak','bp0'):continue
        for o in objs:o.hide_render=g not in vis
    for g in('drops','patch','leak'):
        for o in G[g]:o.hide_render=('kids' if g=='drops' else 'painter') not in vis
    if sn=='smell':
        for o in G['legs']+G['crowd']+G['roof']:o.hide_render=True
        for pv,_ in TANKS:
            for ch in pv.children:ch.hide_render=True
        for o in S().objects:
            if o.name.startswith(('stave','roof','car','box')) and o in G['street'] and o.location.z>5.5:o.hide_render=True
    # the wave
    ws=plan.wavestate(t);w=WAVE['o']
    if ws:w.location=(0,ws[0],0);w.scale=(1,1,ws[1]);w.hide_render=False
    else:w.hide_render=True
    b=plan.burst(t);g=WAVE['gush'];g.hide_render=not(sn=='burst');R_=13.7
    g.location=(24-R_-6*b,96,1+2*b);g.scale=(1+11*b,1.5+8*b,1+4.5*b)
    for pv,a in TANKS:
        fall=b*max(0,1-abs(((a-pi+pi)%(2*pi))-pi)/.45)*1.35
        ax=Vector((-math.sin(a),math.cos(a),0));from mathutils import Matrix;pv.rotation_euler=Matrix.Rotation(-fall,4,ax).to_euler()
    for o in G['roof']:o.location=(0,0,-6*b) if b>0 else (0,0,0);o.rotation_euler=(0,.18*b,0)
    # legs snap as the front passes, the firehouse slides
    for l in G['legs']:
        hit=ws is not None and ws[0]<l.location.y-1 and ws[1]>4 and sn in('rail','fire','toll')
        k=min(1,(l.location.y-1-(ws[0] if ws else 0))/6) if hit else (1 if t>plan.t1('rail') and sn!='smell' and l.location.y<48 else 0)
        l.rotation_euler=(-.55*max(0,k),.08*max(0,k),0)
    fo=G['fire']
    if ws and sn=='fire':k=min(1,max(0,(60-ws[0])/8))
    else:k=1 if t>plan.t1('fire') and sn!='smell' else 0
    for o in fo:o.matrix_world=o.matrix_world  # keep
    FH.location=(1.6*k,0,0);FH.rotation_euler=(0,-.06*k,.05*k)
    # drips, paint, gavel, stamp, thermometer
    for i,d in enumerate(G['drops']):u=(t*1.1+i*.33)%1;cy=cy_k-1.2+1.4*(i%2)+.25;d.location=(cx_k-.12,cy,1.6-1.45*u*u);d.scale=(1,1,1+.8*u)
    pu=plan.frac(t,'paint') if sn=='paint' else (1 if t>plan.t1('paint') else 0);G['patch'][0].scale=(1,max(.001,es(pu*1.25)),max(.001,es(pu*1.25)))
    gv=G['gavel'][0];gu=plan.frac(t,'court');hit=math.exp(-((gu-.62)/.06)**2);gv.rotation_euler=(0,0,0);gv.location.z=1.75+.28*(1-hit) if sn=='court' else 1.75
    su=plan.frac(t,'law');sd=math.exp(-((su-.45)/.12)**2);G['stamp'][0].location=(1000+.55,.15,.91+.55*(1-sd));G['bpl'][0].hide_render=not(sn=='law' and su>.45);G['bp0'][0].hide_render=not(sn=='law' and su<=.45);G['bp'][0].hide_render=not(sn in('test','boss'))
    for o in G['hand']:o.location=(0,0,.55*(1-sd))
    zt=1.04+(3.46-1.04)*plan.temp(t)/60;G['merc'][0].scale=(1,1,zt-.75)
    sk=G['sky'];L=plan.light(t);sun=G['sun'].data
    if L==0:sk.sun_elevation=math.radians(24);sun.energy=4.5;sun.color=(1,.86,.68);G['sun'].rotation_euler=(math.radians(66),0,math.radians(220))
    elif L==1:sk.sun_elevation=math.radians(3);sun.energy=1.6;sun.color=(1,.55,.30);G['sun'].rotation_euler=(math.radians(86),0,math.radians(235))
    else:sk.sun_elevation=math.radians(55);sun.energy=4.0;sun.color=(1,.95,.85);G['sun'].rotation_euler=(math.radians(35),0,math.radians(200))
    hb_=bpy.data.materials['harbor'].node_tree.nodes['Principled BSDF'];hb_.inputs['Base Color'].default_value=(.16,.07,.02,1) if sn=='harbor' else (.02,.07,.09,1);hb_.inputs['Roughness'].default_value=.38 if sn=='harbor' else .06
    sb=bpy.data.materials.get('skyback')
    if sb:b_=sb.node_tree.nodes['Principled BSDF'];b_.inputs['Emission Color'].default_value=(.95,.45,.25,1) if L==1 else (.45,.65,.95,1);b_.inputs['Emission Strength'].default_value=.7 if L==1 else 1.2
FH=None
def build2():
    global FH
    build();extras();FH=link(bpy.data.objects.new('firehouse',None))
    for o in G['fire']:o.parent=FH
