import json,facts
T=json.load(open('ep/timing.json'));L=T['lines'];FPS=30;st={}
for l in L:st.setdefault(l['scene'],l['start'])
FALL=.8;Z=[]
N={'yard':1,'yard2':5,'subway':7,'fossil':9,'crystal':12,'heat':16,'magma':22,'core':24,'flip':25,'ocean':26,'end':26}
arr={k:max(0,v-.12) for k,v in st.items()};arr['yard']=0;ks=list(arr)
for i,k in enumerate(ks):
    nx=arr[ks[i+1]] if i+1<len(ks) else T['total'];fall=0 if k in('ocean','end') else FALL
    Z.append(dict(name=k,n=N[k],arrive=round(arr[k],3),leave=round(nx-fall,3),end=round(nx,3)))
d1=[l for l in L if l['text'].startswith('Dig one')][0]['start']+.12
F=round(T['total']*FPS);json.dump(dict(zones=Z,frames=F,dig1=d1,total=T['total'],flipLine=[l for l in L if l['text'].startswith('Now down')][0]['start']),open('plan/meta.json','w'))
for z in Z:print(z)
print(F)
