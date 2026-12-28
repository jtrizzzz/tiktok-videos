import numpy as np,soundfile as sf,json,plan
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;P=json.load(open('plan/meta.json'));D=P['frames']/30;N=int(D*SR);rng=np.random.default_rng(12);C=P['contacts'];K=P['chomps'];T0=P['t0'];FALL=P['fall'];END=P['end']
X=np.zeros((N+SR*4,2));A=np.zeros((N+SR*4,2));M=np.zeros((N+SR*4,2));n_=np.arange(N+SR*4)/SR
def add(B,s,t,g=1,p=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    e=min(len(B),i+len(s));s=s[:e-i];B[i:e,0]+=s*g*np.sqrt((1-p)/2)*1.4;B[i:e,1]+=s*g*np.sqrt((1+p)/2)*1.4
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda t:rng.normal(0,1,len(t))
def f(x,c,k='low',o=2):return sosfilt(butter(o,c,k,fs=SR,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
def fade(t,a,b):return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/b).clip(0)
tt=np.arange(0,D+4,.01);H=np.array([plan.h(min(x,D)) if x>=T0 else 0 for x in tt]);V=np.abs(np.gradient(np.log(H+1)))*100;lh=np.log10(H+1)
# ---- a hot afternoon at the town pool: water lapping at the gutters, a few splashes, cicadas in the palms. It fades as you rise
near=np.interp(n_,tt,np.clip(1-lh/1.9,0,1));dusk=n_<0
lap=f(rng.normal(0,1,len(n_)),[180,1400],'band')*(.55+.45*np.abs(np.sin(2*np.pi*n_/1.7))**3);A+=(lap*near*.05)[:,None]*np.array([1.1,.9])
def splash():
    t=T(.7);return f(nz(t),[400,5000],'band')*np.exp(-t*7)*(1-np.exp(-t*60))*.5+f(nz(t),[2500,9000],'band')*np.exp(-t*14)*.15
q=T0+.6
while q<D:add(A,splash(),q,.05*rng.uniform(.5,1),rng.uniform(-.8,.8));q+=rng.uniform(1.6,3.4)
cic=f(rng.normal(0,1,len(n_)),[3800,6800],'band')*(.5+.5*np.sin(2*np.pi*n_*38))*(.6+.4*np.sin(2*np.pi*n_/4.3))
A+=(cic*np.interp(n_,tt,np.clip(1-lh/2.4,0,1))*.022)[:,None]*np.array([.8,1.2])
hum=f(rng.normal(0,1,len(n_)),[60,320],'band');A+=(hum*np.interp(n_,tt,np.clip(1-np.abs(lh-2.2)/1.6,0,1))*.03)[:,None]
# the lifeguard's whistle, two short blasts while he is on screen
for q in(plan.L2+.05,plan.L2+.42):
    t=T(.26);fr_=3100+80*np.sin(2*np.pi*31*t);add(X,(np.sin(2*np.pi*np.cumsum(fr_)/SR)+.3*f(nz(t),[2500,4500],'band'))*np.minimum(1,t/.01)*np.minimum(1,(t[-1]-t)/.03)*.16,q,.30,.5)
# ---- wind: louder with speed, thinner with height, gone above the air
thin=np.interp(lh,[0,3.3,4.2,4.75,5.1],[1,1,.6,.12,0]);w=np.interp(n_,tt,np.clip(V/5,0,1.25)*thin*np.clip(lh/.7,0,1)+.16*np.clip((lh-1)/1.5,0,1)*thin);w=np.convolve(w,np.ones(2400)/2400,'same')
lo=f(rng.normal(0,1,len(n_)),[90,480],'band');hi=f(rng.normal(0,1,len(n_)),[700,3600],'band');A+=(w*(lo*1.0+hi*.45*np.clip(w,0,1))*(.85+.15*np.sin(2*np.pi*3.1*n_))*.17)[:,None]
# ---- each tiptoe: a sneaker squeaks on the step and the ladder clicks, then the whole ladder groans and rings as it grows, deeper every time
def crunch():
    # the board flexes under you as you pull back: a creak of fibreglass, a dull thunk on the fulcrum and a low wobble
    t=T(.6);cr=f(nz(t),[700,2600],'band')*np.exp(-t*18)*.25;th=np.sin(2*np.pi*(70+30*np.exp(-t*30))*t)*np.exp(-t*12)*.7
    wb=np.sin(2*np.pi*95*t)*np.sin(2*np.pi*7*t)*np.exp(-t*6)*.25;sq=np.sin(2*np.pi*np.cumsum(1700+400*np.sin(2*np.pi*12*t))/SR)*np.exp(-t*30)*.08
    return cr+th+wb+sq
def grow(k,d):
    t=T(d+.6);u=np.clip(t/d,0,1);base=150/(1.6**k);x=f(nz(t),[max(30,base*.5),base*6],'band')*np.sin(np.pi*np.clip(u,0,1))**.7*1.1
    cr=(rng.random(len(t))>.9985-.0003*k)*1.0;x=x+f(cr,[300,2500],'band')*5*np.sin(np.pi*u)
    x=x+sum(np.sin(2*np.pi*np.cumsum(base*q*(1+.6*u))/SR)*g for q,g in((1,.22),(2.76,.07),(5.4,.03)))*np.sin(np.pi*u);return x*fade(t,.05,.4)
DG=plan.DG
for i,(k_,c) in enumerate(zip(K,C)):add(X,crunch(),k_-.02,.55,-.2 if i else 0);add(X,grow(i,DG[i]),c,.42+.04*i)
# ---- space: one low, slow tone, your breath and your heart
HI_=C[-1]+1.2;t=T(D-HI_);add(A,sum(np.sin(2*np.pi*q*t+q)*a for q,a in((48,.5),(72.3,.3),(96.4,.2)))*fade(t,.8,.5)*.20,HI_,.6)
for j,q in enumerate(np.arange(HI_+.6,D-.3,.92)):
    for d,g in((0,1),(.17,.65)):t=T(.2);add(X,np.sin(2*np.pi*(46+18*np.exp(-t*40))*t)*np.exp(-t*19)*g,q+d,.42)
for j,q in enumerate((HI_+.9,HI_+2.6,END+.6)):t=T(.85);add(A,f(nz(t),[500,2400] if j%2 else [900,3400],'band')*np.sin(np.pi*t/t[-1])**2*.35,q,.17)
# ---- music: a small tune that gains a part with every bounce
CH=[[55,62,67],[55,62,67],[52,59,67],[57,64,69],[53,60,69],[55,62,71],[50,57,66]]
def pluck(m,d=.5,b=6):t=T(d);v=hz(m);return sum(np.sin(2*np.pi*v*j*t)*np.exp(-t*(b+3*j))/j for j in range(1,6))*np.minimum(1,t/.003)*.5
def pad(ms,d,c):
    t=T(d);x=0
    for m in ms:
        for k in(-.06,.06):v=hz(m+k);x=x+sum(np.sin(2*np.pi*v*j*t+rng.uniform(0,6))/j for j in range(1,7))
    return f(x,c)*fade(t,min(.5,d/3),min(.6,d/3))*.045
def kick():t=T(.24);return np.sin(2*np.pi*(46*t+5.5*(1-np.exp(-t*34))))*np.exp(-t*13)
def tick():t=T(.05);return f(nz(t),6000,'high')*np.exp(-t*90)
ends=C[1:]+[END];st=60/116/2
add(M,pad(CH[0],C[0]-T0,600),T0,.9)
for q in np.arange(T0+.2,C[0]-.3,st*2):add(M,pluck(CH[0][int(round((q-T0)/st/2))%3]+12),q,.35)
for i,(a,b) in enumerate(zip(C,ends)):
    c=CH[i]
    if i==len(C)-1:add(M,pad([50,57,66,69],D-a,1500),a+.1,1.25);continue
    add(M,pad(c,b-a+.2,700+260*i),a,.8+.12*i)
    for k,q in enumerate(np.arange(a,b-.12,st)):
        add(M,pluck(c[(k*2)%3]+(24 if k%4==3 else 12)),q,.30+.03*i,.35*(-1)**k)
        if i>1 and k%2==0:add(M,pluck(c[0]-12,.4,5),q,.55)
        if i>2 and k%4==0:add(M,kick(),q,.75)
        if i>3 and k%2:add(M,tick(),q,.13,.2)
    # a held breath before each big landing
    g=int((b-.16)*SR);e=int(b*SR);M[g:e]*=np.linspace(1,.12,e-g)[:,None]
ir=rng.normal(0,1,(int(1.4*SR),2))*np.exp(-T(1.4)*4)[:,None];ir/=np.sqrt((ir**2).sum(0));M+=.22*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);sp=np.interp(n_,[0,C[-1]+.6,C[-1]+1.3,D],[.04,.04,.35,.35])[:,None];X=X+sp*np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1)
# clouds muffle
mu=np.interp(n_,tt,np.where((tt>K[2])&(tt<C[3]+DG[3]),np.exp(-((np.log(H+1)-np.log(2400))/.30)**2),0))[:,None]
for Q in(A,X,M):Q[:]=Q*(1-.8*mu)+mu*.8*np.stack([f(Q[:,c],420) for c in(0,1)],1)
# the music steps back for the last two lines
e=int((END-.1)*SR);cut=np.ones(len(n_));cut[e:]=.35+.65*np.exp(-np.arange(len(n_)-e)/SR/.4);M*=cut[:,None]
# ---- cold open borrows its own shot, the rewind runs it all backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR)
for Q in(A,X,M):Q[:r0]=Q[h0:h0+r0].copy();k_=int(.02*SR);Q[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;s=np.linspace(h0+r0,r1+SR,L_).astype(int);Q[r0:r1]=np.stack([f(Q[s][:,c],[120,5200],'band') for c in(0,1)],1)*.35*np.linspace(1,.2,L_)[:,None]
t=T(T0-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(1500-1150*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.5)
v,_=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);VO=np.zeros(len(X));VO[:min(len(v),len(VO))]=v[:len(VO)];e_=np.clip(f(np.abs(VO),6)/.11,0,1);d1=(1-.42*e_)[:,None]
g={'effects':(X,.72),'ambience':(A,1.6),'music':(M,.36)};out=(sum(q*k for q,k in g.values())*d1+VO[:,None]*.82)[:N];k=int(.25*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(VO[:N][on]*.82),{a:db((q*k*d1)[:N][on]) for a,(q,k) in g.items()});sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
