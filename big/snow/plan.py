import json,math,facts,numpy as np
T=json.load(open('ep/timing.json'));L=T['lines'];W=T['words'];FPS=30;st={}
for l in L:st.setdefault(l['scene'],l['start'])
A={k:round(v-.14,3) for k,v in st.items()};A['hook']=0;ks=list(A);tot=T['total']
E={k:(A[ks[i+1]] if i+1<len(ks) else tot) for i,k in enumerate(ks)}
wt=lambda s,i=0:[w['t'] for w in W if w['w'].lower().strip('.,:')==s][i]
# roll events: the number is said as the ball pops to its new size. Rolls not named are spread over the second before
NUM={'six':6,'nine':9,'twelve':12,'fifteen':15,'seventeen':17,'nineteen':19,'twenty-one':21,'twenty-four':24,'twenty-six':26}
R=[(wt('doubles')-.05,1),(wt('two')-.05,2),(wt('three')-.05,3)]
for w,n in NUM.items():
    t=wt(w)-.05;p=R[-1][1];k=n-p
    for j in range(1,k+1):R.append((round(t-(k-j)*min(.3,.95/k),3),p+j))
R=[(round(a,3),b) for a,b in R]
t0=A['yard'];CL=wt('climb')-.75   # climb starts, takes 1.25 s
TR=wt('dodge')+.62               # slow motion as the plane passes
slow=lambda t:1-.84*max(0,min(1,min((t-TR+.10)/.16,(TR+.80-t)/.22)))
N=round(tot*FPS);SUB=8
ex=lambda t:sum(min(1,max(0,(t-a+.10)/.26))**2*(3-2*min(1,max(0,(t-a+.10)/.26))) for a,_ in R)   # size exponent, pops at each roll
Dm=lambda t:.3048*2**ex(t)
def wv(t):
    """display spin rate of the ball, rad/s"""
    if t<t0:return 0
    if t<CL:return 2*.95/Dm(t)*min(1,(t-t0)/.3)   # you walk it at about 0.95 m/s
    if t<CL+1.25:return 0
    return min(1.25,(t-CL-1.25)/.6*1.25)*slow(t)
th=[];c=[];a=0.;x=0.
for f in range(N+1):
    th.append(round(a,5));c.append(round(x,4))
    for q in range(SUB):
        t=(f+q/SUB)/FPS;w=wv(t);a+=w/FPS/SUB;x+=w*Dm(t)/2/FPS/SUB
at=lambda t:c[min(N,int(t*FPS))]
Z=[dict(name=k,arrive=A[k],end=round(E[k],3),c0=round(at(A[k]),3)) for k in ks]
HOOK=A['moon']+.15
json.dump(dict(truck=TR,hook=HOOK,hookn=24,rew=A['rew'],t0=t0,climb=CL,zones=Z,frames=N,total=tot,th=th,c=c,rolls=R,sun=wt('sun'),dark=wt('dark',1),last=wt('you',-1) if False else L[-1]['start']),open('plan/meta.json','w'))
for z in Z:print(z['name'],z['arrive'],z['end'],'c0',z['c0'],'D',round(Dm(z['arrive']),1),'->',round(Dm(z['end']-.01),1))
print(N,R,'climb',CL,'slow',TR)
