import numpy as np, numba as nb
# 0 bread 1 fish 2 wood 3 pots 4 wool 5 salt ; chance per night that each stored unit is ruined
SPOIL=np.array([.20,.30,.04,.08,.06,.01])
@nb.njit
def run(seed,N,days,ban,R,margin,lr,patience,room,keep,SP,log,stk,need,alive,met,cnt,stone,meanA):
    np.random.seed(seed)
    G=6
    p=np.array([i%G for i in range(N)]); d=np.zeros(N,np.int64); coin=np.full(N,5)
    S=np.zeros((N,G),np.int64)
    A=np.full((N,G),1.0/G); dry=np.zeros(N,np.int64); al=np.ones(N,np.bool_); done=np.zeros(N,np.bool_)
    for i in range(N): d[i]=(p[i]+1+np.random.randint(G-1))%G
    nl=0
    ok=np.zeros((2,G),np.bool_)
    for t in range(days):
        done[:]=False
        for i in range(N):
            if al[i] and S[i,p[i]]<2: S[i,p[i]]+=1
            need[t,i]=d[i]; alive[t,i]=al[i]
            for g in range(G): stk[t,i,g]=S[i,g]
        na=0
        for i in range(N):
            if al[i]:
                na+=1
                for g in range(G): meanA[t,g]+=A[i,g]
        if na>0: meanA[t]/=na
        ids=np.where(al)[0]; n=len(ids)
        for r in range(R):
            np.random.shuffle(ids)
            for k in range(0,n-1,2):
                i=ids[k]; j=ids[k+1]; res=0; gi=-1; gj=-1
                if t<ban:
                    if (not done[i]) and S[j,d[i]]>0 and coin[i]>0:
                        coin[i]-=1; coin[j]+=1; S[j,d[i]]-=1; done[i]=True; res|=1; gj=d[i]; met[t]+=1
                    if (not done[j]) and S[i,d[j]]>0 and coin[j]>0:
                        coin[j]-=1; coin[i]+=1; S[i,d[j]]-=1; done[j]=True; res|=2; gi=d[j]; met[t]+=1
                else:
                    for s in range(2):
                        x=i if s==0 else j
                        pouch=S[x].sum()-S[x,p[x]]
                        top=0.0
                        for g in range(G):
                            if g!=p[x]: top=max(top,A[x,g]*(1-SP[g]))
                        for g in range(G):
                            ok[s,g]=False
                            if (not done[x]) and g==d[x]: ok[s,g]=True
                            elif g!=p[x] and pouch<room and A[x,g]*(1-SP[g])>=keep*top and A[x,g]*(1-SP[g])>margin*A[x,p[x]]*(1-SP[p[x]]): ok[s,g]=True
                    best=0.0
                    for a in range(G):          # i gives a
                        if S[i,a]<1 or not ok[1,a]: continue
                        for b in range(G):      # j gives b
                            if a==b or S[j,b]<1 or not ok[0,b]: continue
                            ni=(not done[i]) and b==d[i]; nj=(not done[j]) and a==d[j]
                            sc=(2.0 if ni else 0.0)+(2.0 if nj else 0.0)
                            if sc==0: continue   # a swap happens only if at least one person gets what they need
                            sc+=(.3 if a==p[i] else 0)+(.3 if b==p[j] else 0)+.01*np.random.random()
                            if sc>best: best=sc; gi=a; gj=b
                    if best>0:
                        ni=(not done[i]) and gj==d[i]; nj=(not done[j]) and gi==d[j]
                        S[i,gi]-=1; S[j,gj]-=1
                        if ni: done[i]=True; res|=1; met[t]+=1
                        else: S[i,gj]+=1; stone[t,gj]+=1
                        if nj: done[j]=True; res|=2; met[t]+=1
                        else: S[j,gi]+=1; stone[t,gi]+=1
                        cnt[t]+=1
                    for g in range(G):
                        A[i,g]+=lr*((1.0 if ok[1,g] else 0.0)-A[i,g])
                        A[j,g]+=lr*((1.0 if ok[0,g] else 0.0)-A[j,g])
                if nl<len(log):
                    log[nl]=np.array([t,r,i,j,gi,gj,res]); nl+=1
        for i in range(N):
            if not al[i]: continue
            if done[i]: dry[i]=0; d[i]=(p[i]+1+np.random.randint(G-1))%G
            else:
                dry[i]+=1
                if dry[i]>=patience: al[i]=False
            for g in range(G):
                for u in range(S[i,g]):
                    if np.random.random()<SP[g]: S[i,g]-=1
    return nl
def go(seed,N=100,days=100,ban=20,R=10,margin=1.25,lr=.01,patience=10,room=3,keep=.85,SP=SPOIL):
    log=np.zeros((days*R*N//2+10,7),np.int64); stk=np.zeros((days,N,6),np.int64)
    need=np.zeros((days,N),np.int64);alive=np.zeros((days,N),np.bool_)
    met=np.zeros(days,np.int64);cnt=np.zeros(days,np.int64);stone=np.zeros((days,6),np.int64);mA=np.zeros((days,6))
    nl=run(seed,N,days,ban,R,margin,lr,patience,room,keep,SP,log,stk,need,alive,met,cnt,stone,mA)
    return dict(log=log[:nl],stk=stk,need=need,alive=alive,met=met,cnt=cnt,stone=stone,A=mA)
