"""the yard, the street, the town and the land round it. MODE Y: before, golden hour. MODE Z: after Dad packed up, dusk"""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan
MAT=.90;EYE=1.36;LIVE=[]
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
def landscape():
    """fields, woods and a river out to the horizon"""
    m=M('land',(.1,.15,.05),.95);n=N(m);v=n.co();vo=n.n('TexVoronoi');vo.distance='CHEBYCHEV';vo.inputs['Scale'].default_value=1/420;w=n.n('Mapping');w.inputs['Rotation'].default_value[2]=.35;n.l(v,w.inputs[0]);n.l(w.outputs[0],vo.inputs['Vector']);sp=n.n('SeparateColor');n.l(vo.outputs['Color'],sp.inputs[0])
    fc=n.ramp(sp.outputs[0],(.0,(.060,.105,.022)),(.18,(.20,.19,.065)),(.34,(.085,.14,.030)),(.5,(.24,.20,.10)),(.66,(.11,.155,.035)),(.8,(.16,.115,.07)),(.95,(.07,.12,.028)));n.t.nodes[-1].color_ramp.interpolation='CONSTANT'
    fine=n.noise(v,.02,8,.75);x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.7;n.l(fc,x.inputs[1]);n.l(n.ramp(fine,(.3,(.5,)*3),(.7,(1.35,)*3)),x.inputs[2])
    wd=n.noise(v,.0011,7,.62);tx=n.noise(v,.09,5,.8);wc=n.ramp(tx,(.3,(.014,.030,.008)),(.7,(.055,.095,.024)));y=n.n('MixRGB');n.l(n.ramp(wd,(.53,(0,)*3),(.56,(1,)*3)),y.inputs[0]);n.l(x.outputs[0],y.inputs[1]);n.l(wc,y.inputs[2]);n.l(y.outputs[0],n.b.inputs[0]);n.l(n.bump(tx,4,.8),n.b.inputs['Normal'])
    mesh('land',[(-6e5,-6e5,-.35),(6e5,-6e5,-.35),(6e5,6e5,-.35),(-6e5,6e5,-.35)],[(0,1,2,3)],m)
    P=spline([(-9000,2600,0),(-5200,1500,0),(-2600,1750,0),(-1300,1150,0),(-300,1420,0),(900,1050,0),(1700,1600,0),(3300,1500,0),(5200,2500,0),(9000,2300,0)],24);vv=[];ff=[]
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(0,i-1)]).normalized();wd=48+14*math.sin(i*.31);vv+=[(p.x-d.y*wd,p.y+d.x*wd,.6),(p.x+d.y*wd,p.y-d.x*wd,.6)]
        if i:k=2*i;ff.append((k-2,k-1,k+1,k))
    mesh('river',vv,ff,M('water',(.012,.035,.045),.09))
def town():
    B=[]
    for s in range(4):o=join(new_objects(block,40+s),f'blk{s}',True);B.append(o.data)
    r=random.Random(9);asp=wood('asphalt2',(.085,.085,.088),0,.9)
    near=lambda i,j:i==0 and j==0
    cen=lambda i,j:3<=i<=5 and 5<=j<=8
    x0,x1,y0,y1=-9,9,-9,11
    flat(x0*176-98,x1*176+78,y0*87-39,y1*87+48,0,asp);wt=paint('mark',(.72,.70,.62))
    for j in range(-3,4):
        for k in range(-60,60):flat(k*6,k*6+2.6,j*87-39.06,j*87-38.94,.012,wt) if abs(k)<34 and j in(0,1) else None
    for i in range(x0,x1+1):
        for j in range(y0,y1+1):
            if near(i,j):continue
            if (i,j)==(1,2) or (i==-2 and j in(4,5)):
                flat(i*176-92,i*176+72,j*87-36,j*87+(135 if (i,j)==(-2,4) else 45),.03,lawn()) if j!=5 else None
                if i==1:[blobtree(i*176-10+r.uniform(-76,76),j*87+4+r.choice([-1,1])*r.uniform(20,34),r.uniform(2.6,4.4),r,k%3) for k in range(22)]
                continue
            if cen(i,j):centre(i*176-10,j*87+4.5,r);continue
            if 1.0*(i/9)**2+(j/10)**2>1.02+.12*math.sin(i*2.1+j):flat(i*176-92,i*176+72,j*87-36,j*87+45,.03,lib._LIB['land'])if 0 else None
            fl=r.random()<.5;inst(r.choice(B),(i*176-(20 if fl else 0),j*87+(9 if fl else 0),0),(0,0,pi if fl else 0))
    # school with a running track, just north-west: bounce four finds it
