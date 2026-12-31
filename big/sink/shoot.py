"""usage: shoot.py SCENE still F,F,.. W SPP OUTDIR | shoot.py SCENE range A-B[,A-B] W SPP OUTDIR   frames are 30 fps output numbers"""
import sys,time,json;from world import *
MODE=sys.argv[1];reset();t0_=time.time()
world();sky_()
root,A,TL=you();C=camera();a=sys.argv
print('built',round(time.time()-t0_),'s',flush=True)
sc=setup(int(a[4]),int(a[4])*16//9,int(a[5]),30,False);sc.frame_set(0);sc.view_layers[0].use_pass_z=True;sc.view_layers[0].use_pass_vector=True
sc.cycles.transmission_bounces=8;sc.cycles.glossy_bounces=3;sc.cycles.transparent_max_bounces=24;sc.cycles.max_bounces=10;sc.cycles.diffuse_bounces=2
im=sc.render.image_settings
try:im.media_type='MULTI_LAYER_IMAGE'
except Exception:pass
im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16';im.exr_codec='ZIP';out=a[6];os.makedirs(out,exist_ok=True)
fr=[int(x) for x in a[3].split(',')] if a[2]=='still' else [f for r_ in a[3].split(',') for f in range(int(r_.split('-')[0]),int(r_.split('-')[1])+1,plan.STEP)]
print('OBJ',len(S().objects),flush=True)
MOV=[root,C,GL[0]]+A+LIVE+SPK+BUBO+SURF+[o for o,_ in ERA if o.name=='dome']
def key(f):
    for k in(-1,0,1):
        t=(f+k*plan.STEP)/30
        if plan.era(t)!=plan.era(f/30) or (plan.glasses(t)[2]!=plan.glasses(f/30)[2]):t=f/30
        pose(t,root,A,C,TL)
        for o in MOV:o.keyframe_insert('location',frame=10+k);o.keyframe_insert('rotation_euler',frame=10+k);o.keyframe_insert('scale',frame=10+k)
        C.data.keyframe_insert('lens',frame=10+k)
    pose(f/30,root,A,C,TL)
sc.cycles.use_light_tree=True;sc.cycles.denoising_quality="BALANCED"
for f in fr:
    if a[2]!='still' and os.path.exists(f'{out}/{f:04d}.exr'):continue
    t0=time.time();key(f)
    sc.frame_set(10);pose(f/30,root,A,C,TL);bpy.context.view_layer.update();mw=TL.matrix_world;json.dump({'p':list(mw.translation),'d':list(-(mw.to_3x3().col[2]).normalized()),'e':TL.data.energy},open(f'{out}/{f:04d}.json','w'))
    sc.render.filepath=f'{out}/tmp{MODE}.exr';bpy.ops.render.render(write_still=True);os.rename(f'{out}/tmp{MODE}.exr',f'{out}/{f:04d}.exr');print('F',f,round(time.time()-t0,1),'era',plan.era(f/30),flush=True)
