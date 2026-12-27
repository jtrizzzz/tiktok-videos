"""A 6 ft player. Every sip of the potion makes them ten times bigger in every direction."""
H=lambda n:6*10**n;FT=.3048
CLOUD=150;ISLAND=3000;SHOE=.28;CIRCLE=100      # metres: cloud base, island width, shoe length at 6 ft, last circle width (world.py)
F={'sip 1 is 60 ft, sip 2 600 ft, sip 3 6,000 ft':(H(1),H(2),H(3))==(60,600,6000),
'60 ft is under the clouds at 150 m':H(1)*FT<CLOUD,'600 ft (183 m) is taller than the clouds':H(2)*FT>CLOUD,
'6,000 ft is 1.8 km, over half the 3 km island, high enough to see all of it':H(3)*FT>ISLAND/2,
'the shoe grows to 280 m, the last circle is 100 m wide, so it is smaller than the shoe':SHOE*1000>CIRCLE and round(SHOE*1000)==280}
show=lambda ft:f'{int(round(ft)):,} FT'
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    raise SystemExit(not all(F.values()))
