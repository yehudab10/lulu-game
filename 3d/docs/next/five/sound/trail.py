"""The sounds of Story Mode, chapter 5 (trail.md).   python trail.py outdir [name …]
CC0 = the folder with the recordings of CREDITS.md, as for five.py and four.py, whose tools these are."""
import os,sys; _a=sys.argv; sys.argv=[_a[0]]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from four import *; from four import _squeak; import four; _b=_a
# ═══ 5.5 · WHAT YOU WROTE ═══
def seabelow(L=22.):      # from up there: one long swell after another on the stones, a good way down
    o=[]
    for s in(0,1): x=ring(bp(f(489398,(3.,4.6)[s],(3.,4.6)[s]+L+2.),110,4600),L,2.); y=ring(bp(f(635917,(1.,3.2)[s],(1.,3.2)[s]+L+2.),140,3600),L,2.); o.append(unit(x)+.4*unit(y))
    return np.stack(o,1)
def cartroll(L=6.): return unit(1.*rec(825813,1.,L,120,5600,xf=1.25,win=.8,k=.45)+.35*rec(434885,5.,L,150,4200,win=.8,k=.7))      # four small wheels on wet asphalt, and a basket over them
def cartpush(L=8.): return unit(1.*rec(781716,29.5,L,260,6500,win=.5,k=.5)+.4*rec(539954,21.5,L,150,1500,win=.5,k=.6))      # pushed at a walk, full of gold: the low rolling of wheels with a load on them, and the wire quietly along with it. No beat of its own: that's the squeak's
def carttin(L=7.):      # hardly anything in it any more: the wire of it, and the last few, which find every corner
    b=rec(78967,1.5,L,900,9000,xf=1.25,win=.8,k=.6); c=rec(848461,8.,L,600,7500,win=.7,k=.6); r=R(5710); g=np.full(S(L),.10); [np.add.at(g,np.arange(S(q),S(q)+S(.22))%len(g),np.hanning(S(.22))*r.uniform(.4,1.)) for q in r.uniform(0,L,22)]; x=unit(.7*b+1.1*c*g); return unit(5*np.tanh(x/5))
def _coins(i,a,n,lo,hi,d): x=bp(f(i,a,a+n),lo,hi); return fade(x*np.exp(-np.arange(len(x))/SR*d),.004,.08)
def cartlands():      # every eighth coin it hops. Three with a load in it: heavy, and the gold shifts. Three with next to nothing: a tin
    o=[tail(at_(.75,(thud(78,.22,20,5720+j,.3),0,-3),(nrm(blow(434885,6.+j*2.3,7.5+j*2.3,.16,200,3800,.9,.1)),.0,-8),(nrm(_coins(363089,a,.5,500,5200,7.)),.035,-2),(nrm(_coins(363089,a+.3,.3,900,6000,12.)),.20,-12)),near,.06,.15) for j,a in enumerate((1.9,2.6,4.4))]
    return o+[tail(at_(.8,(thud(150,.10,34,5730+j,.3),0,-8),(nrm(blow(78967,a,a+.35,.20,700,9000,.85,.14)),0,-3),(nrm(modes(((730*k,1.,17),(1180*k,.8,21),(1930*k,.6,26),(3270*k,.4,34)),.4)),.004,-6),(nrm(_coins(848461,b,.55,700,8500,6.)),.03,-1)),near,.06,.15) for j,(a,b,k) in enumerate(((3.1,1.0,1.),(6.3,4.6,1.05),(7.6,8.0,.96)))]
