"""finishing: air, exact in-between frames, motion blur, film look, captions. usage: comp.py still F .. | comp.py final OUT.mp4 | comp.py test"""
import sys,os,json,subprocess,math,numpy as np,cv2,cairocffi as C,facts,plan,tone
W,H=1080,1920;M=json.load(open('plan/meta.json'));T_=json.load(open('ep/timing.json'));ACC='#ffd23f';ez=plan.es;SRC=os.environ.get('SRC','fr');FT=.3048
rgb=lambda h:tuple(int(h[i:i+2],16)/255 for i in(1,3,5))
def font(c,s,f='Lora',it=False):c.select_font_face(f,C.FONT_SLANT_ITALIC if it else C.FONT_SLANT_NORMAL,C.FONT_WEIGHT_BOLD);c.set_font_size(s)
def text(c,s,x,y,size,col='#ffffff',al='l',f='Lora',it=False,a=1,sh=1,track=0):
    font(c,size,f,it);w=c.text_extents(s)[4]+track*len(s);x-={'l':0,'c':w/2,'r':w}[al]
    for dx,dy,cc,aa,lw in((0,3,(0,0,0),.34*sh*a,size*.30),(0,2,(0,0,0),.88*sh*a,size*.13),(0,0,rgb(col),a,0)):
        q=x
        for ch in(s if track else [s]):c.move_to(q+dx,y+dy);c.text_path(ch);q+=c.text_extents(ch)[4]+track
        c.set_source_rgba(*cc,aa)
        if lw:c.set_line_width(lw);c.set_line_join(C.LINE_JOIN_ROUND);c.stroke()
        else:c.fill()
    return w
HI={'salt.','pollen.','achoo.','six','inches.','inch.','ten','times','smaller.','point','forest.','ant.','thousandths','sprinkler','drop','plenty.','sneeze.','you.'}
LN=[]
for i,l in enumerate(T_['lines']):
    cur=[]
    for w in [w for w in T_['words'] if w['line']==i]:
        cur.append(w)
        if w['w'][-1] in '.!?' or (w['w'][-1]==',' and len(cur)>2):LN.append((cur,l['end']));cur=[]
    if cur:LN.append((cur,l['end']))
FACT={3:'GARDEN ANTS ARE 0.12 TO 0.2 IN LONG',4:'A GRAIN OF SALT IS 0.008 TO 0.024 IN'}
def overlay(c,f):
    t=f/30;x=64
    if t<M['rew']:gn=4.;n=4
    elif t<M['t0']:q=ez((t-M['rew'])/(M['t0']-M['rew']-.1));gn=4*(1-q);n=round(4*(1-q))
    else:n=plan.bite(t)[0];gn=plan.g(t)
    land=abs(gn-round(gn))<.004;inch=60*10**-(round(gn) if land else gn)
    k=math.exp(-7*max(0,plan.bite(t)[1])) if t>=M['t0'] and n else 0
    text(c,'YOUR HEIGHT',x,236,28,f='Poppins',a=.92,track=5);text(c,facts.show(inch),x-3,318,86,ACC if land and n else '#ffffff');text(c,f'SNEEZE {n}' if n else 'NO SNEEZES YET',x,368,30*(1+.12*k),'#ffffff',f='Poppins',a=.92,track=4)
    if t>=M['t0'] and n in FACT and t<M['end']:
        q=t-(plan.G[n-1]+plan.DG[n-1]);e=(plan.K[n] if n<plan.NT else M['end'])-t;a=ez((q+.1)/.3)*ez((e-.4)/.3);text(c,FACT[n],x,412,25,f='Poppins',a=.9*a,track=1.5)
    for i,(p,end) in enumerate(LN):
        s0=p[0]['t'];nx=LN[i+1][0][0]['t'] if i+1<len(LN) else 99;e_=min(nx-.04,max(end if p[-1]['w'][-1] in '.!?' and (i+1==len(LN) or LN[i+1][0][0]['line']!=p[0]['line']) else 0,p[-1]['t']+.35)+.5)
        if s0-.04<=t<e_:
            a=ez((t-s0+.04)/.12)*(1-ez((t-e_+.12)/.12));sz=82;font(c,sz,it=True);sp=c.text_extents('a a')[4]-c.text_extents('aa')[4];wd=[c.text_extents(w['w'])[4] for w in p];full=sum(wd)+sp*(len(p)-1);rows=[list(range(len(p)))]
            if full>900:h_=min(range(1,len(p)),key=lambda j:abs(sum(wd[:j])-sum(wd[j:])));rows=[rows[0][:h_],rows[0][h_:]]
            for r_,row in enumerate(rows):
                q=W/2-(sum(wd[j] for j in row)+sp*(len(row)-1))/2;y=1500+(r_-(len(rows)-1))*98+10*(1-ez((t-s0+.04)/.15))
                for j in row:
                    d=t-p[j]['t']+.05
                    if d>0:text(c,p[j]['w'],q+wd[j]/2,y,sz*(1+.14*math.exp(-d*16)),ACC if p[j]['w'].lower() in HI else '#ffffff',al='c',it=True,a=a*ez(d/.07))
                    q+=wd[j]+sp
