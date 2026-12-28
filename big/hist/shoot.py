"""usage: shoot.py still F,F W SPP DIR | shoot.py range A-B W SPP DIR"""
import sys,time,os;sys.path.insert(0,os.getcwd());import world;from world import *;import plan
reset();world.build2();C=camera();a=sys.argv
sc=setup(int(a[3]),int(a[3])*16//9,int(a[4]),30,False);sc.view_layers[0].use_pass_z=True
im=sc.render.image_settings
try:im.media_type='MULTI_LAYER_IMAGE'
except Exception:pass
im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16';im.exr_codec='ZIP';out=a[5];os.makedirs(out,exist_ok=True);sc.cycles.use_light_tree=True;sc.cycles.transparent_max_bounces=8
fr=[int(x) for x in a[2].split(',')] if a[1]=='still' else [f for r_ in a[2].split(',') for f in range(int(r_.split('-')[0]),int(r_.split('-')[1])+1,plan.STEP)]
for f in fr:
    if a[1]!='still' and os.path.exists(f'{out}/{f:04d}.exr'):continue
    t0=time.time();world.pose(f/30,C);tp=f'{out}/tmp{os.getpid()}.exr';sc.render.filepath=tp;bpy.ops.render.render(write_still=True);os.rename(tp,f'{out}/{f:04d}.exr');print('F',f,plan.shot(f/30),round(time.time()-t0,1),flush=True)
