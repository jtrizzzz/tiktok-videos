"""usage: shoot.py still F,F,.. W SPP OUTDIR | shoot.py range A-B W SPP OUTDIR"""
import sys,time,os;from world import *
reset();rock,GR,CL=build();C=camera();a=sys.argv
sc=setup(int(a[3]),int(a[3])*16//9,int(a[4]),30,False);sc.frame_set(0);sc.view_layers[0].use_pass_z=True;sc.view_layers[0].use_pass_vector=True
im=sc.render.image_settings
try:im.media_type='MULTI_LAYER_IMAGE'
except Exception:pass
im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16';im.exr_codec='ZIP';out=a[5];os.makedirs(out,exist_ok=True)
fr=[int(x) for x in a[2].split(',')] if a[1]=='still' else [f for r_ in a[2].split(',') for f in range(int(r_.split('-')[0]),int(r_.split('-')[1])+1,plan.STEP)]
sc.cycles.use_light_tree=False;sc.cycles.transparent_max_bounces=10
AN=[C,SUBS[0]]+[q for q,_ in SQUAD]+TR+STORMO+[o for pr in ARMS['hero'] for o in pr]+[o for _,ar in SQUAD for pr in ar for o in pr]
for f in fr:
    if a[1]!='still' and os.path.exists(f'{out}/{f:04d}.exr'):continue
    t0=time.time()
    for k in(-1,0,1):
        pose((f+k*plan.STEP)/30,rock,GR,C)
        for o in AN:o.keyframe_insert('location',frame=10+k);o.keyframe_insert('rotation_euler',frame=10+k);o.keyframe_insert('scale',frame=10+k)
    sc.frame_set(10);pose(f/30,rock,GR,C);sc.render.filepath=f'{out}/tmp.exr';bpy.ops.render.render(write_still=True);os.rename(f'{out}/tmp.exr',f'{out}/{f:04d}.exr');print('F',f,round(time.time()-t0,1),'s',round(plan.s(f/30)),flush=True)
