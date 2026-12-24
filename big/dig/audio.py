import numpy as np,soundfile as sf,json
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;P=json.load(open('plan/meta.json'));ZS=P['zones'];Z={z['name']:z for z in ZS};D=P['frames']/30;N=int(D*SR);rng=np.random.default_rng(9)
X=np.zeros((N+SR*4,2));A=np.zeros((N+SR*4,2));M=np.zeros((N+SR*4,2))
def add(B,s,t,g=1,p=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    e=min(len(B),i+len(s));s=s[:e-i];B[i:e,0]+=s*g*np.sqrt((1-p)/2)*1.4;B[i:e,1]+=s*g*np.sqrt((1+p)/2)*1.4
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda t:rng.normal(0,1,len(t))
def f(x,c,k='low',o=2):return sosfilt(butter(o,c,k,fs=SR,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
ez=lambda u:np.clip(u,0,1)**2*(3-2*np.clip(u,0,1))
def fade(t,a,b):return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/b).clip(0)
# a shovel bite: metal ring, crunch, thud
def dig(hard=0,big=0):
    t=T(.75);cr=f(nz(t),[500,5200],'band')*np.exp(-t*22)*(1+.8*np.sin(2*np.pi*38*t));th=np.sin(2*np.pi*((62-10*big)*t+3*(1-np.exp(-t*30))))*np.exp(-t*(12-5*big));mt=sum(a*np.sin(2*np.pi*q*t)*np.exp(-t*d) for q,a,d in((1870,.5,20),(3120,.3,28),(4650,.2,38)))
    return cr*.55+np.tanh(1.6*th)*(.75+.3*big)+mt*(.10+.30*hard)
def rocks():
    x=np.zeros(int(.95*SR))
    for _ in range(26):
        t=T(.10);s=f(nz(t),[250,2400],'band')*np.exp(-t*rng.uniform(35,80));i=int(rng.beta(1.2,2.4)*.8*SR);x[i:i+len(s)]+=s*rng.uniform(.2,.7)
    return x*.8
def fall(d=.86):
    t=T(d);u=t/d;w=f(nz(t),[300,1500],'band')*(1-u)+f(nz(t),[900,4200],'band')*u;return w*np.sin(np.pi*np.clip(u*1.03,0,1))**1.3*.55+np.sin(2*np.pi*np.cumsum(190-120*u)/SR)*np.sin(np.pi*u)*.10
def land():t=T(.6);return np.tanh(1.8*np.sin(2*np.pi*(50*t+4*(1-np.exp(-t*26))))*np.exp(-t*9))*.8+f(nz(t),1300)*np.exp(-t*20)*.6
hd={'yard':0,'yard2':.1,'subway':.9,'fossil':.5,'crystal':.9,'heat':.7,'magma':.4,'core':1}
for i,z in enumerate(ZS):
    n=z['name']
    if n in hd:
        h=[P['dig1']] if n=='yard' else []
        for q in h+[z['leave']-.62]:add(X,dig(hd[n]),q-.01,.62)
        add(X,dig(hd[n],1),z['leave']-.07,.85);add(X,rocks(),z['leave']-.03,.42);add(X,fall(),z['leave']-.02,.55)
    if i and n not in('flip','ocean','end'):add(X,land(),z['arrive']-.03,.55)
amb=lambda n,x,g:add(A,x*fade(np.arange(len(x))/SR,.25,.35),Z[n]['arrive']-.15,g)
span=lambda n:Z[n]['end']-Z[n]['arrive']+.1
# birds and breeze
t=T(span('yard'));amb('yard',f(nz(t),[250,900],'band')*(.7+.3*np.sin(2*np.pi*.4*t)),.05)
def chirp(b):t=T(.11);return np.sin(2*np.pi*np.cumsum(b+900*np.sin(2*np.pi*13*t))/SR)*np.sin(np.pi*t/.11)*.2
for q in(.35,.5,.65,1.9,2.02,3.1,3.22):add(A,chirp(rng.uniform(3300,4300)),q,.32,rng.uniform(-.7,.7))
t=T(span('yard2'));amb('yard2',f(nz(t),300),.12)
# train passes
t=T(span('subway'));u=t/t[-1];r=f(nz(t),[60,420],'band')*np.exp(-((t-1.35)/.95)**2)*1.5;cl=np.zeros(len(t))
for q in np.arange(.35,2.6,.24):
    for o in(0,.07):
        s=T(.09);w=f(nz(s),[700,2600],'band')*np.exp(-s*60);i=int((q+o)*SR);cl[i:i+len(w)]+=w[:len(cl)-i]
amb('subway',r+cl*.45*np.exp(-((t-1.35)/1.0)**2),.42)
t=T(span('fossil'));amb('fossil',f(nz(t),220),.16)
for q in(.9,1.75,2.7):
    s=T(.35);add(A,np.sin(2*np.pi*np.cumsum(1500-700*np.exp(-s*30))/SR)*np.exp(-s*24)*.22,Z['fossil']['arrive']+q,.5,rng.uniform(-.6,.6))
def bell(m,d=1.8):t=T(d);q=hz(m);return (np.sin(2*np.pi*q*t)+.45*np.sin(2*np.pi*q*2.76*t)*np.exp(-t*5)+.2*np.sin(2*np.pi*q*5.4*t)*np.exp(-t*10))*np.exp(-t*3)*np.minimum(1,t/.003)*.16
for k,m in enumerate([76,83,88,81,90,95,86,93]):add(A,bell(m),Z['crystal']['arrive']+.12+k*.27,.42,.6*(-1)**k)
def lava(d,g):
    t=T(d);x=f(nz(t),130)*2.0+f(nz(t),[200,700],'band')*.25*(.6+.4*np.sin(2*np.pi*.7*t))
    for _ in range(int(d*5)):
        s=T(.16);w=np.sin(2*np.pi*np.cumsum(90+rng.uniform(120,260)*(s/.16)**2)/SR)*np.sin(np.pi*s/.16)**2;i=int(rng.uniform(0,d-.2)*SR);x[i:i+len(w)]+=w*rng.uniform(.3,.8)
    return x*g
amb('heat',lava(span('heat'),.7),.17);amb('magma',lava(span('magma'),1),.26)
s=T(1.6);add(X,f(nz(s),[3500,9000],'band')*np.exp(-s*2.4)*np.minimum(1,s/.05)*.35,Z['magma']['arrive']+.8,.5)
t=T(span('core'));amb('core',sum(np.sin(2*np.pi*q*t+1.2*np.sin(2*np.pi*.23*t+q)) for q in(55,82.4,110,164.8))*.22+f(nz(t),240)*.7,.30)
t=T(span('flip'));u=t/t[-1];amb('flip',(sum(np.sin(2*np.pi*q*t) for q in(110,164.8,220,277))*.12*(.5+.5*np.cos(2*np.pi*.5*t))+f(nz(t),[400,1600],'band')*(np.exp(-t*2.6)*.8+np.clip((t-2.7)/.9,0,1)**2*1.3)),.30)
F0=P['flipLine'];s=T(1.1);add(X,np.sin(2*np.pi*np.cumsum(170+330*ez(s/1.1))/SR)*np.sin(np.pi*s/1.1)**2*.22,F0-.05,.7)
# bursting out of the sea
o=Z['ocean']['arrive'];s=T(1.7);add(X,(f(nz(s),[200,5200],'band')*np.exp(-s*3.2)+np.sin(2*np.pi*(44*s+3*(1-np.exp(-s*20))))*np.exp(-s*6)*1.2)*np.minimum(1,s/.012)*.75,o-.03,.85)
s=T(.8);add(X,f(nz(s),[400,3600],'band')*np.exp(-s*5)*.6,o+1.12,.55)
t=T(D-o+.2);add(A,(f(nz(t),[180,1100],'band')*(.55+.45*np.sin(2*np.pi*.33*t))+f(nz(t),[2500,7000],'band')*.12*(.5+.5*np.sin(2*np.pi*.33*t+1)))*fade(t,.8,.5),o+.3,.17)
for q in(1.7,2.1,3.2):
    s=T(.34);add(A,sum(np.sin(2*np.pi*np.cumsum(1250*k-350*k*s/.34+60*np.sin(2*np.pi*22*s))/SR)/k for k in(1,2,3))*np.sin(np.pi*s/.34)*.12,o+q,.5,.5)
e=Z['end']['arrive'];s=T(D-e);dr=f(nz(s),[120,800],'band')*(.5+.5*np.sin(2*np.pi*np.cumsum(3+5*s/s[-1])/SR))
for _ in range(26):
    b=T(.12);w=np.sin(2*np.pi*np.cumsum(180+rng.uniform(150,500)*(b/.12))/SR)*np.sin(np.pi*b/.12);i=int(rng.uniform(.3,s[-1]-.2)*SR);dr[i:i+len(w)]+=w*rng.uniform(.3,.9)
add(X,dr*fade(s,.6,.35),e+.1,.34)
# quiet pulse that rises with depth
def pad(ms,d,c):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for k in(-.06,.06):q=hz(m+k);x+=sum(np.sin(2*np.pi*q*j*t+rng.uniform(0,6))/j for j in range(1,8))
    return f(x,c)*fade(t,.4,.5)*.05
CH={'yard':[57,60,64],'yard2':[57,60,64],'subway':[53,57,60],'fossil':[50,57,65],'crystal':[52,59,67],'heat':[48,55,63],'magma':[46,53,61],'core':[45,52,60],'flip':[53,60,69],'ocean':[55,62,71],'end':[53,57,64]}
for n,c in CH.items():
    z=Z[n];d=z['end']-z['arrive'];add(M,pad(c,d+.4,900),z['arrive'],1.6)
    if n in('flip','ocean','end'):continue
    for q in np.arange(z['arrive'],z['leave']-.1,60/104/2):
        s=T(.42);add(M,np.sin(2*np.pi*hz(c[0]-12)*s)*np.exp(-s*8)*np.minimum(1,s/.004)*.55,q,.55)
ir=rng.normal(0,1,(int(1.7*SR),2))*np.exp(-T(1.7)*3.6)[:,None];ir/=np.sqrt((ir**2).sum(0));wet=np.interp(np.arange(len(X))/SR,[0,4.4,4.8,o-.2,o+.2,D],[.04,.04,.26,.26,.06,.06])[:,None]
R=np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1);X=X+R*wet;M+=.2*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1)
v,s=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);V=np.zeros(len(X));V[:min(len(v),len(V))]=v[:len(V)];e_=np.clip(f(np.abs(V),6)/.11,0,1)
out=(M*.24*(1-.4*e_)[:,None]+A*.85*(1-.45*e_)[:,None]+X*.52*(1-.42*e_)[:,None]+V[:,None]*.82)[:N];k=int(.3*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(V[:N][on]*.82),'under voice: effects',db((X*.52*(1-.42*e_)[:,None])[:N][on]),'ambience',db((A*.85*(1-.45*e_)[:,None])[:N][on]),'music',db((M*.24*(1-.4*e_)[:,None])[:N][on]))
sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
