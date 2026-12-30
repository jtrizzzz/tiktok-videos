"""the yard on the hill, the tomato bed, Dad, the neighbours' car below the bank, the valley town with its ball field, the river,
the next town and its water tower, the hills, and the four arcs of water from the hose in your hand. You stand at the origin, facing +y."""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan,geo
import numpy as np
LIVE=[];ERA=[];BODY=[]
R_=random.Random(11)
OAK=(2.0,3.4)                     # where Dad plants his oak
OLD=(-1.02,.30)                     # the old tree you knock on (trunk centre at the ground)
def era(eras,fn,*a,**k):
    """run fn and file every object it makes under the given years"""
    b=set(S().objects);r=fn(*a,**k)
    for o in set(S().objects)-b:ERA.append((o,set(eras)))
    return r

def gz(x,y):
    """soil height in metres: lumps of a few mm, crumbs of a tenth of a mm, and fine grit"""
    return (.00045*noise.noise((x*180,y*180,.3))+.00012*noise.noise((x*900,y*900,1.7))+.000022*noise.noise((x*6000,y*6000,4.1))+.000006*noise.noise((x*25000,y*25000,7.7)))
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
def bush(x,y,s,seed):
    t=tree(seed,s*1.4,(.07,.16,.03),2600,f'bush{seed}');return put_tree(t,(x,y,-s*.55),seed,1)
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
        b=set(S().objects);W=Vector((s*.235,.0,-.67));E=Vector((s*.255,-.07,-.44));Sh=Vector((s*.20,-.06,-.22));Q=spline([Sh,Sh.lerp(E,.5),E,E.lerp(W,.5),W],10);tube(Q,[mix3(i/(len(Q)-1),[(0,.066),(.5,.053),(1,.037)]) for i in range(len(Q))],hd,44,lambda i,a:.16*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*5,math.sin(a)*1.3,i*.22)))*3))**2+.05*noise.noise((math.cos(a),math.sin(a),i*.12)),'sl',1);d=(W-E).normalized();tube([W-d*.004,W+d*.004,W+d*.03,W+d*.038],[.034,.0365,.034,.031],cf,32,lambda i,a:.03*math.sin(a*26));h_=hand(W+d*.140,(math.asin(d.z)+.06,s*.45,math.atan2(-d.x,d.y)),s,1.35 if s<0 else .55);h_.scale=(.86,.90,.86);o=join([o for o in S().objects if o not in b and not o.parent],f'arm{s}');A.append(o)
    v,f=ball(1,24,16);sh=mesh('bodyshadow',[(p[0]*.085,p[1]*.10-.10,p[2]*.12+.05) for p in v],f,hd,True);sh.visible_camera=False
    wv=lambda x,y,z:.010*noise.noise((x*16,y*16,z*11))+.006*noise.noise((x*40,y*40,z*30))
    def ring(z,wd,dp,y,k=48):return [((wd+wv(math.cos(q),math.sin(q),z))*math.cos(q),y+(dp+wv(math.cos(q)+3,math.sin(q),z))*math.sin(q),z) for q in[2*pi*j/k for j in range(k)]]
    BD=[loft([ring(*q) for q in((-.30,.130,.070,-.110),(-.36,.150,.082,-.100),(-.44,.155,.086,-.090),(-.52,.156,.088,-.082),(-.58,.162,.094,-.072),(-.625,.170,.102,-.060),(-.655,.172,.104,-.055))],hd,'belly',True,2),loft([ring(*q,96) for q in((-.640,.174,.106,-.055),(-.655,.179,.111,-.053),(-.690,.179,.112,-.050),(-.704,.174,.107,-.049),(-.700,.160,.095,-.049))],cf,'hem',False,1),loft([ring(-.69,.170,.102,-.040),ring(-.76,.155,.095,-.02),ring(-.79,.10,.07,.0)],denim(),'seat',True,1)]
    root=link(bpy.data.objects.new('YOU',None));BODY.extend(BD)
    for o in[L,sh]+A+BD:o.parent=root;o.visible_shadow=False
    return root,L,A
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.04;c.clip_end=3e6;return C

BODY=[]
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.04;c.clip_end=1.2e5;return C

# ---------- materials
def hairm(c):
    n_='hair%d%d'%(int(c[0]*100),int(c[2]*100))
    if n_ in lib._LIB:return lib._LIB[n_]
    m=M(n_,c,.55,Sheen_Weight=.4);n=N(m);v=n.co(sc=(1,1,4));a=n.noise(v,160,6,.7);n.l(n.ramp(a,(.3,dk(c,.7)),(.7,dk(c,1.25))),n.b.inputs[0]);n.l(n.bump(a,.002,.8),n.b.inputs['Normal']);return m
def dirt():
    if 'dirt' in lib._LIB:return lib._LIB['dirt']
    c=(.16,.10,.065);m=M('dirt',c,.95);n=N(m);v=n.co();a=n.noise(v,9,6,.65);f=n.noise(v,140,4)
    n.l(n.tint(n.ramp(a,(.3,(.08,.05,.03)),(.55,c),(.75,(.25,.17,.10))),.1),n.b.inputs[0]);n.l(n.bump(f,.004,.8,n.bump(a,.01,.5)),n.b.inputs['Normal']);return m
def mossy(name,base_c,moss_amt=.55,bscale=6):
    """a surface that grows moss on its tops and in patches: base colour below, green moss above"""
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,base_c,.9);n=N(m);v=n.co();a=n.noise(v,bscale,6,.65);f=n.noise(v,90,5,.7);fine=n.noise(v,600,3)
    geo=n.n('NewGeometry');sz=n.n('SeparateXYZ');n.l(geo.outputs['Normal'],sz.inputs[0])
    mm=n.n('Math');mm.operation='ADD';n.l(sz.outputs[2],mm.inputs[0]);n.l(a,mm.inputs[1])
    mr=n.n('MapRange');mr.interpolation_type='SMOOTHSTEP';n.l(mm.outputs[0],mr.inputs[0]);mr.inputs[1].default_value=1.25-moss_amt;mr.inputs[2].default_value=1.45-moss_amt
    bc=n.ramp(f,(.3,dk(base_c,.6)),(.7,dk(base_c,1.2)));mc=n.ramp(fine,(.25,(.05,.11,.02)),(.6,(.12,.21,.04)),(.85,(.22,.28,.07)))
    mx=n.n('MixRGB');n.l(mr.outputs[0],mx.inputs[0]);n.l(bc,mx.inputs[1]);n.l(mc,mx.inputs[2]);n.l(n.tint(mx.outputs[0],.12),n.b.inputs[0])
    n.l(n.bump(fine,.004,.9,n.bump(f,.01,.5)),n.b.inputs['Normal']);return m
