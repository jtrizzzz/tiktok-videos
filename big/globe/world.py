"""our snowy street, seen from the front walk in four depths of snow: 1, 10, 100 and 1,000 inches. Every flip of the snow globe
in your right hand makes the snow ten times deeper, and you, Dad and his shovel always stand on top of it.
You stand at the origin on the front lawn and face +y: Dad and the drive to the right, the street ahead, the white church across it."""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan,facts
import numpy as np
from mathutils import Quaternion
LIVE=[];ERA=[];BODY=[];FLK=[];CHUNK=[];DADS=[];GRIP=[]
DEP=facts.DEPTH                         # metres of snow in each era
CH=(-12.0,32.0)                         # the church tower, centre at the ground
DADP=[(3.0,2.2),(3.0,2.5),(3.3,3.0),(3.6,3.6)]
def era(eras,fn,*a,**k):
    """run fn and file every object it makes under the given years"""
    b=set(S().objects);r=fn(*a,**k)
    for o in set(S().objects)-b:ERA.append((o,set(eras)))
    return r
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

def hairm(c):
    n_='hair%d%d'%(int(c[0]*100),int(c[2]*100))
    if n_ in lib._LIB:return lib._LIB[n_]
    m=M(n_,c,.55,Sheen_Weight=.4);n=N(m);v=n.co(sc=(1,1,4));a=n.noise(v,160,6,.7);n.l(n.ramp(a,(.3,dk(c,.7)),(.7,dk(c,1.25))),n.b.inputs[0]);n.l(n.bump(a,.002,.8),n.b.inputs['Normal']);return m
def dirt():
    if 'dirt' in lib._LIB:return lib._LIB['dirt']
    c=(.16,.10,.065);m=M('dirt',c,.95);n=N(m);v=n.co();a=n.noise(v,9,6,.65);f=n.noise(v,140,4)
    n.l(n.tint(n.ramp(a,(.3,(.08,.05,.03)),(.55,c),(.75,(.25,.17,.10))),.1),n.b.inputs[0]);n.l(n.bump(f,.004,.8,n.bump(a,.01,.5)),n.b.inputs['Normal']);return m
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
def weather(objs,swap):
    for o in objs:
        if o.type=='MESH':
            for i,m in enumerate(o.data.materials):
                if m and m.name in swap:o.data.materials[i]=swap[m.name]
def car(x,y,rot,c):
    e=link(bpy.data.objects.new('car',None));e.location=(x,y,0);e.rotation_euler[2]=rot;m=M('car%d'%(hash(c)%999),c,.22,Metallic=.35,Coat_Weight=.8);g=M('glass',(.02,.03,.04),.04);k=M('tyre',(.02,.02,.02),.8);O=[]
    pr=[(-2.15,.35),(2.1,.35),(2.2,.62),(2.05,.80),(1.05,.93),(-1.9,.98),(-2.2,.85)];cb=[(1.0,.92),(.25,1.42),(-1.15,1.46),(-1.85,.96)]
    for P,w,mm in((pr,.88,m),(cb,.74,g)):n=len(P);o=mesh('b',[(s*w,a,b) for s in(-1,1) for a,b in P],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n+0,(i+1)%n+n,i+n) for i in range(n)],mm);q=o.modifiers.new('b','BEVEL');q.width=.09;q.segments=3;O.append(o)
    O.append(box((1.36,1.25,.05),(0,-.45,1.455),m,bev=.02))
    for sx in(-1,1):
        for yy in(-1.35,1.38):O.append(loft([[(sx*(.74+t),yy+.33*q*math.cos(a),.33+.33*q*math.sin(a)) for a in[2*pi*j/20 for j in range(20)]] for t,q in((0,.9),(.02,1),(.15,1),(.17,.8))],k))
    for o in O:o.parent=e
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
# ---------- materials
def snowm(name='snow',tone=1.0):
    """fresh snow: bright, slightly blue in its hollows, tiny glints, wind ripples"""
    if name in lib._LIB:return lib._LIB[name]
    c=(.80*tone,.84*tone,.90*tone);m=M(name,c,.55,Specular_IOR_Level=.55);n=N(m);v=n.co();a=n.noise(v,.35,6,.6);f=n.noise(v,6,6,.65);g=n.noise(v,90,4)
    vo=n.n('TexVoronoi');vo.inputs['Scale'].default_value=900;n.l(v,vo.inputs['Vector'])
    n.l(n.ramp(a,(.3,dk(c,.93)),(.7,dk(c,1.04))),n.b.inputs[0])
    n.l(n.ramp(vo.outputs['Distance'],(.0,(.08,)*3),(.12,(.62,)*3)),n.b.inputs['Roughness'])
    n.l(n.bump(g,.0015,.35,n.bump(f,.02,.4,n.bump(a,.15,.3))),n.b.inputs['Normal']);return m
