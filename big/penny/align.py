import json,numpy as np,soundfile as sf
from scipy.signal import resample_poly
from pocketsphinx import Decoder
v=json.load(open('voice/vo.json'));a,sr=sf.read('voice/vo.wav');W=[]
num={'day':'day'}
for n,(sc,tx,t0,t1) in enumerate(v['lines']):
    s0=max(0,t0-.06);x=resample_poly(a[int(s0*sr):int((t1+.05)*sr)],2,3);b=(x*30000).astype(np.int16).tobytes()
    ws=tx.split();clean=' '.join(w.strip('.,?:').lower().replace('-',' ') for w in ws)
    try:
        d=Decoder(samprate=16000,bestpath=False);d.set_align_text(clean);d.start_utt();d.process_raw(b,full_utt=True);d.end_utt()
        seg=[(s.word.split('(')[0],s.start_frame/100,(s.end_frame+1)/100) for s in d.seg() if s.word[0] not in '<[']
        assert len(seg)==len(clean.split())
        i=0
        for w in ws:
            m=len(w.strip('.,?:').split('-'));W.append([n,sc,w,round(s0+seg[i][1],3),round(s0+seg[i+m-1][2],3)]);i+=m
    except Exception as e:
        print('fallback',tx,repr(e)[:80]);W+=[[n]+w for w in v['words'] if t0-.01<=w[2]<t1]
json.dump(W,open('words.json','w'));print([(w[2],w[3]) for w in W])
