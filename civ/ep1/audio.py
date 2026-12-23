import numpy as np,soundfile as sf,json
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;D=58.0667;n=int(D*SR);rng=np.random.default_rng(3)
M=np.zeros((n+SR*4,2));X=np.zeros((n+SR*4,2))
def add(B,s,t,g=1,p=0):
    i=int(t*SR);
    if i<0 or i>=n:return
    e=min(len(B),i+len(s));s=s[:e-i];B[i:e,0]+=s*g*np.sqrt((1-p)/2)*1.4;B[i:e,1]+=s*g*np.sqrt((1+p)/2)*1.4
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def filt(x,f,k='low',o=2):return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
C={}
def pluck(m,d=1.1):
    if (m,d) in C:return C[m,d]
    t=T(d);f=hz(m);x=sum(np.sin(2*np.pi*f*k*t+rng.uniform(0,6))*np.exp(-t*(3.6+1.9*k))/k**1.15 for k in range(1,9));x+=filt(rng.normal(0,1,len(t)),2500)*np.exp(-t*90)*.5
    C[m,d]=x*np.minimum(1,t/.002)*.33;return C[m,d]
def marim(m):
    t=T(.8);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22)+.1*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*50))*np.minimum(1,t/.0015)*.5
def pad(ms,d,cut=900):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for dt in(-.06,.05):
            f=hz(m+dt);x+=sum(np.sin(2*np.pi*f*k*t+rng.uniform(0,6))/k for k in range(1,8))
    e=np.minimum(1,t/.5)*np.minimum(1,(d-t)/.6).clip(0);return filt(x,cut)*e*.06
def bass(m,d=.5):
    t=T(d);f=hz(m);return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t)))*np.exp(-t*4)*np.minimum(1,t/.005)*.5
def kick():
    t=T(.28);return np.sin(2*np.pi*(48*t+ 5.5*(1-np.exp(-t*30))))*np.exp(-t*14)
def shk(): t=T(.07);return filt(rng.normal(0,1,len(t)),6000,'high')*np.exp(-t*60)*.25
B=60/112
def groove(t0,t1,lvl,ch,full=True):
    k=0;t=t0
    while t<t1-.05:
        c=ch[(k//8)%len(ch)];pat=[0,2,1,2,3,2,1,2];m=(c+[c[0]+12])[pat[k%8]]
        add(M,pluck(m+12),t,.55*lvl,(-.35 if k%2 else .35))
        if full and k%8 in(0,3,6):add(M,marim(m+24),t,.22*lvl,.2)
        if k%8==0:add(M,pad(c,min(B*4+.4,t1-t+.4)),t,.9*lvl)
        if full:
            if k%4==0:add(M,bass(c[0]-12),t,.55*lvl);add(M,kick(),t,.5*lvl)
            if k%2==1:add(M,shk(),t,.35*lvl,.3)
        k+=1;t=t0+k*B/2
I,V,vi,IV=[60,64,67],[59,62,67],[57,60,64],[53,57,60]
groove(0,2.35,.8,[I,V]);groove(3.4,16.3,.8,[I,V,vi,IV])
for t,c in((16.9,[45,52,57]),(20.5,[45,52,60]),(23.9,[41,48,56]),(27.3,[45,52,60]),(30.2,[40,47,55])):add(M,pad(c,3.9,600),t,1.7)
for k,t in enumerate(np.arange(20.6,32.6,B*2)):add(M,marim([69,72,71,68][k%4]),t,.20,.3*(-1)**k)
groove(32.95,38.1,.55,[vi,IV],False);groove(38.1,42.85,.7,[vi,V],False);groove(42.85,51.0,.95,[I,V,vi,IV]);groove(51.0,55.5,.6,[vi,IV],True)
add(M,pad([53,57,60,64],2.9),55.5,1.4)
for k,m in enumerate([65,69,72,76]):add(M,pluck(m+12,1.6),55.5+k*.13,.5)
# effects
def coin(p=0):t=T(.5);f=2100*2**(rng.uniform(-3,3)/12);return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.52*t))*np.exp(-t*11)*np.minimum(1,t/.001)*.2
def whoosh(d=.4,up=True):
    t=T(d);x=rng.normal(0,1,len(t));a=filt(x,700,'low');b=filt(x,[900,3800],'band');u=t/d;return (a*(1-u)+b*u if up else b*(1-u)+a*u)*np.sin(np.pi*u)**2*.6