def cartsqueaks(): return [fade(bp(_squeak(j,1.02+.03*j),None,6200,1),.01,.08) for j in(0,2,3)]      # (the same wheel as in chapter 4, and it still wants oil)
def cartjams(): return tail(at_(1.1,(nrm(bp(speed(f(635488,20.5,21.0),.9),300,5200)*en([0,.03,.22,.5],[.2,1,.5,0])),0,-5),(thud(92,.2,20,5740,.4),.10,0),(nrm(blow(188194,2.8,3.3,.35,300,6500,.8)),.10,-6),(nrm(_coins(363089,2.2,.6,500,5200,6.)),.13,-4)),near,.08,.2)
def cartkicks(): return [tail(at_(1.1,(nrm(cut(401346,a,.22,120,3000,1.,.002,.12)),0,-3),(thud(120*k,.16,24,5750+j,.5),0,0),(nrm(modes(((410*k,1.,11),(655*k,.8,13),(1130*k,.6,18),(2050*k,.35,25)),.7)),.004,-7),(nrm(_coins(363089,b,.55,600,6000,6.)),.03,-6)),near,.08,.25) for j,(a,b,k) in enumerate(((.02,1.8,1.),(.02,2.9,1.08),(.02,4.3,.94)))]
def cartsighs(): return tail(at_(1.3,(nrm(speed(noi(.8,380,2600,5760)*en([0,.05,.25,.8],[.0,1.,.4,0]),1.)),0,-9),(nrm(bp(_squeak(1,.62),None,3000,1)[:S(.5)]),.05,-8),(thud(88,.2,18,5761,.2),.42,-2),(nrm(_coins(363089,3.3,.5,500,4200,7.)),.43,-9)),near,.08,.2)
def beamover():      # the light comes over: nothing one could call a sound. The air gives way a little, from the land to the sea
    n=2.8; e=np.sin(np.pi*np.clip(T(n)/2.4,0,1))**2; c=np.clip(T(n)/2.4,0,1); x=unit(noise(n,[[140,-8],[320,0],[800,-7],[2200,-17],[5000,-30]],5770))*e+.3*unit(noise(n,[[900,-6],[2000,0],[4200,-10]],5771))*e**3; return np.stack([fade(x*np.cos(c*np.pi/2),.05,.3),fade(x*np.sin(c*np.pi/2),.05,.3)],1)
# ═══ 5.1 · THE SWEEPER ═══
def sweeper(L=10.): return unit(rec(536959,6.,L,65,1500,win=1.,k=.5)+.25*rec(453573,22.,L,200,2400,win=1.,k=.5))      # a big slow engine at four in the morning, and its fan
def _scrub(a,L): r=rec(481864,a,L,700,6500,win=.25,k=.8); t=T(L)[:len(r)]; return unit(r*(.80+.20*np.sin(2*np.pi*round(L*2.5)/L*t)**2))      # the round brush: two and a half turns a second
def sweepbrush(L=6.): return unit(.32*_scrub(2.5,L)+1.*rec(320012,6.5,L,500,6000,win=.6,k=.6)+.45*rec(438057,8.,L,900,6500,win=.6,k=.7))      # on a wet street
def sweepup(): x=nrm(bp(f(784981,9.75,11.15),110,3600)*en([0,.06,1.1,1.4],[.0,1,1,.0])); y=bp(f(481864,3.,3.6),700,5200)*en([0,.30,.6],[1,.6,0]); return tail(at_(1.7,(x,.05,0),(nrm(y),0,-9)),near,.08,.25)      # it lets go of the street, and there it hangs
def sweepdown(): x=nrm(bp(speed(f(784981,8.6,9.5),.86),110,3200)*en([0,.06,.75,1.0],[.0,1,.9,.0])); y=bp(f(481864,3.8,4.5),700,5600)*en([0,.05,.7],[0,1,.0]); return tail(at_(1.8,(x,0,-4),(thud(84,.18,18,5511,.3),.88,0),(nrm(y),.90,-5)),near,.08,.25)
# ═══ 5.6 · THE MAN IN THE MINIVAN ═══
def hislaughs():      # one man, one evening, nobody acting. He doesn't believe it; it gets him; his head goes back
    L=611480; one=bp(cut(L,1.905,.36,250,3600,1.,.012,.20),None,2600,1); two=bp(cut(L,11.80,2.02,110,4600,1.,.03,.14),None,3800,1); a=cut(L,2.262,1.20,100,7000,1.,.004,.05); b=cut(L,3.80,1.78,100,7000,1.,.05,.12)
    out=lambda x,wet,w: tail(np.concatenate([x,np.zeros(S(.25))]),near,wet,w)
    return [out(nrm(one),.03,.12),out(nrm(two),.05,.12),out(at_(2.95,(a,0,0),(b,1.16,0)),.07,.15)]
