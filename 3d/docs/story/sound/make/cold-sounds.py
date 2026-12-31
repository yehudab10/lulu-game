# the sounds of chapter 7 but for 7.4 (slide-sounds.py), straight from its page (docs/next/home/cold.md).   python cold-sounds.py <out folder> [name …]
import sys; from importlib import import_module; from soundkit import *; import soundkit as K; out,loop=K.out,K.loop
A=sys.argv; sys.argv=['x']; Q=import_module('slide-sounds'); wood,bubbles,drag=Q.wood,Q.bubbles,Q.drag; sys.argv=A; rms=lambda x:np.sqrt(np.mean(x**2))
soft=lambda:[lib(f'slippers-{i}') for i in(1,2,3)]+[lib(f'soup-step-{i}') for i in(1,2,3)]
def rumble(t,lo,hi,shape): q=np.linspace(0,1,s(t)); n=band(R.standard_normal(len(q)),lo,hi); return n/rms(n)*shape(q)
# ── 7.1 ──
def come():      # a dozen people in slippers, down the stairs, in a hurry, nearer and nearer, and there they are
    L=4.; X=np.zeros(s(L+.6)); st=soft()
    for p in range(12):
        t=R.uniform(0,1.4); d=R.uniform(.24,.36); k=R.uniform(.8,1.25); end=L-R.uniform(0,.6); j=p
        while t<end: q=t/L; y=low(pitch(st[j%6],k*R.uniform(.95,1.05)),900+6500*q*q); put(X,y,t,R.uniform(.7,1.)*10**((-24*(1-q)**1.3)/20)); put(X,ring([330*k,500*k],[.025,.018],[1.,.5],.15),t+.03,.18*q); t+=d*R.uniform(.9,1.1); j+=1
    out('slippers-come',room(high(X,220),.5,.25,300,3000),-6,.15,64)
def crumb():      # as big as a couch, soft, fourteen floors down
    X=np.zeros(s(1.)); put(X,ring([268,392,545],[.09,.06,.035],[1.,.7,.35],.5),0); put(X,rumble(.35,260,1100,lambda q:(1-q)**2.5),0,.35); out('crumb-lands',room(low(X,1500),.9,.5,270,1300,pre=.05),-10,.2)
def above():      # KNOCK. From overhead, on a ceiling one lives under; then the plaster
    X=np.zeros(s(2.)); put(X,ring([252,378,561,840],[.16,.12,.07,.03],[1.,.9,.6,.3],.9),0); put(X,click(.008,300,2600),0,1.1); put(X,rumble(.5,240,700,lambda q:(1-q)**2),.01,.30)
    for _ in range(70): put(X,click(.002,1500*R.uniform(.7,1.3),6500),.12+1.3*R.random()**1.8,.14+.55*R.random()**3)
    out('knock-above',room(X,.7,.3,260,3000),-2,.3,64)
def blink():      # a lid as big as an awning
    for i,k in enumerate((1.,.9)): out(f'eye-blink-{i+1}',np.r_[rumble(.16,380*k,1500*k,lambda q:np.sin(np.pi*q)**1.2),np.zeros(s(.05)),rumble(.20,300*k,1200*k,lambda q:np.sin(np.pi*q)**1.2)*.7],-15,.03)
# ── 7.2 ──
def rolls():      # folding chairs, a cake stand, a piano, everything on casters goes to one wall
    for i,t in enumerate((1.6,1.6)):
        X=np.zeros(s(t)); put(X,drag(t,300,1500,29),0,.18); q=np.linspace(0,1,s(t)); v=np.clip(np.sin(np.pi*q**1.3),0,1)
        for c in range(5):      # casters
            n=R.uniform(0,.1); f=R.uniform(420,980)
            while n<t*.95: g=float(np.interp(n/t,q,v)); put(X,ring([f,f*1.62],[.008,.006],[1.,.5],.04),n,.25*g); n+=R.uniform(.022,.045)/(.35+g)
        for c in('chair-out','chair-under'): put(X,cut(pitch(lib(c),R.uniform(.9,1.2)),0,.6,.02,.2),R.uniform(.05,.5)*t,.3)
        out(f'room-rolls-{i+1}',room(X,.35,.15,300,3500),-7,.1)
