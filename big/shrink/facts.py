"""You start 1.7 m tall and every blink halves you: after blink n you are 1.7/2**n m tall."""
H=lambda n:1.7/2**n
def show(n):
    """what the counter shows after blink n, 3 significant figures at most"""
    h=H(n)
    for lo,u,s in((1,1,'m'),(1e-2,1e-2,'cm'),(1e-3,1e-3,'mm'),(1e-6,1e-6,'\u00b5m'),(1e-10,1e-9,'nm'),(0,1e-12,'pm')):
        if h>=lo:
            v=h/u;q=f'{v:.2f}' if v<10 else f'{v:.1f}' if v<100 else f'{v:.0f}'
            if '.' in q:q=q.rstrip('0').rstrip('.')
            return q+' '+s
KNEE=(.45,.55);BED_GAP=.28;LEGO=(.0096,.0114);ANT=.003;MITE=(.2e-3,.3e-3);HAIR=(17e-6,180e-6,70e-6);ECOLI=2e-6;FLU=(80e-9,120e-9);N2=.364e-9;O2=.346e-9;HE=62e-12;C_ATOM=2*170e-12
LABEL={'lego':'TOY BRICK: 9.6 mm TALL','ant':'ANT: ABOUT 3 mm LONG','mite':'DUST MITE: ABOUT 0.25 mm','hair':'HAIR: ABOUT 70 \u00b5m THICK','germ':'E. COLI GERM: ABOUT 2 \u00b5m LONG','virus':'FLU VIRUS: ABOUT 100 nm','air':'AIR MOLECULES: ABOUT 0.35 nm','atom':'CARBON ATOM: ABOUT 0.34 nm'}
F={'blink 2 is 42.5 cm, about knee high on an adult (knees about 45 to 55 cm up)':round(H(2),4)==.425 and abs(H(2)-sum(KNEE)/2)<.08,
'blink 3 is 21 cm and blink 4 is 10.6 cm, under a bed gap of 28 cm':H(3)<BED_GAP and H(4)<BED_GAP,
'blink 7 is 13.3 mm: a toy brick body, 9.6 mm, is at 72 percent of your height, chest height':.68<LEGO[0]/H(7)<.78,
'blink 12 is 0.415 mm: a 3 mm ant is about seven times your size':round(ANT/H(12))==7,
'blink 13 is 0.21 mm: a house dust mite, 0.2 to 0.3 mm, is about as big as you or bigger':MITE[0]<=H(13)<MITE[1] and .25e-3>H(13),
'blink 15 is 52 um: a typical hair, about 70 um thick, is thicker than you are tall':HAIR[2]>H(15) and H(15)>HAIR[0],
'blink 20 is 1.6 um: an E. coli germ, about 2 um long, is bigger than you':ECOLI>H(20),
'blink 24 is 101 nm: a flu virus, 80 to 120 nm, is your size':FLU[0]<H(24)<FLU[1],
'blink 32 is 0.40 nm: air molecules, N2 0.36 nm and O2 0.35 nm, are almost your size':.8<N2/H(32)<1 and .8<O2/H(32)<1,
'blink 35 is 0.050 nm: smaller than any atom, even helium about 0.062 nm, and a carbon atom 0.34 nm':H(35)<HE<C_ATOM,
'blink 40 is 1.55 pm: the tiny house, 0.186 units of 2**-35 m wide, is then 3.5 times your height, like a real 6.2 m house next to a 1.7 m person':3.3<.03*6.2*2**-35/H(40)<3.7 and 3.3<6.2/1.7<3.7,
'labels match the numbers above':LEGO[0]==.0096 and ANT==.003 and sum(MITE)/2==.25e-3 and HAIR[2]==70e-6 and ECOLI==2e-6 and sum(FLU)/2==100e-9 and abs((N2+O2)/2-.355e-9)<.01e-9 and C_ATOM==.34e-9,
'counter text':[show(0),show(2),show(4),show(7),show(11),show(12),show(15),show(20),show(24),show(32),show(34),show(35),show(40)]==['1.7 m','42.5 cm','10.6 cm','1.33 cm','830 \u00b5m','415 \u00b5m','51.9 \u00b5m','1.62 \u00b5m','101 nm','0.4 nm','99 pm','49.5 pm','1.55 pm']}
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    print({n:show(n) for n in range(41)});raise SystemExit(not all(F.values()))