def snowy(name,base_c,amt=.6,bscale=5,r=.8,metal=0):
    """a surface with snow lying on everything that faces up"""
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,base_c,r,Metallic=metal);n=N(m);v=n.co();a=n.noise(v,bscale,6,.65);f=n.noise(v,60,5,.7)
    geo=n.n('NewGeometry');sz=n.n('SeparateXYZ');n.l(geo.outputs['Normal'],sz.inputs[0])
    mm=n.n('Math');mm.operation='ADD';n.l(sz.outputs[2],mm.inputs[0]);mm2=n.n('Math');mm2.operation='MULTIPLY';n.l(a,mm2.inputs[0]);mm2.inputs[1].default_value=.5;n.l(mm2.outputs[0],mm.inputs[1])
    mr=n.n('MapRange');mr.interpolation_type='SMOOTHSTEP';n.l(mm.outputs[0],mr.inputs[0]);mr.inputs[1].default_value=1.05-amt*.6;mr.inputs[2].default_value=1.12-amt*.6
    bc=n.tint(n.ramp(f,(.3,dk(base_c,.75)),(.7,dk(base_c,1.15))),.08);sc=n.ramp(f,(.3,(.74,.78,.85)),(.7,(.84,.87,.92)))
    mx=n.n('MixRGB');n.l(mr.outputs[0],mx.inputs[0]);n.l(bc,mx.inputs[1]);n.l(sc,mx.inputs[2]);n.l(mx.outputs[0],n.b.inputs[0])
    rr=n.n('MapRange');n.l(mr.outputs[0],rr.inputs[0]);rr.inputs[3].default_value=r;rr.inputs[4].default_value=.6;n.l(rr.outputs[0],n.b.inputs['Roughness'])
    if metal:
        mt=n.n('MapRange');n.l(mr.outputs[0],mt.inputs[0]);mt.inputs[3].default_value=metal;mt.inputs[4].default_value=0;n.l(mt.outputs[0],n.b.inputs['Metallic'])
    n.l(n.bump(f,.004,.5),n.b.inputs['Normal']);return m
def asphalt():
    if 'asph' in lib._LIB:return lib._LIB['asph']
    c=(.055,.055,.058);m=M('asph',c,.45);n=N(m);v=n.co();a=n.noise(v,1.2,6);g=n.noise(v,300,3)
    n.l(n.ramp(a,(.3,(.035,.035,.038)),(.7,(.09,.088,.085))),n.b.inputs[0]);n.l(n.ramp(a,(.35,(.22,)*3),(.65,(.6,)*3)),n.b.inputs['Roughness']);n.l(n.bump(g,.002,.6),n.b.inputs['Normal']);return m
def flat(x0,x1,y0,y1,z,m,name='f'):return mesh(name,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],m)
def lathe(prof,m,seg=32,loc=(0,0,0),name='lathe'):
    """turn a profile of (radius, z) round the z axis"""
    return loft([[(r*math.cos(2*pi*j/seg),r*math.sin(2*pi*j/seg),z) for j in range(seg)] for r,z in prof],m,name,True)
# ---------- the street
def gridxy():
    g=np.linspace(-1,1,421);return 12*g+200*g**3+1300*g**7
def snowfield(e):
    """the top of the snow in era e, a mesh dense at your feet and coarse far away"""
    xs=gridxy();X,Y=np.meshgrid(xs,xs+6);d=DEP[e];r=random.Random(e)
    nz=np.vectorize(lambda x,y,s,o:noise.noise((x/s,y/s,o)))
    a=[.006,.03,.12,.30][e];Z=d+a*nz(X,Y,7.,e+.3)+a*.4*nz(X,Y,1.6,e+5.1)+a*1.6*nz(X,Y,40.,e+9.7)
    road=(Y>5.5)&(Y<13.5)
    if e<2:
        dp=min(.05,d*.8)
        for (ax,ay),(bx,by),st_ in (((0,-.2),(-1.2,-9),.62),((DADP[e][0]+.2,DADP[e][1]-.4),(4.4,-8),.7),((-5.0,1.0),(-14,-3),.55)):
            L=math.hypot(bx-ax,by-ay);ux,uy=(bx-ax)/L,(by-ay)/L
            for k in range(int(L/st_)):
                s_=1 if k%2 else -1;cx=ax+ux*st_*k-uy*.11*s_;cy=ay+uy*st_*k+ux*.11*s_;u_=(X-cx)*ux+(Y-cy)*uy;v_=-(X-cx)*uy+(Y-cy)*ux
                Z-=dp*np.exp(-((u_/.13)**4+(v_/.055)**4))
    if e==0:
        Z=np.where(road,-.30,Z)
        Z=np.where((X>2.0)&(X<5.4)&(Y>2.35)&(Y<5.7),-.02,Z)                       # the part of the drive Dad has done
        Z+=.22*np.exp(-(((X-5.95)/.35)**2+((Y-4.0)/1.4)**2))                        # the little pile he made
    if e==1:
        Z=np.where(road,Z-.12,Z)
        for y0 in(8.1,9.7,11.3,12.9):Z-=.13*np.exp(-((Y-y0)/.16)**2)*road                 # tyre ruts in the street
        cut=(X>2.2)&(X<3.9)&(Y>1.55)&(Y<3.5);Z=np.where(cut,-.01,Z)               # Dad's square of cleared drive
        Z+=.42*np.exp(-(((X-4.6)/.45)**2+((Y-2.6)/1.1)**2))
    if e==2:
        Z+=.62*np.exp(-(((X+3.0)/2.3)**6+((Y-7.35)/1.05)**4))                         # our car, under the snow
        Z+=.18*np.exp(-(((X-1.5)/.4)**2+((Y-4.6)/.4)**2))                           # the mailbox
        Z+=.35*np.exp(-(((X-4.3)/.5)**2+((Y-3.6)/.7)**2))-.20*np.exp(-(((X-DADP[2][0])/.45)**2+((Y-DADP[2][1]-.9)/.45)**2))
    if e==3:
        Z+=.25*np.exp(-(((X-4.6)/.6)**2+((Y-4.3)/.8)**2))-.28*np.exp(-(((X-DADP[3][0])/.5)**2+((Y-DADP[3][1]-.9)/.5)**2))
        Z+=1.2*np.exp(-(((X-CH[0])/7)**2+((Y-CH[1]-11)/13)**2))                      # the church roof, deep under
    n=len(xs);V=np.stack([X.ravel(),Y.ravel(),Z.ravel()],1);F=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)]
    return mesh(f'snow{e}',V,F,snowm(),True)
