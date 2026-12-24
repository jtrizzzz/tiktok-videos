import numpy as np,soundfile as sf,json
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;D=56.8;n=int(D*SR);rng=np.random.default_rng(3)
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
B=60/104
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
def bell(m,d=1.3):
    t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*4.5)+.45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*9)+.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*16))*np.minimum(1,t/.0015)*.32
def sleigh():
    t=T(.16);return sum(np.sin(2*np.pi*f*t+rng.uniform(0,6)) for f in(5200,6100,7350,8420))*np.exp(-t*26)*.05
plan=json.load(open('plan/meta.json'));Z={k:v['start']/30 for k,v in plan.items()};Z['end']=D
Dm,Bb,F_,C_=[62,65,69],[58,62,65],[53,57,60],[60,64,67]
def cosy(a,b,lvl,ch,bells=True,low=True):
    groove(a,b,lvl,ch,low);k=0;t=a
    while t<b-.1:
        c=ch[(k//8)%len(ch)]
        if bells and k%4 in(0,3):add(M,bell(c[(k*5//3)%3]+24),t,.30*lvl,.3*(-1)**k)
        if low and k%2==0:add(M,sleigh(),t,.6*lvl,-.2)
        k+=1;t=a+k*B/2
def drone(a,b,c):add(M,pad(c,b-a+.5,520),a,1.7)
add(M,pad([50,57,62],2.2,700),0,1.4)
for k,m in enumerate([74,77,81]):add(M,bell(m),.1+k*.28,.4)
drone(Z['true'],Z['village'],[46,53,58])
cosy(Z['village'],Z['lie'],.85,[F_,C_,Dm,Bb])
cosy(Z['lie'],Z['lie']+3.4,.4,[Dm],True,False)
cosy(Z['spread'],Z['low'],.8,[Dm,Bb],False)
drone(Z['low'],Z['empty'],[45,52,57]);drone(Z['empty'],Z['cups'],[43,50,58])
for k,t in enumerate(np.arange(Z['low']+.1,Z['cups']-.4,B)):add(M,marim([62,65,69,68][k%4]),t,.24,.3*(-1)**k)
cosy(Z['cups'],Z['cups']+2.3,.4,[Dm],True,False);cosy(Z['cups']+2.4,Z['rewind']-.3,.75,[Bb,F_])
cosy(Z['rewind']+3.38,Z['fade'],.9,[F_,C_,Dm,Bb]);cosy(Z['fade'],Z['next'],1.0,[Bb,C_])
add(M,pad([53,60,65,69],4.2),Z['next'],1.5)
for k,m in enumerate([77,81,84,89]):add(M,bell(m,1.8),Z['next']+k*.16,.5)
# effects
def coin(p=0):t=T(.5);f=2100*2**(rng.uniform(-3,3)/12);return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.52*t))*np.exp(-t*11)*np.minimum(1,t/.001)*.2
def whoosh(d=.4,up=True):
    t=T(d);x=rng.normal(0,1,len(t));a=filt(x,700,'low');b=filt(x,[900,3800],'band');u=t/d;return (a*(1-u)+b*u if up else b*(1-u)+a*u)*np.sin(np.pi*u)**2*.6
def pop(m=84):t=T(.13);f=hz(m)*(1+.6*np.exp(-t*60));return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*32)*.5
def buzz():t=T(.2);return filt(np.sign(np.sin(2*np.pi*150*t))+np.sign(np.sin(2*np.pi*157*t)),900)*np.exp(-t*13)*.22
def boom():t=T(1.7);return np.tanh(2*np.sin(2*np.pi*(38*t+3.5*(1-np.exp(-t*14)))))*np.exp(-t*2.6)*.8+filt(rng.normal(0,1,len(t)),240)*np.exp(-t*6)*.7
def thunk(f=120):t=T(.22);return np.sin(2*np.pi*(f*t+2*(1-np.exp(-t*40))))*np.exp(-t*22)*.8+filt(rng.normal(0,1,len(t)),1400)*np.exp(-t*55)*.5
def crunch():t=T(.13);return filt(rng.normal(0,1,len(t)),[900,4200],'band')*np.exp(-((t-.04)/.035)**2)*.5
W={}
for l,s,w,q,b in json.load(open('words.json')):W.setdefault((s,w),[]).append(q)
w1=lambda s,w:W[s,w][0]
for k in list(Z)[1:-1]:
    if k!='rewind':add(X,whoosh(.34),Z[k]-.2,.26)
add(X,pop(80),.75,.5);add(X,pop(80),w1('lie','the')-.05,.5);add(X,marim(91),w1('lie',"wasn't."),.6);add(X,marim(96),w1('lie',"wasn't.")+.1,.5)
for k in range(30):add(X,thunk(rng.uniform(150,230)),Z['true']+.08+k*.031,.16,rng.uniform(-.5,.5))
add(X,boom(),Z['true']+1.08,.8)
def takes(sc,g=.3):
    s=plan[sc]['shelf']
    for f in range(1,len(s)):
        if s[f]<s[f-1]:add(X,thunk(190),Z[sc]+f/30,g+.05*min(4,s[f-1]-s[f]),rng.uniform(-.2,.2))
takes('rule');takes('extra');takes('full')
for sc,r in(('rule',2.4),('extra',2.3)):
    for k in np.arange(.75/r,(plan[sc]['frames'])/30,1/r):
        for q in range(5):add(X,crunch(),Z[sc]+k+rng.uniform(-.08,.12),.16,rng.uniform(-.7,.7))
for f in range(0,100,4):add(X,thunk(210),Z['low']+f/30,.13)
for q,(p0,c0,t0) in enumerate(plan['spread']['ev']):add(X,pop(74+min(q,18)),Z['spread']+t0,.34 if q<5 else .18,rng.uniform(-.5,.5))
add(X,boom(),w1('empty','Forty-eight')+.05,.55)
for k in np.arange(2.3,3.5,.09):add(X,crunch(),Z['empty']+k,.3,rng.uniform(-.7,.7))
t=T(Z['cups']-Z['low']+.4);w=filt(rng.normal(0,1,len(t)),[250,900],'band')*(.55+.45*np.sin(2*np.pi*.33*t+1))*np.minimum(1,t/.8)*np.minimum(1,(t[-1]-t)/.8);add(X,w,Z['low'],.26)
def creak():t=T(.3);return filt(np.sign(np.sin(2*np.pi*np.cumsum(170+120*t/.3+20*np.sin(60*t))/SR)),[600,2400],'band')*np.sin(np.pi*t/.3)*.18
add(X,creak(),Z['cups']+2.35,.7);add(X,thunk(140),Z['cups']+2.8,.5)
for k in range(38):add(X,thunk(rng.uniform(130,240)),Z['cups']+3.05+1.2*rng.beta(1.4,1.3),.15,rng.uniform(-.7,.7))
t=T(2.15);sw=np.sin(2*np.pi*np.cumsum(300+1500*(t/2.15)**2+90*np.sin(2*np.pi*13*t))/SR)*np.sin(np.pi*t/2.15)*.16+filt(rng.normal(0,1,len(t)),[700,5200],'band')*np.sin(np.pi*t/2.15)*(.5+.5*np.sign(np.sin(2*np.pi*13*t)))*.25;add(X,sw,Z['rewind']+.05,.8)
add(X,boom(),Z['rewind']+3.37,.45);add(X,thunk(110),Z['rewind']+3.37,1.0);add(X,thunk(130),Z['rewind']+3.52,.4)
for k in range(8):add(X,pop(90-2*k),Z['fade']+.18+k*.18,.22)
add(X,marim(89),Z['fade']+1.5,.5);add(X,marim(96),Z['fade']+1.62,.4)
# village murmur in the lively scenes
t=T(D);mm=np.zeros(len(t))
for f0 in(320,480,700,1050):
    e=filt(rng.normal(0,1,len(t)),3.5);e=np.clip(e/e.std(),0,None);mm+=filt(rng.normal(0,1,len(t)),[f0*.85,f0*1.2],'band')*e
mm/=mm.std();env=np.interp(t,[0,1.7,2,3.8,4,13.2,13.6,18,18.3,25,25.6,33,33.5,39.6,39.8,44.2,44.5,56,56.8],[.3,.3,.1,.1,.8,.8,.3,.3,1,1,.25,.25,.02,.02,.1,.2,.9,.8,.6]);X[:len(t)]+=(mm*env*.016)[:,None]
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
for a,b in((4,13),(18.3,25),(30,33),(44.5,52)):q=slice(int(a*SR),int(b*SR));print(a,'voice',rms(V[q]*.8).round(1),'music',rms(M[q]*.3*duck[q,None]).round(1),'fx',rms(X[q]*.62).round(1))
sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
