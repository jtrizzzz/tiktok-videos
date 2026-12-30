"""Every time you open the fridge it gets ten times bigger inside: the inside is 2 ft deep, then 20, 200 and 2,000 ft.
The door, the kitchen and everything outside stay the same size, and so does the milk in the door.
Sources: Wikipedia, Chicken egg sizes (a large egg is about 57 mm long and 44 mm wide, the model in world.egg);
Walmart and Dick's listings: beach balls sold at 13, 20 and 24 inches; Wikipedia, Skyscraper: modern sources call a building
of at least 150 m a skyscraper. The ketchup bottle, our house and the fridge are the measured models in world.py."""
IN=.0254;FT=.3048
K=[1,10,100,1000]                          # how many times bigger the inside is before any opening, then after open 1, 2, 3
DEPTH0=2*FT                                # metres: the inside of the fridge, door seal to back wall (world.FD)
DEPTH=[DEPTH0*k for k in K]
FEET=[round(d/FT) for d in DEPTH]
EGG=(.057,.044)                            # metres, a large egg: length, width (world.egg)
BEACH=(13*IN,24*IN)                        # common beach ball sizes
KETCHUP=.205                               # metres, the squeeze bottle's height (world.ketchup)
HOUSE=9.1                                  # metres, ridge of a two-storey house like ours
SKY=150                                    # metres, the usual lowest height for a skyscraper
F={'the depths are 2, 20, 200 and 2,000 feet':FEET==[2,20,200,2000],
'each opening makes the inside ten times bigger':all(K[i+1]==10*K[i] for i in range(3)),
'hook: two thousand feet deep':FEET[3]==2000,
'open 1: eggs ten times bigger are beach-ball sized':BEACH[0]<=EGG[1]*10<=BEACH[1] and BEACH[0]<=EGG[0]*10<=BEACH[1],
'open 2: the ketchup is taller than our house':KETCHUP*100>HOUSE,
'open 3: the ketchup is skyscraper tall':KETCHUP*1000>=SKY,
'on screen: the ketchup is 67 ft tall at open 2':round(KETCHUP*100/FT)==67,
'on screen: 2,000 feet is over a third of a mile':2000/5280>1/3}
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    raise SystemExit(not all(F.values()))
