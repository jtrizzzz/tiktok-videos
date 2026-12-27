"""the beach, the castle, the coast and the town behind it, and you"""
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
# ---------- the beach
def sandm():
    """dry sand inland, wet and darker towards the water: grains in world space so they stay fine however close you get"""
    if 'sand' in lib._LIB:return lib._LIB['sand']
    m=M('sand',(.50,.42,.29),.92);n=N(m);v=n.co();sp=n.n('SeparateXYZ');n.l(v,sp.inputs[0])
    a=n.noise(v,.6,8,.7);b=n.noise(v,9,6,.7);dry=n.ramp(a,(.25,(.40,.33,.22)),(.55,(.52,.44,.30)),(.85,(.60,.52,.37)))
    wet=n.ramp(b,(.3,(.17,.14,.095)),(.7,(.23,.19,.13)))
    wm=n.n('MapRange');wm.interpolation_type='SMOOTHSTEP';n.l(sp.outputs['Y'],wm.inputs[0]);wm.inputs[1].default_value=.5;wm.inputs[2].default_value=1.6
    jg=n.n('Math');jg.operation='MULTIPLY_ADD';n.l(n.noise(v,1.3,4),jg.inputs[0]);jg.inputs[1].default_value=.5;n.l(wm.outputs[0],jg.inputs[2])
    x=n.n('MixRGB');n.l(jg.outputs[0],x.inputs[0]);n.l(dry,x.inputs[1]);n.l(wet,x.inputs[2])
    gp=n.n('NewGeometry');gr=n.n('TexNoise');gr.inputs['Scale'].default_value=650;gr.inputs['Detail'].default_value=3;n.l(gp.outputs['Position'],gr.inputs['Vector'])
    sp2=n.n('MixRGB');sp2.blend_type='MULTIPLY';sp2.inputs[0].default_value=.5;n.l(x.outputs[0],sp2.inputs[1]);n.l(n.ramp(gr.outputs[0],(.3,(.7,)*3),(.7,(1.3,)*3)),sp2.inputs[2]);n.l(sp2.outputs[0],n.b.inputs[0])
    n.l(n.ramp(jg.outputs[0],(.3,(.92,)*3),(.9,(.52,)*3)),n.b.inputs['Roughness'])
    wv=n.n('TexWave');wv.bands_direction='Y';wv.inputs['Scale'].default_value=.35;wv.inputs['Distortion'].default_value=6;wv.inputs['Detail'].default_value=3;n.l(v,wv.inputs[0])
    n.l(n.bump(gr.outputs[0],.0006,.5,n.bump(wv.outputs[0],.012,.25,n.bump(b,.02,.3))),n.b.inputs['Normal']);return m
def seam():
    w=M('sea',(.010,.040,.055),.05,Specular_IOR_Level=.6);n=N(w);v=n.co();sp=n.n('SeparateXYZ');n.l(v,sp.inputs[0])
    d=n.n('MapRange');n.l(sp.outputs['Y'],d.inputs[0]);d.inputs[1].default_value=4;d.inputs[2].default_value=420
    col=n.ramp(d.outputs[0],(0,(.10,.30,.27)),(.06,(.05,.20,.21)),(.35,(.015,.075,.09)),(1,(.008,.034,.05)))
    # foam: lines of surf near the shore, lace at the edge of the swash
    wv=n.n('TexWave');wv.bands_direction='Y';wv.inputs['Scale'].default_value=.011;wv.inputs['Distortion'].default_value=9;wv.inputs['Detail'].default_value=4;wv.inputs['Detail Scale'].default_value=1.2;n.l(v,wv.inputs[0])
    fl=n.ramp(wv.outputs[0],(.86,(0,)*3),(.97,(1,)*3));nm=n.n('MapRange');n.l(sp.outputs['Y'],nm.inputs[0]);nm.inputs[1].default_value=70;nm.inputs[2].default_value=4;br=n.noise(v,.4,6,.7);bk=n.n('Math');bk.operation='MULTIPLY';n.l(fl,bk.inputs[0]);n.l(nm.outputs[0],bk.inputs[1]);bk2=n.n('Math');bk2.operation='MULTIPLY';n.l(bk.outputs[0],bk2.inputs[0]);n.l(n.ramp(br,(.42,(0,)*3),(.6,(1,)*3)),bk2.inputs[1])
    ed=n.n('MapRange');ed.interpolation_type='SMOOTHSTEP';n.l(sp.outputs['Y'],ed.inputs[0]);ed.inputs[1].default_value=5.2;ed.inputs[2].default_value=3.7;lace=n.n('Math');lace.operation='MULTIPLY';n.l(ed.outputs[0],lace.inputs[0]);n.l(n.ramp(n.noise(v,3,6,.7),(.35,(.2,)*3),(.65,(1,)*3)),lace.inputs[1])
    fo=n.n('Math');fo.operation='MAXIMUM';n.l(bk2.outputs[0],fo.inputs[0]);n.l(lace.outputs[0],fo.inputs[1])
    x=n.n('MixRGB');n.l(fo.outputs[0],x.inputs[0]);n.l(col,x.inputs[1]);x.inputs[2].default_value=(.80,.82,.80,1);n.l(x.outputs[0],n.b.inputs[0]);n.l(n.ramp(fo.outputs[0],(0,(.04,)*3),(1,(.8,)*3)),n.b.inputs['Roughness'])
    n.l(n.bump(n.noise(v,.9,5,.6),.25,.25,n.bump(n.noise(v,.05,4,.6),3,.35)),n.b.inputs['Normal']);return w
