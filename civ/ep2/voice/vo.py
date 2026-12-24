import json,numpy as np,soundfile as sf,re
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
# scene, text, gap after
L=[('hook',"I told one villager a lie.",.18),('true',"Four days later, it came true.",.5),
('village',"This is a village of one hundred people, with one bakery.",.2),
('rule',"It bakes one hundred loaves a day. Everyone takes one.",.15),('rule',"And one hundred spare loaves stay on the shelf.",.4),
('lie',"On day ten, I told one woman the bread was running out.",.2),('lie',"It wasn't.",.5),
('spread',"She told two friends. They told theirs.",.4),
('extra',"And everyone who believed it took four extra loaves. Just in case.",.4),
('low',"So the shelf got lower.",.15),('low',"Now people didn't need the rumor. They could see it.",.45),
('empty',"Day fifteen.",.15),('empty',"Forty-eight people went home with nothing.",.55),
('cups',"But the bakery never missed a loaf.",.2),('cups',"One hundred fifty-eight loaves were hiding in people's cupboards.",.5),
('rewind',"So I went back, and told the same lie, with one new rule.",.15),('rewind',"One loaf each.",.45),
('full',"At its peak, seventy-six people believed it.",.2),('full',"But every morning, the shelf was full.",.4),
('fade',"By day twenty-six, nobody believed it anymore.",.5),
('next',"One lie. One rule.",.15),('next',"So, what law should I try next?",.9)]
SR=24000;out=[np.zeros(int(.12*SR))];t=.12;W=[];S=[]
for sc,tx,gap in L:
    a,_=k.create(tx,voice='am_michael',speed=1.12,lang='en-us')
    e=np.abs(a)>.012;i=np.where(e)[0];a=a[max(0,i[0]-500):i[-1]+1400]
    d=len(a)/SR;ws=tx.split()
    # weights: phoneme count plus pause weight at punctuation
    w=np.array([len(re.sub(r'[ˈˌː .,?:]','',k.tokenizer.phonemize(x.strip('.,?:'),'en-us')))+1.0 for x in ws]);
    pau=np.array([3.0 if x[-1] in ',:.?' and n<len(ws)-1 else 0 for n,x in enumerate(ws)])
    c=0;tot=(w+pau).sum();act=d-.06
    for x,wi,pi in zip(ws,w,pau): W.append([sc,x,t+c/tot*act,t+(c+wi)/tot*act]);c+=wi+pi
    S.append([sc,tx,round(t,3),round(t+d,3)]);out+=[a,np.zeros(int(gap*SR))];t+=d+int(gap*SR)/SR
o=np.concatenate(out);sf.write('vo.wav',o/np.abs(o).max()*.9,SR);json.dump(dict(words=W,lines=S,dur=len(o)/SR),open('vo.json','w'))
for s in S:print(s)
print(len(o)/SR)
