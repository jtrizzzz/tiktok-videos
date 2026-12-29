"""one back yard, seen from the same spot in 2026, 2027, 2037, 2137 and 3137: Dad and his baby oak, the old tree you knock on,
the house, the fence and the neighbours; then the house abandoned, then an oak forest with a mossy mound and a chimney stub.
Every object belongs to one or more years (ERA) and is hidden in the others. You stand at the origin and face +y."""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan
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
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.04;c.clip_end=4e4;return C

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
# ---------- the yard in each year
def ground():
    era({0,1,2},lambda:mesh('far',[(-400,-400,-.004),(400,-400,-.004),(400,400,-.004),(-400,400,-.004)],[(0,1,2,3)],lawnm('lawnfar',(.10,.17,.04))))
    era({3},lambda:mesh('far3',[(-400,-400,-.004),(400,-400,-.004),(400,400,-.004),(-400,400,-.004)],[(0,1,2,3)],lawnm('lawn3',(.16,.17,.06))))
    era({4},lambda:mesh('floor',[(-400,-400,-.004),(400,-400,-.004),(400,400,-.004),(-400,400,-.004)],[(0,1,2,3)],litter()))
def lawn(seed,h,dens,eras,skip):
    era(eras,grass,(-7.08,7.2,-8.26,6.4),skip,h=h,dens=dens,seed=seed)
def dirtpatch(x,y,R,m,name):
    v=[(x,y,.13)];f=[];k=36
    for i in range(1,5):
        for j in range(k):a=2*pi*j/k;q=R*i/4*(1+.08*math.sin(a*5+i));v.append((x+q*math.cos(a),y+q*math.sin(a),.13*(1-(i/4)**2)**1.3+.012*noise.noise((a*2,i,0))*(i<4)))
    for j in range(k):f.append((0,1+j,1+(j+1)%k))
    for i in range(3):
        for j in range(k):a=1+i*k+j;b=1+i*k+(j+1)%k;f.append((a,b,b+k,a+k))
    return mesh(name,v,f,m,True)
def shovel(x,y):
    w=wood('handle',(.42,.28,.15),2,.6);st=M('steel',(.45,.45,.47),.35,Metallic=1);O=[tube([(0,0,0),(0,0,1.15)],[.017,.017],w,12),box((.20,.012,.26),(0,0,-.12),st,bev=.004),box((.14,.03,.03),(0,0,1.18),plastic('grip',(.08,.08,.08)))]
    e=join(O,'shovel');e.location=(x,y,.18);e.rotation_euler=(.18,-.12,.3);return e
def can(x,y):
    gv=paint('can',(.15,.33,.30));tube([(x,y,.0),(x,y,.28)],[.11,.11],gv,24);tube([(x+.1,y,.2),(x+.35,y,.33)],[.015,.010],gv,10);tube([(x-.06,y,.30),(x,y,.36),(x+.06,y,.30)],[.01]*3,gv,8)
def stake(x,y):
    w=wood('stake',(.45,.33,.20),2,.8);box((.035,.035,1.25),(x,y,.52),w,bev=.004);tube([(x,y,.80),(x-.07,y+.03,.80),(x-.12,y,.80)],[.006]*3,cloth('tie',(.05,.25,.10)),8)
def boards():
    pl=mossy('boardw',(.30,.26,.20),.15,4);y=6.5-.09;r=random.Random(3)
    for x,z,w,h in((-2.8,3.8,1.05,1.35),(2.8,3.8,1.05,1.35),(2.6,1.5,1.5,1.35)):
        for k in range(3):box((w+.35,.025,.17),(x+r.uniform(-.05,.05),y,z-h*.32+k*h*.32),pl,(0,r.gauss(0,.10),0),bev=.003)
    for s_ in(-1,1):box((1.25,.025,.18),(-2.0,y-.03,1.45),pl,(0,s_*.95,0),bev=.003)
def weather(objs,swap):
    for o in objs:
        if o.type=='MESH':
            for i,m in enumerate(o.data.materials):
                if m and m.name in swap:o.data.materials[i]=swap[m.name]
