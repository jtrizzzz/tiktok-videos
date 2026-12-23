import sys,json,subprocess,numpy as np,cv2,cairocffi as C,os,math
import sim
W,H=1080,1920;meta=json.load(open('plan/meta.json'));words=json.load(open('words.json'))
o=sim.go(1,R=8,margin=1.5,keep=.95,lr=.006)
ORDER=['hook','goods','needs','coins','ban','why','leave','salt','spoil','spread','again','runs','next']
NM=['Bread','Fish','Wood','Pots','Wool','Salt'];COL=['#e0a04a','#5aa9d6','#86b35a','#d9714d','#a86fd0','#ffffff']
rgb=lambda h:tuple(int(h[i:i+2],16)/255 for i in(1,3,5))
IC=[C.ImageSurface.create_from_png(f'st/icon{i}.png') for i in range(7)]
ez=lambda t:(lambda u:u*u*(3-2*u))(min(1,max(0,t)))
def pop(t,d=.28):
    if t<=0:return 0
    u=min(1,t/d);return 1+2.4*(u-1)**3+1.4*(u-1)**2
def font(c,s,w=C.FONT_WEIGHT_BOLD):c.select_font_face('Poppins',C.FONT_SLANT_NORMAL,w);c.set_font_size(s)
def tw(c,s):return c.text_extents(s)[4]
def text(c,s,x,y,size,col='#ffffff',al='c',stroke=0,a=1):
    font(c,size);w=tw(c,s);x-= {'c':w/2,'l':0,'r':w}[al];c.move_to(x,y);c.text_path(s)
    if stroke:c.set_source_rgba(.05,.04,.03,a);c.set_line_width(stroke);c.set_line_join(C.LINE_JOIN_ROUND);c.stroke_preserve()
    c.set_source_rgba(*rgb(col),a);c.fill();return w
def rr(c,x,y,w,h,r):
    c.new_sub_path();c.arc(x+w-r,y+r,r,-math.pi/2,0);c.arc(x+w-r,y+h-r,r,0,math.pi/2);c.arc(x+r,y+h-r,r,math.pi/2,math.pi);c.arc(x+r,y+r,r,math.pi,1.5*math.pi);c.close_path()
def panel(c,x,y,w,h,r=34,a=.74,col='#17120e'):rr(c,x,y,w,h,r);c.set_source_rgba(*rgb(col),a);c.fill()
def icon(c,i,x,y,s,a=1):c.save();c.translate(x-s/2,y-s/2);c.scale(s/400,s/400);c.set_source_surface(IC[i],0,0);c.paint_with_alpha(a);c.restore()
def bubble(c,i,x,y,s,k=1,cross=0):
    if k<=0:return
    c.save();c.translate(x,y);c.scale(k,k)
    for dx,al in((5,.22),(0,1)):
        c.set_source_rgba(*( (0,0,0,al) if dx else (1,1,1,al)));c.arc(0,-s*.75+dx,s*.55,0,7);c.fill();c.move_to(-s*.17,-s*.27+dx);c.line_to(s*.17,-s*.27+dx);c.line_to(0,dx);c.close_path();c.fill()
    icon(c,i,0,-s*.75,s*.92)
    if cross:c.set_source_rgba(.88,.16,.13,1);c.set_line_width(s*.09);c.set_line_cap(C.LINE_CAP_ROUND);q=s*.36*cross;c.move_to(-q,-s*.75-q);c.line_to(q,-s*.75+q);c.stroke()
    c.restore()
def mark(c,ok,x,y,s,k,a=1):
    if k<=0:return
    c.save();c.translate(x,y);c.scale(k,k);c.set_source_rgba(0,0,0,.25*a);c.arc(0,4,s,0,7);c.fill();c.set_source_rgba(*rgb('#2fae58' if ok else '#d8382f'),a);c.arc(0,0,s,0,7);c.fill();c.set_source_rgba(1,1,1,a);c.set_line_width(s*.26);c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_join(C.LINE_JOIN_ROUND)
    if ok:c.move_to(-s*.42,.02*s);c.line_to(-s*.1,s*.36);c.line_to(s*.45,-s*.34)
    else:
        q=s*.36;c.move_to(-q,-q);c.line_to(q,q);c.move_to(q,-q);c.line_to(-q,q)
    c.stroke();c.restore()
# ---- captions
SUB={'one hundred':'100','twenty,':'20,','sixty-eight':'68','twenty-one?':'21?','Eight.':'8.','forty,':'40,','twenty-two':'22','sixty,':'60,'}
toks=[]
i=0
while i<len(words):
    l,s,w,a,b=words[i]
    if w=='one' and words[i+1][2]=='hundred':toks.append([l,'100',a,words[i+1][4]]);i+=2;continue
    if w=='a' and words[i+1][2]=='thousand':toks.append([l,'1,000',a,words[i+1][4]]);i+=2;continue
    toks.append([l,SUB.get(w,w),a,b]);i+=1
