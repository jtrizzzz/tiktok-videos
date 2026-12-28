"""our house in winter, the stepladder, the neighbourhood, the town and the land, and you"""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan
LIVE=[];JET=[]
SHORE=lambda x:3.6+900*noise.noise((x/26000,.3,0))*min(1,abs(x)/6000)**2+140*noise.noise((x/3200,4,0))*min(1,abs(x)/2500)**2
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
def dad(loc,rot,look=0):
    """a grown man in a plaid shirt and cap, busy, seen from behind"""
    e=link(bpy.data.objects.new('dad',None));bf=set(S().objects);lib.UP[0]=Vector((0,1,.3));k=1.32
    pl=cloth('coat',(.16,.20,.12))
    L=link(bpy.data.objects.new('dl',None));L.scale=(k,)*3;L.parent=e
    for s in(-1,1):
        b=set(S().objects);leg((s*.075,0,.66),(s*.095,.035+.03*s,.37),(s*.10,-.01+.05*s,.075),s);shoe((s*.10,-.02+.05*s,0),(0,0,-s*.12),s,(.16,.085,.04),(.05,.03,.02))
        for o in set(S().objects)-b:
            if not o.parent:o.parent=L
    def ring(z,w,d,y,kk=36):return [(w*math.cos(a),y+d*math.sin(a)*(1+.10*max(0,-math.sin(a))),z+.012*noise.noise((math.cos(a)*2,math.sin(a)*2,z*7))) for a in[2*pi*j/kk for j in range(kk)]]
    loft([ring(*q) for q in((.80,.185,.135,0),(.86,.190,.14,0),(.96,.178,.13,.01),(1.08,.185,.13,.025),(1.22,.205,.135,.045),(1.34,.215,.125,.06),(1.41,.185,.10,.07),(1.455,.10,.075,.08),(1.47,.06,.06,.085))],pl,'torso',True,2)
    tube([(0,.085,1.44),(0,.115,1.56)],[.058,.056],skin(),20);v_,f_=ball(1,32,20);hc=Vector((0,.135,1.655));mesh('head',[(p[0]*.079*(1+.05*(p[2]<0)*-1),p[1]*.098+(.012 if p[2]<-.3 and p[1]>0 else 0),p[2]*.118) for p in v_],f_,skin(),True,loc=hc)
    hr=cloth('hair',(.045,.028,.018));mesh('hr',[(p[0]*.083,p[1]*.101-.004,p[2]*.112) for p in v_],[q for q in f_ if all(v_[i][1]<.12 and v_[i][2]>-.62 for i in q)],hr,True,loc=hc)
    for s in(-1,1):mesh('ear',[(p[0]*.012+s*.083,p[1]*.022,p[2]*.034-.005) for p in v_],f_,skin(),True,loc=hc)
    cp=cloth('cap',(.05,.05,.06));mesh('cap',[(p[0]*.090,p[1]*.108,p[2]*.100+.020) for p in v_],[q for q in f_ if all(v_[i][2]>.12 for i in q)],cp,True,loc=hc);br=[]
    for r0,y in((.085,.02),(.088,.07)):pass
    m=mesh('brim',[(math.cos(a)*r_*.088,.045+math.sin(a)*q_,.036-.02*(q_>.12)-.012*abs(math.cos(a))) for r_,q_ in((1,.06),(.95,.15)) for a in[pi*j/14 for j in range(15)]],[(j,j+1,16+j,15+j) for j in range(14)],cp,True,loc=hc);q=m.modifiers.new('s','SOLIDIFY');q.thickness=.005
    for s in(-1,1):
        A,B,C_=Vector((s*.20,.055,1.36)),Vector((s*.285,.09,1.09)),Vector((s*.17,.34,1.02 if s>0 else 1.05));Q=spline([A,A.lerp(B,.5),B,B.lerp(C_,.55),C_],9);tube(Q,[mix3(i/(len(Q)-1),[(0,.068),(.5,.050),(1,.038)]) for i in range(len(Q))],pl,28,lambda i,a:.10*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*4,math.sin(a)*1.3,i*.3)))*3))**2,'arm',1);d=(C_-B).normalized();lib.UP[0]=Vector((0,1,.3));h=hand(C_+d*.10,(math.asin(d.z),0,math.atan2(-d.x,d.y)),s,.9);h.scale=(1.18,)*3
    for o in set(S().objects)-bf:
        if not o.parent and o is not e:o.parent=e
    e.location=loc;e.rotation_euler=(0,0,rot);lib.UP[0]=Vector((0,0,1));bpy.context.view_layer.update();j=join([e],'Dad');import numpy as np;c=np.empty(len(j.data.vertices)*3,np.float32);j.data.vertices.foreach_get('co',c);j.data.vertices.foreach_set('co',(c.reshape(-1,3)-np.array(loc,np.float32)).ravel());j.location=loc;return j
