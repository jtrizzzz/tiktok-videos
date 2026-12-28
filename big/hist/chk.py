"""find frames whose picture does not match their neighbours (a swapped or broken file)"""
import sys,os,numpy as np,cv2,tone,plan
fs=sorted(int(p[:4]) for p in os.listdir('fr') if p[:4].isdigit());th={}
for f in fs:
    try:g=tone.load(f'fr/{f:04d}.exr');L=np.nan_to_num(np.asarray(g['Combined'],np.float32)[...,:3]);th[f]=cv2.resize(tone.view(L*.8),(27,48),interpolation=cv2.INTER_AREA)
    except Exception as e:print('BROKEN',f,e)
bad=[]
for f in fs:
    if f not in th:continue
    ds=[float(np.abs(th[f]-th[q]).mean()) for q in(f-2,f+2) if q in th and plan.shot(q/30)==plan.shot(f/30)]
    if ds and min(ds)>.06:bad.append((f,round(min(ds),3)))
print('suspect',bad);print('missing',[f for f in range(0,1639,2) if f not in th][:400].__len__())