def coast():
    """the sand from the dunes to the water, and the sea out to the horizon"""
    sd=sandm();xs=[-6e5]+[float(x) for x in range(-90000,90001,500)]+[6e5]
    V=[];F=[];S_=[]
    for i,x in enumerate(xs):
        y=SHORE(x);V+=[(x,y,-.022),(x,6e5,-.022)];S_+=[(x,-118 if abs(x)<4000 else -400,-.045),(x,y+6,-.045)]
    for i in range(len(xs)-1):F.append((2*i,2*i+1,2*i+3,2*i+2))
    mesh('sea',V,[(f[0],f[3],f[2],f[1]) for f in F],seam());mesh('beach',S_,[(f[0],f[3],f[2],f[1]) for f in F],sd)
    # near you the sand is a real surface: ripples, dips, footprints
    nx,ny=90,90;V=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x=-9+18*i/nx;y=-10+14*j/ny;z=.012*noise.noise((x*.9,y*.9,3))+.004*noise.noise((x*4,y*4,1))-.03*max(0,(y-.6)/3.4)
            for fx,fy in((-1.2,-2.4),(-.9,-1.6),(-1.25,-.9),(-.85,-.1),(.4,-1.9),(.7,-1.1),(.35,-.5)):
                d=math.hypot((x-fx)/.045,(y-fy)/.11);z-=.012*max(0,1-d*d)
            V.append((x,y,z))
    F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)];o=mesh('sandnear',V,F,sd,True);o.modifiers.new('s','SUBSURF').render_levels=1
def towel(loc,rot,c1,c2,w=.9,l=1.8,seed=0):
    m=bpy.data.materials.new('towel%d'%seed);m.use_nodes=True;n=N(m);n.b.inputs['Roughness'].default_value=.95;n.b.inputs['Sheen Weight'].default_value=.6;v=n.co();wv=n.n('TexWave');wv.bands_direction='Y';wv.inputs['Scale'].default_value=1.4;n.l(v,wv.inputs[0]);n.l(n.ramp(wv.outputs[0],(.5,(*c1,1)),(.52,(*c2,1))),n.b.inputs[0]);n.t.nodes[-1].color_ramp.interpolation='CONSTANT';n.l(n.bump(n.noise(v,500,3),.001,.7),n.b.inputs['Normal'])
    nx,ny=16,30;V=[(-w/2+w*i/nx,-l/2+l*j/ny,.008+.006*max(0,noise.noise((i*.4+seed,j*.3,1)))) for j in range(ny+1) for i in range(nx+1)];F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)];o=mesh('towel',V,F,m,True,loc=loc);o.rotation_euler[2]=rot;return o
def umbrella(loc,c1,c2,tilt=(0,0),seed=0):
    e=link(bpy.data.objects.new('um',None));O=[];pole=M('pole',(.75,.74,.70),.3,Metallic=.5);a=cloth('can%d'%seed,c1);b=cloth('canb%d'%seed,c2)
    O.append(tube([(0,0,-.25),(0,0,2.25)],[.022,.018],pole,10));k=8;R_=1.05
    for i in range(k):
        a0,a1=2*pi*i/k,2*pi*(i+1)/k;P=[(0,0,2.30)]
        for j in range(7):q=a0+(a1-a0)*j/6;P.append((R_*math.cos(q),R_*math.sin(q),1.92-.05*math.sin(pi*j/6)*-1))
        o=mesh('pan',P,[(0,j,j+1) for j in range(1,7)],a if i%2 else b,True);O.append(o)
    for o in O:o.parent=e
    e.location=loc;e.rotation_euler=(tilt[0],tilt[1],seed);return e
def palmdata(seed=1,H=9):
    r=random.Random(seed);bk=bpy.data.materials.new('palmbark');bk.use_nodes=True;n=N(bk);n.b.inputs['Roughness'].default_value=.9;v=n.co();wv=n.n('TexWave');wv.bands_direction='Z';wv.inputs['Scale'].default_value=4.5;wv.inputs['Distortion'].default_value=1.5;n.l(v,wv.inputs[0]);n.l(n.ramp(wv.outputs[0],(.2,(.13,.11,.08)),(.8,(.30,.26,.20))),n.b.inputs[0]);n.l(n.bump(wv.outputs[0],.03,.8),n.b.inputs['Normal'])
    lean=r.uniform(.4,1.2);P=[(lean*(t*t),0,H*t) for t in [i/10 for i in range(11)]];o_=tube(P,[.24-.08*i/10 for i in range(11)],bk,12,lambda i,a:.03*math.sin(i*9),'palmw');w=o_.data;bpy.data.objects.remove(o_)
    lm=leafm('frond',(.10,.20,.04));v=[];f=[];top=Vector(P[-1])
    for k in range(14):
        az=2*pi*k/14+r.uniform(-.2,.2);el=r.uniform(.1,.7);L=r.uniform(2.6,3.4);d=Vector((math.cos(az),math.sin(az),0))
        for j in range(16):
            t=j/16;q=top+d*L*t*math.cos(el)+Vector((0,0,L*t*math.sin(el)-1.4*L*t*t*.6));q2=top+d*L*(t+1/16)*math.cos(el)+Vector((0,0,L*(t+1/16)*math.sin(el)-1.4*L*(t+1/16)**2*.6))
            side=d.cross(Vector((0,0,1)));ll=.75*math.sin(pi*min(1,t*1.1+.05))
            for sgn in(-1,1):b=len(v);v+=[q,q2,q2*.5+q*.5+side*sgn*ll+Vector((0,0,-.25*ll))];f.append((b,b+1,b+2))
    lf=mesh('palml',v,f,lm,False,True).data;nut=M('nut',(.20,.12,.04),.6);cs=[]
    return w,lf
