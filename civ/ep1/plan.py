import sim,numpy as np,json
from scipy.optimize import linear_sum_assignment
FPS=30;N=100
CUT=[('hook',0),('goods',3.4),('needs',7.95),('coins',11.15),('ban',16.2),('why',20.5),('leave',27.3),('salt',32.95),('spoil',38.1),('spread',42.85),('again',48.05),('runs',51.0),('next',55.5),('end',58.0667)]
K=dict(R=8,margin=1.5,keep=.95,lr=.006);o=sim.go(1,**K);log=o['log'];own=np.arange(N)%6;R=8
rng=np.random.default_rng(4)
NF={a[0]:(round(a[1]*FPS),round(b[1]*FPS)) for a,b in zip(CUT,CUT[1:])}
def stock(day,rnd):  # stock just before round rnd of day (0-based day)
    S=o['stk'][day].copy();met=0
    for t,r,i,j,gi,gj,res in log[(log[:,0]==day)&(log[:,1]<rnd)]:
        met+=bin(res&3).count('1')
        if day<20:
            if res&1:S[j,gj]-=1
            if res&2:S[i,gi]-=1
        elif gi>=0:
            S[i,gi]-=1;S[j,gj]-=1
            if not res&1:S[i,gj]+=1
            if not res&2:S[j,gi]+=1
    return S,met
# meeting spots
sp=[]
while len(sp)<54:
    c=rng.uniform(-13,13,(200,2));c=c[np.hypot(c[:,0],c[:,1])<12.6]
    d=[min([9]+[np.hypot(*(x-y)) for y in sp]) for x in c];sp.append(c[int(np.argmax(np.array(d)*rng.uniform(.8,1,len(d))))])
sp=np.array(sp)
def right(S,i,day):
    if day<20:return 6
    q=S[i].copy();q[own[i]]=0
    return int(q.argmax()) if q.max()>0 else -1
def crowd(name,steps,walk=.58):
    a,b=NF[name];F=b-a;D=np.zeros((F,N,9),np.float32);ev=[];hud=[]
    P=None;H=rng.uniform(-3,3,N);ph=rng.uniform(0,6,N);f0=0
    for day,rnd,dur in steps:
        n=F-f0 if dur is None else round(dur*FPS)
        S,met=stock(day,rnd);S2,met2=stock(day,rnd+1);al=o['alive'][day]
        L=log[(log[:,0]==day)&(log[:,1]==rnd)];
        T=np.zeros((N,2));part=-np.ones(N,int)
        if P is None: 
            P=np.zeros((N,2));q=rng.uniform(-11,11,(N,2));P[:]=q
            first=True
        else: first=False
        mid=np.array([(P[l[2]]+P[l[3]])/2 for l in L]);C=np.hypot(mid[:,None,0]-sp[None,:,0],mid[:,None,1]-sp[None,:,1])
        r,c=linear_sum_assignment(C**2)
        for e,s in zip(r,c):
            i,j=L[e][2],L[e][3];an=rng.uniform(0,6.28) if first else np.arctan2(*(P[j]-P[i])[::-1])
            u=np.array([np.cos(an),np.sin(an)])*.52;T[i]=sp[s]-u;T[j]=sp[s]+u;part[i]=j;part[j]=i
        for i in range(N):
            if part[i]<0:T[i]=P[i] if al[i] else (0,-60)
        if first:P=T.copy()
        P0=P.copy();nw=int(n*walk);stag=rng.uniform(0,.22,N);swap=nw+int((n-nw)*.42)
        res={};
        for t,r_,i,j,gi,gj,rs in L:res[i]=(gj if rs&1 or (day>=20 and gi>=0) else (6 if rs&2 else -9));res[j]=(gi if rs&2 or (day>=20 and gi>=0) else (6 if rs&1 else -9))
        for t,r_,i,j,gi,gj,rs in L:ev.append([a+f0+swap,int(i),int(j),int(rs),int(gi),int(gj)])
        for f in range(n):
            u=np.clip((f/max(1,nw)-stag)/(1-.22),0,1);e=u*u*(3-2*u)
            des=P0+(T-P0)*e[:,None];w=np.sin(np.pi*u)[:,None]
            q=P+(des-P)*.55
            for _ in range(2):
                dd=q[:,None]-q[None];ds=np.sqrt((dd**2).sum(-1))+1e-6;np.fill_diagonal(ds,9)
                q+= ((np.clip(.8-ds,0,.8)/ds)[...,None]*dd*.45).sum(1)*w
            v=q-P;sv=np.hypot(v[:,0],v[:,1]);P=q
            for i in range(N):
                if sv[i]>.02:tg=np.arctan2(v[i,0],v[i,1])
                elif part[i]>=0:tg=np.arctan2(*(P[part[i]]-P[i]))
                else:tg=H[i]
                H[i]+=((tg-H[i]+np.pi)%(2*np.pi)-np.pi)*.28
            ph+=np.minimum(sv*4.2,.62)
            g=f-swap;reach=max(0,1-abs(g)/7) 
            aft=f>=swap
            for i in range(N):
                s=S2 if aft else S;ok=i in res and res[i]!=-9
                lf=own[i] if s[i,own[i]]>0 else -1
                rt=right(s,i,day)
                if aft and ok and res[i]!=6:rt=res[i]
                D[f0+f,i]=(P[i,0],P[i,1],H[i],ph[i],min(1,sv[i]/.09),lf,rt,reach if ok else 0,al[i])
            hud.append([day+1,int(met2 if aft else met),int(al.sum())])
        f0+=n
        if f0>=F:break
    assert f0==F,(name,f0,F)
    D.tofile(f'plan/{name}.bin');META[name]=dict(start=a,frames=F,ev=ev,hud=hud)