def flakes(e):
    """snow falling round you, all of it moving down together (pose moves the object)"""
    r=random.Random(40+e);m=lib._LIB.get('flake') or M('flake',(.9,.92,.96),.6);lib._LIB['flake']=m;V=[];F=[];d=DEP[e]
    for i in range(26000):
        q=34*math.sqrt(r.random());a=r.uniform(0,6.283);x,y=q*math.cos(a),q*math.sin(a)+4;z=d+r.uniform(-.5,50);s=r.uniform(.005,.011)
        u=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized();v_=u.cross(Vector((0,0,1)) if abs(u.z)<.9 else Vector((1,0,0))).normalized();w_=u.cross(v_);k=len(V);V.append((x,y,z))
        for j in range(6):b=2*pi*j/6;p=Vector((x,y,z))+(v_*math.cos(b)+w_*math.sin(b))*s;V.append(tuple(p))
        F+=[(k,k+1+j,k+1+(j+1)%6) for j in range(6)]
    o=mesh(f'flakes{e}',V,F,m);o.visible_shadow=False;FLK.append(o);return o
def church(x,y):
    """white clapboard church with a tower, an open belfry with a bell, a slate spire and a gold cross. Front faces -y"""
    wh=paint('cwhite',(.80,.79,.74));tr=snowy('ctrimsnow',(.86,.85,.80),.5,6,.5);sl=snowy('slate',(.07,.075,.085),.55,4,.6);gl=M('cglass',(.015,.02,.03),.08,Specular_IOR_Level=.9)
    O=[];B=lambda *a,**k:O.append(box(*a,**k)) or O[-1]
    W,D,H,RF=11.,22.,8.,5.;y0=y+2.4
    # nave with lap siding on the side you see (+x) and the front
    B((W,D,H),(x,y0+D/2,H/2),wh,bev=0)
    for i in range(int(H/.2)):
        z=.15+i*.2;B((.03,D+.02,.205),(x+W/2+.01,y0+D/2,z),wh,(0,-.09,0),bev=0);B((W+.02,.03,.205),(x,y0-.01,z),wh,(.09,0,0),bev=0)
    O.append(mesh('gable',[(x-W/2,y0-.02,H),(x+W/2,y0-.02,H),(x,y0-.02,H+RF)],[(0,1,2)],wh))
    an=math.atan2(RF,W/2);Ls=math.hypot(W/2,RF)+.5
    for s in(-1,1):B((Ls,D+.8,.12),(x+s*(W/4+.12),y0+D/2,H+RF/2+.04),sl,(0,s*an,0),bev=.02)
    B((.3,D+.9,.2),(x,y0+D/2,H+RF+.12),sl)
    for k in range(5):
        yy=y0+3+k*4.0;B((.06,1.3,3.6),(x+W/2+.03,yy,4.2),gl,bev=0);B((.10,1.6,.14),(x+W/2+.07,yy,2.3),tr);B((.10,1.6,.14),(x+W/2+.07,yy,6.1),tr)
        for q in(-1,1):B((.10,.14,3.9),(x+W/2+.07,yy+q*.72,4.2),tr)
        ar=[(x+W/2+.05,yy+.65*math.cos(pi*j/12),6.0+.65*math.sin(pi*j/12)) for j in range(13)];O.append(mesh('arch',ar+[(x+W/2+.05,yy,6.0)],[(13,j,j+1) for j in range(12)],gl))
    for q in(-1,1):B((.4,.4,H+.2),(x+q*W/2,y0+.1,H/2),tr);B((.4,.4,H+.2),(x+W/2,y0+D-.1,H/2),tr)
    # the tower
    T=5.2;TH=23.6
    B((T,T,TH),(x,y,TH/2),wh,bev=0)
    for i in range(int(TH/.2)):
        z=.15+i*.2;B((T+.02,.03,.205),(x,y-T/2-.01,z),wh,(.09,0,0),bev=0);B((.03,T+.02,.205),(x+T/2+.01,y,z),wh,(0,-.09,0),bev=0)
    for q in(-1,1):B((.36,.36,TH),(x+q*T/2,y-T/2,TH/2),tr);B((.36,.36,TH),(x+T/2,y+q*T/2,TH/2),tr)
    rd=paint('cdoor',(.42,.05,.04));B((2.0,.12,3.1),(x,y-T/2-.05,1.55),rd);B((.12,.14,3.1),(x,y-T/2-.1,1.55),tr);B((2.6,.2,.3),(x,y-T/2-.08,3.3),tr)
    O.append(mesh('fan',[(x+1.0*math.cos(pi*j/12),y-T/2-.08,3.45+1.0*math.sin(pi*j/12)) for j in range(13)]+[(x,y-T/2-.08,3.45)],[(13,j,j+1) for j in range(12)],tr))
    for z in(7.,12.5):B((1.0,.06,2.2),(x,y-T/2-.03,z),gl,bev=0);B((1.3,.12,.16),(x,y-T/2-.06,z-1.15),tr);B((1.3,.12,.16),(x,y-T/2-.06,z+1.15),tr)
    # clock
    cf=M('clockface',(.86,.84,.78),.5);bk=M('iron2',(.02,.02,.02),.4,Metallic=.5)
    for sx,sy,rot in((x,y-T/2-.12,(pi/2,0,0)),(x+T/2+.12,y,(pi/2,0,pi/2))):
        c=mesh('clock',[(1.15*math.cos(2*pi*j/40),1.15*math.sin(2*pi*j/40),0) for j in range(40)],[tuple(range(40))],cf,loc=(sx,sy,18.0));c.rotation_euler=rot;O.append(c)
        r_=tube([(1.15*math.cos(2*pi*j/40),1.15*math.sin(2*pi*j/40),0) for j in range(41)],[.07]*41,bk,8);r_.location=(sx,sy,18.0);r_.rotation_euler=rot;O.append(r_)
        for j in range(12):a=2*pi*j/12;t_=box((.06,.24,.02),(sx+(math.cos(a)*.95 if rot[2]==0 else 0),sy-(0.02 if rot[2]==0 else -0.02)+(math.cos(a)*.95 if rot[2] else 0),18.0+math.sin(a)*.95),bk,bev=0);t_.rotation_euler=(0,-a+pi/2,0) if rot[2]==0 else (-a+pi/2,0,0);O.append(t_)
        for L_,a,w_ in((.62,1.9,.07),(.9,-.6,.045)):
            hx=math.cos(a)*L_/2;hz=math.sin(a)*L_/2;t_=box((L_,.03,w_),((sx+hx) if rot[2]==0 else sx,(sy-.05) if rot[2]==0 else sy+hx*0,18.0+hz),bk,(0,-a,0),bev=0)
            if rot[2]:t_.location=(sx+.05,sy+hx,18.0+hz);t_.rotation_euler=(a,0,pi/2)
            O.append(t_)
    # belfry: corner posts, rails, a cornice, louvre-less arches, a bronze bell
    B((T+.7,T+.7,.5),(x,y,TH+.25),tr);BZ=TH+.5;BH=5.1
    for sx in(-1,1):
        for sy in(-1,1):B((.75,.75,BH),(x+sx*(T/2-.2),y+sy*(T/2-.2),BZ+BH/2),wh)
    for sx,sy,rot in((0,-1,0),(0,1,0),(-1,0,pi/2),(1,0,pi/2)):
        cx,cy=x+sx*(T/2-.2),y+sy*(T/2-.2);B((T-1.3 if rot==0 else .16,.16 if rot==0 else T-1.3,.12),(cx,cy,BZ+1.0),tr)
        for k in range(7):o=k/6-.5;B((.08,.08,1.0),(cx+(o*(T-1.6) if rot==0 else 0),cy+(o*(T-1.6) if rot else 0),BZ+.5),tr)
        for j in range(12):
            a0,a1=pi*j/12,pi*(j+1)/12;w_=(T-1.4)/2;pts=[(w_*math.cos(a0),w_*math.sin(a0)),(w_*math.cos(a1),w_*math.sin(a1))];
            for (u0,v0),(u1,v1) in [pts]:
                v=[(u0,0,v0),(u1,0,v1),(u1*1.25 if abs(u1)>1e-3 else u1,0,max(v1,w_*1.05)),(u0*1.25 if abs(u0)>1e-3 else u0,0,max(v0,w_*1.05))]
                q=mesh('archtop',[(cx+(p[0] if rot==0 else 0)-(0 if rot==0 else 0),cy+(p[0] if rot else 0),BZ+BH-w_*1.05+p[2]) for p in v],[(0,1,2,3),(3,2,1,0)],wh);O.append(q)
    B((T+.9,T+.9,.6),(x,y,BZ+BH+.3),tr);B((T+.5,T+.5,.4),(x,y,BZ+BH+.8),tr)
    bz=M('bronze',(.30,.20,.09),.35,Metallic=1);O.append(lathe([(.02,0),(.75,.02),(.70,.12),(.55,.45),(.45,1.0),(.40,1.25),(.25,1.38),(.02,1.42)],bz,40,name='bell'));O[-1].location=(x,y,BZ+1.7);B((.18,1.6,.25),(x,y,BZ+3.25),wood('beam',(.20,.13,.07),1))
    # spire and cross
    SZ=BZ+BH+1.0;SH=10.0;rb=2.45;k=8;V=[(x+rb*math.cos(2*pi*j/k+pi/8),y+rb*math.sin(2*pi*j/k+pi/8),SZ) for j in range(k)]+[(x,y,SZ+SH)];O.append(mesh('spire',V,[(j,(j+1)%k,k) for j in range(k)]+[tuple(range(k-1,-1,-1))],sl))
    gd=M('gold',(.85,.62,.22),.25,Metallic=1);B((.12,.12,1.7),(x,y,SZ+SH+.75),gd,bev=.01);B((.9,.12,.12),(x,y,SZ+SH+1.05),gd,bev=.01);O.append(mesh('ball',*ball(.13,16,10),gd,True,loc=(x,y,SZ+SH-.05)))
    return SZ+SH+1.6
