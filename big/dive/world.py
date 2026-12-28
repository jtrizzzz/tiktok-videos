"""the town pool, the high dive, the desert town and the mountains, and you"""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan
LIVE=[];JET=[]
SHORE=lambda x:3.6+900*noise.noise((x/26000,.3,0))*min(1,abs(x)/6000)**2+140*noise.noise((x/3200,4,0))*min(1,abs(x)/2500)**2
def lodhouse(x,y,rot,r,flat=False):
    cs=[(.74,.62,.46),(.80,.76,.66),(.66,.48,.34),(.70,.66,.56),(.78,.60,.46),(.62,.58,.50)];rs=[(.42,.17,.08),(.36,.20,.11),(.50,.28,.16),(.30,.27,.24)]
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
                for k in range(r.choice([1,2,2])):blobtree(x+r.uniform(-9,9),hy-sy*r.uniform(8,12),r.uniform(2.4,4.0),r,r.randrange(3))
            flat(x+6.2,x+9.2,*( (-36,-20) if row==0 else (29,45)),.045,asp)
            if r.random()<.62:car(x+7.7,hy+sy*(9+r.uniform(-1,1)),0 if sy<0 else pi,r.choice([(.45,.03,.03),(.5,.5,.52),(.03,.06,.16),(.02,.02,.025),(.6,.6,.58),(.05,.16,.12)]))
            blobtree(x-4+r.uniform(-1,1),hy+sy*r.uniform(11,14),r.uniform(2.4,3.6),r,r.randrange(3))
    if not skip:
        for i in range(-4,5):flat(i*20-10-.05,i*20-10+.05,-12,21,.9,fenceflat());
        flat(-90,70,4.45,4.55,.9,fenceflat())
def fenceflat():return paint('fence',(.78,.77,.73))
def tower_mat(i,c):
    """concrete frame, glass bands and lit-from-within windows, in the tower's own coordinates"""
    k=f'tw{i}'
    if k in lib._LIB:return lib._LIB[k]
    m=M(k,c,.5);n=N(m);v=n.co();br=n.n('TexBrick');br.offset=0;br.inputs['Scale'].default_value=1;br.inputs['Mortar Size'].default_value=.18;br.inputs['Brick Width'].default_value=1.6;br.inputs['Row Height'].default_value=3.6;br.inputs['Color1'].default_value=(.02,.035,.05,1);br.inputs['Color2'].default_value=(.05,.07,.09,1);br.inputs['Mortar'].default_value=(*c,1);n.l(v,br.inputs['Vector'])
    n.l(br.outputs['Color'],n.b.inputs[0]);rr=n.ramp(br.outputs['Fac'],(.0,(.08,)*3),(.9,(.08,)*3),(1,(.6,)*3));n.l(rr,n.b.inputs['Roughness']);mt=n.ramp(br.outputs['Fac'],(.0,(.0,)*3),(.9,(.0,)*3),(1,(.0,)*3));lib._LIB[k]=m;return m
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
# ---------- the desert: gravel yards, olive trees, the pool's town
W_=lambda x,y,z=0.:(x,y,z)
def desert():
    """gravel yards and olive desert trees: made first, so block() picks them up by name"""
    c=(.36,.30,.22);m=M('lawn',c,.95);n=N(m);v=n.co();a=n.noise(v,.35,7,.7);b=n.noise(v,9,6,.8);x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.6;n.l(n.ramp(a,(.25,(.26,.21,.15)),(.5,c),(.75,(.44,.38,.29))),x.inputs[1]);n.l(n.ramp(b,(.3,(.6,)*3),(.7,(1.3,)*3)),x.inputs[2]);n.l(x.outputs[0],n.b.inputs[0]);n.l(n.bump(b,.05,.8),n.b.inputs['Normal']);lib._LIB['lawn']=m
    for i,c in enumerate(((.075,.090,.035),(.10,.11,.05),(.055,.075,.03))):
        m=M(f'crown{i}',c,.85);n=N(m);q=n.co();a=n.noise(q,2.2,6,.7);n.l(n.ramp(a,(.3,dk(c,.40)),(.52,c),(.75,dk(c,1.6))),n.b.inputs[0]);n.l(n.bump(a,.6,1),n.b.inputs['Normal'])
    M('pool',(.03,.42,.50),.05,Specular_IOR_Level=.6)
def turf():
    if 'turf' in lib._LIB:return lib._LIB['turf']
    c=(.07,.15,.03);m=M('turf',c,.9);n=N(m);v=n.co();a=n.noise(v,.25,7,.7);b=n.noise(v,14,5,.8);x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.7;n.l(n.ramp(a,(.3,(.05,.11,.02)),(.5,c),(.75,(.11,.18,.04))),x.inputs[1]);n.l(n.ramp(b,(.3,(.55,)*3),(.7,(1.3,)*3)),x.inputs[2]);n.l(x.outputs[0],n.b.inputs[0]);n.l(n.bump(b,.03,.8),n.b.inputs['Normal']);return m
def saguaro(x,y,H,r):
    """a saguaro cactus: a ribbed column and one or two arms"""
    m=lib._LIB.get('sag')
    if not m:
        m=M('sag',(.08,.15,.06),.55);n=N(m);v=n.co();a=n.noise(v,6,5,.7);n.l(n.ramp(a,(.3,(.05,.10,.04)),(.7,(.10,.17,.07))),n.b.inputs[0]);n.l(n.bump(n.noise(v,90,3),.002,.5),n.b.inputs['Normal'])
    rib=lambda i,a:.10*abs(math.sin(a*7))-.05
    tube([(x,y,0),(x,y,H*.5),(x,y,H*.97),(x,y,H)],[H*.045,H*.044,H*.040,H*.02],m,28,rib,'sag')
    for k in range(r.choice([1,2,2])):
        sd=(-1)**k;z0=H*r.uniform(.35,.55);L=H*r.uniform(.25,.4);ox=sd*H*.13;tube([(x+sd*H*.03,y,z0),(x+ox,y,z0+H*.03),(x+ox,y,z0+H*.10),(x+ox,y,z0+L),(x+ox,y,z0+L+H*.015)],[H*.03,H*.03,H*.029,H*.027,H*.012],m,22,rib,'sag')
