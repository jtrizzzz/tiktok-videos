import sys,json,subprocess,numpy as np,cv2,cairocffi as C,os,math
import sim
W,H=1080,1920;meta=json.load(open('plan/meta.json'));words=json.load(open('words.json'))
S0=__import__('json').load(open('plan/meta.json'))
ORDER=['hook','true','village','rule','lie','spread','extra','low','empty','cups','rewind','full','fade','next']
RED='#ff6a5c';GOLD='#ffd84a';GREEN='#7be08f'
rgb=lambda h:tuple(int(h[i:i+2],16)/255 for i in(1,3,5))
IC=[C.ImageSurface.create_from_png(f'st/icon{i}.png') for i in range(1)]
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
SUB={'Forty-eight':'48','seventy-six':'76','twenty-six,':'26,','fifteen.':'15.','ten,':'10,'}
toks=[]
i=0
while i<len(words):
    l,s,w,a,b=words[i]
    if w=='One' and words[i+1][2]=='hundred' and words[i+2][2]=='fifty-eight':toks.append([l,'158',a,words[i+2][4]]);i+=3;continue
    if w=='one' and words[i+1][2]=='hundred':toks.append([l,'100',a,words[i+1][4]]);i+=2;continue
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
def stat(c,day,n,tot,label,k=1,bar=True,col='#ffd84a',punch=1,a=1):
    if a<=0:return
    c.push_group();x,y,w,h=90,196,900,250;panel(c,x,y,w,h,a=.80)
    panel(c,x+28,y+34,206,182,28,1,'#f3e6cc');text(c,'DAY',x+131,y+92,40,'#6b5636');text(c,str(day),x+131,y+178,88,'#2a2016')
    font(c,92);s=str(n);c.save();q=x+262;c.translate(q,y+106);c.scale(punch,punch);b=text(c,s,0,0,92,col,'l');c.restore()
    text(c,f'of {tot}',q+b*punch+16,y+106,48,'#ffffff','l');text(c,label,q,y+212,40,'#efe6d8','l')
    bw=w-262-34;rr(c,q,y+136,bw,26,13);c.set_source_rgba(1,1,1,.16);c.fill()
    if n>0:rr(c,q,y+136,max(26,bw*n/tot),26,13);c.set_source_rgba(*rgb(col),1);c.fill()
    c.pop_group_to_source();c.paint_with_alpha(a)
def say(c,s,x,y,k,size=62):
    if k<=0:return
    font(c,size);w=tw(c,s);c.save();c.translate(x,y);c.scale(k,k)
    for dy,cc in((6,(0,0,0,.25)),(0,(1,1,1,1))):
        c.set_source_rgba(*cc);rr(c,-w/2-44,-size*1.05+dy,w+88,size*2.0,46);c.fill();c.move_to(w*.18,size*.9+dy);c.line_to(w*.30,size*.9+dy);c.line_to(w*.27,size*1.55+dy);c.close_path();c.fill()
    text(c,s,0,size*.32,size,'#c4231c');c.restore()
def pill(c,s,x,y,size=44,col='#17120e',tc='#ffffff',a=.8,k=1):
    if k<=0:return
    font(c,size);w=tw(c,s);c.save();c.translate(x,y);c.scale(k,k);panel(c,-w/2-34,-size*.92,w+68,size*1.72,size*.8,a,col);text(c,s,0,size*.29,size,tc);c.restore()