def centre(x,y,r):
    con=wood('walk',(.46,.44,.41),0,.9);flat(x-82,x+82,y-40,y+40,.04,con);gl=M('glassb',(.05,.08,.10),.08);O=[]
    for i in range(4):
        for j in range(2):
            c=r.choice([(.42,.24,.17),(.55,.50,.43),(.40,.38,.36),(.60,.52,.40)]);w,d,h=r.uniform(24,34),r.uniform(24,32),r.choice([10,14,18,26,34]);X,Y=x-60+i*40,y-20+j*40;box((w,d,h),(X,Y,h/2),paint('bl%d'%int(c[0]*100),c),bev=0);box((w-2,d-2,.3),(X,Y,h+.02),M('rooft',(.28,.27,.26),.95),bev=0);box((3,4,2),(X+4,Y+3,h+1),M('hv',(.5,.5,.5),.5),bev=0)
            for z in range(int(h/3.6)):box((w+.12,d*.86,1.7),(X,Y,2.4+z*3.6),gl,bev=0);box((w*.86,d+.12,1.7),(X,Y,2.4+z*3.6),gl,bev=0)
def landmarks():
    r=random.Random(21);wd=[]
    for k in range(3):
        b=set(S().objects)
        for i in range(70):a=r.uniform(0,6.28);d=60*math.sqrt(r.random());blobtree(d*math.cos(a)*1.3,d*math.sin(a)*.8,r.uniform(4,7),r,r.randrange(3))
        wd.append(join([o for o in S().objects if o not in b],f'wd{k}',True).data)
    for i in range(150):a=r.uniform(0,6.28);k=r.uniform(1.06,1.5);inst(r.choice(wd),(1700*k*math.cos(a),90+960*k*math.sin(a),0),(0,0,r.uniform(0,6)),r.uniform(.8,1.3))
    for i in range(220):x=r.uniform(-7000,7000);y=r.choice([-1,1])*r.uniform(1500,7000);inst(r.choice(wd),(x,y,0),(0,0,r.uniform(0,6)),r.uniform(1,1.8))
    # ball field, water tower, white church with a steeple, and a lake
    red=paint('track',(.36,.11,.06));g=lawn();cx,cy=-362,340
    for rx,m,z in((52,red,.30),(42,g,.34)):mesh('t',[(cx+math.copysign(38,math.cos(a))+rx*.62*math.cos(a),cy+rx*.62*math.sin(a),z) for a in[2*pi*k/64 for k in range(64)]],[tuple(range(64))],m)
    for k in range(11):flat(cx-45+k*9,cx-44.7+k*9,cy-22,cy+22,.37,paint('mark',(.72,.70,.62)))
    box((70,26,8),(cx,cy+74,4),paint('school',(.45,.20,.14)),bev=0);box((69,25,.3),(cx,cy+74,8.1),M('rooft',(.28,.27,.26),.95),bev=0)
    w=paint('white',(.80,.80,.77));tx,ty=212,184;v,f=ball(7,28,16);mesh('tank',[(p[0]+tx,p[1]+ty,p[2]*.8+33) for p in v],f,paint('tank',(.50,.66,.72)),True)
    for a in range(6):A=a*pi/3;tube([(tx+6*math.cos(A),ty+6*math.sin(A),0),(tx+4.6*math.cos(A),ty+4.6*math.sin(A),31)],[.25,.25],w,8)
    sx,sy=132,182;box((10,20,8),(sx,sy,4),w,bev=0);box((4.4,4.4,16),(sx,sy-11,8),w,bev=0);loft([[(sx+q*math.cos(a),sy-11+q*math.sin(a),z) for a in[pi/4+k*pi/2 for k in range(4)]] for q,z in((3.3,16),(.05,29))],wood('roof0',(.10,.10,.10),0,.95))
    for s in(-1,1):box((6.6,21,.2),(sx+s*2.6,sy,9.6),wood('roof0',(.10,.10,.10),0,.95),(0,s*.62,0),bev=0)