import os;os.makedirs('plan',exist_ok=True);META={}
crowd('hook',[(19,6,1.2),(19,7,None)],.6)
crowd('needs',[(19,2,1.6),(19,3,None)],.6)
crowd('coins',[(19,4,1.25),(19,5,1.25),(19,6,1.25),(19,7,None)])
crowd('ban',[(19,7,1.5),(20,0,1.3),(20,1,None)],.5)
crowd('spread',[(34,3,.95),(39,3,.85),(44,3,.85),(49,3,.85),(54,3,.85),(59,7,None)],.6)
crowd('again',[(59,5,1.45),(59,6,None)],.55)
crowd('next',[(60,0,1.2),(60,1,None)],.6)
def staged(name,fn,extra={}):
    a,b=NF[name];F=b-a;D=np.zeros((F,N,9),np.float32);D[:,:,5:7]=-1
    for f in range(F):fn(D[f],f/FPS,F/FPS)
    D.tofile(f'plan/{name}.bin');META[name]=dict(start=a,frames=F,ev=[],hud=[],**extra)
# six makers in a row
def goods(D,t,T):
    for g in range(6):
        i=6+g if g!=5 else 5; D[i]=(-3.125+g*1.25,0,0.0+.05*np.sin(t*1.3+g),0,0,g,-1,0,1)
staged('goods',goods)
B=np.random.default_rng(8)
def bg(D,skip,day,t,zmax=-3.5):
    S=o['stk'][day];al=o['alive'][day]
    for i in range(N):
        if i in skip or not al[i]:continue
        x,z=sp[(i//2)%50]+np.array([.52 if i%2 else -.52,0]);
        if z>zmax:continue
        D[i]=(x,z,(-np.pi/2 if i%2 else np.pi/2)+.1*np.sin(t+i),0,0,i%6 if S[i,i%6]>0 else -1,right(S,i,day),0,1)
# a real failed meeting on day 21+: baker needing fish meets fisher needing wood
real=[(int(t)+1,int(i),int(j)) for t,r,i,j,gi,gj,rs in log if 20<=t<31 for i,j in((i,j),(j,i)) if own[i]==0 and own[j]==1 and o['need'][t,i]==1 and o['need'][t,j]==2 and rs==0]
print('real baker/fisher failures',real[:6]);D0,bk,fs=real[0]
def why(D,t,T):
    bg(D,(bk,fs),20,t)
    ex=lambda c:np.exp(-((t-c)/.35)**2)
    D[bk]=(-.64,0,np.pi/2-.45,0,0,0,-1,.55*ex(1.9),1);D[fs]=(.64,0,-np.pi/2+.45,0,0,1,-1,.3*ex(4.2),1)
staged('why',why,dict(a=bk,b=fs,day=D0))
gone=[i for i in range(N) if not o['alive'][39][i]];print('gone by day 40',len(gone))
def leave(D,t,T):
    S=o['stk'][39]
    for k,i in enumerate(gone):
        x=(-.75 if k%2 else .75)+.25*np.sin(k*2.3);z=1.5-k*.98-t*1.5
        D[i]=(x,z,np.pi+.05*np.sin(k),t*6.5+k*1.7,.75,-1,-1,0,1)
staged('leave',leave)
hd=[]
for f in range(META['leave']['frames']):
    u=min(1,max(0,(f/FPS-1.0)/3.4));day=28+round(u*11);hd.append([day+1,int(o['met'][day]),int(o['alive'][day].sum())])
META['leave']['hud']=hd
# real first swap for unneeded salt
f=[(int(t)+1,int(i),int(j),int(gi),int(gj),int(rs)) for t,r,i,j,gi,gj,rs in log if t>=20 and gi>=0 and ((gj==5 and not rs&1) or (gi==5 and not rs&2))]
print('salt taken unneeded',f[:5]);d,i,j,gi,gj,rs=f[0]
taker,maker=(i,j) if gj==5 else (j,i);need=int(o['need'][d-1,taker]);gave=gi if gj==5 else gj
print('taker',taker,'own',own[taker],'need',need,'maker',maker,'own',own[maker],'gave',gave)
def salt(D,t,T):
    bg(D,(taker,maker),d-1,t)
    c=3.55;ac=t>=c;re=max(0,1-abs(t-c)/.55);re=re*re*(3-2*re)
    D[taker]=(-.64,0,np.pi/2-.5,0,0,-1 if ac else gave,5 if ac else -1,re,1)
    D[maker]=(.64,0,-np.pi/2+.5,0,0,gave if ac else 5,-1,re,1)
staged('salt',salt,dict(a=taker,b=maker,day=d,need=need,gave=int(gave)))
staged('spoil',lambda D,t,T:None);staged('runs',lambda D,t,T:None)
W=[]
for s in range(1000):
    c=sim.go(1000+s,**K)['stone'][-10:].sum(0);assert c.max()/c.sum()>.5;W.append(int(c.argmax()))
META['wins']=W;json.dump(META,open('plan/meta.json','w'));print(np.bincount(W))
