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

T0=P['t0'];SN=P['snap'];BR=P['brk'];z=lambda n:Z[n]['arrive'];n_=np.arange(N+SR*4)/SR
def ped(k):
    t=T(.30);cl=sum(a*np.sin(2*np.pi*q*t)*np.exp(-t*d) for q,a,d in((1450,.5,45),(2700,.35,60),(4100,.2,80)));wh=f(nz(t),[500+140*k,2600+260*k],'band')*np.sin(np.pi*np.clip(t/.28,0,1))**2
    return cl*.45+wh*.75
def boom(d=1.6):t=T(d);return np.tanh(2*np.sin(2*np.pi*(40*t+4.5*(1-np.exp(-t*18))))*np.exp(-t*3.2))*.95+f(nz(t),[80,1800],'band')*np.exp(-t*6)*.75
for i,(t,k) in enumerate(P['pedals']):add(X,ped(min(k,12)),t-.06,.62 if k<15 or k in(18,23,27) else .26,.25*(-1)**i)
# wind grows with speed, then is gone in space
lvl=np.interp(n_,[0,P['p1'],z('town')-.3,z('town')+.2,z('highway'),z('runway'),z('desert'),z('desert')+.6,z('ocean'),z('leave'),z('leave')+.7,z('leave')+1.15],[0,.02,.12,.34,.46,.60,.72,.9,.9,1.0,1.15,0])
low=f(rng.normal(0,1,len(n_)),[160,650],'band');hi=f(rng.normal(0,1,len(n_)),[1100,4200],'band');wob=.8+.2*np.sin(2*np.pi*.9*n_)
A+=((low*.9+hi*np.clip(lvl,0,1)*.55)*lvl*wob*.115)[:,None]
# freewheel ticking and birds in the street
for q in np.arange(P['p1'],z('town')+.4,.075):add(A,f(nz(T(.02)),[2500,7000],'band')*np.exp(-T(.02)*260),q,.22,rng.uniform(-.2,.2))
def chirp(b):t=T(.11);return np.sin(2*np.pi*np.cumsum(b+900*np.sin(2*np.pi*13*t))/SR)*np.sin(np.pi*t/.11)*.2
for q in(.4,.55,.7,1.7,1.85,3.6,3.75):add(A,chirp(rng.uniform(3300,4300)),T0+q,.30,rng.uniform(-.7,.7))
# Sam yelling, no words, like a cartoon
for i,q in enumerate(np.arange(T0+2.15,T0+4.0,.21)):
    t=T(.17);p0=[430,520,470,560,440,540,500,580,460,520][i%10];car=np.sign(np.sin(2*np.pi*np.cumsum(p0+90*np.sin(np.pi*t/.17))/SR));add(A,f(f(car,[600,2300],'band'),2600)*np.sin(np.pi*t/.17)*.22,q,.30,-.45)
# cars going by, siren, jet
def passby(d,lo,hi_):t=T(d);u=(t-d/2)/(d/2);return f(nz(t),[lo,hi_],'band')*np.exp(-(u/.33)**2)
for q,p in((z('town')+.45,.7),(z('town')+.95,-.7),(z('town')+1.45,.7),(z('town')+1.95,.7),(z('town')+2.5,-.7)):add(A,passby(.75,140,1300),q-.37,.42,p)
t=T(2.7);dp=np.interp(t,[0,.9,1.3,2.7],[1.06,1.05,.90,.86]);sr=np.sin(2*np.pi*np.cumsum((820+260*np.sin(2*np.pi*2.6*t))*dp)/SR);add(A,f(np.tanh(2*sr),2600)*np.interp(t,[0,.8,1.25,2.6,2.7],[.35,1,.8,.10,0])*.20,z('highway')-.25,.62,-.45)
t=T(2.9);w=np.exp(-((t-1.05)/.62)**2);add(A,(f(nz(t),[90,900],'band')*1.2+np.sin(2*np.pi*np.cumsum(np.interp(t,[0,1.05,2.9],[2500,2300,1700]))/SR)*.10)*w,z('runway')-.1,.62,-.6)
# sound barrier
b=z('desert')+.55;add(X,boom(1.9),b-.01,.95)
# sea
t=T(z('leave')-z('ocean')+.5);add(A,(f(nz(t),[500,3800],'band')*(.8+.2*np.sin(2*np.pi*7*t))+f(nz(t),[100,400],'band')*.6)*fade(t,.2,.45),z('ocean')-.05,.24)
# burn up and out into silence
t=T(1.5);add(X,(f(nz(t),[70,900],'band')*1.2+f(nz(t),[1500,6000],'band')*.35)*np.interp(t,[0,.55,1.05,1.5],[.1,1,.5,0]),z('leave')-.05,.62);add(X,boom(1.4),z('leave')+.02,.5)
t=T(SN-z('leave')-.9);hum=sum(np.sin(2*np.pi*q*t+.8*np.sin(2*np.pi*.17*t+q)) for q in(65.4,98,130.8,196))*.20;add(A,hum*fade(t,.7,.05),z('leave')+.9,.26)
for n in('moon','saturn'):add(X,f(nz(T(1.5)),[60,340],'band')*np.sin(np.pi*T(1.5)/1.5)**2*1.3,z(n)+.55,.34)
for q in np.arange(z('saturn')+.2,z('light')-.5,.16):t=T(.09);add(A,sum(np.sin(2*np.pi*v*t) for v in(3100*rng.uniform(.8,1.3),5200))*np.exp(-t*60)*.12,q,.34,rng.uniform(-.8,.8))
# half light speed: a rising shimmer, cut dead when the chain snaps
d=SN-z('light')+.4;t=T(d);u=t/d;sw=sum(np.sin(2*np.pi*np.cumsum(q*(1+.55*u**2))/SR+rng.uniform(0,6)) for q in(220,277,330,440,660))*.10*(.35+.65*u);rush=f(nz(t),[350,3200],'band')*(.25+.6*u);add(X,(sw+rush*.5)*np.minimum(1,t/.45)*np.minimum(1,(t[-1]-t)/.012),z('light')-.4,.62);add(X,boom(1.3),z('light')-.03,.6)
t=T(.7);add(X,sum(a*np.sin(2*np.pi*q*t)*np.exp(-t*e) for q,a,e in((980,.7,14),(2240,.6,18),(3760,.4,24),(5400,.25,30)))*.75+f(nz(t),[900,6000],'band')*np.exp(-t*55)*.8,SN-.02,.85)
for i in range(9):t=T(.35);v=rng.uniform(2600,5200);add(A,(np.sin(2*np.pi*v*t)+.4*np.sin(2*np.pi*v*1.51*t))*np.exp(-t*13)*.15,SN+.25+i*.34+rng.uniform(0,.12),.34,rng.uniform(-.7,.7))
for q in(BR-.30,BR-.02):t=T(.12);add(X,(f(nz(t),[900,4200],'band')*np.exp(-t*70)+np.sin(2*np.pi*310*t)*np.exp(-t*40))*.6,q,.55)
t=T(.5);add(X,sum(np.sin(2*np.pi*v*t) for v in(1240,2090,3380))*np.exp(-t*11)*.22,BR+.12,.6,.4)
t=T(D-SN);add(A,sum(np.sin(2*np.pi*q*t+q) for q in(55,82.4,110,164.8))*.17*fade(t,1.2,.6)*(.8+.2*np.sin(2*np.pi*.2*t)),SN+.1,.24)
def pad(ms,d,c):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for k in(-.06,.06):q=hz(m+k);x+=sum(np.sin(2*np.pi*q*j*t+rng.uniform(0,6))/j for j in range(1,8))
    return f(x,c)*fade(t,.4,.5)*.05