def mound():
    """where the house stood: a long low hump under moss and leaves"""
    xs=np.linspace(-7,7,71);ys=np.linspace(5.5,14.5,46);V=[];F=[]
    for y in ys:
        for x in xs:
            d=max(abs(x)/6.0,abs(y-10)/4.2);hgt=1.05*(1-min(1,d)**3)**1.5;V.append((x,y,hgt+.08*noise.noise((x*.6,y*.6,.5))+.03*noise.noise((x*2,y*2,1.5))-.02))
    n=len(xs)
    for j in range(len(ys)-1):
        for i in range(n-1):a=j*n+i;F.append((a,a+1,a+n+1,a+n))
    mesh('mound',V,F,mossy('moundm',(.22,.13,.06),.12,1.5),True)
    br=mossy('mossbrick',(.30,.12,.08),.45,6);r=random.Random(6)
    for dx,dy,hh in((0,0,1.75),(.22,-.2,2.05),(-.25,.22,1.55),(.2,.25,1.85)):box((.42,.42,hh),(2.0+dx,11.0+dy,hh/2+.4),br,(r.gauss(0,.04),r.gauss(0,.04),r.gauss(0,.08)),bev=.03)
    st=mossy('stone',(.40,.39,.36),.6,3)
    for i in range(14):x=r.uniform(-5.5,5.5);y=r.choice((6.2,13.8))+r.uniform(-.3,.3);o=mesh('stone',*ball(.25,14,9),st,True,loc=(x,y,.12));o.scale=(r.uniform(.8,1.6),r.uniform(.6,1.1),r.uniform(.4,.7))
def log(a,b,rad,name='log'):
    m=mossy('logm',(.16,.12,.09),.6,3);A,B=Vector(a),Vector(b);P=[A.lerp(B,t) for t in np.linspace(0,1,12)]
    return tube(P,[rad*(1-.25*t) for t in np.linspace(0,1,12)],m,20,lambda i,a_:.06*noise.noise((math.cos(a_)*2,math.sin(a_)*2,i*.4)),name,1)
