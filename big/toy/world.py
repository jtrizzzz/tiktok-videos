"""a bright toy island, an original cartoon hero, a squad, a fort, the storm"""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan
FORT=[];LIVE=[];SUBS=[];JET=[];BODY=[];TR=[];ARMS={};STORMO=[]
def lodhouse(x,y,rot,r,flat=False):
    cs=[(.62,.68,.70),(.70,.60,.42),(.44,.52,.44),(.68,.64,.56),(.50,.30,.24),(.36,.42,.50)];rs=[(.10,.10,.10),(.16,.10,.075),(.12,.13,.15),(.20,.15,.12)]
    i=r.randrange(6);j=r.randrange(4);w,d,h,rf=r.uniform(7.5,10.5),r.uniform(7,9),r.choice([3.2,5.2,5.4]),r.uniform(1.6,2.5);e=link(bpy.data.objects.new('lh',None));e.location=(x,y,0);e.rotation_euler[2]=rot;m=paint(f'lod{i}',cs[i]);rm=wood(f'roof{j}',rs[j],0,.95);gl=M('glass',(.02,.03,.04),.04);tr=paint('trim',(.80,.79,.75));O=[box((w,d,h),(0,0,h/2),m,bev=0)]
    a,b=w/2,d/2;O.append(mesh('g',[(-a,-b,h),(a,-b,h),(0,-b,h+rf),(-a,b,h),(a,b,h),(0,b,h+rf)],[(0,1,2),(4,3,5)],m));k=.4
    for s in(-1,1):O.append(box((math.hypot(a+k,rf),d+.8,.14),(s*(a+k)/2,0,h+rf/2-.02),rm,(0,s*math.atan2(rf,a),0),bev=0))
    for s in(-1,1):
        for xx in(-w*.3,0,w*.3):
            for z in([1.5,4] if h>4 else [1.6]):O+=[box((1.1,.06,1.3),(xx,s*b,z),gl,bev=0),box((1.35,.04,1.55),(xx,s*b,z),tr,bev=0)]
    O.append(box((.7,.7,1.8),(w*.2,1,h+rf*.8),wood('brick',(.30,.11,.07),0,.95),bev=0))
    if r.random()<.6:O.append(box((3.6,6,2.6),(a+1.8,-1,1.3),m,bev=0));O.append(box((4,6.4,.15),(a+1.8,-1,2.68),rm,bev=0));O.append(box((2.8,.06,2.1),(a+1.8,-4.03,1.1),tr,bev=0))
    for o in O:o.parent=e
    return e
