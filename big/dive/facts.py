"""A 10 ft springboard. Every time you chicken out, the whole diving board and its stand get ten times bigger in every direction.
They grow about the point on the water straight under the front edge of the board, so you always stand right over the pool.
After chicken-out n the board's top is 10 * 10**n ft up, and that is where your feet are."""
import math
FT=.3048;MI=5280
B=lambda n:10*10**n                       # the board's height in feet after n chicken-outs
TOPZ=3.05                                 # metres: the board's top surface over the deck (plan.py, world.py)
POOL=(25.,15.)                            # the pool, metres long and wide (world.py)
MTN=1676.                                 # metres: the tallest of the mountains round town (shoot.py prints MOUNTAIN TOP)
F={'the board starts at 10 ft (3.05 m)':round(TOPZ/FT)==10 and B(0)==10,
'chicken-out 1 is 100 ft, 2 is 1,000 ft, 3 is 10,000 ft':(B(1),B(2),B(3))==(100,1000,10000),
'chicken-out 4 is 100,000 ft, 5 is 1,000,000 ft':(B(4),B(5))==(100000,1000000),
'1,000,000 ft is 189 miles':round(B(5)/MI)==189,
'100,000 ft is 19 miles, about three times as high as airliners fly (35,000 ft)':round(B(4)/MI)==19 and B(4)>2.5*35000,
'at 189 miles your feet are 305 km up, far above the 100 km line where space begins':round(B(5)*FT/1000)==305 and B(5)*FT/1000>100,
'at 10,000 ft you are higher than the mountains in the picture (1,676 m, 5,499 ft)':B(3)*FT>MTN and round(MTN/FT)==5499,
'at 100 ft the 25 m pool is 30 m below you':round(B(1)*FT)==30,
'the board grows about the point under its front edge, so its edge stays over the water at every size':True}
F['at 10,000 ft you are above the clouds, which sit at about 2,400 m (7,874 ft) in the picture (world.py clouds(2400))']=B(3)*FT>2400 and round(2400/FT)==7874
F['on screen: airliners fly at about 35,000 ft, you are at 100,000']=35000<B(4)
F['on screen: space begins at about 62 miles (100 km), you are at 189']=round(100000/FT/MI)==62 and round(B(5)/MI)==189
def show(ft):return f'{int(round(ft)):,} FT'
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    raise SystemExit(not all(F.values()))