def pop(m=84):t=T(.13);f=hz(m)*(1+.6*np.exp(-t*60));return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*32)*.5
def buzz():t=T(.2);return filt(np.sign(np.sin(2*np.pi*150*t))+np.sign(np.sin(2*np.pi*157*t)),900)*np.exp(-t*13)*.22
def boom():t=T(1.7);return np.tanh(2*np.sin(2*np.pi*(38*t+3.5*(1-np.exp(-t*14)))))*np.exp(-t*2.6)*.8+filt(rng.normal(0,1,len(t)),240)*np.exp(-t*6)*.7
meta=json.load(open('plan/meta.json'))
for t0 in(2.35,16.62):
    for k in range(34):add(X,coin(),t0+rng.beta(1.5,2.5)*1.25,.33,rng.uniform(-.7,.7))
    r=whoosh(1.1);add(X,r,t0,.45)
for t in(3.4,7.95,11.15,20.5,27.3,32.95,38.1,42.85,48.05,51.0,55.5):add(X,whoosh(.34),t-.2,.30)
W={}
for l,s,w,a,b in json.load(open('words.json')):W.setdefault(w,[]).append(a)
for k,w in enumerate(['bread,','fish,','wood,','pots,','wool,','salt.']):add(X,pop([72,74,76,79,81,84][k]),W[w][0],.42)
for sc in('coins','spread','again','ban'):
    seen=0
    for f,i,j,rs,gi,gj in meta[sc]['ev']:
        t=f/30+rng.uniform(-.09,.09)
        if rs and sc=='coins':add(X,coin(),t,.17,rng.uniform(-.6,.6))
        elif rs:add(X,pop(rng.choice([76,79,81,84])),t,.10,rng.uniform(-.6,.6))
        elif sc=='ban' and seen<9:seen+=1;add(X,buzz(),t,.13,rng.uniform(-.5,.5))
add(X,boom(),19.41,.75)
for t in(W['fish.'][0],W['wood.'][0]):add(X,pop(79),t,.4)
add(X,buzz(),W['bread.'][0],.7);add(X,buzz(),W['deal.'][0],1.0);add(X,boom(),W['deal.'][0],.25)
t=T(5.9);w=filt(rng.normal(0,1,len(t)),[250,900],'band')*(.55+.45*np.sin(2*np.pi*.33*t+1))*np.minimum(1,t/.8)*np.minimum(1,(5.9-t)/.8);add(X,w,27.2,.33)
for k in range(9):
    st=T(.09);add(X,filt(rng.normal(0,1,len(st)),500)*np.exp(-st*45),27.6+k*.56,.45,.3*(-1)**k)
add(X,pop(84),32.95+3.55,.5);add(X,marim(88),32.95+3.6,.5);add(X,marim(95),32.95+3.72,.4)
for k in range(40):add(X,pop(72+k*.5),51.35+k*2.1/40,.11,rng.uniform(-.4,.4))
add(X,marim(84),53.5,.5);add(X,marim(91),53.6,.4)
# village murmur in the lively scenes
t=T(D);mm=np.zeros(len(t))
for f0 in(320,480,700,1050):
    e=filt(rng.normal(0,1,len(t)),3.5);e=np.clip(e/e.std(),0,None);mm+=filt(rng.normal(0,1,len(t)),[f0*.85,f0*1.2],'band')*e
mm/=mm.std();env=np.interp(t,[0,2.3,2.9,3.4,4,7.9,8.1,16.3,17,27,28,42.6,44.5,51,51.4,55.4,55.8,58],[1,1,.1,.25,.25,.25,1,1,.25,.25,.05,.05,1,1,.2,.2,1,.8]);X[:len(t)]+=(mm*env*.018)[:,None]
# reverb
ir=rng.normal(0,1,(int(1.3*SR),2))*np.exp(-T(1.3)*4.5)[:,None];ir/=np.sqrt((ir**2).sum(0))
M+=.16*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1)
X+=.12*np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1)
v,s=sf.read('voice/vo.wav');v=resample_poly(v,2,1)
v=filt(v,75,'high');v=v+.25*filt(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.7)/np.tanh(1.7)
V=np.zeros(len(M));V[:len(v)]=v[:len(M)]
e=filt(np.abs(V),6);duck=1-.52*np.clip(e/.11,0,1)
out=(M*.30*duck[:,None]+X*.62*(1-.2*np.clip(e/.11,0,1))[:,None]+V[:,None]*.80)[:n]
fd=int(.35*SR);out[-fd:]*=np.linspace(1,0,fd)[:,None]
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for a,b in((3.6,11),(16.5,20.4),(28,32),(43,50.5)):q=slice(int(a*SR),int(b*SR));print(a,'voice',rms(V[q]*.8).round(1),'music',rms(M[q]*.3*duck[q,None]).round(1),'fx',rms(X[q]*.62).round(1))
sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
