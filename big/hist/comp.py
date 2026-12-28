"""finishing for the storybook look. comp.py look OUTDIR (graded frames, no text) | comp.py text IN.mp4 OUT.mp4 | comp.py still F"""
import sys,os,json,math,subprocess,numpy as np,cv2,cairocffi as C,tone,plan
W,H=1080,1920;T_=json.load(open('ep/timing.json'));ez=plan.es
RED,YEL='#ff4b3e','#ffc93c'
HOT={'wave':RED,'boston.':YEL,'molasses.':YEL,'north':YEL,'end.':YEL,'fifty':YEL,'tall.':YEL,'million':YEL,'gallons':YEL,'alcohol,':YEL,'explosives.':RED,'leaked':RED,'cups.':YEL,'brown,':YEL,'never':RED,'tested,':RED,'water.':RED,"wasn't":RED,'engineer.':RED,'warm.':YEL,'split':RED,'open.':RED,'fifteen':RED,'foot':RED,'thirty':RED,'five':RED,'miles':RED,'snapped':RED,'firehouse':RED,'stuck.':RED,'colder,':YEL,'thicker.':RED,'twenty':RED,'one':RED,'died.':RED,'hundred':RED,'hurt.':RED,'brown':YEL,'summer.':YEL,'anarchists':RED,'dynamite.':RED,'court':YEL,'company.':RED,'engineers':YEL,'sign':YEL,'smell':YEL,'it.':YEL}
rgb=lambda h:tuple(int(h[i:i+2],16)/255 for i in(1,3,5))
def txt(c,s,x,y,size,col='#ffffff',al='c',font='Fira Sans',a=1,wt=C.FONT_WEIGHT_BOLD,sh=1):
    c.select_font_face(font,C.FONT_SLANT_NORMAL,wt);c.set_font_size(size);w=c.text_extents(s)[4];x-={'l':0,'c':w/2,'r':w}[al]
    for dx,dy,cc,aa,lw in((0,4,(0,0,0),.45*a*sh,size*.22),(0,0,(0,0,0),.9*a*sh,size*.10),(0,0,rgb(col),a,0)):
        c.move_to(x+dx,y+dy);c.text_path(s);c.set_source_rgba(*cc,aa)
        if lw:c.set_line_width(lw);c.set_line_join(C.LINE_JOIN_ROUND);c.stroke()
        else:c.fill()
    return w
# caption chunks: up to about 26 letters a line, two lines
CH=[]
for i,l in enumerate(T_['lines']):
    ws=[w for w in T_['words'] if w['line']==i];cur=[]
    for w in ws:
        cur.append(w)
        if w['w'][-1] in '.?' and len(' '.join(x['w'] for x in cur))>4 and w is not ws[-1] and len(' '.join(x['w'] for x in cur))>14:CH.append((cur,l['end']));cur=[]
    if cur:CH.append((cur,l['end']))
def captions(c,t):
    for i,(p,end) in enumerate(CH):
        s0=p[0]['t'];nx=CH[i+1][0][0]['t'] if i+1<len(CH) else 99;e_=min(nx-.03,max(end,p[-1]['t']+.4)+.35)
        if not(s0-.05<=t<e_):continue
        a=ez((t-s0+.05)/.12)*(1-ez((t-e_+.10)/.10));sz=74;c.select_font_face('Fira Sans',0,C.FONT_WEIGHT_BOLD);c.set_font_size(sz);sp=c.text_extents('a a')[4]-c.text_extents('aa')[4];wd=[c.text_extents(w['w'])[4] for w in p]
        rows=[list(range(len(p)))]
        tot=sum(wd)+sp*(len(p)-1);nr=1 if tot<=880 else 2 if tot<=1700 else 3
        if nr>1:
            rows=[];cur=[];acc=0;tgt=tot/nr
            for j in range(len(p)):
                if cur and acc+wd[j]/2>tgt*(len(rows)+1) and len(rows)<nr-1:rows.append(cur);cur=[]
                cur.append(j);acc+=wd[j]+sp
            rows.append(cur)
        for r_,row in enumerate(rows):
            q=W/2-(sum(wd[j] for j in row)+sp*(len(row)-1))/2;y=1240+(r_-(len(rows)-1)*.5)*88+8*(1-ez((t-s0)/.15))
            for j in row:
                d=t-p[j]['t']+.06;ww=p[j]['w'];col=HOT.get(ww.lower(),'#ffffff')
                (txt(c,ww,q+wd[j]/2,y,sz*(1+.10*math.exp(-d*14)),col,a=a*ez(d/.08)) if d>0 else None)
                q+=wd[j]+sp
