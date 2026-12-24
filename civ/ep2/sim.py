import numpy as np, numba as nb
"""One bakery, 100 people, one lie.
Every morning 100 loaves are baked and put on the shelf (it holds 100 spare loaves too). Everyone queues in a random order and eats one loaf a day.
A calm person takes what they need for today. A person who believes the lie wants EXTRA more at home, just in case.
Every evening each person talks with TALK of their 6 friends. If a friend believes the lie, they start to believe it with chance PB.
Anyone who finds fewer than LOW loaves on the shelf believes it at once, rumour or not.
A believer who finds the shelf at least half full DOUBT days running stops believing it, and the rumour alone can not fool them again.
LIMIT is the most loaves one person may take per day (0 = no limit). All luck is drawn first, so two runs with one seed differ only by the rule."""
@nb.njit
def core(order,chat,luck,F,first,N,days,lie,spare,extra,PB,LOW,DOUBT,LIMIT,shelf0,took,before,bel,home,hungry,src,told):
    h=np.zeros(N,np.int64);b=np.zeros(N,np.bool_);im=np.zeros(N,np.bool_);ok=np.zeros(N,np.int64);sh=spare
    for t in range(days):
        if t==lie:b[first]=True;ok[first]=0;src[t,first]=-2
        for i in range(N):bel[t,i]=b[i]
        sh+=N;shelf0[t]=sh;half=sh
        for k in range(N):
            i=order[t,k];before[t,k]=sh
            if sh<LOW:
                if not b[i]:src[t,i]=-3
                b[i]=True;ok[i]=0
            elif sh>=(N+spare)//2:ok[i]+=1
            else:ok[i]=0
            w=max(0,1+(extra if b[i] else 0)-h[i])
            if LIMIT:w=min(w,LIMIT)
            w=min(w,sh);sh-=w;h[i]+=w;took[t,k]=w
            if b[i] and ok[i]>=DOUBT:b[i]=False;im[i]=True
        for i in range(N):
            if h[i]>0:h[i]-=1
            else:hungry[t,i]=True
            home[t,i]=h[i]
        nw=b.copy()
        for i in range(N):
            for c in range(chat.shape[2]):
                j=F[i,chat[t,i,c]]
                if b[j] and not b[i] and not im[i] and not nw[i] and luck[t,i,c]<PB:nw[i]=True;ok[i]=0;src[t+1 if t+1<days else t,i]=j
        b[:]=nw
def go(seed,limit=0,N=100,days=40,lie=9,spare=100,extra=4,talk=2,PB=.5,LOW=30,DOUBT=5,tell=True):
    g=np.random.default_rng(seed);order=np.array([g.permutation(N) for _ in range(days)])
    F=np.array([g.choice([j for j in range(N) if j!=i],6,replace=False) for i in range(N)])
    chat=np.array([[g.choice(6,talk,replace=False) for i in range(N)] for t in range(days)]);luck=g.random((days,N,talk));first=int(g.integers(N))
    o=dict(order=order,first=first,F=F,shelf0=np.zeros(days,np.int64),took=np.zeros((days,N),np.int64),before=np.zeros((days,N),np.int64),bel=np.zeros((days,N),np.bool_),home=np.zeros((days,N),np.int64),hungry=np.zeros((days,N),np.bool_),src=np.full((days,N),-1))
    core(order,chat,luck,F,first,N,days,lie if tell else 999,spare,extra,PB,LOW,DOUBT,limit,o['shelf0'],o['took'],o['before'],o['bel'],o['home'],o['hungry'],o['src'],0)
    o['end']=o['shelf0']-o['took'].sum(1);return o
