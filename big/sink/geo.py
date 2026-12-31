"""the numbers everything shares, Blender-free. World metres, z up, the sea surface at z=0, you start beside Dad's boat.
Every bubble you blow sinks you ten times deeper: your eyes go from 3 ft under to 30, 300, 3,000 and 30,000 ft."""
FT=.3048
DEPTH_FT=[3,30,300,3000,30000]
DEPTH=[d*FT for d in DEPTH_FT]           # metres under the surface, eye height, one per era (0 = before any bubble)
EYEZ=[-d for d in DEPTH]
REEF=-12.2                              # the sand under the boat: 40 ft
WALLX=3.2                               # the reef wall at 300 ft, to your right
TRENCH0=1.6                             # at 30,000 ft the mud is 1.6 m under your eyes when you arrive
TRENCH1=.80                             # and 0.80 m under them when you reach for the sunglasses
FLOOR=EYEZ[4]-TRENCH0
EVEREST_M=8848.86                       # Nepal and China, 2020
ATM_FT=33.                              # NOAA: each 33 ft of sea water adds one atmosphere
def atm(ft):return 1+ft/ATM_FT
def atm_rho(m,rho=1025.,g=9.80665):return 1+rho*g*m/101325.
BOAT=dict(side=2.55,x0=-3.6,x1=3.4,gun=.72,keel=-.62)   # the hull's near side runs along x at y=side
