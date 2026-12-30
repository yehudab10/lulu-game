"""The sounds of Story Mode, chapter 6 (the ring of cars, 6.3).   python water.py outdir [name …]
CC0 = the folder with the recordings of CREDITS.md, as for five.py, four.py and trail.py, whose tools these are."""
import os,sys; _a=sys.argv; sys.argv=[_a[0]]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from trail import *; from trail import _squeak; import four
NOTE.update(bus=(451697,1.36,2.36,482),stuck=(569613,5.02,6.50,485))
wet=lambda x,w=.10,m=.5: fade(tail(x,yard,w,m),.002,.25)      # a flooded street with houses along it
# ═══ 6.3 · THE RING ═══
# ten who answer: a truck, a bicycle, one that can't stop, and seven cars. Close by, so they have a top; each with its own hand
def answers():
    c=[says(('bus','bus',4),62.1,.62,1.2,201,110,3400),None,None]+[says(w,m,L,g,204+j,170,h) for j,(w,m,L,g,h) in enumerate((('marquis',64.0,.44,.95,3600),(('two','hard',4),68.0,.40,.9,3400),('austin',74.9,.34,.8,3800),(('tape','reed',3),60.1,.48,1.05,3200),('mini',72.0,.32,.75,3800),(('hard','pair',5),63.1,.42,.9,3000),('nose',69.9,.38,.85,3600)))]
    d=bp(f(383631,0,2.0),900,9000); ting=lambda x,n: fade(nrm(x)[:S(n)].copy(),.001,.06); c[1]=at_(2.0,(ting(d,1.0),0,0),(ting(d,.20),.52,-2),(ting(d,1.1),.74,-2))      # long, short, short, on a bell
    x=steady(sum(g*nrm(bp(held(*NOTE['stuck'][:3],3.3,440*2**((m-69)/12)/485),170,3400,2)) for m,g in((67.1,1.),(71.0,.55)))); t=T(len(x)/SR); x=x*(1-.30*np.clip((t-2.2)/1.0,0,1)); c[2]=at_(3.6,(fade(x[:S(.44)].copy(),.006,.02),0,0),(fade(x[:S(.13)].copy(),.006,.02),.58,0),(fade(x[:S(2.6)].copy(),.006,.05),.81,0))      # and on the last one it sticks
    return [wet(q) for q in c]
def pips():      # over the eight on the road, from very far up: one touch, no more
    return [overwater(bp(fade(steady(bp(held(*NOTE[w][:3],.24,440*2**((m-69)/12)/NOTE[w][3]),260,1500,2))[S(.012):S(.012+n)].copy(),.005,.02),None,1700,1),5900+j,.06,.35) for j,(w,m,n) in enumerate((('marquis',68.0,.15),('austin',72.0,.11),('mini',75.0,.12),('two',63.1,.17),('hard',70.0,.13)))]