wt=lambda s,w,n=0:[x[3] for x in words if x[1]==s and x[2]==w][n]
def punchat(T,t0):return 1+.25*max(0,1-abs(T-t0-.1)/.25)
def overlay(c,name,f,A,G):
    T=G/30;t=f/30;m=meta[name];h=m['hud'][f] if m['hud'] else None;n=m['shelf'][f]
    if name=='hook':
        say(c,'The bread is running out!',W/2,236,pop(t-.75,.22))
        text(c,'computer simulation',W/2,1475,34,'#ffffff',stroke=8,a=.9)
    elif name=='true':stat(c,14,n,200,'loaves left on the shelf',col=GOLD if n>0 else RED,punch=punchat(T,1.8+1.06))
    elif name=='village':pill(c,'100 people, 1 bakery',W/2,250,50,k=pop(t-.9))
    elif name=='rule':
        stat(c,9,n,200,'loaves left on the shelf')
        pill(c,'100 spare, every night',W/2,510,46,GOLD,'#2a2016',1,pop(T-wt('rule','spare')+.05))
    elif name=='lie':
        q=wt('lie','the')-.05;e=wt('lie',"wasn't.")
        pill(c,'Day 10',W/2,250,50,k=pop(t-.2)*(T<q))
        if T<e-.25:say(c,'The bread is running out!',W/2,236,pop(T-q,.22))
        pill(c,'200 loaves on the shelf',W/2,300,54,GOLD,'#2a2016',1,pop(T-e+.02))
    elif name=='spread':
        k=1
        for a,b,t0 in m['ev']:
            if t>=t0:k+=1
            d=t-t0+.28
            if d>0 and A[a] and A[b]:
                x0,y0,z0=A[a];x1,y1,z1=A[b];r=22*12/max(z0,6);y0+=r;y1+=r;mx,my=(x0+x1)/2,min(y0,y1)-.35*math.hypot(x1-x0,y1-y0)-20;u=ez(d/.28);al=1-ez((d-.75)/.5)
                if al<=0:continue
                P=[((1-v)**2*x0+2*v*(1-v)*mx+v*v*x1,(1-v)**2*y0+2*v*(1-v)*my+v*v*y1) for v in np.linspace(0,u,18)]
                for wd,cc in((15,(1,1,1,.85*al)),(8,(.86,.13,.10,al))):
                    c.move_to(*P[0]);[c.line_to(*p) for p in P[1:]];c.set_line_width(wd);c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_join(C.LINE_JOIN_ROUND);c.set_source_rgba(*cc);c.stroke()
                c.arc(*P[-1],15,0,7);c.set_source_rgba(.86,.13,.10,al);c.fill()
        panel(c,150,190,780,190);q=text(c,str(k),200,296,96,RED,'l');text(c,'believe the lie' if k>1 else 'believes the lie',222+q,292,54,'#ffffff','l');text(c,'red coat = believes it',W/2,352,38,'#efe6d8')
    elif name=='extra':
        stat(c,13,n,200,'loaves left on the shelf')
        pill(c,'Red coats take 4 extra',W/2,508,46,'#d8382f','#ffffff',1,pop(T-wt('extra','took')+.05))
    elif name=='low':stat(c,h[0],n,200,'loaves left on the shelf',col=GOLD if n>=30 else RED)
    elif name=='empty':
        q=wt('empty','Forty-eight');k=round(48*ez((T-q+.45)/.45));stat(c,15,k,100,'went home with nothing',col=RED,punch=punchat(T,q))
    elif name=='cups':
        if t<2.2:pill(c,'Baked on day 15: 100 loaves, as always',W/2,300,42,k=pop(t-.35))
        else:
            q=wt('cups','fifty-eight')-START;k=round(158*ez((t-2.4)/(q-2.4)));panel(c,90,196,900,226,a=.86);icon(c,0,206,306,190);w=text(c,str(k),320,310,110,GOLD,'l');text(c,'loaves',340+w,310,60,'#ffffff','l');text(c,'in 43 cupboards, 57 are empty' if t>4.7 else 'hidden at home on day 15',320,380,38,'#efe6d8','l')
    elif name=='rewind':
        stat(c,h[0],n,200,'loaves left on the shelf',a=1-ez((t-2.45)/.25))
        if t<2.3:
            panel(c,W/2-206,486,412,92,40,.92,'#d8382f');text(c,'REWIND',W/2+54,552,56)
            for q in(0,38):c.move_to(W/2-166+q,532);c.line_to(W/2-128+q,506);c.line_to(W/2-128+q,558);c.close_path();c.set_source_rgba(1,1,1,1);c.fill()
    elif name=='full':
        if f<m['cut']:
            q=wt('full','seventy-six');stat(c,18,round(76*ez((T-q+.7)/.7)),100,'believe the lie, all at once',col=RED,punch=punchat(T,q))
        else:pill(c,'Every morning: 200 loaves',W/2,1500,46,'#1f7a42','#ffffff',1,pop(t-m['cut']/30-.1))
    elif name=='fade':stat(c,h[0],h[1],100,'believe the lie',col=RED if h[1] else GREEN)
    elif name=='next':
        q=T-wt('next','So,')+.05
        text(c,'WHAT LAW SHOULD',W/2,330,92,stroke=20,a=ez(q/.2));text(c,'I TRY NEXT?',W/2,440,120,'#ffd84a',stroke=22,a=ez(q/.2));pill(c,'Comment the next law',W/2,1160,52,'#ffffff','#17120e',.96,pop(q-.7))
    caption(c,T)
START=meta['cups']['start']/30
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