def clouds():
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
        s=r.uniform(240,620)*(1+d/16000);CL.append(inst(r.choice(D),(math.cos(a)*d,math.sin(a)*d,1500+r.uniform(-90,90)),(0,0,r.uniform(0,6.28)),(s,s,s*.62)))
    return CL
# ---------- the yard itself
def trampoline():
    R_=1.85;st=M('steel',(.55,.56,.58),.28,Metallic=1);bl=M('mat',(.012,.012,.014),.75);n=N(bl);v=n.co();c=n.n('TexChecker');c.inputs['Scale'].default_value=260;n.l(v,c.inputs[0]);n.l(n.ramp(c.outputs[1],(0,(.010,)*3),(1,(.030,)*3)),n.b.inputs[0]);n.l(n.bump(c.outputs[1],.001,.5),n.b.inputs['Normal'])
    rings=34;sg=72;rm=R_-.23;v=[(0,0,0)]+[(rm*(i/rings)*math.cos(2*pi*j/sg),rm*(i/rings)*math.sin(2*pi*j/sg),0) for i in range(1,rings+1) for j in range(sg)];f=[(0,1+j,1+(j+1)%sg) for j in range(sg)]+[(1+(i-1)*sg+j,1+i*sg+j,1+i*sg+(j+1)%sg,1+(i-1)*sg+(j+1)%sg) for i in range(1,rings) for j in range(sg)];mt=mesh('bed',v,f,bl,True,loc=(0,0,MAT));mt.data.materials.append(cloth('tape2',(.55,.55,.52)));[setattr(q,'material_index',1) for i,q in enumerate(mt.data.polygons) if sg*10<=i<sg*11];mt.shape_key_add(name='b');k=mt.shape_key_add(name='dip')
    for i,p in enumerate(mt.data.vertices):q=math.hypot(p.co.x,p.co.y-.06)/rm;k.data[i].co=(p.co.x,p.co.y,-max(0,1-q)**1.35)
    O=[];O.append(tube([(rm*math.cos(a),rm*math.sin(a),MAT) for a in[2*pi*j/72 for j in range(73)]],[.012]*73,cloth('hem2',(.02,.05,.12)),8));O.append(tube([(R_*math.cos(a),R_*math.sin(a),MAT-.01) for a in[2*pi*j/72 for j in range(73)]],[.024]*73,st,12))
    hx=[(.0065*math.cos(t*2*pi*22),-.085+.17*t,.0065*math.sin(t*2*pi*22)) for t in[i/220 for i in range(221)]];sp=tube(hx,[.0014]*221,st,5);bpy.data.objects.remove(link(bpy.data.objects.new('x',None)));d=sp.data;bpy.data.objects.remove(sp)
    for j in range(72):a=2*pi*(j+.5)/72;q=R_-.115;inst(d,(q*math.cos(a),q*math.sin(a),MAT-.004),(0,0,a-pi/2))
    for j in range(4):
        a=j*pi/2+pi/4;p=lambda da,z,k=1:(R_*k*math.cos(a+da),R_*k*math.sin(a+da),z);O.append(tube(spline([p(-.36,MAT-.02),p(-.35,.12),p(-.31,.03),p(0,.022),p(.31,.03),p(.35,.12),p(.36,MAT-.02)],8),[.021]*49,st,12))
    return mt