# ---------- air
def rays(t,w,h):
    _c=plan.cam(t);p,y=math.radians(_c[3]),math.radians(_c[4]);r=_c[5];f=.5*h/math.tan(math.radians(41));X,Y=np.meshgrid(np.arange(w)+.5-w/2,h/2-np.arange(h)-.5);v=np.stack([X/f,Y/f,-np.ones_like(X)],-1).astype(np.float32)
    cx,sx,cy,sy,cz,sz=math.cos(math.pi/2+p),math.sin(math.pi/2+p),math.cos(r),math.sin(r),math.cos(y),math.sin(y);R=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);v=v@R.T.astype(np.float32);return v/np.linalg.norm(v,axis=-1,keepdims=True)
def basis(t):
    r=rays(t,2,2);b=(r[0,1]+r[1,1])/2-(r[0,0]+r[1,0])/2;x=b/np.linalg.norm(b);z=-(r.sum((0,1)));z=z/np.linalg.norm(z);return x,np.cross(z,x),z
def skymove(V,Z,f):
    """the sky has no motion of its own: work it out from how the camera turns"""
    h,w=Z.shape;m=Z>1e6
    if not m.any():return V
    d=rays(f/30,w,h)[m];F=.5*h/math.tan(math.radians(41));ys,xs=np.nonzero(m);V=V.copy()
    for k,df in((0,-plan.STEP),(2,plan.STEP)):
        x,y,z=basis((f+df)/30);q=-(d@z);V[ys,xs,k]=(w/2+F*(d@x)/q-.5-xs)*SG[k];V[ys,xs,k+1]=(h/2-F*(d@y)/q-.5-ys)*SG[k+1]
    return V