chunks=[];cur=[]
for k,t in enumerate(toks):
    cur.append(t);nx=toks[k+1] if k+1<len(toks) else None
    left=sum(1 for z in toks[k+1:] if z[0]==t[0])
    if nx is None or nx[0]!=t[0] or t[1][-1] in ',:' or (len(' '.join(x[1] for x in cur))>=14 and left!=1) or (len(cur)>=4 and left!=1):chunks.append(cur);cur=[]
CY=1372
def caption(c,T):
    for k,ch in enumerate(chunks):
        end=chunks[k+1][0][2] if k+1<len(chunks) else 99
        if ch[0][2]-.03<=T<min(end-.03,ch[-1][3]+.45):
            size=86;font(c,size);tx=[t[1] for t in ch];full=' '.join(tx);w=tw(c,full)
            if w>930:size*=930/w;font(c,size);w=tw(c,full)
            p=.86+.14*pop(T-ch[0][2]+.05,.16);c.save();c.translate(W/2,CY);c.scale(p,p);x=-w/2;font(c,size);sp=tw(c,'a a')-tw(c,'aa')
            for n,t in enumerate(ch):
                on=t[2]-.03<=T;act=on and T<(ch[n+1][2]-.03 if n+1<len(ch) else t[3]+.3)
                q=text(c,t[1],x,0,size,'#ffd84a' if act else '#ffffff','l',stroke=17);x+=q+sp
            c.restore();return
def stat(c,day,n,tot,label,k=1,bar=True,col='#ffd84a',punch=1):
    x,y,w,h=90,196,900,250;panel(c,x,y,w,h)
    panel(c,x+28,y+34,206,182,28,1,'#f3e6cc');text(c,'DAY',x+131,y+92,40,'#6b5636');text(c,str(day),x+131,y+178,88,'#2a2016')
    font(c,92);s=str(n);c.save();q=x+262;c.translate(q,y+106);c.scale(punch,punch);a=text(c,s,0,0,92,col,'l');c.restore()
    text(c,f'of {tot}',q+a*punch+16,y+106,48,'#ffffff','l');text(c,label,q,y+212,40,'#efe6d8','l')
    if bar:
        bw=w-262-34;rr(c,q,y+136,bw,26,13);c.set_source_rgba(1,1,1,.16);c.fill();v=max(26,bw*n/tot);rr(c,q,y+136,v,26,13);c.set_source_rgba(*rgb(col),1);c.fill()
def pill(c,s,x,y,size=44,col='#17120e',tc='#ffffff',a=.8,k=1):
    if k<=0:return
    font(c,size);w=tw(c,s);c.save();c.translate(x,y);c.scale(k,k);panel(c,-w/2-34,-size*.92,w+68,size*1.72,size*.8,a,col);text(c,s,0,size*.29,size,tc);c.restore()
def events(c,name,F,A,G,succ=True,fail=False,lim=99):
    for f,i,j,rs,gi,gj in meta[name]['ev']:
        d=(G-f)/30
        if -.02<d<.75 and (rs and succ or (not rs and fail)):
            a,b=A[i],A[j]
            if not a or not b or a[2]<3:continue
            x=(a[0]+b[0])/2;y=min(a[1],b[1])-20-40*ez(d/.7)
            if not(30<x<1050 and 470<y<1640):continue
            mark(c,bool(rs),x,y,min(38,300/a[2]+4),pop(d+.03,.2),1-ez((d-.5)/.25))
def icon_row(c,T,times):
    panel(c,60,200,960,170,40)
    for g in range(6):
        x=140+g*160;k=T-times[g];on=k>0
        if on and (g==5 or T<times[g+1]) : rr(c,x-72,212,144,146,30);c.set_source_rgba(1,.85,.29,.32);c.fill()
        icon(c,g,x,284,118*(.8+.25*pop(k,.25) if on else .8),1 if on else .28)
        if on:text(c,NM[g],x,430,40,'#ffffff',stroke=10,a=ez(k/.12))
