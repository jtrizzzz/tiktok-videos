"""After bend n the slide is 10 * 2**n feet long."""
L=lambda n:10*2**n;MI=5280;EARTH=24901
mi=lambda n:L(n)/MI
F={'starts 10 ft, bend 1 is 20 ft':L(0)==10 and L(1)==20,'bend 4 is 160 ft, bend 7 is 1,280 ft':L(4)==160 and L(7)==1280,
'bend 10 is 10,240 ft, about 1.9 miles':L(10)==10240 and round(mi(10),1)==1.9,'bend 13 is 81,920 ft, about 15.5 miles':L(13)==81920 and round(mi(13),1)==15.5,
'bend 18 is about 496 miles':round(mi(18))==496,'bend 21 is almost four thousand miles, 3,972':3900<mi(21)<4000 and round(mi(21))==3972,
'bend 22 is about 7,944 miles':round(mi(22))==7944,'bend 24 is about 31,775 miles, thirty-one thousand':31000<mi(24)<32000 and round(mi(24))==31775,
'Earth is 24,901 miles round: bend 23 is shorter, bend 24 is longer':mi(23)<EARTH<mi(24)}
def show(n):
    """counter text after bend n"""
    if L(n)<MI:return f'{L(n):,} FT'
    m=mi(n);return f'{m:.1f} MI' if m<100 else f'{round(m):,} MI'
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    print({n:show(n) for n in range(25)});raise SystemExit(not all(F.values()))