# ---------- where the ladder stands: the ladder frame (plan.py) turned into the town's frame
OX,OY=5.1,-17.0                      # the middle of the ladder's back feet, in town metres; the house's side wall is 0.30 m to the -x side
ORG=[OX,OY]
def W_(x,y,z=0.):return (ORG[0]-y,ORG[1]+x,z)
def winter():
    """dormant grass, bare and evergreen crowns, tarps over the pools: made first, so block() and grass() pick them up by name"""
    c=(.17,.15,.075);m=M('lawn',c,.95);n=N(m);v=n.co();a=n.noise(v,.35,7,.7);b=n.noise(v,9,6,.8);x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.75;n.l(n.ramp(a,(.25,(.085,.085,.035)),(.5,c),(.75,(.23,.19,.10))),x.inputs[1]);n.l(n.ramp(b,(.3,(.5,)*3),(.7,(1.35,)*3)),x.inputs[2]);n.l(x.outputs[0],n.b.inputs[0]);n.l(n.bump(b,.05,.8),n.b.inputs['Normal']);lib._LIB['lawn']=m
    for i,c in enumerate(((.085,.072,.060),(.11,.090,.072),(.030,.060,.030))):
        m=M(f'crown{i}',c,.9);n=N(m);q=n.co();a=n.noise(q,2.2,6,.7);n.l(n.ramp(a,(.3,dk(c,.45)),(.52,c),(.75,dk(c,1.5))),n.b.inputs[0]);n.l(n.bump(a,.6,1),n.b.inputs['Normal'])
    M('pool',(.035,.075,.05),.7)
    for k,c in(('blade1',(.20,.18,.085)),('blade2',(.27,.23,.12)),('blade3',(.12,.15,.05))):leafm(k,c)
def cardboard(loc,rot,sz,label=None,open_=True,ts=.17):
    c=(.40,.26,.14);m=wood('card',c,0,.9);e=link(bpy.data.objects.new('bx',None));x,y,z=sz;O=[box((x,.008,z),(0,s*y/2,z/2),m,bev=0) for s in(-1,1)]+[box((.008,y,z),(s*x/2,0,z/2),m,bev=0) for s in(-1,1)]+[box((x,y,.008),(0,0,.004),m,bev=0)]
    if open_:O+=[box((x,y*.5,.006),(0,s*(y/2+y*.21),z-.06),m,(-s*.55,0,0),bev=0) for s in(-1,1)]
    if label:
        for tp in((0,-y/2-.006,z*.5,pi/2),):
            t=bpy.data.curves.new('t','FONT');t.body=label;t.size=min(z*.62,ts);t.align_x='CENTER';t.align_y='CENTER';o=link(bpy.data.objects.new('t',t));o.location=tp[:3];o.rotation_euler=(tp[3],0,0);t.materials.append(M('ink',(.02,.02,.02),.8));bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o);bpy.data.objects.remove(o);q=link(bpy.data.objects.new('t',me));q.location=tp[:3];q.rotation_euler=(tp[3],0,0);O.append(q)
    for o in O:o.parent=e
    e.location=loc;e.rotation_euler[2]=rot;return e