def blobtree(x,y,s,r,i,z=0):
    v,f=ball(1,14,9);sd=r.uniform(0,90);c=[(.045,.10,.018),(.075,.13,.022),(.055,.115,.03)][i%3];m=lib._LIB.get(f'crown{i%3}')
    if not m:m=M(f'crown{i%3}',c,.8);n=N(m);q=n.co();a=n.noise(q,2.2,6,.7);n.l(n.ramp(a,(.3,dk(c,.30)),(.52,c),(.75,dk(c,1.7))),n.b.inputs[0]);n.l(n.bump(a,.6,1),n.b.inputs['Normal'])
    w=[];z0=s*.95
    for p in v:p=Vector(p);k=s*(.62+.42*noise.noise(p*1.6+Vector((sd,0,0)))+.16*noise.noise(p*4.5+Vector((sd,3,0))));w.append((x+p.x*k,y+p.y*k,z+z0+p.z*k*.95))
    mesh('bt',w,f,m,True);box((s*.09,s*.09,z0+.5),(x,y,z+z0/2-.25),wood('bark',(.13,.09,.06),2,.95),bev=0)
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
def toy(name,c,r=.35,coat=.4):
    """bright painted plastic with a soft surface"""
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,r,Coat_Weight=coat,Coat_Roughness=.25);n=N(m);v=n.co();a=n.noise(v,6,4,.6);n.l(n.ramp(a,(.3,dk(c,.92)),(.7,dk(c,1.06))),n.b.inputs[0]);n.l(n.bump(n.noise(v,90,3),.0008,.25),n.b.inputs['Normal']);return m
def fabric(name,c):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.8,Sheen_Weight=.5);n=N(m);v=n.co();n.l(n.ramp(n.noise(v,14,4),(.3,dk(c,.85)),(.7,dk(c,1.08))),n.b.inputs[0]);n.l(n.bump(n.noise(v,260,3),.0012,.5),n.b.inputs['Normal']);return m
def hero(cs,name='hero',gun=False):
    """a chunky cartoon player: big head, hoodie, cap on backwards, chunky shoes. Faces +y, feet at the origin.
    cs: (hoodie, pants, cap, shoes, skin, hair)"""
    hd,pn,cp,sh,sk,hr=cs;O=[];root=link(bpy.data.objects.new(name,None))
    H=fabric(name+'hd',hd);Pn=fabric(name+'pn',pn);Cp=toy(name+'cp',cp);Sh=toy(name+'sh',sh);Sk=M(name+'sk',sk,.5,Subsurface_Weight=.12,Subsurface_Scale=.01);Hr=fabric(name+'hr',hr);wh=toy('white',(.85,.85,.82));bl=M('eyeblk',(.01,.01,.012),.15,Coat_Weight=1)
    for s in(-1,1):
        O.append(box((.15,.30,.12),(s*.11,.04,.06),Sh,bev=.05));O.append(box((.155,.31,.03),(s*.11,.04,.015),wh,bev=.012))
        O.append(tube([(s*.105,0,.84),(s*.11,.01,.45),(s*.11,0,.12)],[.085,.075,.07],Pn,24,lambda i,a:.04*noise.noise((math.cos(a)*2,math.sin(a)*2,i+s)),'leg',1))
    def ring(z,w,d,y=0,k=40):return [(w*math.cos(a)*(1+.04*noise.noise((math.cos(a)*2,math.sin(a)*2,z*4))),y+d*math.sin(a),z) for a in[2*pi*j/k for j in range(k)]]
    O.append(loft([ring(*q) for q in((.78,.21,.15),(.84,.225,.16),(1.0,.225,.16),(1.18,.245,.165),(1.30,.255,.155),(1.38,.20,.12),(1.43,.10,.085))],H,'torso',True,2))
    O.append(loft([ring(*q) for q in((.80,.205,.145),(.74,.205,.145),(.72,.19,.135))],fabric(name+'rib',dk(hd,.7)),'hem',True,1))
    O.append(tube([(-.13,-.02,1.40),(-.09,-.13,1.45),(.09,-.13,1.45),(.13,-.02,1.40)],[.06,.07,.07,.06],H,20,None,'hood',1))
    O.append(box((.18,.03,.12),(0,.15,1.0),fabric(name+'pk',dk(hd,.8)),bev=.02))
    hc=Vector((0,.01,1.63));v,f=ball(1,40,26)
    O.append(mesh('head',[(hc.x+p[0]*.20,hc.y+p[1]*.19,hc.z+p[2]*.21) for p in v],f,Sk,True))
    for s in(-1,1):
        O.append(mesh('eyew',[(hc.x+s*.07+p[0]*.050,hc.y+.150+p[1]*.03,hc.z+.02+p[2]*.062) for p in v],f,toy('eyewh',(.88,.88,.86),.2),True))
        O.append(mesh('eye',[(hc.x+s*.066+p[0]*.030,hc.y+.176+p[1]*.016,hc.z+.012+p[2]*.040) for p in v],f,bl,True))
        O.append(mesh('glint',[(hc.x+s*.066+.012+p[0]*.009,hc.y+.191+p[1]*.004,hc.z+.03+p[2]*.011) for p in v],f,M('glint',(.9,.9,.9),.1,Emission_Color=(1,1,1,1),Emission_Strength=1.5),True))
        O.append(box((.075,.025,.018),(hc.x+s*.075,hc.y+.172,hc.z+.098),Hr,(0,s*.22,0),bev=.008))
        O.append(mesh('ear',[(hc.x+s*.195+p[0]*.025,hc.y+p[1]*.045,hc.z+p[2]*.06) for p in v],f,Sk,True))
    O.append(mesh('nose',[(hc.x+p[0]*.025,hc.y+.195+p[1]*.02,hc.z-.03+p[2]*.022) for p in v],f,Sk,True))
    O.append(tube(spline([(-.06,hc.y+.168,hc.z-.08),(-.02,hc.y+.185,hc.z-.105),(.03,hc.y+.183,hc.z-.10),(.065,hc.y+.165,hc.z-.07)],6),[.009]*19,M('mouth',(.22,.04,.03),.4),8))
    O.append(mesh('cap',[(hc.x+p[0]*.212,hc.y+p[1]*.202-.008,hc.z+.06+max(p[2],.18)*.19) for p in v],[q for q in f if all(v[i][2]>.15 for i in q)],Cp,True))
    br=mesh('brim',[(math.cos(a)*r_*.17,-.12-math.sin(a)*q_,hc.z+.10+.01*(q_>.1)) for r_,q_ in((1,.0),(.9,.16)) for a in[pi*j/14 for j in range(15)]],[(j,j+1,16+j,15+j) for j in range(14)],Cp,True);br.modifiers.new('s','SOLIDIFY').thickness=.012;O.append(br)
    O.append(mesh('hair',[(hc.x+p[0]*.205,hc.y+p[1]*.195+.005,hc.z+p[2]*.205) for p in v],[q for q in f if all(-.35<v[i][2]<.5 and v[i][1]<-.15 for i in q)],Hr,True))
    O.append(box((.30,.14,.34),(0,-.21,1.10),toy(name+'bag',dk(cp,.8)),bev=.05))
    body=join(O,name+'body');body.parent=root;arms=[]
    for s in(-1,1):
        sh_=link(bpy.data.objects.new(name+'sh',None));sh_.location=(s*.27,0,1.31);sh_.parent=root
        ua=tube([(0,0,.03),(s*.015,.01,-.14),(s*.02,.01,-.27)],[.088,.080,.074],H,22,None,'ua',1);ua.parent=sh_
        el=link(bpy.data.objects.new(name+'el',None));el.location=(s*.02,.01,-.27);el.parent=sh_
        fa=tube([(0,0,0),(0,.005,-.13),(0,.01,-.24)],[.074,.068,.062],H,22,None,'fa',1);fa.parent=el
        cf=tube([(0,.01,-.22),(0,.01,-.26)],[.07,.07],fabric(name+'rib',dk(hd,.7)),20);cf.parent=el
        hm=mesh('hand',[(p[0]*.066,.015+p[1]*.058,-.32+p[2]*.075) for p in v],f,Sk,True);hm.parent=el
        th=mesh('thumb',[(-s*.05+p[0]*.026,.05+p[1]*.026,-.29+p[2]*.04) for p in v],f,Sk,True);th.parent=el
        arms.append((sh_,el))
    if gun:
        e=arms[1][1];g=[box((.06,.42,.09),(0,.16,-.31),toy('gunb',(.12,.12,.14)),bev=.015),box((.05,.12,.11),(0,.02,-.38),toy('gunb',(.12,.12,.14)),bev=.015),box((.065,.14,.05),(0,.30,-.27),toy('gunor',(.9,.35,.02)),bev=.012)]
        for q in g:q.parent=e
    return root,arms