BR=np.array([5.8,13.5,33.1],np.float32)*1e-3;SUNV=np.array([.68,-.68,.276])
def air_space(L,Z,t):
    """scattering through a round atmosphere, worked out along every line of sight"""
    h,w=Z.shape;d=rays(t,w//2,h//2);al=plan.h(t)/1000;RE=6371.;r0=RE+al;mu=d[...,2];b=r0*mu;disc=b*b-(r0*r0-RE*RE);hit=(disc>0)&(mu<0);far=np.where(hit,-b-np.sqrt(np.maximum(disc,0)),0);top=RE+90;dt=b*b-(r0*r0-top*top);s1=np.where(dt>0,-b+np.sqrt(np.maximum(dt,0)),0);s0=np.where((r0>top)&(dt>0),np.maximum(-b-np.sqrt(np.maximum(dt,0)),0),0);end=np.where(hit,far,s1);Zk=cv2.resize(Z,(w//2,h//2),interpolation=cv2.INTER_NEAREST);end=np.where(Zk<1e5,np.minimum(end,Zk),end);n=36;tau=np.zeros_like(b)
    for i in range(n):u=((i+.5)/n);s=s0+(end-s0)*u;a=np.sqrt(np.maximum(r0*r0+s*s+2*s*b,1))-RE;tau+=np.exp(-np.maximum(a,0)/8.)*(end-s0)/n
    tau=np.where(dt>0,np.maximum(tau,0),0);c=(d@SUNV.astype(np.float32));ph=.75*(1+c*c);tr=np.exp(-tau[...,None]*BR*.80);sc=(1-tr)*ph[...,None]*np.array([.62,.80,1.02],np.float32)*.52
    sc=cv2.resize(sc,(w,h),interpolation=cv2.INTER_LINEAR);tr=cv2.resize(tr.astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR);body=(Z<2.6)[...,None];L=np.where((Z>1e6)[...,None],0,L);o=L*tr+sc
    # sun glare just outside the frame edge lifts nothing here: space stays black
    return np.where(body,L,o)
def air_land(L,Z,t,dusk):
    d=np.minimum(Z,1.2e5)[...,None];sky=Z>1e6;al=plan.h(t);k=np.array([.55,.85,1.25],np.float32)*1.4e-3;tr=np.exp(-d*k);hz=np.array([.62,.36,.30] if dusk else [.86,.88,.90],np.float32)*(.55 if dusk else 1);o=L*tr+hz*(1-tr)
    s=L
    return np.where(sky[...,None],s,o)
def veil(t):
    return 0
def _veil(t):
    """the cloud you go through at 2,000 m, and a thin high layer where the two built worlds meet"""
    if t<plan.K[2]:return 0
    a=math.log(plan.h(t)+1);return max(.85*math.exp(-((a-math.log(2400))/.16)**2) if t<plan.G[4] else 0,.92*math.exp(-((a-math.log(45000))/.11)**2) if t>=plan.G[4] else 0)
SG=json.load(open('plan/sign.json')) if os.path.exists('plan/sign.json') else [1,-1,-1,1]   # turns the renderer's vectors into pixel steps x right, y down
CA={}
def real(f):
    """linear picture with air in it, plus motion to the last and next real frame"""
    if f not in CA:
        g=tone.load(f'{SRC}/{f:04d}.exr');k=lambda e:[v for q,v in g.items() if q.endswith(e)][0];L=np.asarray(g['Combined'],np.float32)[...,:3];Z=np.asarray(k('Depth.Z'),np.float32);V=np.stack([np.asarray(k('Vector.'+c),np.float32) for c in'XYZW'],-1);sc=plan.scene(f/30);L=np.nan_to_num(L);Z=Z/1000 if sc=='E' else Z
        if L.shape[1]!=864:
            q=864/L.shape[1];L=np.maximum(cv2.resize(L,(864,1536),interpolation=cv2.INTER_CUBIC),0);Z=cv2.resize(Z,(864,1536),interpolation=cv2.INTER_NEAREST);V=cv2.resize(V,(864,1536),interpolation=cv2.INTER_NEAREST)*q
        L=air_land(L,Z,f/30,False)
        for q in[q for q in CA if abs(q-f)>5]:del CA[q]
        CA[f]=(L,Z,skymove(V,Z,f))
    return CA[f]
def rn(a,mx,my):return cv2.remap(a,mx,my,cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)
def rm(a,mx,my):return cv2.remap(a,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def mid(A,B,s):
    """the picture a fraction s of the way from real frame A to real frame B"""
    La,Za,Va=A;h,w=Za.shape;gx,gy=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32));fa=np.stack([Va[...,2]*SG[2],Va[...,3]*SG[3]],-1);qa=[gx-s*fa[...,0],gy-s*fa[...,1]]
    for _ in range(3):m=rn(fa,*qa);qa=[gx-s*m[...,0],gy-s*m[...,1]]
    ia=rm(La,*qa)
    if B is None:return ia
    Lb,Zb,Vb=B;pb=np.stack([Vb[...,0]*SG[0],Vb[...,1]*SG[1]],-1);r=1-s;qb=[gx-r*pb[...,0],gy-r*pb[...,1]]
    for _ in range(3):m=rn(pb,*qb);qb=[gx-r*m[...,0],gy-r*m[...,1]]
    ib=rm(Lb,*qb);za=np.log(np.minimum(rn(Za,*qa),1e6)+.1);zb=np.log(np.minimum(rn(Zb,*qb),1e6)+.1)
    out=lambda q:((q[0]<-.5)|(q[0]>w-.5)|(q[1]<-.5)|(q[1]>h-.5)).astype(np.float32)
    # where they disagree, what is nearer to the camera wins; what one frame could not see comes from the other
    # a look-up only counts if the thing found there really moves to this pixel; otherwise it is a ghost
    ma=rn(fa,*qa);mb=rn(pb,*qb);ra=np.hypot(qa[0]+s*ma[...,0]-gx,qa[1]+s*ma[...,1]-gy);rb=np.hypot(qb[0]+r*mb[...,0]-gx,qb[1]+r*mb[...,1]-gy);ga=np.exp(-np.minimum(ra/1.2,6)**2)+2e-3;gb=np.exp(-np.minimum(rb/1.2,6)**2)+2e-3;dz=lambda k,o:np.where(o>.05,k,0)
    wa=ga*(1-s+1e-3)*np.exp(-2.5*dz(np.clip(za-zb,0,3),gb))*(1-.98*out(qa));wb=gb*(s+1e-3)*np.exp(-2.5*dz(np.clip(zb-za,0,3),ga))*(1-.98*out(qb));wa=cv2.GaussianBlur(wa.astype(np.float32),(0,0),.6)+1e-6;wb=cv2.GaussianBlur(wb.astype(np.float32),(0,0),.6)+1e-6
    return (ia*wa[...,None]+ib*wb[...,None])/(wa+wb)[...,None]
