"""Dad's boat over a coral reef, the reef wall at 300 ft, the black water at 3,000 ft, the trench floor at 30,000 ft,
the sunglasses, your bubbles, the specks in the water, your arms and the dive torch. Real depths: the sea surface is z=0."""
import sys,os,ast;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','real'))
import lib;from lib import *;import plan,geo
import numpy as np
LIVE=[];ERA=[];FISH={};R_=random.Random(11);DEF=[];VAL={}
# Dad comes from the hose episode, unchanged
_src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','hose','world.py')).read()
for _n in ast.parse(_src).body:
    if isinstance(_n,ast.FunctionDef) and _n.name in('bleg','dad','hairm'):exec(ast.get_source_segment(_src,_n),globals())
def era(eras,fn,*a,**k):
    b=set(S().objects);r=fn(*a,**k)
    for o in set(S().objects)-b:ERA.append((o,set(eras)))
    return r
# ---------- the light the sea throws on things near the surface: a moving web of bright lines on everything facing up
def val(name,v=0.):
    if name not in VAL:VAL[name]=[]
    return VAL[name]
def caustic(n,col):
    """multiply a colour socket by the caustic web (two drifting voronoi edge webs); strength and time are set every frame"""
    g=n.n('NewGeometry');tv=n.n('Value');val('ct').append(tv);sv=n.n('Value');val('cs').append(sv);acc=None
    for sc_,dr,k in((1.5,(.31,.17,.23),1.),(2.4,(-.21,.29,-.17),.7)):
        cb=n.n('CombineXYZ')
        for i in range(3):mm=n.n('Math');mm.operation='MULTIPLY';n.l(tv.outputs[0],mm.inputs[0]);mm.inputs[1].default_value=dr[i];n.l(mm.outputs[0],cb.inputs[i])
        ad=n.n('VectorMath');ad.operation='ADD';n.l(g.outputs['Position'],ad.inputs[0]);n.l(cb.outputs[0],ad.inputs[1])
        vo=n.n('TexVoronoi');vo.feature='DISTANCE_TO_EDGE';vo.inputs['Scale'].default_value=sc_;n.l(ad.outputs[0],vo.inputs['Vector'])
        r=n.n('MapRange');r.interpolation_type='SMOOTHSTEP';n.l(vo.outputs['Distance'],r.inputs[0]);r.inputs[1].default_value=0.;r.inputs[2].default_value=.075;r.inputs[3].default_value=k;r.inputs[4].default_value=0.
        if acc is None:acc=r.outputs[0]
        else:q=n.n('Math');q.operation='ADD';n.l(acc,q.inputs[0]);n.l(r.outputs[0],q.inputs[1]);acc=q.outputs[0]
    sz=n.n('SeparateXYZ');n.l(g.outputs['Normal'],sz.inputs[0]);up=n.n('Math');up.operation='MAXIMUM';n.l(sz.outputs[2],up.inputs[0]);up.inputs[1].default_value=0.
    m1=n.n('Math');m1.operation='MULTIPLY';n.l(acc,m1.inputs[0]);n.l(up.outputs[0],m1.inputs[1])
    m2=n.n('Math');m2.operation='MULTIPLY';n.l(m1.outputs[0],m2.inputs[0]);n.l(sv.outputs[0],m2.inputs[1])
    ad=n.n('Math');ad.operation='ADD';ad.inputs[0].default_value=.75;n.l(m2.outputs[0],ad.inputs[1])
    mx=n.n('MixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.l(col,mx.inputs[1]);cc=n.n('CombineXYZ');[n.l(ad.outputs[0],cc.inputs[i]) for i in range(3)];n.l(cc.outputs[0],mx.inputs[2]);return mx.outputs[0]
def rockm(name,c,sc=3,cau=True):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.9);n=N(m);v=n.co();a=n.noise(v,sc,7,.65);f=n.noise(v,sc*14,5,.7)
    col=n.tint(n.ramp(a,(.3,dk(c,.55)),(.6,c),(.85,dk(c,1.3))),.15)
    n.l(caustic(n,col) if cau else col,n.b.inputs[0]);n.l(n.bump(f,.006,.7,n.bump(a,.02,.5)),n.b.inputs['Normal']);return m
def sandm(name,c,cau=True):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.95);n=N(m);v=n.co('Object');w=n.n('TexWave');w.inputs['Scale'].default_value=.9;w.inputs['Distortion'].default_value=6;w.inputs['Detail'].default_value=3;n.l(v,w.inputs[0]);a=n.noise(v,.6,5);g=n.noise(v,90,3)
    col=n.tint(n.ramp(a,(.3,dk(c,.82)),(.7,dk(c,1.1))),.05)
    n.l(caustic(n,col) if cau else col,n.b.inputs[0]);n.l(n.bump(g,.002,.4,n.bump(w.outputs[0],.03,.5)),n.b.inputs['Normal']);return m
def coralm(name,c,c2=None,sc=40,cau=True,sss=.25):
    if name in lib._LIB:return lib._LIB[name]
    c2=c2 or dk(c,1.35);m=M(name,c,.7,Subsurface_Weight=sss,Subsurface_Scale=.01);n=N(m);v=n.co();a=n.noise(v,4,5);p=n.noise(v,sc,3,.5)
    col=n.tint(n.ramp(p,(.35,dk(c,.6)),(.55,c),(.75,c2)),.18)
    n.l(caustic(n,col) if cau else col,n.b.inputs[0]);n.l(n.bump(p,.003,.8),n.b.inputs['Normal']);return m
