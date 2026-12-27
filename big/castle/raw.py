"""quick look at a raw frame: raw.py DIR F [F..] writes st/r_F.jpg (exposure like comp, no blur, no text)"""
import sys,numpy as np,cv2,tone,plan,comp
for f in map(int,sys.argv[2:]):
    g=tone.load(f'{sys.argv[1]}/{f:04d}.exr');L=np.nan_to_num(np.asarray(g['Combined'],np.float32)[...,:3]);k=[v for q,v in g.items() if q.endswith('Depth.Z')][0];Z=np.asarray(k,np.float32)
    sc=plan.scene(f/30);Z=Z/1000 if sc=='E' else Z;L=comp.air_space(L,Z,f/30) if sc=='E' else comp.air_land(L,Z,f/30,False)
    a=tone.view((L*comp.EX(f/30)).astype(np.float32));V=[v for q,v in g.items() if 'Vector' in q];print(f,'mean',round(float(a.mean()*255)),'vec',[round(float(np.abs(np.asarray(v)).max()),1) for v in V][:4])
    cv2.imwrite(f'st/r_{f}.jpg',(a[...,::-1]*255).astype(np.uint8))
