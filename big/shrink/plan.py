import json,math,facts,numpy as np
T=json.load(open('ep/timing.json'));L=T['lines'];W=T['words'];FPS=30;st={}
for l in L:st.setdefault(l['scene'],l['start'])
A={k:round(v-.14,3) for k,v in st.items()};A['hook']=0;ks=list(A);tot=T['total']
E={k:(A[ks[i+1]] if i+1<len(ks) else tot) for i,k in enumerate(ks)}
wt=lambda s,i=0:[w['t'] for w in W if w['w'].lower().strip('.,:')==s][i]
# blinks: each named one lands as its number is said. Blinks not named are spread over the time before, never closer than .17 s
NUM={'two':2,'four':4,'seven':7,'ten':10,'twelve':12,'thirteen':13,'fifteen':15,'twenty':20,'twenty-four':24,'thirty-two':32,'thirty-five':35}
R=[(round(wt('blink')-.02,3),1)]
for w,n in NUM.items():
    t=wt(w)-.05;p,tp=R[-1][1],R[-1][0];k=n-p;sp=min(.30,(t-tp-.45)/k)
    for j in range(1,k+1):R.append((round(t-(k-j)*sp,3),p+j))
for t,n in((wt('inside')+.35,36),(wt('world',1)-.05,37),(wt('world',1)+.6,38),(wt('house')-.05,39),(wt('house')+.55,40)):R.append((round(t,3),n))
t0=A['room'];RUN0=wt('four')+.35;RUN1=A['lego']+.15;TR=wt('ant',0)+.55
N=round(tot*FPS)
ex=lambda t:sum(min(1,max(0,(t-a+.10)/.26))**2*(3-2*min(1,max(0,(t-a+.10)/.26))) for a,_ in R)
def v(t):
    '''walking speed in your own body units (you are 1.7 tall) per second'''
    if t<RUN0-.2:return 0
    if t<RUN1:return 8.6*min(1,(t-RUN0+.2)/.5)*min(1,(RUN1-t)/.5+.12)
    if t<A['atom']-.4:return .45
    return 0
c=[];x=0.;SUB=8
for f in range(N+1):
    c.append(x)
    for q in range(SUB):
        t=(f+q/SUB)/FPS;x+=v(t)/2**ex(t)/FPS/SUB
print('real metres walked: at run mid',c[int((RUN0+RUN1)/2*FPS)],'run end',c[int(RUN1*FPS)],'total',c[-1])
Z=[dict(name=k,arrive=A[k],end=round(E[k],3)) for k in ks]
json.dump(dict(truck=TR,hook=A['atom']+.21,hookn=35,rew=A['rew'],t0=t0,run0=RUN0,run1=RUN1,zones=Z,frames=N,total=tot,blinks=R,c=c,look=wt('look'),inside=wt('inside'),world=wt('world',1),house=wt('house'),right=wt('right'),last=L[-1]['start'],come=wt('coming'),hail=wt('hail')),open('plan/meta.json','w'))
for z in Z:print(z['name'],z['arrive'],z['end'])
print(N,R,'run',RUN0,RUN1,'slow',TR)