def brainm(name,c,cau=True):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.65,Subsurface_Weight=.2,Subsurface_Scale=.01);n=N(m);v=n.co();d=n.n('TexNoise');d.inputs['Scale'].default_value=3;n.l(v,d.inputs['Vector']);ad=n.n('VectorMath');ad.operation='MULTIPLY_ADD';n.l(d.outputs['Color'],ad.inputs[0]);ad.inputs[1].default_value=(.35,.35,.35);n.l(v,ad.inputs[2])
    w=n.n('TexWave');w.wave_type='RINGS';w.inputs['Scale'].default_value=9;w.inputs['Distortion'].default_value=14;w.inputs['Detail'].default_value=2;n.l(ad.outputs[0],w.inputs[0])
    col=n.tint(n.ramp(w.outputs[0],(.2,dk(c,.45)),(.5,c),(.85,dk(c,1.25))),.15)
    n.l(caustic(n,col) if cau else col,n.b.inputs[0]);n.l(n.bump(w.outputs[0],.012,1.),n.b.inputs['Normal']);return m
def fanm(name,c):
    """a sea fan: a flat lattice, holes cut by a voronoi web"""
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.8);n=N(m);v=n.co('UV',(1,1,1));vo=n.n('TexVoronoi');vo.feature='DISTANCE_TO_EDGE';vo.inputs['Scale'].default_value=34;n.l(v,vo.inputs['Vector'])
    al=n.n('MapRange');n.l(vo.outputs['Distance'],al.inputs[0]);al.inputs[1].default_value=.035;al.inputs[2].default_value=.06;al.inputs[3].default_value=1.;al.inputs[4].default_value=0.
    tr=n.n('BsdfTransparent');mx=n.n('MixShader');o=n.t.nodes['Material Output'];n.l(al.outputs[0],mx.inputs[0]);n.l(tr.outputs[0],mx.inputs[1]);n.l(n.b.outputs[0],mx.inputs[2]);n.l(mx.outputs[0],o.inputs[0])
    n.l(n.tint(n.ramp(n.noise(n.co(),6,3),(.3,dk(c,.7)),(.7,c)),.2),n.b.inputs[0]);return m
def fishm(name,top,belly,stripe=None,ss=8):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,top,.35,Specular_IOR_Level=.7);n=N(m);g=n.n('TexCoord');sz=n.n('SeparateXYZ');n.l(g.outputs['Generated'],sz.inputs[0])
    col=n.ramp(sz.outputs[2],(.30,belly),(.55,top))
    if stripe:
        w=n.n('TexWave');w.bands_direction='X';w.inputs['Scale'].default_value=ss;w.inputs['Distortion'].default_value=1.5;n.l(g.outputs['Generated'],w.inputs[0]);mx=n.n('MixRGB');n.l(n.ramp(w.outputs[0],(.45,(0,)*3),(.6,(1,)*3)),mx.inputs[0]);n.l(col,mx.inputs[1]);mx.inputs[2].default_value=(*stripe,1);col=mx.outputs[0]
    n.l(n.tint(col,.12),n.b.inputs[0]);n.l(n.bump(n.noise(n.co(),300,2),.0004,.3),n.b.inputs['Normal']);return m
def neop():
    if 'neop' in lib._LIB:return lib._LIB['neop']
    c=(.028,.03,.034);m=M('neop',c,.62,Sheen_Weight=.2);n=N(m);v=n.co();f=n.noise(v,700,2);a=n.noise(v,8,4);n.l(n.ramp(a,(.3,dk(c,.8)),(.7,dk(c,1.3))),n.b.inputs[0]);n.l(n.bump(f,.0006,.5),n.b.inputs['Normal']);return m
def emit(name,c,s):
    if name in lib._LIB:return lib._LIB[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.remove(t.nodes['Principled BSDF']);e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);e.inputs[1].default_value=s;t.links.new(e.outputs[0],t.nodes['Material Output'].inputs[0]);lib._LIB[name]=m;return m
def bubm():
    if 'bub' in lib._LIB:return lib._LIB['bub']
    m=bpy.data.materials.new('bub');m.use_nodes=True;t=m.node_tree;t.nodes.remove(t.nodes['Principled BSDF']);g0=t.nodes.new('ShaderNodeBsdfGlass');g0.inputs['IOR'].default_value=.752;g0.inputs['Roughness'].default_value=0;fr=t.nodes.new('ShaderNodeLayerWeight');fr.inputs[0].default_value=.25;em=t.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=(.8,.9,1,1);em.inputs[1].default_value=.7;ad=t.nodes.new('ShaderNodeAddShader');m2=t.nodes.new('ShaderNodeMath');m2.operation='POWER';t.links.new(fr.outputs['Facing'],m2.inputs[0]);m2.inputs[1].default_value=3.5;mx0=t.nodes.new('ShaderNodeMixShader');t.links.new(m2.outputs[0],mx0.inputs[0]);t.links.new(g0.outputs[0],mx0.inputs[1]);t.links.new(em.outputs[0],mx0.inputs[2]);g=mx0;lp=t.nodes.new('ShaderNodeLightPath');tr=t.nodes.new('ShaderNodeBsdfTransparent');mx=t.nodes.new('ShaderNodeMixShader');t.links.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]);t.links.new(g.outputs[0],mx.inputs[1]);t.links.new(tr.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],t.nodes['Material Output'].inputs[0]);lib._LIB['bub']=m;return m
def grid(n,sz,fz,name,m,loc=(0,0,0),k=1.):
    """an n x n grid sz wide, denser near the middle (k>1), height fz(x,y)"""
    import numpy as np
    u=np.linspace(-1,1,n);u=np.sign(u)*np.abs(u)**k*sz/2;X,Y=np.meshgrid(u,u);v=[(x,y,fz(x,y)) for x,y in zip(X.ravel(),Y.ravel())];f=[(i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j) for i in range(n-1) for j in range(n-1)]
    o=mesh(name,v,f,m,True,loc=loc);uv=o.data.uv_layers.new();return o
def blob(r,rough,seed,squash=1.,a=24,b=14,name='blob'):
    v,f=ball(1,a,b);s=seed*7.3
    v=[(p[0]*r*(1+rough*noise.noise((p[0]*1.6+s,p[1]*1.6,p[2]*1.6))),p[1]*r*(1+rough*noise.noise((p[0]*1.6,p[1]*1.6+s,p[2]*1.6))),p[2]*r*squash*(1+rough*noise.noise((p[0]*1.6,p[1]*1.6,p[2]*1.6+s)))) for p in v]
    return v,f