gt=[w[3] for w in words if w[1]=='goods' and w[2] in('bread,','fish,','wood,','pots,','wool,','salt.')]
wt=lambda s,w,n=0:[x[3] for x in words if x[1]==s and x[2]==w][n]
WINS=meta['wins']
def grid(c,t):
    panel(c,60,210,960,1000,44,.86);k=int(min(1,max(0,(t-.25)/2.1))*1000);cnt=[0]*6;cols=40;s=21.5;x0=(W-cols*s)/2;y0=400
    text(c,f'{k:,} villages',W/2,292,64);text(c,'which good became money?',W/2,352,38,'#d9cfbf')
    for i in range(1000):
        x,y=x0+(i%cols)*s,y0+(i//cols)*s
        if i<k:cnt[WINS[i]]+=1;c.set_source_rgba(*rgb(COL[WINS[i]]),1)
        else:c.set_source_rgba(1,1,1,.08)
        c.rectangle(x+1.5,y+1.5,s-3,s-3);c.fill()
    for q,g in enumerate((5,2,4,3)):
        x=165+q*250;icon(c,g,x-38,1010,96);text(c,str(cnt[g]),x+14,1030,56,COL[g],'l');text(c,NM[g],x+12,1078,34,'#d9cfbf','l')
    if t>2.45:pill(c,'New money: 1,000 of 1,000',W/2,1150,46,'#ffd84a','#2a2016',1,pop(t-2.45))
def pick_needs():
    A=json.load(open('sc/needs.json'))[62];S=[]
    done={int(x) for t,r,i,j,gi,gj,rs in o['log'][(o['log'][:,0]==19)&(o['log'][:,1]<4)] for x,b in((i,1),(j,2)) if rs&b}
    for i in sorted([i for i in range(100) if A[i] and i not in done],key=lambda i:A[i][2]):
        x,y,d=A[i]
        if 90<x<990 and 330<y<1210 and d>6 and all(abs(x-A[j][0])>120 or abs(y-A[j][1])>150 for j in S):S.append(i)
        if len(S)>=9:break
    return S
def overlay(c,name,f,A,G):
    T=G/30;t=f/30;m=meta[name];h=m['hud'][f] if m['hud'] else None
    if name=='hook':
        k=1-ez((t-1.95)/.2)
        if T<2.15:text(c,'100 PEOPLE',W/2,310,112,'#ffffff',stroke=20,a=k);text(c,'1 VILLAGE',W/2,424,112,'#ffd84a',stroke=20,a=k)
        else:
            p=pop(t-2.38,.22)
            if p>0:c.save();c.translate(W/2,350);c.scale(p,p);c.rotate(-.05);panel(c,-420,-95,840,180,30,1,'#d8382f');text(c,'MONEY BANNED',0,38,98);c.restore()
        text(c,'computer simulation',W/2,1475,34,'#ffffff',stroke=8,a=.85*(1-ez((t-1.9)/.2)))
    elif name=='goods':icon_row(c,T,gt)
    elif name=='needs':
        for n,i in enumerate(NEED):
            a=A[i]
            if a and 40<a[0]<1040 and 170<a[1]<1290:bubble(c,int(o['need'][19][i]),a[0],a[1]-6,min(120,1300/a[2]),pop(t-.55-n*.13))
        pill(c,'What each person needs today',W/2,250,44,k=pop(t-.3))
    elif name=='coins':
        stat(c,20,68 if T>=wt('coins','sixty-eight')-.03 else h[1],h[2],'got what they needed',punch=1+.25*max(0,1-abs(T-wt('coins','sixty-eight')-.1)/.25));events(c,name,f,A,G)
    elif name=='ban':
        d21=T>=wt('ban','Day')-.02;e=T-wt('ban','Eight.')
        if not d21:stat(c,20,68,100,'got what they needed')
        else:
            n=8 if e>=0 else h[1] if h[0]==21 else 0
            stat(c,21,n,100,'got what they needed',col='#ff6a5c',punch=1+.35*max(0,1-e/.4) if e>=0 else 1)
        if d21:events(c,name,f,A,G,True,True)
    elif name=='why':
        a,b=A[m['a']],A[m['b']]
        t1,t2,t3,t4=wt('why','fish.'),wt('why','bread.'),wt('why','wood.'),wt('why','deal.')
        bubble(c,1,a[0],a[1]-28,205,pop(T-t1+.05))
        if t2-.1<T<t3-.1:bubble(c,0,b[0],b[1]-28,205,pop(T-t2+.1),ez((T-t2-.12)/.18))
        if T>=t3-.1:bubble(c,2,b[0],b[1]-28,205,pop(T-t3+.1))
        text(c,'Baker',a[0],1500,50,COL[0],stroke=12);text(c,'Fisherman',b[0],1500,50,COL[1],stroke=12)
        if T>t4-.05:mark(c,False,W/2,a[1]+190,92,pop(T-t4+.05))
        pill(c,f"Day {m['day']}, from the simulation",W/2,250,42,k=pop(t-.3))
    elif name=='leave':
        stat(c,h[0],h[2],100,'still in the village',col='#ff6a5c' if h[2]<100 else '#ffffff')
    elif name=='salt':
        a,b=A[m['a']],A[m['b']];ac=t>=3.55
        bubble(c,m['need'],a[0],a[1]-28,205,pop(t-.35))
        pill(c,f"Day {m['day']}: he needs pots",W/2,250,46,k=pop(t-.4)*(t<3.6))
        if ac:pill(c,'He takes salt instead',W/2,250,50,'#ffd84a','#2a2016',1,pop(t-3.6))
    elif name=='spoil':
        text(c,'Chance to spoil each night',W/2,262,54,stroke=13)
        for i,r in enumerate((20,30,4,8,6,1)):
            x,y,_=A[i];y-=24*(i>3);k=pop(t-.25-i*.07)
            if i==5:pill(c,f'Salt {r}%',x,y,42,'#ffd84a','#2a2016',1,k*(1+.06*math.sin(t*7)))
            else:pill(c,f'{NM[i]} {r}%',x,y,37,k=k)
    elif name=='spread':
        stat(c,h[0],int(o['met'][h[0]-1]),h[2],'got what they needed',col='#7be08f');events(c,name,f,A,G)
    elif name=='again':
        k=T-wt('again','invented')
        if k>-.05:
            p=pop(k+.05);c.save();c.translate(W/2,330);c.scale(p,p);panel(c,-400,-120,800,230,44,.92,'#17120e');icon(c,5,-265,-5,200);text(c,'SALT = MONEY',-150,18,68,'#ffd84a','l');text(c,'the villagers chose it',-148,72,38,'#d9cfbf','l');c.restore()
        events(c,name,f,A,G)
    elif name=='runs':grid(c,t)
    elif name=='next':
        text(c,'WHAT SHOULD I',W/2,330,96,stroke=20,a=ez(t/.2));text(c,'BAN NEXT?',W/2,440,120,'#ffd84a',stroke=22,a=ez(t/.2));pill(c,'Comment the next law',W/2,1160,52,'#ffffff','#17120e',.96,pop(t-.9))
    global CY
    CY=1605 if name=='spoil' else 1372
    caption(c,T)
NEED=None
x=np.arange(256)/255.;y=np.clip(x*1.12,0,1)**.86;y=y*.72+(y*y*(3-2*y))*.28;LUT=(np.clip(y,0,1)*255).round().astype(np.uint8)
yy,xx=np.mgrid[0:H,0:W];vg=1-.20*np.clip(((xx/W-.5)**2*1.3+(yy/H-.5)**2*1.1)*2-.12,0,1);VG=(np.repeat(vg[...,None],4,2)*255).astype(np.uint8);VG[...,3]=255
def frame(rgbf,name,f,A,G):
    b=cv2.cvtColor(cv2.LUT(rgbf,LUT),cv2.COLOR_RGB2BGRA);b=cv2.multiply(b,VG,scale=1/255)
    if name=='runs':pass
    b=np.ascontiguousarray(b);s=C.ImageSurface(C.FORMAT_RGB24,W,H,memoryview(b).cast('B'),W*4);overlay(C.Context(s),name,f,A,G);s.flush()
    return cv2.cvtColor(b,cv2.COLOR_BGRA2RGB)
def grab(name,f):
    r=subprocess.run(['ffmpeg','-loglevel','error','-ss',f'{f/30:.4f}','-i',f'sc/{name}.mp4','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return np.frombuffer(r,np.uint8).reshape(H,W,3)
if __name__=='__main__':
    if os.path.exists('sc/needs.json'):NEED=pick_needs()
    if sys.argv[1]=='still':
        for a in sys.argv[2:]:
            n,f=a.split(':');f=int(f);A=json.load(open(f'sc/{n}.json'));A[0]=A[min(1,len(A)-1)];im=grab(n,0 if n=='runs' else f)
            if n=='runs':im=cv2.GaussianBlur(im,(0,0),14)
            cv2.imwrite(f'st/c_{n}_{f}.jpg',frame(im,n,f,A[0 if n=="runs" else f],meta[n]['start']+f)[...,::-1])
    else:
        x=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i','mix.wav','-map','0:v','-map','1:a','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest','final.tmp.mp4'],stdin=subprocess.PIPE)
        for n in ORDER:
            A=json.load(open(f'sc/{n}.json'));A[0]=A[min(1,len(A)-1)];F=meta[n]['frames'];im=None
            d=None if n=='runs' else subprocess.Popen(['ffmpeg','-loglevel','error','-i',f'sc/{n}.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,bufsize=W*H*3)
            if n=='runs':im=cv2.GaussianBlur(grab(n,0),(0,0),14)
            for f in range(F):
                if d:
                    r=d.stdout.read(W*H*3);assert len(r)==W*H*3,(n,f);im=np.frombuffer(r,np.uint8).reshape(H,W,3)
                x.stdin.write(frame(im,n,f,A[0 if n=='runs' else f],meta[n]['start']+f).tobytes())
        x.stdin.close();assert x.wait()==0;os.rename('final.tmp.mp4','final.mp4')
