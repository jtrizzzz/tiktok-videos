import numpy as np,soundfile as sf,json
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;P=json.load(open('plan/meta.json'));ZS=P['zones'];Z={z['name']:z for z in ZS};D=P['frames']/30;N=int(D*SR);rng=np.random.default_rng(25)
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
def crunch(d=.16,lo=700,hi=5000):
    t=T(d);g=(rng.random(len(t))<.035)*rng.normal(0,1,len(t));return f(g+nz(t)*.25,[lo,hi],'band')*np.exp(-t*(3/d))
def thump(d=.9,f0=55):t=T(d);return np.sin(2*np.pi*(f0*t+8*(1-np.exp(-t*20))))*np.exp(-t*5)*.9+f(nz(t),[60,700],'band')*np.exp(-t*9)*.6
def boom(d=1.6):t=T(d);return np.tanh(2*np.sin(2*np.pi*(40*t+4.5*(1-np.exp(-t*18))))*np.exp(-t*3.2))*.95+f(nz(t),[80,1800],'band')*np.exp(-t*6)*.75
# every roll: the ball swells with a soft packed-snow whump and a short rising swish
for i,(t,k) in enumerate(P['rolls']):
    g=.75 if k in(1,2,3,6,9,12,15,17,19,21,24,26) else .32
    add(X,thump(.8,62-min(k,24)*1.1)*(1 if t<z('orbit') else .8),t-.04,g*.8,.2*(-1)**i)
    s=T(.32);add(X,f(nz(s),[900+80*k,4200+60*k],'band')*np.sin(np.pi*s/.32)**2,t-.30,g*.42,-.2*(-1)**i)
    if t<z('orbit'):add(X,crunch(.25,500,4200),t-.02,g*.6)
# footsteps in snow while you push, then the scramble up
for q in np.arange(T0+.12,P['climb'],.43):add(A,crunch(.14),q,.55,rng.uniform(-.25,.25))
for q in P['climb']+np.array([.05,.3,.48,.7,.9,1.1]):add(A,crunch(.2,400,3800),q,.75,rng.uniform(-.4,.4))
# wind: calm in the yard, rising with height, gone in space
lvl=np.interp(n_,[0,T0,z('street'),z('town'),z('hills'),z('peaks'),z('high'),z('orbit')-.3,z('orbit')+.3],[.25,.25,.38,.5,.62,.8,.55,.35,0])
low=f(rng.normal(0,1,len(n_)),[140,600],'band');hi=f(rng.normal(0,1,len(n_)),[1200,4600],'band');wob=.75+.25*np.sin(2*np.pi*.37*n_)*np.sin(2*np.pi*.11*n_+1)
A+=((low*.9+hi*np.clip(lvl,0,1)*.45)*lvl*wob*.11)[:,None]
# a crow and a far dog in the yard, sleigh bells in town
def caw():t=T(.28);return f(np.sign(np.sin(2*np.pi*np.cumsum(520-160*t/.28)/SR))*(.6+.4*np.sin(2*np.pi*34*t)),[500,2600],'band')*np.sin(np.pi*t/.28)**.7*.22
for q in(T0+.8,T0+1.15):add(A,caw(),q,.28,.6)
def bell(f0):t=T(.5);return sum(a*np.sin(2*np.pi*f0*m*t)*np.exp(-t*e) for m,a,e in((1,.6,7),(2.76,.3,11),(5.4,.15,16)))
for i,q in enumerate(np.arange(z('town')+.2,z('hills')-.2,.14)):add(A,bell(rng.choice([2200,2470,2640,2960])),q,.11,rng.uniform(-.6,.6))
# the plane, coming straight at you, then the slow motion
t=T(3.4);w=np.exp(-((t-2.0)/.75)**2);add(A,(f(nz(t),[90,1200],'band')*1.3+np.sin(2*np.pi*np.cumsum(np.interp(t,[0,2.0,3.4],[2600,2350,1500]))/SR)*.12)*w,P['truck']-2.0,.8,.1)
# high up: a thin whistle as the sky goes black
t=T(z('orbit')-z('high')+.3);add(A,sum(np.sin(2*np.pi*q*t+q) for q in(1320,1980))*.05*fade(t,.8,.5),z('high'),.3)
# space: a low hum. The station and the Moon each pass with a deep rush
t=T(D-z('orbit'));add(A,sum(np.sin(2*np.pi*q*t+.8*np.sin(2*np.pi*.13*t+q)) for q in(49,73.4,98))*.16*fade(t,1.2,.4),z('orbit'),.28)
def rush(d,c):t=T(d);u=t/d;return (f(nz(t),[40,c],'band')*1.6+np.sin(2*np.pi*np.cumsum(70-40*u)/SR)*.6)*np.sin(np.pi*u)**2
add(X,rush(2.4,520),z('station')+1.5,.5,-.6);add(X,rush(3.0,420),z('moon')+.9,.62,.6)
# the eclipse: a long low fall as the shadow covers Earth, then near silence. One small click: the porch light
t=T(2.4);add(X,(np.sin(2*np.pi*np.cumsum(np.interp(t,[0,2.4],[90,34]))/SR)*.9+f(nz(t),[40,300],'band')*.8)*np.sin(np.pi*np.clip(t/2.4,0,1))**.8,P['sun']-.3,.55)
t=T(.08);add(X,f(nz(t),[2000,6000],'band')*np.exp(-t*90)*.6,P['dark']+1.38,.45,-.15)
# ---- music: a pad from almost nothing, bass from the street, a beat that drops as you reach space, and silence before the end
def pad(ms,d,c):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for k in(-.06,.06):q=hz(m+k);x+=sum(np.sin(2*np.pi*q*j*t+rng.uniform(0,6))/j for j in range(1,7))
    return f(x,c)*fade(t,.4,.5)*.05