def mailbox(x,y):
    p=paint('mbox',(.08,.10,.12));w=wood('post',(.32,.24,.16),2);box((.09,.09,1.1),(x,y,.55),w);box((.2,.48,.2),(x,y,1.15),p,bev=.03);O=lathe([(.1,0),(.1,.48)],p,24);O.rotation_euler=(pi/2,0,0);O.location=(x,y+.24,1.25);box((.02,.06,.16),(x+.11,y+.1,1.3),paint('flag',(.55,.04,.03)))
def hydrant(x,y):
    r=paint('hyd',(.62,.08,.04));lathe([(.13,0),(.13,.06),(.10,.08),(.10,.55),(.12,.58),(.12,.64),(.09,.70),(.05,.78),(.0,.80)],r,24).location=(x,y,0);tube([(x-.17,y,.45),(x+.17,y,.45)],[.05,.05],r,12)
def snowman(x,y):
    s=snowm('snowman',.97);[mesh('sm',*ball(r_,28,18),s,True,loc=(x,y,z)) for r_,z in((.36,.30),(.27,.80),(.19,1.20))]
    tube([(x+.17,y,1.19),(x+.36,y,1.18)],[.03,.003],M('carrot',(.60,.20,.02),.6),10)
    for q in(.06,-.06):mesh('coal',*ball(.022,10,6),M('coal',(.02,.02,.02),.7),True,loc=(x+.17,y+q,1.27))
    tw=wood('twig',(.15,.10,.06),2)
    for q in(-1,1):tube([(x,y+q*.22,.85),(x,y+q*.55,1.05),(x+.05,y+q*.68,1.15)],[.015,.01,.006],tw,8)
    tube([(x+.2*math.cos(a),y+.2*math.sin(a),1.04) for a in np.linspace(0,6.3,30)],[.04]*30,cloth('scarf',(.55,.06,.05)),12)
