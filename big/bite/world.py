"""the park, the city, the lake and the land round it, the sub, and you"""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan
LIVE=[]
SHORE=lambda y:1720+900*noise.noise((y/9000,.3,0))*min(1,abs(y)/4000)+260*noise.noise((y/1800,4,0))*min(1,abs(y)/3000)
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
    near=lambda i,j:(abs(i*176-10)<420 and abs(j*87+4)<380) or (j<=-7 and i>=-7) or i*176+90>SHORE(j*87)-60
    cen=lambda i,j:False
    x0,x1,y0,y1=-24,9,-30,30
    flat(x0*176-98,x1*176+78,y0*87-39,y1*87+48,0,asp);wt=paint('mark',(.72,.70,.62))
    for j in range(-3,4):
        for k in range(-60,60):flat(k*6,k*6+2.6,j*87-39.06,j*87-38.94,.012,wt) if abs(k)<34 and j in(0,1) else None
    for i in range(x0,x1+1):
        for j in range(y0,y1+1):
            if near(i,j):continue
            if False:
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
def landmarks():
    """woods round the edge of town and far out in the country"""
    r=random.Random(21);wd=[]
    for k in range(3):
        b=set(S().objects)
        for i in range(70):a=r.uniform(0,6.28);d=60*math.sqrt(r.random());blobtree(d*math.cos(a)*1.3,d*math.sin(a)*.8,r.uniform(4,7),r,r.randrange(3))
        wd.append(join([o for o in S().objects if o not in b],f'wd{k}',True).data)
    for i in range(150):
        a=r.uniform(0,6.28);k=r.uniform(1.06,1.5);x,y=1700*k*math.cos(a),90+960*k*math.sin(a)
        if x>SHORE(y)-80:continue
        inst(r.choice(wd),(x,y,0),(0,0,r.uniform(0,6)),r.uniform(.8,1.3))
    for i in range(220):
        x=r.uniform(-7000,1500);y=r.choice([-1,1])*r.uniform(1500,7000)
        if x>SHORE(y)-200:continue
        inst(r.choice(wd),(x,y,0),(0,0,r.uniform(0,6)),r.uniform(1,1.8))
def lake():
    """a great lake to the east, with a sandy shore and a breakwater"""
    w=M('lakew',(.010,.040,.055),.06,Specular_IOR_Level=.6);n=N(w);v=n.co();a=n.noise(v,.02,6,.6);n.l(n.bump(n.noise(v,1.1,4,.6),.15,.25),n.b.inputs['Normal']);n.l(n.ramp(a,(.3,(.008,.032,.046)),(.7,(.014,.052,.066))),n.b.inputs[0])
    Ys=[-6e5]+[float(y) for y in range(-80000,80001,400)]+[6e5];sh=SHORE
    V=[];F=[];B=[]
    for i,y in enumerate(Ys):V+=[(sh(y),y,.12),(6e5,y,.12)];B+=[(sh(y)-70,y,.08),(sh(y)+10,y,.08)]
    for i in range(len(Ys)-1):F.append((2*i,2*i+1,2*i+3,2*i+2))
    mesh('lake',V,F,w);sd=wood('sand',(.52,.45,.32),0,.95);mesh('beach',B,F,sd)
    box((14,700,4),(1900,-900,1),wood('walk',(.46,.44,.41),0,.9),bev=0);box((10,10,16),(1900,-1250,8),paint('white',(.80,.80,.77)),bev=0)