def potion(parent):
    gl=M('pglass',(.9,.95,1),.02,Transmission_Weight=1,IOR=1.45);lq=M('pliq',(.05,.35,.95),.1,Emission_Color=(.15,.55,1,1),Emission_Strength=2.5);v,f=ball(1,28,18)
    o=[mesh('flask',[(p[0]*.055,p[1]*.055,p[2]*.06) for p in v],f,gl,True),mesh('liq',[(p[0]*.048,p[1]*.048,min(p[2],.4)*.052) for p in v],f,lq,True),tube([(0,0,.05),(0,0,.11)],[.022,.02],gl,16),box((.04,.04,.03),(0,0,.125),wood('cork',(.45,.30,.15)),bev=.008)]
    e=link(bpy.data.objects.new('potion',None))
    for q in o:q.parent=e
    e.parent=parent;e.location=(0,.07,-.32);return e
def island():
    """rolling grass hills, sand at the shore, a bright sea"""
    gm=M('igrass',(.10,.42,.05),.75);n=N(gm);v=n.co();a=n.noise(v,.004,6,.6);b=n.noise(v,.12,5,.7);c=n.ramp(a,(.3,(.07,.32,.03)),(.5,(.12,.45,.05)),(.7,(.20,.52,.06)));x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.5;n.l(c,x.inputs[1]);n.l(n.ramp(b,(.3,(.8,)*3),(.7,(1.2,)*3)),x.inputs[2])
    sp=n.n('SeparateXYZ');n.l(v,sp.inputs[0]);sd=n.n('MapRange');n.l(sp.outputs['Z'],sd.inputs[0]);sd.inputs[1].default_value=-.3;sd.inputs[2].default_value=-1.8;y=n.n('MixRGB');n.l(sd.outputs[0],y.inputs[0]);n.l(x.outputs[0],y.inputs[1]);y.inputs[2].default_value=(.75,.62,.38,1);n.l(y.outputs[0],n.b.inputs[0]);n.l(n.bump(b,.6,.5),n.b.inputs['Normal'])
    C0=Vector((0,500,0));R=1500;nr,na=90,160;V=[(C0.x,C0.y,8)]
    def zf(x,y):
        d=(Vector((x,y,0))-C0).length;hill=28*noise.noise((x/420,y/420,1))+10*noise.noise((x/120,y/120,2))+16;near=min(1,max(0,(math.hypot(x,y)-50)/250))
        return max(-6,hill*near*min(1,max(0,(R-d)/260)))-6*max(0,(d-R+150)/150)
    for i in range(1,nr+1):
        r=R*1.2*(i/nr)**1.6
        for j in range(na):a=2*pi*j/na;x=C0.x+r*math.cos(a);y=C0.y+r*math.sin(a);V.append((x,y,zf(x,y)))
    F=[(0,1+j,1+(j+1)%na) for j in range(na)]+[(1+(i-1)*na+j,1+i*na+j,1+i*na+(j+1)%na,1+(i-1)*na+(j+1)%na) for i in range(1,nr) for j in range(na)];mesh('ground',V,F,gm,True)
    sea=M('isea',(.02,.25,.45),.08,Specular_IOR_Level=.6);n=N(sea);v=n.co();n.l(n.bump(n.noise(v,.05,4),1.5,.25),n.b.inputs['Normal']);mesh('sea',[(-6e5,-6e5,-1.5),(6e5,-6e5,-1.5),(6e5,6e5,-1.5),(-6e5,6e5,-1.5)],[(0,1,2,3)],sea)
    return zf