def dad(loc,rot,look=0):
    """a grown man in a plaid shirt and cap, busy, seen from behind"""
    e=link(bpy.data.objects.new('dad',None));bf=set(S().objects);lib.UP[0]=Vector((0,1,.3));k=1.32
    pl=bpy.data.materials.new('plaid');pl.use_nodes=True;n=N(pl);n.b.inputs['Roughness'].default_value=.95;v=n.co();cs=[]
    for d,s in(('X',17),('Z',17)):w=n.n('TexWave');w.bands_direction=d;w.inputs['Scale'].default_value=s/6.28*1.6;n.l(v,w.inputs[0]);cs.append(n.ramp(w.outputs[0],(.42,(.10,.010,.012)),(.55,(.50,.045,.035))))
    x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.85;n.l(cs[0],x.inputs[1]);n.l(cs[1],x.inputs[2]);g=n.n('Gamma');g.inputs[1].default_value=.62;n.l(x.outputs[0],g.inputs[0]);n.l(g.outputs[0],n.b.inputs[0]);n.l(n.bump(n.noise(v,14,6),.012,.6),n.b.inputs['Normal'])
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
    cp=cloth('cap',(.022,.045,.10));mesh('cap',[(p[0]*.090,p[1]*.108,p[2]*.100+.020) for p in v_],[q for q in f_ if all(v_[i][2]>.12 for i in q)],cp,True,loc=hc);br=[]
    for r0,y in((.085,.02),(.088,.07)):pass
    m=mesh('brim',[(math.cos(a)*r_*.088,.045+math.sin(a)*q_,.036-.02*(q_>.12)-.012*abs(math.cos(a))) for r_,q_ in((1,.06),(.95,.15)) for a in[pi*j/14 for j in range(15)]],[(j,j+1,16+j,15+j) for j in range(14)],cp,True,loc=hc);q=m.modifiers.new('s','SOLIDIFY');q.thickness=.005
    for s in(-1,1):
        A,B,C_=Vector((s*.20,.055,1.36)),Vector((s*.285,.09,1.09)),Vector((s*.17,.34,1.02 if s>0 else 1.05));Q=spline([A,A.lerp(B,.5),B,B.lerp(C_,.55),C_],9);tube(Q,[mix3(i/(len(Q)-1),[(0,.068),(.5,.050),(1,.038)]) for i in range(len(Q))],pl,28,lambda i,a:.10*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*4,math.sin(a)*1.3,i*.3)))*3))**2,'arm',1);d=(C_-B).normalized();lib.UP[0]=Vector((0,1,.3));h=hand(C_+d*.10,(math.asin(d.z),0,math.atan2(-d.x,d.y)),s,.9);h.scale=(1.18,)*3
    for o in set(S().objects)-bf:
        if not o.parent and o is not e:o.parent=e
    e.location=loc;e.rotation_euler=(0,0,rot);lib.UP[0]=Vector((0,0,1));bpy.context.view_layer.update();j=join([e],'Dad');import numpy as np;c=np.empty(len(j.data.vertices)*3,np.float32);j.data.vertices.foreach_get('co',c);j.data.vertices.foreach_set('co',(c.reshape(-1,3)-np.array(loc,np.float32)).ravel());j.location=loc;return j