def bunch():      # twelve pairs of slippers from wall to wall, 1.6 s, eight small steps: the first time each for themselves, the second nearly, the third time all together
    st=soft(); P=[(R.uniform(.85,1.2),R.uniform(-1,1),R.uniform(.5,1.)) for _ in range(12)]
    for i,loose in enumerate((.105,.045,.010)):
        X=np.zeros(s(2.1))
        for p,(k,d,g) in enumerate(P):
            for j in range(8): a=max(0,.06+.19*j+loose*(d+R.uniform(-.5,.5))); y=st[(p+j)%6]; put(X,pitch(y,k),a,g*(.6+.4*np.sin(np.pi*(j+.5)/8))); put(X,ring([330*k,520*k],[.02,.014],[1.,.5],.12),a+.02,.16*g)
        out(f'slippers-bunch-{i+1}',room(high(X,230),.35,.15,300,3500),-7,.1)
def lands():      # … and is there: chairs, twelve people in a bunch, and the piano gives a chord
    X=np.zeros(s(2.2)); [put(X,wood(k,1.5),a,g) for k,a,g in((.9,0,1.),(1.1,.05,.7),(.8,.11,.6),(1.25,.17,.35))]; put(X,click(.008,350,2600),0,.7)
    for m,g in((50,.5),(55,.7),(59,.6),(62,.8),(65,.6),(69,.4)):      # wire that's been shaken, not played: all at once, a little out of tune
        f0=440*2**((m-69)/12)*R.uniform(.996,1.004); put(X,ring([f0*h*(1+.0004*h*h) for h in range(1,9)],[1.1/h**.6 for h in range(1,9)],[.35 if h==1 else 1./h**.9 for h in range(1,9)],1.8),.02+.01*R.random(),.22*g)
    out('room-lands',room(X,.5,.2,280,4000),-4,.35,64)
def air():      # the room drops by a hand's breadth; for a moment all the cups are in the air
    X=np.zeros(s(1.7)); put(X,wood(.85,2.4),0,1.); put(X,rumble(.3,250,800,lambda q:(1-q)**2),0,.3); c=[lib('cup'),lib('bowl'),lib('spoon-3')]
    for i in range(16): put(X,cut(pitch(c[i%3],R.uniform(.9,1.5)),0,.14,.001,.1),.46+.35*R.random()**1.6,R.uniform(.2,.55))
    out('cups-in-air',room(X,.4,.2,280,5000),-4,.15); X=np.zeros(s(1.2)); put(X,drag(.55,260,1100,15),0,.30); put(X,wood(.8,2.6),.52,1.); put(X,click(.01,300,2000),.52,.8); put(X,wood(1.1,1.4),.60,.3); out('room-turns',room(X,.5,.2,270,3000),-4,.15)
def gale():
    X=np.zeros(s(1.9))
    for lo,hi,g in((280,620,1.),(600,1300,.6),(1500,4200,.18)): put(X,rumble(1.8,lo,hi,lambda q:np.minimum(1,q/.12)*(1-q)**1.3*(1+.3*np.sin(2*np.pi*2.7*q+lo))),0,g)
    put(X,cut(pitch(lib('sheet'),.8),0,.6,.01,.3),.12,1.8); out('gale-crumb',X,-6,.2); X=np.zeros(s(.9)); put(X,drag(.22,300,1600,11),0,.35); put(X,wood(.8,2.),.20,1.); put(X,wood(1.2,1.2),.27,.4); c=lib('cup'); [put(X,cut(pitch(c,R.uniform(1.,1.4)),0,.1,.001,.07),.24+.05*i,.25) for i in range(5)]; out('floor-jerks',room(X,.35,.18,280,4200),-5,.1)
# ── 7.3 ──
def bowling():      # like a bowling ball in the apartment overhead: rolls all the way across, and doesn't hit anything
    L=3.8; q=np.linspace(0,1,s(L)); x=rumble(L,245,560,lambda q:np.sin(np.pi*q**.85)**.8); t=q*L; x*=.7+.3*np.sin(2*np.pi*np.cumsum(6.5-2.2*q)/SR); X=np.zeros(s(L+.2)); put(X,x,0,.6)
    for k in range(17): put(X,wood(R.uniform(.78,.9),1.8),k*L/17+.03*R.random(),.5*np.sin(np.pi*(k+.5)/17))      # over the joints of the boards
    out('rumble-above',room(low(X,1100),.8,.3,250,1000),-7,.4,64)
