"""usage: shoot.py SCENE still F,F,.. W SPP OUTDIR | shoot.py SCENE range A-B[,A-B] W SPP OUTDIR   frames are 30 fps output numbers. SCENE Y pool, town and desert, E the Earth"""
import sys,time;from world import *
SUNAZ=float(os.environ.get('SUNAZ','215'))
MODE=sys.argv[1];reset();SW=[]
if MODE=='Y':
    desert();pool();lowboard();complexx();town();landscape();CL=clouds(2400)
    sky(42,SUNAZ,.25,.22,1.0,scale=1.15,cseed=3.3)
    board()
    bpy.context.view_layer.update();GR=[]
    for o in S().objects:
        if o.type=='MESH' and not o.name.startswith(('board','land','mtn','hwy','water','pfloor','pwall','deck','f','Dad','kid','blk','wd','palm','bt')) and o not in CL and o.name.split('.')[0] not in('i',) and not (o.parent and o.parent.name.startswith(('kid','house'))):
            p=o.matrix_world@(sum((Vector(b) for b in o.bound_box),Vector())/8)
            if p.y<-1.5 and abs(p.x)<60:SW.append((o,(p.x,p.y)))
    # instanced things (floats, palms, pickets, cars' children) behind the pool can be swallowed too
    for o in S().objects:
        if o.name.split('.')[0]=='i' and o.location.y<-1.9 and abs(o.location.x)<60:SW.append((o,(o.location.x,o.location.y)))
else:
    from earth import *;earth();GR=[];CL=[];board()
root,L,A=you();C=camera();a=sys.argv
sc=setup(int(a[4]),int(a[4])*16//9,int(a[5]),30,False);sc.frame_set(0);sc.view_layers[0].use_pass_z=True;sc.view_layers[0].use_pass_vector=True
sc.cycles.transmission_bounces=6;sc.cycles.glossy_bounces=3
im=sc.render.image_settings
try:im.media_type='MULTI_LAYER_IMAGE'
except Exception:pass
im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16';im.exr_codec='ZIP';out=a[6];os.makedirs(out,exist_ok=True)
fr=[int(x) for x in a[3].split(',')] if a[2]=='still' else [f for r_ in a[3].split(',') for f in range(int(r_.split('-')[0]),int(r_.split('-')[1])+1,plan.STEP)]
print('OBJ',len(S().objects),'swallowable',len(SW),flush=True)
def key(f):
    for k in(-1,0,1):
        t=(f+k*plan.STEP)/30;pose(t,root,L,A,C,SW if k==0 else None)
        for o in[root,C]+A+[q for q,_ in LIVE]+KIDS+[q for q in[bpy.data.objects.get('Dad')] if q]:o.keyframe_insert('location',frame=10+k);o.keyframe_insert('rotation_euler',frame=10+k)
        for o in SUBS:o.keyframe_insert('scale',frame=10+k)
        for kb in L.data.shape_keys.key_blocks[1:]:kb.keyframe_insert('value',frame=10+k)
    pose(f/30,root,L,A,C,None)
lo=None;sc.cycles.use_light_tree=False;sc.cycles.denoising_quality="BALANCED"
for f in fr:
    if a[2]!='still' and os.path.exists(f'{out}/{f:04d}.exr'):continue
    t0=time.time();key(f)
    up=plan.h(f/30)<500
    if up!=lo:
        for o in CL:o.hide_render=up
        lo=up;sc.cycles.transparent_max_bounces=8 if up else 14
    sc.frame_set(10);pose(f/30,root,L,A,C,None);sc.render.filepath=f'{out}/tmp{MODE}.exr';bpy.ops.render.render(write_still=True);os.rename(f'{out}/tmp{MODE}.exr',f'{out}/{f:04d}.exr');print('F',f,round(time.time()-t0,1),'h',round(plan.h(f/30),1),flush=True)
