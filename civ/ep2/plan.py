import sim,numpy as np,json,os
from scipy.optimize import linear_sum_assignment
FPS=30;N=100
CUT=[('hook',0),('true',1.8),('village',3.85),('rule',7.5),('lie',13.4),('spread',18.1),('extra',20.75),('low',25.2),('empty',29.7667),('cups',33.35),('rewind',39.65),('full',44.3),('fade',49.2),('next',52.6),('end',56.8)]
A=sim.go(4,0);B=sim.go(4,1);L=A['first'];rng=np.random.default_rng(5)
NF={a[0]:(round(a[1]*FPS),round(b[1]*FPS)) for a,b in zip(CUT,CUT[1:])};START=dict(CUT);META={}
os.makedirs('plan',exist_ok=True);ez=lambda u:(lambda v:v*v*(3-2*v))(np.clip(u,0,1))
# columns: x z heading phase walk carry red reach alive
def save(name,D,shelf,hud=None,**k):
    a,b=NF[name];assert len(D)==b-a==len(shelf),(name,len(D),b-a,len(shelf));D.astype(np.float32).tofile(f'plan/{name}.bin')
    META[name]=dict(start=a,frames=b-a,shelf=[int(x) for x in shelf],hud=hud or [],**k)
new=lambda name:np.zeros((NF[name][1]-NF[name][0],N,9))
def spots(n,R=12.4,seed=3,bak=True):
    g=np.random.default_rng(seed);sp=[]
    while len(sp)<n:
        c=g.uniform(-R,R,(300,2));c=c[(np.hypot(c[:,0],c[:,1])<R)&~(bak&(c[:,1]<-4.6)&(abs(c[:,0])<4.6))&(np.hypot(c[:,0]-5.6,c[:,1]+8.6)>2.6)]
        d=[min([9]+[np.hypot(*(x-y)) for y in sp]) for x in c];sp.append(c[int(np.argmax(d))])
    return np.array(sp)
def mill(name,steps,red,carry,seed,shelf,hud=None,walk=.62,**k):
    """people walk between chat spots, pairs facing each other. red(i,t), carry(i)"""
    D=new(name);F=len(D);g=np.random.default_rng(seed);sp=spots(52,seed=seed);P=None;H=np.zeros(N);ph=g.uniform(0,6,N);f0=0
    for s,dur in enumerate(steps):
        n=F-f0 if dur is None else round(dur*FPS);pr=g.permutation(N).reshape(-1,2);T=np.zeros((N,2));part=np.zeros(N,int)
        if P is None:asg=np.arange(50)
        else:
            mid=(P[pr[:,0]]+P[pr[:,1]])/2;asg=linear_sum_assignment(((mid[:,None]-sp[None])**2).sum(-1))[1]
        for (i,j),q in zip(pr,asg):
            an=g.uniform(0,6.28) if P is None else np.arctan2(*(P[j]-P[i])[::-1]);u=np.array([np.cos(an),np.sin(an)])*.5;T[i]=sp[q]-u;T[j]=sp[q]+u;part[i]=j;part[j]=i
        if P is None:
            P=T.copy()
            for i in range(N):H[i]=np.arctan2(*(P[part[i]]-P[i]))
        P0=P.copy();nw=max(1,int(n*walk));stag=g.uniform(0,.22,N)
        for f in range(n):
            u=np.clip((f/nw-stag)/.78,0,1);des=P0+(T-P0)*ez(u)[:,None];w=np.sin(np.pi*u)[:,None];q=P+(des-P)*.55
            for _ in range(2):
                dd=q[:,None]-q[None];ds=np.sqrt((dd**2).sum(-1))+1e-6;np.fill_diagonal(ds,9);q+=((np.clip(.8-ds,0,.8)/ds)[...,None]*dd*.45).sum(1)*w
            v=q-P;sv=np.hypot(v[:,0],v[:,1]);P=q
            for i in range(N):
                tg=np.arctan2(v[i,0],v[i,1]) if sv[i]>.02 else np.arctan2(*(P[part[i]]-P[i]));H[i]+=((tg-H[i]+np.pi)%(2*np.pi)-np.pi)*.28
            ph+=np.minimum(sv*4.2,.62);t=(f0+f)/FPS
            for i in range(N):D[f0+f,i]=(*P[i],H[i],ph[i],min(1,sv[i]/.06),carry(i),red(i,t),0,1)
        f0+=n
    save(name,D,shelf,hud,**k)
