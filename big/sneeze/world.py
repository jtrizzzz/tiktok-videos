"""the back yard, from 5 ft down to 0.006 in: lawn, dandelions, the sprinkler, Dad at the tap, the house; then the grass forest,
the soil, a ladybug, an ant, sand grains, pollen, and the sprinkler's drops. Everything is built around the origin, where you stand."""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan
import numpy as np
LIVE=[];KIDS=[];SUBS=[];DADROT=[0.];ANT=[];DROPS=[];BUG=[]
R_=random.Random(11)
# ---------- the ground: one height function, used by the soil meshes and to set things down on it
def gz(x,y):
    """soil height in metres: lumps of a few mm, crumbs of a tenth of a mm, and fine grit"""
    return (.00045*noise.noise((x*180,y*180,.3))+.00012*noise.noise((x*900,y*900,1.7))+.000022*noise.noise((x*6000,y*6000,4.1))+.000006*noise.noise((x*25000,y*25000,7.7)))
def soil():
    if 'soil' in lib._LIB:return lib._LIB['soil']
    c=(.17,.11,.07);m=M('soil',c,.92);n=N(m);v=n.co();a=n.noise(v,700,6,.65);f=n.noise(v,9000,3,.6);g=n.noise(v,60,4)
    vo=n.n('TexVoronoi');vo.inputs['Scale'].default_value=4000;n.l(v,vo.inputs['Vector']);vo2=n.n('TexVoronoi');vo2.inputs['Scale'].default_value=30000;n.l(v,vo2.inputs['Vector'])
    col=n.ramp(a,(.30,(.06,.04,.028)),(.5,c),(.72,(.24,.17,.10)));mx=n.n('MixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.l(col,mx.inputs[1]);n.l(n.ramp(vo.outputs['Distance'],(0,(1.25,)*3),(.6,(.75,)*3)),mx.inputs[2])
    n.l(n.tint(mx.outputs[0],.08),n.b.inputs[0]);n.l(n.bump(vo2.outputs['Distance'],.000004,.6,n.bump(vo.outputs['Distance'],.00003,.7,n.bump(f,.00001,.5,n.bump(a,.00004,.5)))),n.b.inputs['Normal']);return m
def grid(name,R,n,hole=0,m=None,disc=0):
    """a square of soil R metres from the origin, n x n cells, with a hole of radius hole in the middle"""
    xs=np.linspace(-R,R,n+1);V=[(x,y,gz(x,y)) for y in xs for x in xs];F=[]
    for j in range(n):
        for i in range(n):
            cx,cy=(xs[i]+xs[i+1])/2,(xs[j]+xs[j+1])/2
            if hole and math.hypot(cx,cy)<hole:continue
            if disc and math.hypot(cx,cy)>disc:continue
            a=j*(n+1)+i;F.append((a,a+1,a+n+2,a+n+1))
    o=mesh(name,V,F,m or soil(),True);return o
def ground():
    lawn=M('lawnfar',(.10,.17,.04),.9);n=N(lawn);v=n.co();a=n.noise(v,.4,6);n.l(n.ramp(a,(.3,(.07,.13,.03)),(.7,(.14,.20,.05))),n.b.inputs[0])
    mesh('far',[(-400,-400,-.0004),(400,-400,-.0004),(400,400,-.0004),(-400,400,-.0004)],[(0,1,2,3)],lawn)
    mesh('yardsoil',[(-7.2,-8,-.0002),(7.2,-8,-.0002),(7.2,6.6,-.0002),(-7.2,6.6,-.0002)],[(0,1,2,3)],soil())
    grid('soil1',.03,300,.0016);o=grid('soil0',.00175,175,0,None,.00175);o.location.z=.000002
# ---------- grass blades near you: curved ribbons with a folded midrib, veins, a pale base and dry tips
def bladem():
    if 'bladeh' in lib._LIB:return lib._LIB['bladeh']
    c=(.10,.22,.035);m=M('bladeh',c,.42,Specular_IOR_Level=.4);n=N(m);uv=n.n('UVMap');sx=n.n('SeparateXYZ');n.l(uv.outputs[0],sx.inputs[0])
    w=n.n('TexWave');w.wave_type='BANDS';w.bands_direction='X';w.inputs['Scale'].default_value=7;w.inputs['Distortion'].default_value=.4;n.l(uv.outputs[0],w.inputs[0])
    o=n.n('ObjectInfo');a=n.noise(n.co('UV',(1,40,1)),3,4)
    base=n.ramp(sx.outputs[1],(0,(.55,.62,.30)),(.08,(.16,.30,.06)),(.30,c),(.88,(.12,.24,.04)),(1,(.40,.36,.14)))
    mx=n.n('MixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.l(base,mx.inputs[1]);n.l(n.ramp(w.outputs[0],(0,(.80,)*3),(.5,(1.08,)*3),(1,(.85,)*3)),mx.inputs[2])
    t=n.n('BsdfTranslucent');n.l(mx.outputs[0],t.inputs[0]);x=n.n('MixShader');x.inputs[0].default_value=.33;out=n.t.nodes['Material Output']
    n.l(n.tint(mx.outputs[0],.22),n.b.inputs[0]);n.l(n.bump(w.outputs[0],.00003,.4,n.bump(a,.00002,.3)),n.b.inputs['Normal']);n.l(n.b.outputs[0],x.inputs[1]);n.l(t.outputs[0],x.inputs[2]);n.l(x.outputs[0],out.inputs[0]);return m
def blade(V,F,U,x,y,H,w,a,lean,r):
    """append one blade: base at x,y, height H, width w, facing angle a"""
    d=Vector((math.cos(a),math.sin(a),0));sd=Vector((-d.y,d.x,0));k=len(V);ns=12;fold=r.uniform(.15,.35);tw1=r.uniform(-.7,.7);tw2=r.uniform(-.3,.3)
    for i in range(ns+1):
        t=i/ns;ww=max(w*(1-t**2.4),w*.01)
        off=d*(lean*H*t*t)+Vector((0,0,H*t*(1-.35*lean*t)));tw=sd*math.cos(t*tw1)+d*math.sin(t*tw1)*.9+Vector((0,0,tw2*t))
        c=Vector((x,y,gz(x,y)-.0003))+off
        for j,q in enumerate((-1,0,1)):p=c+tw*(q*ww/2)+d*(fold*ww*(1-abs(q))*.5);V.append(tuple(p));U.append(((q+1)/2,t))
        if i:b=k+(i-1)*3;F.append((b,b+1,b+4,b+3));F.append((b+1,b+2,b+5,b+4))
def hero_grass():
    r=random.Random(3);V=[];F=[];U=[]
    def clear(x,y):
        q=math.hypot(x,y)
        if q<.0062:return True
        if abs(x)<.013 and .0015<y<.0105:return True     # where the ant walks
        if math.hypot(x-.10,y-.16)<.035:return True       # around the dandelion's own leaves
        return False
    n=0
    while n<24000:
        x,y=r.uniform(-.62,.62),r.uniform(-.62,.62)
        if clear(x,y):continue
        # tufts: shoots come up in little groups
        for _ in range(r.randint(1,3)):
            xx,yy=x+r.gauss(0,.0012),y+r.gauss(0,.0012)
            if clear(xx,yy):continue
            H=r.uniform(.046,.095);w=r.uniform(.0026,.0042);blade(V,F,U,xx,yy,H,w,r.uniform(0,6.283),r.uniform(.15,.75),r);n+=1
    o=mesh('herograss',V,F,bladem(),True);uv=o.data.uv_layers.new(name='UVMap')
    for li,l in enumerate(o.data.loops):uv.data[li].uv=U[l.vertex_index]
    return o
def thatch():
    """dead blades lying on the soil"""
    r=random.Random(8);V=[];F=[];c=(.36,.27,.14);m=M('thatch',c,.8);nn=N(m);v=nn.co();a=nn.noise(v,900,4);nn.l(nn.tint(nn.ramp(a,(.3,(.25,.18,.09)),(.7,(.45,.36,.20))),.25),nn.b.inputs[0]);nn.l(nn.bump(nn.noise(nn.co(sc=(1,1,1)),20000,2),.000006,.4),nn.b.inputs['Normal'])
    for i in range(900):
        q=.28*math.sqrt(r.random())+.0035;an=r.uniform(0,6.283);x,y=q*math.cos(an),q*math.sin(an);a=r.uniform(0,6.283);L=r.uniform(.006,.03);w=r.uniform(.0012,.0028);d=Vector((math.cos(a),math.sin(a),0));sd=Vector((-d.y,d.x,0));k=len(V)
        for j in range(7):
            t=j/6;p=Vector((x,y,0))+d*L*t;z=gz(p.x,p.y)+.00008+.0004*math.sin(t*3)*r.random();ww=w*(1-.8*t*t);cu=.25*ww
            for s in(-1,0,1):V.append(tuple(p+sd*s*ww/2+Vector((0,0,z+cu*(1-abs(s))))))
            if j:b=k+(j-1)*3;F+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
    mesh('thatch',V,F,m,True)
# ---------- grains: soil crumbs, quartz sand, a few dark flecks
def grainmesh(seed,rough=1.):
    r=random.Random(seed);v,f=ball(1,22,14);sd=r.uniform(0,50);w=[]
    for p in v:P=Vector(p);k=1+.22*noise.noise(P*1.3+Vector((sd,0,0)))*rough+.07*noise.noise(P*4+Vector((0,sd,0)));w.append(tuple(P*k*Vector((1,r.uniform(.75,1),r.uniform(.6,.9)))))
    return mesh('g',w,f,None,True,True).data
def grains():
    r=random.Random(5);qz=M('quartz',(.95,.90,.80),.06,Transmission_Weight=1.0,IOR=1.54);mn=M('mineral',(.30,.24,.18),.75);n=N(mn);v=n.co();a=n.noise(v,80000,5);n.l(n.tint(n.ramp(a,(.3,(.36,.22,.11)),(.7,(.70,.52,.32))),.35),n.b.inputs[0]);n.l(n.bump(n.noise(v,300000,3),.0000015,.6),n.b.inputs['Normal'])
    cr=M('crumb',(.12,.08,.05),.95);n=N(cr);v=n.co();a=n.noise(v,20000,5);n.l(n.tint(n.ramp(a,(.3,(.07,.045,.03)),(.7,(.19,.13,.08))),.3),n.b.inputs[0]);n.l(n.bump(n.noise(v,90000,3),.000004,.6),n.b.inputs['Normal'])
    D={k:[grainmesh(j*7+i) for i in range(4)] for j,k in enumerate(('q','m','c'))}
    for k,m in(('q',qz),('m',mn),('c',cr)):
        for d in D[k]:d.materials.append(m)
    def put(k,x,y,s):
        o=inst(r.choice(D[k]),(x,y,gz(x,y)+s*.45),(r.uniform(0,6),r.uniform(0,6),r.uniform(0,6)),s);return o
    for i in range(260):                          # sand and mineral grains within 1.6 mm: boulders when you are 0.15 mm
        q=.0016*math.sqrt(r.random());an=r.uniform(0,6.283);x,y=q*math.cos(an),q*math.sin(an)
        if math.hypot(x,y)<.00006 or (abs(x)<.00005 and .00003<y<.00016):continue
        put('q' if r.random()<.35 else 'm',x,y,r.uniform(.000012,.00011)*(1.8 if r.random()<.12 else 1))
    for i in range(900):                          # small crumbs and grit round the clearing
        q=.0016+.012*math.sqrt(r.random());an=r.uniform(0,6.283);x,y=q*math.cos(an),q*math.sin(an)
        if abs(x)<.0125 and .0018<y<.0102 and r.random()<.5:continue
        put('c' if r.random()<.6 else 'm',x,y,r.uniform(.00003,.00025))
    for i in range(700):                          # crumbs within 3 cm
        q=.0015+.0285*math.sqrt(r.random());an=r.uniform(0,6.283);x,y=q*math.cos(an),q*math.sin(an)
        if abs(x)<.013 and .0018<y<.0105 and r.random()<.7:continue
        put('c' if r.random()<.7 else 'q',x,y,r.uniform(.00008,.0006))
# ---------- pollen: dandelion grains, 23 micrometres, spiny and ridged, sticky yellow
def pollen():
    m=M('pollen',(.98,.50,.04),.38,Subsurface_Weight=.25,Subsurface_Scale=.000004,Specular_IOR_Level=.55);v,f=ball(1,64,40)
    pts=[];NS=70
    for i in range(NS):z=1-2*(i+.5)/NS;rr=math.sqrt(1-z*z);a=i*2.39996;pts.append(Vector((rr*math.cos(a),rr*math.sin(a),z)))
    w=[]
    for p in v:
        P=Vector(p);dm=min((P-q).length for q in pts);ridge=.05*max(0,1-abs(noise.noise(P*2.2))*6)
        w.append(tuple(P*(1+.30*math.exp(-(dm/.085)**2)+ridge)))
    d=mesh('pg',w,f,m,True,True).data;r=random.Random(9);R=11.5e-6
    for x,y in((.000004,.000052),(-.000024,.000068),(.000034,.000088),(.000016,.000082),(-.000085,.00019),(.00013,.00026),(-.00022,.00040),(.00031,.00055),(-.00004,.00065),(.00052,.00030),(-.00045,.00012),(.00020,.00090),(-.0006,.0007),(.0002,-.0003),(-.0003,-.0002)):
        inst(d,(x,y,gz(x,y)+R*.92),(r.uniform(0,6),r.uniform(0,6),r.uniform(0,6)),R*r.uniform(.94,1.06))
    for i in range(60):
        q=.00012+.0012*math.sqrt(r.random());an=r.uniform(0,6.283);x,y=q*math.cos(an),q*math.sin(an);inst(d,(x,y,gz(x,y)+R*.92),(r.uniform(0,6),r.uniform(0,6),r.uniform(0,6)),R*r.uniform(.94,1.06))
    # a dusting on the dandelion's own florets and leaves is too small to see from here
# ---------- dandelions with stems, bracts, ray florets and toothed leaves
def flowerhead(c=(.92,.62,.02)):
    if '_fh' in lib._LIB:return lib._LIB['_fh']
    ye=leafm('floret',c);gr=leafm('bract',(.13,.26,.05));V=[];F=[];MI=[]
    for i in range(320):
        t=i/320;a=i*2.39996;rr=.003+.017*math.sqrt(t);L=.004+.008*t;el=.95-.85*t;w=.0011;d=Vector((math.cos(a),math.sin(a),0));sd=Vector((-d.y,d.x,0));b=Vector((0,0,.003*(1-t)))+d*rr*.25;k=len(V)
        for j in range(5):
            u=j/4;p=b+d*(rr*.75+L*u)*1+Vector((0,0,L*u*math.sin(el)*.6+.002*(1-t)));ww=w*(1 if u<.85 else .7)
            V+=[tuple(p-sd*ww/2),tuple(p+sd*ww/2)]
            if j:q=k+(j-1)*2;F.append((q,q+1,q+3,q+2));MI.append(0)
        k=len(V);p=b+d*(rr*.75+L);V+=[tuple(p-sd*w/2),tuple(p+d*w*.35),tuple(p+sd*w/2)];F.append((k,k+1,k+2));MI.append(0)
    for i in range(26):
        a=i*.2417*6.283;d=Vector((math.cos(a),math.sin(a),0));sd=Vector((-d.y,d.x,0));k=len(V);L=.009 if i<16 else .014
        for j,(u,z) in enumerate(((0,-.002),(.5,-.006),(1,-.012 if i>=16 else -.008))):p=d*(.004+L*u*(.5 if i<16 else 1))+Vector((0,0,z));ww=.0018*(1-u*.8);V+=[tuple(p-sd*ww),tuple(p+sd*ww)]
        F+=[(k,k+1,k+3,k+2),(k+2,k+3,k+5,k+4)];MI+=[1,1]
    v_,f_=ball(1,20,12);k=len(V);V+=[(p[0]*.0085,p[1]*.0085,p[2]*.0035+.0035) for p in v_];F+=[tuple(i+k for i in q) for q in f_];MI+=[0]*len(f_)
    o=mesh('fh',V,F,None,True,True);o.data.materials.append(ye);o.data.materials.append(gr);o.data.polygons.foreach_set('material_index',MI);lib._LIB['_fh']=o.data;return o.data
def rosette(x,y,r,sc=1):
    lf=leafm('dleaf',(.08,.20,.03));V=[];F=[]
    for i in range(r.randint(6,9)):
        a=i*2.39996+r.uniform(-.2,.2);d=Vector((math.cos(a),math.sin(a),0));sd=Vector((-d.y,d.x,0));L=r.uniform(.10,.17)*sc;k=len(V);n=24
        for j in range(n+1):
            t=j/n;tooth=.55+.45*abs(math.sin(t*pi*5))**.6;w=L*.13*math.sin(pi*min(1,t*1.05))**.7*tooth+.001;p=Vector((x,y,0))+d*L*t
            z=gz(p.x,p.y)+.0006+.012*math.sin(pi*t)*.5*sc;V+=[(p-sd*w).to_tuple(),(p+Vector((0,0,.0012))).to_tuple(),(p+sd*w).to_tuple()];V[-3]=(V[-3][0],V[-3][1],z);V[-2]=(V[-2][0],V[-2][1],z+.0008);V[-1]=(V[-1][0],V[-1][1],z)
            if j:b=k+(j-1)*3;F+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
    mesh('ros',V,F,lf,True)
def dandelion_(x,y,H,r,leaves=True,sc=1,face=None):
    st=leafm('stem',(.20,.30,.10));lean=Vector((r.gauss(0,.08),r.gauss(0,.08),1)).normalized();P=[Vector((x,y,gz(x,y)-.002))+Vector((lean.x*H*t*t,lean.y*H*t*t,H*t)) for t in(0,.25,.5,.75,1)]
    tube(P,[.0024*sc,.0022*sc,.0021*sc,.002*sc,.0026*sc],st,14,lambda i,a:.04*math.sin(a*7),'stem')
    o=inst(flowerhead(),tuple(P[-1]+Vector((0,0,.001))),face or (r.gauss(0,.15),r.gauss(0,.15),r.uniform(0,6)),sc)
    if leaves:rosette(x,y,r,sc)
    return o
def dandelion_flat(p,r):
    """the yard's own dandelions, on stems"""
    dandelion_(p[0],p[1],r.uniform(.07,.16),r,False,.8)
lib.dandelion=dandelion_flat
def dandelions():
    r=random.Random(21)
    dandelion_(.10,.16,.205,r,face=(.75,-.40,0))                    # the one right in front of you
    for x,y,H in((-.20,.26,.17),(.34,.10,.15),(-.42,-.05,.19),(.18,.55,.16),(-.12,.72,.14),(.62,.42,.18),(-.66,.48,.13),(.05,-.35,.16),(.45,-.28,.12),(-.9,1.3,.15),(1.2,1.6,.16),(-1.6,.4,.17),(.9,2.6,.15),(-2.2,2.2,.16),(1.9,-.6,.14),(-.6,3.2,.17)):dandelion_(x,y,H,r,math.hypot(x,y)<1.8)
# ---------- small life
def ladybug(x,y,a):
    rd=M('elytra',(.62,.03,.02),.12,Specular_IOR_Level=.8,Coat_Weight=.6);n=N(rd);v=n.co();vo=n.n('TexVoronoi');vo.inputs['Scale'].default_value=420;n.l(v,vo.inputs['Vector']);n.l(n.ramp(vo.outputs['Distance'],(.22,(.01,.01,.01)),(.26,(.62,.03,.02))),n.b.inputs[0])
    bk=M('bugblack',(.012,.010,.010),.25,Coat_Weight=.4);wh=M('bugwhite',(.85,.84,.78),.4);v_,f_=ball(1,40,24);O=[]
    O.append(mesh('el',[(p[0]*.0029,p[1]*.0035,max(p[2],-.15)*.0026) for p in v_],f_,rd,True,loc=(0,0,.0008)))
    O.append(mesh('pr',[(p[0]*.0019,p[1]*.0012,p[2]*.0011) for p in v_],f_,bk,True,loc=(0,.0032,.0012)))
    for s in(-1,1):O.append(mesh('wp',[(p[0]*.0005,p[1]*.0005,p[2]*.0003) for p in v_],f_,wh,True,loc=(s*.0011,.0035,.0018)))
    O.append(mesh('hd',[(p[0]*.0011,p[1]*.0007,p[2]*.0007) for p in v_],f_,bk,True,loc=(0,.0043,.0009)))
    O.append(mesh('seam',[(0,-.0035,.0035),(0,.0021,.0035),(.00005,.0021,.0035),(.00005,-.0035,.0035)],[(0,1,2,3)],bk))
    for s in(-1,1):
        for k,yy in enumerate((.0022,.0005,-.0012)):O.append(tube([(s*.0015,yy,.0007),(s*.0028,yy+.0004,.0007),(s*.0034,yy+.0002,-.0001)],[.00022,.00018,.00012],bk,6))
    e=join(O,'bug');e.location=(x,y,gz(x,y)+.0003);e.rotation_euler=(0,0,a);BUG.append((e,a));return e
def ant():
    """a black garden ant, 4 mm from mandibles to the tip of the gaster. Legs swing in a tripod gait"""
    ch=M('chitin',(.014,.011,.010),.28,Specular_IOR_Level=.6,Coat_Weight=.3,Coat_Roughness=.25);n=N(ch);v=n.co();a=n.noise(v,9000,4);n.l(n.ramp(a,(.3,(.018,.012,.010)),(.7,(.06,.04,.028))),n.b.inputs[0]);n.l(n.bump(n.noise(v,60000,3),.0000015,.5),n.b.inputs['Normal'])
    leg_m=M('antleg',(.035,.024,.018),.4,Specular_IOR_Level=.5);v_,f_=ball(1,32,20);root=link(bpy.data.objects.new('ANT',None));O=[]
    E=lambda nm,c,r_,rot=(0,0,0):O.append(mesh(nm,[(p[0]*r_[0],p[1]*r_[1],p[2]*r_[2]) for p in v_],f_,ch,True,loc=c)) or O[-1]
    E('gaster',(0,-.0011,.00075),(.00062,.00085,.00058));E('petiole',(0,-.0001,.00068),(.00012,.00012,.00018));E('meso',(0,.00045,.0007),(.00030,.00058,.00028))
    E('pron',(0,.00095,.00078),(.00028,.00028,.00027));E('head',(0,.00155,.00085),(.00048,.00052,.00040))
    for s in(-1,1):
        e=mesh('eye',[(p[0]*.00012,p[1]*.00016,p[2]*.00012) for p in v_],f_,M('anteye',(.01,.01,.01),.1,Coat_Weight=1),True,loc=(s*.00042,.00165,.00095));O.append(e)
        O.append(tube([(s*.00012,.00198,.00068),(s*.00026,.00214,.00062),(s*.00008,.00228,.00058)],[.00006,.00005,.00002],ch,8))
    body=join(O,'antbody');body.parent=root;ANT.append(('body',body,0,0))
    for s in(-1,1):
        for k,(yy,fw) in enumerate(((.00080,1.),(.00045,.2),(.00020,-.8))):
            P=[Vector((0,0,0)),Vector((s*.00045,fw*.00018,.00016)),Vector((s*.00095,fw*.0006,.00008)),Vector((s*.0014,fw*.0010,-.00056))];o=tube(spline(P,4),[.000028+.000026*(1-i/12) for i in range(13)],leg_m,8,None,'antleg')
            o.parent=root;o.location=(s*.00018,yy,.00058);ANT.append(('leg',o,s,(k+(0 if s>0 else 1))%2))
        P=[Vector((s*.00015,.0018,.001)),Vector((s*.0003,.0019,.0014)),Vector((s*.00045,.00205,.00165)),Vector((s*.0007,.0028,.0014)),Vector((s*.0008,.0031,.0011))];o=tube(spline(P,4),[.000026]*17,leg_m,6,None,'antenna');o.parent=root;ANT.append(('ant',o,s,0))
    root.scale=(1,1,1);return root
def dropm():
    if 'water' in lib._LIB:return lib._LIB['water']
    m=bpy.data.materials.new('water');m.use_nodes=True;t=m.node_tree;t.nodes.remove(t.nodes['Principled BSDF']);g=t.nodes.new('ShaderNodeBsdfGlass');g.inputs['IOR'].default_value=1.333;g.inputs['Roughness'].default_value=0;g.inputs['Color'].default_value=(1,1,1,1);t.links.new(g.outputs[0],t.nodes['Material Output'].inputs[0]);lib._LIB['water']=m;return m
def drops():
    """the sprinkler's drops: one comes down on you, others fall and sit around you"""
    v,f=ball(1,64,40);d=mesh('drop',v,f,dropm(),True,True).data;r=random.Random(4)
    me=inst(d,(0,0,1),(0,0,0),.001);DROPS.append(('you',me,0,0,0))
    for i in range(14):
        q=r.uniform(.003,.03);a=r.uniform(-1.2,1.2)+pi/2;x,y=q*math.cos(a),q*math.sin(a);rr=r.uniform(.0004,.0011);t0=plan.END+r.uniform(-.2,2.4)
        o=inst(d,(x,y,1),(0,0,0),rr);DROPS.append(('fall',o,x,y,(rr,t0)))
# ---------- the yard
def sprinkler(x,y,a):
    """an oscillating lawn sprinkler: a green sled base, a grey gear box and a pierced aluminium spray tube"""
    gp=plastic('sprgreen',(.03,.16,.05));yl=plastic('spryel',(.80,.55,.03));al=M('alu',(.62,.63,.64),.32,Metallic=1);gy=plastic('sprgrey',(.20,.21,.22));O=[]
    for s in(-1,1):O.append(box((.42,.035,.03),(0,s*.07,.015),gp,bev=.008))
    O.append(box((.06,.18,.03),(-.19,0,.03),gp,bev=.01));O.append(box((.08,.14,.07),(.17,0,.05),gy,bev=.012))
    O.append(tube([(-.19,0,.04),(-.19,0,.10)],[.012,.012],yl,12));O.append(tube([(.17,0,.08),(.17,0,.11)],[.014,.014],yl,12))
    P=[(-.19,0,.105+.04*math.sin(pi*k/12)*0)for k in range(13)];P=[(-.19+.36*k/12,0,.11+.035*math.sin(pi*k/12)) for k in range(13)];O.append(tube(P,[.0095]*13,al,16))
    for k in range(20):t=(k+.5)/20;O.append(mesh('hole',*ball(.0022,8,6),M('holes',(.02,.02,.02),.6),True,loc=(-.19+.36*t,0,.11+.035*math.sin(pi*t)+.0092)))
    O.append(tube([(.21,0,.04),(.25,0,.04)],[.011,.011],yl,12))
    e=join(O,'sprinkler');e.location=(x,y,0);e.rotation_euler=(0,0,a);return e
def hose(P):
    hm=plastic('hose',(.05,.20,.06));tube(spline(P,10),[.0085]*(10*(len(P)-1)+1),hm,14,lambda i,a:.02*math.sin(a*12+i),'hose')
def tap(x,y,z):
    br=M('brass',(.7,.45,.15),.25,Metallic=1);O=[tube([(x,y,z),(x,y-.06,z),(x,y-.07,z-.04)],[.012,.012,.011],br,12),mesh('handle',[(p[0]*.035,p[1]*.006,p[2]*.035) for p in ball(1,16,8)[0]],ball(1,16,8)[1],M('taphandle',(.45,.04,.03),.4),True,loc=(x,y-.035,z+.035))];return O
def bush(x,y,s,seed):
    t=tree(seed,s*1.4,(.07,.16,.03),2600,f'bush{seed}');return put_tree(t,(x,y,-s*.55),seed,1)
def yard():
    house((0,10.0,0),0,(.66,.70,.70),W=10,D=7,H=5.0,roof=2.4,door=(.10,.16,.28),seed=4)
    house((-17,9.5,0),.15,(.78,.72,.60),seed=8);house((17.5,10,0),-.1,(.55,.60,.66),seed=12);house((-15,-16,0),pi,(.74,.70,.66),seed=14);house((16,-17,0),pi+.1,(.66,.68,.60),seed=16)
    fence((-7.2,-8),(7.2,-8));fence((-7.2,-8),(-7.2,6.5));fence((7.2,-8),(7.2,6.5))
    t=tree(5,9.5,(.09,.19,.03),6500,'oak');put_tree(t,(-5.2,2.8,-.1),.5)
    t2=tree(9,7,(.11,.21,.04),4500,'maple');put_tree(t2,(5.6,-5.5,-.1),2.1);put_tree(t,(-12,14,-.1),1.4,.9);put_tree(t2,(11,15,-.1),3,1.1);put_tree(t,(13,-3,-.1),.3,.95);put_tree(t2,(-13,-4,-.1),.9,1.0)
    for x,y,s,sd in((-6.4,5.6,.9,31),(-4.3,6.0,.8,32),(4.4,6.0,.85,33),(6.4,5.7,.9,34),(6.6,1.0,.7,35),(-6.6,-2.0,.75,36)):bush(x,y,s,sd)
    sprinkler(.55,.92,.12)
    tx,ty=2.6,6.5-.02;tap(tx,ty,.52);hose([(tx,ty-.07,.48),(tx,ty-.10,.2),(tx,ty-.25,.01),(2.3,5.3,.008),(1.9,4.2,.008),(2.2,3.2,.008),(1.6,2.2,.008),(1.0,1.5,.008),(.80,.98,.008)])
    for k in range(4):a=k*1.6;hose([(tx+.25+.18*math.cos(a+q),ty-.35+.12*math.sin(a+q),.009+.016*k) for q in np.linspace(0,6.6,9)])
    D=dad((tx-.05,ty-.42,0),0,shorts=(.36,.30,.20));DADROT[0]=0;LIVE.append((D,0))
    bl=M('ball',(.70,.05,.03),.35,Coat_Weight=.5);mesh('ball',*ball(.11,32,20),bl,True,loc=(-1.5,2.6,.10))
    # a watering can and a trowel by the bed along the fence
    gv=paint('can',(.15,.33,.30));tube([(-6.0,1.0,.0),(-6.0,1.0,.28)],[.11,.11],gv,24);tube([(-5.9,1.0,.2),(-5.65,1.0,.33)],[.015,.010],gv,10)
    yb=lambda x,y:abs(x)>7.0 or y>6.3 or y<-7.8 or (abs(x)<.1 and abs(y)<.1)
    grass((-7.08,7.2,-8.26,6.4),yb,h=(.042,.068),dens=11000,seed=2)
def world():
    ground();hero_grass();thatch();grains();pollen();dandelions();ladybug(-.012,.034,2.2);ant();drops();yard()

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

def bar(a,b,w,d,m,name='bar'):
    A,B=Vector(a),Vector(b);c=(A+B)/2;q=(B-A);o=box((w,d,q.length),c,m,bev=min(w,d)*.18,name=name);o.rotation_euler=q.to_track_quat('Z','Y').to_euler();return o

def you():
    hd=cloth('hoodie',(.42,.045,.04));cf=cloth('cuff',(.30,.03,.03))
    P={'stand':[((.09,0,-.63),(.105,.085,-.985),(.115,.03,-1.300),0)]*2,'tip':[((.09,0,-.63),(.105,.105,-.975),(.115,.04,-1.300),-22)]*2}
    G=[];lib.UP[0]=Vector((0,1,.45))
    for nm,ps in P.items():
        b=set(S().objects)
        for s,(a,k,c,pt) in zip((-1,1),ps):
            f=lambda p:(s*p[0],p[1],p[2]);leg(f(a),f(k),f(c),s);shoe(Vector(f(c))+Vector((0,-.05,-.075)),(math.radians(pt),0,-s*.10),s,(.62,.62,.60),(.05,.12,.40))
        G.append(join([o for o in S().objects if o not in b and not o.parent],nm))
    L=G[0];L.shape_key_add(name='stand')
    import numpy as np
    for o in G[1:]:
        assert len(o.data.vertices)==len(L.data.vertices),(len(o.data.vertices),len(L.data.vertices));c=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',c);k=L.shape_key_add(name=o.name);k.data.foreach_set('co',c);bpy.data.objects.remove(o)
    lib.UP[0]=Vector((0,0,1));A=[]
    for s in(-1,1):
        b=set(S().objects);W=Vector((s*.235,.0,-.67));E=Vector((s*.255,-.07,-.44));Sh=Vector((s*.20,-.06,-.22));Q=spline([Sh,Sh.lerp(E,.5),E,E.lerp(W,.5),W],10);tube(Q,[mix3(i/(len(Q)-1),[(0,.066),(.5,.053),(1,.037)]) for i in range(len(Q))],hd,44,lambda i,a:.16*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*5,math.sin(a)*1.3,i*.22)))*3))**2+.05*noise.noise((math.cos(a),math.sin(a),i*.12)),'sl',1);d=(W-E).normalized();tube([W-d*.004,W+d*.004,W+d*.03,W+d*.038],[.034,.0365,.034,.031],cf,32,lambda i,a:.03*math.sin(a*26));h_=hand(W+d*.140,(math.asin(d.z)+.06,s*.45,math.atan2(-d.x,d.y)),s,.55);h_.scale=(.86,.90,.86);o=join([o for o in S().objects if o not in b and not o.parent],f'arm{s}');A.append(o)
    v,f=ball(1,24,16);sh=mesh('bodyshadow',[(p[0]*.085,p[1]*.10-.10,p[2]*.12+.05) for p in v],f,hd,True);sh.visible_camera=False
    wv=lambda x,y,z:.010*noise.noise((x*16,y*16,z*11))+.006*noise.noise((x*40,y*40,z*30))
    def ring(z,wd,dp,y,k=48):return [((wd+wv(math.cos(q),math.sin(q),z))*math.cos(q),y+(dp+wv(math.cos(q)+3,math.sin(q),z))*math.sin(q),z) for q in[2*pi*j/k for j in range(k)]]
    BD=[loft([ring(*q) for q in((-.30,.130,.070,-.110),(-.36,.150,.082,-.100),(-.44,.155,.086,-.090),(-.52,.156,.088,-.082),(-.58,.162,.094,-.072),(-.625,.170,.102,-.060),(-.655,.172,.104,-.055))],hd,'belly',True,2),loft([ring(*q,96) for q in((-.640,.174,.106,-.055),(-.655,.179,.111,-.053),(-.690,.179,.112,-.050),(-.704,.174,.107,-.049),(-.700,.160,.095,-.049))],cf,'hem',False,1),loft([ring(-.69,.170,.102,-.040),ring(-.76,.155,.095,-.02),ring(-.79,.10,.07,.0)],denim(),'seat',True,1)]
    root=link(bpy.data.objects.new('YOU',None));BODY.extend(BD)
    for o in[L,sh]+A+BD:o.parent=root
    return root,L,A
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.04;c.clip_end=3e6;return C