def tower_mat(i,c):
    """concrete frame, glass bands and lit-from-within windows, in the tower's own coordinates"""
    k=f'tw{i}'
    if k in lib._LIB:return lib._LIB[k]
    m=M(k,c,.5);n=N(m);v=n.co();br=n.n('TexBrick');br.offset=0;br.inputs['Scale'].default_value=1;br.inputs['Mortar Size'].default_value=.18;br.inputs['Brick Width'].default_value=1.6;br.inputs['Row Height'].default_value=3.6;br.inputs['Color1'].default_value=(.02,.035,.05,1);br.inputs['Color2'].default_value=(.05,.07,.09,1);br.inputs['Mortar'].default_value=(*c,1);n.l(v,br.inputs['Vector'])
    n.l(br.outputs['Color'],n.b.inputs[0]);rr=n.ramp(br.outputs['Fac'],(.0,(.08,)*3),(.9,(.08,)*3),(1,(.6,)*3));n.l(rr,n.b.inputs['Roughness']);mt=n.ramp(br.outputs['Fac'],(.0,(.0,)*3),(.9,(.0,)*3),(1,(.0,)*3));lib._LIB[k]=m;return m
def downtown():
    """the city in front of the park: towers, blocks of offices, streets in a grid"""
    r=random.Random(31);cs=[(.42,.40,.37),(.55,.52,.47),(.30,.29,.28),(.62,.58,.50),(.48,.36,.28)];rt=M('rooft',(.28,.27,.26),.95);hv=M('hv',(.5,.5,.5),.5)
    asp=wood('asphalt2',(.085,.085,.088),0,.9);flat(-1200,1660,-2600,-560,.01,asp);con=wood('walk',(.46,.44,.41),0,.9)
    for i in range(-11,14):
        for j in range(-20,-5):
            x=i*100+50;y=j*100+50;flat(x-42,x+42,y-42,y+42,.03,con)
            d=math.hypot(x-150,(y+1500)*.8);hmax=max(18,260*math.exp(-(d/700)**2)+r.uniform(0,30))
            for q in range(r.choice([1,2,2,4])):
                ox,oy=(0,0) if q==0 else (r.uniform(-20,20),r.uniform(-20,20));w,dd=r.uniform(22,38),r.uniform(22,38);hh=r.uniform(.45,1)*hmax;c=r.randrange(5)
                box((w,dd,hh),(x+ox,y+oy,hh/2),tower_mat(c,cs[c]),bev=0);box((w-1.5,dd-1.5,.6),(x+ox,y+oy,hh+.3),rt,bev=0)
                if r.random()<.5:box((5,6,3),(x+ox+r.uniform(-5,5),y+oy+r.uniform(-5,5),hh+1.8),hv,bev=0)
                if hh>150 and r.random()<.5:tube([(x+ox,y+oy,hh),(x+ox,y+oy,hh+40)],[.6,.3],M('steel',(.55,.56,.58),.28,Metallic=1),8)
                if q==0 and hh<60:break
# ---------- the park
def blanket():
    """a red and cream check picnic blanket with soft folds"""
    m=bpy.data.materials.new('blanket');m.use_nodes=True;n=N(m);n.b.inputs['Roughness'].default_value=.95;n.b.inputs['Sheen Weight'].default_value=.4;v=n.co();cs=[]
    for d in('X','Y'):w=n.n('TexWave');w.bands_direction=d;w.inputs['Scale'].default_value=1.55;n.l(v,w.inputs[0]);cs.append(n.ramp(w.outputs[0],(.48,(.80,.76,.66)),(.52,(.42,.035,.03))))
    x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=1;n.l(cs[0],x.inputs[1]);n.l(cs[1],x.inputs[2]);n.l(x.outputs[0],n.b.inputs[0]);n.l(n.bump(n.noise(v,420,3),.0012,.6),n.b.inputs['Normal'])
    nx,ny=60,48;V=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x=-1.0+2.0*i/nx;y=-.80+1.6*j/ny;e=min(1,(1-abs(x))/.06,(.8-abs(y))/.06);z=.006+.012*max(0,noise.noise((x*2.2,y*2.2,1.3)))*min(1,math.hypot(x,y-.62)/.5)+.003*noise.noise((x*7,y*7,2));z=z*e+(1-e)*.003
            if math.hypot(x+.0,y-.17+0)<0:pass
            V.append((x,y,z))
    F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)];o=mesh('blanket',V,F,m,True,loc=(0,-.45,.031));o.rotation_euler[2]=math.radians(3);return o
