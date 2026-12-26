import numpy as np,soundfile as sf,json
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;P=json.load(open('plan/meta.json'));ZS=P['zones'];Z={z['name']:z for z in ZS};D=P['frames']/30;N=int(D*SR);rng=np.random.default_rng(12)
X=np.zeros((N+SR*4,2));A=np.zeros((N+SR*4,2));M=np.zeros((N+SR*4,2))
def add(B,s,t,g=1,p=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    e=min(len(B),i+len(s));s=s[:e-i];B[i:e,0]+=s*g*np.sqrt((1-p)/2)*1.4;B[i:e,1]+=s*g*np.sqrt((1+p)/2)*1.4
TT=0;T=lambda d:np.arange(int(d*SR))/SR
nz=lambda t:rng.normal(0,1,len(t))
def f(x,c,k='low',o=2):return sosfilt(butter(o,c,k,fs=SR,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
ez=lambda u:np.clip(u,0,1)**2*(3-2*np.clip(u,0,1))
def fade(t,a,b):return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/b).clip(0)

T0=P['t0'];GO=P['go'];TL=P['land'];LAST=P['last'];z=lambda n:Z[n]['arrive'];n_=np.arange(N+SR*4)/SR
def boom(d=1.6):t=T(d);return np.tanh(2*np.sin(2*np.pi*(40*t+4.5*(1-np.exp(-t*18))))*np.exp(-t*3.2))*.95+f(nz(t),[80,1800],'band')*np.exp(-t*6)*.75
# every bend: a plastic thump and a swoosh into the turn
def bend(k):
    t=T(.42);th=np.sin(2*np.pi*(70+30*np.exp(-t*30))*t)*np.exp(-t*22)*.8;sw=f(nz(t),[400+90*k,2400+200*k],'band')*np.sin(np.pi*np.clip(t/.40,0,1))**2
    sq=np.sin(2*np.pi*np.cumsum(900+500*np.sin(np.pi*np.clip(t/.2,0,1)))/SR)*np.exp(-t*18)*.12
    return th*.6+sw*.8+sq
for i,(t,k) in enumerate(P['bends']):add(X,bend(min(k,14)),t-.05,.55 if k in(1,4,7,10,13,18,21,22,24) else .24,.3*(-1)**i)
# plastic creak as you push off, the hiss of sliding
t=T(.5);add(X,f(nz(t),[300,1800],'band')*np.exp(-t*9)*.6+np.sin(2*np.pi*np.cumsum(230+40*np.sin(2*np.pi*7*t))/SR)*np.exp(-t*7)*.2,GO-.08,.5)
spd=np.interp(n_,np.arange(len(P['s']))/30,np.gradient(np.array(P['s']))*30);lvl=np.clip(spd/90,0,1)**.6
hiss=f(rng.normal(0,1,len(n_)),[1800,7000],'band');low=f(rng.normal(0,1,len(n_)),[120,600],'band');hi=f(rng.normal(0,1,len(n_)),[900,3800],'band');wob=.8+.2*np.sin(2*np.pi*.7*n_)
land=n_<TL
A+=((hiss*.35*np.clip(spd/8,0,1)*(1-lvl*.6)*land+low*.9*lvl+hi*.5*lvl**1.5)*wob*.12)[:,None]
def chirp(b):t=T(.11);return np.sin(2*np.pi*np.cumsum(b+900*np.sin(2*np.pi*13*t))/SR)*np.sin(np.pi*t/.11)*.2
for q in(.3,.45,.6,1.9,2.05,3.3,3.45,4.6):add(A,chirp(rng.uniform(3300,4300)),T0+q,.28,rng.uniform(-.7,.7))
for q in np.arange(z('forest')+.1,z('canyon'),.55):add(A,chirp(rng.uniform(2600,3600)),q+rng.uniform(0,.2),.18,rng.uniform(-.8,.8))
for q in np.arange(z('home')+1.5,P['frames']/30-.5,.7):add(A,chirp(rng.uniform(3200,4400)),q+rng.uniform(0,.3),.16,rng.uniform(-.8,.8))
def passby(d,lo,hi_):t=T(d);u=(t-d/2)/(d/2);return f(nz(t),[lo,hi_],'band')*np.exp(-(u/.3)**2)
# chimneys and buildings flicking past, a flag rattle in town
for q in np.arange(z('roofs')+.3,z('town'),.62):add(A,passby(.4,300,2600),q,.30,rng.choice([-.6,.6]))
for q in np.arange(z('town')+.2,z('forest'),.45):add(A,passby(.3,500,3500),q,.22,rng.choice([-.7,.7]))
t=T(2.4);add(A,f(nz(t),[200,900],'band')*fade(t,.4,.6)*.5,z('town'),.35)
# canyon: a hawk far below and a deep wind
t=T(1.0);hk=np.sin(2*np.pi*np.cumsum(np.interp(t,[0,.15,1],[2600,3100,1900]))/SR)*np.interp(t,[0,.1,.6,1],[0,1,.5,0]);add(A,hk*.25+f(nz(t),[2000,4000],'band')*.05*np.interp(t,[0,.1,1],[0,1,0]),z('canyon')+1.3,.25,-.5)
t=T(z('sea')-z('canyon'));add(A,f(nz(t),[60,300],'band')*fade(t,.5,.6)*1.1,z('canyon'),.5)
# sea: waves and gulls; night: the ship's engines and its horn; dawn: the balloon burner
t=T(z('dawn')-z('sea')+.6);add(A,(f(nz(t),[300,2500],'band')*(.7+.3*np.sin(2*np.pi*.4*t))+f(nz(t),[80,300],'band')*.5)*fade(t,.4,.6),z('sea')-.1,.30)
def gull():t=T(.5);return np.sin(2*np.pi*np.cumsum(np.interp(t,[0,.12,.5],[1500,2300,1300])+40*np.sin(2*np.pi*30*t))/SR)*np.interp(t,[0,.05,.4,.5],[0,1,.6,0])*.2
for q in(z('sea')+.5,z('sea')+1.4,z('sea')+1.6):add(A,gull(),q,.32,rng.uniform(-.6,.6))
TH=[b for b in P['bends'] if b[1]==21][0][0]+.55
t=T(3.0);add(A,f(nz(t),[40,180],'band')*np.exp(-((t-1.5)/.9)**2)*1.6+np.sin(2*np.pi*48*t)*np.exp(-((t-1.5)/.9)**2)*.25,TH-.3,.5,.6)
hn=[l for l in json.load(open('ep/timing.json'))['lines'] if 'honks' in l['text']][0]['end']+.05
t=T(1.6);env=np.interp(t,[0,.08,1.35,1.6],[0,1,.9,0]);horn=sum(np.tanh(3*np.sin(2*np.pi*q*t))*a for q,a in((92,1),(138,.7),(184,.35)));add(X,f(horn,1400)*env*.75,hn,.9,.5)
Pb=Z['dawn']['s0']+Z['dawn']['len']*.62;tb=np.interp(Pb,P['s'],np.arange(len(P['s']))/30);t=T(1.2);add(A,f(nz(t),[150,1400],'band')*np.interp(t,[0,.1,.9,1.2],[0,1,.8,0])*.9,tb-.6,.45,-.6)
t=T(z('home')-z('dawn'));add(A,f(nz(t),[200,1500],'band')*fade(t,.5,.5)*.35,z('dawn'),.3)
# landing: off the end, a thump on the grass and a short skid
t=T(.5);add(X,np.sin(2*np.pi*(55+40*np.exp(-t*20))*t)*np.exp(-t*9)*.9+f(nz(t),[200,1500],'band')*np.exp(-t*12)*.6,TL-.05,.85);t=T(.9);add(X,f(nz(t),[700,4500],'band')*np.interp(t,[0,.1,.9],[1,.6,0])*.35,TL,.5)
# the ground leaves: a deep hit
add(X,boom(1.8),z('canyon')+.1,.6)
def pad(ms,d,c):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for k in(-.06,.06):q=hz(m+k);x+=sum(np.sin(2*np.pi*q*j*t+rng.uniform(0,6))/j for j in range(1,8))
    return f(x,c)*fade(t,.4,.5)*.05
CH={'yard':[55,59,62],'roofs':[55,62,67],'town':[57,64,69],'forest':[59,62,67],'canyon':[52,59,64],'sea':[55,62,71],'night':[53,60,69],'dawn':[57,64,72],'home':[55,59,64]}
DROP=z('canyon')+.1;SIZE=dict(zip(CH,(.5,.65,.75,.85,1.0,1.1,1.05,1.15,.8)))
def kk():t=T(.24);return np.sin(2*np.pi*(46*t+5.5*(1-np.exp(-t*34))))*np.exp(-t*13)*1.0
def clap():t=T(.14);return f(nz(t),[1100,5200],'band')*np.exp(-t*34)*.5
for i,(n,c) in enumerate(CH.items()):
    z0=Z[n]['arrive'];d=Z[n]['end']-z0
    if n=='home':d=LAST-.9-z0
    add(M,pad(c,d+.4,700+150*i),z0,1.5*SIZE[n])
    if n in('yard',):continue
    st=60/(112+3*i)/2;bt=2*st;e_=min(Z[n]['end'],TL-.6 if n=='home' else 99)
    for k,q in enumerate(np.arange(z0,e_-.08,st)):
        s=T(.34);add(M,np.sin(2*np.pi*hz(c[0]-12)*s)*np.exp(-s*9)*np.minimum(1,s/.004)*.55,q,.55);s=T(.22);add(M,np.sin(2*np.pi*hz(c[k%3]+12)*s)*np.exp(-s*16)*.20,q+st/2,.5*SIZE[n],.4*(-1)**k)
    if n in('canyon','sea','night','dawn','home'):
        for k,q in enumerate(np.arange(max(z0,DROP),e_-.1,bt)):
            add(M,kk(),q,.85)
            if k%2:add(M,clap(),q,.40)
add(M,pad([50,57,62,66],LAST-.9-TL,1100),TL,1.2)
ir=rng.normal(0,1,(int(1.7*SR),2))*np.exp(-T(1.7)*3.6)[:,None];ir/=np.sqrt((ir**2).sum(0));wet=np.interp(np.arange(len(X))/SR,[0,z('canyon'),z('canyon')+.5,z('sea'),D],[.05,.05,.3,.08,.08])[:,None]
R=np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1);X=X+R*wet;M+=.2*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1)
# ---- a half second of quiet before the drop
i0,i1=int((DROP-.42)*SR),int(DROP*SR);M[i0:i1]*=np.linspace(1,.05,i1-i0)[:,None];A[i0:i1]*=np.linspace(1,.35,i1-i0)[:,None]
i2=int((LAST-.9)*SR);M[i2:]*=np.exp(-np.arange(len(M)-i2)/SR/.12)[:,None];A[int((LAST-.6)*SR):]*=.55
# ---- slow motion: the world goes dull and deep, then slams back
if P.get('truck'):
    a0,a1=int((P['truck']-.08)*SR),int((P['truck']+.74)*SR);r_=int(.06*SR);w=np.zeros(len(X));w[a0:a1]=1;w=np.convolve(w,np.ones(r_)/r_,'same')[:,None]
    for B_ in(A,X,M):B_[:]=B_*(1-w)+w*.55*np.stack([f(B_[:,c],260) for c in(0,1)],1)
    t=T(.9);add(X,np.sin(2*np.pi*np.cumsum(np.interp(t,[0,.3,.9],[95,38,34]))/SR)*np.exp(-t*2.6)*.9,P['truck']-.1,.8);t=T(.45);add(X,f(nz(t),[300,2600],'band')*np.sin(np.pi*t/.45)**2*1.1,P['truck']+.52,.6)