def card(c,t):
    sn=plan.shot(t);u=plan.frac(t,sn);t0=plan.t0(sn);a=ez((t-t0)/.25)*(1-ez((t-plan.t1(sn)+.2)/.2))
    if sn=='hook3':k=ez((t-t0-.15)/.3);txt(c,'MOLASSES',W/2,760,170*(.9+.1*k),YEL,font='Anton',a=a*k,wt=0)
    if sn=='date':
        k=ez(u*1.6);y=int(round(1900+19*k));txt(c,str(y),W/2,700,230,'#ffffff',font='Anton',a=a,wt=0);txt(c,'BOSTON, NORTH END',W/2,800,62,YEL,a=a*ez((u-.45)/.15))
    if sn=='tank':k=ez((u-.15)/.3);txt(c,'50 FEET TALL',W/2,640,96,'#ffffff',font='Anton',a=a*k,wt=0)
    if sn=='tank2':g=int(round(2300000*ez(u*1.4),-3));txt(c,f'{g:,}',W/2,620,150,YEL,font='Anton',a=a,wt=0);txt(c,'GALLONS',W/2,700,64,'#ffffff',a=a)
    if sn=='wave':txt(c,'15 FT',W*.28,520,120,RED,font='Anton',a=a*ez((u-.3)/.15),wt=0);txt(c,'35 MPH',W*.72,520,120,RED,font='Anton',a=a*ez((u-.55)/.15),wt=0)
    if sn=='toll':txt(c,'21',W*.3,600,210,RED,font='Anton',a=a*ez((u-.1)/.15),wt=0);txt(c,'DEAD',W*.3,680,60,'#ffffff',a=a*ez((u-.1)/.15));txt(c,'150',W*.7,600,210,YEL,font='Anton',a=a*ez((u-.45)/.15),wt=0);txt(c,'HURT',W*.7,680,60,'#ffffff',a=a*ez((u-.45)/.15))
    if sn=='court':txt(c,'1925',W/2,560,190,'#ffffff',font='Anton',a=a*ez(u/.2),wt=0)
yy,xx=np.mgrid[0:H,0:W];VG=(1-.30*np.clip(((xx/W-.5)**2*1.2+(yy/H-.52)**2*1.0)*2.3-.10,0,1))[...,None].astype(np.float32)
_r=np.random.default_rng(3);GR=[cv2.resize(cv2.GaussianBlur(_r.normal(0,1,(H//2,W//2)).astype(np.float32),(0,0),.6),(W,H))[...,None] for _ in range(6)]
EXP={0:.80,1:.85,2:.58}
def look(f,src='fr'):
    g=tone.load(f'{src}/{f:04d}.exr');L=np.nan_to_num(np.asarray(g['Combined'],np.float32)[...,:3]);L=np.maximum(cv2.resize(L,(W,H),interpolation=cv2.INTER_CUBIC),0)*EXP[plan.light(f/30)]
    s=cv2.resize(np.maximum(L-1.0,0),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);s=cv2.resize(cv2.GaussianBlur(np.minimum(s,4),(0,0),10),(W,H));a=tone.view((L+s*.25).astype(np.float32))
    lum=a@np.array([.2126,.7152,.0722],np.float32);a=np.clip(lum[...,None]+(a-lum[...,None])*1.38,0,1)
    a=np.clip((a-.5)*1.14+.5,0,1);warm=np.array([1.03,1.0,.94],np.float32) if plan.light(f/30)!=1 else np.array([1.06,.96,.9],np.float32);a=np.clip(a*warm,0,1)
    a=np.clip(a+.35*(a-cv2.GaussianBlur(a,(0,0),1.4)),0,1);a=np.clip(a*VG*255+GR[f%6]*3.0,0,255).astype(np.uint8);return a
if __name__=='__main__':
    m=sys.argv[1]
    if m=='look':
        o=sys.argv[2];os.makedirs(o,exist_ok=True)
        fs=list(range(int(sys.argv[3]),int(sys.argv[4]),2))
        for f in fs:
            if not os.path.exists(f'{o}/{f//2:05d}.png'):cv2.imwrite(f'{o}/{f//2:05d}.png',look(f)[...,::-1])
    elif m=='text':
        cap=cv2.VideoCapture(sys.argv[2]);x=subprocess.Popen(['ffmpeg','-nostdin','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','pipe:0','-i','mix.wav','-map','0:v','-map','1:a','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',sys.argv[3]],stdin=subprocess.PIPE);f=0
        while True:
            ok,fr=cap.read()
            if not ok:break
            b=np.ascontiguousarray(cv2.cvtColor(fr,cv2.COLOR_BGR2BGRA));sf=C.ImageSurface(C.FORMAT_RGB24,W,H,memoryview(b).cast('B'),W*4);c=C.Context(sf);card(c,f/30);captions(c,f/30);sf.flush();x.stdin.write(cv2.cvtColor(b,cv2.COLOR_BGRA2BGR).tobytes());f+=1
        x.stdin.close();x.wait();print('frames',f)
    else:
        for f in map(int,sys.argv[2:]):
            a=look(f,os.environ.get('SRC','fr'))[...,::-1].copy();b=np.ascontiguousarray(cv2.cvtColor(a,cv2.COLOR_BGR2BGRA));sf=C.ImageSurface(C.FORMAT_RGB24,W,H,memoryview(b).cast('B'),W*4);c=C.Context(sf);card(c,f/30);captions(c,f/30);sf.flush();cv2.imwrite(f'st/c_{f}.jpg',cv2.cvtColor(b,cv2.COLOR_BGRA2BGR),[1,92])