# ---------- the surface, seen from below
SURF=[]
def surface():
    m=bpy.data.materials.new('sea');m.use_nodes=True;t=m.node_tree;t.nodes.remove(t.nodes['Principled BSDF']);g=t.nodes.new('ShaderNodeBsdfGlass');g.inputs['IOR'].default_value=1.333;g.inputs['Roughness'].default_value=.015;g.inputs['Color'].default_value=(.92,.98,1,1)
    lp=t.nodes.new('ShaderNodeLightPath');tr=t.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.85,.95,1,1);mx=t.nodes.new('ShaderNodeMixShader');t.links.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]);t.links.new(g.outputs[0],mx.inputs[1]);t.links.new(tr.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],t.nodes['Material Output'].inputs[0])
    o=grid(220,90,lambda x,y:0,'surface',m,k=2.2)
    for i,(sc,st) in enumerate(((2.2,.06),(.7,.025))):
        e=link(bpy.data.objects.new('wave%d'%i,None));tx=bpy.data.textures.new('wt%d'%i,'CLOUDS');tx.noise_scale=sc;tx.noise_depth=2;d=o.modifiers.new('d%d'%i,'DISPLACE');d.texture=tx;d.texture_coords='OBJECT';d.texture_coords_object=e;d.strength=st;d.mid_level=.5;SURF.append(e)
    return o
def hull():
    B=geo.BOAT;y0=B['side'];wm=paint('gelcoat',(.82,.82,.80),.4);af=paint('antifoul',(.05,.08,.16),.6)
    def sec(x):
        u=(x-B['x0'])/(B['x1']-B['x0']);bow=max(0,(.22-u)/.22);bw=1.25*(1-bow**1.6)+.05;kz=B['keel']*(1-.6*bow)+.0;P=[]
        for j in range(17):
            a=j/16;yy=bw*math.sin(a*pi);zz=kz+(B['gun']+.25*bow-kz)*(1-math.cos(a*pi))/2;P.append((x,y0+1.25+(-1 if a<.5 else -1)*0+(yy*(-1)+(0)),zz))
        Q=[(x,y0+1.25-bw*math.cos(a*pi/2) if False else 0,0) for a in range(0)]
        return [(x,y0+1.25-bw*math.cos(pi*j/16),B['keel']*(1-.6*bow)+(B['gun']+.25*bow-B['keel']*(1-.6*bow))*(abs(math.sin(pi*j/16-pi/2))**.55)) for j in range(17)]
    S_=[]
    for x in np.linspace(B['x0'],B['x1'],28):
        r=[]
        for j in range(17):
            a=pi*j/16;u=(x-B['x0'])/(B['x1']-B['x0']);bow=max(0,(.22-u)/.22);bw=1.25*(1-bow**1.5)+.04;kz=B['keel']*(1-.5*bow);gz=B['gun']+.22*bow
            yy=y0+1.25-bw*math.cos(a);zz=kz+(gz-kz)*(1-math.sin(a)**3) if True else 0
            r.append((x,yy,zz if abs(a-pi/2)>.01 else kz))
        S_.append(r)
    # one closed ring per section: the hull bottom curve from the near gunwale round to the far gunwale
    o=loft(S_,wm,'hull',True,1);o.data.materials.append(af)
    import numpy as np_
    for p in o.data.polygons:p.material_index=1 if sum(o.data.vertices[i].co.z for i in p.vertices)/len(p.vertices)<.06 else 0
    box((B['x1']-B['x0']+.1,.06,.08),((B['x0']+B['x1'])/2,y0+.02,B['gun']-.02),paint('rub',(.15,.16,.18),.5))
    # stern ladder and the anchor line down to the sand
    st=M('steel',(.7,.7,.72),.25,Metallic=1)
    for s in(-.2,.2):tube([(B['x1']+.05,y0+1.25+s,.9),(B['x1']+.12,y0+1.25+s,.6),(B['x1']+.12,y0+1.25+s,-.7)],[.012]*3,st,10)
    for k in range(4):tube([(B['x1']+.12,y0+1.05,-.55+k*.3),(B['x1']+.12,y0+1.45,-.55+k*.3)],[.011,.011],st,8)
    rope=cloth('rope',(.62,.55,.38));A=Vector((B['x0']+.3,y0+1.25,.6));Bp=Vector((-9.5,13.,geo.REEF+.2));P=[A.lerp(Bp,u)+Vector((0,0,-.9*math.sin(pi*u))) for u in np.linspace(0,1,40)];tube(P,[.011]*len(P),rope,10,lambda i,a:.12*math.sin(a*2+i*1.3),'rope')
    blob_=mesh('anchor',*blob(.25,.3,4,.6),M('iron',(.12,.09,.07),.8),True,loc=tuple(Bp+Vector((0,0,.0))))
    d=dad((.15,y0+.62,.12),0,0,(.08,.20,.42),(.12,.14,.22));d.rotation_euler=(.40,0,.15);return d
# ---------- the reef
def reefz(x,y):return geo.REEF+.35*noise.noise((x*.08,y*.08,.2))+.08*noise.noise((x*.5,y*.5,1.1))
def coralbranch(seed,c,name):
    t=tree(seed,1.0,(0,0,0),1,name);w=t[0];w.materials.clear();w.materials.append(coralm(name+'m',c));return w
def fan(seed,c,h=.9):
    r=random.Random(seed);v=[(0,0,0)];n=24
    for j in range(n+1):a=-1.25+2.5*j/n;rr=h*(.75+.25*r.random());v.append((math.sin(a)*rr*.7,r.gauss(0,.02),math.cos(a)*rr*.9+.05))
    f=[(0,j,j+1) for j in range(1,n+1)];o=mesh('fan',v,f,fanm('fan%d'%seed,c),True,hide=True);uv=o.data.uv_layers.new()
    for p in o.data.polygons:
        for li,vi in zip(p.loop_indices,p.vertices):x,_,z=v[vi];uv.data[li].uv=(x/h*.5+.5,z/h)
    return o.data
