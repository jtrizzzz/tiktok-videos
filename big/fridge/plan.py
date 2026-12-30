"""timing of the whole episode: the fridge door, how big the inside is, where your eye is and where you look.
World metres: the kitchen floor is z=0, the back wall's face is the plane y=0 and the fridge sits in it, opening at x=-.33..33.
You stand in front of the fridge facing +y; Dad is at the island to your left. The inside grows about the point P on the
front plane at the height of the egg shelf, so the inside never pokes through the wall into the kitchen."""
import json,math,facts
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
lines=[l['start'] for l in LN];ends=[l['end'] for l in LN]
TOT=T['total'];T0=st['yard']-.12;REW=st['rew']-.1
NT=3
FW=[w['t'] for w in W if w['w']=='Open.']           # each "Open."
G=[f-.40 for f in FW]                         # the swap, while the door is shut
K=FW;KN=[[f] for f in FW];C=G;END=st['end'];FALL=END
HOOK=FW[2]+1.25
SUNEL=[22]*4;SUNAZ=[250]*4
STAND=(-.36,-.58,1.42);LEAN=(.02,-.16,1.37);ENDP=(-.30,-.95,1.40)
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def era(t):
    """0 is the normal fridge, then one more opening each"""
    return sum(1 for c in G if t>=c)
def bite(t):
    n=era(t);return n,(t-G[n-1]) if n else 0
def scale(n):return facts.K[n]
def door(t):
    """door angle in degrees, 0 shut, 105 wide open"""
    a=105.
    for o in FW:
        if o-1.05<=t<o-.50:u=(t-o+1.05)/.55;a=105*(1-u*u)
        elif o-.50<=t<o-.30:a=0
        elif o-.30<=t<o+.05:a=18*es((t-o+.30)/.35)
        elif o+.05<=t<o+.80:u=(t-o-.05)/.75;a=18+87*(1-(1-u)**2.2)
    return a
def reach(t):
    """your right hand on the handle 0..1"""
    r=0
    for o in FW:r=max(r,es((t-o+.78)/.40)*(1-es((t-o-.05)/.40)))
    return r
def flash(t):return 0.
def lean(t):
    """0 standing back, 1 leaning into the doorway"""
    k=[(T0,0)]
    o1,o2,o3=FW
    k+=[(o1+.55,0),(o1+1.45,1),(o2-2.0,1),(o2-1.25,0),(o2+.55,0),(o2+1.45,1),(o3-2.0,1),(o3-1.25,0),(o3+.55,0),(o3+1.45,.45),(ends[10]-.1,.45),(ends[10]+.6,1.15),(lines[11]-.05,1.15),(lines[11]+.6,0)]
    return kf(t,k)
def back(t):
    """0 at the fridge, 1 stepped back to look at the door"""
    return es((t-lines[11]-.05)/(lines[12]+.2-lines[11]))
def look_keys():
    L=lines;E=ends;o1,o2,o3=FW
    R_=(-8,-30)       # looking at the handle while you reach for it
    yk=[(T0,-27),(L[3]+.35,-25),(L[3]+.85,98),(E[3]+.1,100),(L[4]+.35,-24),(E[4],-27),(o1-1.0,-25),(o1-.45,R_[0]),(o1+.05,R_[0]-2),(o1+.6,-14),(o1+1.4,26),(E[6]-.2,30),(o2-1.2,-24),(o2-.45,R_[0]),(o2+.05,R_[0]-2),(o2+.7,-16),(L[8]+.1,-22),(E[8]+.2,-23),(o3-1.2,-24),(o3-.45,R_[0]),(o3+.05,R_[0]-2),(o3+.7,-16),(o3+1.25,-22),(E[10]-.1,-23),(E[10]+.5,-8),(L[11]-.05,-6),(L[11]+.45,-40),(L[12]+.15,-55),(TOT,-57)]
    pk=[(T0,-12),(L[3]+.35,-12),(L[3]+.85,-9),(E[3]+.1,-9),(L[4]+.35,-11),(E[4],-9),(o1-1.0,-7),(o1-.45,R_[1]),(o1+.05,R_[1]-1),(o1+.6,-12),(o1+1.4,-6),(E[6]-.2,-5),(o2-1.2,-8),(o2-.45,R_[1]),(o2+.05,R_[1]-1),(o2+.7,-4),(L[8]+.1,13),(E[8]+.2,15),(o3-1.2,-7),(o3-.45,R_[1]),(o3+.05,R_[1]-1),(o3+.7,-2),(o3+1.25,14),(E[10]-.1,16),(E[10]+.5,-30),(L[11]-.05,-32),(L[11]+.45,-14),(L[12]+.15,-6),(TOT,-7)]
    return yk,pk
YK,PK=look_keys()
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks along +y), roll"""
    p=kf(t,PK);yw=kf(t,YK);l=lean(t);bk=back(t);x,y,z=[mix(a,b,l)+(e-a)*bk for a,b,e in zip(STAND,LEAN,ENDP)]
    return x,y,z+.004*math.sin(t*1.7),p+.6*math.sin(t*1.1),yw+.4*math.sin(t*.7),.010*math.sin(t*1.3)+.008*math.sin(t*2.1)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def h(t):return cam(t)[2]
def scene(t):return 'E%d'%era(t)
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    import os;os.makedirs('plan',exist_ok=True)
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,knocks=KN,fall=FALL,end=END),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('swaps',[round(c,2) for c in G],'hook',round(HOOK,2),'end',END,'opens',FW)
    for f in range(F0,N,15):t=f/30;print(f,round(t,2),'era',era(t),'p',round(pitch(t)),'yaw',round(yaw(t)),'door',round(door(t)),'reach',round(reach(t),2),'lean',round(lean(t),2))
