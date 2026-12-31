"""Every bubble you blow sinks you ten times deeper: 3 ft, 30 ft, 300 ft, 3,000 ft, 30,000 ft under the surface.
Pressure: NOAA's rule, one more atmosphere for every 33 ft of sea water, checked against rho*g*h with sea water at 1025 kg/m3
(sea water gets a few percent denser deep down, which only raises the real pressure, so 'over' stays true)."""
import geo,json,os
D=geo.DEPTH_FT;FT=geo.FT
F={'each bubble sinks you ten times deeper':all(D[i+1]==10*D[i] for i in range(4)),
'the depths are 3, 30, 300, 3,000 and 30,000 ft':D==[3,30,300,3000,30000],
'the eye heights in metres are those depths':all(abs(geo.EYEZ[i]+D[i]*FT)<1e-9 for i in range(5)),
'at 3 ft you are beside the boat, the sand 40 ft down':abs(geo.REEF/FT+40)<.1,
'at 30 ft the reef is under you, not at your eyes':geo.EYEZ[1]-geo.REEF>2.,
'on screen: 30 ft is almost 2 atmospheres':1.85<geo.atm(30)<2 and 1.85<geo.atm_rho(30*FT)<2,
'on screen: 300 ft is 10 atmospheres':round(geo.atm(300))==10 and round(geo.atm_rho(300*FT))==10,
'on screen: 3,000 ft is over 90 atmospheres':geo.atm(3000)>90 and geo.atm_rho(3000*FT)>90,
'on screen: 30,000 ft is over 900 atmospheres':geo.atm(30000)>900 and geo.atm_rho(30000*FT)>900,
'deeper than Everest is tall (8,848.86 m = 29,032 ft)':D[4]*FT>geo.EVEREST_M and round(geo.EVEREST_M/FT)==29032,
'3,000 ft is in the twilight zone (200 to 1,000 m): almost no sunlight, animals make their own light':200<3000*FT<1000,
'hook: thirty thousand feet':D[4]==30000}
if os.path.exists('plan/meta.json'):
    M=json.load(open('plan/meta.json'))
    F['the mud is under your hand when you reach (0.80 m under your eyes)']=abs(M['reach_floor']-geo.TRENCH1)<.02
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    print('atm',[round(geo.atm(d),2) for d in D],'rho',[round(geo.atm_rho(d*FT),1) for d in D])
    raise SystemExit(not all(F.values()))
