import numpy as np,soundfile as sf,json
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;P=json.load(open('plan/meta.json'));Z={k:v['start']/30 for k,v in P.items()};D=sum(v['frames'] for v in P.values())/30;N=int(D*SR);rng=np.random.default_rng(5)
M=np.zeros((N+SR*4,2));X=np.zeros((N+SR*4,2))
def add(B,s,t,g=1,p=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    e=min(len(B),i+len(s));s=s[:e-i];B[i:e,0]+=s*g*np.sqrt((1-p)/2)*1.4;B[i:e,1]+=s*g*np.sqrt((1+p)/2)*1.4
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def filt(x,f,k='low',o=2):return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
W={}
for l,s,w,a,b in json.load(open('words.json')):W.setdefault((s,w),[]).append(a)
# music: soft pulse that climbs with the scale
def pluck(m,d=.9):t=T(d);f=hz(m);x=sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(4+2.2*k))/k**1.2 for k in range(1,8));return x*np.minimum(1,t/.003)*.3
def pad(ms,d,cut):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for dt in(-.07,.06):f=hz(m+dt);x+=sum(np.sin(2*np.pi*f*k*t+rng.uniform(0,6))/k for k in range(1,9))
    return filt(x,cut)*np.minimum(1,t/.35)*np.minimum(1,(d-t)/.4).clip(0)*.05
def sub(m,d):t=T(d);return np.tanh(1.5*np.sin(2*np.pi*hz(m)*t))*np.exp(-t*3.2)*np.minimum(1,t/.006)*.5
def kick():t=T(.3);return np.sin(2*np.pi*(46*t+5.5*(1-np.exp(-t*30))))*np.exp(-t*12)
def tick():t=T(.05);return filt(rng.normal(0,1,len(t)),7000,'high')*np.exp(-t*90)*.22
B=60/116;CH={'desk':[57,60,64],'room':[53,57,60],'street':[48,55,64],'city':[55,59,62],'sky':[57,60,64],'everest':[53,60,65],'moon':[50,57,65],'earth':[52,59,64],'end':[57,60,64]}
LV={'desk':.45,'room':.62,'street':.75,'city':.88,'sky':.95,'everest':1.0,'moon':.8,'earth':.95,'end':.42};names=list(P)
for q,s in enumerate(names):
    a=Z[s];b=Z[names[q+1]] if q+1<len(names) else D;c=CH[s];g=LV[s]
    if s=='street':b=W[s,'So'][0]-.1
    if s=='city':a=W[s,'Day'][0]
    add(M,pad(c+[c[0]+12],b-a+.35,700+q*170),a,1.5*g);k=0;t=a
    while t<b-.06:
        add(M,pluck([c[0],c[1],c[2],c[1]+12][k%4]+12),t,.5*g,(-.4 if k%2 else .4))
        if s not in('desk','end'):
            if k%2==0:add(M,kick(),t,.42*g)
            if k%4==0:add(M,sub(c[0]-12,.6),t,.55*g)
            add(M,tick(),t+B/4,.4*g,.25)
        k+=1;t=a+k*B/2
# effects: few, each tied to something on screen
def clink(f=4200):
    f*=2**(rng.uniform(-2.5,2.5)/12);t=T(.32);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*d) for r,a,d in((1,1,16),(1.47,.6,22),(2.09,.4,30),(2.9,.25,42)))*np.minimum(1,t/.0008)*.16
def thud(s):  # s 0..1 bigger
    d=.35+1.3*s;t=T(d);f=95-58*s;x=np.sin(2*np.pi*(f*t+(2+2.5*s)*(1-np.exp(-t*26))))*np.exp(-t*(13-9.5*s));return np.tanh(1.5*x)*.8+filt(rng.normal(0,1,len(t)),900-600*s)*np.exp(-t*(26-14*s))*.5
def whoosh(d=.5):t=T(d);u=t/d;x=rng.normal(0,1,len(t));return (filt(x,600)*(1-u)+filt(x,[700,2800],'band')*u)*np.sin(np.pi*u)**2*.55
def ding(m):t=T(1.0);f=hz(m);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6))*np.exp(-t*5)*np.minimum(1,t/.002)*.28
size={'desk':0,'room':.14,'street':.34,'city':.55,'sky':.72,'everest':.85,'moon':.9,'earth':1}
add(X,clink(3800),.02,.5)
for s in names:
    tk=P[s]['ticks'];z=size.get(s,0)
    for j,(t,d) in enumerate(tk):
        last=j==len(tk)-1;T0=Z[s]+t+.15
        if s=='desk' and d>1:
            for r in range(min(9,2**(d-2))):add(X,clink(3600-d*90),T0+rng.uniform(-.02,.11),.42/np.sqrt(min(9,2**(d-2))),rng.uniform(-.5,.5))
        elif s in('room','street','city'):add(X,thud(z*.8),T0-.03,(.62 if last else .20))
        elif last:add(X,thud(z),T0-.05,.72)
        elif j%3==0:add(X,thud(z*.5),T0-.05,.11)
for s in names[1:]:add(X,whoosh(.5),Z[s]-.33,.30)
add(X,ding(84),W['street',"You're"][0],.55);add(X,ding(91),W['street',"You're"][0]+.09,.45)
for r in range(5):add(X,clink(4300),W['desk','Five'][0]+r*.05,.16)
add(X,thud(.75),W['city','No.'][0]-.02,.55)
add(X,clink(3800),Z['end']+.10,.5);add(X,clink(3900),Z['end']+.22,.25)
t=T(Z['everest']-Z['city']+2.6);w=filt(rng.normal(0,1,len(t)),[180,700],'band')*(.6+.4*np.sin(2*np.pi*.3*t))*np.minimum(1,t/1.5)*np.minimum(1,(t[-1]-t)/.8);add(X,w,Z['city'],.13)
ir=rng.normal(0,1,(int(1.6*SR),2))*np.exp(-T(1.6)*4)[:,None];ir/=np.sqrt((ir**2).sum(0))
M+=.18*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);X+=.14*np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1)
v,s=sf.read('voice/vo.wav');v=resample_poly(v,2,1);v=filt(v,75,'high');v=v+.25*filt(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.7)/np.tanh(1.7)
V=np.zeros(len(M));V[:min(len(v),len(V))]=v[:len(V)];e=np.clip(filt(np.abs(V),6)/.11,0,1)
out=(M*.27*(1-.50*e)[:,None]+X*.60*(1-.38*e)[:,None]+V[:,None]*.82)[:N];fd=int(.12*SR);out[-fd:]*=np.linspace(1,0,fd)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
q=slice(int(5*SR),int(30*SR));print('voice',db(V[q]*.82),'music',db((M*.27*(1-.5*e)[:,None])[q]),'fx',db((X*.6*(1-.38*e)[:,None])[q]))
sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
