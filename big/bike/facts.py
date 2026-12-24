"""Pedal n rides at 5 * 2**(n-1) mph."""
V=lambda n:5*2**(n-1);C=299792.458/1.609344*3600
F={'5, 80, 160, 320 mph':[V(1),V(5),V(6),V(7)]==[5,80,160,320],'pedal 7 beats a jet at takeoff, about 180 mph':V(7)>180,
'pedal 8 is under and pedal 9 is over the speed of sound, 767 mph':V(8)<767<V(9)==1280,'pedal 13 is under and pedal 14 is over escape speed, 25,020 mph':V(13)<25020<V(14)==40960,
'pedal 27 is half the speed of light':abs(V(27)/C-.5)<.001,'pedal 28 would be just over the speed of light':1<V(28)/C<1.001,'light speed is 670,616,629 mph':round(C)==670616629}
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    print({n:f'{V(n):,}' for n in(1,5,6,7,9,11,14,18,23,27,28)});raise SystemExit(not all(F.values()))
