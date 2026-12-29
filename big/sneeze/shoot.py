"""usage: shoot.py SCENE still F,F,.. W SPP OUTDIR | shoot.py SCENE range A-B[,A-B] W SPP OUTDIR   frames are 30 fps output numbers. SCENE Y: the one yard, every scale"""
import sys,time;from world import *
SUNAZ=float(os.environ.get('SUNAZ','215'));SUNEL=float(os.environ.get('SUNEL','34'))
MODE=sys.argv[1];reset();t0_=time.time()
world();sky(SUNEL,SUNAZ,.25,.30,1.0,scale=1.4,cseed=2.1)
root,L,A=you();C=camera();a=sys.argv
print('built',round(time.time()-t0_),'s',flush=True)
sc=setup(int(a[4]),int(a[4])*16//9,int(a[5]),30,False);sc.frame_set(0);sc.view_layers[0].use_pass_z=True;sc.view_layers[0].use_pass_vector=True
sc.cycles.transmission_bounces=10;sc.cycles.glossy_bounces=3;sc.cycles.transparent_max_bounces=8;sc.cycles.max_bounces=12;sc.cycles.diffuse_bounces=2
im=sc.render.image_settings
try:im.media_type='MULTI_LAYER_IMAGE'
except Exception:pass
im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16';im.exr_codec='ZIP';out=a[6];os.makedirs(out,exist_ok=True)
fr=[int(x) for x in a[3].split(',')] if a[2]=='still' else [f for r_ in a[3].split(',') for f in range(int(r_.split('-')[0]),int(r_.split('-')[1])+1,plan.STEP)]
print('OBJ',len(S().objects),flush=True)
MOV=[root,C]+A+[q for q,_ in LIVE]+[o for _,o,*r in ANT]+[o.parent for k,o,*r in ANT if k=='body']+[o for o,_ in BUG]+[o for _,o,*r in DROPS]
def key(f):
    for k in(-1,0,1):
        t=(f+k*plan.STEP)/30;pose(t,root,L,A,C,None)
        for o in MOV:o.keyframe_insert('location',frame=10+k);o.keyframe_insert('rotation_euler',frame=10+k);o.keyframe_insert('scale',frame=10+k)
    pose(f/30,root,L,A,C,None)
sc.cycles.use_light_tree=False;sc.cycles.denoising_quality="BALANCED"
for f in fr:
    if a[2]!='still' and os.path.exists(f'{out}/{f:04d}.exr'):continue
    t0=time.time();key(f)
    sc.frame_set(10);pose(f/30,root,L,A,C,None);sc.render.filepath=f'{out}/tmp{MODE}.exr';bpy.ops.render.render(write_still=True);os.rename(f'{out}/tmp{MODE}.exr',f'{out}/{f:04d}.exr');print('F',f,round(time.time()-t0,1),'eye',f'{plan.h(f/30):.6f}',flush=True)
