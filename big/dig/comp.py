import sys,json,subprocess,numpy as np,cv2,cairocffi as C,math,facts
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
# depth on screen: doubles with every dig, runs up smoothly while falling
K=[(0,None),(M['dig1'],1),(ZS[0]['leave']-.62,2),(ZS[0]['leave']-.06,3)]
def dig(t):
    if t<M['dig1']:return 0,0
    if t<ZS[0]['leave']-.62:return 1,1
    if t<ZS[0]['leave']-.06:return 2,2
    for i,z in enumerate(ZS):
        if z['arrive']<=t<z['end']:
            n=z['n'] if i else 3
            if t<z['leave'] or i+1>=len(ZS):return n,n
            m=ZS[i+1]['n'];k=min(1,(t-z['leave'])/(z['end']-z['leave']));e=n+(m-n)*k;return min(m,int(e+.15)),e
    return 26,26
HI={'twice','deep?','thirty-two','tiny.','subway.','dinosaur!',"don't.",'crystals.','deeper','hot.','melting.','core.','sun.','center.','up.','out','ocean.','drain.','two'}
SUB={'Thirty-two':'32','sixteen.':'16.','twenty-two.':'22.','twenty-four.':'24.','twenty-five.':'25.','twenty-six.':'26.','twelve.':'12.','nine.':'9.','seven.':'7.','five.':'5.','one.':'1.'}
LN=[]
for i,l in enumerate(T_['lines']):
    ws=[w for w in T_['words'] if w['line']==i]
    # split a line at sentence ends so each caption is one short thought
    cur=[];parts=[]
    for w in ws:
        cur.append(w)
        if w['w'][-1] in '.!?' and w is not ws[-1]:parts.append(cur);cur=[]
    parts.append(cur)
    if len(parts)>1 and parts[0][0]['w']=='Dig':parts=[parts[0]]+parts[1:]
    for p in parts:LN.append((p,l['end']))
TAG={'subway':None}
def overlay(c,f):
    t=f/30;n,e=dig(t);z=next((q for q in ZS if q['arrive']<=t<q['end']),ZS[-1]);nm=z['name'];x=64
    if t<2.35:
        a=ez((2.35-t)/.25);text(c,'What if every dig',W/2,300,82,al='c',a=a);font(c,82);w1=c.text_extents('went ')[4];w2=c.text_extents('twice as deep?')[4];q=W/2-(w1+w2)/2;text(c,'went ',q,398,82,a=a);text(c,'twice as deep?',q+w1,398,82,ACC,a=a)
    else:
        a=ez((t-2.35)/.25);hot=nm in('heat','magma','core');col='#ffe0a0' if hot else '#ffffff'
        out=nm in('ocean','end');s='7,918 miles' if out else f'{min(41807040,round(2**e)) if n>=1 else 0:,} ft'  # never more than Earth is wide
        text(c,'DEPTH',x,236,28,f='Poppins',a=.92*a,track=5);text(c,s,x-3,318,86,col,a=a)
        sub='OUT THE OTHER SIDE' if out else f'DIG {n}' if n else ''
        text(c,sub,x,366,28,ACC if out else '#ffffff',f='Poppins',a=.92*a,track=4)
        fact={'heat':'DEEPEST HOLE EVER DRILLED: 40,230 FT','core':'ABOUT 10,000 °F','flip':'CENTER OF THE EARTH: 3,959 MILES'}.get(nm)
        if fact and t<z['leave']:text(c,fact,x,410,25,f='Poppins',a=.88*ez((t-z['arrive']-.5)/.3),track=2)
    for i,(p,end) in enumerate(LN):
        s0=p[0]['t'];nx=LN[i+1][0][0]['t'] if i+1<len(LN) else 99
        if i==0:continue
        if s0-.04<=t<min(nx-.04,max(end,p[-1]['t']+.3)+.55):
            a=ez((t-s0+.04)/.12)*(1-ez((t-min(nx-.04,max(end,p[-1]['t']+.3)+.55)+.12)/.12));tk=[SUB.get(w['w'],w['w']) for w in p];sz=78;font(c,sz,it=True);full=' '.join(tk);w=c.text_extents(full)[4]
            if w>900:sz*=900/w;font(c,sz,it=True);w=c.text_extents(full)[4]
            sp=c.text_extents('a a')[4]-c.text_extents('aa')[4];q=W/2-w/2;y=1490+10*(1-ez((t-s0+.04)/.15))
            for ww,s in zip(p,tk):q+=text(c,s,q,y,sz,ACC if ww['w'].lower() in HI else '#ffffff',it=True,a=a)+sp