CH={'street':[55,59,62],'town':[55,62,67],'highway':[57,64,69],'runway':[59,62,67],'desert':[52,59,64],'ocean':[55,62,71],'leave':[57,64,72],'moon':[53,60,69],'saturn':[50,57,66],'light':[52,59,68]}
# music grows: a pad, then bass, then a beat that drops at the biggest change on the ground, then opens up
DROP=z('desert')+.55;SIZE=dict(zip(CH,(.55,.7,.8,.9,1.0,1.1,1.0,.8,1.1,1.25)))
def kk():t=T(.24);return np.sin(2*np.pi*(46*t+5.5*(1-np.exp(-t*34))))*np.exp(-t*13)*1.0
def clap():t=T(.14);return f(nz(t),[1100,5200],'band')*np.exp(-t*34)*.5
for i,(n,c) in enumerate(CH.items()):
    z0=Z[n]['arrive'];d=Z[n]['end']-z0;add(M,pad(c,d+.4,700+170*i),z0,1.5*SIZE[n])
    if n in('street','moon'):continue
    st=60/(112+4*i)/2;bt=2*st
    for k,q in enumerate(np.arange(z0,Z[n]['end']-.08,st)):
        s=T(.34);add(M,np.sin(2*np.pi*hz(c[0]-12)*s)*np.exp(-s*9)*np.minimum(1,s/.004)*.55,q,.55);s=T(.22);add(M,np.sin(2*np.pi*hz(c[k%3]+12)*s)*np.exp(-s*16)*.20,q+st/2,.5*SIZE[n],.4*(-1)**k)
    if n in('desert','ocean','saturn','light'):
        for k,q in enumerate(np.arange(max(z0,DROP),Z[n]['end']-.1,bt)):
            add(M,kk(),q,.85)
            if k%2:add(M,clap(),q,.40)
add(M,pad([50,57,65,69],D-SN,1100),SN+.1,1.7)
ir=rng.normal(0,1,(int(1.7*SR),2))*np.exp(-T(1.7)*3.6)[:,None];ir/=np.sqrt((ir**2).sum(0));wet=np.interp(np.arange(len(X))/SR,[0,z('leave')+.6,z('leave')+1.1,D],[.05,.05,.26,.30])[:,None]
R=np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1);X=X+R*wet;M+=.2*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1)
# ---- a half second of quiet before the drop
i0,i1=int((DROP-.42)*SR),int(DROP*SR);M[i0:i1]*=np.linspace(1,.05,i1-i0)[:,None];A[i0:i1]*=np.linspace(1,.35,i1-i0)[:,None]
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
out=(M*.24*(1-.4*e_)[:,None]+A*.85*(1-.45*e_)[:,None]+X*.52*(1-.42*e_)[:,None]+V[:,None]*.82)[:N];k=int(.3*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(V[:N][on]*.82),'under voice: effects',db((X*.52*(1-.42*e_)[:,None])[:N][on]),'ambience',db((A*.85*(1-.45*e_)[:,None])[:N][on]),'music',db((M*.24*(1-.4*e_)[:,None])[:N][on]))
sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