def sponge(loc,h,r,c,seed):
    rr=random.Random(seed);P=[];m=coralm('sp%d'%seed,c,sc=120,sss=.1)
    for k in range(rr.randint(2,4)):
        a=rr.uniform(0,6.28);d=Vector((math.cos(a)*.12,math.sin(a)*.12,1)).normalized();hh=h*rr.uniform(.6,1.1);b=Vector(loc)+Vector((math.cos(a),math.sin(a),0))*r*1.1;Q=[b+d*hh*u for u in np.linspace(0,1,8)]
        tube(Q,[r*(1+.1*math.sin(u*9)) for u in np.linspace(0,1,8)],m,18,lambda i,a:.06*noise.noise((math.cos(a)*2,math.sin(a)*2,i*.5)),'sponge',1)
        tube([Q[-1]-d*.01,Q[-1]+d*.005],[r*.8,r*.8],emit('dark',(0,0,0),0),18)
def reef():
    sand=sandm('sand',(.50,.45,.34));grid(260,90,lambda x,y:reefz(x,y),'sand',sand,k=2.4)
    rk=rockm('rock',(.30,.26,.20));cols=[(.55,.20,.30),(.65,.45,.18),(.42,.36,.22),(.25,.33,.18),(.60,.32,.18)]
    br=[coralbranch(s,c,'cb%d'%s) for s,c in zip((3,8,12),((.62,.42,.22),(.45,.18,.45),(.70,.52,.30)))]
    fans=[fan(s,c) for s,c in zip((2,5,9),((.45,.10,.38),(.62,.20,.12),(.55,.42,.12)))]
    r=random.Random(21)
    # coral heads and rock in patches round the spot under you, thinning out into sand
    for i in range(520):
        a=r.uniform(0,6.28);d=abs(r.gauss(0,5.5))+.2;x,y=math.cos(a)*d+.8,math.sin(a)*d+3.;z=reefz(x,y)
        if d>18:continue
        k=r.random()
        if k<.30:o=mesh('rock',*blob(r.uniform(.25,.9),.45,i,.55),rk,True,loc=(x,y,z-.15))
        elif k<.52:s_=r.uniform(.2,.6);o=mesh('brain',*blob(s_,.08,i,.62,28,16),brainm('brain%d'%(i%3),[(.55,.50,.30),(.40,.48,.30),(.62,.45,.38)][i%3]),True,loc=(x,y,z-.05))
        elif k<.74:inst(r.choice(br),(x,y,z-.05),(r.gauss(0,.1),r.gauss(0,.1),r.uniform(0,6)),r.uniform(.5,1.3))
        elif k<.86:inst(r.choice(fans),(x,y,z-.02),(r.gauss(0,.08),0,r.uniform(0,6)),r.uniform(.6,1.4))
        else:sponge((x,y,z-.05),r.uniform(.25,.7),r.uniform(.04,.09),r.choice([(.55,.25,.08),(.40,.15,.40),(.62,.52,.15)]),i)
    # fish
    fd=fishmesh('school',fishm('silver',(.30,.40,.48),(.85,.87,.88)),.16,.30);yd=fishmesh('tang',fishm('tang',(.85,.68,.02),(.9,.78,.15)),.22,.75);bd=fishmesh('grunt',fishm('grunt',(.55,.55,.48),(.85,.8,.6),(.82,.62,.08),14),.30,.42)
    rr=random.Random(4)
    for i in range(70):o=inst(fd,(0,0,0));FISH[o.name]=('school',i,rr.random(),rr.gauss(0,1),rr.gauss(0,1),rr.gauss(0,1));LIVE.append(o)
    for i in range(7):o=inst(yd if i%2 else bd,(0,0,0));FISH[o.name]=('reef',i,rr.random(),rr.uniform(-3,5),rr.uniform(0,8),rr.uniform(.3,1.2));LIVE.append(o)
def fishmesh(name,m,L,deep):
    """a fish along +y, nose at y=L/2, tail fin at the back"""
    secs=[]
    for i,u in enumerate(np.linspace(0,1,16)):
        y=L/2-u*L;w=L*.09*math.sin(pi*min(1,u*1.05+.02))**.8+.002;hgt=L*deep*.5*math.sin(pi*min(1,u*1.05+.02))**.7+.002
        if u>.86:w*=.6;hgt*=.6
        secs.append([(w*math.cos(a),y,hgt*math.sin(a)) for a in[2*pi*j/14 for j in range(14)]])
    o=loft(secs,m,name,True);v=list(o.data.vertices);me=o.data
    # tail fin and a dorsal fin as thin plates
    T=mesh(name+'t',[(0,-L/2+.01,0),(0,-L/2-L*.22,L*deep*.38),(0,-L/2-L*.16,0),(0,-L/2-L*.22,-L*deep*.38)],[(0,1,2),(0,2,3)],m);D=mesh(name+'d',[(0,L*.1,L*deep*.45),(0,-L*.25,L*deep*.38),(0,-L*.05,L*deep*.75)],[(0,1,2)],m)
    for q in(T,D):q.modifiers.new('s','SOLIDIFY').thickness=.0015
    j=join([o,T,D],name,True);return j.data
