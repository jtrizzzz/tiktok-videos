import sys,os,json,subprocess,numpy as np,cv2,cairocffi as C,math,facts
W,H=1080,1920;M=json.load(open('plan/meta.json'));T_=json.load(open('ep/timing.json'));ZS=M['zones'];N=M['frames'];ACC='#ffd23f'
rgb=lambda h:tuple(int(h[i:i+2],16)/255 for i in(1,3,5));ez=lambda t:(lambda u:u*u*(3-2*u))(min(1,max(0,t)))
def font(c,s,f='Lora',it=False):c.select_font_face(f,C.FONT_SLANT_ITALIC if it else C.FONT_SLANT_NORMAL,C.FONT_WEIGHT_BOLD);c.set_font_size(s)
def text(c,s,x,y,size,col='#ffffff',al='l',f='Lora',it=False,a=1,sh=1,track=0):
    font(c,size,f,it);w=c.text_extents(s)[4]+track*len(s);x-={'l':0,'c':w/2,'r':w}[al]
    for dx,dy,cc,aa,lw in((0,3,(0,0,0),.34*sh*a,size*.30),(0,2,(0,0,0),.88*sh*a,size*.13),(0,0,rgb(col),a,0)):
        q=x
        for ch in(s if track else [s]):
            c.move_to(q+dx,y+dy);c.text_path(ch);q+=c.text_extents(ch)[4]+track
        c.set_source_rgba(*cc,aa)
        if lw:c.set_line_width(lw);c.set_line_join(C.LINE_JOIN_ROUND);c.stroke()
        else:c.fill()
    return w
PD=M['pedals']
def ped(t):
    n=0
    for a,b in PD:
        if t>=a-1e-4:n=b
    return n
def kick(t):
    q=[t-a for a,_ in PD if t>=a];return q[-1] if q else 9
HI={'million','twice','fast?','brakes.','five','eighty.','every','police','jet.','barrier.','ocean.','sink.','earth.','moon.','saturn.','half','light','snaps.','nothing'}
SUB={'eighteen.':'18.','twenty-seven.':'27.','twenty-three.':'23.','fourteen.':'14.','eleven.':'11.','nine.':'9.','seven.':'7.','six.':'6.','five.':'5.','one.':'1.','Eighty.':'80.','Five':'5'}
LN=[]
for i,l in enumerate(T_['lines']):
    ws=[w for w in T_['words'] if w['line']==i]
    # split a line at sentence ends so each caption is one short thought
    cur=[];parts=[]
    for w in ws:
        cur.append(w)
        if w['w'][-1] in '.!?' and w is not ws[-1]:parts.append(cur);cur=[]
    parts.append(cur)
    if len(parts)>1 and parts[0][0]['w']=='Pedal':parts=[parts[0]]+parts[1:]
    for p in parts:LN.append((p,l['end']))
TAG={'subway':None}
FACT={'highway':None,'runway':'JET TAKEOFF: ABOUT 180 MPH','desert':'SPEED OF SOUND: 767 MPH','leave':'NEEDED TO ESCAPE EARTH: 25,020 MPH','light':'SPEED OF LIGHT: 670,616,629 MPH'}
def overlay(c,f):
    t=f/30;n=ped(t);z=next((q for q in ZS if q['arrive']<=t<q['end']),ZS[-1]);nm=z['name'];x=64
    if t<M['rew']:n=M['hookn'];nm='hook';k=0
    elif t<M['t0']:
        # the counter runs backwards with the picture
        q=ez((t-M['rew'])/(M['t0']-M['rew']-.12));n=round(M['hookn']*(1-q));nm='rew'
    else:k=math.exp(-kick(t)*7)
    if nm in('hook','rew'):k=0
    v=facts.V(n) if n else 0;out=t>=M['snap']
    text(c,'SPEED',x,236,28,f='Poppins',a=.92,track=5);text(c,f'{v:,} mph',x-3,318,86*(1+.10*k),'#ffffff' if k<.25 or not n else ACC)
    text(c,'NO CHAIN' if out else f'PEDAL {n}' if n else 'READY',x,366,28,ACC if out else '#ffffff',f='Poppins',a=.92,track=4)
    s=FACT.get(nm)
    if s and not out:text(c,s,x,410,25,f='Poppins',a=.88*ez((t-z['arrive']-.45)/.3)*ez((z['end']-t)/.2),track=2)
    for i,(p,end) in enumerate(LN):
        s0=p[0]['t'];nx=LN[i+1][0][0]['t'] if i+1<len(LN) else 99
        if s0-.04<=t<min(nx-.04,max(end,p[-1]['t']+.3)+.55):
            a=ez((t-s0+.04)/.12)*(1-ez((t-min(nx-.04,max(end,p[-1]['t']+.3)+.55)+.12)/.12));tk=[SUB.get(w['w'],w['w']) for w in p];sz=78;font(c,sz,it=True);full=' '.join(tk);w=c.text_extents(full)[4]
            if w>900:sz*=900/w;font(c,sz,it=True);w=c.text_extents(full)[4]
            sp=c.text_extents('a a')[4]-c.text_extents('aa')[4];q=W/2-w/2;y=1490+10*(1-ez((t-s0+.04)/.15))
            for ww,s in zip(p,tk):
                # each word lands as it is spoken
                d=t-ww['t']+.05;font(c,sz,it=True);wd=c.text_extents(s)[4]
                if d>0:pp=1+.16*math.exp(-d*16);text(c,s,q+wd/2,y,sz*pp,ACC if ww['w'].lower() in HI else '#ffffff',al='c',it=True,a=a*ez(d/.07))
                q+=wd+sp
