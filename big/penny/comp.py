import sys,json,subprocess,numpy as np,cv2,cairocffi as C,os,math,facts
W,H=1080,1920;meta=json.load(open('plan/meta.json'));words=json.load(open('words.json'))
ORDER=list(meta);GOLD='#ffd23f'
rgb=lambda h:tuple(int(h[i:i+2],16)/255 for i in(1,3,5));ez=lambda t:(lambda u:u*u*(3-2*u))(min(1,max(0,t)))
def pop(t,d=.26):
    if t<=0:return 0
    u=min(1,t/d);return 1+2.4*(u-1)**3+1.4*(u-1)**2
def font(c,s):c.select_font_face('Poppins',C.FONT_SLANT_NORMAL,C.FONT_WEIGHT_BOLD);c.set_font_size(s)
def tw(c,s):return c.text_extents(s)[4]
def text(c,s,x,y,size,col='#ffffff',al='c',stroke=0,a=1):
    font(c,size);w=tw(c,s);x-={'c':w/2,'l':0,'r':w}[al];c.move_to(x,y);c.text_path(s)
    if stroke:c.set_source_rgba(.05,.04,.04,a);c.set_line_width(stroke);c.set_line_join(C.LINE_JOIN_ROUND);c.stroke_preserve()
    c.set_source_rgba(*rgb(col),a);c.fill();return w
def rr(c,x,y,w,h,r):
    c.new_sub_path();c.arc(x+w-r,y+r,r,-math.pi/2,0);c.arc(x+w-r,y+h-r,r,0,math.pi/2);c.arc(x+r,y+h-r,r,math.pi/2,math.pi);c.arc(x+r,y+r,r,math.pi,1.5*math.pi);c.close_path()
def pill(c,s,x,y,size=46,col='#141414',tc='#ffffff',a=.82,k=1):
    if k<=0:return
    font(c,size);w=tw(c,s);c.save();c.translate(x,y);c.scale(k,k);rr(c,-w/2-34,-size*.92,w+68,size*1.72,size*.8);c.set_source_rgba(*rgb(col),a);c.fill();text(c,s,0,size*.29,size,tc);c.restore()
NAMES=[(24,'septillion'),(21,'sextillion'),(18,'quintillion'),(15,'quadrillion'),(12,'trillion'),(9,'billion'),(6,'million')]
def money(d):
    c=2**(d-1)
    if c<10**8:return f'${c//100:,}.{c%100:02d}'
    v=c/100
    for e,n in NAMES:
        if v>=10**e:
            q=v/10**e;return f'${math.floor(q*10)/10:.1f} {n}'.replace('.0 ',' ') if q<100 else f'${math.floor(q):,} {n}'
def day(m,t):
    d,a=m['day0'],-9
    for x,y in m['ticks']:
        if t>=x-1e-4:d,a=y,x
    return d,t-a
SUB={'ten.':'10.','twenty.':'20.','twenty-eight.':'28.','thirty.':'30.','forty.':'40.','fifty.':'50.','sixty-two.':'62.','eighty-seven.':'87.','ninety-three.':'93.','twenty-story':'20-story','moon.':'Moon.'}
toks=[];i=0
while i<len(words):
    l,s,w,a,b=words[i]
    if w=='Five' and words[i+1][2]=='dollars.':toks.append([l,'$5.',a,words[i+1][4]]);i+=2;continue
    if w=='Five' and words[i+1][2]=='thousand':toks.append([l,'$5,000.',a,words[i+2][4]]);i+=3;continue
    toks.append([l,SUB.get(w,w),a,b]);i+=1
chunks=[];cur=[]
for k,t in enumerate(toks):
    cur.append(t);nx=toks[k+1] if k+1<len(toks) else None;left=sum(1 for z in toks[k+1:] if z[0]==t[0])
    if nx is None or nx[0]!=t[0] or t[1][-1] in ',:.?' or (len(' '.join(x[1] for x in cur))>=13 and left!=1) or (len(cur)>=4 and left!=1):chunks.append(cur);cur=[]
CY=1385
wt=lambda s,w,n=0:[x[3] for x in words if x[1]==s and x[2]==w][n]
def caption(c,T,st_,end_):
    for k,ch in enumerate(chunks):
        end=chunks[k+1][0][2] if k+1<len(chunks) else 99
        if ch[0][2]>=st_-.05 and ch[0][2]-.03<=T<min(end-.03,ch[-1][3]+.35,end_):
            size=92;font(c,size);full=' '.join(t[1] for t in ch);w=tw(c,full)
            if w>930:size*=930/w;font(c,size);w=tw(c,full)
            p=.84+.16*pop(T-ch[0][2]+.05,.16);c.save();c.translate(W/2,CY);c.scale(p,p);x=-w/2;font(c,size);sp=tw(c,'a a')-tw(c,'aa')
            for n,t in enumerate(ch):
                act=t[2]-.03<=T<(ch[n+1][2]-.03 if n+1<len(ch) else t[3]+.3);x+=text(c,t[1],x,0,size,GOLD if act else '#ffffff','l',stroke=18)+sp
            c.restore();return