def yard():
    # ---- the house: as built, repainted ten years on, abandoned a century on
    era({0,1},house,(0,10.0,0),0,(.66,.70,.70),W=10,D=7,H=5.0,roof=2.4,door=(.10,.16,.28),seed=4)
    era({2},house,(0,10.0,0),0,(.62,.66,.52),W=10,D=7,H=5.0,roof=2.4,door=(.45,.10,.07),seed=5)
    b=set(S().objects);era({3},house,(0,10.0,0),0,(.50,.50,.47),W=10,D=7,H=5.0,roof=2.4,door=(.20,.20,.20),seed=6);old=[o for o in S().objects if o not in b]
    weather(old,{'shingle':mossy('mossshingle',(.10,.09,.09),.35,4),'trim':mossy('oldtrim',(.48,.46,.42),.2,4),'side6':mossy('oldside',(.42,.42,.39),.1,3),'glass':M('dirtyglass',(.03,.03,.025),.5)})
    era({3},boards)
    wall=[(x,6.42,z) for x in np.linspace(-5,-1.5,8) for z in np.linspace(.2,4.8,9)]+[(x,6.42,z) for x in np.linspace(3.2,5,4) for z in np.linspace(.2,3.0,5)]
    era({3},ivy,wall,9000,(0,-1,0),5,.09)
    for loc,rot,c,sd in(((-17,9.5,0),.15,(.78,.72,.60),8),((17.5,10,0),-.1,(.55,.60,.66),12),((-15,-16,0),pi,(.74,.70,.66),14),((16,-17,0),pi+.1,(.66,.68,.60),16)):era({0,1,2,3},house,loc,rot,c,seed=sd)
    b=set(S().objects);era({0,1,2},lambda:(fence((-7.2,-8),(7.2,-8)),fence((-7.2,-8),(-7.2,6.5)),fence((7.2,-8),(7.2,6.5))))
    b=set(S().objects);lib._LIB.pop('fence',None);lib._LIB['fence']=mossy('oldfence',(.40,.38,.33),.2,4);era({3},lambda:(fence((-7.2,6.5),(-7.2,-8)),fence((7.2,-8),(7.2,6.5))));r=random.Random(2)
    for o in [o for o in S().objects if o not in b]:
        if o.data and o.data.name.startswith('pick'):
            if r.random()<.2:o.location.z=-60;continue
            o.rotation_euler=(r.gauss(0,.08),r.gauss(0,.10),o.rotation_euler[2])
    # ---- the old tree you knock on: alive, then old with half its leaves, then a fallen log
    t=tree2(9,11,(.11,.21,.04),4200,'maple',1.0,1.0);era({0,1,2},put,t,(OLD[0],OLD[1],-.1),.5)
    t3=(t[0],tree2(9,11,(.13,.19,.05),1500,'maple3',1.0,1.0)[1]);era({3},put,t3,(OLD[0],OLD[1],-.1),.5)
    era({4},log,(-1.4,1.3,.45),(-6.5,4.0,.35),.42)
    # ---- Dad's oak: a baby on a stake, a little taller, a young tree, a big tree, the giant of the forest
    era({0},lambda:put(tree2(31,2.11,(.12,.24,.04),70,'sap0',.19,2.72,2,(3,2),.12),(*OAK,0),.3))
    era({1},lambda:put(tree2(31,2.5,(.12,.24,.04),110,'sap1',.192,2.4,2,(3,2),.12),(*OAK,0),.3))
    era({2},lambda:put(tree2(32,6.39,(.11,.22,.04),1700,'oak2',.30,1.15,3,(4,3),.09),(*OAK,-.05),.3))
    era({3},lambda:put(tree2(33,25.9,(.09,.19,.03),12000,'oak3',.425,.77),(*OAK,-.1),.3))
    era({4},lambda:put(tree2(34,36,(.08,.18,.03),18000,'oak4',.78,.78,4,(6,3)),(*OAK,-.15),.3))
    era({0,1},stake,OAK[0]+.06,OAK[1]-.05);era({0},dirtpatch,*OAK,.55,dirt(),'dirt');era({1},dirtpatch,*OAK,.55,lawnm('mulch',(.20,.12,.06)),'mulch');era({2},dirtpatch,*OAK,.75,lawnm('mulch',(.20,.12,.06)),'mulch')
    era({0},shovel,1.45,3.85);era({1},can,1.35,3.9)
    # ---- Dad: busy by his oak, seen from behind; ten years on, grey
    D=era({0,1},dad,(2.75,3.8,0),.12,shirt=(.16,.20,.12),hair=(.050,.030,.018),cap=None);LIVE.append(D)
    D2=era({2},dad,(.75,4.05,0),.30,shirt=(.10,.16,.26),hair=(.42,.41,.40),cap=None);LIVE.append(D2)
    era({0,1},lambda:mesh('ball',*ball(.11,32,20),M('ball',(.70,.05,.03),.35,Coat_Weight=.5),True,loc=(-1.9,2.9,.10)))
    era({0,1,2},lambda:[bush(x,y,s,sd) for x,y,s,sd in((-6.4,5.6,.9,31),(-4.3,6.0,.8,32),(4.4,6.0,.85,33),(6.4,5.7,.9,34),(6.6,1.0,.7,35),(-6.6,-2.0,.75,36))])
    era({3},lambda:[bush(x,y,s*1.8,sd) for x,y,s,sd in((-6.4,5.6,.9,31),(-4.3,6.0,.8,32),(4.4,6.0,.85,33),(6.4,5.7,.9,34),(6.6,1.0,.7,35),(-6.6,-2.0,.75,36),(-3,-6,.8,37),(5,-4,.7,38))])
    tt=tree2(5,9.5,(.09,.19,.03),6500,'oaky');t2=tree2(19,7,(.11,.21,.04),4500,'mapley')
    era({0,1,2,3},lambda:(put(tt,(-12,14,-.1),1.4,.9),put(t2,(11,15,-.1),3,1.1),put(tt,(13,-3,-.1),.3,.95),put(t2,(-13,-4,-.1),.9,1.0)))
    sk=lambda x,y:abs(x)>7.0 or y>6.3 or y<-7.8 or math.hypot(x,y)<.25 
    lawn(2,(.042,.068),11000,{0,1,2},sk)
    lawn(4,(.22,.50),3500,{3},lambda x,y:abs(x)>7.0 or y>6.25 or y<-7.8)
    forest()