# ---- the queue: comes up x=-.8 towards the shelf (front at z=-7.87), turns in front of it, leaves on x=.95
RR=.875;XC=.075;ZC=-6.05;S0=ZC-22
def path(s):   # s=0 at the shelf
    h=np.pi*RR/2
    if s<-h:return XC-RR,ZC-(s+h),np.pi
    if s>h:return XC+RR,ZC+(s-h),0.
    a=s/RR;return XC+RR*np.sin(a),ZC-RR*np.cos(a),np.pi/2+(-a)+0. if False else np.arctan2(np.cos(a),np.sin(a))
def queue(D,frames,o,day,k0,rate,sp=.86):
    """frames: list of frame numbers in D; person k0 is at the shelf at the start. returns loaves on the shelf per frame"""
    od=o['order'][day];tk=o['took'][day];bf=o['before'][day];sh=[]
    for n,f in enumerate(frames):
        q=n/FPS*rate;i0=int(q);u=q-i0;c=k0+i0+ez((u-.5)/.5);mv=np.sin(np.pi*np.clip((u-.5)/.5,0,1))
        served=min(99,k0+i0-(0 if u>.28 else 1));sh.append(bf[k0] if served<k0 else bf[served]-tk[served])
        for k in range(N):
            s=(c-k)*sp
            if not -20<s<15:continue
            x,z,h=path(s);i=od[k];at=np.exp(-(s/.28)**2);d=(np.pi-h+np.pi)%(2*np.pi)-np.pi;done=k<=served
            D[f,i]=(x,z,h+d*at,c*2*np.pi*.62+k,mv*.9,tk[k] if done else 0,o['bel'][day,i] or (o['src'][day,i]==-3 and k<=served),at*max(0,1-abs(u-.25)/.25) if k==served or k==served+1 else 0,1)
    return sh
def around(D,ids,pos,face,carry=0,red=lambda i,t:0,sway=.07):
    for f in range(len(D)):
        for i,(x,z),h in zip(ids,pos,face):D[f,i]=(x,z,h+sway*np.sin(f/FPS*1.1+i),0,0,carry(i) if callable(carry) else carry,red(i,f/FPS),0,1)
calm=lambda i,t:0
# hook: she stands in the lane, neighbours behind her
D=new('hook');oth=[i for i in range(N) if i!=L];bgp=spots(26,seed=9);bgp=bgp[(bgp[:,1]<1.2)|(abs(bgp[:,0])>3.2)][:22]
around(D,oth[:len(bgp)],bgp,rng.uniform(-3,3,len(bgp)),0)
for f in range(len(D)):D[f,L]=(.0,3.2,.12,0,0,0,ez((f/FPS-1.15)/.3),0,1)
save('hook',D,[200]*len(D))
# true: real shelf on day 14, from the first shopper to the last, sped up
D=new('true');F=len(D);d=13;ids=[int(i) for i in A['order'][d][-12:]]
pos=[(-1.75,-5.2),(-.95,-4.7),(1.0,-4.75),(1.8,-5.25),(-2.3,-4.0),(-1.35,-3.6),(1.4,-3.55),(2.3,-4.1),(-.45,-3.9),(.5,-3.85),(-1.9,-2.8),(1.95,-2.7)]
around(D,ids,pos,[np.pi-np.arctan2(-x,3+0*z)*0+(.25*np.sign(x) if abs(x)>1 else 0) for x,z in pos],0,lambda i,t:0)
bf=np.r_[A['before'][d],0];sh=[bf[int(min(100,max(0,(f/FPS-.05)/1.0)*100))] for f in range(F)]
for f in range(F):
    for i in ids:D[f,i,6]=ez((f/FPS-.95-.03*(i%7))/.2)
save('true',D,sh,day=14)
# village: day 9, nobody has heard anything
mill('village',[None],calm,lambda i:1 if i%3==0 else 0,11,[200]*(NF['village'][1]-NF['village'][0]),walk=.8)
# rule: first shoppers of day 9, then the last ones. 200 becomes 100
D=new('rule');F=len(D);c=round((10.85-START['rule'])*FPS)
s1=queue(D,range(c),A,8,0,2.4);s2=queue(D,range(c,F),A,8,95,2.4)
k=round(4/2.4*FPS)
save('rule',D,s1+s2,cut=c);print('rule shelf',s1[0],s1[-1],s2[0],s2[-1])
# lie: day 10 morning, the shelf is full
D=new('lie');ids=[int(i) for i in A['order'][9][:7] if i!=L];pos=[(-1.75,-6.2),(1.9,-6.0),(2.6,-4.4),(-2.7,-4.6),(-3.3,-2.6),(3.3,-2.2),(2.2,-7.0)]
around(D,ids,pos,[np.pi-.5*np.sign(-x) if z<-5 else -np.sign(x)*1.3 for x,z in pos],1)
for f in range(len(D)):
    t=f/FPS;D[f,L]=(-.42,-3.3,.10,0,0,0,ez((t-3.0)/.35),0,1)