BULB=[(.55,.02,.01),(.02,.30,.06),(.02,.08,.55),(.75,.38,.02),(.80,.78,.70)]
def lights():
    """a string of big old-fashioned bulbs clipped to the gutter, sagging between the clips; the lowest bulb hangs right over you"""
    wire=M('wire',(.012,.05,.02),.4);bm=[M(f'bulb{i}',c,.08,Transmission_Weight=.35,Coat_Weight=1) for i,c in enumerate(BULB)];sk=M('socket',(.02,.06,.025),.5)
    xg=OX-plan.WALL+.45;Pts=[]
    y=-22.6;i=0;ob=[]
    while y<-11.4:
        sag=.06 if abs(y+17-NEAR[0])>.4 else .07
        for k in range(8):
            u=k/8;Pts.append(Vector((xg,y+.36*u,3.06-sag*math.sin(pi*u))))
        y+=.36
    ob.append(tube(Pts,[.0035]*len(Pts),wire,6,name='wire'))
    for j in range(len(Pts)//8):
        p=Pts[j*8+4];c=bm[j%5];q=p+Vector((0,0,-.012))
        ob.append(tube([p,q+Vector((0,0,-.025))],[.0075,.0075],sk,10,name='sock'))
        v,f=ball(1,18,10);ob.append(mesh('bulb',[(x*.014,y_*.014,(z*.026 if z<0 else z*.014)) for x,y_,z in v],f,c,True,loc=q+Vector((0,0,-.045))))
        if abs(p.y-OY-NEAR[0])<.19:NEARB.append(q+Vector((0,0,-.07)))
    for j in range(0,len(Pts),8):box((.02,.015,.03),Pts[j]+Vector((0,0,.015)),M('clip',(.70,.70,.66),.5),bev=.002)
    return ob
NEAR=[.26];NEARB=[]
def myhouse():
    e=house((OX-plan.WALL-4.5,OY,0),0,(.70,.66,.58),W=9,D=11.6,H=3.3,roof=2.0,door=(.10,.20,.12),seed=21)
    # shrubs along the foundation, a hose reel, a dented bin: a lived-in side yard
    r=random.Random(12)
    for k in range(6):
        yy=OY-5.5+k*2.2+r.uniform(-.3,.3)
        if abs(yy-OY)>2.6:blobtree(OX-plan.WALL+.5,yy,r.uniform(.45,.7),r,2)
    box((.55,.55,.95),(OX-.05,OY+4.3,.48),plastic('bin',(.04,.09,.05)),(0,0,.2),.02);box((.60,.60,.06),(OX-.05,OY+4.3,.98),plastic('binlid',(.04,.09,.05)),(0,0,.2),.02)
    st=M('steel',(.55,.56,.58),.28,Metallic=1);hr=plastic('hose',(.10,.30,.08))
    tube([(OX-.15+.22*math.cos(a),OY-4.4,.45+.22*math.sin(a)) for a in[2*pi*k/40 for k in range(41)]],[.03]*41,hr,10);box((.08,.5,.08),(OX-.15,OY-4.4,.45),st,bev=.01)
    return e
def yard():
    asp=wood('drive',(.36,.35,.33),0,.9);flat(6.2,9.2,-36,-11,.045,asp);flat(9.2,9.4,-36,-11,.05,wood('walk',(.46,.44,.41),0,.9))
    GR=new_objects(grass,(4.7,15,-30,-4),lambda x,y:6.0<x<9.5,(.025,.06),5200,seed=6)
    car(7.7,-28.5,pi,(.36,.05,.04))
    oak=tree(4,10.5,(.1,.1,.1),0,'oak');mp=tree(11,8.5,(.1,.1,.1),0,'maple');pn=[]
    for t,x,y,a,s in((oak,13.5,-31,.4,1),(mp,-3,-30.5,2.1,.9),(oak,15.5,-3,1,.95),(mp,24,-30,4,1),(oak,-14,-31,2,1.05),(mp,30,-6,5,.9)):LIVE.append((put_tree(t,(x,y,0),a,s)[0],a))
    r=random.Random(8);lf=[leafm('fall%d'%k,c) for k,c in enumerate(((.30,.13,.03),(.26,.18,.05),(.16,.08,.03)))]
    D_=[mesh('fl',[(0,-.05,.012),(.035,-.01,.004),(.022,.03,.016),(0,.06,.006),(-.022,.03,.012),(-.035,-.01,.002),(0,0,.0)],[(6,0,1),(6,1,2),(6,2,3),(6,3,4),(6,4,5),(6,5,0)],m,hide=True).data for m in lf]
    for k in range(380):
        x,y=r.uniform(4.9,15),r.uniform(-28,-6)
        if 6.1<x<9.5:continue
        GR.append(inst(r.choice(D_),(x,y,.065),(r.gauss(0,.3),r.gauss(0,.3),r.uniform(0,6.3)),r.uniform(.8,1.5)))
    for k in range(40):x,y=r.uniform(6.2,9.2),r.uniform(-24,-11);GR.append(inst(r.choice(D_),(x,y,.052),(0,0,r.uniform(0,6.3)),r.uniform(.8,1.4)))
    return GR
def town():
    B=[]
    for s in range(4):o=join(new_objects(block,60+s),f'blk{s}',True);B.append(o.data)
    r=random.Random(31);asp=wood('asphalt2',(.085,.085,.088),0,.9)
    x0,x1,y0,y1=-10,10,-11,10
    flat(x0*176-98,x1*176+78,y0*87-39,y1*87+48,0,asp)
    for i in range(x0,x1+1):
        for j in range(y0,y1+1):
            if (i,j)==(0,0):continue
            if (i,j)==(-1,1) or (i,j)==(2,-3):
                flat(i*176-92,i*176+72,j*87-36,j*87+45,.03,lawn());[blobtree(i*176-10+r.uniform(-76,76),j*87+4+r.choice([-1,1])*r.uniform(20,34),r.uniform(2.6,4.4),r,k%3) for k in range(22)];continue
            if -4<=i<=-2 and -6<=j<=-3:centre(i*176-10,j*87+4.5,r);continue
            fl=r.random()<.5;inst(r.choice(B),(i*176-(20 if fl else 0),j*87+(9 if fl else 0),0),(0,0,pi if fl else 0))
def centre(x,y,r):
    con=wood('walk',(.46,.44,.41),0,.9);flat(x-82,x+82,y-40,y+40,.04,con);gl=M('glassb',(.05,.08,.10),.08)
    for i in range(4):
        for j in range(2):
            c=r.choice([(.42,.24,.17),(.55,.50,.43),(.40,.38,.36),(.60,.52,.40)]);w,d,h=r.uniform(24,34),r.uniform(24,32),r.choice([10,14,18,26,34]);X,Y=x-60+i*40,y-20+j*40;box((w,d,h),(X,Y,h/2),paint('bl%d'%int(c[0]*100),c),bev=0);box((w-2,d-2,.3),(X,Y,h+.02),M('rooft',(.28,.27,.26),.95),bev=0);box((3,4,2),(X+4,Y+3,h+1),M('hv',(.5,.5,.5),.5),bev=0)
            for z in range(int(h/3.6)):box((w+.12,d*.86,1.7),(X,Y,2.4+z*3.6),gl,bev=0);box((w*.86,d+.12,1.7),(X,Y,2.4+z*3.6),gl,bev=0)
def landscape():
    """winter fields, grey woods with dark pines, a reservoir and a highway out to the horizon"""
    m=M('land',(.1,.15,.05),.95);n=N(m);v=n.co();vo=n.n('TexVoronoi');vo.distance='CHEBYCHEV';vo.inputs['Scale'].default_value=1/420;w=n.n('Mapping');w.inputs['Rotation'].default_value[2]=.6;n.l(v,w.inputs[0]);n.l(w.outputs[0],vo.inputs['Vector']);sp=n.n('SeparateColor');n.l(vo.outputs['Color'],sp.inputs[0])
    fc=n.ramp(sp.outputs[0],(.0,(.15,.13,.07)),(.18,(.22,.18,.10)),(.34,(.10,.11,.05)),(.5,(.26,.21,.13)),(.66,(.13,.12,.06)),(.8,(.19,.13,.08)),(.95,(.09,.10,.045)));n.t.nodes[-1].color_ramp.interpolation='CONSTANT'
    fine=n.noise(v,.02,8,.75);x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.7;n.l(fc,x.inputs[1]);n.l(n.ramp(fine,(.3,(.5,)*3),(.7,(1.35,)*3)),x.inputs[2])
    wd=n.noise(v,.0011,7,.62);tx=n.noise(v,.09,5,.8);wc=n.ramp(tx,(.3,(.030,.032,.022)),(.55,(.075,.065,.050)),(.8,(.025,.045,.022)));y=n.n('MixRGB');n.l(n.ramp(wd,(.50,(0,)*3),(.53,(1,)*3)),y.inputs[0]);n.l(x.outputs[0],y.inputs[1]);n.l(wc,y.inputs[2]);n.l(y.outputs[0],n.b.inputs[0]);n.l(n.bump(tx,4,.8),n.b.inputs['Normal'])
    mesh('land',[(-6e5,-6e5,-.35),(6e5,-6e5,-.35),(6e5,6e5,-.35),(-6e5,6e5,-.35)],[(0,1,2,3)],m)
    v=[];f=[]
    for k in range(64):a=2*pi*k/64;rr=900*(1+.25*noise.noise((math.cos(a),math.sin(a),3))+.1*math.sin(3*a));v.append((4200+rr*1.8*math.cos(a),-2600+rr*math.sin(a),.3))
    mesh('lake',v,[tuple(range(64))],M('lakew',(.012,.024,.030),.62,Specular_IOR_Level=.2))
    P=spline([(-9000,-1900,0),(-4000,-1500,0),(-1500,-1150,0),(1200,-1300,0),(4000,-700,0),(9000,-400,0)],24);vv=[];ff=[]
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(0,i-1)]).normalized();wd_=14;vv+=[(p.x-d.y*wd_,p.y+d.x*wd_,.4),(p.x+d.y*wd_,p.y-d.x*wd_,.4)]
        if i:k=2*i;ff.append((k-2,k-1,k+1,k))
    mesh('hwy',vv,ff,wood('asphalt3',(.13,.13,.135),0,.9))
    r=random.Random(23);wd=[]
    for k in range(3):
        b=set(S().objects)
        for i in range(70):a=r.uniform(0,6.28);d=60*math.sqrt(r.random());blobtree(d*math.cos(a)*1.3,d*math.sin(a)*.8,r.uniform(4,7),r,r.choice([0,1,1,2]) if k<2 else 2)
        wd.append(join([o for o in S().objects if o not in b],f'wd{k}',True).data)
    for i in range(320):
        x=r.uniform(-12000,12000);y=r.uniform(-12000,12000)
        if abs(x)<1900 and abs(y)<1000:continue
        inst(r.choice(wd),(x,y,0),(0,0,r.uniform(0,6)),r.uniform(1,1.8))