def SH(t):
    # the quick glances down at Dad and back up keep a shorter shutter, so the whip does not smear the picture
    # the snap of each sneeze keeps a shorter shutter, so the jerk does not smear the picture
    ant=plan.es((t-plan.AT0+.7)/.3)*(1-plan.es((t-plan.AT1-.3)/.3))
    return .42-max([.20*ant]+[.30*plan.es((t-k+.15)/.1)*(1-plan.es((t-k-.35)/.15)) for k in plan.K])
def linear(f,taps=21,sh=.42):
    F0,S=plan.F0-int(os.environ.get('OFF','0')),plan.STEP;a=F0+(f-F0)//S*S;last=F0+(plan.N-F0)//S*S;b=a+S;ok=lambda q:F0<=q<=last and os.path.exists(f'{SRC}/{q:04d}.exr');same=lambda p,q:plan.scene(p/30)==plan.scene(q/30);A=real(a);B=real(b) if ok(b) and same(a,b) else None;P=real(a-S) if ok(a-S) and same(a,a-S) else None;u=(f-a)/S;o=0;mo=float(np.percentile(np.abs(A[2][::8,::8]),92));taps=min(taps,3 if mo<5 else 5 if mo<12 else 9 if mo<24 else 21)
    for i in range(taps):
        s=u+((i+.5)/taps-.5)*sh/1.
        o=o+(mid(P,A,1+s) if s<0 and P else mid(A,B,max(0,s)))
    return o/taps
