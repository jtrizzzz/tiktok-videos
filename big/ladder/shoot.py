"""usage: shoot.py SCENE still F,F,.. W SPP OUTDIR | shoot.py SCENE range A-B[,A-B] W SPP OUTDIR   frames are 30 fps output numbers. SCENE Y park and city, E the Earth"""
import sys,time;from world import *
SUNAZ=float(os.environ.get('SUNAZ','135'))
MODE=sys.argv[1];reset();SW=[]
if MODE=='Y':
    winter();GR=yard();myhouse();DADROT[0]=math.radians(180);D=dad(W_(1.6,-.75),DADROT[0]);cardboard(Vector(W_(1.6,-.75))+Vector((0,-.45,.90)),0,(.50,.34,.28),'LIGHTS')
    lights();b0=join(new_objects(block,7,lambda i,row:(i,row)==(0,0)),'home');town();landscape();CL=clouds(2000);jet()
    sky(16,SUNAZ,.25,.30,1.0,scale=1.15,cseed=6.1)
    keep=('land','lake','hwy','f','drive','ladder','home')
    ladder();lad=bpy.data.objects['ladder'];lad.location=(OX,OY,0);lad.rotation_euler[2]=pi/2
    bpy.context.view_layer.update()
    for o in S().objects:
        if o.type=='MESH' and o.name.split('.')[0] not in keep and not o.name.startswith(('ladder','f.','land','jet','trail','Dad','grass','wire','bulb','sock','box')) and o not in CL and o not in GR and not (o.parent and o.parent.name.startswith(('house','bx'))):p=o.matrix_world@(sum((Vector(b) for b in o.bound_box),Vector())/8);SW.append((o,(p.x,p.y)))
else:
    from earth import *;ORG[0]=ORG[1]=0.;earth();GR=[];CL=[];ladder();lad=bpy.data.objects['ladder'];lad.rotation_euler[2]=pi/2
root,L,A=you();C=camera();a=sys.argv
sc=setup(int(a[4]),int(a[4])*16//9,int(a[5]),30,False);sc.frame_set(0);sc.view_layers[0].use_pass_z=True;sc.view_layers[0].use_pass_vector=True
im=sc.render.image_settings
try:im.media_type='MULTI_LAYER_IMAGE'
except Exception:pass
im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16';im.exr_codec='ZIP';out=a[6];os.makedirs(out,exist_ok=True)
fr=[int(x) for x in a[3].split(',')] if a[2]=='still' else [f for r_ in a[3].split(',') for f in range(int(r_.split('-')[0]),int(r_.split('-')[1])+1,plan.STEP)]
print('OBJ',len(S().objects),'swallowable',len(SW),flush=True)
def key(f):
    # the renderer reads the moments one step before and after from keyframes, for exact motion vectors
    for k in(-1,0,1):
        t=(f+k*plan.STEP)/30;pose(t,root,L,A,C,SW if k==0 else None)
        for o in[root,C]+A+[q for q,_ in LIVE]+[q for q in[bpy.data.objects.get('Dad')] if q]:o.keyframe_insert('location',frame=10+k);o.keyframe_insert('rotation_euler',frame=10+k)
        for o in SUBS:o.keyframe_insert('scale',frame=10+k)
        for o in JET:o.keyframe_insert('location',frame=10+k)
        for kb in L.data.shape_keys.key_blocks[1:]:kb.keyframe_insert('value',frame=10+k)
    pose(f/30,root,L,A,C,None)
hid=False;lo=None;sc.cycles.use_light_tree=False;sc.cycles.denoising_quality="BALANCED"
for f in fr:
    if a[2]!='still' and os.path.exists(f'{out}/{f:04d}.exr'):continue
    t0=time.time();key(f);hi=plan.h(f/30)>42
    if hi!=hid:
        for o in GR:o.hide_render=hi
        hid=hi
    up=plan.h(f/30)<500
    if up!=lo:
        for o in CL:o.hide_render=up
        lo=up;sc.cycles.transparent_max_bounces=6 if up else 14
    sc.frame_set(10);pose(f/30,root,L,A,C,None);sc.render.filepath=f'{out}/tmp{MODE}.exr';bpy.ops.render.render(write_still=True);os.rename(f'{out}/tmp{MODE}.exr',f'{out}/{f:04d}.exr');print('F',f,round(time.time()-t0,1),'h',round(plan.h(f/30),1),flush=True)
