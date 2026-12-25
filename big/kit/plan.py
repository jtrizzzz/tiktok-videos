import json,facts
T=json.load(open('ep/timing.json'));L=T['lines'];FPS=30;st={}
for l in L:st.setdefault(l['scene'],l['start'])
P1=[l for l in L if l['text'].startswith('Pedal one')][0]['start']+.15
A={k:round(v-.14,3) for k,v in st.items()};A['hook']=0;ks=list(A);tot=T['total']
E={k:(A[ks[i+1]] if i+1<len(ks) else tot) for i,k in enumerate(ks)}
# (time, pedal number): every push doubles the speed on screen
pd=[(P1,1),(A['town']-.95,2),(A['town']-.66,3),(A['town']-.34,4),(A['town'],5),(A['highway'],6),(A['runway'],7),(A['desert']-.35,8),(A['desert']+.55,9),(A['ocean']-.3,10),(A['ocean'],11),(A['leave']-.5,12),(A['leave']-.22,13),(A['leave'],14)]
def run(a,b,t0,t1):return [(t0+(t1-t0)*(i+1)/(b-a),a+i+1) for i in range(b-a)]
pd+=run(14,18,A['moon']-.9,A['moon'])+run(18,23,A['saturn']-.9,A['saturn'])+run(23,27,A['light']-.8,A['light'])
# metres per zone on the ground, so each place is passed in exactly its own time
LEN={'town':190,'highway':200,'runway':230,'desert':330,'ocean':570}
TR=A['highway']+2.45   # slow motion under the truck
slow=lambda t:1-.86*max(0,min(1,min((t-TR+.10)/.16,(TR+.78-t)/.22)))
import numpy as np
WT={k:np.mean([slow(x) for x in np.linspace(A[k],E[k],2000)]) for k in LEN}
s=[];x=0.0;N=round(tot*FPS);S={}
def v(t):
    if t<P1:return 0
    for a,b,w in((P1,pd[1][0],5),(pd[1][0],pd[2][0],18),(pd[2][0],pd[3][0],36),(pd[3][0],A['town'],54)):
        if t<b:return w
    for k,l in LEN.items():
        if t<E[k]:return l/(E[k]-A[k])*slow(t)/WT[k]
    return 150
raw=[];SUB=8
for f in range(N+1):
    s.append(round(x,4))
    for q in range(SUB):
        t=(f+q/SUB)/FPS;x+=v(t)/FPS/SUB
at=lambda t:s[min(N,int(t*FPS))]+(t*FPS-int(t*FPS))*(s[min(N,int(t*FPS)+1)]-s[min(N,int(t*FPS))])
Z=[dict(name=k,arrive=A[k],end=round(E[k],3),s0=round(at(A[k]),3)) for k in ks]
snap=[l for l in L if 'snaps' in l['text']][0]['start']+.45;brk=[l for l in L if 'No brakes' in l['text']][0]['start']
# cold open: which seconds of the finished ride play first, then where the rewind ends. Pick the wildest shot
HOOK=A['light']-2.45
json.dump(dict(truck=TR,hook=HOOK,hookn=23,rew=A['rew'],t0=A['street'],zones=Z,frames=N,total=tot,s=s,pedals=[(round(a,3),b) for a,b in pd],p1=P1,snap=snap,brk=brk),open('plan/meta.json','w'))
for z in Z:print(z)
print(N,[(round(a,2),b) for a,b in pd],'snap',snap,'brakes',brk)