def leaves():      # the sea goes home, as out of a bathtub: a pull, gurgling, no hurry; the last of it swallows
    L=7.; X=np.zeros(s(L+.6)); b=bubbles(L,700,300,2200); q=np.linspace(0,1,len(b)); put(X,b*(1-.75*q),0,.7); n=rumble(L,350,2200,lambda q:.8*(1-q)**1.2); put(X,n,0,.10)
    for i in range(15): t=.6+i*.40+R.uniform(-.1,.1); f=R.uniform(300,460)*(1+.02*i); d=R.uniform(.16,.34); z=np.arange(s(d))/SR; g=np.sin(2*np.pi*np.cumsum(f*(1+.55*(z/d)))/SR+1.4*np.sin(2*np.pi*R.uniform(16,27)*z))*np.hanning(len(z)); put(X,g,t,.24+.02*i)      # glug
    for j,t in enumerate((6.55,6.85)): z=np.arange(s(.2))/SR; put(X,np.sin(2*np.pi*np.cumsum(520+900*(z/.2)**2)/SR)*np.hanning(len(z)),t,.5-.2*j)
    out('sea-leaves',room(X,.5,.15,300,3000),-8,.3,64)
def bow():      # it comes undone, and lies down along the avenue, softly, cars and all
    L=3.6; X=np.zeros(s(L+.8)); put(X,cut(pitch(lib('sheet'),.6),0,.9,.05,.4),.05,.35); put(X,rumble(2.9,270,900,lambda q:q**1.2*(1-q)**.5*1.6),.1,.22); put(X,pitch(lib('creak-1'),.5),.25,.35)
    for i in range(11): t=1.1+1.9*(i/10)**.8; put(X,low(wood(R.uniform(.8,1.),2.),1100),t,.25+.35*i/10); put(X,ring([1700*R.uniform(.9,1.1)],[.04],[1.],.15),t+.03,.05)
    put(X,rumble(.7,255,700,lambda q:(1-q)**2),3.0,.5); out('bow-lies-down',room(X,.8,.3,265,2200,pre=.03),-7,.4,64)
def houses():      # houses that slide into one another, down there: two, three, a block with its laundry; and one that stops at a finger
    for i,n in enumerate((2,3,6)):
        X=np.zeros(s(.5+.13*n)); t=0
        for j in range(n): put(X,wood(R.uniform(.95,1.35),1.3),t,.95-.08*j); put(X,click(.004,500,3000),t,.35); t+=R.uniform(.07,.14)
        out(f'houses-bump-{i+1}',room(X,.5,.22,300,3000),-7-i%2,.12)
    for i,k in enumerate((1.,1.1)): X=np.zeros(s(.35)); put(X,drag(.12,420*k,1700,40)*np.linspace(1,0,s(.12)),0,.15); put(X,ring([470*k,760*k,1220*k],[.020,.014,.008],[1.,.6,.3],.12),.10,.7); out(f'finger-stops-{i+1}',X,-15,.05)
# ── 7.5 ──
G=196.; NOTES=[(1.5,2),(2,2.5),(1,1.5),(2.25,3),(2.5,10/3),(3,4)]      # times G: D+G, G+B, the buses G+D, A+D, B+E, D+G. Five notes that go with each other in every order (G A B D E)
def horn(f,t,k):      # one horn of a car: a reed that needs a moment, bright (as near-horn-1: the third partial is the loudest)
    T=np.arange(s(t))/SR; q=2*np.pi*np.cumsum(f*(1-.018*np.exp(-T/.03)))/SR; x=sum(10**(d/20)*np.sin(h*q+h*h*.7)*(k if h>3 else 1.) for h,d in zip(range(1,11),(-2,-2,0,-5,-6,-11,-13,-17,-20,-24)) if f*h<9000); n=s(.018); m=s(.07); e=np.ones(len(x)); e[:n]=np.linspace(0,1,n); e[-m:]*=np.linspace(1,0,m)**1.5; return x*e
def row_loop(i,L=8.):      # one row, honking as hard as it can: ten cars, each of them long, short, long, on a circle of 8 s
    X=np.zeros(s(L))
    for c in range(10):
        k=2**(R.uniform(-9,9)/1200); br=R.uniform(.45,1.1); at=R.uniform(0,L); end=at+L-.15; g=R.uniform(.6,1.)
        while at<end-.3:
            t=min(R.choice([.35,.5,1.1,1.7,2.4]),end-at)
            for r in NOTES[i]: ring_put(X,horn(G*r*k,t,br),at,g)
            at+=t+R.uniform(.06,.22)
    n=np.random.default_rng(i+40); h=n.standard_normal(s(.5))*np.exp(-np.arange(s(.5))/SR*11); h=band(h,300,3000); h/=np.sqrt((h**2).sum()); wet=np.fft.irfft(np.fft.rfft(X)*np.fft.rfft(np.r_[h,np.zeros(len(X)-len(h))]),len(X)); X=X+.35*wet; return high(np.r_[X,X],170)[len(X):]