# ---------- the wall at 300 ft
def wall():
    z0=geo.EYEZ[2];rk=rockm('deeprock',(.20,.20,.20),2,False)
    def wx(y,z):return geo.WALLX+.8*noise.noise((y*.25,z*.25,3.))+.25*noise.noise((y*1.2,z*1.2,5.))
    n=170;Y=np.linspace(-25,30,n);Z=np.linspace(z0-45,z0+30,n);v=[(wx(y,z),y,z) for z in Z for y in Y];f=[(i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1) for i in range(n-1) for j in range(n-1)];mesh('wall',v,f,rk,True)
    r=random.Random(8);cols=[(.35,.30,.28),(.30,.22,.30),(.42,.36,.30)];fans=[fan(s,c,1.4) for s,c in zip((11,14),((.30,.18,.28),(.35,.28,.22)))]
    for i in range(140):
        y=r.uniform(-8,14);z=z0+r.uniform(-14,8);x=wx(y,z)-.05
        k=r.random()
        if k<.4:sponge((x-.08,y,z),r.uniform(.2,.6),r.uniform(.05,.12),r.choice(cols),100+i)
        elif k<.7:inst(r.choice(fans),(x-.02,y,z),(0,-pi/2+r.gauss(0,.2),pi/2+r.gauss(0,.3)),r.uniform(.6,1.3))
        else:mesh('lump',*blob(r.uniform(.2,.6),.5,i,.6),rk,True,loc=(x+.1,y,z))
    sk=fishmesh('shark',fishm('shark',(.22,.25,.28),(.55,.56,.56)),2.6,.32);o=inst(sk,(0,0,0));FISH[o.name]=('shark',0,0,0,0,0);LIVE.append(o)
# ---------- 3,000 ft: an anglerfish and lights in the dark
def angler():
    sk=M('angskin',(.05,.035,.03),.55,Specular_IOR_Level=.6);n=N(sk);v=n.co();a=n.noise(v,30,6);n.l(n.ramp(a,(.3,(.025,.018,.015)),(.7,(.09,.06,.05))),n.b.inputs[0]);n.l(n.bump(a,.004,.8),n.b.inputs['Normal'])
    secs=[]
    for i,u in enumerate(np.linspace(0,1,20)):
        y=.18-u*.42;w=.09*math.sin(pi*min(1,u*.95+.08))**.6+.004;h=.085*math.sin(pi*min(1,u*.95+.08))**.5+.004
        secs.append([(w*math.cos(a),y,h*math.sin(a)+.02*u) for a in[2*pi*j/20 for j in range(20)]])
    o=loft(secs,sk,'angbody',True,1)
    jaw=mesh('jaw',[(math.cos(a)*.085,.17+.06*math.sin(a)**2,-.03-.03*math.sin(a)) for a in np.linspace(0,pi,14)]+[(math.cos(a)*.07,.08,-.07*math.sin(a)) for a in np.linspace(0,pi,14)],[(j,j+1,15+j,14+j) for j in range(13)],sk,True);jaw.modifiers.new('s','SOLIDIFY').thickness=.01
    th=M('tooth',(.85,.82,.72),.3,Transmission_Weight=.4);T=[]
    for k,a in enumerate(np.linspace(.15,pi-.15,11)):
        for up in(1,-1):b=Vector((math.cos(a)*.08,.18+.03*math.sin(a)**2,.0 if up>0 else -.035));T.append(mesh('tooth',[tuple(b+Vector((-.004,0,0))),tuple(b+Vector((.004,0,0))),tuple(b+Vector((0,.006,-up*(.02+.012*(k%3)))))],[(0,1,2)],th))
    ilc=[Vector(p) for p in((0,.13,.07),(0,.17,.15),(0,.25,.19),(0,.31,.17))];il=tube(spline(ilc,6),[.003]*len(spline(ilc,6)),sk,8)
    esca=mesh('esca',*ball(.014,14,10),emit('lure',(.55,.85,1.),140),True,loc=tuple(ilc[-1]))
    eye=mesh('eye',*ball(.012,12,8),M('aeye',(.01,.01,.01),.05),True,loc=(.06,.10,.04));eye2=mesh('eye',*ball(.012,12,8),M('aeye',(.01,.01,.01),.05),True,loc=(-.06,.10,.04))
    tail=mesh('atail',[(0,-.23,0),(0,-.36,.08),(0,-.33,0),(0,-.36,-.08)],[(0,1,2),(0,2,3)],sk);tail.modifiers.new('s','SOLIDIFY').thickness=.003
    j=join([o,jaw,il,esca,eye,eye2,tail]+T,'angler');j.scale=(1.6,)*3;LIVE.append(j);FISH[j.name]=('angler',0,0,0,0,0)
    lt=bpy.data.lights.new('lurel','POINT');lt.energy=.8;lt.color=(.55,.85,1.);lt.shadow_soft_size=.01;L=link(bpy.data.objects.new('lurel',lt));L.parent=j;L.location=tuple(ilc[-1]+Vector((0,.025,0)))
    return j
def jellies():
    jm=bpy.data.materials.new('jelly');jm.use_nodes=True;t=jm.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.6,.7,1,1);b.inputs['Transmission Weight'].default_value=.95;b.inputs['Roughness'].default_value=.2;b.inputs['IOR'].default_value=1.02;b.inputs['Emission Color'].default_value=(.25,.55,1.,1);b.inputs['Emission Strength'].default_value=.35
    r=random.Random(5)
    for i in range(3):
        v=[];f=[];R0=r.uniform(.05,.11)
        for k in range(10):
            for j in range(18):a=2*pi*j/18;q=k/9*pi/2;v.append((R0*math.sin(q)*math.cos(a),R0*math.sin(q)*math.sin(a),R0*.7*math.cos(q)))
        f=[(k*18+j,k*18+(j+1)%18,(k+1)*18+(j+1)%18,(k+1)*18+j) for k in range(9) for j in range(18)];o=mesh('jelly',v,f,jm,True)
        for k in range(8):a=2*pi*k/8;P=[(R0*.9*math.cos(a)+.01*math.sin(u*9),R0*.9*math.sin(a),-u*R0*4) for u in np.linspace(0,1,10)];q=tube(P,[.0015]*10,emit('tent',(.3,.6,1),3),6);q.parent=o
        j=join([o],'jellyj');FISH[j.name]=('jelly',i,r.random(),r.uniform(-3,3),r.uniform(2.5,8),r.uniform(-1.8,1.4));LIVE.append(j)