def litter():
    """the forest floor: old oak leaves, brown and russet, with dark gaps"""
    if 'litter' in lib._LIB:return lib._LIB['litter']
    c=(.20,.12,.06);m=M('litter',c,.85);n=N(m);v=n.co();vo=n.n('TexVoronoi');vo.inputs['Scale'].default_value=9;n.l(v,vo.inputs['Vector']);a=n.noise(v,2,6)
    col=n.ramp(vo.outputs['Color'],(.0,(.10,.06,.03)),(.35,(.24,.13,.05)),(.7,(.32,.20,.09)),(1,(.18,.15,.07)))
    mx=n.n('MixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.l(col,mx.inputs[1]);n.l(n.ramp(a,(.3,(.55,)*3),(.7,(1.1,)*3)),mx.inputs[2]);n.l(mx.outputs[0],n.b.inputs[0])
    n.l(n.bump(vo.outputs['Distance'],.006,.8),n.b.inputs['Normal']);return m
def lawnm(name,c):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.9);n=N(m);v=n.co();a=n.noise(v,.5,6);f=n.noise(v,30,4);n.l(n.ramp(a,(.3,dk(c,.7)),(.7,dk(c,1.25))),n.b.inputs[0]);n.l(n.bump(f,.01,.4),n.b.inputs['Normal']);return m
def barkm():
    """deep vertical fissures, grey ridges, dark cracks, green moss on one side"""
    if 'bark2' in lib._LIB:return lib._LIB['bark2']
    c=(.15,.13,.11);m=M('bark2',c,.92);n=N(m);v0=n.co(sc=(16,16,.9));dn=n.n('TexNoise');dn.inputs['Scale'].default_value=2.5;dn.inputs['Detail'].default_value=4;n.l(v0,dn.inputs['Vector']);ad=n.n('VectorMath');ad.operation='MULTIPLY_ADD';n.l(dn.outputs['Color'],ad.inputs[0]);ad.inputs[1].default_value=(.6,.6,.2);n.l(v0,ad.inputs[2]);v=ad.outputs[0];a=n.noise(v,3,8,.7);vo=n.n('TexVoronoi');vo.feature='DISTANCE_TO_EDGE';vo.inputs['Scale'].default_value=4;n.l(v,vo.inputs['Vector']);f=n.noise(n.co(),40,5,.7)
    rid=n.ramp(vo.outputs['Distance'],(0,(0,)*3),(.12,(1,)*3));col=n.ramp(a,(.3,(.07,.06,.05)),(.6,c),(.85,(.26,.24,.21)))
    mx=n.n('MixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.l(col,mx.inputs[1]);n.l(n.ramp(vo.outputs['Distance'],(0,(.25,)*3),(.15,(1,)*3)),mx.inputs[2])
    geo=n.n('NewGeometry');sz=n.n('SeparateXYZ');n.l(geo.outputs['Normal'],sz.inputs[0]);mm=n.n('Math');mm.operation='ADD';n.l(sz.outputs[1],mm.inputs[0]);n.l(f,mm.inputs[1]);mr=n.n('MapRange');n.l(mm.outputs[0],mr.inputs[0]);mr.inputs[1].default_value=1.05;mr.inputs[2].default_value=1.35
    mo=n.n('MixRGB');n.l(mr.outputs[0],mo.inputs[0]);n.l(mx.outputs[0],mo.inputs[1]);mo.inputs[2].default_value=(.07,.12,.03,1);n.l(n.tint(mo.outputs[0],.1),n.b.inputs[0])
    n.l(n.bump(rid,.03,1.0,n.bump(a,.02,.6,n.bump(f,.004,.5))),n.b.inputs['Normal']);return m
# ---------- trees with a trunk thickness and leaf size of their own (lib.tree with knobs)
def oakleaf():
    """a lobed oak leaf outline, unit length along +x"""
    P=[];n=40
    for i in range(n+1):
        t=i/n;w=.30*math.sin(pi*t**.8)*(.65+.35*abs(math.cos(t*pi*4.5)));P.append((t,w))
    v=[(0,0,0)]+[(x,w,.04*math.sin(pi*x)) for x,w in P]+[(x,-w,.04*math.sin(pi*x)) for x,w in P[::-1]][1:-1];f=[(0,i,i+1) for i in range(1,len(v)-1)]+[(0,len(v)-1,1)];return v,f
def tree2(seed=1,H=8,leaf=(.10,.20,.03),nl=5200,name='tree',rk=1.,ls=1.,dmax=4,kids=(5,3),lean=.05):
    r=random.Random(seed);bark=barkm();V_=[];F_=[];tips=[]
    def limb(p,d,L,rad,dep):
        n=6;pts=[p.copy()]
        for i in range(n):g_=.13 if dep else .05;d=(d+Vector((r.gauss(0,g_),r.gauss(0,g_),lean+r.gauss(0,.06)))).normalized();pts.append(pts[-1]+d*L/n)
        sg=14 if dep==0 else 7;b=len(V_)
        for i,q in enumerate(pts):
            k=rad*(1-.55*i/n)*((1.6 if i==0 else 1.12 if i==1 else 1) if dep==0 else 1);s=d.cross(Vector((.3,1,.1))).normalized();u=s.cross(d)
            for j in range(sg):a=2*pi*j/sg;V_.append(q+(s*math.cos(a)+u*math.sin(a))*k*(1+.10*math.sin(j*2.4+i)+.05*math.sin(j*5.1+i*2)))
        for i in range(n):
            for j in range(sg):a=b+i*sg+j;c=b+i*sg+(j+1)%sg;F_.append((a,c,c+sg,a+sg))
        if dep>=min(2,dmax):tips.extend(pts[2:])
        if dep<dmax:
            for c in range(kids[0] if dep==0 else kids[1]):
                t=r.uniform(.45,1) if dep else r.uniform(.4,1);a=r.uniform(0,6.28);nd=(d*.55+Vector((math.cos(a),math.sin(a),r.uniform(-.05,.5)))*.8).normalized();limb(pts[min(n,int(t*n))],nd,L*r.uniform(.55,.78),rad*(1-.55*t)*.62,dep+1)
    limb(Vector((0,0,-.1)),Vector((0,0,1)),H*.42,H*.030*rk,0);w=mesh(name+'w',V_,F_,bark,True,True).data
    v=[];f=[];lm=leafm(name+'leaf',leaf);lv,lf=oakleaf()
    for i in range(nl):
        c=r.choice(tips)+Vector((r.gauss(0,.16),r.gauss(0,.16),r.gauss(0,.12)))*H/8;L=r.uniform(.08,.14)*H/8*1.2*ls;d=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(-.4,.6))).normalized();s=d.cross(Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1)))).normalized();u=s.cross(d);n=len(v)
        v+=[c+d*(p[0]*L)+s*(p[1]*L)+u*(p[2]*L) for p in lv];f+=[tuple(n+i for i in q) for q in lf]
    return w,mesh(name+'l',v,f,lm,False,True).data
def put(t,loc,rot=0,sc=1,parts=(0,1)):return [inst(t[i],loc,(0,0,rot),sc) for i in parts]
def fern(seed):
    """a clump of arching fronds with paired leaflets"""
    r=random.Random(seed);fm=leafm('fern',(.07,.20,.03));v=[];f=[]
    for k in range(9):
        a=k*2.4+r.uniform(-.3,.3);L=r.uniform(.45,.75);up=r.uniform(.8,1.2);d=Vector((math.cos(a),math.sin(a),0))
        P=[d*L*t*.85+Vector((0,0,L*up*(math.sin(pi*t*.75))*.7)) for t in np.linspace(0,1,14)]
        for i in range(1,13):
            t=i/13;q=P[i];tan=(P[i+1]-P[i-1]).normalized();sd=tan.cross(Vector((0,0,1))).normalized();w=L*.16*math.sin(pi*min(1,t*1.1))+.004
            for s_ in(-1,1):n=len(v);tip=q+sd*s_*w+tan*w*.35-Vector((0,0,w*.25));v+=[q,q+tan*L*.035,tip,q-tan*L*.02+sd*s_*w*.4];f.append((n,n+1,n+2,n+3))
        for i in range(13):n=len(v);v+=[P[i]+Vector((.003,0,0)),P[i+1]+Vector((.003,0,0)),P[i+1]-Vector((.003,0,0)),P[i]-Vector((.003,0,0))];f.append((n,n+1,n+2,n+3))
    return mesh('fern',v,f,fm,False,True).data