def palms():
    D=[];r=random.Random(2)
    for sd in(1,2,3):
        bk=lib._LIB.get('palmbark')
        if not bk:
            bk=bpy.data.materials.new('palmbark');lib._LIB['palmbark']=bk;bk.use_nodes=True;n=N(bk);n.b.inputs['Roughness'].default_value=.9;v=n.co();wv=n.n('TexWave');wv.bands_direction='Z';wv.inputs['Scale'].default_value=4.5;wv.inputs['Distortion'].default_value=1.5;n.l(v,wv.inputs[0]);n.l(n.ramp(wv.outputs[0],(.2,(.13,.11,.08)),(.8,(.30,.26,.20))),n.b.inputs[0]);n.l(n.bump(wv.outputs[0],.03,.8),n.b.inputs['Normal'])
        H=r.uniform(9,13);lean=r.uniform(.2,.8);P=[(lean*(t*t),0,H*t) for t in [i/10 for i in range(11)]];o_=tube(P,[.26-.10*i/10 for i in range(11)],bk,12,lambda i,a:.03*math.sin(i*9),'palmw');w=o_.data;bpy.data.objects.remove(o_)
        lm=leafm('frond',(.09,.17,.04));v=[];f=[];top=Vector(P[-1])
        for k in range(16):
            az=2*pi*k/16+r.uniform(-.2,.2);el=r.uniform(.1,.7);L=r.uniform(2.4,3.2);d=Vector((math.cos(az),math.sin(az),0));side=d.cross(Vector((0,0,1)))
            for j in range(16):
                t=j/16;t2=t+1/16;q=top+d*L*t*math.cos(el)+Vector((0,0,L*t*math.sin(el)-.84*L*t*t));q2=top+d*L*t2*math.cos(el)+Vector((0,0,L*t2*math.sin(el)-.84*L*t2*t2));ll=.7*math.sin(pi*min(1,t*1.1+.05))
                for sg in(-1,1):b=len(v);v+=[q,q2,q2*.5+q*.5+side*sg*ll+Vector((0,0,-.22*ll))];f.append((b,b+1,b+2))
        # the skirt of dead fronds under the crown
        for k in range(10):
            az=2*pi*k/10;d=Vector((math.cos(az),math.sin(az),0));q=top+Vector((0,0,-.3));b=len(v);v+=[q+d*.15,q+d*.4+Vector((0,0,-1.3)),q+d*.15+d.cross(Vector((0,0,1)))*.25+Vector((0,0,-1.1))];f.append((b,b+1,b+2))
        lf=mesh('palml',v,f,lm,False,True);lf.data.materials.append(leafm('dfrond',(.22,.16,.08)));import numpy as np;mi=np.zeros(len(f),np.int32);mi[-10:]=1;lf.data.polygons.foreach_set('material_index',mi);D.append((w,lf.data))
    return D
def putpalm(D,x,y,r,s=1):
    q=put_tree(r.choice(D),(x,y,0),r.uniform(0,6.28),s*r.uniform(.85,1.1));LIVE.append((q[1],q[1].rotation_euler[2]))
# ---------- the pool: a 25 x 15 m tank, a diving well at the board end, the deck, the fence
PX,PY0,PY1=7.5,-1.8,23.2;WL=-.14
def tile(name,c1,c2,sz=.15):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c1,.12,Specular_IOR_Level=.6);n=N(m);v=n.co('Object');br=n.n('TexBrick');br.offset=0;br.inputs['Scale'].default_value=1/sz;br.inputs['Mortar Size'].default_value=.05;br.inputs['Mortar Smooth'].default_value=.3;br.inputs['Brick Width'].default_value=1;br.inputs['Row Height'].default_value=1;br.inputs['Color1'].default_value=(*c1,1);br.inputs['Color2'].default_value=(*c2,1);br.inputs['Mortar'].default_value=(.62,.66,.64,1)
    mp=n.n('Mapping');n.l(v,mp.inputs[0]);mp.inputs['Rotation'].default_value=(pi/2,0,0);sp=n.n('SeparateXYZ');n.l(v,sp.inputs[0]);cm=n.n('CombineXYZ');n.l(sp.outputs['X'],cm.inputs[0]);ad=n.n('Math');ad.operation='ADD';n.l(sp.outputs['Y'],ad.inputs[0]);n.l(sp.outputs['Z'],ad.inputs[1]);n.l(ad.outputs[0],cm.inputs[1]);n.l(cm.outputs[0],br.inputs['Vector'])
    n.l(br.outputs['Color'],n.b.inputs[0]);n.l(n.ramp(br.outputs['Fac'],(0,(.10,)*3),(1,(.6,)*3)),n.b.inputs['Roughness']);n.l(n.bump(br.outputs['Fac'],.003,.4),n.b.inputs['Normal']);return m
def waterm():
    """clear pool water: refracts and glints, but lets the sun through to the tiles below"""
    m=bpy.data.materials.new('water');m.use_nodes=True;t=m.node_tree;n=N(m);b=n.b;b.inputs['Base Color'].default_value=(.50,.86,.88,1);b.inputs['Roughness'].default_value=.02;b.inputs['IOR'].default_value=1.333;b.inputs['Transmission Weight'].default_value=1
    v=n.co('Object');a=n.noise(v,.7,4,.55);c=n.noise(v,4.5,3,.5);n.l(n.bump(a,.08,.5,n.bump(c,.012,.35)),b.inputs['Normal'])
    lp=n.n('LightPath');tr=n.n('BsdfTransparent');tr.inputs[0].default_value=(.78,.94,.95,1);mx=n.n('MixShader');n.l(lp.outputs['Is Shadow Ray'],mx.inputs[0]);n.l(b.outputs[0],mx.inputs[1]);n.l(tr.outputs[0],mx.inputs[2]);n.l(mx.outputs[0],t.nodes['Material Output'].inputs[0]);return m
def concrete(name,c,joint=2.0):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.85);n=N(m);v=n.co();br=n.n('TexBrick');br.offset=0;br.inputs['Scale'].default_value=1/joint;br.inputs['Mortar Size'].default_value=.006;br.inputs['Brick Width'].default_value=1;br.inputs['Row Height'].default_value=1;n.l(v,br.inputs['Vector']);a=n.noise(v,.8,6,.7);f=n.noise(v,40,4,.7);wv=n.n('TexWave');wv.inputs['Scale'].default_value=6;wv.inputs['Distortion'].default_value=12;wv.inputs['Detail'].default_value=4;n.l(v,wv.inputs[0])
    col=n.ramp(a,(.3,dk(c,.86)),(.6,c),(.85,dk(c,1.06)));mx=n.n('MixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.l(col,mx.inputs[1]);n.l(n.ramp(br.outputs['Fac'],(0,(1,)*3),(1,(.45,)*3)),mx.inputs[2]);n.l(mx.outputs[0],n.b.inputs[0]);n.l(n.bump(br.outputs['Fac'],.004,.5,n.bump(wv.outputs[0],.0008,.4,n.bump(f,.001,.4))),n.b.inputs['Normal']);return m
def text3d(s,loc,size,m,rot=(0,0,0)):
    t=bpy.data.curves.new('t','FONT');t.body=s;t.size=size;t.align_x='CENTER';t.align_y='CENTER';o=link(bpy.data.objects.new('t',t));t.materials.append(m);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o);bpy.data.objects.remove(o);q=link(bpy.data.objects.new('txt',me));q.location=loc;q.rotation_euler=rot;return q