# ---------- 30,000 ft: the trench floor
def mudz(x,y):return geo.FLOOR+.10*noise.noise((x*.4,y*.4,7.))+.025*noise.noise((x*2.2,y*2.2,1.))+.006*noise.noise((x*9,y*9,4.))-.04*math.exp(-((x+.12)**2+(y-.62)**2)/.02)*0
def trench():
    mm=M('mud',(.30,.28,.25),.95);n=N(mm);v=n.co();a=n.noise(v,1.5,6);f=n.noise(v,60,4);n.l(n.tint(n.ramp(a,(.3,(.20,.19,.17)),(.7,(.36,.33,.29))),.05),n.b.inputs[0]);n.l(n.bump(f,.003,.6),n.b.inputs['Normal'])
    grid(240,40,mudz,'mud',mm,k=2.6)
    nod=rockm('nodule',(.06,.05,.045),9,False);r=random.Random(31)
    for i in range(70):
        x,y=r.uniform(-6,6),r.uniform(-1,9)
        if math.hypot(x+.12,y-.62)<.25:continue
        mesh('nod',*blob(r.uniform(.02,.07),.3,i,.6,12,8),nod,True,loc=(x,y,mudz(x,y)+.005))
    sc=M('cuc',(.75,.42,.40),.4,Subsurface_Weight=.6,Subsurface_Scale=.03,Transmission_Weight=.2)
    for i,(x,y,a) in enumerate(((.75,1.6,.4),(-1.3,2.6,2.0),(1.6,3.6,-.6))):
        P=[(x+math.cos(a)*u*.32,y+math.sin(a)*u*.32,mudz(x,y)+.035+.01*math.sin(u*3)) for u in np.linspace(0,1,10)];o=tube(P,[.02,.04,.05,.055,.055,.052,.05,.045,.035,.02],sc,20,lambda i,a:.12*max(0,math.sin(a*5))*(i%2),'cuc',1)
        for k in range(6):u=.2+k*.12;p=Vector(P[int(u*9)]);tube([p+Vector((0,0,.03)),p+Vector((r.gauss(0,.01),r.gauss(0,.01),.075))],[.006,.002],sc,6)
    st=M('star',(.62,.52,.42),.6,Subsurface_Weight=.3,Subsurface_Scale=.01)
    for i,(x,y) in enumerate(((-.55,1.0),(.45,2.4),(-.2,3.3),(1.1,.95))):
        z=mudz(x,y)+.008;mesh('disc',*blob(.018,.1,i,.4,12,8),st,True,loc=(x,y,z))
        for k in range(5):a=2*pi*k/5+i;P=[(x+math.cos(a+.6*math.sin(u*4))*u*.14,y+math.sin(a+.6*math.sin(u*4))*u*.14,z) for u in np.linspace(0,1,10)];tube(P,[.006*(1-u*.8) for u in np.linspace(0,1,10)],st,6)
# ---------- the specks that hang in all sea water, and the sunglasses
def specks(n,box,name):
    r=random.Random(len(name));v=[];f=[];o,fo=ball(1,6,4)
    for i in range(n):
        c=(r.uniform(-box[0],box[0]),r.uniform(-box[1],box[1]),r.uniform(-box[2],box[2]));s=r.choice([.0007,.001,.0014,.002,.003])
        k=len(v);v+=[(c[0]+p[0]*s*r.uniform(.5,1.5),c[1]+p[1]*s,c[2]+p[2]*s) for p in o];f+=[tuple(k+q for q in t) for t in fo]
    m=M('speck',(.75,.75,.70),.8);return mesh(name,v,f,m,False,True).data
def sunglasses():
    fr=M('frame',(.75,.55,.22),.22,Metallic=1.);ln=M('lens',(.55,.42,.25),.06,Metallic=1.);O=[]
    for s in(-1,1):
        P=[(s*.034+.026*math.cos(a)*1.1,0,.002+.022*math.sin(a)) for a in np.linspace(0,2*pi,30)];O.append(tube(P,[.0025]*30,fr,8))
        O.append(mesh('lens',[(s*.034,0,.002)]+[(s*.034+.026*math.cos(a)*1.08,0,.002+.0215*math.sin(a)) for a in np.linspace(0,2*pi,30)[:-1]],[(0,j+1,(j+1)%29+1) for j in range(29)],ln,True))
        O.append(tube([(s*.063,0,.012),(s*.068,-.03,.012),(s*.068,-.12,.008),(s*.066,-.14,-.008)],[.0022]*4,fr,8))
    O.append(tube([(-.012,0,.012),(0,0,.016),(.012,0,.012)],[.0024]*3,fr,8))
    j=join(O,'sunglasses');return j