# ---- cold open plays the sound of the shot it borrows, the rewind plays the ride backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR);k_=int(.02*SR)
for B_ in(A,X,M):
    B_[:r0]=B_[h0:h0+r0].copy();B_[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;src=np.linspace(h0+r0,int(z('town')*SR),L_).astype(int);bk=B_[src].copy();B_[r0:r1]=np.stack([f(bk[:,c],[120,5200],'band') for c in(0,1)],1)*.30*np.linspace(1,.2,L_)[:,None]
t=T(P['t0']-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(1500-1150*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.55);add(X,boom(.8),T0-.03,.38);add(X,boom(1.2),0,.45)
v,s=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);V=np.zeros(len(X));V[:min(len(v),len(V))]=v[:len(V)];e_=np.clip(f(np.abs(V),6)/.11,0,1)
out=(M*.24*(1-.4*e_)[:,None]+A*.85*(1-.45*e_)[:,None]+X*.34*(1-.42*e_)[:,None]+V[:,None]*.82)[:N];k=int(.3*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(V[:N][on]*.82),'under voice: effects',db((X*.34*(1-.42*e_)[:,None])[:N][on]),'ambience',db((A*.85*(1-.45*e_)[:,None])[:N][on]),'music',db((M*.24*(1-.4*e_)[:,None])[:N][on]))
sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
