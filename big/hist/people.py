"""storybook people: big heads, soft faces, 1919 clothes. Built at real size, feet at the origin, facing -y (toward the camera)"""
from lib import *
import lib
def soft(name,c,r=.62,sheen=0,coat=0):
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,r,Sheen_Weight=sheen,Coat_Weight=coat);n=N(m);v=n.co();a=n.noise(v,7,4,.6);n.l(n.ramp(a,(.25,dk(c,.9)),(.75,dk(c,1.07))),n.b.inputs[0]);n.l(n.bump(n.noise(v,160,3),.0008,.3),n.b.inputs['Normal']);return m
def skinm(name,c):
    """skin with rosy cheeks, in head space: cheeks at (+-.075,-.10,-.03) of a head centred at the origin"""
    if name in lib._LIB:return lib._LIB[name]
    m=M(name,c,.5,Subsurface_Weight=.25,Subsurface_Scale=.008,Subsurface_Radius=(1,.35,.2));n=N(m);co=n.n('TexCoord');x=[]
    for s in(-1,1):
        mp=n.n('Mapping');mp.inputs['Location'].default_value=(-s*.085,.10,.035);mp.inputs['Scale'].default_value=(1/.05,1/.05,1/.04);n.l(co.outputs['Object'],mp.inputs[0]);ln=n.n('VectorMath');ln.operation='LENGTH';n.l(mp.outputs[0],ln.inputs[0]);x.append(ln.outputs['Value'])
    mn=n.n('Math');mn.operation='MINIMUM';n.l(x[0],mn.inputs[0]);n.l(x[1],mn.inputs[1])
    blush=n.ramp(mn.outputs[0],(0,(c[0]*1.05,c[1]*.62,c[2]*.58)),(1,c));n.l(blush,n.b.inputs[0]);n.l(n.bump(n.noise(co.outputs['Object'],400,3),.0003,.2),n.b.inputs['Normal']);return m
