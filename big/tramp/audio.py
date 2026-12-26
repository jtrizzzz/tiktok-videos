import numpy as np,soundfile as sf,json,plan
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;P=json.load(open('plan/meta.json'));D=P['frames']/30;N=int(D*SR);rng=np.random.default_rng(12);C=P['contacts'];T0=P['t0'];FALL=P['fall'];END=P['end']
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
# ---- the yard: birds, a far mower, leaves. It fades as you leave it behind
near=np.interp(n_,tt,np.clip(1-lh/1.9,0,1));dusk=n_>FALL
def bird(k):
    t=T(.10+.05*k);b=rng.uniform(2700,4300);return np.sin(2*np.pi*np.cumsum(b+700*np.sin(2*np.pi*rng.uniform(9,16)*t))/SR)*np.sin(np.pi*t/t[-1])*.2
B_=np.zeros_like(A);q=T0
while q<D:
    for j in range(rng.integers(2,5)):add(B_,bird(j%2),q+j*.15,.20,rng.uniform(-.8,.8))
    q+=rng.uniform(.5,1.5)
A+=B_*(near*np.where(dusk,.35,1))[:,None]
lv=f(rng.normal(0,1,len(n_)),[500,3000],'band')*(.7+.3*np.sin(2*np.pi*.23*n_));A+=(lv*near*.022)[:,None]
mw=f(np.sign(np.sin(2*np.pi*(84+1.5*np.sin(2*np.pi*.3*n_))*n_)),[120,700],'band');A+=(mw*near*(~dusk)*.010)[:,None]*np.array([1.4,.6])
cr=np.sin(2*np.pi*4300*n_)*(np.sin(2*np.pi*31*n_)>0)*(np.sin(2*np.pi*1.6*n_)>.1);A+=(cr*near*dusk*.007)[:,None]
# ---- wind: louder with speed, thinner with height, gone above the air
thin=np.interp(lh,[0,3.3,4.2,4.75,5.1],[1,1,.6,.12,0]);w=np.interp(n_,tt,np.clip(V/5,0,1.25)*thin*np.clip(lh/.7,0,1)+.16*np.clip((lh-1)/1.5,0,1)*thin);w=np.convolve(w,np.ones(2400)/2400,'same')
lo=f(rng.normal(0,1,len(n_)),[90,480],'band');hi=f(rng.normal(0,1,len(n_)),[700,3600],'band');A+=(w*(lo*1.0+hi*.45*np.clip(w,0,1))*(.85+.15*np.sin(2*np.pi*3.1*n_))*.17)[:,None]
# ---- the mat: a deep push, then the ring of 72 springs, brighter and longer each time
def push(k):
    t=T(.5);return np.sin(2*np.pi*(52+38*np.exp(-t*26))*t)*np.exp(-t*8.5)*(.6+.08*k)+f(nz(t),[90,900],'band')*np.exp(-t*20)*.35
def springs(k):
    t=T(.75+.10*k);s=0
    for i in range(16):v=rng.uniform(380,1500);s=s+np.sin(2*np.pi*v*(t+.006*np.sin(2*np.pi*7*t)*np.exp(-t*4))+rng.uniform(0,6))*np.exp(-t*rng.uniform(5,11))*(700/v)**.7
    return s*.075*np.minimum(1,t/.004)
for i,c in enumerate(C):k=i+1;add(X,push(k),c-.09,.60);add(X,springs(k),c-.03,.42+.03*k);t=T(.55);add(X,f(nz(t),[260+70*k,1500+260*k],'band')*np.sin(np.pi*np.clip(t/.5,0,1))**2*np.exp(-t*2),c+.02,.13*k**.6)
for q in np.arange(T0+.2,C[0]-.35,1/1.15):add(X,push(0)*.45+springs(0)[:24000]*.25 if len(springs(0))>24000 else push(0)*.45,q+.66,.30)
# cloud: everything goes soft for a moment
for c in[x for x in tt if x<D and x>C[4] and abs(plan.h(x)-1500)<220]:pass
# ---- Dad's ratchet and a dropped pole, over on your left
for q in(T0+1.75,T0+3.05):
    for j in range(6):t=T(.03);add(A,(f(nz(t),[2200,6500],'band')+np.sin(2*np.pi*3100*t)*.6)*np.exp(-t*190),q+j*.062,.16,-.6)
