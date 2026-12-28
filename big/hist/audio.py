"""music, effects and the voice for the molasses story"""
import numpy as np,soundfile as sf,json,plan
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;D=plan.TOT;N=int(D*SR)+SR;rng=np.random.default_rng(5)
X=np.zeros((N,2));M=np.zeros((N,2));A=np.zeros((N,2))
def add(B,s,t,g=1,p=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    e=min(N,i+len(s));s=s[:e-i];B[i:e,0]+=s*g*np.sqrt((1-p)/2)*1.4;B[i:e,1]+=s*g*np.sqrt((1+p)/2)*1.4
T=lambda d:np.arange(int(d*SR))/SR;nz=lambda t:rng.normal(0,1,len(t))
def f(x,c,k='low',o=2):return sosfilt(butter(o,c,k,fs=SR,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
def fade(t,a,b):return np.minimum(1,t/max(a,1e-3))*np.clip((t[-1]-t)/max(b,1e-3),0,1)
t0=plan.t0;t1=plan.t1
# ---- music: a small music-box tune over a low pad, it darkens at the burst and comes back soft at the end
def box_(m,d=.9):t=T(d);v=hz(m);return (np.sin(2*np.pi*v*t)+.35*np.sin(2*np.pi*v*2.01*t)+.12*np.sin(2*np.pi*v*3.98*t))*np.exp(-t*4.2)*np.minimum(1,t/.004)*.5
def pad(ms,d,c=900):
    t=T(d);x=0
    for m in ms:
        for k in(-.07,.07):v=hz(m+k);x=x+sum(np.sin(2*np.pi*v*j*t+rng.uniform(0,6))/j**1.3 for j in range(1,6))
    return f(x,c)*fade(t,min(.8,d/3),min(.8,d/3))*.05
mel=[69,72,76,74,72,69,67,69, 72,76,79,77,76,72,74,76];beat=60/92/2
A_=t0('date');B_=t0('burst');C_=t0('law')
for k,q in enumerate(np.arange(A_,B_-.3,beat)):add(M,box_(mel[k%16]+(0 if (k//16)%2==0 else -2)),q,.30,.4*np.sin(k))
for q,ch in zip(np.arange(A_,B_,beat*8),[[45,52,57],[41,48,57],[43,50,55],[40,47,52]]*5):add(M,pad(ch,beat*8+.6),q,.9)
add(M,pad([33,40,45,48],t1('toll')-B_,500),B_+.4,1.6)
for q in np.arange(B_+.5,t1('toll'),beat*4):t=T(.5);add(M,np.sin(2*np.pi*55*t)*np.exp(-t*7)*.6,q,.5)
for k,q in enumerate(np.arange(t0('harbor'),D-.8,beat*2)):add(M,box_(mel[(k*3)%16]-12,1.2),q,.22,.3*np.sin(k))
add(M,pad([45,52,57,60],D-t0('harbor'),700),t0('harbor'),.9)
# hook: the roar, then silence before "It was molasses"
t=T(2.6);add(X,f(nz(t),[60,900],'band')*fade(t,.15,.4)*np.linspace(.5,1.2,len(t)),0,.55)
t=T(1.0);add(X,f(nz(t),[80,1200],'band')*fade(t,.05,.5),t0('hook2'),.6)
t=T(.9);add(X,f(nz(t),[200,1500],'band')*np.exp(-t*3)*.5,t0('hook3')+.1,.25)
# date: a city street: hooves, voices far off, a train on the elevated
for q in np.arange(t0('date'),t1('tank2'),.55):t=T(.08);add(A,f(nz(t),[400,2400],'band')*np.exp(-t*60),q+rng.uniform(-.05,.05),.12,-.3)
t=T(t1('tank2')-t0('date'));add(A,f(nz(t),[150,600],'band')*fade(t,.5,.5)*(.6+.4*np.sin(2*np.pi*.3*t)),t0('date'),.08,.4)
# tank: a deep metal creak
for q in(t0('tank')+.6,t0('tank2')+.8):t=T(1.2);add(X,np.sin(2*np.pi*np.cumsum(70+20*np.sin(2*np.pi*3*t))/SR)*f(nz(t),[100,400],'band')*fade(t,.2,.4)*1.5,q,.35)
# use: bottles clink
for q in(t0('use')+.6,t0('use')+1.4):t=T(.4);add(X,np.sin(2*np.pi*2900*t)*np.exp(-t*12)*.4+np.sin(2*np.pi*4100*t)*np.exp(-t*16)*.2,q,.3,.2)
# leak: drips plinking into tin
for q in np.arange(t0('leak')+.3,t1('leak'),.62):t=T(.25);add(X,np.sin(2*np.pi*(1400-600*t)*t)*np.exp(-t*25),q,.25,rng.uniform(-.3,.3))
# paint: brush strokes
for q in np.arange(t0('paint')+.3,t1('paint')-.2,.45):t=T(.35);add(X,f(nz(t),[1500,6000],'band')*np.sin(np.pi*t/t[-1]),q,.10)
# test and boss: paper
for q in(t0('test')+.2,t0('boss')+.3):t=T(.3);add(X,f(nz(t),[2000,8000],'band')*np.exp(-t*10),q,.15)
# warm: a soft rising tone
t=T(t1('warm')-t0('warm'));add(X,np.sin(2*np.pi*np.cumsum(300+200*t/t[-1])/SR)*fade(t,.3,.3)*.08,t0('warm'),1)
# burst: groan, rivets popping, the crash and the roar
q=t0('burst');t=T(.9);add(X,f(nz(t),[60,300],'band')*fade(t,.3,.1)*1.2,q,.6)
for k in range(9):t=T(.06);add(X,f(nz(t),[1500,6000],'band')*np.exp(-t*90),q+.6+k*.07+rng.uniform(0,.03),.5,rng.uniform(-.6,.6))
t=T(5.5);add(X,f(nz(t),[40,700],'band')*fade(t,.08,1.5)*np.exp(-t*.15),q+1.2,.9)
# wave: the roar passes
t=T(t1('wave')-t0('wave'));add(X,f(nz(t),[50,900],'band')*fade(t,.2,.4)*np.linspace(.6,1.2,len(t)),t0('wave'),.8)
# rail: steel bends and crunches
t=T(1.4);add(X,np.sin(2*np.pi*np.cumsum(180-120*t)/SR)*f(nz(t),[200,1500],'band')*fade(t,.05,.5)*2,t0('rail')+.5,.5,.3)
t=T(.5);add(X,f(nz(t),[300,3000],'band')*np.exp(-t*8),t0('rail')+1.2,.6)
# fire: timbers crack, the building groans
for k in range(4):t=T(.25);add(X,f(nz(t),[200,2500],'band')*np.exp(-t*15),t0('fire')+.5+k*.25,.5,-.3)
t=T(1.6);add(X,f(nz(t),[40,250],'band')*fade(t,.1,.6)*1.5,t0('fire')+.4,.6)
# stuck: a slow squelch
t=T(.9);add(X,f(nz(t),[100,600],'band')*np.sin(np.pi*t/t[-1])**2*(1+np.sin(2*np.pi*7*t))*.8,t0('stuck')+.2,.4)
# cold and toll: wind, a far bell
t=T(t1('toll')-t0('cold'));add(A,f(nz(t),[200,1200],'band')*fade(t,.6,.6)*(.6+.4*np.sin(2*np.pi*.17*t)),t0('cold'),.10)
for q in(t0('toll')+.3,t0('toll')+1.9):t=T(2.5);add(X,sum(np.sin(2*np.pi*220*r*t)*np.exp(-t*(1.5+r))/r for r in(1,2.4,3.0,4.2))*.4,q,.35)
# harbor: water and a gull
t=T(t1('harbor')-t0('harbor'));add(A,f(nz(t),[150,900],'band')*fade(t,.3,.3)*(.6+.4*np.sin(2*np.pi*.4*t)),t0('harbor'),.12)
# blame: newspaper, court: gavel, law: stamp
t=T(.5);add(X,f(nz(t),[1500,7000],'band')*np.exp(-t*7),t0('blame')+.15,.25)
gq=t0('court')+.62*(t1('court')-t0('court'));t=T(.6);add(X,(np.sin(2*np.pi*(180+80*np.exp(-t*30))*t)*np.exp(-t*12)+f(nz(t),[800,4000],'band')*np.exp(-t*40))*.9,gq-.02,.7)
sq=t0('law')+.45*(t1('law')-t0('law'));t=T(.4);add(X,(np.sin(2*np.pi*(110+60*np.exp(-t*40))*t)*np.exp(-t*16)+f(nz(t),[500,3000],'band')*np.exp(-t*50)*.6),sq,.6)
# smell: a warm summer street
for q in np.arange(t0('smell')+.2,D-.3,.7):t=T(.12);add(A,np.sin(2*np.pi*np.cumsum(3200+600*np.sin(2*np.pi*14*t))/SR)*np.sin(np.pi*t/t[-1])*.15,q,.4,rng.uniform(-.7,.7))
ir=rng.normal(0,1,(int(1.6*SR),2))*np.exp(-T(1.6)*3.2)[:,None];ir/=np.sqrt((ir**2).sum(0));M+=.25*np.stack([fftconvolve(M[:,c],ir[:,c])[:N] for c in(0,1)],1);X+=.10*np.stack([fftconvolve(X[:,c],ir[:,c])[:N] for c in(0,1)],1)
v,_=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);VO=np.zeros(N);VO[:min(len(v),N)]=v[:N];e=np.clip(f(np.abs(VO),6)/.11,0,1);d1=(1-.40*e)[:,None]
out=(X*.62+A*3.0+M*.30)*d1+VO[:,None]*.82;out=out[:int(D*SR)];k=int(.4*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e[:len(out)]>.4
print('voice',db(VO[:len(out)][on]*.82),'fx',db((X*.62*d1)[:len(out)][on]),'amb',db((A*3.0*d1)[:len(out)][on]),'music',db((M*.30*d1)[:len(out)][on]))
sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
