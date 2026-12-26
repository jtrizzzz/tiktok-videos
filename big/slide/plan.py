import json,math,facts,numpy as np
T=json.load(open('ep/timing.json'));L=T['lines'];W=T['words'];FPS=30;st={}
for l in L:st.setdefault(l['scene'],l['start'])
A={k:round(v-.14,3) for k,v in st.items()};A['hook']=0;ks=list(A);tot=T['total']
E={k:(A[ks[i+1]] if i+1<len(ks) else tot) for i,k in enumerate(ks)}
cw=lambda w:w.lower().strip('.,!?')
# bend events: the number is spoken as you hit the bend; bends not named are spread over the second before
NUM={'one':1,'four':4,'seven':7,'ten':10,'thirteen':13,'eighteen':18,'twenty-one':21,'twenty-two':22,'twenty-four':24}
B=[]
for i,w in enumerate(W):
    if cw(w['w'])=='bend' and i+1<len(W) and cw(W[i+1]['w']) in NUM:
        n=NUM[cw(W[i+1]['w'])];t=W[i+1]['t']-.04;p=B[-1][1] if B else 0;k=n-p
        for j in range(1,k+1):B.append((round(t-(k-j)*min(.3,1.0/k),3),p+j))
t0=A['yard'];GO=t0+.55   # you push off
duck=[w['t'] for w in W if cw(w['w'])=='duck'][0];TR=duck+.30
slow=lambda t:1-.84*max(0,min(1,min((t-TR+.10)/.16,(TR+.80-t)/.22)))
back=[l for l in L if 'back yard' in l['text']][0];TL=back['end']-.15   # you land in the yard
SP=[(GO,0),(GO+.9,4.5),(A['roofs']-1.4,8),(A['roofs'],15),(A['town'],21),(A['forest'],26),(A['canyon'],36),(A['sea'],70),(A['night'],82),(A['dawn'],92),(A['home']+.6,80),(TL-1.6,22),(TL-.35,9),(TL+1.1,0)]
def v(t):
    if t<SP[0][0] or t>SP[-1][0]:return 0
    for (a,x),(b,y) in zip(SP,SP[1:]):
        if t<b:u=(t-a)/(b-a);return x+(y-x)*u*u*(3-2*u)
N=round(tot*FPS);SUB=8;s=[];x=0.
for f in range(N+1):
    s.append(round(x,4))
    for q in range(SUB):x+=v((f+q/SUB)/FPS)*slow((f+q/SUB)/FPS)/FPS/SUB
at=lambda t:s[min(N,max(0,int(round(t*FPS))))]
Z=[dict(name=k,arrive=A[k],end=round(E[k],3),s0=round(at(A[k]),3),len=round(at(E[k])-at(A[k]),2)) for k in ks]
# height of the slide over the ground, by time
HK=[(0,4.8),(TL-2.6,4.8),(TL-1.2,3.2),(TL-.45,.55),(TL+.5,.18)]
def h(t):
    for (a,x),(b,y) in zip(HK,HK[1:]):
        if t<b:u=max(0,(t-a)/(b-a));return x+(y-x)*u*u*(3-2*u)
    return HK[-1][1]
AM={'hook':1,'rew':1,'yard':.7,'roofs':1.6,'town':1.5,'forest':2.4,'canyon':5,'sea':7,'night':5,'dawn':5,'home':1.6,'end':0}
zone=lambda t:next((k for k in ks if A[k]<=t<E[k]),ks[-1])
# side to side: through every bend the slide swings, X = amp * cos(phase), phase = n*pi at bend n
ph=[(t0,.5*math.pi),(GO+.3,.55*math.pi)]+[(a,n*math.pi) for a,n in B]+[(TL-.8,24.5*math.pi)]
def phase(t):
    if t<=ph[0][0]:return ph[0][1]
    for (a,x),(b,y) in zip(ph,ph[1:]):
        if t<b:u=(t-a)/(b-a);return x+(y-x)*u*u*(3-2*u)
    return ph[-1][1]
amp=[]
for f in range(N+1):
    t=f/FPS;i=max([j for j in range(len(ph)) if ph[j][0]<=t] or [0]);j=min(i+1,len(ph)-1)
    ds=at(ph[j][0])-at(ph[i][0]);amp.append(min(AM[zone(t)],.10*ds+.15) if t<TL-.8 else 0)
amp=np.convolve(np.pad(amp,30,mode='edge'),np.ones(31)/31,'same')[30:-30]
X=[round(float(amp[f]*math.cos(phase(f/FPS))),4) for f in range(N+1)];Hh=[round(h(f/FPS),4) for f in range(N+1)]
HOOK=A['night']+.35
json.dump(dict(truck=TR,hook=HOOK,hookn=21,rew=A['rew'],t0=t0,go=GO,land=TL,zones=Z,frames=N,total=tot,s=s,x=X,h=Hh,bends=B,last=L[-1]['start'],mom=[w['t'] for w in W if cw(w['w'])=='mom'][0]),open('plan/meta.json','w'))
for z in Z:print(z)
print(N,'bends',B,'duck',TR,'land',TL,'s end',s[-1])