def lampost(x,y):
    ir=M('iron',(.03,.035,.03),.5,Metallic=.6);tube([(x,y,0),(x,y,4.2)],[.07,.05],ir,12);tube([(x,y,4.2),(x,y,4.5),(x,y-.7*0,4.5)],[.05]*3,ir,8);lathe([(.08,0),(.22,.05),(.25,.45),(.0,.5)],M('lampg',(.85,.82,.7),.2,Transmission_Weight=.3),20).location=(x,y,4.2);lathe([(.32,0),(.05,.18)],ir,20).location=(x,y,4.66)
def street():
    flat(-900,900,-900,5.5,-.005,dirt(),'ground');flat(-900,900,13.5,900,-.005,dirt(),'ground2')
    a=asphalt();flat(-900,900,5.5,13.5,-.16,a,'road');con=wood('walk',(.46,.44,.41),0,.9)
    for y0,y1 in((3.9,5.5),(13.5,15.1)):flat(-900,900,y0,y1,.005,con,'walk')
    for y0 in(5.5,13.5):box((1800,.15,.2),(0,y0,-.07),con,bev=.02)
    flat(2.0,5.4,-8,5.5,.004,a,'drive')
    # houses: ours behind you, neighbours each side and across the street
    for loc,rot,c,sd in(((0,-12,0),pi,(.58,.64,.70),3),((-15,-11,0),pi+.05,(.76,.70,.58),8),((16,-11,0),pi-.05,(.50,.55,.46),12),((10,25,0),0,(.70,.66,.62),14),((26,24,0),.05,(.52,.58,.66),16),((-30,26,0),-.05,(.74,.70,.62),18),((-32,-11,0),pi,(.66,.60,.52),19),((33,-12,0),pi,(.70,.70,.66),20)):
        b=set(S().objects);hz_=house(loc,rot,c,W=9,D=8,H=5.4,roof=2.6,seed=sd);weather([o for o in S().objects if o not in b],{'shingle':snowy('roofsnow',(.10,.09,.09),.8,4,.85),'trim':snowy('trimsnow',(.80,.79,.75),.55,6,.5)});join([hz_],'house%d'%sd)
    church(*CH)
    car(-3.0,7.3,pi/2,(.55,.07,.05));[o for o in S().objects if o.name.startswith('car')][-1].location.z=-.16
    car(18,11.6,-pi/2,(.12,.16,.22));[o for o in S().objects if o.name.startswith('car')][-1].location.z=-.16
    mailbox(1.5,4.6);hydrant(-7.5,4.7);snowman(-5.5,1.2)
    for x in(-24,-6,12,30):lampost(x,5.0)
    for x in(-15,3,21):lampost(x,14.4)
    lib._LIB['fence']=snowy('fencesnow',(.80,.79,.75),.6,6,.5);fence((-11,3.6),(-.8,3.6))
    # bare street trees with snow on their branches, and spruces in the yards
    bk=snowy('barksnow',(.11,.09,.08),.62,3,.9)
    T=[tree2(60+i,H,(.1,.2,.03),1,f'bare{i}',.9,1,4,(5,3)) for i,H in enumerate((13,15,12))]
    for t in T:t[0].materials.clear();t[0].materials.append(bk)
    for i,(x,y) in enumerate(((-9,4.6),(7.5,4.6),(-19,4.6),(24,4.7),(-2,14.6),(17,14.6),(-22,14.8),(35,14.6),(-38,4.6),(44,14.7))):put(T[i%3],(x,y,-.1),i*1.3,random.Random(i).uniform(.85,1.1),(0,))
    nd=snowy('needlesnow',(.025,.05,.025),.5,5,.8)
    P=[pine(30+i,H,0) for i,H in enumerate((9,12,7.5))]
    for p in P:
        for i,m in enumerate(p.data.materials):
            if m.name.startswith('needle'):p.data.materials[i]=nd
    for i,(x,y) in enumerate(((-12,-4),(9,-5.5),(-25,-3),(20,-6),(4,30),(18,32),(-27,33),(38,30),(-44,-2))):inst(P[i%3].data,(x,y,0),(0,0,i*1.7),random.Random(i+9).uniform(.85,1.15))
    # far away: more houses and woods on low hills
    r=random.Random(5);W_=[pine(70+i,H,0) for i,H in enumerate((14,17))]
    for w in W_:
        for i,m in enumerate(w.data.materials):
            if m.name.startswith('needle'):w.data.materials[i]=nd
    for i in range(380):
        a=r.uniform(0,6.283);q=r.uniform(90,320);x,y=q*math.cos(a),q*math.sin(a)+6
        if abs(y-9.5)<14:continue
        inst(r.choice(W_).data,(x,y,0),(0,0,r.uniform(0,6)),r.uniform(.8,1.3))
    for i in range(36):
        a=r.uniform(0,6.283);q=r.uniform(48,90);x,y=q*math.cos(a),q*math.sin(a)+6
        if abs(y-9.5)<9:continue
        b=set(S().objects);hz_=house((x,y,0),r.uniform(0,6.28),r.choice([(.7,.66,.6),(.55,.6,.66),(.62,.58,.5)]),W=8,D=7,H=5.2,roof=2.3,seed=40+i,detail=False);weather([o for o in S().objects if o not in b],{'shingle':snowy('roofsnow',(.10,.09,.09),.8,4,.85)});join([hz_],'farhouse')