def boardwalk(x,y0,y1):
    wd=wood('deck',(.30,.21,.14),1);n=int((y1-y0)/.16)
    for i in range(n):box((1.6,.14,.04),(x,y0+i*.16,.35+.25*max(0,min(1,(i*.16-6)/4))*0),wd,bev=.004)
    for yy in range(int(y0),int(y1),2):
        for s in(-1,1):box((.08,.08,1.2),(x+s*.84,yy,.5),wd,bev=.004)
    for s in(-1,1):box((.06,y1-y0,.08),(x+s*.84,(y0+y1)/2,1.05),wd,bev=.004)
def lifeguard(loc,rot):
    e=link(bpy.data.objects.new('lg',None));pt=paint('lgpaint',(.75,.55,.10));wd=wood('lgwood',(.45,.40,.33),2);gl=M('glass',(.02,.03,.04),.04);O=[]
    for sx in(-1,1):
        for sy in(-1,1):O.append(box((.14,.14,2.1),(sx*1.0,sy*1.0,1.05),wd))
    O.append(box((2.6,2.6,.12),(0,0,2.15),wd));O.append(box((2.3,2.1,1.9),(0,.15,3.15),pt))
    for x in(-.6,.6):O.append(box((.8,.04,.7),(x,-.92,3.4),gl,bev=0))
    O.append(mesh('lgroof',[(-1.5,-1.4,4.1),(1.5,-1.4,4.1),(1.5,1.6,4.1),(-1.5,1.6,4.1),(0,.1,4.8)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],paint('lgroof',(.55,.08,.05))))
    for i in range(9):O.append(box((1.0,.32,.05),(0,-1.6-i*.32,2.0-i*.23),wd,(0.62,0,0),.004))
    O.append(tube([(1.3,-1.3,2.2),(1.3,-1.3,5.4)],[.03,.025],M('pole',(.75,.74,.70),.3,Metallic=.5),8));O.append(mesh('flag',[(1.3,-1.3,5.35),(1.3,-1.3,4.85),(1.3,-2.1,5.12)],[(0,1,2)],cloth('flagr',(.55,.03,.02))))
    for o in O:o.parent=e
    e.location=loc;e.rotation_euler[2]=rot;return e
def pier(x,y0,y1):
    """a fishing pier on posts, built in 12 m pieces so the castle can swallow it bit by bit"""
    wd=wood('pierdeck',(.32,.27,.21),0);pw=wood('pierpost',(.20,.17,.13),2);rl=paint('rail',(.72,.70,.64));y=y0
    while y<y1:
        b=set(S().objects);L=min(12,y1-y)
        for i in range(int(L/.4)):box((6,.36,.08),(x,y+i*.4+.2,3.9),wd,bev=0)
        for yy in(y+.2,y+6.2):
            if yy>y+L:continue
            for s in(-1,1):box((.32,.32,6),(x+s*2.8,yy,1.0),pw,bev=0);box((.10,.10,1.1),(x+s*2.9,yy,4.5),rl,bev=0)
            box((5.8,.25,.25),(x,yy,3.6),pw,bev=0)
        for s in(-1,1):box((.08,L,.10),(x+s*2.9,y+L/2,5.0),rl,bev=0);box((.06,L,.06),(x+s*2.9,y+L/2,4.5),rl,bev=0)
        join([o for o in S().objects if o not in b and not o.parent],'pier');y+=12
    b=set(S().objects);box((10,8,3.2),(x,y1+3,5.5),paint('bait',(.62,.75,.78)),bev=0);mesh('baitroof',[(x-5.6,y1-1.6,7.1),(x+5.6,y1-1.6,7.1),(x+5.6,y1+7.6,7.1),(x-5.6,y1+7.6,7.1),(x,y1+3,8.6)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],paint('baitr',(.62,.60,.56)));box((11,10,.1),(x,y1+3,3.9),wd,bev=0)
    for s in(-1,1):
        for q in(-1,1):box((.32,.32,6),(x+s*4.8,y1+3+q*4.6,1.0),pw,bev=0)
    join([o for o in S().objects if o not in b and not o.parent],'pierend')
def people():
    """families on the sand, each with an umbrella or a towel and something to do"""
    r=random.Random(3);cols=[((.70,.08,.06),(.85,.82,.74)),((.05,.25,.55),(.85,.82,.74)),((.85,.55,.05),(.10,.45,.40)),((.15,.45,.20),(.90,.88,.80)),((.55,.10,.40),(.90,.85,.30))]
    spots=[(7,-6.5),(-9,-5.5),(15,-11),(-17,-12),(25,-6),(-27,-9),(36,-13),(-40,-7),(48,-9),(-55,-12),(62,-6),(-70,-11),(80,-10),(-88,-7),(100,-12),(-110,-9),(125,-7)]
    D=bpy.data.objects.get('Dad')
    for i,(x,y) in enumerate(spots):
        c1,c2=cols[i%5];umbrella((x+r.uniform(-.5,.5),y+r.uniform(-.5,.5),0),c1,c2,(r.gauss(0,.08),r.gauss(0,.08)),i);towel((x+1.2,y-.3,0),r.uniform(-.4,.4),c2,c1,seed=i)
        if D and r.random()<.6:inst(D.data,(x+r.uniform(-2,2),y+r.uniform(-2.5,-1),0),(0,0,r.uniform(0,6.28)),r.uniform(.78,1))
    for x,y in((4,1.8),(-6,2.3),(11,2.6),(-14,3.1),(20,1.5)):
        if D:inst(D.data,(x,y,-.25),(0,0,r.uniform(0,6.28)),r.uniform(.75,.95))
    bb=bpy.data.materials.new('ball');bb.use_nodes=True;n=N(bb);n.b.inputs['Roughness'].default_value=.3;v=n.co();g=n.n('TexGradient');g.gradient_type='RADIAL';n.l(v,g.inputs[0]);n.l(n.ramp(g.outputs[0],(0,(.75,.05,.03)),(.17,(.85,.80,.70)),(.34,(.05,.25,.65)),(.5,(.85,.70,.05)),(.67,(.85,.80,.70)),(.84,(.10,.50,.20))),n.b.inputs[0]);n.t.nodes[-1].color_ramp.interpolation='CONSTANT';mesh('ball',*ball(.20,24,14),bb,True,loc=(-3.4,-6.0,.2))