def carinside(L=14.): return unit(rec(685074,6.,L,45,1500,win=1.,k=.4))      # his car from inside, windows up: the road is a hum in the floor
# ═══ 5.7 · HOLD IT STILL ═══
water=room(2.6,20.,1500,501,3.4,.03)[:,0]      # what comes back from a lot of dark water: late, dull, and not much
def stretch(x,k,N=4096):      # longer, at the same note: each partial goes on from where it was (short time Fourier, phase by phase)
    H=N//8; w=np.hanning(N); x=np.r_[np.zeros(N//2),x,np.zeros(N)]; F=np.array([np.fft.rfft(x[i:i+N]*w) for i in range(0,len(x)-N,H)]); om=2*np.pi*H*np.arange(N//2+1)/N; P=np.angle(F[0]); m=int((len(F)-2)*k); o=np.zeros(m*H+N)
    for j in range(m):
        q=j/k; i=int(q); r=q-i; A=(1-r)*np.abs(F[i])+r*np.abs(F[i+1]); o[j*H:j*H+N]+=np.fft.irfft(A*np.exp(1j*P))*w; d=np.angle(F[i+1])-np.angle(F[i])-om; pk=np.r_[False,(A[1:-1]>A[:-2])&(A[1:-1]>=A[2:]),False]; ix=np.flatnonzero(pk); d-=2*np.pi*np.round(d/2/np.pi); adv=om+d
        if len(ix): near_=ix[np.abs(np.arange(len(A))[:,None]-ix[None]).argmin(1)]; P=P+adv[near_]+0*(P-P[near_])      # (a partial's neighbours go with it)
        else: P=P+adv
    return o[N//2:]
def held(i,a,b,n,k=1.):      # one real note, for as long as it's wanted: how it begins is how it began; after that its own middle, drawn out
    x=speed(f(i,max(0,a-.012),b),k); m=len(x); x=x*np.interp(np.arange(m),[0,S(.006)],[0,1])
    if m<S(n)+10:
        u=int(m*.25); p=x[u:int(m*.9)]; y=stretch(p,(S(n)-u+S(.1))/len(p)); y*=rms(p)/rms(y[S(.03):S(.03)+len(p)]); X=S(.03); c=np.correlate(y[X:X+S(.03)+X],x[u+X:u+2*X],'valid'); y=y[int(c.argmax()):]; w=np.linspace(0,1,X); x=np.r_[x[:u+X],x[u+X:u+2*X]*(1-w)+y[X:2*X]*w,y[2*X:]]
    return x[:S(n)]
# where each of the recordings holds its note, and which it is (Hz)
NOTE={'63':(162541,10.22,10.50,332),'tape':(479994,2.24,3.10,369),'austin':(828939,1.68,2.40,558),'marquis':(558842,.46,.92,413),'long':(431841,5.2,7.2,427),'two':(545015,5.0,5.46,418),'pair':(705723,.0,.64,422),'reed':(379034,1.32,1.90,418),'mini':(436589,.02,.56,499),'high':(254678,.40,.74,410),'road':(684521,2.86,4.56,402),'alfa':(457425,1.16,1.44,400),'plain':(517673,.04,1.32,440),'dull':(570217,2.52,3.42,388),'nose':(182474,1.28,2.58,397),'toy':(88465,.26,.72,412),'thin':(871628,.32,.56,497),'small':(94868,1.12,1.48,431),'hard':(349922,2.54,2.94,395),'beeps':(438616,4.74,5.04,279),'bright':(66585,.42,.74,332)}
# thirty cars: which recording (or two of them, a third or so apart), its note (midi; near the notes of A flat, and never quite on one), how it's pressed: how long the long one is, how fast it goes on, how dull it is with distance
CARS=[('63',61.1,1.,.52,1.),('dull',68.2,1.,.44,.9),('two',65.15,1.,.55,1.1),('nose',72.1,1.,.40,.8),('tape',63.2,1.,.50,1.),('toy',70.0,1.,.36,.9),('long',67.8,1.,.60,1.2),('mini',60.9,1.,.46,1.),('austin',72.9,1.,.50,1.),('road',65.0,1.,.42,.85),
 ('pair',69.9,1.,.46,.9),('beeps',62.8,1.,.38,.8),('hard',68.1,1.,.52,1.05),('marquis',64.9,1.,.58,1.15),('thin',73.1,1.,.36,.8),(('hard','tape',4),60.1,1.,.50,1.),('small',70.2,1.,.40,.9),(('marquis','tape',4),65.2,1.,.48,1.),('high',62.9,1.,.44,.95),('reed',67.1,1.,.54,1.1),
 (('road','reed',5),61.2,1.,.46,.9),('bright',71.8,1.,.40,.85),('alfa',64.2,1.,.50,1.),(('dull','hard',4),68.0,1.,.42,.9),('hard',63.1,1.,.56,1.2),(('mini','plain',3),70.1,1.,.44,.95),(('hard','long',4),62.0,1.,.40,.8),(('hard','nose',5),66.9,1.,.52,1.),(('tape','reed',4),60.0,1.,.46,1.),(('reed','dull',4),72.0,1.,.38,.85)]
def steady(x,k=.85): e=np.sqrt(np.convolve(np.pad(x*x,S(.03),'edge'),np.hanning(S(.06)),'same')[S(.03):-S(.03)]); return x/np.maximum(e,.06*e.max())**k      # as loud at the end as at the beginning: a horn is on or it's off
def says(who,m,L,gap,j,lo=230,hi=None):      # long, short, short. In no two cars does the same hand press
    r=R(5100+j); L=L*r.uniform(.96,1.04); a=.155*gap*r.uniform(.9,1.15); s1=.135*r.uniform(.85,1.2); s2=.165*r.uniform(.9,1.25); P=((0,L),(L+a,s1),(L+a+s1+a*.8,s2)); n=L+2*a+s1+s2+.1; o=np.zeros(S(n)+400); hi=hi or r.uniform(1150,2100)
    V=[(who,m)] if isinstance(who,str) else [(who[0],m),(who[1],m+who[2]+.08)]
    x=sum(g*nrm(bp(held(NOTE[w][0],NOTE[w][1],NOTE[w][2],L+.1,440*2**((mm-69)/12)/NOTE[w][3]),lo,hi,2)) for (w,mm),g in zip(V,(1.,.6))); x=steady(x)
    for t,d in P: y=fade(x[S(.012):S(.012)+S(d)].copy(),.006,.022); q=S(t); o[q:q+len(y)]+=y
    return bp(o,None,hi*1.7,1)
def overwater(x,seed,wet=.075,more=1.0): return fade(tail(x*np.interp(np.arange(len(x))/len(x),np.linspace(0,1,40),slow(1.,seed,3,3.)[::SR//40][:40]),water,wet,more),.003,.5)      # (the wind takes a little of it, now and then)
def farhorns(): return [overwater(says(w,m,L,g,j),5200+j) for j,(w,m,_,L,g) in enumerate(CARS)]
def hishorn(): return overwater(says(('marquis','two',4),68.0,.70,1.35,77,220,2300),5277,.085,1.3)      # A flat and the C above it, as everybody in Midwood knows it. He takes his time
def windcomes():      # two seconds one only hears it, over the water, coming; at 2.0 it leans on the panes, and goes round the tower
    o=[]
    for j,(i,a,k) in enumerate(((473815,20.,1.),(376533,14.,.96),(473815,31.,1.06))):
        n=5.2; x=unit(speed(bp(f(i,a,a+n*k+.2),240,4200),k)[:S(n)]); lo=unit(speed(bp(f(876000,3.+5*j,3.+5*j+n*k+.2),80,420),k)[:S(n)]); top=unit(noise(n,[[500,-10],[1300,0],[2600,-3],[5200,-12]],5310+j)*slow(n,5320+j,14,10.))
        e=en([0,.5,1.3,1.9,2.25,3.1,n],[.02,.09,.28,.62,1.,.55,0]); y=x*e+.2*lo*en([0,1.2,1.9,2.5,3.4,n],[.02,.10,.4,1.,.5,0])+.5*top*en([0,.8,1.75,2.2,3.,n],[.03,.18,.62,.5,.25,0])
        whist=sum(g*unit(noi(n,h*.98,h*1.02,5340+j*3+q)) for q,(h,g) in enumerate(((640*k,.12),(1010*k,.07))))*en([0,1.9,2.4,3.3,n],[0,.05,1.,.35,0]); rat=np.zeros(S(n)); r=R(5350+j)
        for t in np.cumsum(r.uniform(.045,.11,9)): c=nrm(modes(((1240*r.uniform(.97,1.03),1.,42),(2710,.5,60),(3900,.25,70)),.10)); q=S(2.05+t); rat[q:q+len(c)]+=c*.16*np.exp(-t*2.6)*r.uniform(.4,1)
        o.append(fade(tail(y+whist+rat,dome,.08,.1),.1,.8)[:S(n)])      # (and a pane that sits a little loose)
    return o
def backon():      # brass finds its notch: the light lies on the road again
    return [tail(at_(.42,(nrm(cut(521127,a,.10,350,5200,k,.002,.05)),0,-7),(nrm(modes(((640*k,1.,34),(1690*k,.55,46),(3050*k,.2,60)),.22)),.045,-1),(thud(118*k,.12,40,5400+j,.1),.045,-3)),dome,.12,.25) for j,(a,k) in enumerate(((1.3,1.),(1.9,1.05),(2.4,.95)))]
def onbrass(): return tail(at_(.8,(nrm(cut(637863,6.88,.08,300,4200,.8)),.02,-9),(nrm(bp(f(527421,.2,.7),700,5200)*en([0,.12,.5],[.1,1,.0])),0,-6),(nrm(modes(((588,1.,20),(1570,.4,32)),.4)),.05,-11),(thud(96,.18,28,5410,.1),.03,-6)),dome,.12,.3)
def stepsdown():      # nine iron steps, going down: each further off, and round the other side of the wall
    x=[]; A=(.58,1.17,1.72,2.25,2.80,3.35,3.88,4.40,4.92)
    for j,a in enumerate(A): x.append((nrm(cut(480641,onset(480641,a-.12,a+.16)-.004,.34,130,5200*.80**j,.94,.002,.16)),.45+.52*j,-1.9*j))
    return fade(sum(tail(bp(at_(5.3,q),None,6000*.80**j,1),dome,.10+.05*j,1.) for j,q in enumerate(x)),.002,1.)
def roadfar(L=12.):      # a string of cars on a wet road, from a tower: hardly tires any more, a breath along the ground
    return unit(rec(438057,8.,L,110,1300,win=1.6,k=.8)+.6*unit(noise(L,[[90,-8],[260,0],[700,-6],[1700,-18],[4000,-40]],5420)*slow(L,5421,6,5.)))
def hisdoor(): return fade(tail(bp(at_(1.0,(nrm(blow(486692,7.8,8.3,.45,150,3000,1.,.25)),0,0),(nrm(cut(848306,5.65,.2,500,4000)),.03,-14)),None,2600,1),water,.03,.9),.002,.6)      # from right below, sixty feet down
def slowrms(x,w=.5): return np.sqrt(np.convolve(x*x,np.ones(S(w))/S(w),'same')+1e-9)
def hisleaves():      # a big old engine that's in no hurry: away, down the light, and small
    x=speed(bp(f(481679,5.2,19.8),52,2600),.97); n=len(x)/SR; a=x/np.maximum(slowrms(x),.12*np.abs(x).max())      # (its own coming and going taken out: here it only goes)
    e=np.interp(np.arange(len(a))/SR,[0,.8,2.5,6.,10.,n],[.12,.9,1.,.42,.12,.0]); k=np.interp(np.arange(len(a))/SR,[0,3,9,n],[0,.15,.9,1]); return fade(tail((bp(a,None,2400,1)*(1-k)+bp(a,None,420,1)*k)*e,water,.18,.8),.2,2.)
def closes():      # the water comes over the road, from both sides, nine seconds. One doesn't hear it. One hears that the road has stopped: a sheet that slides, next to nothing, and in the middle it lies down
    n=10.5; t=T(n); L=[unit(noise(n,[[180,-10],[420,0],[900,-3],[2000,-13],[4800,-28]],5500+s)*slow(n,5510+s,7,5.))*en([0,2.5,6.5,8.6,9.6,n],[.0,.4,1.,.8,.2,0]) for s in(0,1)]
    c=.12+.38*np.clip(t/8.8,0,1); return np.stack([fade(L[0]*(1-c)+L[1]*c,.6,1.2),fade(L[1]*(1-c)+L[0]*c,.6,1.2)],1)
def nobody(L=17.):      # and then nobody. A lot of water that isn't doing anything: far down it touches the wall, now and then
    o=[]
    for s in(0,1):
        bed=unit(noise(L,[[60,-26],[110,-12],[220,-2],[420,0],[900,-9],[2200,-26],[6000,-48]],5600+s)*slow(L,5610+s,4,5.)); y=bp(f(464799,(1.,14.)[s],(1.,14.)[s]+L+2.),220,1500); m=3.2*np.median(np.abs(y)); lap=ring(bp(m*np.tanh(y/m),200,1300,3),L,2.); o.append(.6*bed+unit(lap))
    return np.stack(o,1)
def morning(L=15.): return np.stack([unit(noise(L,[[60,-8],[160,-1],[420,0],[1100,-8],[2600,-19],[6000,-38]],5620+s)*slow(L,5630+s,5,6.))+.8*unit(ring(bp(f(464798,(3.,24.)[s],(3.,24.)[s]+L+2.),220,3600),L,2.)) for s in(0,1)],1)
def cupgiven(): return tail(at_(1.3,(nrm(cut(460242,onset(460242,.95,1.1)-.004,.30,500,9000,1.,.002,.12)),0,-2),(nrm(cut(460242,onset(460242,2.95,3.05)-.004,.30,300,9000,1.,.002,.14)),.62,-7)),dome,.10,.3)
def ridewind(L=8.): return unit(unit(rec(267899,24.5,L,70,900,xf=1.5,win=1.,k=.7))+.55*noise(L,[[120,-30],[300,-10],[700,0],[1400,-4],[2800,-13],[6000,-30]],5301)*(1+.35*np.sin(2*np.pi*3*T(L)/L)*np.sin(2*np.pi*5*T(L)/L+1)))      # thirty miles an hour in the ears, in a shopping cart
def lightclunks():      # the box on the pole at an empty crossing: the relay falls over in it, and the tin rings a little
    return [fade(tail(at_(.9,(nrm(cut(112844,1.43,.26,130,6500,k,.002,.12)),0,0),(nrm(cut(384701,.015,.10,900,7000,1.05*k,.001,.06)),.045,-7),(modes(((212*k,1.,18),(527*k,.5,24),(918*k,.25,30)),.4),.0,-13)),yard,.12,.6),.002,.4) for k in(.92,1.06)]
E5={'ride-wind':(ridewind,-32,1,40),'light-clunk':(lightclunks,-27,0,48),
 'sweeper':(sweeper,-34,1,40),'sweep-brush':(sweepbrush,-34,1,48),'sweep-up':(sweepup,-28,0,48),'sweep-down':(sweepdown,-28,0,48),'sea-below':(seabelow,-40,1,40),'cart-roll':(cartroll,-36,1,40),'cart-push':(cartpush,-34,1,40),'cart-tin':(carttin,-36,1,48),'cart-land':(cartlands,-31,0,48),'cart-squeak':(cartsqueaks,-38,0,40),'cart-jam':(cartjams,-25,0,48),'cart-kick':(cartkicks,-25,0,48),'cart-sigh':(cartsighs,-31,0,40),'beam-over':(beamover,-41,0,40),
 'his-laugh':(hislaughs,-24,0,56),'car-inside':(carinside,-38,1,40),'far-horn':(farhorns,-33,0,32),'far-horn-his':(hishorn,-28.5,0,40),'wind-comes':(windcomes,-28,0,48),'beam-back':(backon,-36,0,40),'on-brass':(onbrass,-38,0,40),'steps-down':(stepsdown,-34,0,40),'road-far':(roadfar,-42,1,32),'door-below':(hisdoor,-32,0,40),'his-leaves':(hisleaves,-32,0,40),'water-closes':(closes,-50,0,48),'nobody':(nobody,-48,1,40),'morning-water':(morning,-42,1,48),'cup':(cupgiven,-36,0,40)}
if __name__=='__main__': four.render(E5,_a[1],_a[2:])
