"""shots: for each line of the script, where the camera is, what it looks at, which sets are on, and what moves"""
import json,math
T=json.load(open('ep/timing.json'));LN=T['lines'];TOT=T['total'];FPS=30;STEP=2
st={l['scene']:l['start'] for l in LN};en={l['scene']:l['end'] for l in LN}
order=[l['scene'] for l in LN]
def t0(sn):i=order.index(sn);return 0 if i==0 else LN[i]['start']-.12
def t1(sn):i=order.index(sn);return TOT if i==len(order)-1 else LN[i+1]['start']-.12
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
X1,X2,X3,X0=2000,3000,4000,1000;KX,KY=10.6,90.5
DAY,DUSK,SUMMER=0,1,2
S_=dict(
 hook=((-1.2,-6,2.3),(1,25,3.2),(-1.2,-8.5,2.1),(1,25,3.6),['street','wave'],DAY,24),
 hook2=((-3.2,-3,1.0),(-1,10,2.2),(-3.0,-3.6,.95),(-1,10,2.5),['street','wave'],DAY,30),
 hook3=((0,-1,2.6),(0,2.5,0),(0,-.8,2.2),(0,2.2,0),['street','wave'],DAY,35),
 date=((-4,-30,9),(6,60,6),(-3.4,-25,8.2),(6,60,5.5),['street'],DAY,35),
 tank=((8.6,46,1.7),(19,96,8),(8.6,50,1.8),(19,96,9),['street'],DAY,24),
 tank2=((8,72,4),(22,96,8),(8.5,74,13),(22,96,8),['street'],DAY,24),
 use=((X0,-3.2,1.55),(X0,.1,1.2),(X0,-2.7,1.45),(X0,.1,1.2),['room','use'],DAY,35),
 leak=((8.4,87.3,1.1),(KX-.4,KY-.4,.85),(8.6,87.7,1.05),(KX-.4,KY-.4,.85),['street','kids'],DAY,30),
 paint=((8.6,101.4,3.9),(10.2,98.8,3.6),(8.8,101.0,3.9),(10.2,98.8,3.65),['street','painter'],DAY,30),
 test=((X0,-.55,2.7),(X0,.12,.9),(X0-.45,-.80,1.85),(X0-.50,-.30,.9),['room','bp'],DAY,35),
 boss=((X0,-2.5,1.5),(X0,1.2,1.45),(X0,-2.1,1.5),(X0,1.2,1.5),['room','boss','ledger','bp'],DAY,35),
 warm=((X1,-5.2,2.3),(X1,0,2.2),(X1,-4.6,2.35),(X1,0,2.3),['thermo'],DAY,35),
 burst=((8.6,62,2.2),(15,94,6),(8.6,58,2.2),(15,94,6.5),['street','wave'],DAY,26),
 wave=((-2,0,2.2),(2,40,3),(-2,-6,2.0),(2,40,3),['street','wave'],DAY,30),
 rail=((-4,13,3.6),(3.5,36,4.0),(-4.2,12,3.6),(3.5,36,4.0),['street','wave'],DAY,30),
 fire=((-4,42,3),(12,57,4.5),(-4.4,40,3.2),(12,57,4.5),['street','wave','fire'],DAY,30),
 stuck=((-1.0,8.3,.65),(-2,10,.45),(-1.1,8.1,.62),(-2,10,.42),['street','wave','stuck'],DAY,30),
 cold=((X1,-5.2,2.3),(X1,0,2.3),(X1,-4.6,2.3),(X1,0,2.15),['thermo'],DUSK,35),
 toll=((-3,-14,7),(3,40,1),(-2.8,-11,6.4),(3,40,1),['street','wave','fire'],DUSK,30),
 harbor=((10,112,4),(40,175,0),(14,114,3.6),(42,175,0),['street'],DUSK,30),
 blame=((X2,-.75,3.3),(X2,.05,.9),(X2,-.65,3.0),(X2,.05,.9),['news'],DAY,35),
 court=((X3,-2.2,2.0),(X3,1.6,2.0),(X3,-1.8,2.0),(X3,1.5,2.0),['court','judge','gavel'],DAY,35),
 law=((X0,-.55,2.7),(X0,.12,.9),(X0,-.40,2.4),(X0,.12,.9),['room','bp','bpl','stamp','hand'],DAY,35),
 smell=((-1.2,4.0,1.45),(-1,8.6,1.35),(-1.1,4.8,1.42),(-1,8.6,1.38),['street','modern'],SUMMER,35))
def shot(t):
    for sn in order:
        if t<t1(sn):return sn
    return order[-1]
def cam(t):
    sn=shot(t);p0,q0,p1,q1,*_=S_[sn];u=es((t-t0(sn))/(t1(sn)-t0(sn)))*.85+.15*((t-t0(sn))/(t1(sn)-t0(sn)))
    p=[mix(a,b,u) for a,b in zip(p0,p1)];q=[mix(a,b,u) for a,b in zip(q0,q1)];d=[q[i]-p[i] for i in range(3)]
    yaw=math.degrees(math.atan2(-d[0],d[1]));pitch=math.degrees(math.atan2(d[2],math.hypot(d[0],d[1])));return p[0],p[1],p[2],pitch,yaw,0
def frac(t,sn):return min(1,max(0,(t-t0(sn))/(t1(sn)-t0(sn))))
def wavestate(t):
    """(front y, height scale) or None"""
    sn=shot(t);u=frac(t,sn)
    if sn=='hook':return mix(36,0,u),4.6
    if sn=='hook2':return mix(9,3.5,u),4.6
    if sn=='hook3':return -60,1.6
    if sn=='burst':return 999,0
    if sn=='wave':return mix(82,22,u),4.6
    if sn=='rail':return mix(52,29,u),4.6
    if sn=='fire':return mix(66,48,u),4.6
    if sn in('stuck',):return -80,6
    if sn=='toll':return -90,5
    return None
def temp(t):
    sn=shot(t);u=es(frac(t,sn)*1.2)
    return mix(22,41,u) if sn=='warm' else mix(41,24,u) if sn=='cold' else 30
def burst(t):return es(frac(t,'burst')*1.3) if shot(t)=='burst' else (1 if t>t1('burst') else 0)
def light(t):return S_[shot(t)][5]
def lens(t):return S_[shot(t)][6]
def h(t):return 5
DOF={'leak':1,'paint':1,'boss':1,'use':1,'court':1,'stuck':1,'smell':1}
def dof(t):
    sn=shot(t)
    if sn not in DOF:return 0
    p0,q0,*_=S_[sn];return math.dist(p0,q0)
F0=0;N=round(TOT*FPS)
if __name__=='__main__':
    json.dump(dict(total=TOT,frames=N),open('plan/meta.json','w'));print('frames',N,'real',N//STEP+1)
    for sn in order:print(sn,round(t0(sn),2),round(t1(sn),2))
