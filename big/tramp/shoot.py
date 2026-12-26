"""usage: shoot.py SCENE still F,F,.. W SPP OUTDIR | shoot.py SCENE range A-B[,A-B] W SPP OUTDIR   frames are 30 fps output numbers"""
import sys,time;from world import *
MODE=sys.argv[1];reset()
if MODE in'YZ':
    Z=MODE=='Z';GR=yard(Z);bed=None if Z else trampoline();lawn();b0=join(new_objects(block,7,lambda i,row:-2<=i<=2),'home');landscape();town();landmarks();CL=clouds()
    if Z:sky(4.2,-72,.85,.50,.6,scale=1.1,cseed=3);
    else:sky(17,-64,.25,.50,1.0,scale=1.15,cseed=4.2)
    if Z:
        # Dad's work light on a stand, low and warm, raking across the grass
        P=Vector((3.9,-.9,1.25));l=bpy.data.lights.new('w','SPOT');l.energy=1900;l.color=(1,.66,.34);l.spot_size=2.3;l.spot_blend=.8;l.shadow_soft_size=.05;o=link(bpy.data.objects.new('w',l));o.location=P;o.rotation_euler=(Vector((-1.2,2.0,0))-P).to_track_quat('-Z','Y').to_euler();st=M('steel',(.55,.56,.58),.28,Metallic=1);tube([P+Vector((.08,-.05,-1.2)),P+Vector((.08,-.05,0))],[.018,.018],st,10)
        for k in range(3):A_=k*2.09+.5;tube([P+Vector((.08,-.05,-.75)),P+Vector((.08+.42*math.cos(A_),-.05+.42*math.sin(A_),-1.23))],[.014,.014],st,8)
        box((.30,.09,.22),P+Vector((.07,-.04,.02)),M('lampy',(.65,.42,.02),.5),(-.25,0,.97));tube(spline([P+Vector((.1,-.1,-1.22)),(3.2,-2.4,.03),(4.6,-4.2,.03),(2.0,-6.5,.03),(2.4,-9,.03)],12),[.006]*49,plastic('orange',(.75,.16,.01)),8)
else:
    from earth import *;earth();GR=[];CL=[];bed=None
root,L,A=you();C=camera();a=sys.argv
sc=setup(int(a[4]),int(a[4])*16//9,int(a[5]),30,False);sc.frame_set(0);sc.view_layers[0].use_pass_z=True;sc.view_layers[0].use_pass_vector=True
im=sc.render.image_settings
try:im.media_type='MULTI_LAYER_IMAGE'
except Exception:pass
im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16';im.exr_codec='ZIP';out=a[6];os.makedirs(out,exist_ok=True)
fr=[int(x) for x in a[3].split(',')] if a[2]=='still' else [f for r_ in a[3].split(',') for f in range(int(r_.split('-')[0]),int(r_.split('-')[1])+1,plan.STEP)]
print('OBJ',len(S().objects),flush=True)
def key(f):
    # the renderer reads the moments one step before and after from keyframes, for exact motion vectors
    for k in(-1,0,1):
        t=(f+k*plan.STEP)/30;pose(t,root,L,A,C,bed,MAT if MODE!='Z' else 0)
        if MODE=='E':toearth(t,C,root)
        for o in[root,C]+A+[q for q,_ in LIVE]+[q for q in[bpy.data.objects.get('Dad')] if q]:o.keyframe_insert('location',frame=10+k);o.keyframe_insert('rotation_euler',frame=10+k)
        for sk in[L.data.shape_keys]+([bed.data.shape_keys] if bed else []):
            for kb in sk.key_blocks[1:]:kb.keyframe_insert('value',frame=10+k)
hid=False;lo=None;sc.cycles.use_light_tree=False;sc.cycles.denoising_quality="BALANCED"
for f in fr:
    if a[2]!='still' and os.path.exists(f'{out}/{f:04d}.exr'):continue
    t0=time.time();key(f);hi=plan.h(f/30)>42
    if hi!=hid:
        for o in GR:o.hide_render=hi
        hid=hi
    up=plan.h(f/30)<330
    if up!=lo:
        for o in CL:o.hide_render=up
        lo=up;sc.cycles.transparent_max_bounces=6 if up else 14
    sc.frame_set(10);sc.render.filepath=f'{out}/tmp{MODE}.exr';bpy.ops.render.render(write_still=True);os.rename(f'{out}/tmp{MODE}.exr',f'{out}/{f:04d}.exr');print('F',f,round(time.time()-t0,1),'h',round(plan.h(f/30),1),flush=True)