def horns300():      # six layers of the same length: start them together, open them one after the other
    L=[row_loop(i) for i in range(6)]; L=[x/rms(band(x,300,5000)) for x in L]; a=abs(sum(L)).max()
    for i,x in enumerate(L): loop(f'horns-row-{i+1}',x,-2.5,64,to=a)      # (all six at full volume: peak -2.5)
    for i in range(6):      # … and the row itself, coming up from below: 2.4 s, there at 1.9
        X=np.zeros(s(2.6)); at=0.
        for c in range(7):
            t=R.uniform(.22,.6); y=sum(horn(G*r*2**(R.uniform(-9,9)/1200),t,.8) for r in NOTES[i]); q=at/2.; put(X,low(y,1300+6000*q**1.5),at,.16+.84*q**1.6); at+=R.uniform(.24,.32)
        out(f'row-comes-{i+1}',room(X,.7,.3,300,3000),-9,.3)
    X=np.zeros(s(2.4)); [put(X,horn(G*r*2**(R.uniform(-9,9)/1200),.30+R.uniform(0,.05),.8),0,.12) for v in NOTES for r in v for _ in range(3)]; X[s(.36):]=0; x=room(X,1.5,.5,280,2600,pre=.03); x[:s(.02)]*=np.linspace(0,1,s(.02)); out('horns-stop',x,-3.5,.6,64)      # three hundred cars hold their breath: the last third of a second, and what the houses give back
def level():      # everything comes to rest, with one long creak; the page: "and then it's quiet, all the way down to the sea"
    X=np.zeros(s(4.6)); a,b=lib('creak-1'),lib('creak-2'); z=np.arange(s(3.4))/SR; f=360-150*(z/3.4)**.7; g=np.sin(2*np.pi*np.cumsum(f)/SR); p=np.sign(np.sin(2*np.pi*np.cumsum(34-22*(z/3.4))/SR))*.5+.5; w=band(p*R.standard_normal(len(z)),260,1500); put(X,(w/rms(w)*.28+g*p*.22)*np.minimum(1,z/.25)*(1-z/3.4)**.7,0)
    put(X,pitch(a,.42),.1,.8); put(X,pitch(b,.46),1.2,.7); put(X,pitch(a,.36),2.1,.45); put(X,low(wood(.8,3.),1200),3.45,.8); put(X,low(wood(.95,2.),1200),3.62,.25); out('town-levels',room(X,.8,.25,260,2400,pre=.03),-6,.4,64)
def leg7():      # a leg is turned into its iron plate: a quarter, another, another; and it fits
    for i,(t,f) in enumerate(((.42,560),(.38,610),(.36,680),(.44,760))):
        z=np.arange(s(t))/SR; v=np.sin(np.pi*z/t)**.7; ph=2*np.pi*np.cumsum(f*(1+.10*v+.015*np.sin(2*np.pi*9*z)))/SR; x=(np.sin(ph)+.6*np.sin(2*ph)+.35*np.sin(3*ph)+.2*np.sin(5*ph))*v*(.65+.35*np.sin(2*np.pi*R.uniform(38,52)*z)); X=np.zeros(s(t+.12)); put(X,x,0,.35); put(X,drag(t,900,3800,60),0,.05); put(X,ring([410,690],[.012,.009],[1.,.6],.06),t-.01,.4); out(f'leg-turns-{i+1}',room(X,.15,.10,350,4000),-9,.05)
    X=np.zeros(s(.7)); put(X,wood(.95,1.6),0); put(X,ring([1240,2010,3150],[.05,.035,.02],[1.,.6,.3],.25),.004,.35); put(X,click(.003,600,4000),0,.6); out('leg-fits',room(X,.25,.15,300,3500),-3,.1)
def tarps(): 
    X=np.zeros(s(2.)); y=lib('sheet')
    for i in range(9): put(X,cut(pitch(y,R.uniform(.7,1.)),0,.45,.003,.2),.13*i+.03*R.random(),R.uniform(.4,.9)); put(X,click(.006,400,3500),.13*i+.02,.35)
    out('awnings-open',room(high(X,240),.5,.2,280,3500),-6,.2)
