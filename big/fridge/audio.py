import numpy as np,soundfile as sf,json,plan
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;P=json.load(open('plan/meta.json'));D=P['frames']/30;N=int(D*SR);rng=np.random.default_rng(12);G=P['contacts'];KN=P['knocks'];T0=P['t0'];END=P['end']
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
# which year it is at every sample (the hook and rewind are replaced below)
E=np.array([plan.era(min(x,D)) if x>=T0 else 0 for x in n_[::480]]);E=np.repeat(E,480)[:len(n_)].astype(float)
def ok(*es):
    w=np.isin(E,es).astype(float);return f(w,30)
# ---- the kitchen: a soft room tone, the fridge's own hum when its door is open, and the cold air that sounds bigger and emptier each time
room=f(rng.normal(0,1,len(n_)),[60,400],'band');A+=(room*.010)[:,None]
op=np.array([plan.door(min(x,D)) for x in n_[::480]])/105;op=np.repeat(op,480)[:len(n_)];op=f(op,20)
hum=(np.sin(2*np.pi*120*n_)*.5+np.sin(2*np.pi*240*n_)*.25+np.sin(2*np.pi*360*n_)*.1)*(.8+.2*np.sin(2*np.pi*.7*n_))
A+=(hum*.010*(.4+.6*op))[:,None]
air=f(rng.normal(0,1,len(n_)),[300,3000],'band');A+=(air*op*(.006*ok(0)+.010*ok(1)))[:,None]*np.array([.9,1.1])
howl=f(rng.normal(0,1,len(n_)),[70,500],'band')*(.6+.4*np.sin(2*np.pi*n_/4.1)**2);whine=f(rng.normal(0,1,len(n_)),[600,1400],'band')*(.5+.5*np.sin(2*np.pi*n_/2.7))
A+=(howl*op*(.05*ok(2)+.09*ok(3)))[:,None]*np.array([1.1,.9]);A+=(whine*op*(.008*ok(2)+.016*ok(3)))[:,None]*np.array([.9,1.1])
# Dad taps his spoon on the empty bowl while he waits, only while you are in the kitchen as it was
def tink():t=T(.25);return sum(np.sin(2*np.pi*fq*t)*np.exp(-t*k) for fq,k in((2650,30),(4100,40),(6300,55)))*.4
for q in(T0+.3,T0+.75,T0+1.2,T0+2.6,T0+3.0):add(X,tink(),q,.05,-.7)
# ---- each opening: the door swung shut (a soft thud, the bottles in the door clink), the seal pops as you pull, a rush of cold air
def thud():t=T(.5);return np.sin(2*np.pi*np.cumsum(70+60*np.exp(-t*30))/SR)*np.exp(-t*14)*.9+f(nz(t),[100,900],'band')*np.exp(-t*30)*.5
def clink():t=T(.4);return sum(np.sin(2*np.pi*fq*t+rng.uniform(0,6))*np.exp(-t*k) for fq,k in((1800,18),(2950,22),(4300,30)))*.25
def seal():t=T(.22);return f(nz(t),[400,2500],'band')*np.exp(-((t-.05)/.04)**2)*.8+np.sin(2*np.pi*np.cumsum(180+400*t)/SR)*np.exp(-t*25)*.3
def rush(d,lo):
    t=T(d);u=t/t[-1];x=f(nz(t),[lo,4500],'band')*np.sin(np.pi*u)**.8;return x
def boom(d):t=T(d);return np.sin(2*np.pi*np.cumsum(38+25*np.exp(-t*3))/SR)*np.exp(-t*1.6)*.8
for i,fw in enumerate(plan.FW):
    add(X,thud(),fw-.50,.55);add(X,clink(),fw-.47,.22,.5);add(X,clink(),fw-.43,.14,.6);add(X,seal(),fw-.22,.35,-.3)
    add(X,rush(1.3,[500,250,120][i]),fw+.05,.20+.07*i);add(X,boom(2.2+.5*i),fw+.15,.12+.10*i)
# the last thing: a small bright note when you see the milk
def ding():t=T(1.6);return sum(np.sin(2*np.pi*hz(m)*t)*np.exp(-t*2.5) for m in(84,91))*.3
add(X,ding(),plan.lines[12]+.55,.18,.2)
# ---- music: a music-box tune, like the globe's, that grows slower and lower as the snow deepens, then a warm chord
CH=[[60,64,67],[62,65,69],[58,62,65],[55,58,62]]
def pluck(m,d=.5,b=6):t=T(d);v=hz(m);return sum(np.sin(2*np.pi*v*j*t)*np.exp(-t*(b+3*j))/j for j in range(1,6))*np.minimum(1,t/.003)*.5
def pad(ms,d,c):
    t=T(d);x=0
    for m in ms:
        for k in(-.06,.06):v=hz(m+k);x=x+sum(np.sin(2*np.pi*v*j*t+rng.uniform(0,6))/j for j in range(1,7))
    return f(x,c)*fade(t,min(.5,d/3),min(.6,d/3))*.045
starts=[T0]+list(G);ends_=list(G)+[END]
for i,(a,b) in enumerate(zip(starts,ends_)):
    c=CH[i];add(M,pad(c,b-a+.3,900-100*i),a,.8);st=60/100/2*(1+.15*i)
    for k,q in enumerate(np.arange(a+.15,b-.45,st)):add(M,pluck(c[(k*2)%3]+12+(12 if k%4==3 else 0),.5,6-i),q,.30,.35*(-1)**k)
add(M,pad([48,55,60,64],D-END+.5,800),END,.9)
for k,q in enumerate(np.arange(END+.2,D-.6,.62)):add(M,pluck([72,76,79,84][k%4],.9,3),q,.22,.3*(-1)**k)
ir=rng.normal(0,1,(int(1.4*SR),2))*np.exp(-T(1.4)*4)[:,None];ir/=np.sqrt((ir**2).sum(0));M+=.22*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);X=X+.06*np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1)
# ---- cold open borrows its own shot, the rewind runs it all backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR)
for Q in(A,X,M):Q[:r0]=Q[h0:h0+r0].copy();k_=int(.02*SR);Q[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;s=np.linspace(h0+r0,r1+SR,L_).astype(int);Q[r0:r1]=np.stack([f(Q[s][:,c],[120,5200],'band') for c in(0,1)],1)*.35*np.linspace(1,.2,L_)[:,None]
t=T(T0-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(1500-1150*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.5)
v,_=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);VO=np.zeros(len(X));VO[:min(len(v),len(VO))]=v[:len(VO)];e_=np.clip(f(np.abs(VO),6)/.11,0,1);d1=(1-.42*e_)[:,None]
g={'effects':(X,.72),'ambience':(A,5.5),'music':(M,.6)};out=(sum(q*k for q,k in g.values())*d1+VO[:,None]*.82)[:N];k=int(.25*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(VO[:N][on]*.82),{a:db((q*k*d1)[:N][on]) for a,(q,k) in g.items()});sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
