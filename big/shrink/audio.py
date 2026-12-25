import numpy as np,soundfile as sf,json
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;P=json.load(open('plan/meta.json'));ZS=P['zones'];Z={z['name']:z for z in ZS};D=P['frames']/30;N=int(D*SR);rng=np.random.default_rng(31)
X=np.zeros((N+SR*4,2));A=np.zeros((N+SR*4,2));M=np.zeros((N+SR*4,2))
def add(B,s,t,g=1,p=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    e=min(len(B),i+len(s));s=s[:e-i];B[i:e,0]+=s*g*np.sqrt((1-p)/2)*1.4;B[i:e,1]+=s*g*np.sqrt((1+p)/2)*1.4
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda t:rng.normal(0,1,len(t))
def f(x,c,k='low',o=2):return sosfilt(butter(o,c,k,fs=SR,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
def fade(t,a,b):return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/b).clip(0)
T0=P['t0'];z=lambda n:Z[n]['arrive'];n_=np.arange(N+SR*4)/SR
def boom(d=1.6):t=T(d);return np.tanh(2*np.sin(2*np.pi*(40*t+4.5*(1-np.exp(-t*18))))*np.exp(-t*3.2))*.95+f(nz(t),[80,1800],'band')*np.exp(-t*6)*.75
# every blink: a soft eyelid tick, then the world swells away from you with a falling whoosh
for i,(t,k) in enumerate(P['blinks']):
    named=k in(1,2,4,7,10,12,13,15,20,24,32,35)
    g=.85 if named else .38
    s=T(.05);add(X,f(nz(s),[1800,5200],'band')*np.exp(-s*90),t-.06,g*.35)
    s=T(.6);u=s/.6;add(X,(f(nz(s),[300+40*min(k,30),2400+60*min(k,30)],'band')*.9+np.sin(2*np.pi*np.cumsum(np.interp(u,[0,1],[520+8*k,140+3*k]))/SR)*.25)*np.sin(np.pi*np.clip(u*1.2,0,1))**2,t-.04,g*.5,.25*(-1)**i)
    s=T(.7);add(X,np.sin(2*np.pi*(48*s+6*(1-np.exp(-s*14))))*np.exp(-s*6)*.8,t,g*.45)
# room: a clock ticking and the lamp's hum. Under the bed: a dusty hush
for q in np.arange(.4,z('run')+.5,1.0):s=T(.03);add(A,f(nz(s),[2500,7000],'band')*np.exp(-s*160),q,.35*(1 if q<z('run') else .4),-.5)
lvl=np.interp(n_,[0,z('run'),z('run')+.6,z('ant'),z('germ'),z('atom'),z('end'),D],[.10,.10,.30,.32,.28,.22,.30,.30])
A+=(f(rng.normal(0,1,len(n_)),[90,900],'band')*lvl*.10)[:,None]
# running: quick padded steps
for q in np.arange(P['run0'],P['run1'],1/4.7):s=T(.09);add(A,f(nz(s),[150,1400],'band')*np.exp(-s*40),q,.55,rng.uniform(-.3,.3))
# the ant: clicking feet as it comes, then slow motion as it steps over you
TR=P['truck']
for q in np.arange(P['come']-.4,TR+1.6,.11):
    d=abs(q-TR);g=.18+.7*np.exp(-d*1.2);s=T(.025);add(A,f(nz(s),[1500,6000],'band')*np.exp(-s*220),q,g,rng.uniform(-.6,.6))
for q in np.arange(TR-.9,TR+.9,.36):s=T(.35);add(X,np.sin(2*np.pi*(36*s+4*(1-np.exp(-s*20))))*np.exp(-s*7),q,.5*np.exp(-abs(q-TR)*1.5))
# the mite: skittering
for q in np.arange(z('mite')-.2,z('hair')-.3,.07):s=T(.02);add(A,f(nz(s),[2500,8000],'band')*np.exp(-s*300),q,.22,np.clip((q-z('mite'))/1.5-.8,-.8,.8))
# the hair: a deep creak as it rolls into view
t=T(1.6);add(X,f(np.sign(np.sin(2*np.pi*np.cumsum(np.interp(t,[0,1.6],[70,55]))/SR))*(.6+.4*np.sin(2*np.pi*9*t)),[80,700],'band')*np.sin(np.pi*t/1.6)*.35,z('hair')+.3,.5)
# germs: wet bubbles and a passing swish overhead
for q in np.arange(z('germ'),z('virus'),.23):
    s=T(.08);fr=rng.uniform(500,1100);add(A,np.sin(2*np.pi*np.cumsum(fr*(1+s*8))/SR)*np.exp(-s*40)*.3,q,.35,rng.uniform(-.7,.7))
def rush(d,c):t=T(d);u=t/d;return (f(nz(t),[40,c],'band')*1.6+np.sin(2*np.pi*np.cumsum(70-40*u)/SR)*.6)*np.sin(np.pi*u)**2
add(X,rush(1.4,900),z('germ')+.9,.5,.3);add(X,rush(1.8,520),z('virus')-.1,.55,.5)
# air: a hiss and the hail of molecules, one hard hit by your head
t=T(z('atom')-z('air')+.3);add(A,f(nz(t),[3000,9000],'band')*fade(t,.4,.3)*.12,z('air'),.6)
for q in np.arange(z('air'),z('atom'),.06):s=T(.02);add(X,np.sin(2*np.pi*rng.uniform(2500,5200)*s)*np.exp(-s*240),q,.10,rng.uniform(-.9,.9))
s=T(.25);add(X,(np.sin(2*np.pi*1400*s)*.5+f(nz(s),[800,6000],'band'))*np.exp(-s*22),P['hail'],.7,-.35)
# the atom: a high shimmer that opens up; the tiny world: birds and a breeze
t=T(z('end')-z('atom')+1);add(A,sum(np.sin(2*np.pi*q*t+.5*np.sin(2*np.pi*.3*t+q)) for q in(1760,2640,3520))*.03*fade(t,.8,.8),z('atom'),.5)
def chirp():t=T(.12);return np.sin(2*np.pi*np.cumsum(np.interp(t,[0,.12],[3600,5200]))/SR)*np.sin(np.pi*t/.12)*.25
for q in(P['world']+.4,P['world']+.62,P['house']+.3,P['house']+.5,P['house']+.72,P['right']+.9):add(A,chirp(),q,.35,rng.uniform(-.6,.6))
# ---- music: a music box in the room, a pad that grows with every place, a beat from the germs on, silence before the last line
def pad(ms,d,c):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for k in(-.06,.06):q=hz(m+k);x+=sum(np.sin(2*np.pi*q*j*t+rng.uniform(0,6))/j for j in range(1,7))
    return f(x,c)*fade(t,.4,.5)*.05
def mbox(m,d=.9):t=T(d);q=hz(m);return (np.sin(2*np.pi*q*t)+.35*np.sin(2*np.pi*q*3*t)*np.exp(-t*8))*np.exp(-t*4)*.22
CH={'room':[57,60,64],'run':[53,57,60],'lego':[53,57,60],'ant':[55,58,62],'mite':[55,58,62],'hair':[52,55,59],'germ':[57,60,64],'virus':[53,57,62],'air':[55,59,62],'atom':[50,57,62],'end':[55,59,64]}
DROP=z('germ')-.05;SIZE=dict(zip(CH,(.4,.5,.55,.65,.7,.75,1.0,1.05,1.1,1.0,.9)))
def kk():t=T(.26);return np.sin(2*np.pi*(44*t+5.5*(1-np.exp(-t*34))))*np.exp(-t*12)*1.0
def hat():t=T(.05);return f(nz(t),[6000,12000],'band')*np.exp(-t*80)*.25
LAST=P['last']
for i,(n,c) in enumerate(CH.items()):
    z0=Z[n]['arrive'];e0=min(Z[n]['end'],LAST-.5);d=e0-z0
    if d<=0:continue
    add(M,pad(c,d+.4,650+140*i),z0,1.5*SIZE[n])
    for k,q in enumerate(np.arange(z0+.1,e0-.1,.33)):add(M,mbox(c[k%3]+24),q,.5*SIZE[n],.5*(-1)**k)
    if n in('room',):continue
    st=60/(112+3*i)/2
    for k,q in enumerate(np.arange(z0,e0-.08,st)):s=T(.34);add(M,np.sin(2*np.pi*hz(c[0]-12)*s)*np.exp(-s*9)*np.minimum(1,s/.004)*.45,q,.5)
    if z0>=DROP-.1 and n!='end':
        for k,q in enumerate(np.arange(max(z0,DROP),min(e0,P['inside'])-.1,2*st)):
            add(M,kk(),q,.8)
            if k%2:add(M,hat(),q+st,.6)
ir=rng.normal(0,1,(int(1.8*SR),2))*np.exp(-T(1.8)*3.4)[:,None];ir/=np.sqrt((ir**2).sum(0));wet=np.interp(np.arange(len(X))/SR,[0,z('run'),z('run')+.6,z('atom'),z('atom')+.6,D],[.05,.05,.18,.2,.32,.32])[:,None]
R=np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1);X=X+R*wet;M+=.22*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1)
# ---- quiet before the drop, and nothing but a breeze before the last line
i0,i1=int((DROP-.5)*SR),int(DROP*SR);M[i0:i1]*=np.linspace(1,.05,i1-i0)[:,None];A[i0:i1]*=np.linspace(1,.35,i1-i0)[:,None]
j0,j1=int((LAST-.7)*SR),int((LAST-.1)*SR);g_=np.ones(len(M));g_[j0:j1]=np.linspace(1,0,j1-j0);g_[j1:]=0;M*=g_[:,None]
# ---- slow motion under the ant: the world goes dull and deep, then slams back
a0,a1=int((TR-.08)*SR),int((TR+.74)*SR);r_=int(.06*SR);w=np.zeros(len(X));w[a0:a1]=1;w=np.convolve(w,np.ones(r_)/r_,'same')[:,None]
for B_ in(A,X,M):B_[:]=B_*(1-w)+w*.55*np.stack([f(B_[:,c],260) for c in(0,1)],1)
t=T(.9);add(X,np.sin(2*np.pi*np.cumsum(np.interp(t,[0,.3,.9],[95,38,34]))/SR)*np.exp(-t*2.6)*.9,TR-.1,.8);t=T(.45);add(X,f(nz(t),[300,2600],'band')*np.sin(np.pi*t/.45)**2*1.1,TR+.52,.6)
# ---- cold open plays the sound of the shot it borrows, the rewind plays the film backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR);k_=int(.02*SR)
for B_ in(A,X,M):
    B_[:r0]=B_[h0:h0+r0].copy();B_[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;src=np.linspace(h0+r0,int(z('room')*SR),L_).astype(int);bk=B_[src].copy();B_[r0:r1]=np.stack([f(bk[:,c],[120,5200],'band') for c in(0,1)],1)*.30*np.linspace(1,.2,L_)[:,None]
t=T(T0-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(300+1500*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.55);add(X,boom(.8),T0-.03,.38);add(X,boom(1.2),0,.45)
v,s=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);V=np.zeros(len(X));V[:min(len(v),len(V))]=v[:len(V)];e_=np.clip(f(np.abs(V),6)/.11,0,1)
out=(M*.24*(1-.4*e_)[:,None]+A*.85*(1-.45*e_)[:,None]+X*.52*(1-.42*e_)[:,None]+V[:,None]*.82)[:N];k=int(.3*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(V[:N][on]*.82),'under voice: effects',db((X*.52*(1-.42*e_)[:,None])[:N][on]),'ambience',db((A*.85*(1-.45*e_)[:,None])[:N][on]),'music',db((M*.24*(1-.4*e_)[:,None])[:N][on]))
sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