save('lie',D,[200]*len(D),hud=[[10]]*len(D))
# spread: the real chain of who told whom, day 10 to 14 (told by a friend only)
gen={L:0};par={};wave=[[],[],[],[]]
for w,t in enumerate((10,11,12,13)):
    for i in np.where(A['src'][t]>=0)[0]:gen[int(i)]=w+1;par[int(i)]=int(A['src'][t,i]);wave[w].append(int(i))
print('told per wave',[len(w) for w in wave],wave[0])
sp=spots(100,R=9.6,seed=6,bak=False);sp=sp[np.argsort(np.hypot(sp[:,0],sp[:,1]))];pos={L:np.array([0.,0.])};free=[p for p in sp if np.hypot(*p)>1.0]
for w in wave:
    for i in w:
        q=pos[par[i]];j=int(np.argmin([abs(np.hypot(*(p-q))-(1.9 if gen[i]<3 else 1.6))+.15*(np.hypot(*p)<np.hypot(*q)) for p in free]));pos[i]=free.pop(j)
rest=[i for i in range(N) if i not in pos];g=np.random.default_rng(2)
for i,p in zip(rest,free):pos[i]=p
rest=[i for i in rest if i in pos];WT=[18.95,19.65,20.0,20.3];D=new('spread');F=len(D);ev=[];tt={L:-9}
for w,ids in enumerate(wave):
    for n,i in enumerate(ids):tt[i]=WT[w]-START['spread']+(n*.16 if w==0 else n*.03);ev.append([par[i],i,round(tt[i],3)])
kids={}
for i,p in par.items():kids.setdefault(p,[]).append(i)
allid=list(pos);hd={i:g.uniform(-3,3) for i in allid}
for i in allid:
    if i in par:hd[i]=np.arctan2(*(pos[par[i]]-pos[i]))
for f in range(F):
    t=f/FPS
    for i in allid:
        h=hd[i]
        if i in kids:
            c=[k for k in kids[i] if t<tt[k]+.1] or [kids[i][-1]]
            if t>tt[c[0]]-.45 or i==L:h=np.arctan2(*(pos[c[0]]-pos[i]))
        pr=D[f-1,i,2] if f else h;h=pr+((h-pr+np.pi)%(2*np.pi)-np.pi)*.3
        D[f,i]=(*pos[i],h,0,0,0,ez((t-tt.get(i,99))/.16),0,1)
save('spread',D,[100]*F,ev=ev,L=L)
# extra: day 13, the stretch of the queue with the most believers
d=12;tk=A['took'][d];n=NF['extra'][1]-NF['extra'][0];rate=2.3;m=int(n/FPS*rate);w=[(tk[k-3:k+m-2]==5).sum() for k in range(3,100-m)];k0=3+int(np.argmax(w))+3;print('extra from',k0,tk[k0-6:k0+m])
D=new('extra');s=queue(D,range(n),A,d,k0,rate);save('extra',D,s,day=13)
# low: day 11 to 14, morning to evening each day, real shelf
D=new('low');F=len(D);seg=[(10,0,.75),(11,.75,1.45),(12,1.45,2.2),(13,2.2,3.35)];sh=[];hud=[]
for f in range(F):
    t=f/FPS
    for d,a,b in seg:
        if t<b or d==13:break
    k=int(np.clip((t-a)/(b-a),0,1)*100);bf=np.r_[A['before'][d],A['end'][d]];sh.append(bf[k]);hud.append([d+1,int(bf[k])])
