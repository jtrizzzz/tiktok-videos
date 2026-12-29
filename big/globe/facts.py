"""You stand on the front walk on a snowy morning with one inch of snow. Every flip of the snow globe makes the snow ten times deeper:
1, then 10, then 100, then 1,000 inches, and you always stand on top of it.
Sources: Wikipedia, Tamarack, California: 'a snow depth in March of 451 inches (11,500 mm)', 'the greatest snow depth ever recorded'
at the station; Christopher C. Burt, Weather Underground, 2012: Tamarack's 451 in, March 1911, is 'the greatest snow depth ever
measured anywhere in North America'; the world record is 465.4 in on Mt. Ibuki, Japan, 1927.
The church steeple's height is the measured top of the model in world.py (church returns it)."""
IN=.0254;FT=.3048
INCH=[1,10,100,1000]                      # snow depth in inches before any flip, then after flip 1, 2, 3
DEPTH=[i*IN for i in INCH]                # metres
US_RECORD=451                             # inches, Tamarack, California, March 1911
WORLD=465.4                               # inches, Mt Ibuki, Japan, 1927
STEEPLE=39.1                              # metres, top of the cross (world.church)
EYE=1.42                                  # metres: your eye above your soles (plan.EYE)
CAR=1.46                                  # metres: the car roof (ladder's car model)
LAMP=4.66                                 # metres: top of a street lamp (world.lampost)
HOUSE=5.4+2.6+.12                         # metres: ridge of a house (world.street)
F={'the depths are 1, 10, 100, 1,000 inches':INCH==[1,10,100,1000],
'each flip makes the snow ten times deeper':all(INCH[i+1]==10*INCH[i] for i in range(3)),
'1,000 inches is 83 feet (hook line: eighty-three feet)':int(1000*IN/FT)==83,
'100 inches is over 8 feet':100*IN/FT>8,
'at 100 inches the car is buried, the street lamps still stick out':DEPTH[2]>CAR and DEPTH[2]<LAMP,
'at 10 inches the car is not buried':DEPTH[1]<CAR,
'at 1,000 inches every house is buried':DEPTH[3]>HOUSE,
'at 1,000 inches the steeple still sticks out':DEPTH[3]<STEEPLE-5,
'1,000 inches is more than twice the US record and the world record':1000>2*US_RECORD and 1000>2*WORLD}
F['on screen: 100 inches is over 8 feet']=100*IN/FT>8 and 100*IN/FT<9
F['on screen: the US record is 451 inches, 1911']=US_RECORD==451
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    raise SystemExit(not all(F.values()))