def basket(loc,rot):
    wk=bpy.data.materials.new('wicker');wk.use_nodes=True;n=N(wk);n.b.inputs['Roughness'].default_value=.85;v=n.co();br=n.n('TexBrick');br.inputs['Scale'].default_value=60;br.inputs['Mortar Size'].default_value=.08;br.inputs['Color1'].default_value=(.36,.22,.09,1);br.inputs['Color2'].default_value=(.28,.16,.06,1);br.inputs['Mortar'].default_value=(.06,.035,.015,1);n.l(v,br.inputs['Vector']);n.l(br.outputs['Color'],n.b.inputs[0]);n.l(n.bump(br.outputs['Fac'],.003,.8),n.b.inputs['Normal'])
    e=link(bpy.data.objects.new('bk',None));O=[box((.46,.30,.24),(0,0,.12),wk,bev=.02),box((.48,.32,.03),(0,0,.255),wk,(0,0,0),.01)]
    O.append(tube(spline([(-.18,0,.26),(-.12,0,.40),(.12,0,.40),(.18,0,.26)],8),[.012]*25,wk,10))
    O.append(box((.30,.25,.01),(.04,.0,.272),blanket().data.materials[0] if 0 else cloth('napk',(.80,.78,.72)),(0,0,.2),.004))
    for o in O:o.parent=e
    e.location=loc;e.rotation_euler[2]=rot
def grill(loc):
    bk=M('enamel',(.012,.012,.013),.3,Coat_Weight=.6);st=M('steel',(.55,.56,.58),.28,Metallic=1);x,y=loc;v,f=ball(.29,32,16)
    mesh('bowl',[(p[0]+x,p[1]+y,max(p[2],-.29)*.85+.72) if p[2]<=0 else (p[0]*.99+x,p[1]*.99+y,.72+p[2]*.62) for p in v],f,bk,True)
    for a in range(3):A=a*2.09;tube([(x+.2*math.cos(A),y+.2*math.sin(A),.55),(x+.30*math.cos(A),y+.30*math.sin(A),0)],[.012,.012],st,8)
    box((.06,.025,.03),(x,y,1.12),M('handle',(.02,.02,.02),.6),bev=.006)
def bench(loc,rot):
    e=link(bpy.data.objects.new('bn',None));wd=wood('slat',(.30,.20,.12),0,.8);ir=M('iron',(.03,.035,.03),.5,Metallic=.6);O=[]
    for k in range(4):O.append(box((1.8,.09,.03),(0,-.2+k*.11,.45),wd,bev=.01))
    for k in range(3):O.append(box((1.8,.09,.03),(0,.22,.62+k*.12),wd,(-.25,0,0),.01))
    for s in(-1,1):O+=[box((.05,.5,.05),(s*.8,0,.42),ir),box((.05,.05,.45),(s*.8,-.2,.22),ir),box((.05,.05,.95),(s*.8,.22,.47),ir)]
    for o in O:o.parent=e
    e.location=loc;e.rotation_euler[2]=rot
def lamp(loc):
    ir=M('iron',(.03,.035,.03),.5,Metallic=.6);x,y=loc;tube([(x,y,0),(x,y,3.6)],[.06,.04],ir,10);box((.24,.24,.32),(x,y,3.75),M('lampg',(.85,.82,.7),.2,Transmission_Weight=.3),bev=.02);box((.34,.34,.05),(x,y,3.94),ir)