BODY=[]
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.04;c.clip_end=4e4;return C
def pose(t,root,L,A,C,swallow=None):
    """put everything where it is at time t, world metres"""
    x,y,z,p,yw,rl=plan.cam(t);sc=plan.s(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw));C.data.clip_start=.03*sc
    a,c=plan.sneeze(t);kb=L.data.shape_keys.key_blocks;kb['tip'].value=0
    root.location=(x,y,z-.045*sc);root.scale=(sc,sc,sc);bd=max(-40,min(40,.6*yw))
    root.rotation_euler=(.02*math.sin(t*1.3)+.10*c-.05*a,.015*math.sin(t*1.7),math.radians(bd))
    L.rotation_euler=(-.10*c+.05*a,0,-math.radians(bd)*.6)
    for s_,o in zip((-1,1),A):o.rotation_euler=(-.03+.02*math.sin(t*1.9+s_)+.45*c,.02*math.sin(t*1.4+s_*2),0);o.location=(0,.03*c,.02*c)
    for i,(o,a_) in enumerate(LIVE):o.rotation_euler=(.006*math.sin(t*1.6),.008*math.sin(t*1.3),DADROT[0]+.04*math.sin(t*.9)+.02*math.sin(t*3.3))
    # the ant walks along +x, legs in a tripod gait
    ax=plan.antx(t);ph=(t-plan.AT0)*9.0
    for kind,o,s_,grp in ANT:
        if kind=='body':
            r_=o.parent;r_.location=(ax,plan.AY,gz(ax,plan.AY)+.00002);r_.rotation_euler=(0,.03*math.sin(ph*2),-pi/2+.06*math.sin(ph*.5));o.location=(0,0,.00003*abs(math.sin(ph)))
        elif kind=='leg':
            q=math.sin(ph+pi*grp);o.rotation_euler=(.25*max(0,q)*0,-s_*.22*max(0,q),.32*q*s_)
        else:o.rotation_euler=(.15*math.sin(t*2.3+s_),.1*math.sin(t*1.7+s_),.2*math.sin(t*1.9+s_*.7))
    for o,a_ in BUG:o.rotation_euler=(0,0,a_+.05*math.sin(t*.8))
    for kind,o,x_,y_,q in DROPS:
        if kind=='you':
            u=(t-(plan.DROP-.30))/.30
            if u<0:o.location=(0,0,.05);o.hide_render=True
            elif u<1:o.hide_render=False;zz=.0072-(.0072-.00085)*u*u;o.location=(0,0,zz);o.scale=(.001,.001,.001*(1+.10*u))
            else:o.hide_render=False;w_=math.exp(-(t-plan.DROP)*6)*math.sin((t-plan.DROP)*40);o.location=(0,0,.00080);o.scale=(.00105*(1+.06*w_),.00105*(1+.06*w_),.00088*(1-.10*w_))
        else:
            rr,t0=q;zz=.032-.06*(t-t0);gr=gz(x_,y_)+rr*.85
            if zz<=gr:o.location=(x_,y_,gr);o.scale=(rr*1.05,rr*1.05,rr*.86)
            else:o.location=(x_,y_,zz);o.scale=(rr,rr,rr*1.04)
            o.hide_render=t<t0-.05