# ---------- you: neoprene sleeves, hands, the dive torch
def you():
    lib.UP[0]=Vector((0,0,1));A=[];TL=None
    for s in(-1,1):
        b=set(S().objects);Sh=Vector((s*.19,-.05,-.22));E=Vector((s*.27,.20,-.36));Wr=Vector((s*.19,.44,-.40)) if s>0 else Vector((s*.16,.40,-.40))
        Q=spline([Sh,Sh.lerp(E,.5),E,E.lerp(Wr,.5),Wr],10);tube(Q,[mix3(i/(len(Q)-1),[(0,.062),(.5,.050),(1,.036)]) for i in range(len(Q))],neop(),40,lambda i,a:.05*(1-min(1,abs(noise.noise((math.cos(a)*1.3+s*5,math.sin(a)*1.3,i*.22)))*3))**2+.02*noise.noise((math.cos(a),math.sin(a),i*.12)),'sl',1)
        d=(Wr-E).normalized();h_=hand(Wr+d*.13,(math.asin(d.z)+.05,s*.35,math.atan2(-d.x,d.y)),s,1.25 if s>0 else .75);h_.scale=(.86,.90,.86)
        if s>0:
            yl=plastic('torchy',(.85,.62,.02));bk=M('rubber',(.02,.02,.02),.6);hp=Wr+d*.15+Vector((0,0,-.005))
            tube([hp-d*.07,hp+d*.10],[.019,.019],yl,24,None,'torch');tube([hp+d*.10,hp+d*.13,hp+d*.17],[.021,.027,.028],bk,24,None,'thead');le=hp+d*.172
            mesh('tlens',[tuple(le)]+[tuple(le+(d.cross(Vector((0,0,1))).normalized()*math.cos(a)+d.cross(Vector((0,0,1))).normalized().cross(d)*math.sin(a))*.026) for a in np.linspace(0,2*pi,25)[:-1]],[(0,j+1,(j+1)%24+1) for j in range(24)],emit('tlens',(1,.97,.9),12))
            TLP=(le,d)
        A.append(join([o for o in S().objects if o not in b and not o.parent],f'arm{s}'))
    root=link(bpy.data.objects.new('YOU',None))
    for o in A:o.parent=root;o.visible_shadow=False
    A[0].parent=None
    le,d=TLP;sp=bpy.data.lights.new('torch','SPOT');sp.energy=60;sp.spot_size=math.radians(80);sp.spot_blend=1.;sp.shadow_soft_size=.03;sp.color=(1,.96,.88);TL=link(bpy.data.objects.new('torch',sp));TL.parent=A[1];TL.location=tuple(le+d*.01);aim=(Vector((0,2.6,-.25))-le).normalized();TL.rotation_euler=(-aim).to_track_quat('Z','Y').to_euler()
    return root,A,TL
def camera():
    c=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('cam',c));S().camera=C;c.sensor_fit='VERTICAL';c.angle=math.radians(74);c.clip_start=.03;c.clip_end=400;return C
# ---------- the water itself, all round you: lit from above near the top, black in the deep
DOME=[]
def dome(lower=False):
    if not DOME:
        m=bpy.data.materials.new('waterdome');m.use_nodes=True;t=m.node_tree;t.nodes.remove(t.nodes['Principled BSDF']);g=t.nodes.new('ShaderNodeNewGeometry');sz=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(g.outputs['Incoming'],sz.inputs[0])
        mr=t.nodes.new('ShaderNodeMapRange');t.links.new(sz.outputs[2],mr.inputs[0]);mr.inputs[1].default_value=1.;mr.inputs[2].default_value=-1.
        r=t.nodes.new('ShaderNodeValToRGB');t.links.new(mr.outputs[0],r.inputs[0]);e=t.nodes.new('ShaderNodeEmission');t.links.new(r.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],t.nodes['Material Output'].inputs[0]);DOME.append((r,e,m))
    m=DOME[0][2];v,f=ball(1,32,16)
    if lower:f=[q for q in f if all(v[i][2]<.02 for i in q)];v=[(p[0],p[1],min(p[2],0.)) for p in v]
    o=mesh('domel' if lower else 'dome',[(p[0]*150,p[1]*150,p[2]*150) for p in v],[q[::-1] for q in f],m,True,loc=(0,0,-.35) if lower else (0,0,0));o.visible_shadow=False;return o
ERAS=[{'sun':4.2,'col':(.70,.92,1.),'dome':((.0,(.012,.075,.11)),(.5,(.02,.12,.16)),(1.,(.05,.22,.27))),'ds':1.,'ca':1.25,'torch':25},
      {'sun':3.0,'col':(.55,.86,1.),'dome':((.0,(.008,.05,.085)),(.5,(.015,.09,.13)),(1.,(.04,.18,.24))),'ds':1.,'ca':.9,'torch':40},
      {'sun':4.,'col':(.25,.55,1.),'dome':((.0,(.0,.008,.02)),(.5,(.0,.02,.045)),(1.,(.01,.08,.16))),'ds':1.,'ca':0,'torch':45},
      {'sun':0.,'col':(.2,.5,1.),'dome':((.0,(0,0,.0015)),(1.,(0,.0006,.002))),'ds':1.,'ca':0,'torch':40},
      {'sun':0.,'col':(.2,.5,1.),'dome':((.0,(0,.001,.004)),(1.,(0,.003,.008))),'ds':1.,'ca':0,'torch':30}]
SUN=[];SPK=[];GL=[];BUBO=[]
def world():
    s=bpy.data.lights.new('sun','SUN');s.energy=4;s.angle=math.radians(1.5);o=link(bpy.data.objects.new('sun',s));o.rotation_euler=(math.radians(28),math.radians(-12),math.radians(20));SUN.append(o)
    era({0,1},surface);era({0,1},hull);era({0,1},reef);era({2},wall);era({3},angler);era({4},trench)
    era({0,1},dome,True);era({2,3,4},dome)
    d=specks(5000,(3.5,3.5,6.5),'speck')
    for e in range(5):o=era({e},inst,d,(0,0,geo.EYEZ[e]));o['spk']=e;SPK.append(o)
    gd=specks(260,(3.5,3.5,6.5),'glow');gd.materials.clear();gd.materials.append(emit('glowsp',(.25,.65,1.),25))
    for e in(3,4):o=era({e},inst,gd,(0,0,geo.EYEZ[e]));o['spk']=e;SPK.append(o)
    GL.append(sunglasses());bm=mesh('bubb',*ball(1,16,10),bubm(),True,hide=True).data
    for b in plan.BUB:o=inst(bm,(0,0,0));o.scale=(b[4],)*3;o.hide_render=True;BUBO.append(o)
    print('objects',len(S().objects),flush=True)