def props(zf):
    r=random.Random(4);rk=toy('rock',(.42,.42,.44),.7,0);v,f=ball(1,24,14)
    o=mesh('hiderock',[(p[0]*.55*(1+.12*noise.noise(Vector(p))),.95+p[1]*.32,max(p[2],-.2)*.62+.1) for p in v],f,rk,True)
    for i in range(60):
        a=r.uniform(0,6.28);d=r.uniform(4,120);x,y=d*math.cos(a),d*math.sin(a)+10;s=r.uniform(.3,1.6)
        mesh('rock',[(x+p[0]*s*(1+.2*noise.noise(Vector(p)*2+Vector((i,0,0)))),y+p[1]*s*.8,max(p[2],-.2)*s*.6+zf(x,y)) for p in v],f,rk,True)
    bc=[(.06,.32,.03),(.10,.40,.04),(.04,.26,.05)]
    for i in range(1400):
        a=r.uniform(0,6.28);d=r.uniform(8,1400)**1*1;x,y=d*math.cos(a),500+d*math.sin(a)*.95
        if math.hypot(x,y)<10 or math.hypot(x,y-500)>1350:continue
        blobtree(x,y,r.uniform(2.5,6),r,r.randrange(3),zf(x,y))
        lib._LIB.get('crown0') and None
    for k,c in enumerate(((.10,.55,.08),(.18,.60,.06),(.05,.45,.10))):
        m=lib._LIB.get(f'crown{k}')
        if m:m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.6
    cs=[(.85,.25,.20),(.95,.75,.20),(.25,.55,.85),(.90,.90,.85),(.55,.80,.35),(.85,.45,.65)]
    for i in range(70):
        x=320+r.uniform(-140,140);y=620+r.uniform(-120,120);e=lodhouse(x,y,r.choice([0,pi/2,pi,-pi/2]),r);e.location.z=zf(x,y)
    fw=wood('fortw',(.55,.36,.18),0,.7);fx,fy=1,40
    for i,(dx,dy,rz) in enumerate(((0,0,0),(-2.4,0,0),(2.4,0,0))):box((2.4,.15,2.4),(fx+dx,fy,1.2),fw,(0,0,rz),.02);box((2.4,.15,2.4),(fx+dx,fy,3.7),fw,(0,0,rz),.02)
    box((7.4,4,.15),(fx,fy+2,2.5),fw,bev=.02);box((2.4,3.6,.15),(fx-4.6,fy-1,1.25),fw,(0.62,0,0),.02)
    FORT.extend([o for o in S().objects if o.name.startswith('box') and abs(o.location.y-fy)<6 and abs(o.location.x-fx)<8])
    GR=new_objects(grass,(-8,8,-6,10),lambda x,y:abs(x)<.6 and abs(y-.95)<.4,(.04,.10),5000,5)
    for m in('blade1','blade2','blade3'):
        q=lib._LIB[m];b=q.node_tree.nodes['Principled BSDF'];c=b.inputs['Base Color'].default_value;b.inputs['Base Color'].default_value=(c[0]*.9,c[1]*1.6,c[2]*.8,1)
    return o,GR