# ── 7.6 ──
def pot():      # a pot comes clanking down the road, slower and slower, circles once, and lies down in front of her shoes
    F=[437,702,1184,1930,2810]; D=[.10,.085,.06,.035,.02]; G=[.8,1.,.6,.35,.2]; X=np.zeros(s(5.)); t=0.; gap=.17
    while t<2.4: q=t/2.4; put(X,ring([f*R.uniform(.985,1.015) for f in F],D,G,.35),t,.45+.45*R.random()*(1-.4*q)); put(X,click(.002,700,4500),t,.3); t+=gap*R.uniform(.8,1.2); gap*=1.09
    t=2.6; gap=.17      # on its rim, round and round, faster and flatter, till it's down
    while gap>.012: put(X,ring([f*(1+.05*(1-gap/.17)) for f in F],[d*.5 for d in D],G,.2),t,.15+.55*(gap/.17)**.6); t+=gap; gap*=.915
    put(X,ring(F,[d*1.3 for d in D],G,.5),t+.01,.35); out('pot-lies-down',room(X,.5,.12,300,4500),-5,.25,64); print('   round from 2.6 s, down at %.2f'%(t+.01)); X=np.zeros(s(2.4)); t=0.; gap=.14
    while gap>.012: put(X,ring([f*1.12 for f in F],[d*.5 for d in D],G,.2),t,.15+.55*(gap/.14)**.6); put(X,ring([f*.94 for f in F],[d*.5 for d in D],G,.2),t*1.13+.09,.12+.4*(gap/.14)**.6); t+=gap; gap*=.90
    put(X,ring(F,D,G,.4),t*1.13+.1,.35); out('pots-two',room(X,.5,.12,300,4500),-6,.25)
def throat():      # a clock clears its throat before it strikes: the wheels are let go
    X=np.zeros(s(1.1)); n=0.
    while n<.75: put(X,ring([1350*R.uniform(.97,1.03),2240],[.006,.004],[1.,.5],.03),n,.25+.45*(n/.75)); n+=.030-.012*(n/.75)
    put(X,rumble(.8,500,2200,lambda q:q**.7*(1-q)**.3),0,.05); put(X,ring([620,1010,1600],[.03,.02,.01],[1.,.7,.4],.15),.80,.9); out('clock-throat',room(X,.6,.3,320,3000,pre=.03),-13,.15)
# ── 7.7 ──
def lift():      # the elevator behind its doors: a stop, and the dial over the door jumps on
    X=np.zeros(s(1.9)); put(X,ring([1046,2093,3140,4310],[.55,.30,.15,.08],[1.,.35,.15,.06],1.7),0); put(X,click(.001,2000,6000),0,.15); out('floor-ding',room(low(X,3800),.5,.2,600,3000),-15,.4)
    X=np.zeros(s(.22)); put(X,ring([1420,2380,3500],[.018,.012,.007],[1.,.6,.3],.12),0); put(X,ring([1420,2380],[.012,.008],[1.,.6],.08),.035,.35); out('dial-jumps',X,-16,.04)
    X=np.zeros(s(2.2)); put(X,rumble(2.1,260,620,lambda q:np.sin(np.pi*q**.7)**.8),0,.4); put(X,drag(.7,500,2200,38),1.35,.05); c=('chair-out','chair-under')
    for i in range(6): put(X,cut(pitch(lib(c[i%2]),R.uniform(.8,1.1)),0,.5,.02,.2),R.uniform(.7,1.6),.25); put(X,wood(R.uniform(.9,1.3),1.),R.uniform(.7,1.9),.3)
    out('more-chairs',room(low(X,1400),.8,.6,280,1200,pre=.03),-13,.3)
def tone():      # a dial tone: 350 and 440 Hz, as it is here; 4 s, on a circle
    t=np.arange(s(4.))/SR; loop('dial-tone',np.sin(2*np.pi*350*t)+np.sin(2*np.pi*440*t)+.12*np.sin(2*np.pi*790*t),-20,40)
