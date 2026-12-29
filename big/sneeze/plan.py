"""timing of the whole episode: how small you are, where your eye is, where you look.
World metres: the origin is the ground between your feet, you face +y (the house and Dad are ahead), the sprinkler is ahead right.
You shrink about the origin, so you always stand on the same spot of the lawn."""
import json,math
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
lines=[l['start'] for l in LN];ends=[l['end'] for l in LN]
TOT=T['total'];T0=st['yard']-.12;REW=st['rew']-.1
EYE=1.42;NT=4
K=[st[f'c{i}']+.30 for i in range(1,NT+1)]   # the burst of each sneeze, on the 'choo'
DG=[1.0,1.1,1.2,1.25]                         # how long each shrink takes
G=[k+.08 for k in K];C=G
END=st['end'];FALL=END
HOOK=G[-1]+DG[-1]-.05
DROP=lines[15]+.62                            # the drop lands on you
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def g(t):
    """how many times ten you have shrunk (0 to 4, smooth while shrinking)"""
    n=0
    for i,c in enumerate(G):
        if t>=c:n=i+1
    if n==0:return 0.
    u=(t-G[n-1])/DG[n-1];return n-1+min(1,es(u)**.8 if u<1 else 1)
def bite(t):
    """(sneezes so far, seconds since the last one)"""
    n=sum(1 for k in K if t>=k);return n,(t-K[n-1]) if n else 0
def s(t):return 10**-g(t)
def h(t):
    """height of your eye over the ground, metres"""
    return EYE*s(t)
def sneeze(t):
    """(ah 0..1: the breath in, head tips back; choo 0..1: the burst, head snaps down)"""
    a=c=0
    for k in K:
        if k-.55<t<k+.02:a=max(a,es((t-k+.55)/.45))
        if k-.02<t<k+.75:c=max(c,math.exp(-max(0,t-k)*5.5)*es((t-k+.02)/.05))
    return a*(1-c),c
def press(t):return sneeze(t)[1]
def tip(t):return 0.
def shake(t):
    o=0
    for k in K:
        d=t-k
        if 0<d<.5:o+=2.2*math.sin(d*2*math.pi*5)*math.sin(math.pi*d/.5)
    return o
AX0,AX1=-.0065,.0075;AY=.0062                 # the ant walks along y=6.2 mm from x=-9.5 mm to +9.5 mm
AT0=K[2]+.9;AT1=K[3]-.2
def antx(t):return mix(AX0,AX1,min(1,max(0,(t-AT0)/(AT1-AT0))))
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks along +y), roll"""
    a,c=sneeze(t);x,y,z=0.,-.02*s(t)*c,h(t)*(1-.04*c)
    L=lines;E=ends
    look=[(T0,-30),(L[3]+.2,-48),(E[3],-46),(L[4]+.1,-6),(L[4]+.9,-4),(E[4]-.1,-26),(L[5]+.3,-28),(K[0]-.6,-34),   # yard: dandelions, Dad, sprinkler, the dandelion
        (G[0]+.6,4),(L[7]+.1,17),(E[7]+.3,20),(K[1]-.6,10),                                                       # 6 in: the dandelion towers
        (G[1]+.7,20),(L[9]+.2,28),(E[9]+.3,24),(K[2]-.6,8),                                                       # 0.6 in: the forest
        (G[2]+.6,-6),(L[11],-8),(E[11]+.3,-9),(K[3]-.6,-10),                                                      # 0.06 in: the ant
        (G[3]+.7,-30),(L[13],-34),(E[13]+.4,-30),(L[14]+.12,-28),(L[14]+.75,52),(L[15]+.1,62),(DROP,70),(DROP+.4,58),(TOT,56)]       # pollen, then up at the drops
    yl=[(T0,-6),(L[3]+.2,-14),(E[3],-18),(L[4]+.1,-22),(L[4]+.9,-21),(E[4]-.1,-30),(L[5]+.3,-28),(K[0]-.6,-24),
        (G[0]+.6,-24),(L[7]+.1,-30),(E[7]+.3,-26),(K[1]-.6,-10),
        (G[1]+.7,30),(L[9]+.2,-6),(E[9]+.3,-24),(K[2]-.6,-6),
        (G[2]+.6,26),(L[11],0),(E[11]+.3,-30),(K[3]-.6,-36),
        (G[3]+.7,3),(L[13],0),(E[13]+.4,-3),(L[14]+.12,-3),(L[14]+.75,8),(L[15]+.1,4),(DROP,2),(DROP+.4,6),(TOT,8)]
    p=kf(t,look)+14*a-30*c;yw=kf(t,yl)+shake(t)
    if AT0<t<AT1+.3:                           # follow the ant with your eyes
        q=es((t-AT0+.6)/.9)*(1-es((t-AT1)/.5));ya=-math.degrees(math.atan2(antx(t),AY));yw=yw*(1-q)+ya*q
    return x,y,z,p,yw,.010*math.sin(t*1.3)+.008*math.sin(t*2.1)+.05*c*math.sin(t*9)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def scene(t):return 'Y'
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    import os;os.makedirs('plan',exist_ok=True)
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,fall=FALL,end=END,drop=DROP),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('sneezes',[round(c,2) for c in K],'hook',round(HOOK,2),'end',END,'drop',round(DROP,2),'ant',round(AT0,2),round(AT1,2),'lines',[round(x,2) for x in lines])
    for f in range(F0,N,30):t=f/30;print(f,round(t,2),'eye m',f'{h(t):.6f}','p',round(pitch(t)),'yaw',round(yaw(t)))