def storm():
    m=bpy.data.materials.new('storm');m.use_nodes=True;t=m.node_tree;ns=t.nodes;b=ns['Principled BSDF'];b.inputs['Base Color'].default_value=(.35,.08,.75,1);b.inputs['Emission Color'].default_value=(.45,.12,1,1);b.inputs['Emission Strength'].default_value=1.2;n=N(m);v=n.co('Generated');sp=n.n('SeparateXYZ');n.l(v,sp.inputs[0]);a=n.noise(n.co(),3,5,.6);mr=n.n('Math');mr.operation='MULTIPLY';n.l(n.ramp(sp.outputs['Z'],(0,(.75,)*3),(1,(.0,)*3)),mr.inputs[0]);n.l(n.ramp(a,(.3,(.6,)*3),(.7,(1,)*3)),mr.inputs[1]);n.l(mr.outputs[0],b.inputs['Alpha'])
    k=128;V=[(math.cos(2*pi*j/k),math.sin(2*pi*j/k),z) for z in(0,1) for j in range(k)];F=[(j,(j+1)%k,k+(j+1)%k,k+j) for j in range(k)];o=mesh('stormwall',V,F,m,True);STORMO.append(o)
    rg=M('ring',(1,.95,.7),.3,Emission_Color=(1,.85,.4,1),Emission_Strength=4);V=[(math.cos(2*pi*j/k)*q,math.sin(2*pi*j/k)*q,.02) for q in(1,.985) for j in range(k)];o2=mesh('stormring',V,F,rg);STORMO.append(o2);return o