# ---------- the stepladder
SUBS=[];FEET=[(-.25,0),(.25,0),(-.27,-plan.DEPTH),(.27,-plan.DEPTH)]
def bar(a,b,w,d,m,name='bar'):
    A,B=Vector(a),Vector(b);c=(A+B)/2;q=(B-A);o=box((w,d,q.length),c,m,bev=min(w,d)*.18,name=name);o.rotation_euler=q.to_track_quat('Z','Y').to_euler();return o
def ladder():
    """a 6 ft fibreglass stepladder, built at its real size in the ladder frame: back feet at the origin, the steps on the -y side"""
    rail=paint('rail',(.72,.24,.03));al=M('alu',(.60,.61,.62),.32,Metallic=1);n=N(al);v=n.co();g=n.noise(v,180,4);n.l(n.ramp(g,(.3,(.22,)*3),(.7,(.42,)*3)),n.b.inputs['Roughness']);n.l(n.bump(g,.0006,.3),n.b.inputs['Normal'])
    cap=plastic('lcap',(.075,.075,.08));rub=M('rubber',(.02,.02,.02),.85);O=[];Hh=plan.H0;D=plan.DEPTH
    fr=lambda s,z:(s*(.27-.07*z/1.80),-D+(D-.40)*z/1.80,z)          # front rail centre line
    bk=lambda s,z:(s*(.25-.05*z/1.78),-.28*z/1.78,z)                   # back rail centre line
    for s in(-1,1):
        O.append(bar(fr(s,0),fr(s,1.79),.026,.078,rail,'frail'));O.append(bar(bk(s,0),bk(s,1.77),.024,.050,rail,'brail'))
        O.append(box((.05,.09,.035),Vector(fr(s,0))+Vector((0,0,.017)),rub,bev=.006));O.append(box((.045,.07,.035),Vector(bk(s,0))+Vector((0,0,.017)),rub,bev=.006))
        a=Vector(fr(s,1.02));b=Vector(bk(s,1.02));m_=a.lerp(b,.5)+Vector((0,0,-.05));O.append(bar(a+Vector((-s*.016,0,0)),m_+Vector((-s*.016,0,0)),.006,.018,al,'spr'));O.append(bar(m_+Vector((-s*.016,0,0)),b+Vector((-s*.016,0,0)),.006,.018,al,'spr'))
    for z in(.45,1.05):a=Vector(bk(-1,z));b=Vector(bk(1,z));O.append(bar(a,b,.022,.012,al,'brace'))
    O.append(bar(bk(-1,.45),bk(1,1.05),.018,.010,al,'brace'))
    for i,z in enumerate((.305,.610,.915,plan.STEPZ-.019)):
        y0=fr(1,z)[1];hw=fr(1,z)[0]-.013;O.append(box((2*hw,.09,.03),(0,y0+.047,z),al,bev=.004,name='tread'))
        for k in range(5):O.append(box((2*hw,.006,.004),(0,y0+.012+k*.018,z+.016),al,bev=0,name='rib'))
        O.append(bar((-hw,y0+.08,z-.02),(hw,y0+.08,z-.02),.010,.014,al,'rod'))
    O.append(box((.50,.22,.05),(0,-.335,1.80),cap,bev=.012,name='cap'))
    O.append(box((.30,.10,.012),(.06,-.34,1.826),M('slot',(.02,.02,.022),.7),bev=.003));O.append(box((.06,.035,.012),(-.17,-.30,1.826),M('slot',(.02,.02,.022),.7),bev=.003))
    O.append(box((.14,.003,.07),(-.15,fr(-1,1.55)[1]-.014+.0,1.55),M('label',(.80,.62,.03),.5),(math.atan2(D-.40,1.80),0,0),bev=0))
    o=join(O,'ladder');SUBS.append(o);return [o]