def ivy(pts,n,face,seed,sz=.07):
    """ivy leaves crowding round a list of points on a wall; face is the wall's outward normal"""
    r=random.Random(seed);im=leafm('ivy',(.05,.14,.03));v=[];f=[];lv,lf=oakleaf();F=Vector(face)
    for i in range(n):
        c=Vector(r.choice(pts))+Vector((r.gauss(0,.35),r.gauss(0,.35),r.gauss(0,.35)));c=c-F*(c-Vector(pts[0])).dot(F)+F*r.uniform(.01,.06)
        L=sz*r.uniform(.7,1.3);d=(Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(-1,.5)))-F*.3).normalized();s=d.cross(F).normalized();u=F*.6+s.cross(d)*.4;n_=len(v)
        v+=[c+d*(p[0]*L)+s*(p[1]*L*1.3)+u*(p[2]*L) for p in lv];f+=[tuple(n_+k for k in q) for q in lf]
    return mesh('ivy',v,f,im,False)
def lodhouse(x,y,rot,r,flat=False):
    cs=[(.42,.46,.48),(.55,.50,.40),(.30,.36,.42),(.52,.44,.33),(.45,.28,.22),(.50,.50,.46)];rs=[(.12,.11,.11),(.20,.12,.09),(.30,.14,.08),(.16,.17,.19)]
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
def car(x,y,rot,c):
    e=link(bpy.data.objects.new('car',None));e.location=(x,y,0);e.rotation_euler[2]=rot;m=M('car%d'%(hash(c)%999),c,.22,Metallic=.35,Coat_Weight=.8);g=M('glass',(.02,.03,.04),.04);k=M('tyre',(.02,.02,.02),.8);O=[]
    pr=[(-2.15,.35),(2.1,.35),(2.2,.62),(2.05,.80),(1.05,.93),(-1.9,.98),(-2.2,.85)];cb=[(1.0,.92),(.25,1.42),(-1.15,1.46),(-1.85,.96)]
    for P,w,mm in((pr,.88,m),(cb,.74,g)):n=len(P);o=mesh('b',[(s*w,a,b) for s in(-1,1) for a,b in P],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n+0,(i+1)%n+n,i+n) for i in range(n)],mm);q=o.modifiers.new('b','BEVEL');q.width=.09;q.segments=3;O.append(o)
    O.append(box((1.36,1.25,.05),(0,-.45,1.455),m,bev=.02))
    for sx in(-1,1):
        for yy in(-1.35,1.38):O.append(loft([[(sx*(.74+t),yy+.33*q*math.cos(a),.33+.33*q*math.sin(a)) for a in[2*pi*j/20 for j in range(20)]] for t,q in((0,.9),(.02,1),(.15,1),(.17,.8))],k))
    for o in O:o.parent=e
def blobtree(x,y,s,r,i):
    v,f=ball(1,14,9);sd=r.uniform(0,90);c=[(.045,.10,.018),(.075,.13,.022),(.055,.115,.03)][i%3];m=lib._LIB.get(f'crown{i%3}')
    if not m:m=M(f'crown{i%3}',c,.8);n=N(m);q=n.co();a=n.noise(q,2.2,6,.7);n.l(n.ramp(a,(.3,dk(c,.30)),(.52,c),(.75,dk(c,1.7))),n.b.inputs[0]);n.l(n.bump(a,.6,1),n.b.inputs['Normal'])
    w=[];z0=s*.95
    for p in v:p=Vector(p);k=s*(.62+.42*noise.noise(p*1.6+Vector((sd,0,0)))+.16*noise.noise(p*4.5+Vector((sd,3,0))));w.append((x+p.x*k,y+p.y*k,z0+p.z*k*.95))
    mesh('bt',w,f,m,True);box((s*.09,s*.09,z0),(x,y,z0/2),wood('bark',(.13,.09,.06),2,.95),bev=0)
def flat(x0,x1,y0,y1,z,m,name='f'):return mesh(name,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],m)
def lawn():
    if 'lawn' in lib._LIB:return lib._LIB['lawn']
    c=(.075,.145,.025);m=M('lawn',c,.95);n=N(m);v=n.co();a=n.noise(v,.35,7,.7);b=n.noise(v,9,6,.8);x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.75;n.l(n.ramp(a,(.28,(.045,.10,.016)),(.5,c),(.75,(.125,.17,.045))),x.inputs[1]);n.l(n.ramp(b,(.3,(.45,)*3),(.7,(1.4,)*3)),x.inputs[2]);n.l(x.outputs[0],n.b.inputs[0]);n.l(n.bump(b,.05,.8),n.b.inputs['Normal']);return m
def block(seed,skip=None):
    """16 lots, back to back, 160 x 76 m, centred on (-10,4.5): the same grid our own yard sits in"""
    r=random.Random(seed);asp=wood('drive',(.30,.29,.28),0,.9);con=wood('walk',(.46,.44,.41),0,.9);pool=M('pool',(.02,.30,.40),.06);deck=con
    flat(-91,71,-34.5,43.5,.02,lawn());flat(-92.4,72.4,-36.0,-34.5,.05,con);flat(-92.4,72.4,43.5,45,.05,con);flat(-92.4,-91,-34.5,43.5,.05,con);flat(71,72.4,-34.5,43.5,.05,con)
    for i in range(-4,4):
        for row,(hy,rot,sy) in enumerate(((-17,0,-1),(26,pi,1))):
            x=i*20;mine=skip and skip(i,row)
            if not mine:
                lodhouse(x+r.uniform(-1,1),hy,rot,r)
                if r.random()<.33:px,py=x+r.uniform(-4,4),(-2 if row==0 else 14)+r.uniform(-1,1);flat(px-3.3,px+3.3,py-2.2,py+2.2,.06,deck);flat(px-2.6,px+2.6,py-1.6,py+1.6,.09,pool)
                for k in range(r.choice([2,3,4])):blobtree(x+r.uniform(-9,9),hy-sy*r.uniform(8,12),r.uniform(2.4,4.0),r,r.randrange(3))
            flat(x+6.2,x+9.2,*( (-36,-20) if row==0 else (29,45)),.045,asp)
            if r.random()<.62:car(x+7.7,hy+sy*(9+r.uniform(-1,1)),0 if sy<0 else pi,r.choice([(.45,.03,.03),(.5,.5,.52),(.03,.06,.16),(.02,.02,.025),(.6,.6,.58),(.05,.16,.12)]))
            blobtree(x-4+r.uniform(-1,1),hy+sy*r.uniform(11,14),r.uniform(2.4,3.6),r,r.randrange(3))
    if not skip:
        for i in range(-4,5):flat(i*20-10-.05,i*20-10+.05,-12,21,.9,fenceflat());
        flat(-90,70,4.45,4.55,.9,fenceflat())
