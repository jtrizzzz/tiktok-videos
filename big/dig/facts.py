"""Every number shown. Dig n goes 2**n feet deep."""
D=lambda n:2**n;FT=.3048;R=6371.0  # km
km=lambda n:D(n)*FT/1000
F={'dig 14 is past the deepest mine, about 4.0 km':km(14)>4.0>km(13),'dig 16 is past the deepest hole ever drilled, 12.262 km':km(16)>12.262>km(15)-3,
'dig 16 or 15 is first past it':km(15)<12.262<km(16),'dig 23 still in the mantle, core starts at 2891 km':km(23)<2891,'dig 24 is in the core, before the centre':2891<km(24)<R,
'dig 25 is past the centre, not out yet':R<km(25)<2*R,'dig 26 is past the far side':km(26)>2*R}
F['Earth is 7,918 miles wide, 41,807,040 ft']=round(2*R/1.609344)==7918 and 7918*5280==41807040
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    for n in(5,7,9,10,14,16,18,22,24,25,26):print(n,f'{D(n):,} ft',round(km(n),2),'km',round(km(n)/1.609344),'mi')
    raise SystemExit(not all(F.values()))