SK=[(.80,.56,.42),(.66,.43,.30),(.48,.30,.20),(.86,.64,.52)]
def person(name,top=(.55,.22,.18),pants=(.18,.16,.15),hat='cap',hatc=(.25,.22,.20),hair=(.22,.13,.07),skin=0,dress=False,kid=False,mouth='smile',iris=(.25,.35,.55),apron=None,susp=None,mustache=False,arms=((.05,.1),(.05,.1)),brows=0,jacket=None):
    """arms: ((swing forward, spread), ...) in radians for left, right"""
    k=.62 if kid else 1.0;O=[];sk=skinm(f'skin{skin}',SK[skin]);T=soft(name+'top',top,sheen=.3);P=soft(name+'pants',pants,sheen=.2);Hr=soft(f'hair{name}',hair,.7);sh=soft('shoe',(.08,.05,.035),.35,coat=.4)
    def ring(z,w,d,y=0,kk=36):return [(w*math.cos(a),y+d*math.sin(a),z) for a in[2*pi*j/kk for j in range(kk)]]
    HR=.19 if not kid else .165;hz=1.30*k+.03+HR*1.05
    if dress:
        O.append(loft([ring(z*k,w*k,d*k) for z,w,d in((.02,.27,.21),(.30,.245,.19),(.62,.20,.145),(.82,.165,.115),(.95,.17,.11),(1.12,.195,.12),(1.24,.19,.11),(1.30,.12,.075),(1.33,.07,.05))],T,'dress',True,1))
        for s in(-1,1):O.append(box((.08*k,.16*k,.07*k),(s*.07*k,-.04*k,.035*k),sh,bev=.03*k))
    else:
        for s in(-1,1):
            O.append(tube([(s*.09*k,0,.80*k),(s*.095*k,-.01,.44*k),(s*.095*k,0,.08*k)],[.078*k,.072*k,.066*k],P,24,lambda i,a:.03*noise.noise((math.cos(a)*2,math.sin(a)*2,i+s)),'leg',1))
            O.append(box((.10*k,.24*k,.085*k),(s*.095*k,-.05*k,.045*k),sh,bev=.035*k))
        O.append(loft([ring(*q) for q in((.78*k,.19*k,.125*k),(.95*k,.19*k,.125*k),(1.10*k,.205*k,.13*k),(1.21*k,.21*k,.125*k),(1.28*k,.175*k,.105*k),(1.325*k,.09*k,.065*k))],T,'torso',True,2))
        if jacket:O.append(loft([ring(*q) for q in((.84*k,.205*k,.135*k),(1.08*k,.215*k,.142*k),(1.20*k,.225*k,.14*k),(1.28*k,.19*k,.115*k),(1.33*k,.10*k,.075*k))],soft(name+'jk',jacket,sheen=.3),'jacket',True,2))
        if susp:
            for s in(-1,1):O.append(tube([(s*.08*k,-.13*k,.86*k),(s*.09*k,-.135*k,1.10*k),(s*.10*k,-.10*k,1.32*k),(s*.08*k,.06*k,1.34*k),(s*.07*k,.13*k,1.05*k)],[.012*k]*5,soft('susp',susp,.5),8))
    if apron:O.append(loft([[(x*.17*k,-.135*k-.004*abs(x),z*k) for x in [i/8-1 for i in range(17)]] for z in(.55,1.25)] and [[(x*.17*k,-.14*k-.02*(1-x*x),z*k) for x in [i/8-1 for i in range(17)]] for z in(.50,.9,1.25)],soft(name+'ap',apron,.8),'apron',False))
    O.append(tube([(0,0,1.30*k),(0,0,hz-HR*.7)],[.058*k,.055*k],sk,16))
    v,f=ball(1,40,28);hc=Vector((0,0,hz))
    O.append(mesh('head',[(hc.x+p[0]*HR,hc.y+p[1]*HR*.95,hc.z+p[2]*HR*1.08) for p in v],f,sk,True))
    for s in(-1,1):
        O.append(mesh('ear',[(hc.x+s*HR*.96+p[0]*.02,hc.y+p[1]*.03,hc.z+p[2]*.045) for p in v],f,sk,True))
        ex=hc.x+s*HR*.39;ey=hc.y-HR*.84;ez=hc.z+HR*.02
        O.append(mesh('eyew',[(ex+p[0]*HR*.235,ey+p[1]*HR*.09,ez+p[2]*HR*.26) for p in v],f,soft('eyew',(.86,.84,.80),.2,coat=1),True))
        O.append(mesh('iris',[(ex+p[0]*HR*.165,ey-HR*.075+p[1]*HR*.035,ez-HR*.015+p[2]*HR*.185) for p in v],f,soft(f'iris{name}',iris,.2,coat=1),True))
        O.append(mesh('pupil',[(ex+p[0]*HR*.085,ey-HR*.104+p[1]*HR*.016,ez-HR*.015+p[2]*HR*.10) for p in v],f,M('pupil',(.01,.01,.01),.1,Coat_Weight=1),True))
        O.append(mesh('glint',[(ex+HR*.06+p[0]*HR*.035,ey-HR*.122+p[1]*HR*.006,ez+HR*.06+p[2]*HR*.035) for p in v],f,M('glint',(1,1,1),.1,Emission_Color=(1,1,1,1),Emission_Strength=2),True))
        O.append(mesh('lid',[(ex+p[0]*HR*.25,ey+.002+p[1]*HR*.11,ez+max(p[2],.45)*HR*.275) for p in v],[q for q in f if all(v[i][2]>.4 for i in q)],sk,True))
        bz=ez+HR*.36+brows*.012;O.append(box((HR*.30,HR*.06,HR*.055),(ex,ey-HR*.02,bz),Hr,(0,s*(.15-brows*.25),0),bev=HR*.025))
    O.append(mesh('nose',[(hc.x+p[0]*HR*.11,hc.y-HR*.97+p[1]*HR*.09,hc.z-HR*.16+p[2]*HR*.12) for p in v],f,sk,True))
    my=hc.y-HR*.90;mz=hc.z-HR*.42
    if mouth=='smile':O.append(tube(spline([(-HR*.22,my,mz+HR*.05),(0,my-HR*.04,mz-HR*.04),(HR*.22,my,mz+HR*.05)],8),[HR*.03]*17,M('lip',(.40,.12,.10),.4),8))
    elif mouth=='o':O.append(mesh('mo',[(p[0]*HR*.12,my-HR*.02+p[1]*HR*.04,mz+p[2]*HR*.15) for p in v],f,M('mouthin',(.10,.02,.02),.5),True)) or O.append(mesh('mol',[(p[0]*HR*.15,my+p[1]*HR*.04,mz+p[2]*HR*.18) for p in v],f,M('lip',(.40,.12,.10),.4),True))
    else:O.append(tube(spline([(-HR*.18,my,mz-HR*.02),(0,my-HR*.035,mz+HR*.02),(HR*.18,my,mz-HR*.02)],8),[HR*.028]*17,M('lip',(.40,.12,.10),.4),8))
    if mustache:O.append(tube(spline([(-HR*.28,my-HR*.03,mz+HR*.10),(0,my-HR*.10,mz+HR*.20),(HR*.28,my-HR*.03,mz+HR*.10)],8),[HR*.05,HR*.06,HR*.07,HR*.07,HR*.07,HR*.07,HR*.07,HR*.07,HR*.07,HR*.07,HR*.07,HR*.07,HR*.07,HR*.07,HR*.07,HR*.06,HR*.05],Hr,10))
    # hair and hats
    O.append(mesh('hair',[(hc.x+p[0]*HR*1.06,hc.y+p[1]*HR*1.04+.006,hc.z+p[2]*HR*1.12) for p in v],[q for q in f if all(v[i][2]>.05 or v[i][1]>.35 for i in q) and all(not(v[i][1]<-.6 and v[i][2]<.75) for i in q)],Hr,True))
    hc_=soft(name+'hat',hatc,.75,sheen=.3)
    if hat=='cap':
        O.append(mesh('cap',[(hc.x+p[0]*HR*1.1,hc.y+p[1]*HR*1.12+.01,hc.z+HR*.45+max(p[2],0)*HR*.55) for p in v],[q for q in f if all(v[i][2]>-.02 for i in q)],hc_,True));br=mesh('brim',[(math.cos(a)*HR*.95*r_,-HR*.75-math.sin(a)*q_*HR,hc.z+HR*.5) for r_,q_ in((1,0),(.9,.55)) for a in[pi*j/14 for j in range(15)]],[(j,j+1,16+j,15+j) for j in range(14)],hc_,True);br.modifiers.new('s','SOLIDIFY').thickness=.012;O.append(br)
    elif hat=='bowler':
        O.append(mesh('crown',[(hc.x+p[0]*HR*.95,hc.y+p[1]*HR*.95,hc.z+HR*.55+max(p[2],0)*HR*.7) for p in v],[q for q in f if all(v[i][2]>-.02 for i in q)],hc_,True));O.append(tube([(0,0,hc.z+HR*.55),(0,0,hc.z+HR*.6)],[HR*1.45,HR*1.45],hc_,40))
    elif hat=='fire':
        O.append(mesh('helm',[(hc.x+p[0]*HR*1.12,hc.y+p[1]*HR*1.15,hc.z+HR*.35+max(p[2],0)*HR*.8) for p in v],[q for q in f if all(v[i][2]>-.02 for i in q)],soft('helm',(.06,.05,.05),.3,coat=.8),True));O.append(mesh('helmb',[(math.cos(a)*HR*1.3*(1+.5*max(0,math.sin(a))),math.sin(a)*HR*1.3*(1+.6*max(0,math.sin(a))),hc.z+HR*.36) for a in[2*pi*j/32 for j in range(32)]],[tuple(range(32))],soft('helm',(.06,.05,.05),.3,coat=.8)))
    elif hat=='bun':O.append(mesh('bun',[(hc.x+p[0]*HR*.45,hc.y+HR*.55+p[1]*HR*.45,hc.z+HR*.75+p[2]*HR*.42) for p in v],f,Hr,True))
    elif hat=='wig':O.append(mesh('wig',[(hc.x+p[0]*HR*1.25,hc.y+p[1]*HR*1.2+.02,hc.z+p[2]*HR*1.25) for p in v],[q for q in f if all(v[i][2]>-.4 and v[i][1]>-.45 for i in q)],soft('wig',(.82,.80,.76),.8),True))
    body=join(O,name);arms_=[]
    for s,(fw,sp) in zip((-1,1),arms):
        L=.52*k;A=Vector((s*.20*k,0,1.235*k));d=Vector((s*math.sin(sp),-math.sin(fw),-math.cos(fw)*math.cos(sp))).normalized();E=A+d*L*.5+Vector((0,-.03,0));W=A+d*L
        a=tube(spline([A,E,W],6),[.066*k]*7+[.058*k]*6,soft(name+'sl',jacket or top,sheen=.3),20,None,'arm',1);h=mesh('hand',[(W.x+d.x*.05*k+p[0]*.045*k,W.y+d.y*.05*k+p[1]*.04*k,W.z+d.z*.05*k+p[2]*.055*k) for p in v],f,sk,True);arms_+= [a,h]
    j=join([body]+arms_,name);return j
