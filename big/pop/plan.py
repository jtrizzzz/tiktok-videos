"""timing of the whole episode: the shakes, which heap is in the room, where your eye is and where you look.
World metres as in heap.py: you sit on the couch at heap.YOU facing +y (yaw 0, + turns left), the TV ahead, the door in the
left wall. Each "Shake." swaps in the next heap while a burst of popcorn flies up out of the bowl past your face."""
import json,math,facts,heap
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
lines=[l['start'] for l in LN];ends=[l['end'] for l in LN]
TOT=T['total'];T0=st['yard']-.12;REW=st['rew']-.1
NT=4
FW=[w['t'] for w in W if w['w']=='Shake.']          # each "Shake."
G=[f+.10 for f in FW]                              # the swap, inside the burst
K=FW;KN=[[f] for f in FW];C=G;END=st['end'];FALL=END
HOOK=FW[3]+1.15
SUNEL=[22]*5;SUNAZ=[250]*5
EYE0=(0.0,-1.66,1.12)                              # seated on the couch
EYE4=(0.0,-1.66,float(heap.top(4,*heap.YOU))+facts.EYE)
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def era(t):
    """0 is the one bowl, then one more shake each"""
    return sum(1 for c in G if t>=c)
def bite(t):
    n=era(t);return n,(t-G[n-1]) if n else 0
def shake(t):
    """how hard the bowl is being shaken, 0..1"""
    s=0
    for f in FW:s=max(s,es((t-f+.45)/.12)*(1-es((t-f-.18)/.14)))
    return s
def burst(t):
    """time since the last burst began, or None"""
    for f in FW:
        d=t-(f-.02)
        if 0<=d<.9:return d
    return None
def flash(t):return 0.
def high(t):
    """the bowl held up off the heap: shakes 2 and 3"""
    return era(t) in(2,3)
def door(t):
    """the door's opening in degrees: it hits the popcorn and stops"""
    a=lines[12]+.55;return 17*es((t-a)/.45)+1.5*math.sin(max(0,t-a-.45)*9)*math.exp(-max(0,t-a-.45)*4)*(t>a+.45)
def dadarm(t):
    """Dad's arm with his bowl coming in through the gap, 0..1"""
    return es((t-lines[12]-1.05)/.55)
def look_keys():
    L=lines;E=ends;s1,s2,s3,s4=FW;B=(-2,-52)    # looking down at the bowl
    yk=[(T0,4),(L[2]+.30,2),(L[2]+.80,40),(E[2]-.05,43),(L[3]+.30,30),(L[3]+.95,B[0]),
        (s1-.6,B[0]),(s1+.30,B[0]),(s1+.95,-38),(E[5]-.15,-42),(E[5]+.45,36),(s2-1.0,30),(s2-.55,B[0]),(s2+.30,B[0]),
        (s2+1.0,4),(E[7],-6),(s3-.75,B[0]),(s3+.30,B[0]),(s3+1.0,-4),(L[9]+.4,-32),(E[9]+.4,28),(s4-.70,B[0]),(s4+.30,B[0]),
        (s4+1.05,-6),(E[11]-.2,6),(E[11]+.45,40),(L[12]+.4,42),(TOT,42.5)]
    pk=[(T0,-6),(L[2]+.30,-5),(L[2]+.80,-6),(E[2]-.05,-7),(L[3]+.30,-30),(L[3]+.95,B[1]),
        (s1-.6,B[1]),(s1+.30,B[1]+2),(s1+.95,-36),(E[5]-.15,-36),(E[5]+.45,-36),(s2-1.0,-36),(s2-.55,B[1]),(s2+.30,B[1]+2),
        (s2+1.0,-50),(E[7],-40),(s3-.75,B[1]),(s3+.30,B[1]+2),(s3+1.0,-16),(L[9]+.4,-22),(E[9]+.4,-22),(s4-.70,B[1]-6),(s4+.30,B[1]-6),
        (s4+1.05,-14),(E[11]-.2,-12),(E[11]+.45,-16),(L[12]+.4,-7),(TOT,-6)]
    return yk,pk
YK,PK=look_keys()
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks along +y), roll"""
    p=kf(t,PK);yw=kf(t,YK);e=EYE4 if era(t)>=4 else EYE0;sk=shake(t)
    x,y,z=e;z+=.010*sk*math.sin(t*2*math.pi*7.5)
    return x+.012*math.sin(math.radians(yw)),y,z+.004*math.sin(t*1.7),p+.6*math.sin(t*1.1)+1.2*sk*math.sin(t*2*math.pi*7.5+1),yw+.4*math.sin(t*.7),.010*math.sin(t*1.3)+.008*math.sin(t*2.1)
def fov(t):
    """the view narrows onto the door at the end, as your eyes fix on it"""
    return 82-36*es((t-lines[12]-.15)/.9)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def h(t):return cam(t)[2]
def scene(t):return 'E%d'%era(t)
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    import os;os.makedirs('plan',exist_ok=True)
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,knocks=KN,fall=FALL,end=END),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('swaps',[round(c,2) for c in G],'hook',round(HOOK,2),'end',END,'shakes',FW,'eye4',EYE4)
    for f in range(F0,N,15):t=f/30;print(f,round(t,2),'era',era(t),'p',round(pitch(t)),'yaw',round(yaw(t)),'shake',round(shake(t),2),'door',round(door(t)),'arm',round(dadarm(t),2))