def forest():
    """3137: oaks and a few others where the yard and the street were, ferns, saplings, logs"""
    r=random.Random(17);T=[tree2(41+i,r.uniform(19,24),(.08+.02*i,.18,.03),7000,f'f{i}',.55,1.0,4,(5,3)) for i in range(3)];sp=tree2(51,3.2,(.10,.22,.04),600,'under',.4,1.4,3,(4,2))
    def free(x,y):return math.hypot(x,y)<3.2 or math.hypot(x-OAK[0],y-OAK[1])<5 or (abs(x)<6.5 and 4.5<y<15) or math.hypot(x-OLD[0],y-OLD[1])<1.5
    P=[]
    while len(P)<135:
        x,y=r.uniform(-45,45),r.uniform(-35,60)
        if free(x,y) or any(math.hypot(x-a,y-b)<4.2 for a,b in P):continue
        P.append((x,y))
    for x,y in P:era({4},put,r.choice(T),(x,y,-.1),r.uniform(0,6),r.uniform(.85,1.15))
    for i in range(16):
        x,y=r.uniform(-14,14),r.uniform(-10,18)
        if math.hypot(x,y)<2.0 or math.hypot(x-OAK[0],y-OAK[1])<2.5:continue
        era({4},put,sp,(x,y,0),r.uniform(0,6),r.uniform(.6,1.2))
    fd=[fern(60+i) for i in range(3)]
    for i in range(170):
        q=1.0+15*math.sqrt(r.random());a=r.uniform(0,6.283);x,y=q*math.cos(a),q*math.sin(a)
        if math.hypot(x-OAK[0],y-OAK[1])<1.6:continue
        o=era({4},inst,r.choice(fd),(x,y,0),(0,0,r.uniform(0,6)),r.uniform(.7,1.3))
    TF=[tree2(71+i,r.uniform(19,24),(.08+.02*i,.18,.03),2200,f'ff{i}',.55,1.7,3,(5,3)) for i in range(2)]
    for i in range(200):
        a=r.uniform(0,6.283);q=r.uniform(48,130);era({4},put,r.choice(TF),(q*math.cos(a),q*math.sin(a),-.1),r.uniform(0,6),r.uniform(.9,1.2))
    for i in range(70):
        x,y=r.uniform(-6,6),r.uniform(6,14)
        if math.hypot(x-2,y-11)<.8:continue
        era({4},inst,r.choice(fd),(x,y,1.05*(1-min(1,max(abs(x)/6,abs(y-10)/4.2))**3)**1.5-.05),(0,0,r.uniform(0,6)),r.uniform(.6,1.1))
    era({4},log,(4.5,-2.0,.3),(8.5,1.5,.25),.35);era({4},log,(-5,-4,.25),(-2.8,-7.5,.2),.3);era({4},mound)
    # fallen leaves lying near your feet, so the ground is real up close
    lm=leafm('dead',(.30,.17,.07));lv,lf=oakleaf();v=[];f=[]
    for i in range(5000):
        q=5.5*math.sqrt(r.random());a=r.uniform(0,6.283);x,y=q*math.cos(a),q*math.sin(a);L=r.uniform(.07,.12);d=Vector((math.cos(r.uniform(0,6.28)),math.sin(r.uniform(0,6.28)),0)).normalized();s=Vector((-d.y,d.x,0));u=Vector((0,0,1));n=len(v);z=.002+r.uniform(0,.025)
        v+=[Vector((x,y,z))+d*(p[0]*L)+s*(p[1]*L)+u*(p[2]*L*2) for p in lv];f+=[tuple(n+k for k in qq) for qq in lf]
    era({4},mesh,'deadleaves',v,f,lm)
def world():
    ground();yard()

def pose(t,root,L,A,C,swallow=None):
    """put everything where it is at time t, world metres"""
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw));C.data.clip_start=.03
    e=plan.era(t)
    if LAST[0]!=e:
        for o,es_ in ERA:o.hide_render=e not in es_
        LAST[0]=e
    kb=L.data.shape_keys.key_blocks;kb['tip'].value=0
    root.location=(x,y,z-.045);bd=max(-40,min(40,.6*yw))
    root.rotation_euler=(.02*math.sin(t*1.3),.015*math.sin(t*1.7),math.radians(bd))
    L.rotation_euler=(0,0,-math.radians(bd)*.6)
    u,rp=plan.reach(t)
    for s_,o in zip((-1,1),A):
        o.rotation_euler=(-.03+.02*math.sin(t*1.9+s_),.02*math.sin(t*1.4+s_*2),0);o.location=(0,0,0)
        if s_<0 and u>0:
            th=math.radians(KN['th'])*u;ps=math.radians(plan.TREE-bd-KN['ps'])*u;o.rotation_euler=(th,KN['roll']*u,ps);a_=math.radians(plan.TREE-bd);o.location=(-math.sin(a_)*KN['tap']*rp,math.cos(a_)*KN['tap']*rp,0)
    for o in LIVE:o.rotation_euler=(.006*math.sin(t*1.6),.008*math.sin(t*1.3),o.get('rz',o.rotation_euler[2]) +.0*t)
LAST=[-1]
KN={'th':70,'ps':8,'roll':0.0,'tap':.025}
