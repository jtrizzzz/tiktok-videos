import sys,os;sys.path.insert(0,os.path.join(os.getcwd(),'..','real'));sys.path.insert(0,os.getcwd())
from lib import *;from people import *
reset()
a=person('worker',top=(.55,.50,.42),pants=(.20,.18,.16),hat='cap',hatc=(.28,.24,.20),susp=(.30,.12,.08),mustache=True,mouth='flat');a.location=(-.55,0,0)
b=person('girl',top=(.62,.10,.10),hat='bun',hair=(.35,.16,.07),dress=True,skin=3,iris=(.25,.45,.30),mouth='smile');b.location=(.0,0,0)
c=person('kid',top=(.20,.35,.55),pants=(.25,.20,.14),hat='cap',hatc=(.45,.30,.15),kid=True,mouth='o',skin=1,arms=((.9,.2),(.9,.2)));c.location=(.55,-.1,0)
w=bpy.data.worlds.new('w');S().world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.45,.35,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
L=bpy.data.lights.new('k','AREA');L.energy=900;L.size=3;o=link(bpy.data.objects.new('k',L));o.location=(-2.5,-3,3.5);o.rotation_euler=Vector((2.5,3,-2)).to_track_quat('Z','Y').to_euler()
L2=bpy.data.lights.new('r','AREA');L2.energy=400;L2.size=2;L2.color=(.7,.8,1);o2=link(bpy.data.objects.new('r',L2));o2.location=(3,2,2.5);o2.rotation_euler=Vector((-3,-2,-.5)).to_track_quat('Z','Y').to_euler()
box((8,.2,5),(0,1.2,2.5),soft('wall',(.55,.32,.22),.8));box((8,6,.1),(0,0,-.05),soft('floor',(.30,.22,.15),.7))
cam=link(bpy.data.objects.new('c',bpy.data.cameras.new('c')));S().camera=cam;cam.data.lens=50;cam.location=(0,-4.2,1.25);cam.rotation_euler=(math.radians(88),0,0)
sc=setup(540,960,24,30,False);sc.render.filepath=os.getcwd()+'/st/look.png';bpy.ops.render.render(write_still=True)