def cardboard(loc,rot,sz,label=None,open_=True,ts=.17):
    c=(.40,.26,.14);m=wood('card',c,0,.9);e=link(bpy.data.objects.new('bx',None));x,y,z=sz;O=[box((x,.008,z),(0,s*y/2,z/2),m,bev=0) for s in(-1,1)]+[box((.008,y,z),(s*x/2,0,z/2),m,bev=0) for s in(-1,1)]
    if open_:O+=[box((x,y*.5,.006),(0,s*(y/2+y*.21),z-.06),m,(-s*.55,0,0),bev=0) for s in(-1,1)]
    else:O+=[box((x,y,.008),(0,0,z),m,bev=0),box((x+.004,.06,.004),(0,0,z+.005),M('tape',(.50,.38,.20),.25),bev=0)]
    if label:
        for tp in((0,-y/2-.006,z*.5,pi/2),(0,0,z+.009,0)):
            t=bpy.data.curves.new('t','FONT');t.body=label;t.size=min(z*.62,ts);t.align_x='CENTER';t.align_y='CENTER';o=link(bpy.data.objects.new('t',t));o.location=tp[:3];o.rotation_euler=(tp[3],0,0);t.materials.append(M('ink',(.02,.02,.02),.8));bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o);bpy.data.objects.remove(o);q=link(bpy.data.objects.new('t',me));q.location=tp[:3];q.rotation_euler=(tp[3],0,0);O.append(q)
    for o in O:o.parent=e
    e.location=loc;e.rotation_euler[2]=rot
def straw():
    m=M('straw',(.3,.25,.12),.95);n=N(m);v=n.co();a=n.noise(v,2.2,8,.72);b=n.noise(v,60,4);x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.6;n.l(n.ramp(a,(.3,(.10,.070,.032)),(.5,(.22,.175,.075)),(.72,(.30,.25,.11))),x.inputs[1]);n.l(n.ramp(b,(.3,(.5,)*3),(.7,(1.3,)*3)),x.inputs[2]);n.l(x.outputs[0],n.b.inputs[0]);return m