def park():
    """a big city park: lawn, paths, a pond, benches, lamps, old trees, people busy at a distance"""
    flat(-330,330,-330,330,.03,lawn());con=wood('walk',(.50,.48,.44),0,.9);r=random.Random(12)
    def path(P,w):
        P=spline(P,10);V=[];F=[]
        for i,p in enumerate(P):
            d=(P[min(i+1,len(P)-1)]-P[max(0,i-1)]).normalized();V+=[(p.x-d.y*w,p.y+d.x*w,.05),(p.x+d.y*w,p.y-d.x*w,.05)]
            if i:k=2*i;F.append((k-2,k-1,k+1,k))
        mesh('path',V,F,con)
    path([(-330,-14,0),(-120,-11,0),(-30,-16,0),(40,-24,0),(150,-12,0),(330,-20,0)],1.5);path([(18,-330,0),(14,-120,0),(26,-40,0),(22,60,0),(10,330,0)],1.5);path([(-200,-300,0),(-120,-150,0),(-60,-60,0),(-40,-16,0)],1.1)
    wt=M('pond',(.010,.035,.040),.05,Specular_IOR_Level=.7);n=N(wt);n.l(n.bump(n.noise(n.co(),3,4),.02,.2),n.b.inputs['Normal'])
    v=[(70+42*math.cos(a)*(1+.12*math.sin(3*a)),-120+26*math.sin(a)*(1+.1*math.cos(2*a)),.07) for a in[2*pi*k/64 for k in range(64)]];mesh('pond',v,[tuple(range(64))],wt)
    mesh('pondedge',[(70+44*math.cos(a)*(1+.12*math.sin(3*a)),-120+28*math.sin(a)*(1+.1*math.cos(2*a)),.055) for a in[2*pi*k/64 for k in range(64)]],[tuple(range(64))],wood('mud',(.20,.17,.12),0,.95))
    for x,y,a in((16.8,-5,1.57),(-6,-14.2,0),(30,-21.5,0),(-60,-12,.1),(26,30,1.6)):bench((x,y,0),a)
    for x,y in((19.5,-8),(-30,-14),(23,20),(60,-17),(-90,-13),(17,-60)):lamp((x,y))
    oak=tree(4,13,(.060,.13,.020),30000,'oak');mp=tree(11,11,(.11,.17,.025),24000,'maple');fr=tree(23,12,(.055,.11,.022),15000,'elm')
    for t,x,y,a,s in((oak,-9,4,.4,1),(mp,7.5,6,2.1,.9),(fr,-14,-9,1,1),(mp,12,-16,4,1),(oak,-24,10,2,1.1),(fr,24,3,.5,1.1),(oak,-4,22,3,1),(mp,-30,-28,1,1),(fr,40,-40,2,1),(oak,30,24,5,.9),(fr,-45,8,2.2,.9),(mp,-18,-48,2,1),(fr,48,10,1,1),(oak,5,-34,1,1),(mp,-58,-35,3,1.1)):LIVE.append((put_tree(t,(x,y,0),a,s)[1],a))
    for i in range(480):
        a=r.uniform(0,6.28);d=r.uniform(50,325)
        x,y=d*math.cos(a),d*math.sin(a)
        if abs(y+14)<5 or abs(x-18)<5 or math.hypot(x-70,y+120)<55:continue
        blobtree(x,y,r.uniform(3.4,6.5),r,r.randrange(3))
    GR=new_objects(grass,(-9.6,9.6,-9.6,8.6),lambda x,y:abs(x)<1.15 and -1.4<y<.5,seed=3)
    # the picnic: blanket, basket, paper the sub came in, a juice box, an apple; Dad at the grill
    blanket();basket((-.78,-.15,.02),.3);mesh('wrap',[(-.13,-.03,.0405),(.13,-.03,.0405),(.15,.34,.0405),(-.11,.36,.0405)],[(0,1,2,3)],M('paper',(.78,.76,.70),.7))
    box((.065,.042,.10),(.55,-.38,.09),paint('juice',(.62,.30,.03)),(0,0,.4),.004);tube([(.56,-.385,.13),(.565,-.39,.18)],[.003,.003],plastic('strawp',(.75,.16,.01)),6)
    ap=mesh('apple',*ball(.04,24,14),M('apple',(.45,.04,.03),.3,Coat_Weight=.5),True,loc=(.40,-.12,.065))
    grill((-2.0,-1.0));D=dad((-1.45,-.52,0),math.radians(128));box((.5,.34,.38),(-2.35,-.35,.21),plastic('cooler',(.05,.22,.45)),(0,0,.4),.02)
    # people far off, each doing something
    dd=D.data
    for x,y,a in((-22,-15,1.2),(-23.2,-15.6,4.0),(35,-27,2.4),(-14,30,.3),(60,-9,3.0)):o=inst(dd,(x,y,0),(0,0,a))
    return GR