def pool():
    tl=tile('tile',(.42,.68,.74),(.46,.72,.77));tf=tile('tilef',(.36,.63,.71),(.40,.67,.74),.3);dkt=tile('tiled',(.02,.07,.20),(.03,.09,.24),.15);deck=concrete('deck',(.62,.57,.50));cp=concrete('coping',(.80,.79,.75),.6)
    D=lambda y:-3.9 if y<11 else (-3.9+2.7*min(1,(y-11)/6))
    # the floor and walls of the tank, following the slope from the diving well to the shallow end
    ys=[PY0,11,17,PY1];V=[];F=[]
    for y in ys:V+=[(-PX,y,D(y)),(PX,y,D(y))]
    for i in range(len(ys)-1):F.append((2*i,2*i+1,2*i+3,2*i+2))
    mesh('pfloor',V,F,tf)
    for sx in(-1,1):mesh('pwall',[(sx*PX,y,z) for y in ys for z in(D(y),.0)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(ys)-1)],tl)
    for y in(PY0,PY1):mesh('pwall',[(-PX,y,D(y)),(PX,y,D(y)),(PX,y,0),(-PX,y,0)],[(0,1,2,3)],tl)
    # a band of dark tile at the water line, dark lane lines on the floor and targets on the far wall
    for sx in(-1,1):box((.012,PY1-PY0,.15),(sx*(PX-.006),(PY0+PY1)/2,-.08),dkt,bev=0)
    for y in(PY0,PY1):box((2*PX,.012,.15),(0,y+(.006 if y<0 else -.006),-.08),dkt,bev=0)
    for x in(-4.5,-1.5,1.5,4.5):
        for k in range(18):
            y0=PY0+2+k*1.2
            if y0>PY1-2:break
            yy=y0+.6;box((.25,1.2,.006),(x,yy,D(yy)+.004),dkt,(math.atan2(2.7,6) if 11<yy<17 else 0,0,0),bev=0)
        box((1.0,.25,.006),(x,PY1-2,D(PY1-2)+.004),dkt,bev=0)
    for x in(-4.5,-1.5,1.5,4.5):box((.25,.012,1.0),(x,PY1-.008,-1.0),dkt,bev=0)
    mesh('water',[(-PX,PY0,WL),(PX,PY0,WL),(PX,PY1,WL),(-PX,PY1,WL)],[(0,1,2,3)],waterm())
    # coping round the edge, then the deck out to the fence
    for sx in(-1,1):box((.36,PY1-PY0+.72,.08),(sx*(PX+.18),(PY0+PY1)/2,.0),cp,bev=.03)
    for y in(PY0,PY1):box((2*PX,.36,.08),(0,y-.18 if y<0 else y+.18,.0),cp,bev=.03)
    for x0,x1,y0,y1 in((-22,-PX-.36,-16,38),(PX+.36,22,-16,38),(-PX-.36,PX+.36,-16,PY0-.36),(-PX-.36,PX+.36,PY1+.36,38)):flat(x0,x1,y0,y1,-.02,deck,'deck')
    # floats: a rope across the deep end, lane ropes in the shallow end
    fl=[M('flr',(.55,.04,.03),.35,Coat_Weight=.6),M('flw',(.80,.80,.78),.35,Coat_Weight=.6),M('flb',(.03,.12,.45),.35,Coat_Weight=.6)];v,f=ball(1,12,8);Dt=[mesh('fl',[(p[0]*.05,p[1]*.055,p[2]*.05) for p in v],f,m,True,True).data for m in fl]
    k=0
    for x in [-PX+.2+i*.11 for i in range(int((2*PX-.4)/.11))]:inst(Dt[0 if (k//6)%2 else 1],(x,11.4,WL+.01),(0,0,0),1);k+=1
    for xl in(-3,0,3):
        for i,y in enumerate([11.6+j*.11 for j in range(int((PY1-11.8)/.11))]):inst(Dt[2 if (i//5)%2 else (0 if y>PY1-4.6 else 1)],(xl,y,WL+.01),(0,0,pi/2),1)
    tx=M('ink',(.02,.03,.12),.6)
    for x,y,s_,r_ in((-PX-.75,1.0,'12 FT',pi/2),(PX+.75,1.0,'12 FT',-pi/2),(-PX-.75,20,'4 FT',pi/2),(PX+.75,20,'4 FT',-pi/2)):text3d(s_,(x,y,.0),.32,tx,(0,0,r_))
    text3d('NO DIVING',(-PX-.75,16.5,0),.22,M('inkr',(.45,.02,.02),.6),(0,0,pi/2));text3d('NO DIVING',(PX+.75,16.5,0),.22,M('inkr',(.45,.02,.02),.6),(0,0,-pi/2))
    # the drain grate in the deep end, and a little gold leaf floating
    box((.4,.4,.006),(0,6,D(6)+.003),M('grate',(.10,.12,.13),.5,Metallic=.6),bev=.005)
def lowboard():
    """the low board next to ours, the one everybody uses"""
    O=[];gb=concrete('grit',(.30,.42,.48),.05);wh=paint('boardw',(.85,.85,.82));st=paint('stand',(.07,.22,.42))
    O.append(box((.51,4.3,.07),(4.6,-1.95,.95),wh,bev=.02));O.append(box((.47,4.2,.01),(4.6,-1.95,.99),gb,bev=0))
    for y in(-2.6,-3.8):
        for sx in(-1,1):O.append(box((.08,.4,.9),(4.6+sx*.28,y,.45),st,bev=.01))
    join(O,'lowboard')
def ladderrail(x0,y0,y1,z0,z1,m):
    P=[(x0,y0,z0+.95),(x0,y1,z1+.95)];return tube(P,[.025,.025],m,12)
SUBS=[];SFEET=[]
def board():
    """the 10 ft springboard: a fibreglass board with a grit top on a blue steel stand, rails and stairs behind. Built in world metres, front edge at y=0"""
    T=plan.TOPZ;wh=M('boardw2',(.86,.86,.84),.32,Coat_Weight=.5);gr=concrete('grit2',(.16,.24,.30),1e7);n=N(gr);n.b.inputs['Roughness'].default_value=.95
    st=paint('stand2',(.06,.20,.40));al=M('alu',(.62,.63,.64),.3,Metallic=1);con=concrete('pad',(.55,.53,.50),1.0);O=[]
    L=4.88;W=.51
    # the board: thicker over the fulcrum, thin at the tip, a printed band near the end
    sec=[]
    for i in range(25):
        u=i/24;y=-L+L*u;th=mix3(u,[(0,.075),(.5,.085),(.85,.055),(1,.045)]);w2=W/2;sec.append([(-w2,y,T-.012),(w2,y,T-.012),(w2,y,T-.012-th),(-w2,y,T-.012-th)])
    O.append(loft(sec,wh,'brd',True));O[-1].data.shade_flat()
    O.append(box((W-.02,L-.02,.012),(0,-L/2,T-.006),gr,bev=.003,name='grit'))
    O.append(box((W+.004,.16,.03),(0,-.30,T-.03),paint('band',(.02,.10,.32)),bev=.004))
    # fulcrum, hinge and the stand
    O.append(tube([(-.40,-2.7,T-.16),(.40,-2.7,T-.16)],[.08,.08],al,24));O.append(box((.6,.24,.10),(0,-4.7,T-.13),al,bev=.02))
    for sx in(-1,1):
        x=sx*.40
        for a,b in(((x,-1.9,0),(x,-2.75,T-.2)),((x,-5.1,0),(x,-4.75,T-.2)),((x,-2.75,T-.2),(x,-4.75,T-.2)),((x,-1.9,.08),(x,-5.1,.08)),((x,-2.3,1.2),(x,-4.85,1.2))):O.append(bar(a,b,.10,.10,st))
        O.append(bar((x,-2.1,.6),(x,-4.8,T-.6),.06,.06,st))
    for y in(-2.75,-4.75):O.append(bar((-.4,y,T-.2),(.4,y,T-.2),.08,.08,st))
    # the stairs up the back, and the rails you climbed with
    for i in range(14):
        z=T*(i+1)/15;y=-5.3-i*.24;O.append(box((.62,.26,.04),(0,y,z),al,bev=.006,name='tread'))
    for sx in(-1,1):
        O.append(bar((sx*.36,-5.3,0),(sx*.36,-5.3-14*.24,T),.05,.12,st));O.append(bar((sx*.36,-5.2,T*14/15),(sx*.36,-8.6,.1),.05,.08,st))
        O.append(tube([(sx*.45,-8.7,.95),(sx*.45,-5.3,T+.95),(sx*.45,-3.0,T+.95),(sx*.45,-2.85,T+.5)],[.024]*4,al,12))
        for y,z in((-8.6,0),(-5.3,T-.4),(-3.0,T-.4)):O.append(tube([(sx*.45,y,z),(sx*.45,y,z+(1.35 if z==0 else 1.35))],[.024,.024],al,10))
    O.append(box((1.6,8.2,.12),(0,-5.2,.0),con,bev=.02,name='pad'))
    o=join(O,'board');SUBS.append(o)
    for x in(-.4,.4):
        for y in(-1.9,-5.1,-8.6):SFEET.append((x,y))
    return [o]
def bar(a,b,w,d,m,name='bar'):
    A,B=Vector(a),Vector(b);c=(A+B)/2;q=(B-A);o=box((w,d,q.length),c,m,bev=min(w,d)*.18,name=name);o.rotation_euler=q.to_track_quat('Z','Y').to_euler();return o
def kid(loc,rot,hair,top,wave=0,ring=None,noodle=None,seed=0):
    """a friend treading water, the head and shoulders out, seen from above"""
    r=random.Random(seed);e=link(bpy.data.objects.new('kid',None));b=set(S().objects);sk=skin();hr=cloth('hair%d'%seed,hair);v,f=ball(1,28,18)
    mesh('head',[(p[0]*.075,p[1]*.088,p[2]*.098) for p in v],f,sk,True,loc=(0,0,.10))
    mesh('wet',[(p[0]*.080,p[1]*.092+.004,p[2]*.100) for p in v],[q for q in f if all(v[i][1]>-.25 or v[i][2]>.35 for i in q) and all(v[i][2]>-.15 for i in q)],hr,True,loc=(0,0,.11))
    for sd in(-1,1):mesh('ear',[(p[0]*.010+sd*.074,p[1]*.02,p[2]*.03) for p in v],f,sk,True,loc=(0,0,.10))
    tube([(0,.01,-.02),(0,.0,.04)],[.045,.044],sk,18)
    def ring_(z,w,d,k=32):return [(w*math.cos(a),d*math.sin(a),z) for a in[2*pi*j/k for j in range(k)]]
    loft([ring_(z,w,d) for z,w,d in((-.75,.12,.08),(-.45,.15,.09),(-.20,.16,.095),(-.08,.15,.09),(-.03,.10,.07),(.0,.05,.045))],cloth('top%d'%seed,top) if top else sk,'torso',True,1)
    for sd in(-1,1):
        if sd==1 and wave:A_,B_,C_=Vector((.15,0,-.08)),Vector((.27,-.05,.18)),Vector((.25,-.08,.46))
        else:A_,B_,C_=Vector((sd*.15,0,-.08)),Vector((sd*.30,.10,-.18)),Vector((sd*.24,.30,-.10))
        Q=spline([A_,A_.lerp(B_,.5),B_,B_.lerp(C_,.5),C_],8);tube(Q,[mix3(i/(len(Q)-1),[(0,.045),(1,.03)]) for i in range(len(Q))],sk,18);d=(C_-B_).normalized();lib.UP[0]=Vector((0,1,.3));h=hand(C_+d*.07,(math.asin(d.z),0,math.atan2(-d.x,d.y)),sd,.35);h.scale=(.8,)*3;lib.UP[0]=Vector((0,0,1))
    if ring:
        k=40;V=[];F=[]
        for i in range(k):
            for j in range(16):a=2*pi*i/k;q=2*pi*j/16;R_=.30+.09*math.cos(q);V.append((R_*math.cos(a),R_*math.sin(a),-.02+.09*math.sin(q)))
        for i in range(k):
            for j in range(16):F.append((i*16+j,i*16+(j+1)%16,((i+1)%k)*16+(j+1)%16,((i+1)%k)*16+j))
        mesh('ring',V,F,M('ringm%d'%seed,ring,.18,Coat_Weight=1),True)
    if noodle:P=[(-.7,.25,.0),(0,.32,.02),(.7,.25,.0)];tube(spline(P,6),[.045]*13,M('nood',noodle,.5),16)
    for o in set(S().objects)-b:
        if not o.parent and o is not e:o.parent=e
    e.location=loc;e.rotation_euler[2]=rot;return e
def lounger(x,y,rot,c):
    e=link(bpy.data.objects.new('lng',None));fr=paint('lngf',(.80,.80,.78));st=cloth('lngs%d'%int(c[0]*100),c);O=[]
    for sx in(-1,1):O.append(box((.04,1.9,.04),(sx*.32,0,.32),fr,bev=.01))
    for sx in(-1,1):
        for yy in(-.85,.85):O.append(box((.04,.04,.32),(sx*.32,yy,.16),fr,bev=.01))
    for k in range(14):O.append(box((.62,.06,.012),(0,-.85+k*.085,.34),st,bev=.003))
    for k in range(7):O.append(box((.62,.06,.012),(0,.40+k*.075*math.cos(.9),.34+k*.075*math.sin(.9)+.0),st,(.9,0,0),bev=.003))
    for o in O:o.parent=e
    e.location=(x,y,0);e.rotation_euler[2]=rot;return e
def umbrella(loc,c1,c2,seed=0):
    e=link(bpy.data.objects.new('um',None));O=[];pole=M('pole',(.75,.74,.70),.3,Metallic=.5);a=cloth('can%d'%seed,c1);b=cloth('canb%d'%seed,c2)
    O.append(tube([(0,0,0),(0,0,2.45)],[.025,.02],pole,10));k=8;R_=1.25
    for i in range(k):
        a0,a1=2*pi*i/k,2*pi*(i+1)/k;P=[(0,0,2.50)]
        for j in range(7):q=a0+(a1-a0)*j/6;P.append((R_*math.cos(q),R_*math.sin(q),2.08+.04*math.sin(pi*j/6)))
        O.append(mesh('pan',P,[(0,j,j+1) for j in range(1,7)],a if i%2 else b,True))
    O.append(box((.5,.5,.12),(0,0,.06),concrete('ubase',(.45,.44,.42),1),bev=.02))
    for o in O:o.parent=e
    e.location=loc;e.rotation_euler[2]=seed;return e
def shadesail(p,c,poles=True):
    """a sun sail stretched between three poles, sagging in the middle"""
    m=cloth('sail%d'%int(c[1]*100),c);a,b,q=[Vector(x) for x in p];V=[];F=[];n=12
    for i in range(n+1):
        for j in range(n+1-i):u,v=i/n,j/n;w=1-u-v;P=a*w+b*u+q*v;P.z-=.6*27*u*v*w;V.append(P)
    idx={};k=0
    for i in range(n+1):
        for j in range(n+1-i):idx[i,j]=k;k+=1
    for i in range(n):
        for j in range(n-i):
            F.append((idx[i,j],idx[i+1,j],idx[i,j+1]))
            if j<n-i-1:F.append((idx[i+1,j],idx[i+1,j+1],idx[i,j+1]))
    mesh('sail',V,F,m,True)
    if poles:
        for P in(a,b,q):tube([(P.x,P.y,0),(P.x,P.y,P.z+.1)],[.07,.06],paint('spole',(.30,.30,.30)),12)
def shack(x,y):
    """the snack bar: block walls, a roll-up window, a striped awning, a menu board"""
    O=[];wl=concrete('block',(.70,.62,.50),.4);O.append(box((8,5,3.2),(x,y,1.6),wl,bev=.02));O.append(box((8.6,5.6,.2),(x,y,3.3),paint('shroof',(.45,.20,.10)),bev=.02))
    O.append(box((3.6,.05,1.1),(x,y-2.52,1.6),M('glass',(.02,.03,.04),.04),bev=0));aw=bpy.data.materials.new('awn');aw.use_nodes=True;n=N(aw);n.b.inputs['Roughness'].default_value=.9;v=n.co();wv=n.n('TexWave');wv.bands_direction='X';wv.inputs['Scale'].default_value=2.2;n.l(v,wv.inputs[0]);n.l(n.ramp(wv.outputs[0],(.5,(.60,.05,.03)),(.52,(.85,.83,.78))),n.b.inputs[0]);n.t.nodes[-1].color_ramp.interpolation='CONSTANT'
    O.append(box((4.4,1.2,.03),(x,y-3.0,2.6),aw,(-.35,0,0),bev=0));O.append(box((1.6,.05,.9),(x+2.8,y-2.53,1.9),paint('menu',(.05,.18,.10)),bev=.01))
    for o in O:pass
def fence2(x0,y0,x1,y1):
    """a black steel picket fence, 1.5 m"""
    m=paint('ironf',(.03,.03,.03));A,B=Vector((x0,y0,0)),Vector((x1,y1,0));L=(B-A).length;d=(B-A).normalized();an=math.atan2(d.y,d.x);pk=box((.02,.02,1.5),(0,0,0),m,bev=0,hide=True).data
    for i in range(int(L/.12)):p=A+d*(i*.12);inst(pk,(p.x,p.y,.75))
    for z in(.12,1.42):box((L,.04,.04),((A+B)/2+Vector((0,0,z))),m,(0,0,an),bev=0)
    for i in range(int(L/2.4)+1):p=A+d*min(L,i*2.4);box((.07,.07,1.6),(p.x,p.y,.8),m,bev=0)
def complexx():
    """everything round the pool inside the park block"""
    r=random.Random(4);P=palms()
    for x,y,rt,c in((-11,4,0,(.85,.40,.05)),(-11,6.5,0,(.05,.35,.55)),(-11,9,0,(.85,.82,.75)),(-11,11.5,0,(.10,.45,.30)),(11,14,0,(.85,.82,.75)),(11,16.5,0,(.65,.08,.05)),(11,19,0,(.05,.35,.55)),(-11,17,0,(.85,.40,.05)),(-11,19.5,0,(.85,.82,.75)),(11,24,0,(.10,.45,.30))):lounger(x,y,rt+r.gauss(0,.05),c)
    for i,(x,y,c1,c2) in enumerate(((-13,5.2,(.70,.08,.05),(.85,.82,.75)),(-13,10.3,(.05,.30,.55),(.85,.82,.75)),(13,15.2,(.85,.55,.05),(.85,.82,.75)),(-13,18.2,(.10,.45,.30),(.85,.82,.75)),(13,20.5,(.70,.08,.05),(.85,.82,.75)))):umbrella((x,y,0),c1,c2,i)
    shadesail([(-20,24,4.2),(-8.5,31,3.6),(-20,36,3.4)],(.80,.45,.10));shadesail([(8.5,30,3.6),(20,24,4.2),(20,36,3.6)],(.08,.35,.50));shadesail([(-6,31,4.0),(6,31,4.0),(0,37,3.2)],(.82,.80,.74))
    for k in range(6):box((3.4,.4,.45),(-4+k*1.6-4,33.5,.22),wood('bench',(.38,.28,.18),0),(0,0,0),.02)
    shack(-16,-10);fence2(-22,-16,22,-16);fence2(-22,38,22,38);fence2(-22,-16,-22,38);fence2(22,-16,22,38)
    for x,y in((-19,-1),(-19,15),(-19,30),(19,-2),(19,9),(19,29),(-8,40),(10,41),(30,10),(30,25),(-30,0),(-31,22),(26,-22),(-26,-24)):putpalm(P,x,y,r)
    turf_=turf();flat(-60,-22,-30,42,-.03,turf_);flat(22,60,-30,42,-.03,turf_);flat(-22,22,38,42,-.03,turf_)
    asp=wood('asphalt2',(.085,.085,.088),0,.9);flat(-22,22,-34,-16,-.025,asp)
    for i in range(-8,9):flat(i*2.6-.05,i*2.6+.05,-33,-28,-.02,paint('mark',(.80,.78,.70)))
    for i in range(-7,8):
        if r.random()<.65:car(i*2.6+1.3,-30.5,pi/2 if r.random()<.5 else -pi/2,r.choice([(.45,.03,.03),(.5,.5,.52),(.03,.06,.16),(.02,.02,.025),(.6,.6,.58),(.05,.16,.12),(.70,.68,.62)]))
    for x,y,h in((-40,-10,8),(-45,30,10),(40,-12,9),(48,28,7),(-36,12,6),(38,8,8)):saguaro(x,y,h,r)
    # the lifeguard, on the deck by the deep end, looking up at you
    dad(W_(8.8,5.2),0,0,shirt=(.55,.03,.02),shorts=(.55,.03,.02),cap=(.85,.83,.78));DADROT[0]=math.radians(122)
    box((.12,.75,.12),(8.4,5.05,1.0),plastic('tube',(.85,.15,.03)),(0,.3,.2),.04)
    # the lifeguard chair, empty, by the shallow end
    st=paint('lgc',(.86,.86,.84))
    for sx in(-1,1):
        for sy in(-1,1):bar((8.9+sx*.35,26+sy*.3,0),(8.9+sx*.25,26+sy*.2,1.9),.06,.06,st)
    box((.7,.6,.06),(8.9,26,1.95),st,bev=.02);box((.7,.06,.6),(8.9,26.28,2.25),st,bev=.02);umbrella((8.9,26.1,.6),(.85,.82,.75),(.70,.08,.05),9)
    # your friends in the water below the board
    for a,k_ in((((-.6,3.2,WL),2.6,(.03,.02,.015),(.70,.08,.20)),dict(wave=1,seed=1)),(((.9,4.1,WL),3.6,(.20,.12,.05),None),dict(ring=(.85,.20,.45),seed=2)),(((-1.6,5.2,WL),3.0,(.05,.03,.02),(.05,.30,.55)),dict(noodle=(.95,.75,.05),seed=3)),(((3.5,15.5,WL),1.2,(.04,.03,.02),(.80,.55,.05)),dict(seed=4)),(((-4,19,WL),.5,(.20,.10,.04),None),dict(seed=5))):
        e=kid(*a,**k_);e['rz']=a[1];KIDS.append(e)
DADROT=[0.]
def town():
    B=[]
    for s in range(4):o=join(new_objects(block,60+s),f'blk{s}',True);B.append(o.data)
    r=random.Random(31);asp=wood('asphalt2',(.085,.085,.088),0,.9)
    x0,x1,y0,y1=-11,11,-12,12
    X0,X1,Y0,Y1=x0*176-98,x1*176+78,y0*87-39,y1*87+48
    for q in((X0,X1,Y0,-36),(X0,X1,45,Y1),(X0,-92,-36,45),(72,X1,-36,45)):flat(*q,-.04,asp)
    P=palms()
    for i in range(x0,x1+1):
        for j in range(y0,y1+1):
            if (i,j)==(0,0):
                for q in((-92,-60,-36,45),(60,72,-36,45),(-60,60,-36,-34),(-60,60,42,45)):flat(*q,-.035,M('lawn'))
                continue
            if (i,j) in((-1,1),(2,-3),(3,4),(-5,2)):
                flat(i*176-92,i*176+72,j*87-36,j*87+45,.03,turf());[blobtree(i*176-10+r.uniform(-76,76),j*87+4+r.choice([-1,1])*r.uniform(20,34),r.uniform(2.6,4.4),r,k%3) for k in range(16)];continue
            if -4<=i<=-2 and -6<=j<=-3:centre(i*176-10,j*87+4.5,r);continue
            fl=r.random()<.5;inst(r.choice(B),(i*176-(20 if fl else 0),j*87+(9 if fl else 0),0),(0,0,pi if fl else 0))
    for k in range(260):
        i=r.randint(-6,6);x=i*176-10+r.choice([-1,1])*r.uniform(84,90);y=r.uniform(-700,700)
        if abs(x)<100 and abs(y)<60:continue
        putpalm(P,x,y,r,.95)
def centre(x,y,r):
    con=wood('walk',(.46,.44,.41),0,.9);flat(x-82,x+82,y-40,y+40,.04,con);gl=M('glassb',(.05,.08,.10),.08)
    for i in range(4):
        for j in range(2):
            c=r.choice([(.42,.24,.17),(.55,.50,.43),(.40,.38,.36),(.60,.52,.40)]);w,d,h=r.uniform(24,34),r.uniform(24,32),r.choice([10,14,18,26,34]);X,Y=x-60+i*40,y-20+j*40;box((w,d,h),(X,Y,h/2),paint('bl%d'%int(c[0]*100),c),bev=0);box((w-2,d-2,.3),(X,Y,h+.02),M('rooft',(.28,.27,.26),.95),bev=0);box((3,4,2),(X+4,Y+3,h+1),M('hv',(.5,.5,.5),.5),bev=0)
            for z in range(int(h/3.6)):box((w+.12,d*.86,1.7),(X,Y,2.4+z*3.6),gl,bev=0);box((w*.86,d+.12,1.7),(X,Y,2.4+z*3.6),gl,bev=0)
MTNTOP=2100.
def landscape():
    """desert floor, a few green fields, dry washes, a highway and the mountains all round"""
    m=M('land',(.3,.25,.18),.95);n=N(m);v=n.co();vo=n.n('TexVoronoi');vo.distance='CHEBYCHEV';vo.inputs['Scale'].default_value=1/420;w=n.n('Mapping');w.inputs['Rotation'].default_value[2]=.0;n.l(v,w.inputs[0]);n.l(w.outputs[0],vo.inputs['Vector']);sp=n.n('SeparateColor');n.l(vo.outputs['Color'],sp.inputs[0])
    fc=n.ramp(sp.outputs[0],(.0,(.30,.24,.16)),(.18,(.06,.12,.03)),(.30,(.34,.27,.18)),(.5,(.27,.22,.15)),(.62,(.09,.14,.04)),(.75,(.32,.25,.17)),(.9,(.24,.19,.13)));n.t.nodes[-1].color_ramp.interpolation='CONSTANT'
    fine=n.noise(v,.02,8,.75);x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.6;n.l(fc,x.inputs[1]);n.l(n.ramp(fine,(.3,(.6,)*3),(.7,(1.3,)*3)),x.inputs[2])
    # the open desert: farther out the fields stop and it is all sand, rock and scrub
    ds=n.noise(v,.00035,6,.6);dc=n.ramp(n.noise(v,.05,6,.7),(.3,(.26,.20,.13)),(.6,(.38,.30,.20)),(.85,(.30,.23,.15)));y=n.n('MixRGB');n.l(n.ramp(ds,(.44,(0,)*3),(.50,(1,)*3)),y.inputs[0]);n.l(x.outputs[0],y.inputs[1]);n.l(dc,y.inputs[2])
    sc=n.ramp(n.noise(v,.6,4,.8),(.55,(1,)*3),(.70,(.55,)*3));z=n.n('MixRGB');z.blend_type='MULTIPLY';z.inputs[0].default_value=1;n.l(y.outputs[0],z.inputs[1]);n.l(sc,z.inputs[2]);n.l(z.outputs[0],n.b.inputs[0]);n.l(n.bump(n.noise(v,.09,5,.8),4,.8),n.b.inputs['Normal'])
    E_=6e5;h_=60;mesh('land',[(-E_,-E_,-.35),(E_,-E_,-.35),(E_,E_,-.35),(-E_,E_,-.35),(-h_,-h_,-.35),(h_,-h_,-.35),(h_,h_,-.35),(-h_,h_,-.35)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
    P=spline([(-9000,-2600,0),(-4000,-2300,0),(-1500,-2250,0),(1200,-2300,0),(4000,-2000,0),(9000,-1700,0)],24);vv=[];ff=[]
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(0,i-1)]).normalized();wd_=16;vv+=[(p.x-d.y*wd_,p.y+d.x*wd_,.4),(p.x+d.y*wd_,p.y-d.x*wd_,.4)]
        if i:k=2*i;ff.append((k-2,k-1,k+1,k))
    mesh('hwy',vv,ff,wood('asphalt3',(.13,.13,.135),0,.9))
    r=random.Random(23);wd=[]
    for k in range(3):
        b=set(S().objects)
        for i in range(60):a=r.uniform(0,6.28);d=60*math.sqrt(r.random());blobtree(d*math.cos(a)*1.3,d*math.sin(a)*.8,r.uniform(3,5),r,r.randrange(3))
        wd.append(join([o for o in S().objects if o not in b],f'wd{k}',True).data)
    for i in range(260):
        x=r.uniform(-12000,12000);y=r.uniform(-12000,12000)
        if abs(x)<2100 and abs(y)<1200:continue
        inst(r.choice(wd),(x,y,0),(0,0,r.uniform(0,6)),r.uniform(1,1.8))
    mountains()
def mountains():
    """bare rock ranges all round, the tallest ahead and to the right of the board"""
    m=M('rock',(.30,.20,.13),.9);n=N(m);v=n.co();gp=n.n('NewGeometry');sp=n.n('SeparateXYZ');n.l(gp.outputs['Position'],sp.inputs[0]);a=n.noise(v,.004,9,.62);b=n.noise(v,.06,6,.7)
    col=n.ramp(a,(.3,(.20,.13,.09)),(.5,(.33,.22,.14)),(.7,(.40,.30,.20)),(.85,(.26,.18,.12)));sl=n.n('MapRange');n.l(gp.outputs['Normal'],sl.inputs[0]);nz=n.n('SeparateXYZ');n.l(gp.outputs['Normal'],nz.inputs[0]);sl2=n.ramp(nz.outputs['Z'],(.75,(0,)*3),(.92,(1,)*3))
    veg=n.ramp(b,(.3,(.10,.10,.05)),(.7,(.16,.14,.08)));x=n.n('MixRGB');x.inputs[0].default_value=0;f=n.n('Math');f.operation='MULTIPLY';n.l(sl2,f.inputs[0]);f.inputs[1].default_value=.55;n.l(f.outputs[0],x.inputs[0]);n.l(col,x.inputs[1]);n.l(veg,x.inputs[2]);hz=n.n('MapRange');n.l(sp.outputs['Z'],hz.inputs[0]);hz.inputs[1].default_value=60;hz.inputs[2].default_value=520;y2=n.n('MixRGB');n.l(hz.outputs[0],y2.inputs[0]);y2.inputs[1].default_value=(.31,.25,.17,1);n.l(x.outputs[0],y2.inputs[2]);n.l(y2.outputs[0],n.b.inputs[0]);n.l(n.bump(n.noise(v,.02,8,.65),30,1,n.bump(b,3,.6)),n.b.inputs['Normal'])
    na,nr=420,90;V=[];F=[];R0,R1=11000,70000
    def H(a,r_):
        d=Vector((math.cos(a),math.sin(a),0));big=max(0,math.cos(a-math.atan2(.87,.5)))**3;env=math.sin(pi*min(1,(r_-R0)/(R1-R0)))**.7
        q=Vector((math.cos(a)*r_/9000,math.sin(a)*r_/9000,7));rg=1-abs(noise.noise(q*1.0));rg=rg**2.2;rg2=1-abs(noise.noise(q*3.1+Vector((3,1,0))));lo=.5+.5*noise.noise(q*.25)
        return env*(250+(900+1000*big)*lo*rg+260*rg2**2)
    for i in range(nr):
        r_=R0*(R1/R0)**(i/(nr-1))
        for j in range(na):a=2*pi*j/na;V.append((r_*math.cos(a),r_*math.sin(a),H(a,r_)-30))
    for i in range(nr-1):
        for j in range(na):F.append((i*na+j,i*na+(j+1)%na,(i+1)*na+(j+1)%na,(i+1)*na+j))
    o=mesh('mtn',V,F,m,True);import numpy as np;z=np.array([p[2] for p in V]);print('MOUNTAIN TOP',round(float(z.max())),flush=True);return o
# ---------- you: an orange rash guard, navy trunks, bare legs, black water shoes
def you():
    sk=skin();bs=cloth('trunks',(.03,.06,.16));n=N(bs);v=n.co();n.l(n.ramp(n.noise(v,9,4),(.3,(.02,.04,.12)),(.7,(.04,.07,.19))),n.b.inputs[0]);rg=cloth('rash',(.62,.20,.04));cf=cloth('rashcuff',(.80,.78,.72))
    P={'stand':[((.09,0,-.63),(.105,.085,-.985),(.115,.03,-1.300),0)]*2,'tip':[((.09,-.01,-.65),(.105,.15,-.975),(.115,.035,-1.300),0)]*2}
    G=[];lib.UP[0]=Vector((0,1,.45))
    for nm,ps in P.items():
        b=set(S().objects)
        for s,(a,k,c,pt) in zip((-1,1),ps):
            f=lambda p:(s*p[0],p[1],p[2]);bleg(f(a),f(k),f(c),s,bs,.50);d=(Vector(f(c))-Vector(f(k))).normalized();hl=Vector(f(c))+d*.045;sockfoot(hl+Vector((0,-.012,0)),(math.radians(pt),0,-s*.10),s,cloth('aqua',(.015,.015,.02)),M('aquasole',(.10,.10,.11),.7));tube([Vector(f(c))-d*.03,Vector(f(c))+d*.02,hl+d*.0,hl+d*.02],[.036,.034,.033,.031],sk,20)
        G.append(join([o for o in S().objects if o not in b and not o.parent],nm))
    L=G[0];L.shape_key_add(name='stand')
    import numpy as np
    for o in G[1:]:
        assert len(o.data.vertices)==len(L.data.vertices),(len(o.data.vertices),len(L.data.vertices));c=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',c);k=L.shape_key_add(name=o.name);k.data.foreach_set('co',c);bpy.data.objects.remove(o)
    lib.UP[0]=Vector((0,0,1));A=[]
    for s in(-1,1):
        b=set(S().objects);W=Vector((s*.25,.08,-.74));E=Vector((s*.28,-.02,-.47));Sh=Vector((s*.20,-.06,-.22));Q=spline([Sh,Sh.lerp(E,.5),E,E.lerp(W,.5),W],10);tube(Q,[mix3(i/(len(Q)-1),[(0,.062),(.5,.050),(1,.036)]) for i in range(len(Q))],rg,44,lambda i,a:.10*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*5,math.sin(a)*1.3,i*.22)))*3))**2+.03*noise.noise((math.cos(a),math.sin(a),i*.12)),'sl',1);d=(W-E).normalized();tube([W-d*.004,W+d*.004,W+d*.03,W+d*.038],[.033,.0345,.033,.030],cf,32,lambda i,a:.02*math.sin(a*26));tube([W+d*.03,W+d*.075],[.028,.026],sk,20);h_=hand(W+d*.150,(math.asin(d.z)+.06,s*.45,math.atan2(-d.x,d.y)),s,.55);h_.scale=(.86,.90,.86);o=join([o for o in S().objects if o not in b and not o.parent],f'arm{s}');A.append(o)
    v,f=ball(1,24,16);sh=mesh('bodyshadow',[(p[0]*.085,p[1]*.10-.10,p[2]*.12+.05) for p in v],f,rg,True);sh.visible_camera=False
    wv=lambda x,y,z:.006*noise.noise((x*16,y*16,z*11))+.004*noise.noise((x*40,y*40,z*30))
    def ring(z,wd,dp,y,k=48):return [((wd+wv(math.cos(q),math.sin(q),z))*math.cos(q),y+(dp+wv(math.cos(q)+3,math.sin(q),z))*math.sin(q),z) for q in[2*pi*j/k for j in range(k)]]
    BD=[loft([ring(*q) for q in((-.30,.118,.062,-.120),(-.36,.124,.066,-.112),(-.44,.126,.068,-.104),(-.52,.127,.069,-.098),(-.58,.131,.072,-.090),(-.625,.136,.076,-.082),(-.655,.138,.078,-.078))],rg,'belly',True,2),loft([ring(*q,96) for q in((-.640,.140,.080,-.078),(-.655,.143,.083,-.077),(-.672,.143,.083,-.076),(-.680,.138,.078,-.075))],cf,'hem',False,1),loft([ring(-.67,.142,.082,-.07),ring(-.73,.148,.088,-.04),ring(-.79,.12,.08,.0)],bs,'seat',True,1)]
    root=link(bpy.data.objects.new('YOU',None));BODY.extend(BD)
    for o in[L,sh]+A+BD:o.parent=root
    return root,L,A
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.04;c.clip_end=3e6;return C
BODY=[]
def pose(t,root,L,A,C,swallow=None):
    """put everything where it is at time t, world metres"""
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw))
    tp=plan.tip(t);kb=L.data.shape_keys.key_blocks;kb['tip'].value=tp
    root.location=(0,plan.FOOT,plan.h(t)+plan.EYE);bd=.45*yw
    root.rotation_euler=(.02*math.sin(t*1.3)+.10*tp,.015*math.sin(t*1.7),math.radians(bd))
    for s_,o in zip((-1,1),A):o.rotation_euler=(-.05+.02*math.sin(t*1.9+s_)+.12*tp,(.10+.25*tp)*s_*-1*0+.03*math.sin(t*1.4+s_*2),.12*tp*s_);o.location=(0,0,0)
    sc=plan.s(t)
    for o in SUBS:o.scale=(sc,sc,sc)
    for i,(o,a) in enumerate(LIVE):o.rotation_euler=(.004*math.sin(t*1.5+i),.004*math.sin(t*1.1+2*i),a+.004*math.sin(t*2.1+i))
    D=bpy.data.objects.get('Dad')
    if D:D.rotation_euler=(.006*math.sin(t*1.6),.008*math.sin(t*1.3),DADROT[0]+.05*math.sin(t*.9)+.02*math.sin(t*3.3))
    for k,o in enumerate(KIDS):o.location.z=WL+.02*math.sin(t*2.2+k*1.7);o.rotation_euler=(.04*math.sin(t*1.8+k),.04*math.sin(t*2.3+k*2),o['rz']+.05*math.sin(t*.8+k))
    if swallow is not None:
        r=.10*sc+.8 if sc>3 else 0;F=[(fx*sc,fy*sc) for fx,fy in SFEET]
        # the stand's frame and stairs cover a strip of ground behind the pool: anything whose middle is under it goes
        for o,(ox,oy) in swallow:o.hide_render=(any(math.hypot(ox-a,oy-b)<r for a,b in F) or (sc>3 and abs(ox)<.55*sc and -8.8*sc<oy<-1.7*sc))
KIDS=[]
