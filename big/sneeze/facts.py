"""You start 5 ft tall in the back yard. Every sneeze makes you ten times smaller in every direction.
After sneeze n you are 60 / 10**n inches tall. Your eye is at 1.42 m when you are 5 ft (world.py, plan.EYE).
Sources: dandelion pollen 21-25 um (PalDat, Taraxacum officinale); black garden ant workers 3-5 mm long (Wikipedia, Lasius niger);
table salt grains 0.2-0.6 mm across (Morton data, via scaleofuniverse.com)."""
IN=.0254;FT=.3048
Hn=lambda n:60/10**n                       # your height in inches after n sneezes
EYE=1.42                                   # metres, your eye at 5 ft
POLLEN=(21e-6,25e-6);ANT=(3e-3,5e-3);SALT=(.2e-3,.6e-3)
ANT_M=4.0e-3                               # the ant in the picture is 4 mm long (world.py ant())
POLLEN_M=23e-6                             # the pollen grains in the picture are 23 um across (world.py pollen())
DROP_M=2.0e-3                              # the sprinkler drop in the picture is 2 mm across (world.py drop())
DANDE=.22                                  # metres: the top of the dandelion flower next to you (world.py)
BLADE=(.046,.095)                          # metres: the grass blades near you are 4.6 to 9.5 cm tall (world.py)
F={'you start 5 ft tall, 60 inches':Hn(0)==60 and abs(Hn(0)*IN-5*FT)<1e-9,
'sneeze 1 makes you 6 in, 2 makes 0.6 in, 3 makes 0.06 in, 4 makes 0.006 in':[round(Hn(n),6) for n in(1,2,3,4)]==[6,.6,.06,.006],
'at 6 inches (15.2 cm) the 22 cm dandelion is taller than you':Hn(1)*IN<DANDE,
'at 0.6 inches (15 mm) the 4.6 to 9.5 cm grass blades are 3 to 6 times your height, a forest':Hn(2)*IN*3<BLADE[0] and BLADE[1]<Hn(2)*IN*6.3,
'at 0.06 inches (1.5 mm) you are smaller than a 3 to 5 mm garden ant, and the 4 mm ant in the picture is 2.6 times your height':Hn(3)*IN<ANT[0] and ANT[0]<=ANT_M<=ANT[1] and round(ANT_M/(Hn(3)*IN),1)==2.6,
'at 0.006 inches (152 um) you are smaller than a 0.2 to 0.6 mm grain of salt':Hn(4)*IN<SALT[0] and round(Hn(4)*IN*1e6)==152,
'the 23 um pollen grains are about a sixth of your height then, the size of a soccer ball to a 5 ft person':POLLEN[0]<=POLLEN_M<=POLLEN[1] and 8.0<POLLEN_M/(Hn(4)*IN)*60<10.0,
'the 2 mm sprinkler drop is 13 times your height then':round(DROP_M/(Hn(4)*IN))==13}
F['on screen: garden ants are 0.12 to 0.2 in long']=(round(ANT[0]/IN,2),round(ANT[1]/IN,1))==(.12,.2)
F['on screen: a grain of salt is 0.008 to 0.024 in']=(round(SALT[0]/IN,3),round(SALT[1]/IN,3))==(.008,.024)
def show(inch):
    import math
    if inch>=11.995:f=int(inch//12);i=round(inch-12*f);return f'{f} FT {i} IN' if i else f'{f} FT'
    if inch>=.995:return f'{inch:.1f}'.rstrip('0').rstrip('.')+' IN'
    d=1-int(math.floor(math.log10(inch)));return f'{inch:.{d}f}'.rstrip('0').rstrip('.')+' IN'
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    for x in(60,30,12,6,3.3,1,.6,.25,.06,.02,.006):print(x,show(x))
    raise SystemExit(not all(F.values()))