# ---------- the sub
SUBS=[];CUT=[]
def crust():
    if 'crust' in lib._LIB:return lib._LIB['crust']
    c=(.27,.105,.02);m=M('crust',c,.55,Coat_Weight=.15,Coat_Roughness=.3);n=N(m);v=n.co();w=n.co('Object');gw=n.n('TexCoord')
    a=n.noise(v,60,10,.72);b=n.noise(v,700,5,.7);fl=n.noise(v,180,3,.6);big=n.noise(v,14,8,.65)
    col=n.ramp(a,(.2,(.13,.045,.010)),(.48,c),(.72,(.40,.18,.04)),(.92,(.55,.31,.09)));bc=n.n('MixRGB');bc.blend_type='MULTIPLY';bc.inputs[0].default_value=1;n.l(col,bc.inputs[1]);n.l(n.ramp(big,(.3,(.72,)*3),(.7,(1.15,)*3)),bc.inputs[2])
    d=n.n('MixRGB');d.inputs[0].default_value=.18;n.l(bc.outputs[0],d.inputs[1]);n.l(n.ramp(fl,(.64,(.0,)*3),(.72,(.90,.84,.72))),d.inputs[2]);d.blend_type='SCREEN';n.l(d.outputs[0],n.b.inputs[0])
    n.l(n.ramp(b,(.3,(.35,)*3),(.7,(.70,)*3)),n.b.inputs['Roughness'])
    # cracks and pores that stay the same size near you however big the bread gets (world space), plus the bread's own
    wc=gw.outputs['Object'];wv=n.n('TexCoord');q=n.noise(wv.outputs['Generated'],2,2)
    ww=n.n('TexVoronoi');ww.inputs['Scale'].default_value=38;ww.feature='DISTANCE_TO_EDGE';tc=n.n('TexCoord');n.l(n.n('NewGeometry').outputs['Position'],ww.inputs['Vector'])
    fine=n.n('TexNoise');fine.inputs['Scale'].default_value=180;fine.inputs['Detail'].default_value=6;n.l(n.n('NewGeometry').outputs['Position'],fine.inputs['Vector'])
    n.l(n.bump(fine.outputs[0],.002,.45,n.bump(ww.outputs['Distance'],.006,.45,n.bump(a,.004,.4,n.bump(b,.0006,.3)))),n.b.inputs['Normal'])
    return m
def crumb():
    if 'crumb' in lib._LIB:return lib._LIB['crumb']
    c=(.66,.55,.36);m=M('crumb',c,.9,Subsurface_Weight=.15,Subsurface_Scale=.004);n=N(m);v=n.co();vo=n.n('TexVoronoi');vo.inputs['Scale'].default_value=900;vo.feature='SMOOTH_F1' if 0 else 'F1';n.l(v,vo.inputs['Vector'])
    vw=n.n('TexVoronoi');vw.inputs['Scale'].default_value=260;n.l(n.n('NewGeometry').outputs['Position'],vw.inputs['Vector'])
    a=n.noise(v,40,6);n.l(n.ramp(a,(.3,(.55,.44,.27)),(.7,(.72,.62,.42))),n.b.inputs[0]);n.l(n.bump(vw.outputs['Distance'],.004,.9,n.bump(vo.outputs['Distance'],.0008,.8)),n.b.inputs['Normal']);return m
