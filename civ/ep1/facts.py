"""Every number that is spoken or shown must be proved here from the simulation. Writes facts.json."""
import sim,json,numpy as np
K=dict(R=8,margin=1.5,keep=.95,lr=.006);o=sim.go(1,**K);own=np.arange(100)%6;al=o['alive'].sum(1)
W=[]
for s in range(1000):
    c=sim.go(1000+s,**K)['stone'][-10:].sum(0);W.append(int(c.argmax()) if c.sum() and c.max()/c.sum()>.5 else -1)
n=np.bincount(np.array(W)+1,minlength=7)
F={'day 20: 68 of 100 got what they needed':o['met'][19]==68 and al[19]==100,'day 21: 8':o['met'][20]==8,
'22 gone by day 40':100-al[39]==22,'day 60: most of the village carries salt':((o['stk'][59][:,5]>0)&o['alive'][59]).sum()>al[59]/2,
'day 60: 45 of 75':o['met'][59]==45 and al[59]==75,'spoil rates 20 30 4 8 6 1':[round(x*100) for x in sim.SPOIL]==[20,30,4,8,6,1],
'a new money in all 1000 runs':n[0]==0,'salt 683 wood 154 wool 131 pots 32':(n[6],n[3],n[5],n[4])==(683,154,131,32)}
F={k:bool(v) for k,v in F.items()};json.dump(F,open('facts.json','w'),indent=1)
for k,v in F.items():print('OK ' if v else 'FALSE',k)
raise SystemExit(0 if all(F.values()) else 1)