xx_=np.arange(256)/255.;yv=np.clip(xx_*1.04,0,1)**.95;yv=yv*.80+(yv*yv*(3-2*yv))*.20;LUT=(np.clip(yv,0,1)*255).round().astype(np.uint8)
yy,xx=np.mgrid[0:H,0:W];vg=1-.20*np.clip(((xx/W-.5)**2*1.3+(yy/H-.5)**2*1.1)*2-.12,0,1);VG=(np.repeat(vg[...,None],4,2)*255).astype(np.uint8);VG[...,3]=255
GA={'hook':1.0,'rew':1.0,'street':1.2,'town':1.1,'highway':1.24,'runway':1.5,'desert':1.42,'ocean':1.75,'leave':1.0,'moon':.86,'saturn':1.0,'light':1.5,'end':.92}
def gain(f):
    t=f/30
    for i,z in enumerate(ZS):
        if t<z['end'] or i==len(ZS)-1:
            g=GA[z['name']]
            if i+1<len(ZS) and t>z['end']-.4:g+=(GA[ZS[i+1]['name']]-g)*ez((t-z['end']+.4)/.4)
            return g
# ---- finishing: fringe, flare, grain
_r=np.random.default_rng(4);GR=[]
for _ in range(9):
    g_=cv2.GaussianBlur(_r.normal(0,1,(H//2+64,W//2+64)).astype(np.float32),(0,0),.7);g_=cv2.resize(g_/g_.std(),(W+128,H+128),interpolation=cv2.INTER_LINEAR);GR.append(np.repeat(g_[...,None],3,2))
def glow(im,x,y,r,col,a,ring=0):
    """soft disc or thin ring, added into a small float image"""
    h,w=im.shape[:2];x0,x1,y0,y1=[int(v) for v in(max(0,x-r*1.3),min(w,x+r*1.3),max(0,y-r*1.3),min(h,y+r*1.3))]
    if x1<=x0 or y1<=y0:return
    gy,gx=np.mgrid[y0:y1,x0:x1];d=np.hypot(gx-x,gy-y)/r;v=np.exp(-((d-.82)/.10)**2) if ring else np.clip(1-d,0,1)**1.6
    im[y0:y1,x0:x1]+=(v*a)[...,None]*np.array(rgb(col),np.float32)
FL_=[0.]
def flare(a,an):
    """a: float32 rgb 0..255. Strength follows how much of the light is really visible, so things passing in front cut it"""
    v=0
    if an.get('q',0)>0 and 'x' in an:
        px,py=int(an['x']*W),int(an['y']*H);q=a[max(0,py-26):max(0,py+26),max(0,px-26):max(0,px+26)]
        if q.size:v=an['q']*float((q.min(2)>205).mean())
    FL_[0]+=(v-FL_[0])*.45;s=FL_[0]
    if s<.02 or 'x' not in an:return a
    w,h=W//6,H//6;im=np.zeros((h,w,3),np.float32);x,y=an['x']*w,an['y']*h;cx,cy=w/2,h/2;co=an['c']
    glow(im,x,y,95,co,.42*s);glow(im,x,y,40,'#ffffff',.30*s);yy_=np.abs(np.arange(h)-y)[:,None];xx_=np.abs(np.arange(w)-x)[None];im+=(np.exp(-yy_/1.3)*np.exp(-xx_/62.)*.50*s)[...,None]*np.array(rgb(co),np.float32)
    for k,r,al,cc,rg in((.45,9,.16,co,0),(.75,5,.20,'#9fd8ff',0),(1.25,15,.11,'#8fb4ff',0),(1.55,30,.10,'#ffb890',1),(1.9,20,.09,co,0)):glow(im,x+(cx-x)*k,y+(cy-y)*k,r,cc,al*s,rg)
    im=cv2.resize(im,(W,H),interpolation=cv2.INTER_LINEAR);return 255-(255-a)*(1-np.clip(im,0,1))
def fringe(a,b):
    if b<.05:return a
    k=.0042*min(1,b/.4);o=a.copy()
    for ch,s in((0,1+k),(2,1-k)):o[...,ch]=cv2.warpAffine(a[...,ch],np.float32([[s,0,W/2*(1-s)],[0,s,H*.52*(1-s)]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
    return o
def frame(a,f,an={},fs=None):
    # fs is the frame of the ride this picture came from, which differs in the cold open and the rewind
    g=gain(f if fs is None else fs);a=cv2.LUT(a,(np.clip(yv**g,0,1)*255).round().astype(np.uint8))
    if g>1.02:
        gr=cv2.cvtColor(cv2.cvtColor(a,cv2.COLOR_RGB2GRAY),cv2.COLOR_GRAY2RGB);k=min(.22,(g-1)*.32);a=cv2.addWeighted(a,1+k,gr,-k,0)
    a=flare(fringe(a,an.get('b',0)).astype(np.float32),an)
    ox,oy=np.random.default_rng(f).integers(0,127,2);l=cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY).astype(np.float32)/255;amp=(1.7+6*l*(1-l))[...,None]
    a=np.clip(a+GR[f%9][oy:oy+H,ox:ox+W]*amp,0,255).astype(np.uint8)
    b=cv2.cvtColor(a,cv2.COLOR_RGB2BGRA);b=np.ascontiguousarray(cv2.multiply(b,VG,scale=1/255));s=C.ImageSurface(C.FORMAT_RGB24,W,H,memoryview(b).cast('B'),W*4);overlay(C.Context(s),f);s.flush();return cv2.cvtColor(b,cv2.COLOR_BGRA2RGB)
# ---- cold open and rewind, cut from the ride's own frames. Only frames from F0 on are filmed
F0=round(M['t0']*30);R0=round(M['rew']*30);HK=round(M['hook']*30)
def src(f):
    """frames (weights) of the ride shown at output frame f"""
    if f>=F0:return [(f,1.)]
    if f<R0:return [(HK+f,1.)]
    g=lambda k:HK+R0-1+(F0-HK-R0+1)*(.12*k+.88*k*k*(3-2*k));u=(f-R0)/(F0-R0);v=(f+.7-R0)/(F0-R0)
    return [(int(round(g(u+(v-u)*j/3))),1/4) for j in range(4)] if u<.93 else [(int(round(g(min(1,u)))),1.)]
if __name__=='__main__':
    if sys.argv[1]=='still':
        for f in map(int,sys.argv[2:]):
            q=src(f)[0][0]
            if not os.path.exists(f'st/a_{q}.jpg'):print('needs still',q);continue
            FL_[0]=0;an=json.load(open(f'st/a_{q}.json'))
            for _ in range(6):o=frame(np.ascontiguousarray(cv2.imread(f'st/a_{q}.jpg')[...,::-1]),f,an,q)
            cv2.imwrite(f'st/c_{f}.jpg',o[...,::-1])
    else:
        import glob
        P=sorted(glob.glob('sc/*-*.mp4'),key=lambda s:int(s.split('/')[1].split('-')[0]));AN={};at={}
        for p in P:
            a0=int(p.split('/')[1].split('-')[0]);J=json.load(open(p[:-3]+'json'));at[p]=(a0,len(J))
            for i,j in enumerate(J):AN[a0+i]=j
        assert sorted(AN)==list(range(F0,N)),('filmed frames do not join up from',F0,'to',N)
        def read(p):
            d=subprocess.Popen(['ffmpeg','-nostdin','-loglevel','error','-i',p,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,bufsize=W*H*3);i=at[p][0]
            while True:
                r=d.stdout.read(W*H*3)
                if len(r)<W*H*3:break
                yield i,np.frombuffer(r,np.uint8).reshape(H,W,3);i+=1
        need={q for f in range(F0) for q,_ in src(f)};KP={}
        for p in P:
            if any(at[p][0]<=q<sum(at[p]) for q in need):
                for i,im in read(p):
                    if i in need:KP[i]=cv2.imencode('.jpg',im,[1,97])[1]
        x=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i','mix.wav','-map','0:v','-map','1:a','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',sys.argv[2]],stdin=subprocess.PIPE);B={};cnt=0
        def put(o,f):
            global cnt
            x.stdin.write(o.tobytes());z=next((q['name'] for q in ZS if q['arrive']<=f/30<q['end']),'fall');B.setdefault(z,[]).append((o.mean(),(o.min(2)>250).mean()));cnt+=1
        for f in range(F0):
            L=src(f);im=sum(cv2.imdecode(KP[q],1).astype(np.float32)*w for q,w in L).astype(np.uint8);an=dict(AN[L[0][0]])
            if len(L)>1:an={'b':.4}
            put(frame(np.ascontiguousarray(im),f,an,L[0][0]),f)
        for p in P:
            for f,im in read(p):put(frame(im,f,AN[f]),f)
        x.stdin.close();assert x.wait()==0 and cnt==N,(cnt,N)
        for k,v in B.items():print(k,'brightness',round(np.mean([a for a,_ in v])),'blown %',round(100*max(b for _,b in v),1))