def world():
    street()
    for e in range(4):era({e},snowfield,e);era({e},flakes,e)
    # Dad and his shovel, standing on the snow in every era
    D=dad((0,0,0),0,shirt=(.20,.22,.30),hair=(.05,.03,.02),cap=(.45,.06,.05));D.name='dadmesh'
    sv=snowshovel();j=join([D,sv],'Dad',True)
    for e,(x,y) in enumerate(DADP):
        z=DEP[e]-.06 if e>=2 else 0.0;o=era({e},inst,j.data,(x,y,z),(0,0,.15));o['base']=(x,y,z);LIVE.append(o);DADS.append(o)
        c=era({e},chunk);c['base']=(x,y,z);LIVE.append(c);CHUNK.append(c)
def snowshovel():
    p=plastic('blade',(.08,.20,.45));w=wood('handle',(.42,.28,.15),2,.6);O=[tube([(0,.40,1.0),(0,.62,.75),(0,1.12,.16)],[.016,.016,.017],w,12),tube([(-.06,.36,1.04),(.06,.36,1.04)],[.016,.016],plastic('grip',(.06,.06,.06)),10)]
    V=[(x,1.15+.04*(1-(x/.27)**2),z) for z in(.02,.32) for x in np.linspace(-.27,.27,9)];F=[(i,i+1,i+10,i+9) for i in range(8)];b=mesh('bl',V,F,p,True);s=b.modifiers.new('s','SOLIDIFY');s.thickness=.008;O.append(b)
    O.append(mesh('load',[(p_[0]*.22,1.02+p_[1]*.12,.05+max(0,p_[2])*.14) for p_ in ball(1,16,10)[0]],ball(1,16,10)[1],snowm('snowman',.97),True));return join(O,'shovel',True)
def chunk():
    """a shovelful of snow in the air: lumps and powder, thrown up and to Dad's right"""
    r=random.Random(3);V=[];F=[];v_,f_=ball(1,8,5)
    for i in range(70):
        c=Vector((r.gauss(0,.10),r.gauss(0,.10),r.gauss(0,.08)));s=r.uniform(.012,.05)
        k=len(V);V+=[tuple(c+Vector(p)*s*Vector((1,r.uniform(.7,1.1),r.uniform(.6,1)))) for p in v_];F+=[tuple(i+k for i in q) for q in f_]
    o=mesh('chunk',V,F,snowm('snowman',.97),True);o.visible_shadow=False;return o
# ---------- you: jeans, sneakers, a navy coat, the left hand down, the snow globe in the right
def shadowclear(m):
    n=N(m);lp=n.n('LightPath');tr=n.n('BsdfTransparent');mx=n.n('MixShader');o=n.t.nodes['Material Output']
    n.l(lp.outputs['Is Shadow Ray'],mx.inputs[0]);n.l(n.b.outputs[0],mx.inputs[1]);n.l(tr.outputs[0],mx.inputs[2]);n.l(mx.outputs[0],o.inputs[0])
def glow(m,c,k):
    """the little world inside the globe is lit through the glass, which the renderer cannot follow: give it its own light"""
    b=m.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=k;return m
def mitten():
    if 'mitten' in lib._LIB:return lib._LIB['mitten']
    c=(.50,.06,.05);m=M('mitten',c,.95,Sheen_Weight=.6);n=N(m);v=n.co();w=n.n('TexWave');w.inputs['Scale'].default_value=60;w.bands_direction='Z';n.l(v,w.inputs[0]);g=n.noise(v,500,3);f=n.noise(v,8,5)
    n.l(n.ramp(f,(.3,dk(c,.75)),(.7,c)),n.b.inputs[0]);n.l(n.bump(w.outputs[0],.0025,.8,n.bump(g,.001,.6)),n.b.inputs['Normal']);lib._LIB['mitten']=m;return m