def tracers():
    m=M('tracer',(1,.8,.3),.3,Emission_Color=(1,.75,.25,1),Emission_Strength=25)
    for i in range(4):o=tube([(0,0,0),(0,1.4,0)],[.025,.012],m,8,None,'tr');TR.append(o)
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.05;c.clip_end=3e6;return C
SQUAD=[]
def build():
    zf=island();rock,GR=props(zf);CL=clouds(150)
    for o in CL:o.scale=(o.scale.x*.35,o.scale.y*.35,o.scale.z*.4)
    root,arms=hero(((.92,.40,.05),(.10,.14,.30),(.10,.45,.85),(.92,.92,.90),(.80,.55,.40),(.20,.11,.05)),'hero');SUBS.append(root);ARMS['hero']=arms;potion(arms[1][1])
    for i,(x,y,c,cp) in enumerate(((-4.5,31,(.20,.65,.30),(.9,.9,.2)),(1.5,35,(.45,.25,.80),(.9,.3,.3)),(6.5,30,(.15,.55,.75),(.95,.6,.1)))):
        q,ar=hero((c,(.15,.15,.17),cp,(.15,.15,.15),(.55,.38,.26),(.08,.05,.03)),f'sq{i}',True);q.location=(x,y,0);q.rotation_euler[2]=math.atan2(x,-(y))+pi*0;q.rotation_euler[2]=math.atan2(-x,y)+pi;SQUAD.append((q,ar))
        ar[1][0].rotation_euler=(1.25,0,-.15);ar[1][1].rotation_euler=(.25,0,0);ar[0][0].rotation_euler=(1.1,0,.55);ar[0][1].rotation_euler=(.6,0,0)
    tracers();storm()
    sky(48,200,.30,.25,1.0,scale=1.0,cseed=2.0)
    return rock,GR,CL
def pose(t,rock,GR,C):
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw))
    s=plan.s(t);R=SUBS[0];R.scale=(s,s,s);d=plan.drink(t);b=.5+.5*math.sin(t*2.2)
    R.rotation_euler=(0,0,.02*math.sin(t*.8))
    (rs,re),(ls,le)=ARMS['hero'][1],ARMS['hero'][0]
    rs.rotation_euler=(mix3(d,[(0,.25),(1,1.05)]),mix3(d,[(0,0),(1,-.55)]),mix3(d,[(0,.1),(1,.45)]));re.rotation_euler=(mix3(d,[(0,.55),(1,2.05)]),0,0)
    ls.rotation_euler=(.12+.03*b,.15,0);le.rotation_euler=(.35,0,0)
    rock.hide_render=s>1.6
    for q,_ in SQUAD:q.hide_render=s>60
    for o in FORT:o.hide_render=s>60
    for o in GR:o.hide_render=s>4
    n,_=plan.bite(t);shoot=t<plan.K[0]-.1
    for i,o in enumerate(TR):
        q,_=SQUAD[i%3];u=(t*2.3+i*.27)%1;A=Vector(q.location)+Vector((0,0,1.25));B=Vector((.0+.3*(i-1.5),1.0,.5+.15*i));P_=A.lerp(B,u);o.location=P_;dv=(B-A).normalized();o.rotation_euler=Vector((0,1,0)).rotation_difference(dv).to_euler();o.hide_render=not shoot
    for i,(q,ar) in enumerate(SQUAD):
        lk=min(1,max(0,(t-plan.G[0])/1.2));ar[1][0].rotation_euler=(mix3(lk,[(0,1.25),(1,.2)]),0,-.15);q.rotation_euler[0]=-.0
    r=plan.STORM(t);fx,fy=plan.FOOT[0]*s,plan.FOOT[1]*s
    for o in STORMO:o.location=(fx,fy+(500 if r>1200 else 0)*0,-2);o.scale=(r,r,(900 if o.name.startswith('stormwall') else 1))