def yard(Z=False):
    r=random.Random(4)
    ring=lambda x,y:Z and math.hypot(x,y)<1.75
    GR=new_objects(grass,(-9.6,9.6,-9.6,8.6),ring,seed=3)
    if Z:
        # where it stood all summer: a round patch of pale, flattened grass and four dents
        pg=[leafm('dry1',(.36,.30,.12)),leafm('dry2',(.27,.26,.09)),leafm('dry3',(.44,.37,.18))];v=[];f=[];mi=[]
        pg.append(leafm('blade1',(.10,.21,.03)))
        for k in range(44000):
            g_=k>=30000;a=r.uniform(0,6.28);d=1.95*math.sqrt(r.random()) if not g_ else 1.98+r.gauss(0,.13);x,y=d*math.cos(a),d*math.sin(a);b=r.uniform(0,6.28);w=.0024;L=r.uniform(.03,.075);c,s=math.cos(b),math.sin(b);n=len(v);v+=[(x-s*w,y+c*w,.004),(x+s*w,y-c*w,.004),(x+c*L,y+s*L,r.uniform(.006,.026) if not g_ else r.uniform(.03,.08))];f.append((n,n+1,n+2));mi.append(3 if g_ else r.randrange(3))
        o=mesh('dry',v,f);[o.data.materials.append(m) for m in pg];o.data.polygons.foreach_set('material_index',mi);o.location.z=.026;mesh('dirt',[((1.9+.10*noise.noise((math.cos(a)*3,math.sin(a)*3,0)))*math.cos(a),(1.9+.10*noise.noise((math.cos(a)*3,math.sin(a)*3,0)))*math.sin(a),.024) for a in[2*pi*j/90 for j in range(90)]],[tuple(range(90))],straw());GR.append(o)
    fence((-10,9,0),(10,9,0));fence((-10,-9.5,0),(-10,9,0));fence((10,9,0),(10,-9.5,0))
    H=[]
    for i,(c,d_) in enumerate((((.62,.68,.70),(.36,.05,.04)),((.70,.60,.42),(.05,.12,.16)),((.44,.52,.44),(.45,.30,.05)),((.66,.62,.55),(.10,.16,.10)))):H.append(join([house((0,0,0),0,c,seed=i+1,door=d_,H=(5.2,5.2,3.4,5.2)[i])],f'H{i}',True).data)
    k=0
    for i in range(-2,3):inst(H[(i+3)%4],(i*20,26,0),(0,0,pi));inst(H[(i+1)%4],(i*20,-17,0));
    oak=tree(4,9.5,(.060,.13,.020),30000,'oak');mp=tree(11,8,(.11,.17,.025),24000,'maple');fr=tree(23,9,(.055,.11,.022),15000,'far')
    for t,x,y,a,s in((oak,-7.4,6.4,.4,.92),(mp,13.5,12.5,2.1,.9),(fr,-14.5,14,1,1),(mp,-27,12,4,1),(oak,29,2,2,1),(fr,6.5,38,.5,1.1),(oak,-13,39,3,1),(mp,24,40,1,1),(fr,-31,-4,2,1),(oak,14,-8,5,.8),(fr,-13,-9,2.2,.9),(mp,-33,39,2,1),(fr,44,14,1,1)):LIVE.append((put_tree(t,(x,y,0),a,s)[1],a))
    # the neighbours' side: a grill, a pool, washing on a line, and a frisbee lost on a roof
    wt=cloth('sheet',(.70,.70,.68));lc=[cloth('sh1',(.55,.10,.08)),wt,cloth('sh2',(.08,.20,.42)),wt,cloth('sh3',(.60,.45,.08))]
    for x in(2.2,8.2):tube([(x,13,0),(x,13,2.05)],[.03,.03],M('steel',(.55,.56,.58),.28,Metallic=1),10)
    tube(spline([(2.2,13,2.0),(5.2,13,1.90),(8.2,13,2.0)],10),[.004]*21,wt,6)
    for i,m in enumerate(lc):
        x=2.7+i*1.1;w,hh=(.95,1.15) if i%2 else (.62,.72);mesh('cl',[(x+w*a/12,13+.05*math.sin(a*1.1+i)*b/10,1.94-.03*math.sin(pi*(x-2.2)/6)-hh*b/10) for a in range(13) for b in range(11)],[(a*11+b,(a+1)*11+b,(a+1)*11+b+1,a*11+b+1) for a in range(12) for b in range(10)],m,True)
    con=wood('walk',(.46,.44,.41),0,.9);flat(-24.5,-15.6,10.6,17.4,.05,con);flat(-23.7,-16.4,11.4,16.6,.10,M('pool',(.02,.30,.40),.06));fr_=mesh('frisbee',*ball(.14,24,10),plastic('orange',(.75,.16,.01)),True,loc=(1.9,24.0,6.55));fr_.scale=(1,1,.14);fr_.rotation_euler=(0,.5,0)
    b=mesh('ball',*ball(.11,32,20),plastic('red',(.55,.03,.02)),True,loc=(3.4,5.6,.12))
    # packing up: net poles and the net already down on the grass, a box waiting
    st=M('steel',(.55,.56,.58),.28,Metallic=1)
    for i in range(5):tube([(-4.9+.07*i,1.2+.05*i,.05+.02*(i%2)),(-4.4+.10*i,3.6-.03*i,.05)],[.02,.02],st,12)
    wd=wood('timber',(.32,.22,.13),0)
    if not Z:
        dad((-3.05,4.75,0),math.radians(28));cardboard((-3.75,6.35,0),math.radians(20),(1.5,.62,.55),'TRAMPOLINE')
    else:dad((-1.75,2.75,0),math.radians(-62));cardboard((.35,3.0,0),math.radians(-4),(1.95,.75,.62),'TRAMPOLINE',False,.285)
    bx=(-4.2,5.0) if not Z else(2.35,1.9);tbm=paint('tool',(.40,.02,.02),1);box((.46,.22,.20),(bx[0],bx[1],.13),tbm,(0,0,.5),.012);tube(spline([(bx[0]-.12,bx[1]-.07,.23),(bx[0]-.10,bx[1]-.055,.30),(bx[0]+.10,bx[1]+.055,.30),(bx[0]+.12,bx[1]+.07,.23)],6),[.009]*19,st,10)
    # leaves the oak has dropped by now
    rf=random.Random(8);lf=[leafm('fall%d'%k,c) for k,c in enumerate(((.42,.16,.02),(.40,.26,.03),(.22,.09,.02)))]
    D_=[mesh('fl',[(0,-.05,.012),(.035,-.01,.004),(.022,.03,.016),(0,.06,.006),(-.022,.03,.012),(-.035,-.01,.002),(0,0,.0)],[(6,0,1),(6,1,2),(6,2,3),(6,3,4),(6,4,5),(6,5,0)],m,hide=True).data for m in lf]
    for k in range(420):
        x,y=rf.uniform(-6,6),rf.uniform(-5,8.5);x,y=(x,y) if rf.random()<.55 else (-5.5+rf.gauss(0,2),5.2+rf.gauss(0,2));GR.append(inst(rf.choice(D_),(x,y,.075 if math.hypot(x,y)>1.95 else .055),(rf.gauss(0,.35),rf.gauss(0,.35),rf.uniform(0,6.3)),rf.uniform(.8,1.5)))
    return GR