def globe():
    """a snow globe: a glass ball of water on a turned walnut base, a tiny white church and snow inside. Centre of the ball at the origin"""
    O=[];gw=wood('walnut',(.20,.10,.05),2,.35)
    O.append(lathe([(.0,-.112),(.058,-.112),(.062,-.104),(.060,-.090),(.054,-.080),(.056,-.070),(.050,-.060),(.0,-.060)],gw,48,name='base'))
    gl=M('globeglass',(1,1,1),.01,Transmission_Weight=1.0,IOR=1.45);shadowclear(gl);g=mesh('ball',*ball(.070,48,32),gl,True);sd_=g.modifiers.new('s','SOLIDIFY');sd_.thickness=.0025;O.append(g)
    sn=snowm('minisnow',.97);glow(sn,(.80,.84,.92),1.1);v,f=ball(1,24,12);O.append(mesh('mound',[(p[0]*.060,p[1]*.060,-.060+max(0,p[2])*.018) for p in v],f,sn,True))
    wh=M('miniwhite',(.85,.84,.80),.5);glow(wh,(.85,.84,.80),.9);O.append(box((.022,.040,.020),(0,.006,-.038),wh,bev=.001));O.append(box((.012,.012,.040),(0,-.016,-.028),wh,bev=.001))
    O.append(mesh('ms',[(-.007,-.023,-.008),(.007,-.023,-.008),(.007,-.009,-.008),(-.007,-.009,-.008),(0,-.016,.012)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],M('minislate',(.08,.08,.09),.5)))
    for k in(-1,1):O.append(mesh('mr',[(-.0115,-.014,-.028),(.0115,-.014,-.028),(.0115,.026,-.028),(-.0115,.026,-.028),(0,-.014,-.020),(0,.026,-.020)],[(0,1,4),(3,2,5),(0,4,5,3),(1,2,5,4)] if k>0 else [],M('minislate',(.08,.08,.09),.5)))
    r=random.Random(8);V=[];F=[]
    for i in range(160):
        p=Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-1,1)))
        if p.length>1:continue
        p=p*.058;p.z=max(p.z,-.04);k=len(V);s=r.uniform(.0012,.0022);V+=[tuple(p+Vector((s,0,0))),tuple(p+Vector((0,s,0))),tuple(p+Vector((-s,0,0))),tuple(p+Vector((0,0,s)))];F+=[(k,k+1,k+2),(k,k+3,k+1)]
    O.append(mesh('inflakes',V,F,glow(M('iflake',(.9,.92,.96),.6),(.9,.92,.96),1.2)))
    return join(O,'globe')
def you():
    hd=cloth('coat',(.05,.08,.17));cf=cloth('cuff',(.04,.05,.10))
    P={'stand':[((.09,0,-.63),(.105,.085,-.985),(.115,.03,-1.300),0)]*2,'tip':[((.09,0,-.63),(.105,.105,-.975),(.115,.04,-1.300),-22)]*2}
    G=[];lib.UP[0]=Vector((0,1,.45))
    for nm,ps in P.items():
        b=set(S().objects)
        for s,(a,k,c,pt) in zip((-1,1),ps):
            f=lambda p:(s*p[0],p[1],p[2]);leg(f(a),f(k),f(c),s);shoe(Vector(f(c))+Vector((0,-.05,-.075)),(math.radians(pt),0,-s*.10),s,(.30,.20,.12),(.10,.07,.05))
        G.append(join([o for o in S().objects if o not in b and not o.parent],nm))
    L=G[0];L.shape_key_add(name='stand')
    for o in G[1:]:
        c=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',c);k=L.shape_key_add(name=o.name);k.data.foreach_set('co',c);bpy.data.objects.remove(o)
    lib.UP[0]=Vector((0,0,1));A=[]
    for s in(-1,1):
        b=set(S().objects)
        if s<0:W=Vector((s*.235,.0,-.67));E_=Vector((s*.255,-.07,-.44))
        else:W=Vector(GW);E_=Vector((.25,.02,-.50))
        Sh=Vector((s*.20,-.06,-.22));Q=spline([Sh,Sh.lerp(E_,.5),E_,E_.lerp(W,.5),W],10);tube(Q,[mix3(i/(len(Q)-1),[(0,.066),(.5,.053),(1,.037)]) for i in range(len(Q))],hd,44,lambda i,a:.16*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*5,math.sin(a)*1.3,i*.22)))*3))**2+.05*noise.noise((math.cos(a),math.sin(a),i*.12)),'sl',1);d=(W-E_).normalized();tube([W-d*.004,W+d*.004,W+d*.03,W+d*.038],[.034,.0365,.034,.031],cf,32,lambda i,a:.03*math.sin(a*26))
        if s<0:h_=hand(W+d*.140,(math.asin(d.z)+.06,s*.45,math.atan2(-d.x,d.y)),s,1.35);h_.scale=(.95,.95,.95);h_.data.materials[0]=mitten();[bpy.data.objects.remove(c_) for c_ in list(h_.children)]
        o=join([o for o in S().objects if o not in b and not o.parent],f'arm{s}');A.append(o)
    # the right hand, palm up, and the globe in it: one piece that turns about the forearm
    W=Vector(GW);d=(W-Vector((.25,.02,-.50))).normalized();GD[0]=d
    h_=hand(W+d*GH['in'],(math.asin(d.z)+GH['tilt'],pi+GH['roll'],math.atan2(-d.x,d.y)),1,GH['curl']);h_.scale=(.98,.98,.98);h_.data.materials[0]=mitten()
    for c_ in list(h_.children):bpy.data.objects.remove(c_)
    g=globe();up=Vector((0,0,1));g.location=W+d*GH['gin']+up*GH['gup'];g.rotation_euler=(0,0,math.atan2(-d.x,d.y)+GH['gspin'])
    gp=join([h_,g],'grip');c=np.empty(len(gp.data.vertices)*3,np.float32);gp.data.vertices.foreach_get('co',c);gp.data.vertices.foreach_set('co',(c.reshape(-1,3)-np.array(W,np.float32)).ravel());gp.location=W;GRIP.append(gp)
    v,f=ball(1,24,16);sh=mesh('bodyshadow',[(p[0]*.085,p[1]*.10-.10,p[2]*.12+.05) for p in v],f,hd,True);sh.visible_camera=False
    wv=lambda x,y,z:.010*noise.noise((x*16,y*16,z*11))+.006*noise.noise((x*40,y*40,z*30))
    def ring(z,wd,dp,y,k=48):return [((wd+wv(math.cos(q),math.sin(q),z))*math.cos(q),y+(dp+wv(math.cos(q)+3,math.sin(q),z))*math.sin(q),z) for q in[2*pi*j/k for j in range(k)]]
    BD=[loft([ring(*q) for q in((-.30,.130,.070,-.110),(-.36,.150,.082,-.100),(-.44,.155,.086,-.090),(-.52,.156,.088,-.082),(-.58,.162,.094,-.072),(-.625,.170,.102,-.060),(-.655,.172,.104,-.055))],hd,'belly',True,2),loft([ring(*q,96) for q in((-.640,.174,.106,-.055),(-.655,.179,.111,-.053),(-.690,.179,.112,-.050),(-.704,.174,.107,-.049),(-.700,.160,.095,-.049))],cf,'hem',False,1),loft([ring(-.69,.170,.102,-.040),ring(-.76,.155,.095,-.02),ring(-.79,.10,.07,.0)],denim(),'seat',True,1)]
    root=link(bpy.data.objects.new('YOU',None));BODY.extend(BD)
    for o in[L,sh,gp]+A+BD:o.parent=root;o.visible_shadow=False
    gp.visible_shadow=True
    return root,L,A
