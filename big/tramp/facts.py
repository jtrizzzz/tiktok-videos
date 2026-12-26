"""Bounce n goes 10**(n-1) feet up."""
H=lambda n:10**(n-1);MI=5280;KARMAN=100/1.609344
F={'bounce 1 is one foot, bounce 2 ten feet':(H(1),H(2))==(1,10),'bounce 3 is a hundred feet, 4 a thousand, 5 ten thousand':(H(3),H(4),H(5))==(100,1000,10000),
'bounce 6 is a hundred thousand feet, 18.9 miles':H(6)==100000 and round(H(6)/MI,1)==18.9,'bounce 7 is a million feet, 189 miles':H(7)==1000000 and round(H(7)/MI)==189,
'space starts about 62 miles up (100 km): bounce 6 is under it, bounce 7 is over':H(6)/MI<KARMAN<H(7)/MI and round(KARMAN)==62,
'bounce 6 is far above airliners, about 35,000 ft':H(6)>2*35000}
show=lambda ft:f'{int(round(ft)):,} FT'
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    raise SystemExit(not all(F.values()))