# ---------- you: jeans, sneakers, a red hoodie, a hand that reaches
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
        b=set(S().objects);W=Vector((s*.300,.43,-.455));E=Vector((s*.37,.12,-.50));Sh=Vector((s*.20,-.06,-.22));Q=spline([Sh,Sh.lerp(E,.5),E,E.lerp(W,.5),W],10);tube(Q,[mix3(i/(len(Q)-1),[(0,.066),(.5,.053),(1,.037)]) for i in range(len(Q))],hd,44,lambda i,a:.16*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*5,math.sin(a)*1.3,i*.22)))*3))**2+.05*noise.noise((math.cos(a),math.sin(a),i*.12)),'sl',1);d=(W-E).normalized();tube([W-d*.004,W+d*.004,W+d*.03,W+d*.038],[.034,.0365,.034,.031],cf,32,lambda i,a:.03*math.sin(a*26));h_=hand(W+d*.140,(math.asin(d.z)+.06,s*.45,math.atan2(-d.x,d.y)),s,.30 if s>0 else .75);h_.scale=(.86,.90,.86);o=join([o for o in S().objects if o not in b and not o.parent],f'arm{s}');A.append(o)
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
def pose(t,root,L,A,C,swallow=None):
    """put everything where it is at time t, town metres"""
    x,y,z,p,yw,rl=plan.cam(t);C.location=W_(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw+90))
    tp=plan.tip(t);rc=plan.reach(t);kb=L.data.shape_keys.key_blocks;kb['tip'].value=tp
    root.location=W_(x,y,z-.045*tp);fa=plan.face(t);d=yw-fa;bd=fa+(.35*d if abs(d)<60 else .35*d*(60/abs(d))**.3)
    root.rotation_euler=(.02*math.sin(t*1.3),.015*math.sin(t*1.7),math.radians(bd+90))
    tu=fa/180;dn=max(0,1-rc*3)*(1-tu)*plan.es((-p-20)/20)
    for s_,o in zip((-1,1),A):
        if s_>0:o.rotation_euler=(-.10+1.55*rc-1.1*dn+.04*math.sin(t*2.3)-.15*tu,-.10*rc-.30*tu,0);o.location=(0,0,0)
        else:o.rotation_euler=(-.42*(1-tu)-.25*tu+.02*math.sin(t*1.9),.04+.30*tu,0);o.location=(0,.02*(1-tu),-.17*(1-tu))
    sc=plan.s(t)
    for o in SUBS:o.scale=(sc,sc,sc)
    for i,(o,a) in enumerate(LIVE):o.rotation_euler=(.004*math.sin(t*1.5+i),.004*math.sin(t*1.1+2*i),a+.004*math.sin(t*2.1+i))
    for e in JET:e.location=W_(200+240*(t-plan.G[3]),-7700,10700);e.rotation_euler=(0,0,pi/2);e.scale=(1.7,1.7,1.7);e.hide_render=t<plan.G[3]-.3
    for e in JET:
        for c in e.children:c.hide_render=e.hide_render
    D=bpy.data.objects.get('Dad')
    if D:D.rotation_euler=(.006*math.sin(t*1.6),.008*math.sin(t*1.3),DADROT[0]+.05*math.sin(t*.9)+.02*math.sin(t*3.3))
    if swallow is not None:
        r=.075*sc+.6 if sc>3 else 0;F=[W_(fx*sc,fy*sc) for fx,fy in FEET]
        for o,(ox,oy) in swallow:o.hide_render=any(math.hypot(ox-a,oy-b)<r for a,b,_ in F)
DADROT=[0.]
