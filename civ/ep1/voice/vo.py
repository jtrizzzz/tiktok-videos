import json,numpy as np,soundfile as sf,re
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
# scene, text, gap after
L=[('hook',"I gave one hundred people a village.",.10),('hook',"Then I banned money.",.45),
('goods',"Everyone here makes one thing: bread, fish, wood, pots, wool, or salt.",.18),
('needs',"And every day, they need something somebody else makes.",.25),
('coins',"With coins, that's easy.",.12),('coins',"On day twenty, sixty-eight people got what they needed.",.45),
('ban',"Then I deleted every coin.",.25),('ban',"Day twenty-one?",.25),('ban',"Eight.",.75),
('why',"Here's the problem.",.1),('why',"The baker wants fish.",.12),('why',"But the fisherman doesn't want bread. He wants wood.",.12),('why',"So, no deal.",.4),
('leave',"Go ten days without a deal, and you leave.",.2),('leave',"By day forty, twenty-two people were gone.",.55),
('salt',"But a few people had started doing something strange.",.15),('salt',"They were taking salt they didn't need.",.4),
('spoil',"Because salt barely spoils.",.15),('spoil',"And they could swap it later, for what they did need.",.3),
('spread',"By day sixty, most of the village was carrying salt.",.15),('spread',"And the market came back to life.",.45),
('again',"I banned money.",.2),('again',"So they invented it again.",.5),
('runs',"I ran it a thousand more times.",.12),('runs',"A new money appeared every single time.",.4),
('next',"So, what should I ban next?",.9)]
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
