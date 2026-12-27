"""the Earth under you, at one unit per kilometre, centred on a beach town on the Gulf coast of Florida, +y pointing west out to sea, scaled up by 1000 so the scene stays in metres. Air and haze are added in comp.py"""
import os
from lib import *;import plan,numpy as np
K=1e-3;EO=[];RE=6371.;SUN=(0,.866,.5);LAT,LON=math.radians(27.30),math.radians(-82.57)
def cap(name,alt,m,rmax=3200,nr=150,na=256):
    r=np.concatenate([[0],np.geomspace(.4,rmax,nr)]);v=[(0,0,alt)];R_=RE+alt
    for q in r[1:]:
        z=math.sqrt(R_*R_-q*q)-RE;v+=[(q*math.cos(2*pi*j/na),q*math.sin(2*pi*j/na),z) for j in range(na)]
    f=[(0,1+j,1+(j+1)%na) for j in range(na)]+[(1+(i-1)*na+j,1+i*na+j,1+i*na+(j+1)%na,1+(i-1)*na+(j+1)%na) for i in range(1,nr) for j in range(na)];o=mesh(name,v,f,m,True);uv=o.data.uv_layers.new();P=np.array(v)+[0,0,RE];P/=np.linalg.norm(P,axis=1)[:,None];X_,Y_,U=P.T;b_=-pi/2;E=Y_*math.sin(b_)+X_*math.cos(b_);N_=Y_*math.cos(b_)-X_*math.sin(b_);sy=U*math.sin(LAT)+N_*math.cos(LAT);sx=U*math.cos(LAT)-N_*math.sin(LAT);lon=LON+np.arctan2(E,sx);lat=np.arcsin(sy);li=np.empty(len(o.data.loops),np.int32);o.data.loops.foreach_get('vertex_index',li);uv.data.foreach_set('uv',np.stack([lon/(2*pi)+.5,lat/pi+.5],1)[li].ravel());return o
def tex(n,f,nc=False):
    q=n.n('TexImage');q.image=bpy.data.images.load(os.path.abspath(os.path.join(os.path.dirname(__file__),'../penny/tex',f)));q.interpolation='Cubic'
    if nc:q.image.colorspace_settings.name='Non-Color'
    # break up the picture's pixels: nudge the lookup with fine noise so coasts look like coasts
    u=n.n('UVMap');v=n.co();w=n.n('TexNoise');w.inputs['Scale'].default_value=.05;w.inputs['Detail'].default_value=9;w.inputs['Roughness'].default_value=.68;n.l(v,w.inputs['Vector']);s=n.n('VectorMath');s.operation='SUBTRACT';n.l(w.outputs['Color'],s.inputs[0]);s.inputs[1].default_value=(.5,.5,.5);k=n.n('VectorMath');k.operation='SCALE';n.l(s.outputs[0],k.inputs[0]);k.inputs['Scale'].default_value=.0020;a=n.n('VectorMath');n.l(u.outputs[0],a.inputs[0]);n.l(k.outputs[0],a.inputs[1]);n.l(a.outputs[0],q.inputs[0]);return q.outputs[0]
def mixc(n,f,a,b,mode='MIX',amt=None):
    x=n.n('MixRGB');x.blend_type=mode
    if amt is None:n.l(f,x.inputs[0])
    else:x.inputs[0].default_value=amt
    n.l(a,x.inputs[1]);n.l(b,x.inputs[2]);return x.outputs[0]
