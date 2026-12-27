"""A footlong sub, 3 in tall and 3.5 in wide. Every bite makes it ten times bigger in every direction.
After bite n it is 10**n feet long."""
L=lambda n:10**n;MI=5280;FT=.3048;IN=1/12
TALL=3*IN;WIDE=3.5*IN
H=lambda n:L(n)*TALL                      # feet: how high the top of the sub is
B1=.015/FT                                # radius of your first bite, feet, on the footlong (1.8 cm)
CITY=3.0                                  # km across the city we built (see world.py downtown + town grid)
F={'before any bite it is a footlong: 1 ft':L(0)==1,
'bite 1 is 10 ft, bite 2 100 ft, bite 3 1,000 ft':(L(1),L(2),L(3))==(10,100,1000),
'bite 4 is 10,000 ft, bite 5 100,000 ft, bite 6 1,000,000 ft':(L(4),L(5),L(6))==(10**4,10**5,10**6),
'a million feet is 189 miles':round(L(6)/MI)==189,
'after bite 1 the top is 2.5 ft up, low enough to climb on':H(1)==2.5,
'after bite 4 the top is 2,500 ft up, still under the clouds at 1,500 m (4,921 ft)':H(4)*FT<1500,
'after bite 5 the top is 25,000 ft up, so it goes through the clouds at 1,500 m':H(5)*FT>1500,
'after bite 6 the top is 250,000 ft, 47 miles, 76 km up':H(6)==250000 and round(H(6)/MI)==47 and round(H(6)*FT/1000)==76,
'76 km is above the stratosphere (ends about 50 km) where the sky is nearly black':H(6)*FT/1000>50,
'76 km is still under space at 100 km, so we never say space':H(6)*FT/1000<100,
'airliners cruise about 35,000 ft: bite 6 is 7 times that':round(H(6)/35000)==7,
'on screen: airliners fly at about 7 miles':round(35000/MI)==7,'on screen: the top is now 25,000 ft after bite 5':H(5)==25000,
'your first bite, 1.5 cm in radius, is now 15 km in radius, 30 km wide':round(B1*FT*L(6)/1000)==15,
'the first bite is bigger than the 3 km city':2*B1*FT*L(6)/1000>CITY,
'bite 3 makes it 305 m long and 89 m wide, bigger than the 300 m park':round(L(3)*FT)==305 and round(L(3)*WIDE*FT)==89}
show=lambda ft:f'{int(round(ft)):,} FT'
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    raise SystemExit(not all(F.values()))
