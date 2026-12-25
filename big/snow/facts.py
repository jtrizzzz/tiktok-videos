"""The snowball starts one foot wide and doubles every roll: roll n is 2**n feet."""
D=lambda n:2**n;MI=5280
def show(n):
    """what the counter shows for roll n"""
    f=D(n);return f'{f:,} ft' if f<MI else f'{f/MI:,.1f} miles' if f<10*MI else f'{round(f/MI):,} miles'
EVEREST=29032;JETS=(31000,42000);KARMAN=100*3280.84;ISS=420*3280.84;MOON=2159.1*MI;EARTH=7917.5*MI;SUN=864938*MI;AU=92955807*MI
# shadow of a ball D wide at distance d from Earth: its dark core is D-d*(SUN-D)/AU wide
core=lambda Dft,dft:Dft-dft*(SUN-Dft)/AU
F={'roll 1 is 2 ft, roll 2 is 4 ft':[D(1),D(2)]==[2,4],
'roll 3, 8 ft, is taller than a person':D(3)==8>6.5,
'roll 6, 64 ft, is taller than a two storey house, about 30 ft':D(6)==64>30,
'roll 9 is 512 ft':D(9)==512,'roll 12 is 4,096 ft, hills are under 1,000 ft':D(12)==4096,
'roll 15, 32,768 ft, is over Everest 29,032 ft':D(15)==32768>EVEREST,
'roll 15 is inside the height airliners cruise at, 31,000 to 42,000 ft':JETS[0]<D(15)<JETS[1],
'roll 17 is about 25 miles up, where the sky is near black':24<D(17)/MI<25,
'roll 18 is below and roll 19 is over the 100 km edge of space':D(18)<KARMAN<D(19),
'roll 21 is over the space station, about 420 km up':D(21)>ISS and D(20)<ISS,
'roll 23 is smaller and roll 24 bigger than the Moon, 2,159 miles':D(23)<MOON<D(24),
'roll 25 is smaller and roll 26 bigger than Earth, 7,918 miles':D(25)<EARTH<D(26),
'at roll 26 its full shadow still covers all of Earth from 500,000 miles away':core(D(26),500000*MI)>EARTH,
'labels: Everest 29,032 ft, space starts 62 miles up, station about 260 miles up, Moon 2,159 and Earth 7,918 miles wide':EVEREST==29032 and round(KARMAN/MI)==62 and round(ISS/MI,-1)==260 and round(MOON/MI)==2159 and round(EARTH/MI)==7918,
'counter text':[show(1),show(3),show(13),show(15),show(19),show(24),show(26)]==['2 ft','8 ft','1.6 miles','6.2 miles','99 miles','3,178 miles','12,710 miles']}
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    print({n:show(n) for n in range(27)});raise SystemExit(not all(F.values()))