xx_=np.arange(256)/255.;yv=np.clip(xx_*1.04,0,1)**.95;yv=yv*.80+(yv*yv*(3-2*yv))*.20;LUT=(np.clip(yv,0,1)*255).round().astype(np.uint8)
yy,xx=np.mgrid[0:H,0:W];vg=1-.20*np.clip(((xx/W-.5)**2*1.3+(yy/H-.5)**2*1.1)*2-.12,0,1);VG=(np.repeat(vg[...,None],4,2)*255).astype(np.uint8);VG[...,3]=255
GA={'yard':1.05,'yard2':1.0,'subway':1.12,'fossil':1.0,'crystal':.96,'heat':.84,'magma':.92,'core':1.32,'flip':1.75,'ocean':1.62,'end':1.55}
def gain(f):
    t=f/30
    for i,z in enumerate(ZS):
        if t<z['end'] or i==len(ZS)-1:
            g=GA[z['name']]
            if t>z['leave'] and i+1<len(ZS):g+=(GA[ZS[i+1]['name']]-g)*ez((t-z['leave'])/(z['end']-z['leave']))
            return g
def frame(a,f):
    g=gain(f);a=cv2.LUT(a,(np.clip(yv**g,0,1)*255).round().astype(np.uint8))
    if g>1.02:
        gr=cv2.cvtColor(cv2.cvtColor(a,cv2.COLOR_RGB2GRAY),cv2.COLOR_GRAY2RGB);k=min(.22,(g-1)*.32);a=cv2.addWeighted(a,1+k,gr,-k,0)
    b=cv2.cvtColor(a,cv2.COLOR_RGB2BGRA);b=np.ascontiguousarray(cv2.multiply(b,VG,scale=1/255));s=C.ImageSurface(C.FORMAT_RGB24,W,H,memoryview(b).cast('B'),W*4);overlay(C.Context(s),f);s.flush();return cv2.cvtColor(b,cv2.COLOR_BGRA2RGB)
if __name__=='__main__':
    if sys.argv[1]=='still':
        for f in map(int,sys.argv[2:]):cv2.imwrite(f'st/c_{f}.jpg',frame(np.ascontiguousarray(cv2.imread(f'st/a_{f}.jpg')[...,::-1]),f)[...,::-1])
    else:
        import glob
        P=sorted(glob.glob('sc/*-*.mp4'),key=lambda s:int(s.split('/')[1].split('-')[0]));x=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i','mix.wav','-map','0:v','-map','1:a','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',sys.argv[2]],stdin=subprocess.PIPE);f=0;B={}
        for p in P:
            d=subprocess.Popen(['ffmpeg','-nostdin','-loglevel','error','-i',p,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,bufsize=W*H*3)
            while True:
                r=d.stdout.read(W*H*3)
                if len(r)<W*H*3:break
                o=frame(np.frombuffer(r,np.uint8).reshape(H,W,3),f);x.stdin.write(o.tobytes());z=next((q['name'] for q in ZS if q['arrive']<=f/30<q['leave']),'fall');B.setdefault(z,[]).append((o.mean(),(o.min(2)>250).mean()));f+=1
        x.stdin.close();assert x.wait()==0 and f==N,(f,N)
        for k,v in B.items():print(k,'brightness',round(np.mean([a for a,_ in v])),'blown %',round(100*max(b for _,b in v),1))