def earth():
    m=M('earth',(.1,.1,.1),.9);n=N(m);v=n.co();img=tex(n,'earth-blue-marble.jpg');wt=tex(n,'earth-water.png',True);w=n.ramp(wt,(.42,(0,)*3),(.58,(1,)*3))
    # farmland, woods and towns, from hundreds of kilometres down to a few hundred metres
    wd=n.noise(v,.035,10,.66);vo=n.n('TexVoronoi');vo.distance='CHEBYCHEV';vo.inputs['Scale'].default_value=1.15;n.l(v,vo.inputs['Vector']);sp=n.n('SeparateColor');n.l(vo.outputs['Color'],sp.inputs[0]);fl=n.ramp(sp.outputs[0],(0,(.075,.12,.03)),(.35,(.20,.19,.08)),(.6,(.09,.14,.035)),(.85,(.15,.12,.07)));fo=n.ramp(n.noise(v,2.2,8,.75),(.3,(.018,.036,.012)),(.7,(.05,.085,.026)));land=mixc(n,n.ramp(wd,(.47,(0,)*3),(.53,(1,)*3)),fl,fo);land=mixc(n,None,land,img,'MIX',.5)
    tn=n.ramp(n.noise(v,.12,9,.7),(.62,(0,)*3),(.70,(.75,)*3));gy=n.ramp(n.noise(v,9,4,.8),(.3,(.12,.12,.115)),(.7,(.33,.31,.29)));land=mixc(n,tn,land,gy);rv=n.n('TexNoise');rv.inputs['Scale'].default_value=.02;rv.inputs['Detail'].default_value=7;n.l(v,rv.inputs['Vector']);ri=n.ramp(rv.outputs[0],(.4965,(0,)*3),(.4985,(1,)*3),(.5010,(1,)*3),(.503,(0,)*3));sea=n.ramp(n.noise(v,.02,6),(.3,(.006,.022,.052)),(.7,(.010,.038,.075)));W_=n.n('Math');W_.operation='MAXIMUM';n.l(w,W_.inputs[0]);n.l(ri,W_.inputs[1]);n.l(mixc(n,W_.outputs[0],land,sea),n.b.inputs[0]);n.l(n.ramp(W_.outputs[0],(0,(.95,)*3),(1,(.30,)*3)),n.b.inputs['Roughness']);n.l(n.bump(n.noise(v,.30,9,.7),.5,.5),n.b.inputs['Normal']);EO.append(cap('ground',0,m))
    c=bpy.data.materials.new('cl');c.use_nodes=True;n=N(c);n.b.inputs['Base Color'].default_value=(.93,.94,.96,1);n.b.inputs['Roughness'].default_value=1;n.b.inputs['Specular IOR Level'].default_value=0;v=n.co()
    big=n.n('TexNoise');big.inputs['Scale'].default_value=.0042;big.inputs['Detail'].default_value=12;big.inputs['Roughness'].default_value=.62;big.inputs['Distortion'].default_value=1.1;n.l(v,big.inputs['Vector']);sm=n.noise(v,.16,10,.66);ad=n.n('Math');ad.operation='MULTIPLY_ADD';n.l(sm,ad.inputs[0]);ad.inputs[1].default_value=.40;n.l(big.outputs[0],ad.inputs[2])
    # keep a hole in the cloud over home, so you can always see where you came from
    ln=n.n('VectorMath');ln.operation='LENGTH';n.l(v,ln.inputs[0]);ho=n.n('MapRange');ho.interpolation_type='SMOOTHSTEP';n.l(ln.outputs['Value'],ho.inputs[0]);ho.inputs[1].default_value=8;ho.inputs[2].default_value=150;ho.inputs[3].default_value=-.10;ho.inputs[4].default_value=0;a2=n.n('Math');n.l(ad.outputs[0],a2.inputs[0]);n.l(ho.outputs[0],a2.inputs[1]);n.l(n.ramp(a2.outputs[0],(.70,(0,)*3),(.98,(.97,)*3)),n.b.inputs['Alpha']);n.l(n.bump(a2.outputs[0],7,1),n.b.inputs['Normal']);EO.append(cap('clouds',2.4,c))
    w=bpy.data.worlds.new('w');S().world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.03,.05,1);l=bpy.data.lights.new('sun','SUN');l.energy=11;l.color=(1,.95,.88);l.angle=math.radians(.6);o=link(bpy.data.objects.new('sun',l));o.rotation_euler=(-Vector(SUN)).to_track_quat('-Z','Y').to_euler()
    for q in EO:q.scale=(1000,1000,1000)
def toearth(t,C,root):
    h=plan.h(t);off=h-h*K+.9
    for o in(C,root):o.location=(o.location.x,o.location.y,o.location.z-off)