# ── 7.8 A ──
def big():      # the iron cupboard, a lever, and a clack that goes through the whole house and down into the subway
    X=np.zeros(s(3.2)); F=[262,415,640,1010,1580]; put(X,ring(F,[.10,.08,.05,.03,.02],[1.,.9,.6,.35,.2],.7),.0); put(X,click(.004,500,4500),0,1.)
    for i in range(14): put(X,ring([f*R.uniform(.9,1.1) for f in F[:4]],[.05,.04,.03,.02],[1.,.8,.5,.25],.3),.10+.085*i+.03*R.random(),.55*.88**i)      # floor by floor
    put(X,rumble(1.1,250,520,lambda q:np.sin(np.pi*q)**1.2),1.35,.30); out('house-clack',room(X,1.1,.35,260,2600,pre=.03),-3,.6,64)
    X=np.zeros(s(2.6))
    for i in range(46): t=.05+2.0*(i/46)+.05*R.random(); k=R.uniform(.85,1.2); put(X,ring([1900*k,2950*k],[.010,.007],[1.,.5],.05),t,.2+.4*R.random()); put(X,click(.001,1800,6500),t+.012,.15)
    out('chains-click',room(X,.5,.2,500,4000),-11,.2)
    L=6.5; X=np.zeros(s(L+.8)); z=np.arange(s(L))/SR; v=np.sin(np.pi*(z/L)**.8)**.6; p=.5+.5*np.sign(np.sin(2*np.pi*np.cumsum(13+9*v)/SR)); w=band(p*R.standard_normal(len(z)),255,1200); put(X,w/rms(w)*v,0,.26); q=2*np.pi*np.cumsum(310+90*v+8*np.sin(2*np.pi*.7*z))/SR; put(X,(np.sin(q)+.5*np.sin(2.01*q))*v*p,0,.16); [put(X,pitch(lib(f'creak-{1+i%2}'),R.uniform(.35,.5)),.5+1.0*i,.6) for i in range(5)]; put(X,low(wood(.8,3.5),1000),L-.1,.9); out('front-opens',room(X,1.1,.3,258,2200,pre=.04),-6,.5,64)
def notch():      # a small lamp is moved one notch to the left; the next house does it, large
    for i,k in enumerate((1.,1.08,.94)): X=np.zeros(s(.12)); put(X,ring([1230*k,1960*k,3010*k],[.012,.008,.005],[1.,.6,.3],.08),0); put(X,ring([900*k],[.01],[.6],.05),.018,.5); out(f'lamp-notch-{i+1}',X,-14,.03)
    X=np.zeros(s(.9)); put(X,drag(.35,280,1400,18),0,.25); put(X,ring([290,455,720,1150],[.10,.08,.05,.03],[1.,.9,.6,.3],.5),.33,.8); put(X,click(.005,500,3000),.33,.5); out('lamppost-steps',room(X,.6,.25,290,2500,pre=.02),-9,.2)
# ── 7.8 C ──
def cloth():      # shaken out once, and it stands in the air like a sail; and comes down, slowly
    X=np.zeros(s(1.5)); y=lib('sheet'); put(X,cut(pitch(y,.62),0,.8,.004,.4),0,1.); put(X,click(.01,350,3500),.02,1.); put(X,cut(pitch(y,.85),.05,.5,.02,.3),.12,.5); put(X,rumble(1.1,300,1300,lambda q:(1-q)**1.7*np.minimum(1,q/.05)),.05,.16); out('cloth-shakes',room(high(X,230),.6,.2,280,3500),-4,.25)
    L=3.4; X=np.zeros(s(L+.4)); put(X,rumble(L,320,1500,lambda q:np.sin(np.pi*q**1.4)**1.3*(1+.35*np.sin(2*np.pi*3.1*q))),0,.22); put(X,cut(pitch(y,.7),.15,.8,.15,.4),L-.75,.20); put(X,rumble(.5,400,2600,lambda q:q**.5*(1-q)**2),L-.35,.25); out('cloth-comes-down',room(X,.5,.15,300,3000),-14,.4)
if __name__=='__main__': main({'slippers-come':come,'crumb-lands':crumb,'knock-above':above,'eye-blink':blink,'room-rolls':rolls,'room-lands':lands,'slippers-bunch':bunch,'horns-300':horns300,'cups-in-air':air,'gale-crumb':gale,'rumble-above':bowling,'sea-leaves':leaves,'bow-lies-down':bow,'houses-bump':houses,'town-levels':level,'leg-turns':leg7,'awnings-open':tarps,'pot-lies-down':pot,'clock-throat':throat,'floor-ding':lift,'dial-tone':tone,'house-clack':big,'lamp-notch':notch,'cloth-shakes':cloth},sys.argv)
