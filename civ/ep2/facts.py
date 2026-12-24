"""Every number that is spoken or shown must be proved here from the simulation. Writes facts.json."""
import sim,json,numpy as np
A=sim.go(4,0);B=sim.go(4,1);C=sim.go(4,0,tell=False);M=json.load(open('plan/meta.json'));a=A['first'];ev=M['spread']['ev']
W=[(sim.go(1000+s,0),sim.go(1000+s,1)) for s in range(1000)]
e=np.array([(x['end']==0).any() for x,_ in W]);m=np.array([y['end'].min() for _,y in W]);d=np.array([int(np.argmax(x['end']==0))-9 for x,_ in W])
F={'100 baked and 100 people every day':all(A['shelf0'][t]==(A['end'][t-1] if t else 100)+100 for t in range(40)),
'before the lie everyone takes one, 100 spare':bool((A['took'][:9]==1).all() and (A['end'][:9]==100).all()),
'without the lie the shelf never empties':C['end'].min()==100 and C['bel'].sum()==0,
'lie on day 10 to one person, shelf 200':A['bel'][9].sum()==1 and A['bel'][:9].sum()==0 and A['shelf0'][9]==200,
'four days later, day 14, first empty shelf':[int(np.argmax(A['end']==0))+1,A['end'][13],A['shelf0'][13]]==[14,0,144],
'she told two friends first':int((A['src'][10]==a).sum())==2 and A['src'][10].max()==a and len(ev)==23,'then they told others':int((A['src'][11]>=0).sum())==3,
'24 believers on day 14, all told by a friend':A['bel'][13].sum()==24==len(ev)+1,
'by day 13 every believer has exactly 4 extra loaves at home, the others none':bool((A['home'][12][A['bel'][12]]==4).all() and (A['home'][12][~A['bel'][12]]==0).all()),
'day 15: 48 with nothing':A['hungry'][14].sum()==48,'day 15: 158 loaves in 43 cupboards, 57 empty':[A['home'][14].sum(),(A['home'][14]>0).sum()]==[158,43],
'rule: 76 believers on day 18 is the peak':B['bel'].sum(1).max()==76==B['bel'][17].sum(),'rule: shelf 200 every morning, nobody without bread':B['shelf0'].min()==200 and B['hungry'].sum()==0,
'rule: nobody believes it on day 26 or after, one on day 25':B['bel'][25:].sum()==0 and B['bel'][24].sum()==1,
'1000 villages: shelf empties in 950, with the rule in 0':e.sum()==950 and m.min()==100}
print('empty',e.sum(),'days after the lie, middle',np.median(d[e]))
for k,v in F.items():print('OK ' if v else 'FALSE',k)
F={k:bool(v) for k,v in F.items()};json.dump(F,open('facts.json','w'),indent=1)
raise SystemExit(0 if all(F.values()) else 1)