def shells():
    r=random.Random(8);sh=[M('shell%d'%i,c,.45,Subsurface_Weight=.1) for i,c in enumerate(((.78,.70,.60),(.70,.50,.40),(.82,.80,.76)))];v0,f0=ball(1,10,6)
    for i in range(70):
        x,y=r.uniform(-6,6),r.uniform(-5,3.2);s=r.uniform(.006,.016)
        if abs(x)<.25 and -.5<y<.6:continue
        o=mesh('shell',[(p[0]*s,p[1]*s*1.2,max(p[2],0)*s*.5) for p in v0],f0,r.choice(sh),True,loc=(x,y,.008));o.rotation_euler[2]=r.uniform(0,6)
def kit():
    """your bucket, the shovel, Dad's towel and cooler"""
    rp=plastic('bucket',(.62,.06,.03));v=[];k=40
    o=loft([[((.075+.012*t)*math.cos(2*pi*j/k),(.075+.012*t)*math.sin(2*pi*j/k),.14*t) for j in range(k)] for t in(0,.04,.96,1)],rp,'bucket',False);o.modifiers.new('s','SOLIDIFY').thickness=.003;o.location=(.42,-.22,.0);o.rotation_euler=(0,1.62,.4)
    yp=plastic('shovel',(.95,.62,.03));box((.012,.18,.012),(-.36,-.30,.012),yp,(0,0,.5),.004);box((.09,.10,.006),(-.40,-.21,.008),yp,(0,.0,.5),.003)
    towel((-1.3,-3.9,0),.25,(.10,.35,.60),(.85,.82,.74),.95,1.85,11);box((.48,.32,.36),(-.55,-3.6,.18),plastic('cooler',(.05,.22,.45)),(0,0,.3),.02);box((.50,.34,.04),(-.55,-3.6,.37),plastic('coolid',(.85,.85,.82)),(0,0,.3),.01)
    for s in(-1,1):box((.10,.26,.015),(-.05+s*.07,-4.3,.008),plastic('flip',(.05,.45,.55)),(0,0,.2*s),.005)
def hotels():
    """pastel hotels along the beach road, palms, the road and the dunes with a crossover"""
    r=random.Random(17);pas=[(.78,.62,.52),(.62,.74,.72),(.80,.74,.58),(.70,.70,.68),(.74,.58,.62),(.55,.66,.74)];rt=M('rooft',(.30,.29,.28),.95);bal=paint('balc',(.80,.80,.77));pool=M('pool',(.02,.30,.40),.06);con=wood('walk',(.50,.48,.44),0,.9);asp=wood('asphalt2',(.085,.085,.088),0,.9)
    flat(-6e3,6e3,-136,-118,.03,asp);flat(-6e3,6e3,-118,-114,.05,con);flat(-6e3,6e3,-140,-136,.05,con)
    for k in range(-60,60):flat(k*6,k*6+3,-127.06,-126.94,.035,paint('mark',(.72,.70,.62)))
    x=-1200
    while x<1200:
        w=r.uniform(26,52);d=r.uniform(18,30);hh=r.choice([12,15,21,27,33,45,60]);c=r.randrange(6);X=x+w/2;Y=-146-d/2
        box((w,d,hh),(X,Y,hh/2),tower_mat(10+c,pas[c]),bev=0);box((w-1,d-1,.5),(X,Y,hh+.25),rt,bev=0)
        if hh<34:
            for z in range(1,int(hh/3)):box((w*.92,1.4,.15),(X,Y+d/2+.7,z*3),bal,bev=0)
        if r.random()<.5:flat(X-8,X+8,-112,-104,.06,con);flat(X-6,X+6,-110.5,-105.5,.09,pool)
        x+=w+r.uniform(8,22)
    pd=[palmdata(s,r.uniform(8,11)) for s in(1,2,3)]
    for xx in range(-600,601,14):
        for yy in(-116.5,-138.5):
            q=put_tree(r.choice(pd),(xx+r.uniform(-2,2),yy,0),r.uniform(0,6.28),r.uniform(.85,1.15));LIVE.append((q[1],q[1].rotation_euler[2]))
    for xx in(-3.5,9,-14):q=put_tree(pd[int(abs(xx))%3],(xx,-96+abs(xx)*.3,0),xx,1);LIVE.append((q[1],xx))
    boardwalk(1.5,-113,-92)
    so=leafm('seaoat',(.30,.30,.14));v=[];f=[]
    for i in range(60):
        a=r.uniform(0,6.28);d_=r.uniform(0,.25);H_=r.uniform(.4,.9);p=(d_*math.cos(a),d_*math.sin(a));b=len(v);v+=[(p[0]-.01,p[1],0),(p[0]+.01,p[1],0),(p[0]+math.cos(a)*.25,p[1]+math.sin(a)*.25,H_)];f.append((b,b+1,b+2))
    sd=mesh('oat',v,f,so,False,True).data;mesh('dune',[(-6e3,-114,0),(6e3,-114,0),(6e3,-96,0),(-6e3,-96,0)],[(0,1,2,3)],sandm()).location.z=.25
    for i in range(900):
        xx=r.uniform(-500,500);yy=r.uniform(-113,-95)
        if abs(xx-1.5)<1.5:continue
        inst(sd,(xx,yy,.25),(0,0,r.uniform(0,6)),r.uniform(.8,1.4))