def fenceflat():return paint('fence',(.78,.77,.73))
# ---------- the ground: one height field from the lawn to the hills, fine where you can see it up close
def T(x,y):
    """ground height in metres anywhere"""
    if y<250:z=geo.prof(y)
    else:z=geo.VAL
    a,b=geo.RIVER
    if a-30<y<b+30:z=min(z,geo.VAL-3.6*min(1,(y-a+30)/30,(b+30-y)/30))
    side=max(0,(abs(x)-2300)/4000);back=max(0,(y-4800)/5000)
    if y>=250 or abs(x)>2300:
        h=520*min(1,side)**1.6+640*min(1,back)**1.5;h*= .75+.5*(.5+.5*noise.noise((x/3000,y/3000,.7)))
        h+=60*noise.noise((x/900,y/900,2.1))*min(1,side+back)
        z+=h
    if y<0 and abs(x)<600:z=0.
    return z
def axis(lo,hi,fine,cap,c0=0.):
    out=[c0];s=fine
    while out[-1]<hi:s=min(cap(out[-1]),max(fine,abs(out[-1]-c0)*.045));out.append(out[-1]+s)
    q=[c0];s=fine
    while q[-1]>lo:s=min(cap(q[-1]),max(fine,abs(q[-1]-c0)*.045));q.append(q[-1]-s)
    return q[::-1][:-1]+out
def landm():
    """grass in the yard and on the bank, town lawns in the valley, woods and fields on the hills"""
    if 'land' in lib._LIB:return lib._LIB['land']
    c=(.075,.145,.025);m=M('land',c,.95);n=N(m);v=n.co();a=n.noise(v,.35,7,.7);b=n.noise(v,9,6,.8);big=n.noise(n.co(sc=(.0012,.0012,.0012)),1,5,.6)
    g=n.n('NewGeometry');sz=n.n('SeparateXYZ');n.l(g.outputs['Position'],sz.inputs[0]);hl=n.n('MapRange');n.l(sz.outputs['Z'],hl.inputs[0]);hl.inputs[1].default_value=-40;hl.inputs[2].default_value=80
    x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.75;n.l(n.ramp(a,(.28,(.045,.10,.016)),(.5,c),(.75,(.125,.17,.045))),x.inputs[1]);n.l(n.ramp(b,(.3,(.45,)*3),(.7,(1.4,)*3)),x.inputs[2])
    fo=n.ramp(big,(.35,(.025,.055,.015)),(.5,(.10,.14,.04)),(.62,(.20,.19,.08)),(.75,(.04,.075,.02)))
    y=n.n('MixRGB');n.l(hl.outputs[0],y.inputs[0]);n.l(x.outputs[0],y.inputs[1]);n.l(fo,y.inputs[2]);n.l(y.outputs[0],n.b.inputs[0]);n.l(n.bump(b,.05,.8),n.b.inputs['Normal']);return m
def terrain():
    near=lambda q:1.0
    xs=axis(-26000,26000,.5,lambda q:.5 if abs(q)<12 else 6 if abs(q)<250 else 25 if abs(q)<2600 else 1e9)
    ys=axis(-600,32000,.5,lambda q:.4 if -2<q<30 else 3 if q<260 else 25 if q<4300 else 1e9)
    import numpy as np
    V=[(x,y,T(x,y)) for y in ys for x in xs];n=len(xs);F=[]
    for j in range(len(ys)-1):
        for i in range(n-1):a=j*n+i;F.append((a,a+1,a+n+1,a+n))
    print('terrain',len(xs),'x',len(ys),flush=True);return mesh('land',V,F,landm(),True)
