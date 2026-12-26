import sys,base64,json,os,subprocess,threading,http.server,functools,time
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__));os.chdir(HERE)
port=int(os.environ.get('PORT','8160'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(*a):pass
try:
    S=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(H,directory=HERE));threading.Thread(target=S.serve_forever,daemon=True).start()
except OSError:pass
os.makedirs('st',exist_ok=True);os.makedirs('sc',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=vulkan','--enable-features=Vulkan','--ignore-gpu-blocklist']);q=b.new_page(viewport=dict(width=1080,height=1920))
    q.on('console',lambda m:print(m.text[:300]) if m.type=='error' else 0);q.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    q.goto(f'http://127.0.0.1:{port}/film.html');q.wait_for_function('window.ready',timeout=90000)
    if sys.argv[1]=='still':
        for a in sys.argv[2:]:
            n,f=a.split(':')[:2];c_=a.split(':')[2:];q.evaluate('window.CAM='+(c_[0] if c_ else 'null'));t=time.time();r=q.evaluate(f'draw("x",{f})');open(f'st/{n}_{f}.jpg','wb').write(base64.b64decode(r['jpg'].split(',')[1]));json.dump(r['an'],open(f'st/{n}_{f}.json','w'));print(a,round(time.time()-t,2))
    elif sys.argv[1]=='pfp':open('st/pfp.png','wb').write(base64.b64decode(q.evaluate('pfp()').split(',')[1]))
    elif sys.argv[1]=='icons':
        for i in range(0):open(f'st/icon{i}.png','wb').write(base64.b64decode(q.evaluate(f'icon({i})').split(',')[1]))
    else:
        M=json.load(open('plan/meta.json'))
        for n in sys.argv[2:]:
            F0,F1=map(int,n.split('-'));F=range(F0,F1);t=time.time()
            x=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-crf','12','-preset','veryfast','-pix_fmt','yuv420p',f'sc/{n}.tmp.mp4'],stdin=subprocess.PIPE);A=[]
            for f in F:
                r=q.evaluate(f'draw("x",{f})');x.stdin.write(base64.b64decode(r['jpg'].split(',')[1]));A.append(r['an'])
            x.stdin.close();assert x.wait()==0;json.dump(A,open(f'sc/{n}.json','w'));os.rename(f'sc/{n}.tmp.mp4',f'sc/{n}.mp4');print(n,len(F),round(time.time()-t),flush=True)
    b.close()