def town():
    B=[]
    for s in range(4):o=join(new_objects(block,40+s),f'blk{s}',True);B.append(o.data)
    r=random.Random(9);asp=wood('asphalt2',(.085,.085,.088),0,.9);flat(-4500,4500,-3700,-180,.0,asp)
    for i in range(-25,26):
        for j in range(-41,-1):
            fl=r.random()<.5;inst(r.choice(B),(i*176-(20 if fl else 0),j*87+(9 if fl else 0)-60,0),(0,0,pi if fl else 0))
def landscape():
    """fields, woods, lakes and swamp out to the horizon"""
    m=M('land',(.1,.15,.05),.95);n=N(m);v=n.co();vo=n.n('TexVoronoi');vo.distance='CHEBYCHEV';vo.inputs['Scale'].default_value=1/420;w=n.n('Mapping');w.inputs['Rotation'].default_value[2]=.35;n.l(v,w.inputs[0]);n.l(w.outputs[0],vo.inputs['Vector']);sp=n.n('SeparateColor');n.l(vo.outputs['Color'],sp.inputs[0])
    fc=n.ramp(sp.outputs[0],(.0,(.060,.105,.022)),(.18,(.20,.19,.065)),(.34,(.085,.14,.030)),(.5,(.24,.20,.10)),(.66,(.11,.155,.035)),(.8,(.16,.115,.07)),(.95,(.07,.12,.028)));n.t.nodes[-1].color_ramp.interpolation='CONSTANT'
    fine=n.noise(v,.02,8,.75);x=n.n('MixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.7;n.l(fc,x.inputs[1]);n.l(n.ramp(fine,(.3,(.5,)*3),(.7,(1.35,)*3)),x.inputs[2])
    wd=n.noise(v,.0011,7,.62);tx=n.noise(v,.09,5,.8);wc=n.ramp(tx,(.3,(.014,.030,.008)),(.7,(.055,.095,.024)));y=n.n('MixRGB');n.l(n.ramp(wd,(.50,(0,)*3),(.53,(1,)*3)),y.inputs[0]);n.l(x.outputs[0],y.inputs[1]);n.l(wc,y.inputs[2])
    lk=n.noise(v,.00025,6,.6);z=n.n('MixRGB');n.l(n.ramp(lk,(.66,(0,)*3),(.67,(1,)*3)),z.inputs[0]);n.l(y.outputs[0],z.inputs[1]);z.inputs[2].default_value=(.012,.035,.045,1);n.l(z.outputs[0],n.b.inputs[0]);n.l(n.bump(tx,4,.8),n.b.inputs['Normal'])
    mesh('land',[(-6e5,-6e5,-.35),(6e5,-6e5,-.35),(6e5,6e5,-.35),(-6e5,6e5,-.35)],[(0,1,2,3)],m)
    r=random.Random(21);wd=[]
    for k in range(3):
        b=set(S().objects)
        for i in range(70):a=r.uniform(0,6.28);d=60*math.sqrt(r.random());blobtree(d*math.cos(a)*1.3,d*math.sin(a)*.8,r.uniform(4,7),r,r.randrange(3))
        wd.append(join([o for o in S().objects if o not in b],f'wd{k}',True).data)
    for i in range(260):
        x=r.uniform(-9000,9000);y=r.uniform(-9000,-3800)
        inst(r.choice(wd),(x,y,0),(0,0,r.uniform(0,6)),r.uniform(1,1.8))
def jet():
    """an airliner at 35,000 ft with its contrail, for pat five"""
    w=M('jetw',(.80,.80,.80),.3,Metallic=.3);o=[tube([(-19,0,0),(-15,0,.2),(15,0,.2),(19,0,0)],[.4,2,2,.5],w,12)]
    o.append(mesh('wing',[(-3,0,0),(4,0,0),(-6,-18,0),(-4,-18,0),(-6,18,0),(-4,18,0)],[(0,1,3,2),(1,0,4,5)],w));o.append(mesh('tail',[(-18,0,0),(-14,0,0),(-19,0,6)],[(0,1,2)],w))
    e=join(o,'jet');tr=bpy.data.materials.new('trail');tr.use_nodes=True;n=N(tr);n.b.inputs['Base Color'].default_value=(.95,.95,.96,1);n.b.inputs['Roughness'].default_value=1;lw=n.n('LayerWeight');lw.inputs[0].default_value=.6;n.l(n.ramp(lw.outputs['Facing'],(0,(.85,)*3),(1,(0,)*3)),n.b.inputs['Alpha'])
    c=tube([(-22-k*600,0,0) for k in range(31)],[3+k*1.4 for k in range(31)],tr,12,None,'trail');c.parent=e;JET.append(e);return e
# ---------- the castle
SUBS=[];CUT=[]
def castlem():
    """packed wet sand: darker low down, drying pale at the top, bucket rings, grains that stay fine near you"""
    if 'castle' in lib._LIB:return lib._LIB['castle']
    m=M('castle',(.30,.22,.13),.88);n=N(m);v=n.co();sp=n.n('SeparateXYZ');n.l(v,sp.inputs[0])
    a=n.noise(v,90,8,.7);dr=n.n('MapRange');dr.interpolation_type='SMOOTHSTEP';n.l(sp.outputs['Z'],dr.inputs[0]);dr.inputs[1].default_value=.02;dr.inputs[2].default_value=.14
    j=n.n('Math');j.operation='MULTIPLY_ADD';n.l(a,j.inputs[0]);j.inputs[1].default_value=.6;n.l(dr.outputs[0],j.inputs[2])
    col=n.ramp(j.outputs[0],(.2,(.15,.105,.06)),(.55,(.25,.18,.11)),(.95,(.40,.31,.20)))
    gp=n.n('NewGeometry');gr=n.n('TexNoise');gr.inputs['Scale'].default_value=650;gr.inputs['Detail'].default_value=3;n.l(gp.outputs['Position'],gr.inputs['Vector'])
    gw=n.n('TexVoronoi');gw.inputs['Scale'].default_value=24;gw.feature='DISTANCE_TO_EDGE';n.l(gp.outputs['Position'],gw.inputs['Vector'])
    mm=n.n('MixRGB');mm.blend_type='MULTIPLY';mm.inputs[0].default_value=.45;n.l(col,mm.inputs[1]);n.l(n.ramp(gr.outputs[0],(.3,(.7,)*3),(.7,(1.3,)*3)),mm.inputs[2]);n.l(mm.outputs[0],n.b.inputs[0])
    n.l(n.ramp(j.outputs[0],(.2,(.55,)*3),(.9,(.95,)*3)),n.b.inputs['Roughness'])
    rg=n.n('TexWave');rg.bands_direction='Z';rg.inputs['Scale'].default_value=48;rg.inputs['Distortion'].default_value=1.2;rg.inputs['Detail'].default_value=2;n.l(v,rg.inputs[0])
    big=n.noise(v,140,9,.7)
    n.l(n.bump(gr.outputs[0],.0008,.45,n.bump(gw.outputs['Distance'],.004,.35,n.bump(big,.0012,.6,n.bump(rg.outputs[0],.0006,.25)))),n.b.inputs['Normal']);lib._LIB['castle']=m;return m
def castle():
    """the 6 inch castle, built at its real size, foot of the stairs at the origin, lying out to sea along +y"""
    import numpy as np
    m=castlem();O=[];nz=lambda *p:noise.noise(p)
    def tower(cx,cy,r,h,mer=True,name='tw',gap=None):
        k=64;rings=[]
        for z in np.linspace(0,h,24):
            rr=r*(1.06-.08*z/h)*(1+.035*abs(math.sin(z/h*pi*5))**3)
            rings.append([(cx+rr*(1+.03*nz(math.cos(a)*3+cx*40,math.sin(a)*3,z*60))*math.cos(a),cy+rr*(1+.03*nz(math.cos(a)*3+cx*40,math.sin(a)*3,z*60))*math.sin(a),z) for a in[2*pi*j/k for j in range(k)]])
        O.append(loft(rings,m,name,True));tp=rings[-1];O.append(mesh(name+'cap',[(cx,cy,h+.00025)]+[(cx+(p[0]-cx)*1.0,cy+(p[1]-cy)*1.0,h+.00025) for p in tp],[(0,1+j,1+(j+1)%k) for j in range(k)],m,False))
        if mer:
            nm=8;hm=r*.17;th=r*.22
            for i in range(nm):
                a0=2*pi*i/nm+pi/nm
                if gap is not None and abs(((a0-gap+pi)%(2*pi))-pi)<pi/nm+.01:continue
                arc=[a0-pi/nm*.55+pi/nm*1.1*q/6 for q in range(7)];ro=r*.98;ri=r*.98-th;V=[]
                for zz in(h-.002,h+hm*(1+.08*nz(i,1,0))):V+=[(cx+R_*math.cos(a),cy+R_*math.sin(a),zz) for R_ in(ro,ri) for a in arc]
                n7=7;F=[]
                for q in range(6):
                    for (A,B) in((0,n7),(n7*2,n7*3)):F.append((A+q,A+q+1,B+q+1,B+q)) if 0 else None
                F=[(q,q+1,q+15,q+14) for q in range(6)]+[(q+7,q+21,q+22,q+8) for q in range(6)]+[(q+14,q+15,q+22,q+21) for q in range(6)]+[(0,14,21,7),(6,20,27,13)]
                ob=mesh('mer',V,F,m,True);s_=ob.modifiers.new('b','BEVEL');s_.width=r*.03;s_.segments=2;O.append(ob)
    def wall(a,b,hgt,th):
        A,B=Vector(a),Vector(b);L=(B-A).length;an=math.atan2(B.y-A.y,B.x-A.x);c=(A+B)/2;O.append(box((L,th,hgt),(c.x,c.y,hgt/2),m,(0,0,an),bev=th*.15))
        n_=int(L/(th*2.2))
        for i in range(n_):
            if i%2==0:p=A.lerp(B,(i+.5)/n_);O.append(box((L/n_*.9,th*1.02,th*.8),(p.x,p.y,hgt+th*.35),m,(0,0,an),bev=th*.15))
    # base: a low mound the whole castle stands on
    k=72;rings=[]
    for z,g in((-.03,1.0),(0,.985),(.010,.96),(.016,.93),(.018,.88)):
        rings.append([((.13*g)*(abs(math.cos(a))**.25)*(1 if math.cos(a)>0 else -1),.16+(.15*g)*(abs(math.sin(a))**.25)*(1 if math.sin(a)>0 else -1),z) for a in[2*pi*j/k for j in range(k)]])
    O.append(loft(rings,m,'base',True))
    tower(0,plan.YC,plan.R,plan.H0,True,'main',gap=-pi/2)
    for sx in(-1,1):tower(sx*.10,.245,.032,.085,True,'side');tower(sx*.10,.045,.026,.062,True,'front');wall((sx*.10,.045),(sx*.10,.245),.045,.016);wall((sx*.068,.215),(sx*.10,.245),.058,.016)
    wall((-.10,.012),(-.03,.012),.032,.012);wall((.03,.012),(.10,.012),.032,.012)
    rise=plan.H0/10;run=plan.Y0/10
    for i in range(10):O.append(box((.05,plan.Y0+.012-i*run,rise*(i+1)),(0,(i*run+plan.Y0+.012)/2,rise*(i+1)/2),m,bev=.0012))
    # shells pressed in, and a flag on a stick
    sh=M('shell1',(.70,.50,.40),.45,Subsurface_Weight=.1);v0,f0=ball(1,10,6)
    for a,z in((-1.2,.05),(-2.0,.10),(-.9,.12),(-2.4,.035)):
        x=plan.R*1.04*math.cos(a);y=plan.YC+plan.R*1.04*math.sin(a);o=mesh('cshell',[(p[0]*.006,p[1]*.007,p[2]*.003) for p in v0],f0,sh,True,loc=(x,y,z));o.rotation_euler=(pi/2,0,a+pi/2);O.append(o)
    st=wood('stick',(.55,.42,.25),2);O.append(box((.002,.002,.07),(-.10,.245,.085+.035),st,bev=0));O.append(mesh('flagp',[(-.10,.245,.15),(-.10,.245,.125),(-.10,.285,.1375)],[(0,1,2)],cloth('flagc',(.70,.06,.04))))
    o=join(O,'castle');SUBS.append(o);return [o]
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
    pl=cloth('tee',(.32,.50,.52))
    L=link(bpy.data.objects.new('dl',None));L.scale=(k,)*3;L.parent=e
    for s in(-1,1):
        b=set(S().objects);bleg((s*.075,0,.66),(s*.095,.035+.03*s,.37),(s*.10,-.01+.05*s,.075),s,cloth('trunks',(.55,.20,.04)),.48);sockfoot((s*.10,-.055+.05*s,.0),(0,0,-s*.12),s,skin(),skin())
        for o in set(S().objects)-b:
            if not o.parent:o.parent=L
    def ring(z,w,d,y,kk=36):return [(w*math.cos(a),y+d*math.sin(a)*(1+.10*max(0,-math.sin(a))),z+.012*noise.noise((math.cos(a)*2,math.sin(a)*2,z*7))) for a in[2*pi*j/kk for j in range(kk)]]
    loft([ring(*q) for q in((.80,.185,.135,0),(.86,.190,.14,0),(.96,.178,.13,.01),(1.08,.185,.13,.025),(1.22,.205,.135,.045),(1.34,.215,.125,.06),(1.41,.185,.10,.07),(1.455,.10,.075,.08),(1.47,.06,.06,.085))],pl,'torso',True,2)
    tube([(0,.085,1.44),(0,.115,1.56)],[.058,.056],skin(),20);v_,f_=ball(1,32,20);hc=Vector((0,.135,1.655));mesh('head',[(p[0]*.079*(1+.05*(p[2]<0)*-1),p[1]*.098+(.012 if p[2]<-.3 and p[1]>0 else 0),p[2]*.118) for p in v_],f_,skin(),True,loc=hc)
    hr=cloth('hair',(.045,.028,.018));mesh('hr',[(p[0]*.083,p[1]*.101-.004,p[2]*.112) for p in v_],[q for q in f_ if all(v_[i][1]<.12 and v_[i][2]>-.62 for i in q)],hr,True,loc=hc)
    for s in(-1,1):mesh('ear',[(p[0]*.012+s*.083,p[1]*.022,p[2]*.034-.005) for p in v_],f_,skin(),True,loc=hc)
    cp=cloth('cap',(.75,.72,.62));mesh('cap',[(p[0]*.090,p[1]*.108,p[2]*.100+.020) for p in v_],[q for q in f_ if all(v_[i][2]>.12 for i in q)],cp,True,loc=hc);br=[]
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
    sk=skin();bs=cloth('board',(.04,.10,.30));n=N(bs);v=n.co();w=n.n('TexWave');w.bands_direction='X';w.inputs['Scale'].default_value=14;n.l(v,w.inputs[0]);n.l(n.ramp(n.noise(v,9,4),(.3,(.025,.06,.17)),(.7,(.04,.09,.24))),n.b.inputs[0])
    P={'stand':[((.09,0,-.63),(.105,.085,-.985),(.115,.03,-1.300),0),]*2,'knees':[((.09,-.02,-.68),(.15,.26,-.41),(.14,.40,-.675),2),((.09,-.02,-.68),(.16,.25,-.42),(.15,.39,-.675),-2)],'sit':[((.09,-.02,-.68),(.115,.38,-.72),(.105,.44,-1.04),-28),((.09,-.02,-.68),(.115,.385,-.715),(.110,.47,-1.025),-18)]}
    G=[];lib.UP[0]=Vector((0,1,.45))
    for nm,ps in P.items():
        b=set(S().objects)
        for s,(a,k,c,pt) in zip((-1,1),ps):
            f=lambda p:(s*p[0],p[1],p[2]);bleg(f(a),f(k),f(c),s,bs,.58);d=(Vector(f(c))-Vector(f(k))).normalized();hl=Vector(f(c))+d*.045;sockfoot(hl+Vector((0,-.012,0)),(math.radians(pt),0,-s*.12),s,cloth('aqua',(.02,.06,.16)),M('aquasole',(.30,.30,.30),.7));tube([Vector(f(c))-d*.03,Vector(f(c))+d*.02,hl+d*.0,hl+d*.02],[.036,.034,.033,.031],sk,20)
        G.append(join([o for o in S().objects if o not in b and not o.parent],nm))
    L=G[0];L.shape_key_add(name='stand')
    import numpy as np
    for o in G[1:]:
        assert len(o.data.vertices)==len(L.data.vertices),(len(o.data.vertices),len(L.data.vertices));c=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',c);k=L.shape_key_add(name=o.name);k.data.foreach_set('co',c);bpy.data.objects.remove(o)
    lib.UP[0]=Vector((0,0,1));A=[]
    for s in(-1,1):
        b=set(S().objects);W=Vector((s*.300,.43,-.455));E=Vector((s*.37,.12,-.50));Sh=Vector((s*.20,-.06,-.22));Q=spline([Sh,Sh.lerp(E,.5),E,E.lerp(W,.5),W],10);tube(Q,[mix3(i/(len(Q)-1),[(0,.066),(.5,.053),(1,.037)]) for i in range(len(Q))],cloth('rash',(.03,.20,.22)),44,lambda i,a:.16*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*5,math.sin(a)*1.3,i*.22)))*3))**2+.05*noise.noise((math.cos(a),math.sin(a),i*.12)),'sl',1);d=(W-E).normalized();tube([W-d*.004,W+d*.004,W+d*.03,W+d*.038],[.034,.0365,.034,.031],cloth('rashcuff',(.75,.74,.70)),32,lambda i,a:.03*math.sin(a*26));h_=hand(W+d*.140,(math.asin(d.z)+.06,s*.45,math.atan2(-d.x,d.y)),s,.30);h_.scale=(.86,.90,.86);o=join([o for o in S().objects if o not in b and not o.parent],f'arm{s}');A.append(o)
    v,f=ball(1,24,16);sh=mesh('bodyshadow',[(p[0]*.085,p[1]*.10-.10,p[2]*.12+.05) for p in v],f,cloth('rash',(.03,.20,.22)),True);sh.visible_camera=False
    # the hoodie you look down on: chest, belly, a ribbed hem and a pocket, so the legs always join a body
    hd=cloth('rash',(.03,.20,.22));wv=lambda x,y,z:.010*noise.noise((x*16,y*16,z*11))+.006*noise.noise((x*40,y*40,z*30))
    def ring(z,wd,dp,y,k=48):return [((wd+wv(math.cos(q),math.sin(q),z))*math.cos(q),y+(dp+wv(math.cos(q)+3,math.sin(q),z))*math.sin(q),z) for q in[2*pi*j/k for j in range(k)]]
    BD=[loft([ring(*q) for q in((-.30,.130,.070,-.110),(-.36,.150,.082,-.100),(-.44,.155,.086,-.090),(-.52,.156,.088,-.082),(-.58,.162,.094,-.072),(-.625,.170,.102,-.060),(-.655,.172,.104,-.055))],hd,'belly',True,2),loft([ring(*q,96) for q in((-.640,.174,.106,-.055),(-.655,.179,.111,-.053),(-.690,.179,.112,-.050),(-.704,.174,.107,-.049),(-.700,.160,.095,-.049))],cloth('rashcuff',(.75,.74,.70)),'hem',False,1),loft([ring(-.69,.170,.102,-.040),ring(-.76,.155,.095,-.02),ring(-.79,.10,.07,.0)],bs,'seat',True,1)]
    root=link(bpy.data.objects.new('YOU',None));BODY.extend(BD)
    for o in[L,sh]+A+BD:o.parent=root
    return root,L,A
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(82);c.clip_start=.05;c.clip_end=3e6;return C
BODY=[]
def pose(t,root,L,A,C,swallow=None):
    """put everything where it is at time t, world metres"""
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw))
    l=max([plan.lean(t,k) for k in range(6)]);kb=L.data.shape_keys.key_blocks;sl=0
    for k in plan.K:sl=max(sl,math.exp(-(max(0,t-k)/.16)**2) if t>k-.35 else 0)
    if t<plan.CL0:root.location=(x,y,z);face=yw*.3;kb['knees'].value=1;kb['sit'].value=0;ax=-.30
    elif t<plan.CL1-.15:root.location=(x,y,z);face=yw;kb['knees'].value=1-plan.es((t-plan.CL0)/.3);kb['sit'].value=0;ax=-.12
    else:
        root.location=(x,y,z);face=180+.4*(yw-180);q=min(1,max(0,(plan.g(t)-1.15)/.5));kb['knees'].value=1-q;kb['sit'].value=q;ax=-.60
    root.rotation_euler=(.03*math.sin(t*1.3),.02*math.sin(t*1.7),math.radians(face))
    for s_,o in zip((-1,1),A):o.rotation_euler=(ax+.04*math.sin(t*1.9+s_)+((.16*l-.16*sl*l) if s_>0 else 0),.03*math.sin(t*1.4+s_*2),0)
    hide=(t>plan.CL0+.2 and t<plan.CL1-.1) or l>.3
    sb=bpy.data.objects.get('bodyshadow')
    for o in BODY+[L]+([sb] if sb else []):o.location=(0,0,(200 if l>.3 else 0) if not hide or l>.3 else 0);o.visible_camera=not hide
    for o in A:o.visible_shadow=not (l>.3)
    sc=plan.s(t)
    for o in SUBS:o.scale=(sc,sc,sc)
    for i,(o,a) in enumerate(LIVE):o.rotation_euler=(.006*math.sin(t*1.5+i),.006*math.sin(t*1.1+2*i),a+.006*math.sin(t*2.1+i))
    for e in JET:e.location=(3500+250*(t-plan.G[4]),-3000,10700)
    D=bpy.data.objects.get('Dad')
    if D:D.rotation_euler=(.006*math.sin(t*1.6),.008*math.sin(t*1.3),math.radians(205)+.05*math.sin(t*.9)+.02*math.sin(t*3.3))
    if swallow:
        hw=sc*plan.HW*.97;ln=sc*plan.LEN
        for o,(ox,oy) in swallow:o.hide_render=abs(ox)<hw and .02*sc<oy<ln
