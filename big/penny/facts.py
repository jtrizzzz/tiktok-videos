"""Real sizes. One cent coin: 19.05 mm wide, 1.52 mm thick, 2.5 g. Day n has 2**(n-1) coins, stacked in square rows."""
D,H,G=.01905,.00152,2.5
n=lambda d:2**(d-1);side=lambda d:(n(d)*D*D*H)**(1/3);usd=lambda d:n(d)/100
V=n(87)*D*D*H,n(93)*D*D*H
F={'day 10 is $5.12':usd(10)==5.12,'day 20 is $5,242.88':usd(20)==5242.88,'day 20 weighs about 1,311 kg':1310<n(20)*G/1000<1312,
'day 28 first over a million':usd(27)<1e6<usd(28),'day 30 over 5 million, cube 6.7 m':5.3e6<usd(30)<5.4e6 and 6.6<side(30)<6.7,
'day 40 cube 67 m, over 20 floors of 3.2 m':66<side(40)<68 and side(40)>64,'day 50 cube 677 m, over 541 m One World Trade Center':side(50)>541,
'day 62 first taller than Everest 8849 m':side(61)<8849<side(62),'day 87 first more volume than the Moon 2.196e19 m3 and wider':n(86)*D*D*H<2.196e19<V[0] and side(87)>3474.8e3,
'day 93 more volume than Earth 1.083e21 and wider':V[1]>1.083e21 and side(92)<12742e3<side(93)}
F.update({'day 20 is 2,890 pounds':round(n(20)*G/453.59237,-1)==2890,'day 40 is 220 feet':round(side(40)/.3048)==220,'541.3 m is 1,776 ft and 8848.86 m is 29,032 ft':round(541.3/.3048)==1776 and round(8848.86/.3048)==29032})
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    for d in(10,20,21,30,40,50,62,87,93):print(d,n(d),usd(d),round(side(d),3))
    raise SystemExit(not all(F.values()))
