"""timing of the whole episode: how deep the snow is, where your eye is, where you look, the globe in your hand.
World metres: the origin is the front lawn under your feet at ground level, you face +y (the street and the church across it);
Dad shovels the drive to your right. You always stand on top of the snow, so your eye is the snow depth plus EYE."""
import json,math,facts
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
lines=[l['start'] for l in LN];ends=[l['end'] for l in LN]
TOT=T['total'];T0=st['yard']-.12;REW=st['rew']-.1
EYE=facts.EYE;NT=3
FW=[[w['t'] for w in W if w['line']==i and w['w'].lower().startswith('flip')][0] for i in(6,8,10)]   # each "Flip."
KN=[[f] for f in FW];K=FW
G=[f+.28 for f in FW]                         # the whiteout: the snow piles up
C=G;END=st['end'];FALL=END
HOOK=G[-1]+.62
GLW=[w['t'] for w in W if w['line']==5 and w['w'].lower().startswith('globe')][0]
SHOV=[w['t'] for w in W if w['line']==13 and w['w'].lower().startswith('shovel')][0]
SUNEL=[17,17,15,4];SUNAZ=[200,200,205,235]
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def era(t):
    """0 is one inch, then one more flip each"""
    return sum(1 for c in G if t>=c)
def bite(t):
    """(flips so far, seconds since the last one)"""
    n=era(t);return n,(t-G[n-1]) if n else 0
def inches(n):return facts.INCH[n]
def h(t):return facts.DEPTH[era(t)]+EYE
def flash(t):
    """the white-out of blowing snow that hides the change, 0..1"""
    o=0
    for c in G:o=max(o,math.exp(-((t-c)/.10)**2))
    return o
def flip(t):
    """the globe: lift toward your face 0..1, angle turned over (radians), shake"""
    up=es((t-GLW+.35)/.4)*(1-es((t-FW[0]-.75)/.4))
    for f in FW[1:]:up=max(up,es((t-f+1.0)/.4)*(1-es((t-f-.75)/.4)))
    a=0;sh=0
    for f in FW:
        a+=math.pi*es((t-f+.42)/.36)*(1-es((t-f-.08)/.36))
        if f-.45<t<f+.5:sh=math.sin((t-f)*38)*math.sin(math.pi*(t-f+.45)/.95)
    return up,a,sh
def look_keys():
    L=lines;E=ends;f1,f2,f3=FW;g1,g2,g3=G;GL=(-17,-47)
    yk=[(T0,-38),(L[3]+.9,-40),(E[3],-36),(L[4]+.2,8),(E[4]+.1,12),(GLW-.35,0),(GLW+.15,GL[0]),
        (g1+.10,GL[0]),(g1+.70,-40),(E[7],-44),(E[7]+.5,-2),(f2-.75,-4),(f2-.4,GL[0]),
        (g2+.10,GL[0]),(g2+.80,20),(E[9]+.2,24),(E[9]+.8,4),(f3-.75,2),(f3-.4,GL[0]),
        (g3+.10,GL[0]),(g3+.75,-2),(L[11]-.1,16),(E[11]+.3,21),(L[12]-.1,6),(E[12],-12),(SHOV-.6,-42),(TOT,-46)]
    pk=[(T0,-8),(L[3]+.9,-10),(E[3],-6),(L[4]+.2,5),(E[4]+.1,6),(GLW-.35,-10),(GLW+.15,GL[1]),
        (g1+.10,GL[1]),(g1+.70,-16),(E[7],-17),(E[7]+.5,-10),(f2-.75,-10),(f2-.4,GL[1]),
        (g2+.10,GL[1]),(g2+.80,-24),(E[9]+.2,-22),(E[9]+.8,-6),(f3-.75,-8),(f3-.4,GL[1]),
        (g3+.10,GL[1]),(g3+.75,-3),(L[11]-.1,6),(E[11]+.3,8),(L[12]-.1,0),(E[12],-6),(SHOV-.6,-10),(TOT,-11)]
    return yk,pk
YK,PK=look_keys()
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks along +y), roll"""
    p=kf(t,PK);yw=kf(t,YK);up,a,sh=flip(t)
    return 0,0,h(t)+.004*math.sin(t*1.7),p+.6*math.sin(t*1.1)+.3*sh,yw+.4*math.sin(t*.7),.010*math.sin(t*1.3)+.008*math.sin(t*2.1)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def scene(t):return 'E%d'%era(t)
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    import os;os.makedirs('plan',exist_ok=True)
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,knocks=KN,fall=FALL,end=END),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('swaps',[round(c,2) for c in G],'hook',round(HOOK,2),'end',END,'globe',GLW,'flips',FW)
    for f in range(F0,N,15):t=f/30;print(f,round(t,2),'era',era(t),'p',round(pitch(t)),'yaw',round(yaw(t)),'flip',[round(q,2) for q in flip(t)])