# ---------- the yard
def cracked():
    """dry, pale, cracked soil"""
    if 'cracked' in lib._LIB:return lib._LIB['cracked']
    c=(.30,.22,.15);m=M('cracked',c,.97);n=N(m);v=n.co();vo=n.n('TexVoronoi');vo.feature='DISTANCE_TO_EDGE';vo.inputs['Scale'].default_value=9;n.l(v,vo.inputs['Vector']);a=n.noise(v,7,6,.7);f=n.noise(v,160,4)
    cr=n.ramp(vo.outputs['Distance'],(0,(.06,.04,.03)),(.05,(1,1,1)));col=n.ramp(a,(.3,(.24,.17,.11)),(.7,(.38,.29,.20)));mx=n.n('MixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.l(col,mx.inputs[1]);n.l(cr,mx.inputs[2]);n.l(mx.outputs[0],n.b.inputs[0])
    n.l(n.bump(vo.outputs['Distance'],.01,1.0,n.bump(f,.002,.5)),n.b.inputs['Normal']);return m
def tomatoleaf():
    """a compound tomato leaf drawn flat: a few toothed leaflets on a stalk, unit length along +x"""
    v=[];f=[]
    for k,(t,s,w) in enumerate(((0.,0,.0),(.28,1,.16),(.30,-1,.16),(.58,1,.20),(.60,-1,.20),(.92,0,.22))):
        b=len(v);n=10;L=.30 if s else .34;d=Vector((math.cos(s*1.0),math.sin(s*1.0),0)) if s else Vector((1,0,0));sd=Vector((-d.y,d.x,0));o=Vector((t*.8,0,0))
        if k==0:continue
        for i in range(n+1):
            u=i/n;ww=w*math.sin(pi*u**.8)*(.8+.2*abs(math.sin(u*pi*6)))*L;p=o+d*L*u;v+=[tuple(p-sd*ww),tuple(p+sd*ww+Vector((0,0,.02*math.sin(pi*u))))]
            if i:q=b+(i-1)*2;f.append((q,q+1,q+3,q+2))
    b=len(v);v+=[(0,-.008,0),(0,.008,0),(1.0,.004,0),(1.0,-.004,0)];f.append((b,b+3,b+2,b+1));return v,f
def tomatoes():
    """a raised bed of three thirsty tomato plants in wire cages, the soil dry and cracked"""
    w=wood('bed',(.40,.29,.18),0,.8);bx,by=0.,1.5;W,D,H=1.9,.8,.28
    for s in(-1,1):box((W,.045,H),(bx,by+s*D/2,H/2),w,bev=.006);box((.045,D,H),(bx+s*W/2,by,H/2),w,bev=.006)
    import numpy as np;r=random.Random(4);V=[];F=[];k=36
    for j in range(15):
        for i in range(k+1):x=bx-W/2+.02+(W-.04)*i/k;y=by-D/2+.02+(D-.04)*j/14;V.append((x,y,H-.04+.012*noise.noise((x*6,y*6,.3))+.004*noise.noise((x*30,y*30,1))))
    for j in range(14):
        for i in range(k):a=j*(k+1)+i;F.append((a,a+1,a+k+2,a+k+1))
    mesh('soil',V,F,cracked(),True)
    lv,lf=tomatoleaf();lm=leafm('tleaf',(.16,.22,.05));dry=leafm('tleafdry',(.30,.26,.09));st=leafm('tstem',(.20,.28,.08));red=M('tomato',(.55,.05,.02),.25,Coat_Weight=.6);grn=M('tomatog',(.22,.35,.05),.3,Coat_Weight=.5);wire=M('wire',(.5,.5,.52),.35,Metallic=1)
    for pi_,px in enumerate((-.6,0,.6)):
        x0,y0=bx+px,by+r.uniform(-.06,.06);z0=H-.03;Hh=r.uniform(.62,.78);lean=Vector((r.gauss(0,.05),r.gauss(0,.05),1))
        P=[Vector((x0,y0,z0))+Vector((lean.x*Hh*t*t,lean.y*Hh*t*t,Hh*t-.10*t*t*t)) for t in np.linspace(0,1,8)];tube(P,[.011-.006*t for t in np.linspace(0,1,8)],st,10,None,'stem')
        for ring_z in(.25,.48,.70):tube([(x0+.20*math.cos(a),y0+.20*math.sin(a),z0+ring_z) for a in np.linspace(0,2*pi,25)],[.0025]*25,wire,6)
        for a in(0,2.1,4.2):tube([(x0+.20*math.cos(a),y0+.20*math.sin(a),z0-.05),(x0+.20*math.cos(a),y0+.20*math.sin(a),z0+.72)],[.003,.003],wire,6)
        vv=[];ff=[];mi=[]
        for i in range(26):
            t=r.uniform(.15,1);q=P[min(7,int(t*7))];a=r.uniform(0,6.28);L=r.uniform(.14,.24)
            d=Vector((math.cos(a),math.sin(a),r.uniform(-1.6,-.6))).normalized()      # wilted: the leaves hang down
            s_=d.cross(Vector((0,0,1))).normalized();u=s_.cross(d);n0=len(vv);dr=r.random()<.35
            vv+=[q+d*(p[0]*L)+s_*(p[1]*L)+u*(p[2]*L+(p[0]**2)*.25*L) for p in lv];ff+=[tuple(n0+j for j in qq) for qq in lf];mi+=[1 if dr else 0]*len(lf)
        o=mesh('tleaves',vv,ff,None,False);o.data.materials.append(lm);o.data.materials.append(dry);o.data.polygons.foreach_set('material_index',mi)
        for i in range(r.randint(3,5)):
            q=P[r.randint(3,6)]+Vector((r.gauss(0,.08),r.gauss(0,.08),-.06));rr=r.uniform(.028,.04);mesh('tom',*ball(rr,18,12),red if r.random()<.6 else grn,True,loc=tuple(q))
    for i in range(30):
        x,y=bx+r.uniform(-.9,.9),by+r.uniform(-.38,.38);L=r.uniform(.05,.09);a=r.uniform(0,6.28);d=Vector((math.cos(a),math.sin(a),0));s_=Vector((-d.y,d.x,0));n0=0
        mesh('fallen',[tuple(Vector((x,y,H-.025))+d*(p[0]*L)+s_*(p[1]*L)+Vector((0,0,p[2]*L))) for p in lv],lf,dry)
def hose():
    """the green garden hose from the nozzle in your hand, down past your legs and back across the lawn to the house"""
    g=M('hose',(.03,.16,.04),.45,Coat_Weight=.3);P=spline([(0.215,.33,.905),(.30,.27,.78),(.42,.14,.52),(.47,.0,.22),(.45,-.12,.02),(.55,-.50,.012),(1.2,-1.6,.012),(1.6,-3.5,.012),(1.3,-6,.012),(.6,-8.5,.012)],10);tube(P,[.0115]*len(P),g,16,None,'hose')
def nozzle():
    """a metal pistol-grip spray nozzle, aimed 35 degrees up; its tip is geo.NOZ"""
    al=M('alu',(.62,.62,.64),.3,Metallic=1);bl=M('noz_rub',(.08,.08,.09),.7);bk=plastic('noz_red',(.55,.06,.04));tip=Vector(geo.NOZ);d=Vector((0,math.cos(geo.TH),math.sin(geo.TH)));up=Vector((0,-math.sin(geo.TH),math.cos(geo.TH)))
    O=[tube([tip-d*.17,tip-d*.05],[.016,.016],al,24),tube([tip-d*.05,tip-d*.002,tip],[.019,.017,.013],bl,24)]
    g0=tip-d*.15;g1=g0-up*.12-d*.025;O.append(tube([g0,g0.lerp(g1,.5),g1],[.017,.018,.019],bk,20))
    t0=tip-d*.07-up*.02;t1=t0-up*.10-d*.03;O.append(tube([t0,t0.lerp(t1,.5)+d*.015,t1],[.007,.008,.007],al,12))
    O.append(tube([g1,g1-up*.02-d*.01],[.020,.021],al,20));O.append(mesh('ring',*ball(.004,10,6),M('nwater',(.8,.85,.9),.05,Transmission_Weight=1,IOR=1.33),True,loc=tuple(tip+d*.001)))
    return join(O,'nozzle')
def dryspots():
    pass
# ---------- the water
JET=[];SPLASH=[];WET=[]
def jetm(n):
    """clear water near the nozzle that whitens with air and breaks into streaks the farther it flies; front and tail cut it"""
    m=bpy.data.materials.new(f'jet{n}');m.use_nodes=True;n_=N(m);b=n_.b;b.inputs['Base Color'].default_value=(.93,.95,.97,1);b.inputs['Roughness'].default_value=.06;b.inputs['IOR'].default_value=1.33
    uv=n_.n('UVMap');sp=n_.n('SeparateXYZ');n_.l(uv.outputs[0],sp.inputs[0]);s=sp.outputs[0];L=geo.length(n)
    aer=n_.n('MapRange');n_.l(s,aer.inputs[0]);aer.inputs[1].default_value=.25;aer.inputs[2].default_value=.25+.6+.004*L
    tw=n_.n('Math');tw.operation='MULTIPLY_ADD';n_.l(aer.outputs[0],tw.inputs[0]);tw.inputs[1].default_value=-1.0;tw.inputs[2].default_value=.92;n_.l(tw.outputs[0],b.inputs['Transmission Weight']);rg=n_.n('Math');rg.operation='MULTIPLY_ADD';n_.l(aer.outputs[0],rg.inputs[0]);rg.inputs[1].default_value=.5;rg.inputs[2].default_value=.06;n_.l(rg.outputs[0],b.inputs['Roughness'])
    lg=n_.n('Math');lg.operation='LOGARITHM';ad=n_.n('Math');ad.operation='ADD';n_.l(s,ad.inputs[0]);ad.inputs[1].default_value=.08;n_.l(ad.outputs[0],lg.inputs[0]);lg.inputs[1].default_value=2.718
    cb=n_.n('CombineXYZ');k1=n_.n('Math');k1.operation='MULTIPLY';n_.l(lg.outputs[0],k1.inputs[0]);k1.inputs[1].default_value=22;n_.l(k1.outputs[0],cb.inputs[0]);k2=n_.n('Math');k2.operation='MULTIPLY';n_.l(sp.outputs[1],k2.inputs[0]);k2.inputs[1].default_value=6;n_.l(k2.outputs[0],cb.inputs[1])
    nz=n_.n('TexNoise');nz.inputs['Scale'].default_value=1.3;nz.inputs['Detail'].default_value=5;nz.inputs['Roughness'].default_value=.6;n_.l(cb.outputs[0],nz.inputs['Vector'])
    br=n_.n('MapRange');n_.l(nz.outputs[0],br.inputs[0]);br.inputs[1].default_value=.38;br.inputs[2].default_value=.58
    mx=n_.n('Math');mx.operation='MULTIPLY_ADD';n_.l(aer.outputs[0],mx.inputs[0]);mx.inputs[1].default_value=-.75;mx.inputs[2].default_value=1;  # how much of it is solid where the noise is low
    a1=n_.n('Math');a1.operation='MAXIMUM';n_.l(br.outputs[0],a1.inputs[0]);n_.l(mx.outputs[0],a1.inputs[1])
    fr=n_.n('Value',name='front');fr.outputs[0].default_value=0;tl=n_.n('Value',name='tail');tl.outputs[0].default_value=-1
    c1=n_.n('Math');c1.operation='LESS_THAN';n_.l(s,c1.inputs[0]);n_.l(fr.outputs[0],c1.inputs[1]);c2=n_.n('Math');c2.operation='GREATER_THAN';n_.l(s,c2.inputs[0]);n_.l(tl.outputs[0],c2.inputs[1])
    g1=n_.n('Math');g1.operation='MULTIPLY';n_.l(c1.outputs[0],g1.inputs[0]);n_.l(c2.outputs[0],g1.inputs[1]);g2=n_.n('Math');g2.operation='MULTIPLY';n_.l(g1.outputs[0],g2.inputs[0]);n_.l(a1.outputs[0],g2.inputs[1]);n_.l(g2.outputs[0],b.inputs['Alpha'])
    n_.l(n_.bump(nz.outputs[0],.03,.7),b.inputs['Normal'])
    return m,fr,tl
def RAD(s):return .0085+.0012*s+7e-7*s*s
def jet(n):
    P=[Vector(p) for p in geo.pts(n,260 if n<3 else 420)];V=[];F=[];UV=[];seg=14;s=0;ex=Vector((1,0,0))
    for i,p in enumerate(P):
        if i:s+=(p-P[i-1]).length
        d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();u=d.cross(ex).normalized();r_=RAD(s)
        for j in range(seg+1):a=2*pi*j/seg;V.append(tuple(p+(ex*math.cos(a)+u*math.sin(a))*r_*(1+.10*noise.noise((s*3/(r_*20+.01),a,n)))));UV.append((s,j/seg))
    for i in range(len(P)-1):
        for j in range(seg):a=i*(seg+1)+j;F.append((a,a+1,a+seg+2,a+seg+1))
    o=mesh(f'jet{n}',V,F,None,True);me=o.data;uvl=me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices:uvl.data[li].uv=UV[me.loops[li].vertex_index]
    m,fr,tl=jetm(n);me.materials.append(m);o.visible_shadow=n>=2;JET.append((o,fr,tl,s));return o
def mistm():
    if 'mist' in lib._LIB:return lib._LIB['mist']
    m=M('mist',(.92,.94,.96),.9);n=N(m);v=n.co();a=n.noise(v,3,6,.65);lw=n.n('LayerWeight');lw.inputs[0].default_value=.4;mt=n.n('Math');mt.operation='MULTIPLY';n.l(lw.outputs['Facing'],mt.inputs[0]);mt.inputs[1].default_value=-1.1;ad=n.n('Math');ad.operation='ADD';n.l(mt.outputs[0],ad.inputs[0]);n.l(a,ad.inputs[1]);n.l(n.ramp(ad.outputs[0],(.0,(0,)*3),(.45,(.55,)*3)),n.b.inputs['Alpha']);return m
def splash(n,R):
    """the spray where it comes down: soft white puffs and flying drops, scaled up from nothing when the water arrives"""
    L=Vector((*geo.land(n),geo.LANDZ[n]));e=link(bpy.data.objects.new(f'splash{n}',None));e.location=L;r=random.Random(n);O=[]
    for i in range(7):q=Vector((r.gauss(0,.5),r.gauss(0,.5),abs(r.gauss(.3,.3))))*R;o=mesh('puff',*ball(1,20,12),mistm(),True,loc=tuple(L+q));o.scale=(R*r.uniform(.5,.9),)*2+(R*r.uniform(.3,.6),);O.append(o)
    dm=M('drop',(.9,.93,.96),.05,Transmission_Weight=1,IOR=1.33);v_,f_=ball(1,8,5);V=[];F=[]
    for i in range(260):
        a=r.uniform(0,6.28);d=r.uniform(.2,2.2)*R;h=r.uniform(0,1.4)*R*(1-d/(2.4*R));c=L+Vector((d*math.cos(a),d*math.sin(a),h));rr=R*r.uniform(.012,.03);k=len(V);V+=[tuple(c+Vector(p)*rr) for p in v_];F+=[tuple(k+j for j in q) for q in f_]
    O.append(mesh('drops',V,F,dm,True))
    j=join(O,f'spl{n}');import numpy as np;c=np.empty(len(j.data.vertices)*3,np.float32);j.data.vertices.foreach_get('co',c);j.data.vertices.foreach_set('co',(c.reshape(-1,3)-np.array(L,np.float32)).ravel());j.location=L;j.scale=(0,0,0);SPLASH.append(j);return j
def wet(x,y,z,R,name):
    m=M('wet',(.02,.04,.01),.12,Coat_Weight=1,Coat_Roughness=.05);k=40;v=[(x,y,z)]+[(x+R*(1+.15*noise.noise((math.cos(2*pi*j/k)*2,math.sin(2*pi*j/k)*2,R)))*math.cos(2*pi*j/k),y+R*(1+.15*noise.noise((math.cos(2*pi*j/k)*2,math.sin(2*pi*j/k)*2,R)))*math.sin(2*pi*j/k),z) for j in range(k)];f=[(0,1+j,1+(j+1)%k) for j in range(k)];o=mesh(name,v,f,m);o.scale=(0,0,0);WET.append(o);return o
# ---------- the valley: ball field, town, river, the next town and its water tower, the hills
def person(x,y,z,c,r,cap=(.08,.12,.35)):
    cl=cloth('uni%d'%int(c[0]*100),c);sk=skin();h=r.uniform(1.7,1.85);O=[tube([(x-.09,y,z),(x-.1,y,z+.85)],[.075,.085],cloth('pants',(.85,.85,.82)),10),tube([(x+.09,y,z),(x+.1,y,z+.85)],[.075,.085],cloth('pants',(.85,.85,.82)),10),tube([(x,y,z+.82),(x,y,z+1.18),(x,y,z+1.42)],[.17,.19,.16],cl,12)]
    O.append(mesh('hd',*ball(.105,12,8),sk,True,loc=(x,y,z+h-.12)));O.append(mesh('cp',*ball(.11,12,8),cloth('cap%d'%int(cap[2]*100),cap),True,loc=(x,y,z+h-.08)));return O
def ballfield():
    """a lit town ball field: dirt infield, grass diamond, white lines, outfield fence, bleachers, players at their places"""
    hx,hy=0.,0.;z=.03;dirt_=M('infield',(.42,.24,.13),.95);gr=M('fieldgrass',(.07,.20,.03),.9);n=N(gr);v=n.co();w=n.n('TexWave');w.inputs['Scale'].default_value=.06;w.bands_direction='Y';n.l(v,w.inputs[0]);n.l(n.ramp(w.outputs[0],(.45,(.05,.15,.025)),(.55,(.09,.24,.04))),n.b.inputs[0])
    wl=M('line',(.85,.85,.82),.8);O=[]
    k=48;V=[(hx,hy,z)]+[(hx+121*math.sin(a),hy+121*math.cos(a),z) for a in [(-pi/4)+pi/2*j/k for j in range(k+1)]];F=[(0,1+j,2+j) for j in range(k)];mesh('outfield',V,F,gr)
    V=[(hx,hy,z+.01)]+[(hx+29*math.sin(a),hy+29*math.cos(a),z+.01) for a in [(-pi/4-.08)+(pi/2+.16)*j/k for j in range(k+1)]];F=[(0,1+j,2+j) for j in range(k)];mesh('infd',V,F,dirt_)
    s=27.43/math.sqrt(2);c=(hx,hy+s);q=24.5/math.sqrt(2);mesh('diam',[(c[0],c[1]-q,z+.02),(c[0]+q,c[1],z+.02),(c[0],c[1]+q,z+.02),(c[0]-q,c[1],z+.02)],[(0,1,2,3)],gr)
    mesh('mound',*ball(2.7,24,8),dirt_,True,loc=(hx,hy+18.44,z-.05)).scale=(1,1,.08)
    for sx in(-1,1):b=box((.12,100,.02),(hx+sx*50*math.sin(pi/4),hy+50*math.cos(pi/4),z+.03),wl,(0,0,-sx*pi/4),bev=0)
    for bx_,by_ in((s,s),(0,2*s),(-s,s)):box((.38,.38,.08),(hx+bx_,hy+by_,z+.05),wl,(0,0,pi/4),bev=.01)
    fm=paint('fencegreen',(.05,.18,.08));k=40
    for j in range(k):a0=-pi/4+pi/2*j/k;a1=-pi/4+pi/2*(j+1)/k;p0=Vector((hx+121*math.sin(a0),hy+121*math.cos(a0),z));p1=Vector((hx+121*math.sin(a1),hy+121*math.cos(a1),z));m_=(p0+p1)/2;box(((p1-p0).length+.05,.25,2.6),(m_.x,m_.y,z+1.3),fm,(0,0,-(a0+a1)/2),bev=0)
    box((14,.15,7),(hx,hy-14,z+3.5),M('backstop',(.25,.25,.27),.6,Alpha=.55),bev=0);bl=paint('bleach',(.55,.55,.57))
    for sx in(-1,1):
        for i in range(6):box((22,1.0,.45),(hx+sx*(26+i*.0),hy+6-0*i-i*.0+(i*0),z+.25+i*.45),bl,(0,0,sx*pi/4),bev=0) if False else box((20,.9,.45),(hx+sx*(22+i*.64),hy+10+i*.64-12,z+.25+i*.45),bl,(0,0,-sx*pi/4),bev=0)
    pl=paint('pole',(.55,.55,.55))
    for px,py in((-48,0),(48,0),(-80,70),(80,70)):tube([(hx+px,hy+py,z),(hx+px,hy+py,z+26)],[.3,.22],pl,10);box((6,1.2,3),(hx+px,hy+py,z+27),pl,(0,0,math.atan2(px,py)),bev=.1)
    box((22,1.5,9),(hx+40,hy+132,z+9),paint('board',(.05,.10,.06)),(0,0,-.3),bev=0)
    r=random.Random(9);P=[]
    for (dx,dy),c_ in (((0,18.4),(.85,.86,.84)),((0,-.9),(.85,.86,.84)),((19.4,22),(.85,.86,.84)),((9,33),(.85,.86,.84)),((-9,33),(.85,.86,.84)),((-19.4,22),(.85,.86,.84)),((-60,82),(.85,.86,.84)),((0,95),(.85,.86,.84)),((60,82),(.85,.86,.84)),((1.1,.2),(.10,.18,.45)),((25,6),(.10,.18,.45)),((-25,6),(.10,.18,.45))):P+=person(hx+dx,hy+dy,z,c_,r)
    join(P,'players')
def watertower(x,y):
    """the next town's water tower: four legs, cross braces, a round tank with a pointed roof"""
    z=geo.VAL;H=geo.TOWERH;pt=paint('tower',(.30,.50,.68));st=paint('towerleg',(.45,.48,.50));O=[]
    for a in(.785,2.356,3.927,5.498):O.append(tube([(x+5.5*math.cos(a),y+5.5*math.sin(a),z),(x+4.2*math.cos(a),y+4.2*math.sin(a),z+26)],[.35,.3],st,10))
    for h in(8,17):
        for i in range(4):a=.785+i*pi/2;b=a+pi/2;O.append(tube([(x+5*math.cos(a),y+5*math.sin(a),z+h),(x+5*math.cos(b),y+5*math.sin(b),z+h)],[.15,.15],st,6))
    O.append(tube([(x,y,z+25),(x,y,z+25.5),(x,y,z+33),(x,y,z+33.5)],[3.5,7.0,7.0,6.6],pt,40));O.append(tube([(x,y,z+33.4),(x,y,z+36.2),(x,y,z+H)],[6.9,2.5,.2],pt,40));O.append(tube([(x,y,z+28),(x,y,z+28.3)],[7.6,7.6],st,40))
    join(O,'tower')
def blocks(seed_base):
    B=[]
    for s_ in range(4):o=join(new_objects(block,seed_base+s_),f'blk{seed_base+s_}',True);B.append(o.data)
    return B
def town():
    r=random.Random(31);asp=wood('asphalt2',(.085,.085,.088),0,.9);B=blocks(60)
    flat(-2200,2200,240,2430,geo.VAL+.01,asp,'roads');flat(-2200,2200,2690,4300,geo.VAL+.01,asp,'roads2')
    a=geo.AZ[2];d=geo.REACH[2]-27.43*math.sqrt(2);FX,FY=d*math.sin(a),d*math.cos(a);flat(FX-140,FX+140,240,420,geo.VAL+.02,lawn(),'park')
    for i in range(-11,12):
        for j in range(24):
            x=i*176-10;y=420+j*87+44
            if y>2400 or abs(x)>700+0.25*y:continue
            fl=r.random()<.5;inst(r.choice(B),(x-(20 if fl else 0),y+(9 if fl else 0),geo.VAL),(0,0,pi if fl else 0))
    for j in range(2):
        for i in range(-6,7):
            x=i*176-10
            if abs(x-FX)<160:continue
            inst(r.choice(B),(x,284+j*87,geo.VAL),(0,0,pi*(j%2)))
    for k in range(60):
        x=FX+r.uniform(-138,138);y=r.uniform(242,418)
        if math.hypot(x-FX,y-FY)<128 and y>FY-30:continue
        treeat(x,y,r.uniform(3,5),r,k%3,geo.VAL)
    # the river and its banks, a bridge
    wm=M('river',(.03,.07,.08),.04,Specular_IOR_Level=.8);n=N(wm);n.l(n.bump(n.noise(n.co(),.08,4),.3,.3),n.b.inputs['Normal']);flat(-26000,26000,geo.RIVER[0]-28,geo.RIVER[1]+28,geo.VAL-1.6,wm,'river')
    box((14,260,2.2),(380,sum(geo.RIVER)/2,geo.VAL+3),paint('bridge',(.55,.53,.50)),bev=0)
    for k in range(260):x=r.uniform(-4000,4000);y=r.choice([geo.RIVER[0]-r.uniform(32,60),geo.RIVER[1]+r.uniform(32,60)]);treeat(x,y,r.uniform(3.5,6),r,k%3,geo.VAL)
    # the next town across the river, with its water tower
    B2=blocks(70);tx,ty=geo.land(3)
    for i in range(-11,12):
        for j in range(18):
            x=i*176-10;y=2740+j*87
            if abs(x-tx)>1100-60*j or j>13:continue
            if abs(x-tx)<190 and abs(y-ty)<100:continue
            inst(r.choice(B2),(x,y,geo.VAL),(0,0,pi*(r.random()<.5)))
    flat(tx-100,tx+100,ty-60,ty+60,geo.VAL+.02,lawn(),'towerpark');watertower(tx,ty)
    # woods on the far hills, and farms
    wd=[]
    for k in range(3):
        b=set(S().objects)
        for i in range(70):a=r.uniform(0,6.28);d=70*math.sqrt(r.random());blobtree(d*math.cos(a),d*math.sin(a),r.uniform(4,7),r,r.randrange(3))
        wd.append(join([o for o in S().objects if o not in b],f'wd{k}',True).data)
    tx,ty=geo.land(3)
    def busy(x,y):return y<430 or (abs(x)<800+.25*y and y<2480) or (geo.RIVER[0]-70<y<geo.RIVER[1]+70) or (abs(x-tx)<1250 and 2690<y<4000)
    for i in range(1500):
        x=r.uniform(-16000,16000) if i>500 else r.uniform(-3500,3500);y=r.uniform(300,22000) if i>500 else r.uniform(300,4800)
        if busy(x,y):continue
        inst(r.choice(wd),(x,y,T(x,y)-1),(0,0,r.uniform(0,6)),r.uniform(1.2,2.2))
def treeat(x,y,s,r,i,z):
    b=set(S().objects);blobtree(x,y,s,r,i)
    for o in set(S().objects)-b:
        if o.parent is None:o.location.z+=z
def hillside():
    """the bank below the lawn and the slope down to the valley: shrubs, trees, the neighbours' drive, house and car"""
    r=random.Random(5)
    for k in range(260):
        x=r.uniform(-260,260);y=r.uniform(44,246)
        if abs(x)<9 and y<60:continue
        treeat(x,y,r.uniform(2.6,4.8),r,k%3,T(x,y)-.4)
    cx,cy=geo.land(1);asp=wood('drive',(.30,.29,.28),0,.9);flat(-26,10,cy-4.5,cy+4.5,geo.CARZ+.02,asp,'pad')
    h=house((-21,cy+12,geo.CARZ),0,(.78,.74,.64),W=10,D=8,H=5.2,roof=2.2,door=(.15,.20,.35),seed=21,detail=False)
    b=set(S().objects);car(cx,cy,pi/2,(.50,.07,.05))
    for o in set(S().objects)-b:
        if o.parent is None:o.location.z=geo.CARZ
    for k in range(40):
        x=r.uniform(-40,40);y=r.uniform(5,26)
        if abs(x)<4:continue
        put(BUSH,(x,y,T(x,y)-.3),r.uniform(0,6),r.uniform(.7,1.3))
def yard():
    """the lawn: fences down both sides, our house behind, the neighbours either side, the tomato bed in front"""
    lib._LIB.pop('fence',None);fence((-9,-12),(-9,4.3));fence((9,-12),(9,4.3))
    house((0,-17,0),pi,(.66,.70,.70),W=12,D=8,H=5.2,roof=2.4,door=(.10,.16,.28),seed=4)
    for loc,rot,c,sd in(((-22,-8,0),pi+.05,(.78,.72,.60),8),((22.5,-7,0),pi-.08,(.55,.60,.66),12)):house(loc,rot,c,seed=sd)
    tomatoes();hose()
    sk=lambda x,y:y>4.35 or y<-3.5 or abs(x)>8.8 or (abs(x)<1.0 and 1.05<y<1.95)
    grass((-8.9,8.9,-3.5,4.4),sk,h=(.045,.075),dens=11000,seed=2)
    for x,y,s,sd in((-7.8,3.6,.8,31),(7.6,3.4,.9,32),(-8.0,-1.0,.7,33),(8.1,.8,.75,34)):bush(x,y,s,sd)
    D0=dad((-2.3,3.5,0),-.35,shirt=(.16,.20,.12),hair=(.050,.030,.018),cap=(.05,.08,.15));ERA.append((D0,{0}))
    D1=dad((-0.62,2.45,0),pi+.15,shirt=(.16,.20,.12),hair=(.050,.030,.018),cap=(.05,.08,.15));ERA.append((D1,{5}))
    wet(*geo.land(0),.004,.45,'wetlawn');wet(*geo.land(2),geo.VAL+.06,9,'wetfield')
BUSH=None
def world():
    global BUSH
    BUSH=tree2(77,1.6,(.07,.16,.03),900,'bushl',.5,1.6,3,(4,2))
    terrain();yard();hillside()
    fo=join(new_objects(ballfield),'field');a=geo.AZ[2];d=geo.REACH[2]-27.43*math.sqrt(2);fo.location=(d*math.sin(a),d*math.cos(a),geo.VAL);fo.rotation_euler[2]=-a
    town()
    for n in range(4):jet(n)
    for n,R in enumerate((.12,.9,5.5,15)):splash(n,R)
    nozzle()

ARM={'th':47,'roll':0.,'ps':0.}
def pose(t,root,L,A,C,swallow=None):
    """put everything where it is at time t, world metres"""
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw));C.data.angle=math.radians(plan.fov(t));C.data.clip_start=.03
    e=plan.era(t)
    if LAST[0]!=e:
        for o,es_ in ERA:o.hide_render=e not in es_
        LAST[0]=e
    kb=L.data.shape_keys.key_blocks;kb['tip'].value=0
    root.location=(0,0,plan.EYE-.045);root.rotation_euler=(.01*math.sin(t*1.3),.008*math.sin(t*1.7),0);L.rotation_euler=(0,0,0)
    for s_,o in zip((-1,1),A):
        o.location=(0,0,0)
        if s_<0:o.rotation_euler=(-.03+.02*math.sin(t*1.9),.02*math.sin(t*1.4),0)
        else:o.rotation_euler=(math.radians(ARM['th']),math.radians(ARM['roll']),math.radians(ARM['ps']))
    for n,(o,fr,tl,Ln) in enumerate(JET):
        f_=plan.front(n,t);t_=plan.tail(n,t);fr.outputs[0].default_value=f_;tl.outputs[0].default_value=t_;o.hide_render=f_<0 or t_>Ln+1
    for n,o in enumerate(SPLASH):k=plan.splash(n,t);o.scale=(k,k,k) if k>.002 else (0,0,0);o.hide_render=k<=.002
    for n,o in zip((0,2),WET):k=plan.wet(n,t);o.scale=(k,k,1);o.hide_render=k<=.002
LAST=[-1]