def celesta(m,d=.6):t=T(d);q=hz(m);return (np.sin(2*np.pi*q*t)+.3*np.sin(2*np.pi*q*4*t))*np.exp(-t*6)*.22
CH={'yard':[57,60,64],'climb':[57,60,64],'street':[53,57,60],'town':[55,59,62],'hills':[57,60,64],'peaks':[53,57,62],'high':[55,58,62],'orbit':[50,57,62],'station':[52,59,64],'moon':[53,60,65],'earth':[50,57,62]}
DROP=z('orbit')-.05;SIZE=dict(zip(CH,(.45,.5,.6,.7,.8,.95,.85,1.1,1.05,1.15,1.1)))
def kk():t=T(.26);return np.sin(2*np.pi*(44*t+5.5*(1-np.exp(-t*34))))*np.exp(-t*12)*1.0
def hat():t=T(.05);return f(nz(t),[6000,12000],'band')*np.exp(-t*80)*.25
for i,(n,c) in enumerate(CH.items()):
    z0=Z[n]['arrive'];e0=Z[n]['end'] if n!='earth' else P['dark']-.2;d=e0-z0;add(M,pad(c,d+.4,650+160*i),z0,1.5*SIZE[n])
    for k,q in enumerate(np.arange(z0+.1,e0-.1,.27)):add(M,celesta(c[k%3]+24),q,.45*SIZE[n],.5*(-1)**k)
    if n in('yard','climb'):continue
    st=60/(118+3*i)/2
    for k,q in enumerate(np.arange(z0,e0-.08,st)):
        s=T(.34);add(M,np.sin(2*np.pi*hz(c[0]-12)*s)*np.exp(-s*9)*np.minimum(1,s/.004)*.5,q,.55)
    if z0>=DROP-.1:
        for k,q in enumerate(np.arange(max(z0,DROP),e0-.1,2*st)):
            add(M,kk(),q,.8)
            if k%2:add(M,hat(),q+st,.6)
add(M,pad([45,52,57,61],D-P['dark']+.5,900),P['dark']-.3,1.2)
ir=rng.normal(0,1,(int(1.8*SR),2))*np.exp(-T(1.8)*3.4)[:,None];ir/=np.sqrt((ir**2).sum(0));wet=np.interp(np.arange(len(X))/SR,[0,z('orbit'),z('orbit')+.6,D],[.06,.06,.25,.30])[:,None]
R=np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1);X=X+R*wet;M+=.22*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1)
# ---- quiet before the drop, and everything thins out after "It's dark"
i0,i1=int((DROP-.5)*SR),int(DROP*SR);M[i0:i1]*=np.linspace(1,.05,i1-i0)[:,None];A[i0:i1]*=np.linspace(1,.35,i1-i0)[:,None]
j0,j1=int((P['dark']-.4)*SR),int((P['dark']+.3)*SR);g_=np.ones(len(M));g_[j0:j1]=np.linspace(1,.0,j1-j0);g_[j1:]=0;M_last=M.copy();M*=g_[:,None]
M+=M_last*0;k0=int((P['dark']+1.3)*SR);t=T(P['last']-P['dark']-1.45);M[k0:k0+len(t)]+=(sum(np.sin(2*np.pi*q*t) for q in(55,82.4,110))*.05*fade(t,1.2,.5))[:,None]
# ---- slow motion: the world goes dull and deep, then slams back
if P.get('truck'):
    a0,a1=int((P['truck']-.08)*SR),int((P['truck']+.74)*SR);r_=int(.06*SR);w=np.zeros(len(X));w[a0:a1]=1;w=np.convolve(w,np.ones(r_)/r_,'same')[:,None]
    for B_ in(A,X,M):B_[:]=B_*(1-w)+w*.55*np.stack([f(B_[:,c],260) for c in(0,1)],1)
    t=T(.9);add(X,np.sin(2*np.pi*np.cumsum(np.interp(t,[0,.3,.9],[95,38,34]))/SR)*np.exp(-t*2.6)*.9,P['truck']-.1,.8);t=T(.45);add(X,f(nz(t),[300,2600],'band')*np.sin(np.pi*t/.45)**2*1.1,P['truck']+.52,.6)
# ---- cold open plays the sound of the shot it borrows, the rewind plays the ride backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR);k_=int(.02*SR)
for B_ in(A,X,M):
    B_[:r0]=B_[h0:h0+r0].copy();B_[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;src=np.linspace(h0+r0,int(z('street')*SR),L_).astype(int);bk=B_[src].copy();B_[r0:r1]=np.stack([f(bk[:,c],[120,5200],'band') for c in(0,1)],1)*.30*np.linspace(1,.2,L_)[:,None]
t=T(T0-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(1500-1150*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.55);add(X,boom(.8),T0-.03,.38);add(X,boom(1.2),0,.45)
v,s=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);V=np.zeros(len(X));V[:min(len(v),len(V))]=v[:len(V)];e_=np.clip(f(np.abs(V),6)/.11,0,1)
out=(M*.24*(1-.4*e_)[:,None]+A*.85*(1-.45*e_)[:,None]+X*.52*(1-.42*e_)[:,None]+V[:,None]*.82)[:N];k=int(.3*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(V[:N][on]*.82),'under voice: effects',db((X*.52*(1-.42*e_)[:,None])[:N][on]),'ambience',db((A*.85*(1-.45*e_)[:,None])[:N][on]),'music',db((M*.24*(1-.4*e_)[:,None])[:N][on]))
sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