def sky_():sky(62,200,.9,.25,0.0,scale=1.4,cseed=2.)
def fishpose(o,t):
    k,i,ph,a,b,c=FISH[o.name];e=plan.era(t)
    if k=='school':
        w=.32;th=2*pi*(ph*.15+t*w*.25)+i*.09;r=1.3+.35*a*.4;cx,cy,cz=1.4,3.2,geo.REEF+1.45
        x=cx+math.cos(th)*r+.25*b*.4;y=cy+math.sin(th)*r*.7+.25*c*.4;z=cz+.18*a*.5+.08*math.sin(th*2+i);hd=th+pi/2
        return (x,y,z),(0,0,hd-pi/2)
    if k=='reef':
        th=t*.25*(1+.3*ph)+ph*6;x=a+math.cos(th)*1.2;y=b+math.sin(th)*.8;z=reefz(x,y)+c;return (x,y,z),(0,0,th)
    if k=='shark':
        u=(t-plan.SW[1])/(plan.SW[2]-plan.SW[1]+1);x=-13.;y=-14+30*min(1,max(0,u));z=geo.EYEZ[2]-3.5;return (x,y,z),(0,0,0)
    if k=='angler':
        u=plan.es((t-(plan.SW[2]+.2))/(plan.G[3]-plan.SW[2]-.3));x=-1.6+1.6*u;y=3.0-.6*u;z=geo.EYEZ[3]-.45+.1*u;return (x,y,z),(0,0,math.radians(-105-25*u))
    if k=='jelly':
        return (a+.05*math.sin(t*.7+ph*5),b,geo.EYEZ[3]+c+.04*t),(0,0,ph*6)
    return (0,0,0),(0,0,0)
LASTE=[-1]
def pose(t,root,A,C,TL):
    x,y,z,p,yw,rl=plan.cam(t);C.location=(x,y,z);C.rotation_euler=(pi/2+math.radians(p),rl,math.radians(yw));C.data.angle=math.radians(plan.fov(t))
    e=plan.era(t);E=ERAS[e]
    if LASTE[0]!=e:
        for o,es_ in ERA:o.hide_render=e not in es_
        SUN[0].data.energy=E['sun'];SUN[0].data.color=E['col'];r,em,_=DOME[0];el=r.color_ramp.elements
        while len(el)<3:el.new(.5)
        st=E['dome']
        for i in range(3):p_,c=st[min(i,len(st)-1)];el[i].position=p_;el[i].color=(*c,1)
        em.inputs[1].default_value=E['ds'];TL.data.energy=E['torch'];LASTE[0]=e;S().world.node_tree.nodes['Background'].inputs[1].default_value=.9 if e<2 else 0.
        for v in VAL.get('cs',[]):v.outputs[0].default_value=E['ca']
        DOME_O=[o for o,_ in ERA if o.name.startswith('dome')]
    for v in VAL.get('ct',[]):v.outputs[0].default_value=t*.55
    for o in[o for o,_ in ERA if o.name=='dome']:o.location=(x,y,z)
    for i,w in enumerate(SURF):w.location=(t*(.35 if i==0 else -.22),t*(.18 if i==0 else .3),0)
    root.location=(x,y,z);root.rotation_euler=(math.radians(p*.55 if e==4 else p*.8),0,math.radians(yw))
    ar,lp,ly=plan.arms(t);A[1].rotation_euler=(math.radians(ar),0,0);
    lh=plan.lefthand(t);A[0].hide_render=lh is None;HP=None
    if lh is None:A[0].location=(0,0,-1e4)
    else:
        from mathutils import Matrix,Quaternion
        Ry=Matrix.Rotation(math.radians(yw),4,'Z');SL0=Vector((-.19,-.05,-.22));SL=SL0+Vector((0,.10,-.08));sw=Vector((x,y,z))+(Ry@SL.to_4d()).to_3d();r0=(Ry@Vector((.09,.56,-.20)).to_4d()).to_3d();v=Vector(lh)-sw
        q=r0.rotation_difference(v);A[0].matrix_world=Matrix.Translation(sw)@q.to_matrix().to_4x4()@Ry@Matrix.Translation(-SL0);HP=sw+v.normalized()*.60
    for o in SPK:o.location=(0,0,geo.EYEZ[o['spk']]+plan.rise(t)-plan.rise(plan.MID[o['spk']]))
    for o in LIVE:
        if o.name in FISH:l_,r_=fishpose(o,t);o.location=l_;o.rotation_euler=r_
    g=GL[0];gp,gr,hand_=plan.glasses(t)
    if hand_:
        u_=plan.es((t-plan.GRAB-.1)/.6);g.location=HP+Vector((0,0,-.035+.07*u_));g.rotation_euler=(-1.45*(1-u_)+.25*u_,0,.4*(1-u_)+(math.radians(yw)+pi)*u_)
    else:g.location=gp;g.rotation_euler=gr
    # the torch points where you look: at the floor in the trench, else 2.4 m ahead
    bpy.context.view_layer.update();tp=TL.matrix_world.translation.copy();P_,Y_=math.radians(p),math.radians(yw);fw=Vector((-math.sin(Y_)*math.cos(P_),math.cos(Y_)*math.cos(P_),math.sin(P_)));D_=2.4
    if e==4 and fw.z<-.05:D_=max(1.3,min(D_,(z-geo.FLOOR)/-fw.z))
    tg=Vector((x,y,z))+fw*D_
    TL.data.energy=E['torch']
    if e==4 and plan.REACH0-.5<=t<plan.LAST+.5:tg=Vector(g.location)
    if t>=plan.LAST+.5:tg=Vector(BUBO[-1].location)
    if e==4:TL.data.energy=E['torch']*min(1,max(.12,((tg-tp).length/1.6)**2))
    dv=(tg-tp).normalized();from mathutils import Matrix;TL.matrix_world=Matrix.LocRotScale(tp,(-dv).to_track_quat('Z','Y'),None)
    for o,b in zip(BUBO,plan.BUB):
        q=plan.bubble(b,t)
        if q is None:o.hide_render=True;o.location=(0,0,-1e4);continue
        (dx,dy,dz),sz=q;mx,my,mz,c,s_=plan.mouth(b[0]);o.hide_render=False;o.location=(mx+dx*c-dy*s_,my+dx*s_+dy*c,mz+dz);o.scale=(sz*(1+.15*math.sin(t*20+b[5])),sz,sz*.8)