t=T(.8);add(A,sum(np.sin(2*np.pi*v*t)*np.exp(-t*d) for v,d in((620,6),(1710,8),(3330,11)))*.16,C[1]+.95,.20,-.5)
# ---- space: one low, slow tone, your breath and your heart
t=T(FALL-C[6]-1.0);add(A,sum(np.sin(2*np.pi*q*t+q)*a for q,a in((48,.5),(72.3,.3),(96.4,.2)))*fade(t,.8,.5)*.20,C[6]+1.1,.6)
for j,q in enumerate(np.arange(C[6]+1.7,FALL-.1,.92)):
    for d,g in((0,1),(.17,.65)):t=T(.2);add(X,np.sin(2*np.pi*(46+18*np.exp(-t*40))*t)*np.exp(-t*19)*g,q+d,.42)
for j,q in enumerate((C[6]+2.0,C[6]+3.1)):t=T(.85);add(A,f(nz(t),[500,2400] if j%2 else [900,3400],'band')*np.sin(np.pi*t/t[-1])**2*.35,q,.17)
# ---- the fall: a roar that rises, then nothing
d=END-.16-FALL;t=T(d);u=t/d;add(X,(f(nz(t),[70,600],'band')*1.2+f(nz(t),[600,3500],'band')*.7*u)*u**1.6+np.sin(2*np.pi*np.cumsum(340-190*u)/SR)*.10*u,FALL,.62)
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
ends=C[1:]+[FALL];st=60/116/2
add(M,pad(CH[0],C[0]-T0,600),T0,.9)
for q in np.arange(T0+.2,C[0]-.3,st*2):add(M,pluck(CH[0][int(round((q-T0)/st/2))%3]+12),q,.35)
for i,(a,b) in enumerate(zip(C,ends)):
    c=CH[i]
    if i==6:add(M,pad([50,57,66,69],b-a,1500),a+.1,1.25);continue
    add(M,pad(c,b-a+.2,700+260*i),a,.8+.12*i)
    for k,q in enumerate(np.arange(a,b-.12,st)):
        add(M,pluck(c[(k*2)%3]+(24 if k%4==3 else 12)),q,.30+.03*i,.35*(-1)**k)
        if i>1 and k%2==0:add(M,pluck(c[0]-12,.4,5),q,.55)
        if i>2 and k%4==0:add(M,kick(),q,.75)
        if i>3 and k%2:add(M,tick(),q,.13,.2)
    # a held breath before each big landing
    g=int((b-.16)*SR);e=int(b*SR);M[g:e]*=np.linspace(1,.12,e-g)[:,None]
ir=rng.normal(0,1,(int(1.4*SR),2))*np.exp(-T(1.4)*4)[:,None];ir/=np.sqrt((ir**2).sum(0));M+=.22*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);sp=np.interp(n_,[0,C[6]+.6,C[6]+1.3,FALL,FALL+.4],[.04,.04,.35,.35,.04])[:,None];X=X+sp*np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1)
# clouds muffle
mu=np.interp(n_,tt,np.where((tt>C[4]),np.exp(-((np.log(H+1)-np.log(1500))/.30)**2),0))[:,None]
for Q in(A,X,M):Q[:]=Q*(1-.8*mu)+mu*.8*np.stack([f(Q[:,c],420) for c in(0,1)],1)
# silence for the last line, with one cricket left
e=int((END-.16)*SR);cut=np.ones(len(n_));cut[e:]=np.exp(-np.arange(len(n_)-e)/SR/.035)
M*=cut[:,None];X*=cut[:,None];A*=np.where(n_>END-.16,np.maximum(cut,.55),1)[:,None]
# ---- cold open borrows its own shot, the rewind runs it all backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR)
for Q in(A,X,M):Q[:r0]=Q[h0:h0+r0].copy();k_=int(.02*SR);Q[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;s=np.linspace(h0+r0,r1+SR,L_).astype(int);Q[r0:r1]=np.stack([f(Q[s][:,c],[120,5200],'band') for c in(0,1)],1)*.35*np.linspace(1,.2,L_)[:,None]
t=T(T0-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(1500-1150*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.5)
v,_=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);VO=np.zeros(len(X));VO[:min(len(v),len(VO))]=v[:len(VO)];e_=np.clip(f(np.abs(VO),6)/.11,0,1);d1=(1-.42*e_)[:,None]
g={'effects':(X,1.02),'ambience':(A,1.9),'music':(M,.36)};out=(sum(q*k for q,k in g.values())*d1+VO[:,None]*.82)[:N];k=int(.25*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(VO[:N][on]*.82),{a:db((q*k*d1)[:N][on]) for a,(q,k) in g.items()});sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
