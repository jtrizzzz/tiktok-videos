import sys,numpy as np,cv2,tone
for f in map(int,sys.argv[2:]):
    g=tone.load(f'{sys.argv[1]}/{f:04d}.exr');L=np.nan_to_num(np.asarray(g['Combined'],np.float32)[...,:3]);a=tone.view((L*.8).astype(np.float32));cv2.imwrite(f'st/r_{f}.jpg',(a[...,::-1]*255).astype(np.uint8))
