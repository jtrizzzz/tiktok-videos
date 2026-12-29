"""You stand in the back yard on the day Dad plants a baby red oak, in 2026. Every knock on the old tree skips ten times more years
than the knock before: 1, then 10, then 100, then 1,000.
Sources: Iowa State University Extension, red oak: 'sometimes maintaining a rate of 2 feet per year especially when young';
Woodland Trust: oak 'can live for over 1,000 years'; NPS: 'White oaks routinely live over 300 years'.
The heights of the oak in each year are the measured tops of the models in world.py (tree2, measured with /tmp meas script, rounded)."""
FT=.3048
SKIP=[1,10,100,1000]                       # years skipped by knock 1, 2, 3, 4
Y0=2026
YEAR=[Y0+sum(SKIP[:n]) for n in range(5)]
OAK=[1.26,1.51,4.63,20.2,27.0]               # metres: Dad's oak in 2026, 2027, 2037, 2137, 3137 (world.py)
DAD=1.77                                   # metres: Dad's height (world.py dad)
RATE=2*FT                                  # metres a year: the fastest a young red oak grows (Iowa State)
LIFE=1000                                  # some oaks live over 1,000 years (Woodland Trust)
age=lambda n:YEAR[n]-Y0
F={'the years are 2026, 2027, 2037, 2137, 3137':YEAR==[2026,2027,2037,2137,3137],
'each knock skips ten times the years of the one before':all(SKIP[i+1]==10*SKIP[i] for i in range(3)),
'the baby oak is about 4 ft when Dad plants it':round(OAK[0]/FT)==4,
'it never grows faster than 2 ft a year':all((OAK[n]-OAK[0])/age(n)<=RATE for n in range(1,5)),
'in 2037 it is taller than Dad':OAK[2]>DAD*2,
'it keeps growing taller every time':all(OAK[i+1]>OAK[i] for i in range(4)),
'by 3137 it is 1,111 years old, older than 1,000: some oaks live that long':age(4)==1111 and age(4)>LIFE,
'Dad, and anyone alive in 2026, is long gone by 2137 (111 years later)':age(3)>110}
F['on screen: young red oaks can grow 2 ft a year']=RATE==2*FT
F['on screen: some oaks live over 1,000 years']=LIFE==1000
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    raise SystemExit(not all(F.values()))