def hud(c,d,u):
    k=1+.10*math.exp(-u*11)*(u<.6 and d>1);c.save();c.translate(W/2,300);c.scale(k,k)
    pill(c,f'DAY {d}',0,-66,54,'#ffffff','#141414',.96)
    s=money(d);size=124;font(c,size);w=tw(c,s)
    if w>900:size*=900/w
    text(c,s,0,78,size,GOLD,stroke=20);c.restore()
def tag(c,s,x,y,k,dy=-70):
    if k<=0:return
    c.set_source_rgba(1,1,1,.95*min(1,k));c.set_line_width(5);c.move_to(x,y);c.line_to(x,y+dy*k);c.stroke();c.arc(x,y,9,0,7);c.fill();font(c,44);hw=tw(c,s)/2+50;pill(c,s,min(W-hw,max(hw,x)),y+dy-28,44,k=k)
def overlay(c,name,f,A,G):
    T=G/30;t=f/30;m=meta[name];d,u=day(m,t);e=A[min(f,len(A)-1)] or {}
    if name!='end':hud(c,d,u if m['ticks'] and u<5 else 9)
    else:
        q=T-wt('end','What')+.05;hud(c,1,9) if q<0 else 0
        text(c,'WHAT SHOULD GET',W/2,300,88,stroke=20,a=ez(q/.2)*(1-ez((T-34.72)/.2)));text(c,'WAY TOO BIG?',W/2,412,120,GOLD,stroke=22,a=ez(q/.2)*(1-ez((T-34.72)/.2)))
        if T>34.72:c.push_group();hud(c,1,9);c.pop_group_to_source();c.paint_with_alpha(ez((T-34.72)/.2))
    if name=='room':pill(c,'Weight: 2,890 pounds',W/2,508,50,GOLD,'#1a1a1a',.97,pop(T-wt('room','weighs')+.05))
    if name=='city':pill(c,'220 feet tall',W/2,508,50,k=pop(T-wt('city','Taller')+.05))
    if name=='sky' and 'tag' in e:tag(c,"New York's tallest: 1,776 ft",*e['tag'],pop(T-wt('sky','Taller')+.05),-60)
    if name=='everest' and 'tag' in e:tag(c,'Everest: 29,032 ft',*e['tag'],pop(T-wt('everest','Taller')+.05),-60)
    caption(c,T,m['start']/30,min((m['start']+m['frames'])/30,34.74))
x=np.arange(256)/255.;y=np.clip(x*1.05,0,1)**.92;y=y*.80+(y*y*(3-2*y))*.20;LUT=(np.clip(y,0,1)*255).round().astype(np.uint8)
yy,xx=np.mgrid[0:H,0:W];vg=1-.16*np.clip(((xx/W-.5)**2*1.3+(yy/H-.5)**2*1.1)*2-.12,0,1);VG=(np.repeat(vg[...,None],4,2)*255).astype(np.uint8);VG[...,3]=255
GAIN={'everest':.87,'street':.93,'desk':.95,'end':.95};LUTS={k:np.clip(LUT*v,0,255).round().astype(np.uint8) for k,v in GAIN.items()}
def frame(rgbf,name,f,A,G):
    b=cv2.cvtColor(cv2.LUT(rgbf,LUTS.get(name,LUT)),cv2.COLOR_RGB2BGRA);b=np.ascontiguousarray(cv2.multiply(b,VG,scale=1/255));s=C.ImageSurface(C.FORMAT_RGB24,W,H,memoryview(b).cast('B'),W*4);overlay(C.Context(s),name,f,A,G);s.flush();return cv2.cvtColor(b,cv2.COLOR_BGRA2RGB)
if __name__=='__main__':
    if sys.argv[1]=='still':
        for a in sys.argv[2:]:
            n,f=a.split(':');f=int(f);im=cv2.imread(f'st/{n}_{f}.jpg')[...,::-1];A=json.load(open(f'st/{n}_{f}.json'));cv2.imwrite(f'st/c_{n}_{f}.jpg',frame(np.ascontiguousarray(im),n,f,[A]*(f+1),meta[n]['start']+f)[...,::-1])
    else:
        x=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i','mix.wav','-map','0:v','-map','1:a','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',sys.argv[2]],stdin=subprocess.PIPE);LU=[]
        for n in ORDER:
            A=json.load(open(f'sc/{n}.json'));F=meta[n]['frames'];d=subprocess.Popen(['ffmpeg','-loglevel','error','-i',f'sc/{n}.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,bufsize=W*H*3);L=[]
            for f in range(F):
                r=d.stdout.read(W*H*3);assert len(r)==W*H*3,(n,f);o=frame(np.frombuffer(r,np.uint8).reshape(H,W,3),n,f,A,meta[n]['start']+f);x.stdin.write(o.tobytes());L.append((o.mean(),(o.min(2)>250).mean()))
            print(n,'brightness',round(np.mean([l[0] for l in L])),'blown %',round(100*max(l[1] for l in L),1))
        x.stdin.close();assert x.wait()==0