GW=(.11,.30,-.40);GD=[None]
GH={'in':.10,'tilt':0.,'roll':0.,'curl':1.0,'gin':.11,'gup':.115,'gspin':0.}
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.03;c.clip_end=4e4;return C
SUN=[None]
def pose(t,root,L,A,C,swallow=None):
    """put everything where it is at time t, world metres"""
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw));C.data.clip_start=.03
    e=plan.era(t)
    if LAST[0]!=e:
        for o,es_ in ERA:o.hide_render=e not in es_
        if SUN[0]:SUN[0].sun_elevation=math.radians(plan.SUNEL[e]);SUN[0].sun_rotation=math.radians(plan.SUNAZ[e])
        LAST[0]=e
    kb=L.data.shape_keys.key_blocks;kb['tip'].value=0
    root.location=(x,y,z-.045);bd=max(-40,min(40,.6*yw))
    root.rotation_euler=(.02*math.sin(t*1.3),.015*math.sin(t*1.7),math.radians(bd))
    L.rotation_euler=(0,0,-math.radians(bd)*.6)
    A[0].rotation_euler=(-.03+.02*math.sin(t*1.9),.02*math.sin(t*1.4-2),0);A[0].location=(0,0,0)
    # the globe: lifted toward your face, then turned over and back
    lift,ang,shk=plan.flip(t);g=GRIP[0];d=GD[0]
    lo=Quaternion(Vector((1,0,0)),-math.radians(70)*(1-lift));Sh=Vector((.20,-.06,-.22))
    q=lo@Quaternion(d,ang)@Quaternion(Vector((1,0,0)),.25*lift)
    g.rotation_euler=q.to_euler('XYZ');g.location=Sh+lo@(Vector(GW)-Sh)+Vector((0,.004*shk,.006*shk))
    A[1].rotation_euler=lo.to_euler('XYZ');A[1].location=Sh-lo@Sh
    # Dad shovels: a scoop every 1.7 s, a lean into it, and the throw
    for o in DADS:
        bx,by,bz=o['base'];u=((t+.4*o['base'][0])%1.7)/1.7;lean=math.sin(pi*min(1,u/.5))**2;o.location=(bx,by+.05*lean,bz);o.rotation_euler=(.10*lean,0,.15+.25*math.sin(pi*min(1,max(0,(u-.45)/.25)))*(u<.75))
    for o in CHUNK:
        bx,by,bz=o['base'];u=((t+.4*bx)%1.7)/1.7;k=(u-.55)/.4
        if 0<=k<=1:o.location=(bx+.5+1.4*k,by+1.1+.5*k,bz+.35+2.6*k-3.0*k*k);s_=.6+1.2*k;o.scale=(s_,s_,s_*.8)
        else:o.location=(bx,by,bz-5);o.scale=(.01,)*3
    for o in FLK:o.location=(.25*t,.10*t,-.9*t)
LAST=[-1]
