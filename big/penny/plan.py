import json,os,facts
FPS=30;W=json.load(open('words.json'));at=lambda s,w,n=0:[x[3] for x in W if x[1]==s and x[2]==w][n]
CUT=[('desk',0),('room',4.95),('street',9.85),('city',16.05),('sky',19.8),('everest',22.7),('moon',25.55),('earth',28.0),('end',30.65),('fin',35.0)]
# (time, day): the shown day at every moment
def run(a,b,t0,t1,p=1.0):
    n=b-a;return [(t0+(t1-t0)*((i/n)**p if n else 1),a+i) for i in range(n+1)]
T=[(0,1)]+run(2,10,1.74,at('desk','ten.')+.02,.72)
T+=run(11,20,5.0,at('room','twenty.')+.1,1)+run(21,28,9.9,at('street','twenty-eight.')+.28)+[(12.1,29),(at('street','thirty.')+.05,30)]
T+=run(31,40,16.3,at('city','forty.')+.12)+run(41,50,19.82,at('sky','fifty.')+.15)+run(51,62,22.72,at('everest','sixty-two.')+.3)+run(63,87,25.57,at('moon','eighty-seven.')+.35)+run(88,93,28.02,at('earth','ninety-three.')+.3)
os.makedirs('plan',exist_ok=True);M={}
for (n,a),(_,b) in zip(CUT,CUT[1:]):
    s,e=round(a*FPS),round(b*FPS);tk=[[round(t-s/FPS,4),d] for t,d in T if a-.001<=t<b]
    prev=max([d for t,d in T if t<a],default=1);M[n]=dict(start=s,frames=e-s,ticks=tk,day0=prev if n!='end' else 1)
json.dump(M,open('plan/meta.json','w'));print({k:(v['frames'],v['day0'],v['ticks'][:1],v['ticks'][-1:]) for k,v in M.items()},sum(v['frames'] for v in M.values()))