# ---------- you
def you():
    """legs in three poses (landing, hanging, kicking) as shape keys, arms, and a body that only throws a shadow"""
    red=cloth('sockr',(.52,.035,.03));wh=cloth('sockw',(.70,.68,.62));n=N(red);v=n.co('Generated');w=n.n('TexWave');w.bands_direction='Y';w.inputs['Scale'].default_value=2.6;n.l(v,w.inputs[0]);n.l(n.ramp(w.outputs[0],(.48,(.52,.035,.03)),(.52,(.72,.70,.64))),n.b.inputs[0])
    P={'stand':[((.09,0,-.63),(.105,.085,-.985),(.115,.03,-1.300),0),]*2,'hang':[((.09,0,-.66),(.115,.355,-.86),(.105,.475,-1.20),-16),((.09,0,-.66),(.115,.375,-.80),(.105,.520,-1.13),-6)],'kick':[((.09,0,-.66),(.115,.385,-.74),(.105,.560,-1.055),4),((.09,0,-.66),(.115,.330,-.90),(.105,.400,-1.255),-26)]}
    G=[];lib.UP[0]=Vector((0,1,.45))
    for nm,ps in P.items():
        b=set(S().objects)
        for s,(a,k,c,pt) in zip((-1,1),ps):
            f=lambda p:(s*p[0],p[1],p[2]);leg(f(a),f(k),f(c),s);d=(Vector(f(c))-Vector(f(k))).normalized();hl=Vector(f(c))+d*.045;sockfoot(hl+Vector((0,-.012,0)),(math.radians(pt),0,-s*.12),s,red,wh);tube([Vector(f(c))-d*.03,Vector(f(c))+d*.02,hl+d*.0,hl+d*.02],[.040,.037,.036,.034],red,20)
        G.append(join([o for o in S().objects if o not in b and not o.parent],nm))
    L=G[0];L.shape_key_add(name='stand')
    import numpy as np
    for o in G[1:]:
        assert len(o.data.vertices)==len(L.data.vertices),(len(o.data.vertices),len(L.data.vertices));c=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',c);k=L.shape_key_add(name=o.name);k.data.foreach_set('co',c);bpy.data.objects.remove(o)
    lib.UP[0]=Vector((0,0,1));A=[]
    for s in(-1,1):
        b=set(S().objects);W=Vector((s*.300,.43,-.455));E=Vector((s*.37,.12,-.50));Sh=Vector((s*.20,-.06,-.22));Q=spline([Sh,Sh.lerp(E,.5),E,E.lerp(W,.5),W],10);tube(Q,[mix3(i/(len(Q)-1),[(0,.066),(.5,.053),(1,.037)]) for i in range(len(Q))],cloth('hoodie',(.025,.19,.185)),44,lambda i,a:.16*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*5,math.sin(a)*1.3,i*.22)))*3))**2+.05*noise.noise((math.cos(a),math.sin(a),i*.12)),'sl',1);d=(W-E).normalized();tube([W-d*.004,W+d*.004,W+d*.03,W+d*.038],[.034,.0365,.034,.031],cloth('cuff',(.018,.14,.135)),32,lambda i,a:.03*math.sin(a*26));h_=hand(W+d*.140,(math.asin(d.z)+.06,s*.45,math.atan2(-d.x,d.y)),s,.30);h_.scale=(.86,.90,.86);o=join([o for o in S().objects if o not in b and not o.parent],f'arm{s}');A.append(o)
    v,f=ball(1,24,16);sh=mesh('bodyshadow',[(p[0]*.085,p[1]*.10-.10,p[2]*.12+.05) for p in v],f,cloth('hoodie',(.025,.19,.185)),True);sh.visible_camera=False
    # the hoodie you look down on: chest, belly, a ribbed hem and a pocket, so the legs always join a body
    hd=cloth('hoodie',(.025,.19,.185));wv=lambda x,y,z:.010*noise.noise((x*16,y*16,z*11))+.006*noise.noise((x*40,y*40,z*30))
    def ring(z,wd,dp,y,k=48):return [((wd+wv(math.cos(q),math.sin(q),z))*math.cos(q),y+(dp+wv(math.cos(q)+3,math.sin(q),z))*math.sin(q),z) for q in[2*pi*j/k for j in range(k)]]
    BD=[loft([ring(*q) for q in((-.30,.130,.070,-.110),(-.36,.150,.082,-.100),(-.44,.155,.086,-.090),(-.52,.156,.088,-.082),(-.58,.162,.094,-.072),(-.625,.170,.102,-.060),(-.655,.172,.104,-.055))],hd,'belly',True,2),loft([ring(*q,96) for q in((-.640,.174,.106,-.055),(-.655,.179,.111,-.053),(-.690,.179,.112,-.050),(-.704,.174,.107,-.049),(-.700,.160,.095,-.049))],cloth('cuff',(.018,.14,.135)),'hem',False,1),loft([ring(-.69,.170,.102,-.040),ring(-.76,.155,.095,-.02),ring(-.79,.10,.07,.0)],denim(),'seat',True,1)]
    root=link(bpy.data.objects.new('YOU',None))
    for o in[L,sh]+A+BD:o.parent=root
    return root,L,A
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.05;c.clip_end=1.5e6;return C
def pose(t,root,L,A,C,bed=None,ground=MAT):
    """put everything where it is at time t, world units metres"""
    n,q,u=plan.bounce(t);h=plan.h(t);d=plan.dip(t) if ground==MAT else 0;z=ground+h-d;root.location=(0,-.02,z+EYE);air=plan.es((h-.02)/.30);sw=math.sin(t*2.4)*.5+.5;kb=L.data.shape_keys.key_blocks;kb['hang'].value=air*(1-sw*.85);kb['kick'].value=air*sw*.85
    crouch=min(1,d/.40);p=math.radians(plan.pitch(t));y=math.radians(plan.yaw(t));bob=.10*crouch;C.location=(0,-.02+.05*crouch,z+EYE-bob);C.rotation_euler=(pi/2+p,.014*math.sin(t*1.7)+.03*math.sin(t*.9)*air,y);tip=plan.es((t-plan.FALL+.15)/.9);root.rotation_euler=(.02*math.sin(t*1.9)*air-1.62*tip,0,y*(.45+.55*tip))
    fl=min(1,h/2)
    for s,o in zip((-1,1),A):o.rotation_euler=(.10*math.sin(t*3.1+s)*fl+.22*crouch-.10*air+1.30*tip,.10*math.sin(t*2.3+s*2)*fl+s*.10*tip,0)
    if bed:bed.data.shape_keys.key_blocks['dip'].value=d
    # leaves stir and Dad shifts his weight while he works
    for i,(o,a) in enumerate(LIVE):o.rotation_euler=(.0045*math.sin(t*1.5+i),.0045*math.sin(t*1.1+2*i),a+.004*math.sin(t*2.1+i))
    D=bpy.data.objects.get('Dad')
    if D:D.rotation_euler=(.012+.014*math.sin(t*2.6),.012*math.sin(t*1.3),.05*math.sin(t*.9)+.02*math.sin(t*3.3))
