import json,numpy as np,soundfile as sf,re
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
# scene, text, gap after
L=[('desk',"One penny.",.12),('desk',"But every day, it doubles.",.5),('desk',"Day ten. Five dollars. Boring.",.45),
('room',"Day twenty. Five thousand dollars.",.15),('room',"And it weighs about as much as a car.",.45),
('street',"Day twenty-eight. You're a millionaire.",.3),('street',"Day thirty. It's as big as a house.",.4),('street',"So now it stops, right?",.3),
('city',"No.",.35),('city',"Day forty. Taller than a twenty-story building.",.3),
('sky',"Day fifty. Taller than anything in New York.",.4),
('everest',"Day sixty-two. Taller than Mount Everest.",.45),
('moon',"Day eighty-seven. Bigger than the moon.",.4),
('earth',"Day ninety-three. Bigger than Earth.",.8),
('end',"And it all started with one penny.",.35),('end',"What should get way too big next?",.55)]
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