_r=np.random.default_rng(4);GR=[]
for _ in range(7):g_=cv2.GaussianBlur(_r.normal(0,1,(H//2+64,W//2+64)).astype(np.float32),(0,0),.7);GR.append(cv2.resize(g_/g_.std(),(W+128,H+128))[...,None])
yy,xx=np.mgrid[0:H,0:W];VG=(1-.17*np.clip(((xx/W-.5)**2*1.3+(yy/H-.5)**2*1.1)*2-.12,0,1))[...,None].astype(np.float32)
def EX(t):
    u=plan.es((t-plan.END+.1)/.9);return .33*(float(np.interp(plan.g(t),[0,1,2,2.6,4],[1.0,1.0,1.95,3.3,4.6]))*(1-u)+1.5*u)
def finish(o,f,src=None):
    t=(f if src is None else src)/30;o=o*EX(t);k=veil(t)
    # down in the soil the light is green from the grass overhead: warm the soil back to brown
    w_=min(1,max(0,(plan.g(t)-2.4)/1.0))*(1-plan.es((t-plan.END+.3)/.5));o=o*np.array([1+.26*w_,1-.04*w_,1-.30*w_],np.float32)
    if t>plan.DROP-.02 and f>=plan.F0:
        u=min(1,(t-plan.DROP+.02)/.08);h_,w_=o.shape[:2];gx,gy=np.meshgrid(np.arange(w_,dtype=np.float32),np.arange(h_,dtype=np.float32));a_=6*u*(1+2*math.exp(-(t-plan.DROP)*4))
        o=cv2.remap(o.astype(np.float32),gx+a_*np.sin(gy/57+t*5.1),gy+a_*np.sin(gx/49+t*4.3),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);o=o*(1-.35*u)+.35*u*o*np.array([.70,.95,1.12],np.float32)
    # the sun's glint on the vinyl: roll the brightest highlights off so they keep their shape
    o=np.where(o>1.8,1.8+(o-1.8)/(1+(o-1.8)*1.5),o)
    if k>.003:o=o*(1-k)+k*np.array([.99,1.0,1.03],np.float32)*1.9
    # light spilling round bright things, as in a real lens
    s=cv2.resize(np.maximum(o-1.6,0),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);s=cv2.resize(cv2.GaussianBlur(np.minimum(s,6),(0,0),9),(o.shape[1],o.shape[0]));a=tone.view(o.astype(np.float32)+s*.12);g_=a@np.array([.2126,.7152,.0722],np.float32);a=np.clip(g_[...,None]+(a-g_[...,None])*1.16,0,1).astype(np.float32);a=cv2.resize(a,(W,H),interpolation=cv2.INTER_LANCZOS4);a=np.clip(a+.55*(a-cv2.GaussianBlur(a,(0,0),1.5)),0,1)
    ox,oy=np.random.default_rng(f).integers(0,127,2);l=a.mean(2,keepdims=True);a=np.clip(a*VG*255+GR[f%7][oy:oy+H,ox:ox+W]*(1.2+4.5*l*(1-l)),0,255).astype(np.uint8)
    b=np.ascontiguousarray(cv2.cvtColor(a,cv2.COLOR_RGB2BGRA));sf=C.ImageSurface(C.FORMAT_RGB24,W,H,memoryview(b).cast('B'),W*4);overlay(C.Context(sf),f);sf.flush();return cv2.cvtColor(b,cv2.COLOR_BGRA2RGB)
F0=plan.F0;R0=round(M['rew']*30);HK=round(M['hook']*30);N=plan.N
def src(f):
    if f>=F0:return f
    if f<R0:return HK+f
    k=(f-R0)/(F0-R0);k=k*k*(3-2*k);return round(HK+R0-1+(F0-HK-R0+1)*k)
def picture(f):
    s=src(f)
    if f<R0 or f>=F0:return finish(linear(s,sh=SH(s/30)),f,s)
    o=0
    for j in(0,.33,.66):q=src(min(F0-1,f));p=round(s+(src(min(F0,f+1))-s)*j);o=o+finish_lin(p)
    return finish(o/3,f,s)
def finish_lin(p):
    v=veil(p/30);L=linear(p,1);return L*(1-v)+v*1.25
if __name__=='__main__':
    if sys.argv[1]=='test':
        a,b=[int(x) for x in sys.argv[2:4]];A,B=real(a),real(b);best=None
        for sx in(1,-1):
            for sy in(1,-1):
                SG[2:]=[sx,sy];e1=float(np.abs(mid(A,None,1.0)-B[0]).mean());best=min(best or(9,),(e1,sx,sy))
        b2=None
        for sx in(1,-1):
            for sy in(1,-1):
                h,w=B[1].shape;gx,gy=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32));pb=np.stack([B[2][...,0]*sx,B[2][...,1]*sy],-1);q=[gx-pb[...,0],gy-pb[...,1]]
                for _ in range(3):m=rn(pb,*q);q=[gx-m[...,0],gy-m[...,1]]
                b2=min(b2 or(9,),(float(np.abs(rm(B[0],*q)-A[0]).mean()),sx,sy))
        print('no motion',float(np.abs(A[0]-B[0]).mean()),'next',best,'prev',b2);json.dump([b2[1],b2[2],best[1],best[2]],open('plan/sign.json','w'))
    elif sys.argv[1]=='still':
        for f in map(int,sys.argv[2:]):cv2.imwrite(f'st/c_{f}.jpg',finish(linear(f,sh=SH(f/30)),f)[...,::-1],[1,94]);print(f,flush=True)
    elif sys.argv[1]=='part':
        cv2.setNumThreads(1);a,b=int(sys.argv[2]),int(sys.argv[3]);x=subprocess.Popen(['ffmpeg','-nostdin','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','pipe:0','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',sys.argv[4]],stdin=subprocess.PIPE);B={}
        for f in range(a,b):
            o=picture(f);x.stdin.write(o.tobytes());k='hook' if f<R0 else 'rew' if f<F0 else plan.scene(f/30)+str(plan.bite(f/30)[0]);B.setdefault(k,[]).append((o.mean(),(o.min(2)>250).mean()))
            if f%50==0:print('done',f,flush=True)
        x.stdin.close();assert x.wait()==0
        for k,v in B.items():print(k,'brightness',round(np.mean([a for a,_ in v])),'blown %',round(100*max(b for _,b in v),1),flush=True)
    else:
        # two halves at once, one per core, then joined with the sound
        m=int(N*.47);P=[subprocess.Popen([sys.executable,'comp.py','part',str(a),str(b),f'part{i}.mp4']) for i,(a,b) in enumerate(((0,m),(m,N)))];assert all([p.wait()==0 for p in P])
        open('parts.txt','w').write("file 'part0.mp4'\nfile 'part1.mp4'\n");subprocess.run(['ffmpeg','-nostdin','-y','-loglevel','error','-f','concat','-i','parts.txt','-i','mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',sys.argv[2]],check=True)