see=[int(i) for i in A['order'][13] if A['src'][13,i]==-3][:6];print('saw it',len(see))
pos=[(-1.2,-6.0),(1.25,-6.0),(-.72,-4.8),(.78,-4.9),(-1.75,-5.2),(1.85,-5.1)]
low=next(f for f in range(F) if hud[f][0]==14 and sh[f]<30)/FPS;print('under 30 at',low)
around(D,see,pos,[np.pi+x*.18 for x,z in pos],0,lambda i,t:ez((t-low-.12*see.index(i))/.2))
save('low',D,sh,hud)
# empty: exactly the 48 people who got nothing on day 15
hu=[int(i) for i in np.where(A['hungry'][14])[0]];assert len(hu)==48
D=new('empty');F=len(D);pos=[]
for r,w in enumerate([2,3,3,4,4,5,5,6,6,6,4]):pos+=[((c-(w-1)/2)*.74+.08*np.sin(r*3+c)+(.18 if r%2 and w<6 else 0),-3.0+r*1.02+.12*np.cos(c*2+r)) for c in range(w)]
assert len(pos)==48
pos=pos[:48];go=1.95
P=np.array(pos)
for f in range(F):
    t=f/FPS
    for n,(i,(x,z)) in enumerate(zip(hu,pos)):
        t0=go+.7*(1-z/6.0)*.35+.25*((n*7)%5)/5;u=ez((t-t0)/.55);v=max(0,t-t0-.45)*1.05;h=np.pi*(1+(-u if n%2 else u))
        D[f,i]=(x+v*.12*np.sign(x),z+v,h if u<1 else 0.12*np.sign(x),v*6.5,min(1,v*3)*.8,0,1 if A['bel'][14,i] or A['src'][14,i]==-3 else 0,0,1)
save('empty',D,[0]*F)
# cupboards: loaves at home on the evening of day 15
hm=[int(x) for x in A['home'][14]];assert sum(hm)==158
D=new('cups');save('cups',D,[0]*len(D),homes=hm)
# rewind: the shelf fills again, day 15 back to day 10
D=new('rewind');F=len(D);sh=[];hud=[];seq=[]
for d in range(9,15):
    b=A['before'][d]
    for k in range(0,100,2):seq.append((d+1,int(b[k])))
seq=seq[::-1]
for f in range(F):
    u=ez((f/FPS-.15)/2.0);d,v=seq[min(len(seq)-1,int(u*len(seq)))];sh.append(v);hud.append([d,v])
assert sh[-1]==200;ids=[int(i) for i in B['order'][9][:4]];pos=[(-2.2,-5.2),(2.25,-5.3),(-2.9,-3.6),(2.95,-3.7)]
around(D,ids,pos,[np.pi-.35*np.sign(-x) for x,z in pos],0);save('rewind',D,sh,hud)
# full: day 18 with the rule. all 100 people line up, 76 believe the lie. then the shelf next morning
D=new('full');F=len(D);c=round((47.05-START['full'])*FPS);d=17;od=B['order'][d]
def snake(s):
    W_=5.6;gap=1.32;row=int(s//(W_+gap));u=s-row*(W_+gap);sg=1 if row%2==0 else -1;z=-5.2+row*gap
    if u<W_:return sg*(-W_/2+u),z,-sg*np.pi/2
    a=(u-W_)/gap*np.pi;return sg*(W_/2+np.sin(a)*gap/2),z+gap/2-np.cos(a)*gap/2,np.arctan2(sg*np.cos(a),np.sin(a))+np.pi
for f in range(c):
    t=f/FPS;q=t*1.7;i0=int(q);u=q-i0;cc=i0+ez((u-.45)/.55);mv=np.sin(np.pi*np.clip((u-.45)/.55,0,1))
    for k in range(N):
        s=(k-cc)*.70+4.0;x,z,h=snake(max(0,s));D[f,od[k]]=(x,z,h,cc*3.9+k,mv*.7,0,B['bel'][d,od[k]],0,1)
s2=queue(D,range(c,F),B,18,0,2.2);print('full morning',s2[0],s2[-1],'believers',B['bel'][17].sum())
save('full',D,[200]*c+s2,cut=c)
# fade: day 18 to 26 with the rule
F=NF['fade'][1]-NF['fade'][0];hud=[]
for f in range(F):
    d=17+min(8,int((f/FPS)/1.45*8.0001));hud.append([d+1,int(B['bel'][d].sum())])
assert hud[-1]==[26,0]
mill('fade',[1.7,None],lambda i,t:float(B['bel'][hud[min(F-1,int(round(t*FPS)))][0]-1,i]),lambda i:0,21,[100]*F,hud,walk=.7)
mill('next',[2.0,None],calm,lambda i:1 if i%2 else 0,31,[100]*(NF['next'][1]-NF['next'][0]),walk=.7)
json.dump(META,open('plan/meta.json','w'))