def fill(name,c,r=.5,wet=0,trans=0):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,r,Coat_Weight=wet,Subsurface_Weight=trans,Subsurface_Scale=.003);n=N(m);v=n.co();a=n.noise(v,300,6,.7);n.l(n.ramp(a,(.3,dk(c,.78)),(.7,dk(c,1.12))),n.b.inputs[0]);n.l(n.bump(n.noise(v,900,4),.0004,.4),n.b.inputs['Normal']);return m
def sub():
    """the footlong, built at its real size. Layers: bottom roll, ham, cheese, tomato, lettuce, top roll. The cut end is at y=0"""
    import numpy as np
    Y=list(np.concatenate([[0,.0008,.002,.004,.007,.011,.016],np.linspace(.022,plan.L0-.006,46),[plan.L0-.002,plan.L0]]));k=72;O=[]
    def layer(name,mat,prof,cm=None):
        secs=[[prof(2*pi*j/k,y) for j in range(k)] for y in Y];o=loft(secs,mat,name,True)
        if cm:
            o.data.materials.append(cm)
            for p in o.data.polygons:
                if abs(p.normal.y)>.9:p.material_index=1
        O.append(o);return o
    def rr(a,hw,z0,z1,p=4,top=None):
        c,s_=math.cos(a),math.sin(a);x=hw*abs(c)**(2/p)*(1 if c>0 else -1);u=abs(s_)**(2/p)*(1 if s_>0 else -1);return x,z0+(z1-z0)*(.5+.5*u)
    def bot(a,y):x,z=rr(a,.0430+.0006*noise.noise((y*90,1,1)),0,.0225,3.2);return (x,y,max(z,.0))
    def dome(a,y):
        c,s_=math.cos(a),math.sin(a);hw=.0441+.0007*noise.noise((y*70,3,1));e=1-.06*math.exp(-(y/.004)**2)*0
        if s_>=0:x=hw*c;z=.0385+(plan.TALL-.0385+.0004*noise.noise((y*50,c*3,0)))*abs(s_)**.82
        else:x=hw*c*(1-.10*abs(s_)**4);z=.0385-.0015*abs(s_)
        return (x,y,z)
    def slab(hw,z0,z1,wav,fr,ph,p=6):
        def f(a,y):
            x,z=rr(a,1,z0,z1,p);c=math.cos(a);ex=wav*(.5+.5*noise.noise((y*fr,c*2+ph,ph)))+wav*.35*math.sin(y*fr*4+ph);return (x*(hw+ex),y,z)
        return f
    layer('bread_b',crust(),bot,crumb())
    layer('ham',fill('ham',(.62,.25,.22),.45,.2,.15),slab(.0440,.0218,.0262,.0016,60,1.1))
    layer('cheese',fill('cheese',(.80,.52,.06),.35,.1,.2),slab(.0448,.0256,.0286,.0020,45,2.3))
    layer('tomato',fill('tomato',(.55,.05,.03),.18,.6,.2),slab(.0438,.0280,.0338,.0018,120,3.7))
    layer('lettuce',leafm('lettuce',(.20,.42,.06)),slab(.0470,.0330,.0392,.0042,170,5.9,3))
    tb=layer('bread_t',crust(),dome,crumb());cm=crumb()
    # the bites, as cutters: an oval scoop with tooth marks round the rim. Each switches on at its chomp
    v0,f0=ball(1,48,20)
    def cutter(i,x,y,r,dz):
        z=dome(math.asin(min(1,max(-1,1))) if 0 else pi/2,0)[2]
        for a_ in [pi/2]:pass
        xx=max(-.0440,min(.0440,x));zz=.0385+(plan.TALL-.0385)*abs(math.sin(math.acos(max(-1,min(1,xx/.0441)))))**.82
        V=[]
        for p in v0:
            az=math.atan2(p[1],p[0]);t=1+.07*abs(math.sin(az*5))**.6;V.append((x+p[0]*r*t,y+p[1]*r*t*.82,zz+p[2]*dz*(1+.05*math.sin(az*9))+dz*.25))
        o=mesh(f'cut{i}',V,f0,cm,True);o.parent=tb;o.display_type='WIRE';o.hide_render=True;md=tb.modifiers.new(f'b{i}','BOOLEAN');md.object=o;md.operation='DIFFERENCE';md.solver='EXACT';md.show_render=md.show_viewport=False;CUT.append(md);return o
    cutter(1,.0340,.0010,.0150,.0125)
    for k_ in range(2,7):sk=10**(k_-1);cutter(k_,-.22/sk,(.14+.0)/sk,.05/sk,.034/sk)
    for o in O:SUBS.append(o);o.location.z=plan.G0
    return O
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
# ---------- you
def you():
    """legs in three poses (landing, hanging, kicking) as shape keys, arms, and a body that only throws a shadow"""
    red=cloth('sockr',(.52,.035,.03));wh=cloth('sockw',(.70,.68,.62));n=N(red);v=n.co('Generated');w=n.n('TexWave');w.bands_direction='Y';w.inputs['Scale'].default_value=2.6;n.l(v,w.inputs[0]);n.l(n.ramp(w.outputs[0],(.48,(.52,.035,.03)),(.52,(.72,.70,.64))),n.b.inputs[0])
    P={'stand':[((.09,0,-.63),(.105,.085,-.985),(.115,.03,-1.300),0),]*2,'knees':[((.09,-.02,-.68),(.15,.26,-.41),(.14,.40,-.675),2),((.09,-.02,-.68),(.16,.25,-.42),(.15,.39,-.675),-2)],'sit':[((.09,-.02,-.68),(.115,.38,-.72),(.105,.44,-1.04),-28),((.09,-.02,-.68),(.115,.385,-.715),(.110,.47,-1.025),-18)]}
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
    root=link(bpy.data.objects.new('YOU',None));BODY.extend(BD)
    for o in[L,sh]+A+BD:o.parent=root
    return root,L,A
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.05;c.clip_end=3e6;return C
BODY=[]
def pose(t,root,L,A,C,swallow=None):
    """put everything where it is at time t, world metres"""
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw))
    sit=plan.on(t);l=max([plan.lean(t,k) for k in range(6)]);kb=L.data.shape_keys.key_blocks
    if t<plan.CL0:root.location=(0,-.62,plan.EYE);face=0;kb['knees'].value=1;kb['sit'].value=0;ax=-.30
    elif t<plan.CL1-.12:
        u=plan.es((t-plan.CL0)/(plan.CL1-plan.CL0-.12));root.location=(x,y-.05,z);face=yw;kb['knees'].value=1-plan.es((t-plan.CL0)/.3);kb['sit'].value=plan.es((t-plan.CL1+.5)/.38);ax=-.15
    else:root.location=(0,plan.SEATY,plan.top(t)+plan.EYE);tw=0;face=180+.25*(yw-180)*(1-l)*(1-tw)+tw*(yw-180);kb['knees'].value=tw;kb['sit'].value=1-tw;ax=-.62+.3*tw
    root.rotation_euler=(.03*math.sin(t*1.3),.02*math.sin(t*1.7),math.radians(face))
    for s,o in zip((-1,1),A):o.rotation_euler=(ax+.04*math.sin(t*1.9+s),.03*math.sin(t*1.4+s*2),0)
    hide=l>.25
    for o in BODY+A+[L]:o.visible_camera=o.visible_shadow=not hide
    sc=plan.s(t)
    for o in SUBS:o.scale=(sc,sc,sc)
    n,_=plan.bite(t)
    for i,md in enumerate(CUT):md.show_render=md.show_viewport=n>=i+1
    for i,(o,a) in enumerate(LIVE):o.rotation_euler=(.0045*math.sin(t*1.5+i),.0045*math.sin(t*1.1+2*i),a+.004*math.sin(t*2.1+i))
    D=bpy.data.objects.get('Dad')
    if D:D.rotation_euler=(.012+.014*math.sin(t*2.6),.012*math.sin(t*1.3),math.radians(128)+.05*math.sin(t*.9)+.02*math.sin(t*3.3))
    if swallow:
        hw=sc*plan.WIDE*.5*.97;ln=sc*plan.L0
        for o,(ox,oy) in swallow:o.hide_render=abs(ox)<hw and -.3<oy<ln