def _many(L,n,seed):      # n engines ticking over, no two at the same speed
    r=R(seed); o=np.zeros((S(L),2)); N=S(L)
    for j in range(n):
        k=2**((-4+8*j/(n-1)+r.uniform(-.4,.4))/12); M=round(L*k*8)/8; x=np.tile(idling(M/2),2) if j%4 else rec((536959,453573)[j//4%2],5.+3*j,M,45,2400,win=1.5,k=.4); x=np.interp(np.arange(N)*len(x)/N,np.arange(len(x)+1),np.append(x,x[0]))      # (a loop, faster or slower, and still a loop)
        a=(r.uniform(-1,1)+1)*np.pi/4; x=np.roll(unit(x),int(r.integers(N)))*r.uniform(.4,1.); o+=np.outer(x,(np.cos(a),np.sin(a)))
    return o/np.sqrt((o**2).mean())
def engines(L=9.): e=_many(L,8,6001); return np.stack([e[:,c]+.30*rec(679357,3.+14*c,L,900,7000) for c in(0,1)],1)      # a street full of them, in the rain; it falls on warm hoods
def enginesfar(L=11.): e=_many(L,8,6002); return np.stack([unit(bp(e[:,c],60,420,2))*sea.slow(L,6010+c,5,5.)+.5*unit(noise(L,[[90,-6],[240,0],[700,-9],[1600,-22],[4000,-44]],6020+c)) for c in(0,1)],1)      # the same from up there: a warmth in the dark, next to nothing
def lensturns(L=5.):      # the lens of chapter 1, tons of brass and glass on little wheels, from half a mile off: so steady that one has stopped hearing it. The page slows it down with the light, and then one hears that it's gone
    x=unit(five.turn(L)); n=T(L); h=sum(g*np.sin(2*np.pi*f_*n) for f_,g in((98,.8),(147,.5),(196,.35),(294,.16))); y=np.tile(x,3); y=bp(y+.10*fftconvolve(y,water)[:len(y)],70,2600,1)[S(L):2*S(L)]; e=bp(np.tile(y,3),500,2400,1)[S(L):2*S(L)]; return unit(unit(y)+.8*unit(e)+.40*unit(h))
def trayslides(): return wet(at_(.85,(nrm(bp(speed(f(864763,5.55,6.05),.95),160,5200)*en([0,.08,.36,.5],[.2,1,.9,0])),0,-1),(nrm(modes(((236,1.,14),(560,.5,20),(1240,.2,32)),.25)),.37,-9)),.08,.2)      # a board over the sill of a car door
def traylands(): return wet(at_(.55,(nrm(blow(465451,8.3,8.7,.22,110,3400,1.05,.12)),.02,-3),(thud(128,.14,26,6101,.25),.02,-2),(nrm(cut(238421,1.85,.25,500,5200,1.1,.01,.12)),.07,-13)),.07,.18)      # two hands under it, and the slices jump
def wetsqueaks(): return [wet(at_(1.1,(fade(bp(_squeak(j,1.02+.03*j),None,2500,1),.01,.08),0,0),(nrm(bp(speed(f(464798,a,a+.8),k),200,1800)*en([0,.16,.45,.8],[0,1,.6,0])),0,-13)),.08,.25) for j,a,k in((0,4.0,1.15),(2,11.0,1.25),(3,26.0,1.1))]      # the cart of chapter 5, the same wheel, and water up to the hub: only duller
# ═══ 6.3 · THE BAGEL, AND THE RAMP ═══
def eep(a,b,n,seed):      # a brake pad that sticks and slips: a voice that goes from a to b hertz and shakes a little on the way
    t=T(n); r=R(seed); sh=np.interp(t,np.linspace(0,n,int(n*90)+2),r.normal(0,1,int(n*90)+2)); ph=2*np.pi*np.cumsum((a*(b/a)**(t/n)*(1+.02*np.sin(np.pi*np.minimum(1,t/.05)))*(1+.010*sh)))/SR; q=np.minimum(1,.72+.28*np.sin(2*np.pi*47*t+sh))
    return (np.sin(ph)+.55*np.sin(2*ph+.4)+.34*np.sin(3*ph)+.16*np.sin(4*ph+1))*q*en([0,.018,n*.6,n*.9,n],[0,1,.85,.5,0])
def brakes():      # one after another, all the way back along a hundred cars. Each is over in half a second, and each has a character
    def car(j,eeps,nod,k=1.,hiss=0,sigh=None):
        w=bp(speed(f(438057,6.2+j*.9,6.95+j*.9),1.1*k),260,6000); n=len(w)/SR; w=w*en([0,.04,.28,.50,n],[0,1,.7,.10,0])
        P=[(nrm(w),0,hiss)]
        for a,m,sp,at,g,h0,h1 in eeps: y=bp(speed(f(481702,a,a+m*sp),sp),420,5200); P+=[(nrm(y*en([0,.03,m*.6,m],[0,1,1,0])),at,g-6),(nrm(eep(h0,h1,m,6570+j)),at,g)]      # (some of a real one, and its voice)
        P+=[(thud(nod,.22,15,6500+j,.25),.47,-5),(nrm(bp(speed(f(596513,14.6+j*.4,14.9+j*.4),.8),200,1600)*en([0,.08,.3],[0,1,0])),.50,-15)]      # the nose goes down, and comes up again
        if sigh: P.append((nrm(bp(noise(.45,[[300,-20],[1200,0],[4500,-3],[9000,-14]],6520))*en([0,.02,.12,.45],[0,1,.5,0])),.56,sigh))
        return wet(tame(at_(1.15,*P),10.),.07,.25)
    return [car(0,[(5.7,.26,3.2,.24,2,1040,880)],84,1.,-4), car(1,[(6.1,.09,3.9,.18,-1,1190,1250),(5.9,.21,4.3,.32,2,1270,1010)],92,1.08,-4), car(2,[],72,.85,2), car(3,[(6.4,.30,2.2,.20,0,610,470)],62,.75,-3,-5), car(4,[(5.8,.13,5.4,.38,1,1760,1980)],104,1.2,-5)]      # one eep · two · none, a big quiet one · a truck, that sighs · a small one, and it goes up at the end, as if it were asking
def drifts(L=8.):      # as big as a house, and soft: it pushes the water ahead of it and drags its belly over the road
    a=unit(ring(bp(speed(f(612964,11.0,16.5),.5),55,700),L,2.)); b=unit(ring(bp(speed(f(637206,9.0,14.5),.5),45,420),L,2.)); c=unit(ring(bp(speed(f(596513,17.0,21.0),.36),110,900),L,2.)); x=even(a+.8*b+.38*c,1.2,.6); return x*(1+.30*np.sin(2*np.pi*2*T(L)/L))
def chainup(): return wet(at_(2.4,(nrm(bp(speed(f(611672,15.35,16.85),.72),110,4200)),0,0),(nrm(bp(speed(f(611672,17.5,18.0),.70),110,3600)),1.62,-5)),.08,.3)      # off the truck, over his shoulder, link after link
def iron(k): return modes(((172*k,1.,7),(389*k,.7,9),(705*k,.45,13),(1180*k,.28,18),(2270*k,.14,28)),.9)
def chainhooks(): return [wet(tame(at_(1.4,(nrm(bp(speed(f(663921,a-.03,a+.45),.74),90,5000)),0,0),(nrm(iron(k)),.02,-7),(thud(70,.2,16,6530+j,.3),.02,-5),(nrm(bp(speed(f(611672,18.0+j*1.6,18.35+j*1.6),.8),200,3600)),.55,-13)),11.),.08,.3) for j,(a,k) in enumerate(((2.64,1.),(14.62,.88)))]      # a hook as big as a hand, through something that gives
def chaintight():      # the slack goes out of it, faster and faster, and then all of it hangs on one link. It weighs what a bagel like that weighs
    o=[(nrm(bp(speed(f(611672,a,a+.16),.8),140,4200)*en([0,.01,.12,.2],[0,1,.5,0])),t,-15+j*1.5) for j,(a,t) in enumerate(((3.84,0),(4.44,.26),(5.24,.47),(9.24,.63),(10.0,.76),(11.1,.86),(15.95,.94)))]
    g=speed(f(596513,10.7,12.1),.42); return wet(tame(at_(4.2,*o,(nrm(bp(speed(f(663921,4.88,5.6),.66),70,4200)),1.04,1),(thud(46,.75,6,6541,.4),1.04,2),(nrm(iron(.62)),1.05,-3),(nrm(bp(g,90,1300)*en([0,.5,1.6,len(g)/SR],[0,1,.6,0])),1.30,-6)),12.),.10,.5)      # and then it groans, and it comes along
def crumbs():      # pillows. They fall in, think it over, and float
    return [wet(at_(1.3,(nrm(bp(speed(f(194456,a,a+.62),k),70,2300)*en([0,.012,.62/k*.7,.62/k],[0,1,.4,0])),0,0),(thud(66*k,.20,15,6550+j,.1),.01,-7),(nrm(cut(342932,17.86+j*1.9,.30,300,2400,.8,.05,.16)),.46,-13)),.05,.2) for j,(a,k) in enumerate(((.40,.70),(2.66,.80),(4.76,.62)))]
def tiresout():      # the front wheels, the back wheels, and then there's a road under them, and it's loud
    h=bp(f(396488,2.0,2.9),300,7500)*en([0,.05,.45,.9],[.6,1,.5,0]); d=bp(f(521766,21.,23.2),55,1700); e=bp(f(744443,17.,19.2),90,2600); up=en([0,.12,.55,1.6,2.2],[0,.35,1,.9,0]); drip=nrm(cut(342932,9.18,.55,300,5200,.9,.03,.2))
    return fade(tame(at_(2.5,(nrm(h),0,-3),(thud(74,.20,17,6560,.4),.20,-1),(drip,.22,-6),(thud(68,.22,15,6561,.4),.44,-1),(nrm(cut(342932,13.5,.5,300,4200,.8,.03,.2)),.47,-8),(nrm(d+.5*e)*up,.25,0)),10.),.01,.5)
# ═══ 6.4 · A BOWL OF SOUP ═══
air=lambda x,w=.05,m=.3: fade(tail(tame(x,11.),yard,w,m),.004,.18)      # a dark street, no cars in it, houses on both sides
def soupstreet(L=14.):      # forty people in slippers, who have been given soup. They talk the way one talks when the lights are out; one understands no word. Two spoons, somebody drinks, and at the pot the next one is being filled
    r=R(6600); feet=rec(189231,1.3,L,700,6200,win=1.,k=.35); o=np.zeros((S(L)+S(2.5),2))
    def lay2(x,t,p,g): a=(p+1)*np.pi/4; s=S(t); o[s:s+len(x)]+=np.outer(x,(np.cos(a),np.sin(a)))*g
    for j,(t,i,a,n) in enumerate(((.7,235573,.45,.30),(2.6,377041,3.60,.16),(3.9,235573,3.55,.40),(5.6,235573,5.33,.45),(7.1,377041,10.58,.16),(8.6,235573,8.05,.50),(10.3,377041,13.92,.16),(12.5,235573,8.24,.40))): lay2(nrm(cut(i,a,n,350,4200,r.uniform(.88,1.06),.002,.10)),t,r.uniform(-.8,.8),r.uniform(.30,.60))
    for t,a,n,p in((1.7,7.60,.66,.5),(6.4,15.96,.60,-.3),(11.2,20.10,.60,.7)): lay2(nrm(cut(713735,a,n,300,2800,.96,.08,.14)),t,p,.34)
    for t,a,n in((4.5,1.38,1.0),(9.3,5.42,.95)): lay2(nrm(cut(644389,a,n,180,3600,.95,.004,.2)),t,-.55,.55)
    for t,a,p in((.2,3.09,.8),(3.2,3.60,-.7),(3.75,4.14,-.6),(6.9,5.65,.4),(9.0,3.09,-.2),(9.5,3.60,0.),(12.9,4.74,.6)): lay2(nrm(cut(378138,a,.24,110,2600,.94,.004,.1)),t,p,.42)
    o[:S(2.5)]+=o[S(L):]; o=o[:S(L)]; w=np.stack([fftconvolve(np.r_[o[:,c],o[:,c]],yard)[S(L):2*S(L)] for c in(0,1)],1); talk=[unit(rec(405308,1.+15.6*c,L,150,900,win=1.6,k=.5)) for c in(0,1)]
    return np.stack([talk[c]*.62+.25*talk[1-c]+.42*np.roll(feet,S(5.3*c))+7.5*bp(np.tile(o[:,c]+.10*w[:,c],2),120,4200,1)[S(L):] for c in(0,1)],1)
def souphugs():      # wool, and somebody in it. The first is a child who hangs on her neck: a slipper scrapes, and then the feet aren't on the ground any more. The others: a hand comes down on her back as soon as they hold her
    a=air(at_(1.9,(nrm(cut(189231,2.80,.24,500,4200,.95,.02,.12)),0,-9),(nrm(bp(speed(f(163164,.30,1.05),.86),110,3000)*en([0,.10,.45,.87],[0,1,.8,0])),.10,0),(nrm(bp(f(399674,11.75,12.7),120,2400)*en([0,.15,.5,.95],[0,1,.7,0])),.35,-11),(thud(82,.16,24,6601,.1),.28,-7)))
    return [a]+[air(at_(1.7,(nrm(bp(speed(f(163164,.30,.95),k),120,2800)*en([0,.10,.4,.65/k],[0,1,.6,0])),0,0),(nrm(bp(f(399674,a,a+.9),120,2200)*en([0,.2,.5,.9],[0,1,.6,0])),.15,-12),(thud(104*k,.12,34,6610+j,.5),.47,-7),(nrm(cut(163164,.045,.12,220,3200,.95*k,.006,.08)),.47,-6))) for j,(a,k) in enumerate(((4.9,.92),(19.7,1.02)))]
def soupwool(): return air(at_(1.7,(nrm(bp(speed(f(465683,8.25,9.05),.95),90,3600)*en([0,.18,.4,.84],[.05,1,.5,0])),0,0),(nrm(bp(speed(f(163164,.42,1.05),.82),100,2600)*en([0,.12,.5,.76],[0,1,.6,0])),.42,-2)))      # a blanket comes round her shoulders
def soupgiven(): return air(at_(1.1,(nrm(cut(218335,5.05,.55,200,3600,.90,.004,.2)),0,-1),(nrm(cut(163164,.045,.13,200,2200,.9,.01,.08)),.15,-5),(thud(150,.12,30,6620,.15),.14,-8)))      # out of two hands into two others. It's hot: nobody lets go at once
def soupsips():      # carefully, from the rim, and a little loudly, because it's hot
    return [air(at_(1.2,(nrm(bp(speed(f(i,a,a+n),k),240,4200)*en([0,.10,n/k*.8,n/k],[0,.7,1,0])),0,0),(nrm(bp(speed(f(s,b,b+.32),.95),200,2200)*en([0,.04,.24,.33],[0,1,.6,0])),n/k+.10,-7)),.04,.2) for i,a,n,k,s,b in((713735,7.60,.66,.98,564037,4.30),(564037,3.22,.58,.94,713735,12.95),(520446,.46,.62,.92,564037,9.38),(713735,15.96,.60,1.02,713735,17.30),(564037,8.34,.58,.96,564037,4.32))]
def soupwall():      # a bowl that's half full, on the top of a wall. It's put down on its edge, and then it stands. Nothing rings: the soup keeps it from that
    a=onset(528894,4.6,5.3)-.004; b=onset(528894,2.9,3.4)-.004; return air(at_(1.5,(nrm(cut(528894,a,.60,85,3800,.97,.002,.15)*en([0,.05,.30,.62],[1,.85,.42,0])),0,0),(thud(92,.20,20,6630,.3),0,-5),(nrm(cut(528894,b,.20,200,4200,1.06,.003,.10)),.13,-9),(nrm(cut(516924,3.,.16,700,4200,1.,.03,.09)),.03,-17)),.08,.4)
def soupcrate(): return air(at_(1.2,(nrm(cut(453984,15.61,.52,130,3400,.92,.006,.2)),0,0),(nrm(cut(163164,.45,.4,140,2600,.95,.08,.2)),.05,-3)))      # a milk crate, and she's on it
def soupsteps(): return [air(at_(.55,(nrm(cut(378138,a,.27,85,3600,k,.003,.12)),0,0),(nrm(cut(189231,b,.22,900,5200,1.,.03,.12)),.05,-15)),.05,.25) for a,k,b in((3.09,.96,1.5),(3.605,1.02,4.5),(4.14,.92,7.1),(4.74,1.,9.8),(5.65,1.05,11.1))]      # house slippers on a sidewalk
def soupgrip(): return tail(at_(1.0,(nrm(bp(speed(f(527421,.2,.7),.72),600,3600)*en([0,.20,.69],[.05,1,0])),0,-3),(nrm(modes(((588*.94,1.,17),(1570*.94,.35,30)),.45)),.21,-6),(nrm(cut(797930,15.33,.30,300,3600,.8,.02,.15)),.16,-8)),dome,.14,.35)      # up there: her hand closes round the brass
# ═══ 6.6 B · SHE STOPS ═══
def tame(x,c=12.): e=np.sqrt((x[np.abs(x)>1e-3*np.abs(x).max()]**2).mean())*10**(c/20); return e*np.tanh(x/e)      # a drop that hits the microphone isn't louder than the foot
def feet():      # five people in six inches of water. One knows by ear who it is
    def step(i,a,n,k,lo,hi,fi=.012,fo=.16): return nrm(cut(i,a-.05,n,lo,hi,k,fi,fo))
    o={'zaidy':[[(step(342932,a,.62,.78,90,3000),0,0),(thud(92,.16,20,6200+j,.3),.03,-5)] for j,a in enumerate((.70,4.90,6.58))],      # big slippers, slow, flat down
     'leibish':[[(step(861369,a,.52,.98,150,3800,.04,.2),0,0)] for a in(5.92,6.42,7.00)],      # he feels for the ground first: there's a cake on his head
     'bubbe':[[(step(849543,a,.46,1.12,220,5000,.02,.2),0,0),(step(342932,17.90+j*.1,.25,1.2,500,5000,.03,.1),.26,-9)] for j,a in enumerate((4.48,5.24,5.96))],      # short and firm
     'bathrobe':[[(step(861369,a,.62,.86,90,3400),0,0),(step(342932,b,.40,.9,300,2600,.06,.2),.17,-6)] for a,b in((.98,16.72),(3.62,18.92),(4.82,1.72))],      # the hem comes along behind
     'fraidy':[[(step(849543,a,.36,1.42,350,6500,.015,.16),0,0)] for a in(6.68,7.36,8.16)]}      # quick, on her toes
    return [wet(tame(at_(1.0,*q),9.),.06,.2) for who in WHO for q in o[who]]
WHO=('zaidy','leibish','bubbe','bathrobe','fraidy')
def drips(): return [wet(at_(.7,(nrm(cut(342932,a,.34,500,6000,k,.05,.16)),0,0)),.06,.2) for a,k in((17.86,1.1),(21.62,1.25),(24.9,1.15))]      # a slipper comes out again
def ropetied(): return wet(at_(1.3,(nrm(bp(speed(f(596513,10.75,11.55),.85),150,4200)*en([0,.1,.7,.8],[.2,.8,1,0])),0,-3),(thud(120,.10,30,6301,.4),.72,-6),(nrm(bp(speed(f(596513,11.95,12.35),.8),200,3600)*en([0,.05,.4],[0,1,0])),.74,-4)),.05,.2)      # wet hemp round a bumper, and pulled tight
def ropecreaks(): return [wet(tame(at_(1.4,(nrm(bp(speed(f(596513,a,a+.9),k),130,2600)*en([0,.35,.6,.9],[0,.8,1,0])),0,0)),9.),.05,.2) for a,k in((6.0,.72),(9.0,.66),(13.2,.75))]      # five hands on it
def carlifts(): return [wet(tame(at_(2.3,(nrm(bp(speed(f(637206,a,a+1.5),.72),45,1100)*en([0,.35,.9,1.5],[0,1,.5,0])),0,0),(thud(58,.30,12,6310+j,.2),.42,-7),(nrm(bp(speed(f(596513,b,b+.5),.45),90,900)*en([0,.2,.5],[0,1,0])),.75,-9)),10.),.04,.2) for j,(a,b) in enumerate(((6.9,20.2),(12.8,18.0),(21.6,14.6)))]      # the water gets under the floor: for a moment nothing is holding her
def kettle(L=4.): x=rec(507937,22.5,L,500,5200,xf=1.,win=.4,k=.9); return unit(fftconvolve(np.r_[x,x],near)[len(x):2*len(x)]*.4+x)      # upstairs, and nobody's taking it off
def kettleoff(): return fade(tail(bp(f(507937,30.6,36.0),500,5200)*en([0,.4,5.4],[1,1,.6]),near,.20,.5),.01,.6)      # somebody has
def cracks(): return fade(tail(at_(2.4,(nrm(bp(f(170235,.0,.9),900,7000)*en([0,.05,.5,.9],[0,1,.6,.25])),0,-9),(nrm(cut(329744,1.02,.30,500,9000,1.05,.001,.14)),.86,-4),(nrm(cut(329744,4.02,.22,900,9000,1.25,.001,.10)),1.02,-11),(modes(((2350,1.,16),(3710,.5,20),(5230,.2,26)),.5),.86,-21)),water,.05,.7),.002,.5)      # rain on glass that's been hot for sixty years: it spits, and then a crack, quite small
def windowbangs(): return fade(tail(at_(2.4,(nrm(bp(f(829588,1.52,2.6),80,5200)),0,0),(nrm(bp(speed(f(829588,4.92,5.8),1.12),110,3800)),1.02,-9)),yard,.14,.6),.002,.5)      # once with all the wind behind it, once by itself
def sixdrink(L=13.):      # six people standing up, drinking something hot, seen through a small window from a car in the rain. Nobody talks
    o=np.zeros((S(L)+S(2.),2)); r=R(6400); P=[(713735,7.55,.75,1.),(713735,11.2,.8,.92),(713735,15.7,.8,1.1),(713735,19.8,.8,.86),(713735,24.3,.7,1.04)]; q=[(.6,0,-.5),(2.9,2,.3),(4.3,1,-.1),(6.7,3,.6),(8.5,4,-.7),(10.4,2,.1)]
    for t,j,p in q:
        i,a,n,k=P[j]; y=nrm(cut(i,a,n,300,4200,k,.04,.15)); a_=(p+1)*np.pi/4; s=S(t); o[s:s+len(y)]+=np.outer(y,(np.cos(a_),np.sin(a_)))*.8; c=nrm(cut(460242,onset(460242,2.95,3.05)-.004,.26,300,6000,r.uniform(.85,1.15),.002,.12)); s=S(t+n+r.uniform(.35,.8)); o[s:s+len(c)]+=np.outer(c,(np.cos(a_),np.sin(a_)))*.45
    y=nrm(bp(f(545874,31.0,34.2),500,6000)*en([0,.2,2.8,3.2],[0,1,.8,0])); s=S(4.9); o[s:s+len(y)]+=np.outer(y,(.5,.8))*.35      # one of them stirs
    o[:S(2.)]+=o[S(L):]; o=o[:S(L)]; w=np.stack([fftconvolve(np.r_[o[:,c],o[:,c]],near)[S(L):2*S(L)] for c in(0,1)],1); return np.stack([bp(np.tile(o[:,c]+.5*w[:,c],2),160,2600,1)[S(L):] for c in(0,1)],1)
E64={'soup-street':(soupstreet,-38,1,48),'soup-hug':(souphugs,-31,0,48),'soup-wool':(soupwool,-32,0,48),'soup-given':(soupgiven,-32,0,48),'soup-sip':(soupsips,-33,0,48),'soup-wall':(soupwall,-24,0,64),'soup-crate':(soupcrate,-32,0,48),'soup-step':(soupsteps,-34,0,40),'soup-grip':(soupgrip,-36,0,48)}
E6={**E64,'near-horn':(answers,-24,0,48),'pip':(pips,-36,0,40),'engines':(engines,-33,1,48),'engines-far':(enginesfar,-44,1,40),'lens-turns':(lensturns,-25,1,40),'tray-slides':(trayslides,-28,0,48),'tray-lands':(traylands,-27,0,48),'cart-wet':(wetsqueaks,-33,0,40),
 'brakes':(brakes,-28,0,48),'bagel-drifts':(drifts,-34,1,40),'chain-up':(chainup,-29,0,48),'chain-hook':(chainhooks,-26,0,48),'chain-tight':(chaintight,-23,0,56),'crumb':(crumbs,-31,0,40),'tires-out':(tiresout,-26,0,48),
 'wade':(feet,-32,0,48),'wade-out':(drips,-38,0,40),'rope-tied':(ropetied,-30,0,48),'rope-creak':(ropecreaks,-33,0,40),'car-lifts':(carlifts,-29,0,48),'kettle':(kettle,-34,1,48),'kettle-off':(kettleoff,-32,0,48),'lens-cracks':(cracks,-30,0,56),'window-bangs':(windowbangs,-24,0,48),'six-drink':(sixdrink,-40,1,40)}
if __name__=='__main__': four.render(E6,_a[1],_a[2:])
