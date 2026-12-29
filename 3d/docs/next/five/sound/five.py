"""The sounds of Story Mode, chapter 1 (what each one is for: js/features/fivemin/sound.js).   python five.py outdir [name …]
CC0 = the folder with the recordings of CREDITS.md (<number>.mp3). The rest is computed. Loops are written with .35 s of themselves before and after, and the page goes round inside."""
import os,sys; _a=sys.argv; sys.argv=[_a[0]]; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../story/sound/make'))
from sea import *; import sea,json
near=room(.30,3.,3400,51,.6)[:,0]; hall=room(.65,5.,3000,52,1.0)[:,0]; shaft=room(1.7,7.,2300,53,2.2)[:,0]; yard=street(54)[:,0]; dome=room(.85,3.2,4200,55,1.2)[:,0]
hz=lambda m: 440*2**((m-69)/12); T=lambda n: np.arange(S(n))/SR
def nrm(x,d=0): return peak(x,d)
def onset(i,a,b):      # where the blow is, between a and b
    x=f(i,a,b); e=np.convolve(np.abs(x),np.ones(96)/96,'same'); j=int(np.argmax(e)); th=e[j]*.18
    while j>0 and e[j]>th: j-=1
    return a+j/SR
def cut(i,a,n,lo=None,hi=None,k=1.,fi=.004,fo=.08): return fade(speed(bp(f(i),lo,hi)[S(a):S(a+n)],k),fi,fo)
def blow(i,a,b,n,lo=None,hi=None,k=1.,fo=.12): return cut(i,max(0,onset(i,a,b)-.004),n,lo,hi,k,.002,fo)
def noi(n,lo,hi,seed): return unit(bp(R(seed).standard_normal(S(n)),lo,hi))
def thud(hzz,n=.3,d=26,seed=0,click=.25): t=T(n); return fade(np.sin(2*np.pi*(hzz*t+hzz*.35*(1-np.exp(-t*30))/30))*np.exp(-t*d)+click*noi(n,200,1600,seed)*np.exp(-t*90)*.3,.002,.05)
def modes(L,n): t=T(n); return sum(g*np.sin(2*np.pi*h*t+i*1.7)*np.exp(-t*d) for i,(h,g,d) in enumerate(L))*np.minimum(1,t/.0015)
def rec(i,a,L,lo,hi,xf=2.,win=1.2,k=.6): return unit(even(ring(bp(f(i,a,a+L+xf),lo,hi),L,xf),win,k))
def bend(x,pts): n=len(x); u,v=zip(*pts); r=np.interp(np.arange(n)/SR,u,v); return np.interp(np.clip(np.cumsum(r)-r[0],0,n-1),np.arange(n),x)
LU=lambda x: float(loud(x if len(x)>=S(.85) else np.r_[np.zeros(S(.4)),x,np.zeros(S(.4))]))
# ═══ 1 · THE STORM ═══
def rainroof(L=11.): return .85*rec(679357,30,L,130,7000)+.45*rec(535870,9,L,300,6500)+.3*rec(344460,2,L,180,4200)
def rainground(L=12.): return .9*rec(583790,18,L,260,9000)+.55*rec(200272,8,L,300,7500)
def rainher(L=9.): return .9*rec(330292,10,L,220,7000,k=.4)+.4*rec(484724,20,L,300,5000)      # (on a hood, on a crate: single drops, close)
def rainglass(L=10.): return .9*rec(869851,8,L,240,6500,k=.4)+.4*rec(592345,6,L,180,3000)
def umbrella(L=8.): return rec(330292,22,L,150,5200,k=.3)
def windlow(L=13.): return .8*rec(876000,1,L,110,1500,win=2.5,k=.45)+.7*rec(473815,17,L,120,1600,win=2.5,k=.45)
def howl(L=12.):      # the wind finds the railing, the rope, the keyhole. Bands of noise that wander: never in tune with each other for long, so it's no voice, no chord and no siren
    t=np.arange(S(L))/S(L)*2*np.pi; x=np.random.default_rng(61).standard_normal(S(L)); o=np.zeros(S(L)); X=np.fft.rfft(x)
    for j,(h,w,g) in enumerate(((330,.22,1.),(520,.20,.7),(810,.18,.4))):
        r=R(70+j); k=[(r.uniform(.4,1),r.uniform(0,6.3)) for _ in range(4)]; path=sum(a*np.sin((n+1)*t+p) for n,(a,p) in enumerate(k)); path=path/np.abs(path).max()
        ph=2*np.pi*np.cumsum(h*(2**(path*.22)))/SR; ph+=t/(2*np.pi)*((2*np.pi*round(ph[-1]/(2*np.pi)))-ph[-1]); E_=np.exp(-np.arange(len(X))/L/(h*w)); lo=np.fft.irfft(X*E_,S(L)); q=np.fft.irfft(np.roll(X,977*(j+1))*E_,S(L)); o+=g*(unit(lo)*np.cos(ph)+unit(q)*np.sin(ph))*dB(slow_(L,80+j,4,7.))
    return .7*unit(o)+.7*rec(473815,4,L,300,3000,win=2.5,k=.4)
def slow_(L,seed,k,deep): return 20*np.log10(sea.slow(L,seed,k,deep))
def gust():      # it comes from out over the water: for one second one only hears it, then it is there (the page pushes at 1.0 s)
    o=[]
    for j,(i,a) in enumerate(((473815,20.),(376533,14.),(876000,4.))):
        n=3.6; t=T(n); e=np.interp(t,[0,.25,.75,1.0,1.18,2.5,3.6],[0,.03,.22,.62,1,.55,0]); x=unit(bp(f(i,a,a+n),120,3000))[:len(t)]; x=np.pad(x,(0,len(t)-len(x))); top=unit(bp(R(90+j).standard_normal(len(t)),500,4800))*e**2.*.6; o.append(fade(x*e+top+at_(n,(thud(64,.4,11,j,.1),1.02,-9)),.05,.5))
    return o
def seastorm(L=14.): return .8*rec(616222,4,L,60,2600,win=3.,k=.5)+.6*rec(331225,20,L,70,3200,win=3.,k=.4)
def breaker():      # one wave on the stones, and what runs back between them
    o=[]
    for a,n in((1.7,4.2),(8.7,4.),(32.0,4.4),(35.9,4.4)): x=bp(f(616596,a,a+n),60,6500); o.append(fade(unit(x)*np.interp(T(len(x)/SR),[0,.7,1.6,n],[.35,1,.8,0])+at_(len(x)/SR+.001,(thud(46,.8,6,3,.0),.75,-3))[:len(x)],.25,1.2))
    return o
def waveroad():      # it comes over the road, runs up to the car (3.1 s), stands, and drags back (until 8.3 s): the page's own times (tower.js › the wave)
    n=8.6; t=T(n); a=unit(bp(f(575902,38.0,46.6),70,6000)); b=unit(bp(f(616222,36.,44.6),50,3000)); c=unit(bp(f(803187,14,22.6),350,7500)); return fade(a*np.interp(t,[0,1.0,2.3,3.1,4.2,8.6],[.05,.7,1,.7,.3,0])+.9*b*np.interp(t,[0,.8,1.8,3.2,5,8.6],[.1,.9,1,.35,.15,0])+.8*c*np.interp(t,[0,2.6,3.6,5.5,8.0,8.6],[0,.15,.55,.8,.15,0]),.2,.5)
def crack(): return [fade(tail(bp(f(i),42,9000)[S(onset(i,a,b)-.006):][:S(n)],yard,.12,.1),.002,3.2) for i,a,b,n in((840628,.3,1.2,6.),(243614,7.,8.2,7.5),(717907,.4,1.5,6.5))]      # quite near: the tear first
def roll(): return [fade(tail(bp(f(i),40,1500)[S(a):S(a+n)],W,.18,.4),.12,3.) for i,a,n in((567945,1.7,7.),(616992,1.,8.),(534023,.8,7.))]
def far(): return [fade(tail(bp(f(i),38,420)[S(a):S(a+n)],W,.3,.5),.8,3.4) for i,a,n in((717845,2.,8.),(717845,21.5,8.),(572443,3.,8.))]
def tireswet(L=8.): return .8*rec(396488,1.,L,300,7000,win=1.)+.5*rec(521766,6,L,60,700)
def wipers():      # over, and back: 1.45 s, the rubber turns at each end
    x=bp(f(541292),230,6500)+.5*bp(f(541292),110,230); L=2.9; r=np.zeros(S(L)); q=[onset(541292,a,a+1.0) for a in(8.4,9.6,10.8,12.0)]; lay(r,fade(x[S(q[0]-.10):S(q[0]+.75)],.05,.25),.05); lay(r,fade(speed(x[S(q[1]-.10):S(q[1]+.75)],1.08),.05,.25),.80,.75); lay(r,fade(x[S(q[2]-.10):S(q[2]+.75)],.05,.25),1.50,.95); lay(r,fade(speed(x[S(q[3]-.10):S(q[3]+.75)],1.06),.05,.25),2.25,.75); return r
def dooropen(): return blow(563298,.8,1.5,.9,70,7000,1.,.4)
def doorshut(): return at_(1.1,(nrm(blow(486692,7.8,8.3,.7,55,4200,1.,.4)),0,0),(nrm(cut(848306,5.65,.3,400,6000)),.03,-16))
def wipe(): return [fade((lambda x: x*np.hanning(len(x)))(bp(f(701647,a,a+.55),500,5200)),.05,.1) for a in(4.0,9.7)]
# ═══ 2 · THE ROPE ═══
def pull():      # a wet hand closes on it, it takes the weight, the fibres give a little. (At their own speed: slowed down, a rope sounds like something else altogether)
    o=[]
    for j,(g,n) in enumerate(((20.46,.34),(14.66,.42),(15.93,.42),(17.12,.40),(18.22,.40),(19.30,.38))): h=(0,2)[j%2]; o.append(tail(fade(at_(.8,(nrm(speed(bp(f(624485,h,h+.5),180,2600)[:S(.24)],.8+.05*(j%3))*np.interp(np.arange(len(speed(bp(f(624485,h,h+.5),180,2600)[:S(.24)],.8+.05*(j%3)))),[0,300,7000],[0,1,0])),0,-9),(nrm(fade(speed(bp(f(231438,g,g+n),260,5200),.96+.03*(j%3)),.03,.16)),.07,0),(thud(92,.2,30,j,.15),.11,-8)),.004,.15),near,.12,.12))
    return o
def slip():
    o=[]
    for a in(2.2,13.2): x=speed(bp(f(394222,a,a+.55),300,5200),1.25); o.append(tail(fade(x*np.interp(np.linspace(0,1,len(x)),[0,.15,1],[.3,1,0]),.01,.12),near,.1,.1))
    return o
def creak(): return [tail(fade(speed(bp(f(i,a,a+n),200,4600),k),.05,.25),near,.12,.15) for i,a,n,k in((231438,18.0,1.0,.90),(677152,3.0,1.0,.92),(693244,21.0,1.1,.90),(547862,9.6,1.1,.95),(590171,1.4,1.0,.88))]
def pulley(): return [tail(fade(speed(bp(f(820118,a,a+n),380,4600),.9),.10,.25),yard,.2,.3) for a,n in((.25,1.1),(4.3,.85),(18.7,.75))]
def knock(): return [tail(at_(.6,(nrm(blow(i,a,b,.33,70,3600,k,.15)),0,0),(thud(h,.35,18,j,.1),0,-3),(modes(((1310,.5,14),(2480,.35,20),(3920,.2,30)),.5),.012,-17)),shaft,.10,.35) for j,(i,a,b,k,h) in enumerate(((667655,0,.1,.80,74),(667654,0,.1,.74,68),(461174,.6,.8,.78,80)))]      # crate against a tower; and the big glass on it hums for a moment
def kick(): return [tail(at_(.7,(thud(62,.5,13,j+5,.35),0,0),(nrm(cut(401346,a,.28,120,2600,.8,.002,.15)),.0,-7),(nrm(cut(668606,b,.5,600,5200,1.,.01,.3)),.10,-17)),shaft,.12,.4) for j,(a,b) in enumerate(((3.97,8.34),(4.5,1.62)))]
def glass():      # a fingernail on a bulb as big as a fridge: low for glass, and long
    return [tail(modes(((q*620,1.,5.5),(q*1688,.55,8),(q*3170,.28,12),(q*4990,.12,18)),1.2),near,.15,.3) for q in(1.,1.09)]
def hook(): return tail(at_(.8,(nrm(blow(188194,2.8,3.3,.35,300,6500,.7)),0,0),(nrm(modes(((640,1.,16),(1490,.6,20),(2730,.4,26)),.5)),.01,-8),(nrm(fade(speed(bp(f(231438,16.0,16.4),220,4200),.9),.03,.15)),.14,-3)),yard,.2,.2)
def strap(): return [tail(at_(.7,(nrm(fade(speed(bp(f(744123,a,a+.55),200,6000),1.),.02,.2)),0,-3),(nrm(blow(848306,b,b+.3,.18,600,7000)),.36,0)),near,.1,.1) for a,b in((.45,4.7),(1.95,5.05))]
def gullcall():      # one bird, close, with an opinion
    return [tail(fade(bp(f(538016,a,a+n),650,7000),.02,.10),yard,.22,.3) for a,n in((13.75,.55),(14.6,1.35))]
def gullwings(): return [fade(speed(bp(f(395242,a,a+n),190,5200),k),.05,.35) for a,n,k in((3.05,1.6,.85),(1.6,1.45,.88))]
def gullsits(): return tail(at_(.35,(nrm(cut(637863,1.62,.05,1400,7000)),0,-4),(nrm(cut(637863,3.14,.05,1600,7000)),.055,-7),(modes(((2100,1.,60),(3350,.6,70)),.1),0,-9)),near,.1,.1)
def herroom(L=8.):      # through the pane, two hands' width away: a clock, a kettle that has just stopped, and no storm at all
    o=.35*rec(637570,14,L,110,900,k=.2); tick=np.zeros(S(L)); w=lambda k,g: modes(((1050*k,1.,55),(2350*k,.5,75),(410*k,.7,45)),.12)*g
    for j in range(8): lay(tick,w(1.,1.),j*1.0); lay(tick,w(.84,.7),j*1.0+.5)
    return .5*o+1.0*rbp(rconv(tick,near[:S(.4)])*.4+tick,150,2600)/rms(tick)*.5
def inbulb():      # the lightning goes into it: a snap, and for two seconds it's lit in her arms: the wire sings, sinks, and is gone
    n=2.9; t=T(n); e=np.interp(t,[0,.02,.25,2.0,2.35,2.9],[0,1,.7,.5,.1,0]); h=sum(g*np.sin(2*np.pi*120*k*t+k) for k,g in((1,.5),(2,1.),(3,.5),(4,.55),(6,.35),(8,.22),(12,.12))); s=unit(bp(f(522690,8,8+n),900,7500))*np.exp(-t*7); x=1.5*unit(h)*e*(1+.18*np.sin(2*np.pi*13*t)*np.interp(t,[0,1.2,2.4],[0,.2,1]))+1.1*s+modes(((620,1.,3.),(1688,.7,4),(3170,.4,6)),n)*.3; return fade(tail(x,near,.12,.2),.002,.4)
def ember(L=6.):      # what's left in the wire: hardly a sound, warm, it ticks as it cools
    o=.6*unit(rec(454067,3,L,200,2600,k=.1)); r=R(95); tk=np.zeros(S(L)); 
    for j in range(13): lay(tk,modes(((r.uniform(2400,4200),1.,120),(r.uniform(5000,6500),.4,160)),.05),r.uniform(0,L),r.uniform(.3,1))
    t=np.arange(S(L))/SR; return 1.0*o+.35*unit(np.sin(2*np.pi*120*t)+.5*np.sin(2*np.pi*240*t))*sea.slow(L,94,5,6.)+.7*tk/rms(tk)
# ═══ 3 · THE LIGHT ═══
def unscrew(): x=speed(bp(f(521127,1.05,3.35),240,6000),1.0); return tail(fade(at_(1.75,(nrm(x[:S(1.3)]),0,0),(nrm(modes(((520,1.,20),(1410,.6,26)),.25)),1.32,-10)),.01,.2),dome,.16,.3)
def olddown(): return tail(at_(.8,(nrm(modes(((560,1.,16),(1522,.5,22),(2860,.25,28)),.6)),0,-4),(thud(110,.25,24,7,.3),0,-1),(nrm(cut(637863,6.88,.08,500,5000)),.09,-12)),dome,.16,.3)
def seated(): return tail(at_(.7,(thud(84,.4,18,8,.3),0,0),(nrm(blow(188194,1.2,1.7,.25,250,5000,.7)),.02,-6),(nrm(modes(((620,1.,9),(1688,.5,12)),.6)),.02,-13)),dome,.16,.3)
def push(): return tail(at_(.45,(thud(102,.22,30,9,.2),0,0),(nrm(modes(((740,1.,30),(1980,.5,42)),.2)),0,-12)),dome,.12,.2)
def wrong(): return [tail(fade(at_(.35,(nrm(speed(bp(f(521127,a,a+.13),500,5500),k)),0,0),(nrm(modes(((910*k,1.,42),(2210*k,.6,55)),.15)),.02,-7)),.003,.08),dome,.12,.2) for a,k in((1.36,.95),(1.68,.88),(1.96,1.02))]
def turning(): return [tail(fade(speed(bp(f(521127,a,a+.22),280,5500),k),.01,.08),dome,.12,.15) for a,k in((1.36,.74),(1.94,.76),(2.2,.72),(2.46,.75),(2.75,.73))]
def click():      # the one everybody waits for: two parts, metal, home; under it something that a hand feels
    return tail(at_(1.0,(nrm(blow(637863,1.4,1.9,.16,300,9000)),0,-3),(nrm(blow(451933,1.4,1.8,.5,90,8000,1.,.3)),.045,0),(thud(72,.45,14,10,.15),.045,-3),(nrm(modes(((620,1.,6),(1688,.5,8),(3170,.2,10)),.9)),.05,-15)),dome,.22,.5)
def lampon():      # current, then light: it swells up out of nothing and stays as a hum
    n=3.2; t=T(n); e=np.interp(t,[0,.45,1.1,3.2],[0,.12,1,.0]); return fade(tail((unit(sum(g*np.sin(2*np.pi*60*k*t) for k,g in((1,.8),(2,1.),(3,.3),(4,.4),(6,.2))))*e+.35*modes(((620,1.,1.6),(930,.6,1.8),(1240,.4,2.2)),n)*np.interp(t,[0,.8,1.4],[0,.3,1])),dome,.2,.4),.05,.8)
def hum(L=6.): t=np.arange(S(L))/SR; return unit(sum(g*np.sin(2*np.pi*60*k*t+k) for k,g in((2,1.),(4,.4),(6,.22),(8,.1))))*sea.slow(L,96,3,1.2)+.5*rec(454067,8,L,180,3000,k=.1)
def turn(L=5.):      # tons of brass and glass on little wheels: the page plays it slower and faster with her push
    a=rec(216605,15,L,160,4000,win=.5,k=.8); w=rec(232136,.3,L,160,3600,xf=.9,win=.5,k=.5); t=np.arange(S(L))/S(L)*2*np.pi; g=noise(L,[[40,-8],[75,0],[150,-4],[400,-14],[1200,-30]],97); return a+.4*w+.3*g*(1+.25*np.sin(14*t))
def joint(): return [tail(at_(.5,(thud(h,.35,20,20+j,.3),0,0),(nrm(blow(188194,a,a+.5,.2,300,3500,.62)),.0,-9)),dome,.18,.35) for j,(h,a) in enumerate(((66,4.0),(78,5.3),(81,8.4)))]
def motorcatch():      # it tries once, it tries again, it catches: 3.4 s, and goes over into the loop
    n=4.6; t=T(n); a=bp(f(139663,1.6,1.6+n),45,3400); a=np.pad(unit(a),(0,8))[:len(t)]; m=np.interp(t,[0,.18,.5,.75,1.1,1.5,2.0,3.0,4.6],[0,.7,.1,.9,.25,1,.9,1,.9]); u=np.interp(t,[0,.5,.75,1.2,3.,4.6],[.5,.35,.6,.45,1.,1.]); ph=2*np.pi*np.cumsum(58*u)/SR; o=unit(np.sin(ph)+.6*np.sin(2*ph)+.35*np.sin(3*ph)+.2*np.sin(5*ph))*m
    return fade(tail(.8*o+.55*a*m+at_(n,(nrm(blow(451933,.1,.4,.4,90,6000)),0,4),(thud(60,.5,12,30,.2),.72,4),(thud(56,.6,10,31,.2),1.45,6)),dome,.2,.05),.004,.35)
def motor(L=4.8):      # it runs, and somewhere in it a cog has been worn down since before she was hired: long, short, short. Nobody will notice
    t=np.arange(S(L))/SR; h=unit(np.sin(2*np.pi*58.3333*t)+.6*np.sin(2*np.pi*116.6667*t+1)+.35*np.sin(2*np.pi*175*t)+.18*np.sin(2*np.pi*291.6667*t)); o=.75*h+.45*rec(139663,5.5,L,60,2600,xf=.4,k=.2); c=np.zeros(S(L))
    for j in range(3):
        for u,h_,g in((0,300,1.),(.8,410,.75),(1.2,410,.75)): lay(c,modes(((h_,1.,28),(h_*2.7,.5,40),(h_*4.4,.3,60)),.2),j*1.6+u,g)
    return o+.55*rconv(c,dome[:S(.6)])/rms(c)*.5+.35*c/rms(c)*.5
def van():      # far down there somebody turns the key
    x=bp(f(432637,.1,6.),70,1900); return fade(tail(unit(x)*np.interp(T(len(x)/SR),[0,.8,1.4,3,5.9],[.8,1,.8,.6,0]),yard,.3,.2),.05,1.8)
def hornfar():      # the pink car's own two notes, from below, over water: long, short, short
    n=3.2; o=np.zeros(S(n)); q=lambda h,t: np.sign(np.sin(2*np.pi*h*t))
    for a,b in((0,.75),(1.0,1.2),(1.42,1.62)): t=T(b-a+.06); e=np.minimum(1,t/.02)*np.interp(t,[0,b-a,b-a+.05],[1,1,0]); i=S(a); o[i:i+len(t)]+=(q(415.3,t)+q(523.25,t))*e
    o=bp(o,260,1500); return fade(tail(tail(o,yard,.5,.0),W,.35,.6),.004,.8)
def hornvan():      # a minivan behind her, in the open: two reedy horns a third apart, one short, then one that means it. The metal disc sings on top, and they speak a moment late
    n=1.9; o=np.zeros(S(n))
    for a,b in((0,.17),(.34,1.12)):
        t=T(b-a+.05); e=np.minimum(1,t/.014)*np.interp(t,[0,b-a,b-a+.045],[1,1,0]); i=S(a)
        for h,g in((349.2,1.),(440.4,.9)):
            p=2*np.pi*h*(t-.0011*np.exp(-t*60)); x=sum(np.sin(k*p+k*k*.21)*(1/k**.75)*(1+2.2*np.exp(-((k*h-2350)/620)**2)) for k in range(1,15)); o[i:i+len(t)]+=g*x*e*(1+.03*np.sin(2*np.pi*27*t))
    return fade(tail(bp(o,300,5200),yard,.22,.35),.003,.4)
# ═══ MIREL'S TUNE ═══ long, short, short, six times, and one long one at the end. Its first and last note are the horn's
TUNE=[(68,2),(70,1),(72,1),(72,2),(70,1),(68,1),(75,2),(73,1),(72,1),(70,2),(72,1),(73,1),(72,2),(68,1),(65,1),(63,2),(67,1),(70,1),(68,6)]
def window(m,n=2.6): t=T(n); h=hz(m); r=R(int(m)); return fade((np.sin(2*np.pi*h*t)*np.exp(-t*2.1)+.28*np.sin(2*np.pi*2*h*t+.4)*np.exp(-t*3.4)+.12*np.sin(2*np.pi*3.01*h*t)*np.exp(-t*6)+.10*np.sin(2*np.pi*5.4*h*t)*np.exp(-t*16))*np.minimum(1,t/.006)*(1+.05*np.sin(2*np.pi*4.6*t))+.02*noi(n,h*1.5,h*4,int(m))*np.exp(-t*40),.002,.6)
def windows(): return [tail(window(m),hall,.35,.5) for m in(65,72)]
# ═══ 4 · THE AFTERNOON ═══
def tiresdry(L=9.): return .85*rec(521766,20,L,55,1700,win=1.)+.4*rec(744443,16,L,90,2600,win=1.)
def coin(): return [fade(_coin(h),.001,.25) for h in(415.3,830.6,1661.2)]
def _coin(h): c=nrm(blow(402935,.7,.9,.07,2500,9800,1.,.05)); x=modes(((h,1.,7.5),(h*2.004,.55,6.),(h*2.76,.22,16),(h*5.40,.12,26)),.95); x[:len(c)]+=.22*c; return x
def rowall():      # all eight: they ring once more, together
    return tail(at_(1.9,*[(_coin(hz(m)),.0+j*.055,-j*1.2) for j,m in enumerate((68,72,75,80,84))]),hall,.3,.4)
def ringcar(): return at_(2.3,*[(modes(((hz(m),1.,9),(hz(m)*3.0,.18,18),(hz(m)*2,.3,12)),.5),t,0) for t in(0,1.15) for m,t in((80,t),(87,t+.13),(84,t+.26),(87,t+.39))])
def hangup(): return tail(at_(.4,(nrm(blow(774256,0,.2,.16,250,5000)),0,0),(modes(((880,1.,40),),.12),.09,-15)),near,.1,.05)
def line(L=8.):      # her kitchen, through a telephone: the window's open, a clock, something on the stove
    c=np.zeros(S(L)); x=bp(f(331370),300,3400)
    for j in range(8): a=onset(331370,2.0+(j%5)*1.0,2.95+(j%5)*1.0); lay(c,fade(x[S(a-.01):S(a+.12)],.004,.05),j*1.)
    return .8*rec(637570,16,L,320,3300,k=.2)+.4*noise(L,[[300,0],[1000,-3],[3400,-6]],98)+.5*c/rms(c)*.6
def laundry(L=6.): x=bp(f(245839),110,4200); return unit(even(ring(x[S(12):S(12+L+1.5)],L,1.5),1.,.5))
def foil(): return [fade(bp(f(846261,a,a+n),500,8500),.02,.12) for a,n in((13.2,.7),(24.4,.6),(31.0,.8))]
def goodradio():      # a little band at the end of a tin tube, about 1962: bass, a guitar on the off-beats, brushes, a vibraphone that isn't in a hurry. 16 bars, A flat, round and round. (Not Mirel's tune.)
    q=60/104; L=64*q; N=S(L); o=np.zeros(N); r=R(200)
    def pl(m,n,br,g):      # a plucked string
        p=int(SR/hz(m)); b=R(int(m*7)).standard_normal(p); b=np.convolve(np.r_[b,b],np.ones(br)/br,'same')[:p]; y=np.zeros(S(n)); y[:p]=b
        d=np.zeros(S(n)); d[:p]=b; k=.5
        from scipy.signal import lfilter; e=np.zeros(S(n)); e[:p]=b; return fade(unit(lfilter([1],np.r_[1,np.zeros(p-1),-.498*g,-.498*g],e)),.002,.06)
    ch={'Ab':(44,(63,67,72)),'Fm':(41,(63,68,72)),'Bbm':(46,(61,65,68)),'Eb':(39,(61,67,70)),'Db':(49,(60,65,68)),'C7':(48,(58,64,67))}; P=['Ab','Fm','Bbm','Eb','Ab','Fm','Bbm','Eb','Db','Db','Ab','Fm','Bbm','Eb','Ab','Eb']; F={'Ab':51,'Fm':48,'Bbm':41,'Eb':46,'Db':44,'C7':43}
    mel=[(0,75,1.5),(1.5,72,.5),(2,70,1),(3,72,1),(4,68,3),(8,70,1.5),(9.5,73,.5),(10,72,1),(11,70,1),(12,67,2.5),(16,75,1.5),(17.5,77,.5),(18,75,1),(19,72,1),(20,80,2),(22,77,1.5),(24,75,1),(25,73,1),(26,70,1.5),(27.5,68,.5),(28,70,3),(32,77,2),(34,80,1),(35,77,1),(36,77,.5),(36.5,75,.5),(37,73,2),(40,75,1.5),(41.5,72,.5),(42,68,2),(44,72,1),(45,75,1),(46,72,1.5),(48,73,1.5),(49.5,70,.5),(50,68,1),(51,65,1),(52,67,1),(53,70,1),(54,73,1.5),(56,72,1),(57,70,.5),(57.5,68,2.5)]
    sw=lambda b: (int(b)+(.62 if b%1 else 0))*q
    for i,c in enumerate(P):
        b=i*4; lay(o,pl(ch[c][0],q*1.7,9,.992),sw(b),.95); lay(o,pl(F[c],q*1.7,9,.992),sw(b+2),.85)
        for k in(1,3):
            for j,m in enumerate(ch[c][1]): lay(o,pl(m,q*.55,4,.985),sw(b+k)+j*.009,.26)
        for k in range(4): lay(o,fade(noi(.16,1800,6500,300+i*4+k),.02,.12),sw(b+k)-.02,.07 if k%2==0 else .16); lay(o,fade(noi(.05,3000,8000,400+k),.004,.04),sw(b+k+.5),.05)
    for b,m,n in mel: t=T(max(1.2,n*q+.7)); h=hz(m); y=(np.sin(2*np.pi*h*t)+.35*np.sin(2*np.pi*4*h*t)*np.exp(-t*7))*np.exp(-t*1.7)*(1+.22*np.sin(2*np.pi*5.2*t))*np.minimum(1,t/.004); lay(o,fade(y,.001,.4),sw(b)+r.uniform(-.012,.012),.62)
    o=unit(o); o=np.tanh(o*.55); o=rbp(o,230,4200)+.25*rbp(o,700,1900); return unit(o)+.035*noise(L,[[300,0],[4000,-4]],99)
# ═══ 5 · NIGHT AT HOME ═══
def roomnight(L=10.): return .8*rec(616830,16,L,55,900,k=.2)+.35*rec(637570,20,L,150,2500,k=.2)
def clock(L=8.): c=np.zeros(S(L)); x=bp(f(331370),180,7000); [lay(c,fade(x[S(a-.01):S(a+.22)],.004,.1),j*1.) for j,a in enumerate(onset(331370,2.0+(j%6)*1.0,2.95+(j%6)*1.0) for j in range(8))]; return c+.02*rec(637570,20,L,150,2500)*rms(c)
def stair(): return [tail(at_(.55,(nrm(blow(795500,a,b,.38,70,3800,.95,.18)),0,0),(thud(88,.2,28,40+j,.1),0,-7)),hall,.14,.2) for j,(a,b) in enumerate(((1.8,2.3),(4.4,4.9),(5.4,5.9),(7.0,7.5),(9.6,10.1)))]
def thirdstair():      # everybody in that house steps over it, except when they're on the phone
    return tail(at_(1.5,(nrm(blow(795500,2.6,3.1,.35,80,3800,.92,.18)),0,-6),(nrm(fade(speed(bp(f(677152,7.08,7.62),160,5200),.55),.03,.2)),.10,0),(nrm(fade(speed(bp(f(677152,5.1,5.5),200,5200),.70),.03,.12)),1.02,-9)),hall,.16,.35)
def ringnight():      # on the night table: it buzzes on the wood, and then it rings, small
    n=2.4; o=ringcar()[:S(2.3)]; b=np.zeros(S(n)); t=T(.42); z=np.sign(np.sin(2*np.pi*148*t))*np.interp(t,[0,.03,.38,.42],[0,1,1,0]); z=bp(z,120,1500)*(1+.4*noi(.42,8,40,77)); [lay(b,z,q) for q in(0,1.15)]; b[:len(o)]+=.75*o; return tail(b,near,.2,.2)
def frontdoor(): return tail(at_(1.3,(nrm(blow(637863,4.9,5.3,.12,250,5000,.7)),0,-5),(nrm(fade(speed(bp(f(557378,3.3,4.1),180,4200),.8),.05,.2)),.16,-6)),hall,.18,.3)
def slide(): return [tail(fade(speed(bp(f(792375,a,a+n),110,5200),1.),.04,.25),hall,.16,.2) for a,n in((.10,1.12),(1.58,1.1))]
def slippers(): return [fade((lambda x: unit(x)*np.hanning(len(x)))(bp(f(701647,a,a+.3)[:S(.28)],200,3000)),.02,.08)+1.4*np.pad(thud(120,.15,40,60,.2),(S(.05),S(.08)))[:S(.28)] for a in(3.1,5.9,8.9)]
# ═══ 6 · BUBBE'S STREET, THE GARAGE, IMA'S KITCHEN ═══
def streetday(L=12.):      # nobody about: air, leaves, somebody's sprinkler three lawns down
    return .9*rec(481964,8,L,130,3200,k=.5)+.30*rec(801335,16,L,700,5200,k=.3)+.35*rec(481964,22,L,900,6000,k=.6)
def brakesoft():      # it's called when she has stopped: the last bit of gravel, the car sits down, and the hand brake
    x=bp(f(521766,4,4.6),400,4200); return tail(at_(1.2,(nrm(x)*np.interp(T(.6)[:len(x)],[0,.05,.35,.5],[.2,.7,.2,0]),0,-6),(thud(92,.22,20,70,.1),.12,-14),(nrm(cut(439251,1.32,.55,170,4200,.95,.02,.15)),.42,0)),yard,.10,.2)
def dishgive(): return tail(at_(.9,(nrm(cut(238421,1.85,.75,280,6500,1.,.03,.3)),0,0),(modes(((1180,1.,16),(2630,.5,22),(4100,.2,30)),.4),.16,-9)),yard,.10,.15)
def doorhurry(): return tail(at_(1.3,(nrm(cut(361476,.62,.42,140,5200,1.05,.004,.15)),0,-5),(nrm(cut(232931,.5,.5,80,3400,1.05,.01,.25)),.52,0)),yard,.18,.25)
def earring(): return fade(at_(.35,(nrm(cut(660549,.72,.22,1800,9000,.9,.02,.10)),0,-7),(modes(((3150,1.,70),(5240,.5,90)),.12),.06,0),(modes(((2870,1.,80),(4900,.4,95)),.1),.17,-5)),.004,.1)
def lightpass():      # light makes no sound. This is only the room holding its breath a little as it goes over the ceiling
    n=2.7; t=T(n); e=np.sin(np.pi*np.clip(t/2.4,0,1))**2; return fade((.8*noi(n,120,420,90)+.35*noi(n,420,1500,91)*e+.9*unit(np.sin(2*np.pi*(82*t-1.5*t*t))))*e,.05,.3)
def doorfall(): return tail(at_(1.2,(nrm(cut(232931,.5,.6,60,3000,.92,.006,.3)),0,0),(nrm(cut(398752,.29,.3,150,4200,.95,.003,.15)),.02,-6),(thud(66,.4,13,71,.2),.02,-3)),hall,.22,.4)
def keyfob(): return at_(.3,(nrm(cut(764658,.80,.10,700,7000,1.,.004,.05)),0,-9),(nrm(cut(764658,.93,.12,500,7500,1.,.003,.06)),.09,0))
def carunlock():      # and the car says where it is: four locks at once, twice
    x=nrm(blow(68142,.4,.6,.13,110,3200,1.,.07)); return tail(at_(.6,(x,0,0),(x,.19,-3),(thud(96,.12,40,72,.2),0,-6)),yard,.25,.3)
def relay(): return fade(at_(.25,(nrm(cut(384701,.015,.15,400,6000,1.05,.002,.08)),0,0),(nrm(cut(384701,.22,.12,400,5000,1.1,.004,.08)),.10,-10)),.002,.06)
def boxlift(): return tail(at_(.9,(nrm(cut(864763,.35,.6,160,4600,.95,.05,.25)),0,0),(nrm(cut(465451,7.5,.5,120,3800,1.,.08,.2)),.12,-4),(modes(((620,1.,9),(1688,.5,13)),.5),.22,-20)),hall,.12,.15)
def boxdown(): return tail(at_(.9,(nrm(blow(465451,8.3,8.8,.35,70,3600,.85,.18)),0,0),(thud(70,.35,17,73,.2),0,0),(modes(((620,1.,9),(1688,.5,12)),.6),.02,-28)),hall,.16,.25)
def boxshuffle(): return [tail((lambda x: fade(x*np.interp(np.linspace(0,1,len(x)),[0,.25,.7,1],[.2,1,.7,0]),.02,.1))(speed(bp(f(864763,a,a+.42),130,4600),.9)),hall,.12,.12) for a in(5.6,10.2,15.0)]
def boxtrunk():      # all of it comes to lie on the car: tin, then springs
    sp=lambda h,n: fade(np.sin(2*np.pi*(h*T(n)+h*.05*np.sin(2*np.pi*3*T(n))))*np.exp(-T(n)*7),.03,.1); return tail(at_(1.2,(nrm(blow(465450,3.3,3.6,.3,80,3400,.8,.15)),0,-2),(thud(58,.5,10,74,.2),0,0),(modes(((172,1.,13),(291,.7,16),(468,.45,20),(890,.2,28)),.5),.005,-11),(nrm(cut(820118,4.35,.35,500,3400,.75,.05,.18)),.16,-17),(modes(((620,1.,7),(1688,.5,10)),.7),.03,-26)),hall,.14,.25)
def shoulder(): return [fade((lambda x: unit(x)*np.hanning(len(x)))(bp(f(701647,a,a+.36),180,2600)),.03,.12) for a in(5.4,10.1)]
def stovelight():      # the knob, the sparks, and it takes
    return tail(at_(3.6,(nrm(cut(183994,1.42,.10,300,5000,.8,.004,.05)),0,-7),((lambda x: nrm(np.tanh(x/np.max(np.abs(x))*5)))(cut(262582,.10,3.3,130,4600,1.,.02,1.6)),.22,0)),hall,.10,.15)
def stoveburns(L=6.): return rec(569332,5,L,120,3200,k=.3)
def chairout():      # two short tries, lifted more than pushed
    return tail(at_(1.45,(nrm(cut(325278,13.55,.42,110,3200,.95,.06,.16)),0,0),(nrm(cut(325278,16.1,.34,110,3000,.92,.06,.16)),.66,-3),(thud(128,.12,36,75,.3),1.16,-7)),hall,.12,.18)
def bowldown(): return tail(at_(.7,(nrm(blow(218335,2.1,2.5,.35,120,4800,.95,.2)),0,0),(thud(118,.15,34,76,.2),0,-6)),hall,.10,.18)
def spoon(): return [tail(at_(.55,(nrm(blow(235573,a,b,.16,500,6500,k,.10)),0,0),(nrm(blow(524221,.0,3.,.10,350,3500,1.1,.05)),.24+.03*j,-9 if j%2 else -13)),hall,.08,.12) for j,(a,b,k) in enumerate(((.4,.62,.92),(3.5,3.75,.96),(5.25,5.45,.90),(8.55,8.8,.94)))]
# ═══ 7 · THE MORNING AFTER: TWO DOORS ═══
def streetnoon(L=14.):      # washed clean, nobody about: birds, and one gutter that hasn't finished
    d=bp(f(384971,14,14+L+2),350,3600); return .55*rec(481964,20,L,130,2600,k=.5)+.55*rec(636863,3,L,1700,8000,k=.3)+.13*unit(ring(d,L,2.))
def dishtug():      # the tea towel goes tight, the glass says something, and it's still hers
    return [tail(at_(.5,(nrm(bp(f(701647,a,a+.34),260,3600)*np.interp(T(.34)[:len(f(701647,a,a+.34))],[0,.10,.2,.34],[.1,1,.5,0])),0,0),(modes(((h,1.,24),(h*2.23,.4,34)),.25),.11,-15)),yard,.08,.12) for a,h in((10.1,1180.),(7.2,1310.))]
def curtain(): return [tail(at_(.45,(nrm(cut(547838,a,.34,700,7500,k,.03,.12)),0,0)),near,.10,.12) for a,k in((.27,1.),(2.20,1.06),(4.52,.95))]
def catasks(): return tail(at_(.5,(nrm(cut(618900,.03,.36,500,6000,.97,.02,.13)),0,0)),yard,.12,.2)
def knuckle(): return [tail(at_(.35,(nrm(blow(494569,a,a+.14,.2,110,5200,k,.10)),0,0)),yard,.10,.15) for a,k in((1.68,1.),(1.92,.97),(2.42,1.03))]
def chairunder():      # heard through her door: dragged, set, and pushed home under the handle
    return tail(at_(1.2,(nrm(cut(776164,2.25,.72,90,2300,1.05,.08,.15)),0,-3),(nrm(cut(398752,.42,.22,90,1900,.9,.004,.12)),.76,0),(thud(150,.12,34,80,.3),.94,-9)),hall,.16,.2)
def dooropens(): return tail(at_(1.,(nrm(cut(156001,.58,.75,140,6000,1.,.01,.25)),0,0)),yard,.14,.25)
def doorshuts(): return tail(at_(.9,(nrm(cut(156001,2.92,.75,80,5000,1.,.004,.3)),0,0)),yard,.16,.25)
def stepsup():      # slippers on a stair carpet, 84 and in a hurry: a scuff and a soft give, never a blow (the scene is about a knock); one stair creaks, and a hand comes along on the banister
    o=[]
    for j,(at,a,g) in enumerate(((0,3.1,0),(.40,5.9,-3),(.74,8.9,-1),(1.20,3.1,-4),(1.74,5.9,-3),(2.10,8.9,-7),(2.58,3.1,-7),(2.94,5.9,-11))):
        t=T(.28); x=bp(f(701647,a,a+.3)[:S(.28)],180,2300-150*j); e=np.sqrt(np.convolve(x*x,np.ones(480)/480,'same'))+.15*np.sqrt((x*x).mean()); x=x/e*np.interp(t,[0,.035,.09,.17,.28],[0,1,.45,.3,0])      # (the cloth without its own edges)
        o+=[(nrm(x),at,g-1),(nrm(thud(62+3*(j%3),.26,17,300+j,0)*np.minimum(1,T(.26)/.03)),at+.01,g-6)]      # what gives under the foot
    b=bp(f(540972,2.42,3.5),300,1500); b=nrm(b/np.maximum(.2*np.max(np.abs(b)),np.abs(b)).clip(1e-6)*np.hanning(len(b)))
    return tail(at_(3.6,*o,(nrm(fade(speed(bp(f(677152,7.08,7.62),180,2200),.85),.06,.2)),1.28,-5),(b,.35,-20),(b,1.9,-23)),hall,.25,.4)
def tin(j): return modes(tuple((h*(1+.03*j),g,d) for h,g,d in((205,1.,17),(372,.8,21),(598,.5,27),(921,.25,36))),.3)+.5*bp(noi(.3,250,1700,95+j)*np.exp(-T(.3)*55),200,1700)
def rainpipe():      # it takes his weight: old joints creak (a dry hinge, heard through sheet metal). Nothing in it knocks, there's enough of that at the doors
    tube=modes(((205,1.,60),(372,.8,75),(598,.6,90),(921,.4,120)),.12)
    def y(a,b,k): c=nrm(fade(speed(bp(f(677152,a,b),160,5200),k),.03,.15)); w=nrm(np.convolve(c,tube)); w[:len(c)]+=.9*c; return nrm(w)
    return tail(at_(3.2,(fade(y(7.08,7.62,.80),.12,.2),0,0),(fade(y(5.1,5.5,.72),.10,.15),.78,-4),(fade(y(7.08,7.62,.92),.10,.2),1.45,-2),(fade(y(5.1,5.5,.62),.12,.2),2.25,-7)),yard,.16,.3)
def pipeheld(): return tail(at_(.5,(nrm(tin(1)*np.exp(-T(.3)*25)),0,-2),(nrm(tin(3)*np.exp(-T(.3)*45)),.09,-9),(thud(180,.1,42,81,.4),.01,-3)),yard,.12,.2)
def hedown(): return tail(at_(.7,(nrm(cut(464489,.25,.3,90,2600,1.05,.003,.18)),0,0),(nrm(cut(464489,.25,.24,110,2400,1.18,.003,.15)),.11,-5)),yard,.12,.2)
def glasses(): return fade(at_(.75,(nrm(cut(679118,.04,.27,700,7000,1.,.006,.08)),0,-4),(nrm(cut(457397,.32,.18,900,6500,.95,.003,.10)),.38,-3)),.003,.1)
def rub():      # one stroke of the sleeve; the glass squeaks a little, more as it gets clean
    o=[]
    for j,(a,h) in enumerate(((.10,1900.),(.47,2150.),(2.42,2020.),(3.02,2300.))):
        x=unit(bp(f(540972,a,a+.24),900,4200)); t=T(.24)[:len(x)]; e=np.interp(t,[0,.02,.15,.24],[0,1,.7,0]); q=np.sin(2*np.pi*(h*t+h*.35*t*t)+1.2*np.sin(2*np.pi*61*t))*np.interp(t,[0,.05,.12,.2,.24],[0,0,1,.3,0]); o.append(fade((x+(.35+.12*j)*q)*e,.004,.05))
    return o
# ═══ 8 · THE SECOND DISH ═══
def dishfalls():      # glass full of kugel, in foil: the edge of the kerb, then the road. Heavy, and it holds
    return tail(at_(1.1,(thud(78,.32,16,85,.3),0,0),(nrm(cut(718308,.48,.34,110,2600,.72,.004,.2)),.002,-3),(nrm(bp(f(465451,8.3,8.8),70,1600)*np.exp(-T(.5)*9)[:len(bp(f(465451,8.3,8.8),70,1600))]),0,-5),(modes(((1190.,1.,20),(2410.,.35,32)),.35),.004,-24),(nrm(cut(846261,0.55,.4,900,5200,.95,.01,.2)),.05,-14),(thud(92,.2,24,86,.3),.17,-9),(nrm(cut(718308,.60,.22,140,2600,.76,.004,.14)),.172,-11)),yard,.14,.25)
def sash(): return tail(at_(1.1,(nrm(cut(565086,13.24,.36,120,4200,1.,.05,.03)),0,-9),(nrm(blow(565086,13.5,13.75,.45,70,3600,.95,.2)),.335,0)),yard,.12,.25)
def blind():      # lets itself down in three quarters of a second, and the rail finds the sill
    x=nrm(cut(119111,5.55,1.05,350,6500,1.25,.05,.10)); k=len(x); x=x*np.interp(T(k/SR),[0,.2,.7,.84],[.5,.8,1,.3])[:k]; return tail(at_(1.2,(x,0,0),(nrm(cut(145386,1.725,.2,200,4500,1.,.003,.1)),.75,-3)),near,.08,.12)
def fingers(): return tail(at_(.7,(nrm(cut(450041,5.12,.42,450,4800,1.,.05,.15)),0,0)),near,.06,.10)
def slatsback(): return tail(at_(.6,(nrm(blow(450041,7.2,7.6,.32,300,4600,1.,.14)),0,0)),near,.08,.12)
def idling(L=6.):      # the car stands and ticks over: a small engine, and its valves, not quite even
    x=rec(369053,2,L,75,900,k=.4); y=np.zeros(S(L)); q=R(87); n=58
    for j in range(n):
        c=noi(.02,1500,4200,400+j%9)*np.exp(-T(.02)*260)*(.6+.4*q.random())*(1. if j%2 else .7); i=S(j*L/n+.004*q.random()); m=min(len(c),len(y)-i); y[i:i+m]+=c[:m]
    return x+.14*unit(bp(y,900,3200))
# ═══ 9 · THE STREET IN THE PUDDLE ═══
def wetave(L=20.):      # Avenue J at nine, washed: water still finding the drains, a far-off town. (Pigeons, a shutter, a bus come by on their own: sound.js)
    d=bp(f(384971,14,14+L+2),350,3000); return .8*rec(481964,8,L,120,2400,k=.5)+.10*unit(ring(d,L,2.))+.30*noise(L,[[200,-30],[600,-8],[1400,0],[3000,-12],[6000,-30]],901)*(1+.35*sea.slow(L,902,5,1.)-.35)
def pigeon(): return [tail(fade(unit(bp(f(795558,a,a+1.0),260,1100)),.12,.25),yard,.22,.3) for a in(2.3,7.05,10.05)]
def shutterup():      # somebody opens: up it goes, and clanks at the top
    x=nrm(speed(bp(f(557377,2,5.4),220,3600),1.12)); return tail(at_(4.,(x*np.interp(T(len(x)/SR),[0,.25,2.6,3.0],[0,1,.8,0]),0,-4),(nrm(blow(734930,3.3,3.7,.5,120,3000,1.,.25)),2.86,0)),yard,.45,.6)
def busfar(): x=bp(f(110130,8,18),60,700); return fade(tail(unit(x)*np.hanning(len(x)),yard,.6,.4),.6,1.)
def oldfeet(L=24.):      # a sidewalk with everybody on it, and nobody says a word: fourteen pairs of shoes that come, go by and are gone, each with a walk of its own
    o=np.zeros(S(L)); q=R(910); src=[(683658,a) for a in(1.,3.4,5.8,8.,10.4,13.)]+[(272380,1.45),(272380,2.0),(272380,2.5),(272380,3.0)]; W_=[nrm(cut(i,max(0,onset(i,a,a+(.9 if i==683658 else .22))-.012),.19,480,4600,1.,.012,.12)) for i,a in src]
    for w in range(14):
        c=.44+.17*q.random(); t0=L*w/14+q.random()*1.5; n=6+int(q.random()*7); fs=[W_[int(q.integers(len(W_)))] for _ in range(2)]; near_=.35+.65*q.random(); hi=1500+2600*near_
        for k in range(n):
            g=near_*np.sin(np.pi*(k+.5)/n)**1.5*(.8+.4*q.random()); x=bp(speed(fs[k%2],.95+.1*q.random()),420,hi); i=(S((t0+k*c+.02*q.random())%L)+np.arange(len(x)))%S(L); o[i]+=g*x
    o=np.tanh(o*2.2)*.4; w=rconv(np.r_[o,o],yard)[S(L):2*S(L)]; return .55*(lambda x: unit(np.tanh(x*.4)))(unit(o+.4*w/rms(w)*rms(o)))+.85*(lambda x: unit(np.tanh(x*.45)))(rec(616825,12,L,380,5200,k=.4))+.42*rec(481964,12,L,200,2600,k=.5)
def ballwall():      # a pink rubber ball: wall, sidewalk, hands; and again. It rings a little, that's how one knows it isn't a door
    def pock(h,seed): t=T(.2); return nrm(np.sin(2*np.pi*(h*t+h*.05*(1-np.exp(-t*40))))*np.exp(-t*32)+.55*np.sin(2*np.pi*h*2.32*t)*np.exp(-t*50)+.25*np.sin(2*np.pi*h*3.9*t)*np.exp(-t*80)+.12*noi(.2,900,4200,seed)*np.exp(-t*160))
    out=[]
    for j,gaps in enumerate(((.0,.95,1.92,2.85),(.0,1.02,1.98))):
        c=[]
        for k,t in enumerate(gaps): c+=[(pock(560+12*k,920+k),t,-1-k%2),(pock(455+9*k,930+k),t+.30,-5),(nrm(fade(noi(.05,300,1800,925+k),.012,.03)),t+.62,-15)]
        out.append(tail(at_(gaps[-1]+1.1,*c),yard,.5,.5))
    return out
def bikebell(): return [tail(at_(1.6,*[(modes(((2090*k_,1.,7),(2107*k_,.7,7.5),(4390*k_,.35,14),(6900*k_,.12,25)),1.1),t+u,g-(3 if u else 0)) for t in ts for u,g in((0,0),(.045,-3),(.09,-1),(.135,-4),(.18,-2))]),yard,.25,.4) for k_,ts in((1.,(0,.34)),(.93,(0,)))]
def waterrun(L=6.):      # the wheels in the wet: a long hiss and what it throws up
    return .9*rec(174820,40.5,L,500,6500,xf=1.,win=.6,k=.7)+.5*noise(L,[[250,-24],[700,-6],[1800,0],[4200,-6],[8000,-26]],905)*(1+.5*sea.slow(L,906,14,2.)-.5)+.30*(lambda x: unit(np.tanh(x/rms(x)*.6)))(bp(ring(f(563154,.3,.3+L+1.2),L,1.2),500,4200))
def splash():      # the front wheel goes in and a sheet stands up beside the car; then it comes down
    o=[]
    for i,a,n,k in((563021,.40,1.9,1.25),(637974,8.45,1.3,.85),(637974,11.30,1.3,.9),(563021,.55,2.3,1.42)): x=bp(f(i,a,a+n),170,5200); x=speed(x,k); x=np.tanh(x/np.sqrt((x**2).mean())*.5); t=T(len(x)/SR); o.append(tail(fade(x*np.exp(-t*1.5),.05,.5),yard,.10,.25))
    return o
def splashhigh():      # the slow one: it stands in the air longer than it should, and then the last drops, one by one
    n=3.6; x=unit(bp(f(563021,.36,3.96),110,5600))[:S(n)]; e=np.interp(T(n),[0,.06,.5,1.6,3.,3.6],[0,1,.9,.45,.10,0]); o=x*e; q=R(907)
    for j in range(16): u=1.7+1.75*(j/16)**.8+.05*q.random(); h=900+1300*q.random(); m=T(.07); lay(o,np.sin(2*np.pi*(h*m+h*3.*m*m))*np.exp(-m*55)*np.minimum(1,m/.002),u,.55*(1-.6*j/16))
    return tail(o,yard,.16,.3)
def ticktock(j): return modes(tuple((h*(1+.05*(j%3)),g,d) for h,g,d in((310,1.,26),(790,.5,34),(1480,.22,48))),.22)      # a wooden house is a box
def houselift():      # it takes a breath, gets up off its cellar, and everything on the shelves says so
    return tail(at_(1.5,(nrm(speed(bp(f(414493,16.05,16.6),250,3600),.8)),.0,-6),(nrm(ticktock(0)),.30,-5),(nrm(cut(562407,.35,.9,350,5200,1.05,.1,.4)),.32,-9),(nrm(ticktock(2)),.52,-8),(nrm(speed(bp(f(414493,1.35,1.85),250,3600),.9)),.62,-12)),yard,.12,.3)
def housesteps():      # called when it sets off: eight little wobbles, .349 s apart as the picture has them, tins and all
    c=[]
    for k in range(8): t=.147+.349*k; c+=[(nrm(ticktock(k%2*2)),t,-1.5*(k%2)-1),(thud(96+14*(k%2),.16,26,930+k,.1),t,-6),(nrm(cut(562407,.42+.12*(k%5),.20,500,5600,1.+.06*(k%2),.01,.12)),t+.03,-13)]
    return tail(at_(3.1,*c),yard,.12,.3)
def housedown():      # and sits. One tin takes a little longer
    return tail(at_(1.7,(thud(74,.3,15,940,.3),0,0),(nrm(ticktock(0)),.0,-4),(nrm(cut(562407,1.02,.55,350,5200,.95,.005,.35)),.03,-8),(nrm(ticktock(1)),.24,-12),*[(modes(((1310.,1.,22),(3020.,.4,34)),.2),.62+.13*k*(1-.09*k),-20-2*k) for k in range(5)]),yard,.14,.3)
def clang(g=1.): return modes(((620,.35,3.2),(1236,1.,4.),(1251,.6,4.3),(2480,.7,6.5),(3710,.35,9.),(5300,.15,14)),1.5)*g
def trambellunder():      # ding, ding. Under the road, under water: the edge is off it and it comes from all round
    x=at_(3.4,(clang(),0,0),(clang(),.42,-1)); return fade(tail(bp(x,150,1700)+.6*bp(np.interp(np.arange(len(x))+22*np.sin(2*np.pi*2.3*T(len(x)/SR)),np.arange(len(x)),x),150,1100),dome,.7,.7),.004,.8)
def tramunder():      # from behind, under the seat, out in front: iron on iron, with a metre of water on top
    n=5.4; x=unit(bp(f(616611,3.,3.+n),38,420)); t=T(n)[:len(x)]; e=np.exp(-((t-2.6)/1.25)**2); r=np.zeros(len(x))
    for j in range(5): lay(r,thud(58,.3,14,950+j,.0),1.3+.52*j,1.); lay(r,thud(52,.3,14,955+j,.0),1.45+.52*j,.8)
    w=unit(bp(f(208816,8.6,8.6+n),60,700))[:len(x)]; return fade(tail(x*e+.55*r*e/np.max(np.abs(r))*3+.22*w*e,dome,.35,.3),.3,.8)
def tramby():      # above ground, on the other side, 1950s iron, all windows open: with the bell at the start
    n=4.4; x=unit(bp(f(616611,4.4,4.4+n),70,3600)); t=T(n)[:len(x)]; e=np.exp(-((t-2.)/.95)**2); r=np.zeros(len(x))
    for j in range(7): lay(r,at_(.4,(thud(84,.2,24,960+j,.5),0,0),(thud(80,.2,24,970+j,.5),.11,-2)),.75+.38*j,1.)
    return fade(tail(x*e+1.6*r/np.max(np.abs(r))*e+np.pad(.16*clang()/1.,(S(.25),len(x)))[:len(x)]*4,yard,.22,.3),.25,.9)
def skates():      # iron wheels on concrete squares: left, right, left, and a click at every joint
    x=nrm(bp(f(141462,.28,3.05),260,4600)); t=T(len(x)/SR); o=x*np.exp(-((t-1.35)/.95)**2); 
    for j in range(9): lay(o,fade(noi(.03,300,1600,985+j),.002,.02),.2+.29*j,.10*np.exp(-((.2+.29*j-1.35)/.95)**2))
    return tail(o,yard,.18,.3)
def under():      # the car goes over the edge (2.8 s, the streets change at 1.4): water closes over one's ears, a few bubbles, and it lets go again. No rush of anything
    n=3.0; o=.8*noise(n,[[40,-10],[90,0],[180,-6],[400,-26]],981)*np.interp(T(n),[0,.5,1.2,1.6,2.3,3.],[0,.7,1,1,.25,0]); w=unit(bp(f(208816,1.0,1.0+n),70,600))[:S(n)]; o[:len(w)]+=.45*w*np.interp(T(n)[:len(w)],[0,.4,1.,1.8,2.4,3.],[0,.5,1,.8,.1,0]); q=R(982)
    for j in range(13): u=.35+1.75*q.random(); h=230+420*q.random(); m=T(.11); lay(o,np.sin(2*np.pi*(h*m+h*2.6*m*m))*np.exp(-m*30)*np.minimum(1,m/.006),u,1.6*(.4+.6*q.random()))
    for j,u in enumerate((2.22,2.38,2.61)): m=T(.06); lay(o,np.sin(2*np.pi*(1500*m+240*j*m+5200*m*m))*np.exp(-m*60),u,.7-.15*j)      # and out: it runs off the ears
    return tail(o,hall,.12,.2)
def honk(H,parts,n,bright=2300.,roll=.75,buzz=.03,att=.014,lo=200,hi=5200,settle=.0011,rough=0.,droop=0.,seed=0):
    o=np.zeros(S(n)); q=noi(n,8,60,990+seed)
    for a,b in parts:
        t=T(b-a+.06); e=np.minimum(1,t/att)*np.interp(t,[0,b-a,b-a+.05],[1,1,0]); i=S(a); d=1-droop*np.clip((t-(b-a)*.7)/(b-a),0,1)
        for h,g in H:
            p=2*np.pi*np.cumsum(h*d)/SR-2*np.pi*h*settle*np.exp(-t*60)+(rough*q[i:i+len(t)] if rough else 0); x=sum(np.sin(k*p+k*k*.21)*(1/k**roll)*(1+2.2*np.exp(-((k*h-bright)/650)**2)) for k in range(1,18) if k*h<7000); o[i:i+len(t)]+=g*x*e*(1+buzz*np.sin(2*np.pi*27*t))
    return bp(o,lo,hi)
LSS=lambda k=1.,u=0.: ((0,.72*k),((.88+u)*k,(1.08+u)*k),((1.24+u)*k,(1.44+u)*k))      # long, short, short
def hornhere():      # her own: the pink car's two notes, from the driver's seat. Mirel does it: long, short, short
    n=1.6; o=np.zeros(S(n)); q_=lambda h,t: np.sign(np.sin(2*np.pi*h*t))
    for a,b in LSS(): t=T(b-a+.05); e=np.minimum(1,t/.008)*np.interp(t,[0,b-a,b-a+.04],[1,1,0]); i=S(a); o[i:i+len(t)]+=(q_(415.3,t)+q_(523.25,t))*e
    return fade(tail(bp(o,240,3200),yard,.20,.35),.003,.4)
def answers():      # six people who heard it
    return [fade(tail(x,yard,w,.5),.003,.5) for x,w in(
        (honk(((587.3,1.),),LSS(.80),1.4,2900,.65,.02,.006,420,6000,seed=1),.30),      # small, and quick
        (honk(((146.8,1.),(185.,.9),(220.,.7)),LSS(1.25,.05),2.1,1300,.72,.01,.035,120,3600,.003,seed=2),.45),      # a truck: air first, then the note
        (honk(((311.1,1.),(392.,.7)),LSS(1.05),1.8,1700,.50,.45,.02,260,3800,.002,1.1,.03,seed=3),.35),      # hoarse
        (honk(((415.3,1.),(523.3,.9),(622.3,.8)),LSS(.92),1.6,2500,.85,.0,.005,300,6000,.0003,seed=4),.25),      # brand-new, all three notes in place
        (honk(((293.7,1.),(370.,.5)),((0,1.05),(1.38,1.62),(1.86,2.14)),2.5,1300,.95,.02,.05,200,2200,.002,.0,.045,seed=5),.70),      # a lonely one: takes its time, sinks a little at the end
        (honk(((207.7,1.),(261.6,.9)),LSS(1.12,.02),1.9,1100,.62,.04,.03,130,2800,.002,seed=6),.40))]      # a bus
def vanwaits(L=5.): return rec(637516,6,L,48,1500,xf=1.,win=.6,k=.4)
def vanleaves():      # into gear, round, and off; it isn't in a hurry
    n=6.; x=bp(f(637516,14,24),48,2000); x=bend(x,((0,1.),(.5,1.),(1.0,1.42),(1.9,1.18),(2.6,1.55),(4.2,1.35),(8.,1.3)))[:S(n)]; t=T(n)[:len(x)]; w=unit(bp(f(174820,40.5,40.5+n),400,3000))[:len(x)]; d=np.interp(t,[0,.6,1.2,3.,6.],[.8,.9,1.,.5,0]); y=unit(x)*d+.25*w*np.interp(t,[0,1.,2.4,6.],[0,.5,.7,0]); a=np.clip(t/6.,0,1); return fade(tail((1-a)*y+a*bp(y,48,600),yard,.25,.4),.05,1.)
# ═══ 10 · HERE YOU CAN ALWAYS PARK ═══
PK=((.25,1.05),(1.25,1.42),(1.62,1.80))      # when the hand goes down in the picture (parking.js)
def leaves(L=16.):      # the Parkway at noon: old trees over it, a town behind them that has gone to lunch. No bird in it: there's only the one, later
    return .75*rec(648636,14,L,420,6500,k=.35)*(1+.4*sea.slow(L,1001,4,1.5)-.4)+.35*rec(481964,10,L,120,1500,k=.5)
def horndent():      # small, and it has been hit: one of its two notes sits a little too low and rattles
    x=honk(((493.9,1.),(574.,.6)),PK,2.3,2400,.62,.16,.008,360,5200,.0015,.25,.0,seed=7); return fade(tail(x,yard,.32,.4),.003,.4)
def hornpark():      # Lulu's, by Mirel's hand, the same three
    n=2.; o=np.zeros(S(n)); q_=lambda h,t: np.sign(np.sin(2*np.pi*h*t))
    for a,b in PK: t=T(b-a+.05); e=np.minimum(1,t/.008)*np.interp(t,[0,b-a,b-a+.04],[1,1,0]); i=S(a); o[i:i+len(t)]+=(q_(415.3,t)+q_(523.25,t))*e
    return fade(tail(bp(o,240,3200),yard,.20,.35),.003,.4)
def parkback():      # 2.7 s, one sweep: she rolls, the front wheels lie all the way over and the rubber leans on the road, and it all comes to rest at once
    n=2.9; t=T(n); v=np.interp(t,[0,.5,1.5,2.3,2.7,2.9],[0,.7,1,.6,.0,0]); r=bend(bp(f(744443,16,22),110,1700),((0,.6),(1.4,1.),(2.4,.65),(6.,.5)))[:S(n)]; g=bp(f(521766,22,22+n),700,3600)[:S(n)]
    ph=2*np.pi*np.cumsum(5+17*v)/SR; lean=noi(n,240,760,1003)*(.55+.45*np.sin(ph))*np.interp(t,[0,.4,1.2,2.2,2.6,2.9],[0,.25,1,.8,0,0]); return fade(tail(unit(r)*v+.30*unit(g)*v+.42*lean*v**.5,near,.10,.15),.03,.15)
def kerbkiss(): return tail(at_(.6,(thud(104,.2,30,1005,.15),0,0),(nrm(noi(.09,220,900,1006)*np.hanning(S(.09))),.0,-7)),near,.10,.15)
def engineoff():      # one last shake, and it's off
    n=.42; x=bend(bp(f(369053,3,6),60,1300),((0,1.),(.12,.9),(.42,.3)))[:S(n)]; t=T(n)[:len(x)]; return fade(tail(unit(x)*np.interp(t,[0,.1,.36,.42],[1,.85,.12,0])*(1+.5*np.sin(2*np.pi*(15*t-9*t*t))),near,.08,.08),.01,.06)
def onebird():      # a cardinal, quite near, over the car: two long ones and then all the rest
    x=bp(f(467956,9.78,12.35),1500,8500); x=x*np.interp(T(len(x)/SR),[0,1.5,2.3,2.57],[1,1,.35,0]); return fade(tail(x,yard,.16,.6),.03,.5)
# ═══ 11 · EAST 8TH STREET, AT NIGHT ═══
def boothwindow():      # an old aluminum track, eight metres off: 0.6 s, and it stops where it always stops
    x=cut(874659,.30,.62,180,4200,1.02,.05,.04)*np.interp(T(S(.62)/SR/1.02)[:len(cut(874659,.30,.62,180,4200,1.02,.05,.04))],[0,.15,.5,.61],[.5,1,.9,.5]); return tail(at_(1.1,(nrm(x),0,0),(nrm(cut(869858,5.52,.14,120,2600,1.,.003,.09)),.58,-5)),yard,.40,.45)
def torch(): return [tail(at_(.3,(nrm(cut(187335,a,.07,500,7000,.92,.002,.04)),0,0)),yard,.18,.15) for a in(.015,.27)]
def sleeve():      # there's no knob. There's a sleeve
    x=bp(f(555307,5.72,6.62),260,3000); return fade(x*np.hanning(len(x))**.8,.08,.2)
def wetstep(k,lo,hi,wet,A):      # a whole step on asphalt, heel and sole, and at the end the shoe lets go of the wet
    o=[]
    for j,a in enumerate(A):
        q=onset(205817,a,a+.35); s_=nrm(cut(205817,q-.13,.52,lo,hi,k,.06,.16)); b=.5+.17*j; w=bp(f(563154,b,b+.16),900,4200); w=nrm(np.tanh(w/rms(w)*.7)*np.hanning(len(w))); o.append(tail(at_(.6,(s_,0,0),(w,.21,wet)),yard,.12,.15))
    return o
def stepher(): return wetstep(1.15,140,7000,-30,(1.85,4.95,6.85))      # small and light
def steplulu(): return wetstep(.97,60,5200,-29,(.62,3.05,4.28))
# ═══ 12 · THE BENCH, BY DAY AND IN THE RAIN ═══
def flatsteps():      # she comes up along the paving, flat shoes, 3.5 s: seven steps, each a little nearer
    o=[]
    for j,a in enumerate((.62,1.85,3.05,4.28,4.95,6.85,7.45)):
        q=onset(205817,a,a+.35); o.append((nrm(cut(205817,q-.13,.46,110,5600,1.04+.02*(j%2),.06,.16)),.49*j+(.02,0,.03)[j%3],-13+1.9*j-(1.5 if j%2 else 0)))
    x=at_(3.8,*o); return tail(np.tanh(x/rms(x)*.22),yard,.12,.2)
def belt():      # a belt across a coat: it runs, .9 s, and at 1.08 it's in (people.js › buckle)
    x=bp(f(170743,6.05,7.62),150,6000); return fade(tail(np.tanh(unit(x)*.8),near,.10,.12),.12,.3)
def handbag():      # leather off a bench, and onto a lap. No clasp, no keys, nothing in it that rings
    a=bp(f(429695,.72,1.42),140,3600); a=a*np.hanning(len(a))**.7
    return tail(at_(1.6,(nrm(a),0,-3),(nrm(cut(435533,7.44,.30,80,2200,.95,.03,.14)),.80,-4),(nrm(cut(435533,.62,.45,120,2600,1.,.08,.2)),.96,-9)),near,.10,.12)
def benchsit():      # old slats take somebody small
    x=bp(f(454378,7.86,8.62),75,3800); return tail(np.tanh(unit(x)*.55)*np.interp(T(len(x)/SR),[0,.04,.6,.76],[0,1,1,0]),yard,.12,.2)
def carpulls():      # Lulu's, away from the kerb: it takes itself up once, the rubber rolls faster and faster, and it's down the row (bench.js: .55 t²)
    n=6.4; t=T(n); x=bp(f(369053,2,14),52,1900); x=bend(x,((0,1.),(.35,1.),(1.3,1.35),(2.6,1.62),(3.2,1.36),(5.,1.55),(8.,1.6)))[:S(n)]; far_=np.clip(t/5.5,0,1)**1.3
    w=unit(rec(744443,8,8.,120,2600,xf=1.,win=.5,k=.6))[S(.2):S(.2+n)]; v=np.clip(t/3.5,0,1); y=unit(x)*np.interp(t,[0,.2,1.2,3.,6.4],[.5,.8,1.,.5,.05])+.55*w*v*np.interp(t,[0,3.,6.4],[1,.75,.05])
    return fade(tail((1-far_)*y+far_*bp(y,60,700),yard,.22,.4),.05,1.4)
def raincanopy(L=9.):      # stretched cloth, a good hand's width over her head: it drums, low and soft, and the street is outside of it
    return np.tanh(.3*rec(497151,.2,L,90,2800,xf=.8,win=.6,k=.7))+.4*np.tanh(.25*rec(788719,6,L,300,5200,k=.5))
def rainbench(L=15.):      # what comes down through old trees: fine rain up in the leaves, thicker drops from the branches, wood and paving under them
    return np.tanh(.6*(.85*rec(849672,12,L,380,7000,k=.4)+.45*rec(719746,14,L,420,4200,k=.4)))
def pat():      # a wet hand on a hand, twice; the hand in the picture comes down at .37 and at 1.12. If one isn't sure of having heard it, it's right
    q=lambda j,k: nrm(noi(.12,260,1500*k,1100+j)*np.interp(T(.12),[0,.022,.05,.12],[0,1,.45,0])+.2*thud(150*k,.12,38,1102+j,.1)[:S(.12)]*np.minimum(1,T(.12)/.022)); w=bp(f(563154,.52,.64),700,2600); w=nrm(w*np.hanning(len(w)))
    return tail(at_(1.5,(q(0,1.),.36,0),(w,.41,-13),(q(3,.94),1.11,-4),(w[::-1],1.16,-16)),yard,.08,.1)
def wetcoat():      # it's heavy, it's wool, and it has been rained on: carried for two steps, then it comes down round her, and the hem last
    a=bp(f(555307,8.4,10.6),150,5200); a=nrm(a*np.interp(T(len(a)/SR),[0,.3,1.8,2.2],[0,1,1,0]))
    x=at_(3.9,(a,0,-13),(nrm(cut(163164,.30,.85,90,5000,.92,.10,.22)),1.95,0),(nrm(cut(163164,.42,.55,110,3800,.82,.08,.25)),2.62,-5),(nrm(cut(768130,1.02,.45,80,3000,1.,.06,.2)),2.95,-10)); return fade(tail(np.tanh(x/rms(x)*.3),yard,.10,.15),.05,.3)
def chocfoil():      # thin foil off something soft: two little pulls and it's off, 1.4 s
    a=bp(f(592400,2.45,3.05),700,6500); b=bp(f(592400,3.86,4.42),700,6000); g=lambda x,p: nrm(np.tanh(unit(x)*.5)*np.hanning(len(x))**p); return tail(at_(1.6,(g(a,.6),.05,0),(g(b,.7),.78,-3)),yard,.06,.1)
def woolstroke(a,n,lo,hi): x=bp(f(623307,a,a+n),lo,hi); return nrm(np.tanh(unit(x)*.6)*np.interp(T(len(x)/SR),[0,.09,n*.6,n],[0,1,.6,0]))
def woolbrush():      # four strokes over wet wool, one every .62 s, as the hand goes (people.js › benchBrush)
    return tail(at_(2.7,*[(woolstroke(a,.36,220,2300),.62*j+(.0,.02,.01,.03)[j],(0,-1.5,-1,-4)[j]) for j,a in enumerate((9.40,10.03,12.52,14.62))]),yard,.08,.1)
def polish(L=np.pi*2/9*10):      # a wet sleeve on a small clasp, round and round, .7 s each (people.js › benchClasp: cos 9t). Cloth; the metal doesn't ring
    r=np.zeros(S(L)); p=np.pi*2/9; A=(9.40,10.03,12.52,14.62)
    for j in range(10):
        for h in(0,1): lay(r,woolstroke(A[(j*3+h*2)%4]+.02*(j%2),.31-.03*h,380,2900-500*h),j*p+h*p/2,(1.,.62)[h]*(1,.85,.95,.8,1.)[j%5])
    return r
# ═══ 13 · THE WEDDING ═══  (people, at last: recorded ones, never a word one could make out, and nobody sings)
big=room(1.1,5.,3600,57,1.6)[:,0]
HEYS={'w':[(639864,.12,.52,1.25),(235020,.13,.46,1.),(235019,.11,.43,1.),(639864,.12,.52,1.42),(527740,.04,.55,1.34)],'m':[(527740,.04,.62,1.),(57204,.03,.45,1.),(527740,.04,.60,1.12)]}
def hey(who,n,seed,wide):      # n of them, on the beat as people are on the beat. Whole groups of men; women one by one, put together
    r=R(seed); o=np.zeros(S(1.1))
    for j in range(n):
        L=HEYS[who[j%len(who)]]; i,a,b,k=L[int(r.integers(len(L)))]; x=nrm(fade(speed(bp(f(i,a,b),160,8000),k*r.uniform(.93,1.08)),.015,.10)); e=np.convolve(np.abs(x),np.ones(320)/320,'same'); on=int(np.argmax(e>e.max()*.5)); at=max(0,S(.12+abs(r.normal(0,wide)))-on); m=min(len(x),len(o)-at); o[at:at+m]+=x[:m]*(1. if j<3 else r.uniform(.12,.42))      # (three one hears, and the rest behind them: all equally loud, and it's a gust of wind)
    return np.tanh(o/np.abs(o).max()*1.1)
def heys(who,n,seed,wide,ir,k): return [tail(hey(who,n,seed+j,wide),ir,k,.7) for j in(0,1,2)]
def cheers(L,ir=yard,k=.18): return [fade(tail(nrm(np.tanh(unit(sum(np.resize(unit(bp(f(i,a,a+n+.01),170,7500)),S(n))*g for i,a,g in Q))*.5))*np.interp(T(n),[0,.06,n*.35,n],[.4,1,.85,0]),ir,k,.6),.02,.5) for n,Q in L]
def cheer(): return cheers(((1.9,((184416,.98,1.),(848423,1.45,.5))),(2.0,((479889,8.35,1.),(184416,9.65,.7))),(2.0,((380400,.25,1.),(848423,4.05,.5))),(1.8,((184416,1.6,.8),(400590,.4,.7)))),hall,.22)
def cheerbig(): return cheers(((3.6,((736924,.05,1.),(675102,11.1,.7),(184416,1.,.6))),(3.8,((763829,1.05,1.),(675102,14.3,.7),(184416,9.6,.5))),(3.6,((264377,.1,1.),(736924,8.0,.6),(763828,.85,.7)))),yard,.35)
def laughs(): return [tail(fade(nrm(np.tanh(unit(bp(f(i,a,b),180,6500))*.5)),.03,.7),ir,.15,.4) for i,a,b,ir in((337795,.05,2.15,near),(767470,1.,3.2,yard),(438419,3.2,5.6,near),(337795,2.7,4.3,near))]
def kids(): return [tail(fade(nrm(np.tanh(unit(bp(f(i,a,b),250,7000))*.5)),.05,.6),yard,.2,.4) for i,a,b in((642516,8.6,10.6),(675111,13.3,15.0),(642516,16.8,18.6))]
def whistles():      # two fingers in the mouth, short, upwards: once, twice, three times. (Never the long one that goes up and then down)
    x=bp(f(675816),700,6500); A=[(.12,.56),(2.45,2.80),(8.98,9.40),(11.27,11.52)]; g=lambda j,k=1.: nrm(fade(speed(x[S(A[j][0]):S(A[j][1])],k),.02,.05)); return [tail(at_(1.2,*Q),big,.22,.8) for Q in(((g(0),0,0),),((g(3),0,-2),(g(1),.24,0)),((g(3,1.05),0,-3),(g(3),.21,-2),(g(2,1.04),.42,0)))]
def full(L=12.):      # a hall with everybody in it before the music starts: four stretches of two real wedding halls and a banquet, one over the other, each a little lower or higher than it was. That many talk that nobody says anything
    P=[(451596,1,1.,1.),(451596,24,.93,.9),(133819,2,1.05,.7),(133819,25,.97,.7),(675177,.2,.95,.45),(480724,20,1.04,.5)]; o=np.zeros(S(L))
    for j,(i,a,k,g) in enumerate(P): x=bp(speed(f(i,a,a+(L+2.5)*k+.3),k),150,5200); L_=len(x)/SR; o+=g*np.roll(unit(even(ring(x,L,2.) if L_>L+2 else np.resize(ring(x,L_-2.1,2.),S(L)),1.,.7)),S(j*2.3))
    return rconv(o,big[:S(1.2)])*.5+o
def outside(L=11.):      # the same people on a street, in the night, while they dance: further off, wider, now and then somebody laughs
    P=[(834339,1,1.,1.),(834339,20,.94,.9),(741283,2,1.03,.6),(741283,22,.95,.6),(767470,.5,1.,.35)]; o=np.zeros(S(L))
    for j,(i,a,k,g) in enumerate(P): x=bp(speed(f(i,a,a+(L+2.5)*k+.3),k),170,3400); L_=len(x)/SR; o+=g*np.roll(unit(even(ring(x,L,2.) if L_>L+2 else np.resize(ring(x,L_-2.1,2.),S(L)),1.,.7)),S(j*1.7))
    return o+.5*rconv(o,yard[:S(.8)])
def goodnights():      # the end of the street, long after: a few of them say good night, somebody laughs, a car door, and again, further off. One hears that they're being said, not what
    far_=lambda x,hi: bp(x,190,hi); a=lambda i,s,n,k: nrm(np.tanh(unit(speed(f(i,s,s+n),k))*.5)*np.hanning(int(S(n)/k)+4)[:len(speed(f(i,s,s+n),k))]**.4)
    o=at_(11.5,(far_(a(480768,.6,2.4,.97),1150),.3,-1),(far_(a(486183,3.,2.2,1.),1000),2.9,-3),(far_(a(767470,4.2,2.0,.95),950),5.0,-6),(far_(nrm(blow(486692,7.8,8.3,.7,55,4200,1.,.4)),700),6.6,-9),(far_(nrm(blow(486692,7.8,8.3,.7,55,4200,.94,.4)),650),7.3,-10),(far_(a(480768,5.,2.6,1.03),800),7.9,-8)); return fade(tail(o,yard,.9,.9)+0,.2,1.5)
# ═══ 14 · WHAT ELSE THERE IS AT IT ═══  (clap1 … : VCSL › Claps, solo)
def ringhand():      # one hand into another, in passing: a palm on a palm, close and small
    return [tail(at_(.30,(nrm(blow(f'clap{i}',0,.3,.16,260,7000,k,.08)),0,0),(thud(210*k,.08,60,1400+i,.1),0,-13)),near,.08,.12) for i,k in((1,1.10),(2,1.02),(3,1.16),(1,1.24))]
def stamps(): return [tail(at_(.45,(nrm(blow(464125,a,a+.5,.26,55,5200,k)),0,0),(thud(84*k,.2,24,1410+j,.1),0,-4)),hall,.10,.25) for j,(a,k) in enumerate(((.0,.95),(1.,1.02),(2.,.9)))]      # her own two feet at once, on whatever there is
def allstamp():      # and four hundred times that, one after the other, from her to the last one: .9 s, and it goes away
    o=[]
    for j in(0,1):
        r=R(1420+j); x=np.zeros(S(1.9)); L=stamps()
        for q in range(90): u=q/90; y=bp(L[int(r.integers(3))],60,6000*(1-.8*u)); lay_=S(.02+.85*u+abs(r.normal(0,.02))); y=speed(y,r.uniform(.85,1.2)); m=min(len(y),len(x)-lay_); x[lay_:lay_+m]+=y[:m]*(1-.75*u)*r.uniform(.4,1)
        o.append(fade(tail(np.tanh(x/np.abs(x).max()*2),big,.35,.6),.002,.5))
    return o
def answer():      # everybody, at the same moment: one blow
    o=[]
    for j in(0,1):
        r=R(1430+j); x=np.zeros(S(.9)); L=stamps()
        for q in range(70): y=speed(L[int(r.integers(3))],r.uniform(.75,1.15)); i=S(.02+abs(r.normal(0,.022))); m=min(len(y),len(x)-i); x[i:i+m]+=y[:m]*r.uniform(.3,1)
        o.append(fade(tail(np.tanh(x/np.abs(x).max()*2.2)+at_(.9,(thud(47,.6,9,1440+j,0),.02,-6)),big,.4,.9),.002,.7))
    return o
def sheet():      # wet washing in the face, once, and one is through: it gives, it wraps, it's behind one
    a=bp(f(637534,1.05,2.1),90,6500); b=bp(f(701647,4.0,4.7),300,5500); return tail(at_(1.5,(nrm(fade(a,.05,.4)),0,0),(nrm(b*np.hanning(len(b))),.34,-6),(nrm(cut(163164,.42,.5,140,4200,.95,.06,.2)),.55,-9)),yard,.12,.2)
def poppers():      # paper out of a tube, and how it comes down
    o=[]
    for j,(i,a,k) in enumerate(((26349,.03,1.),(458398,0,.88))): t=T(1.6); r=R(1450+j); fl=np.zeros(S(1.6)); [lay(fl,noi(.012,2200,8000,int(r.integers(9e5)))*np.hanning(S(.012)),.12+r.beta(1.4,2.6)*1.3,r.uniform(.2,1)) for _ in range(170)]; o.append(fade(tail(at_(1.6,(nrm(fade(speed(bp(f(i),110,7500)[S(a):S(a+.34)],k),.001,.15)),0,0),(nrm(fl)*np.interp(t,[0,.1,.4,1.6],[0,.5,1,0]),0,-19)),yard,.3,.4),.001,.4))
    return o
def pushed(): return [fade(tail(nrm(np.tanh(unit(bp(speed(f(i,a,a+n),k),90,3200))*.6)),hall,.18,.3),.04,.25) for i,a,n,k in((791970,.65,.75,.92),(791970,8.15,.65,.95),(791970,11.25,.85,.98),(364988,.05,.7,1.))]      # chairs out of the way, by somebody's hip
def ringdoors():      # both wings at once: the bar, the wood, and outside there's a street
    a=blow(453969,.35,.6,.75,55,6500,1.,.3); b=blow(637479,.02,.2,.9,60,6000,.92,.4); c=blow(389811,0,3.,1.2,45,3500,.95,.6); return tail(at_(2.0,(nrm(a),0,-2),(nrm(b),.05,-5),(nrm(c),.10,-1),(thud(58,.5,10,1460,.05),.11,-6)),big,.4,1.)
def flashes(): return [fade(tail(at_(1.0,(nrm(cut(456988,0.,.22,160,7000,.88,.001,.08)),0,0)),near,.12,.2),.001,.4),fade(tail(at_(1.0,(nrm(cut(456988,0.,.22,160,8000,1.,.001,.08)),0,0)),near,.12,.2),.001,.4)]      # a shutter and a pop. (No whistling afterwards)
def beeps():      # three cars held up by it, who have decided to join in: short, on the beat, and each in one of the tune's own chords
    return [fade(tail(honk(H,((0,d),),.5,br,.62,.03,.010,lo,hi,.001,seed=1470+j),yard,.35,.45),.003,.35) for j,(H,d,br,lo,hi) in enumerate(((((293.7,1.),(370.,.8)),.15,1900,280,5200),(((392.,1.),(466.2,.8)),.13,2400,340,5600),(((220.,1.),(293.7,.9)),.17,1400,200,4300)))]
def elevated(L=9.):      # the train over the avenue: one doesn't hear an engine, one hears iron
    x=bp(f(413387,12,12+L+.2),45,5200)[:S(L)]; return fade(unit(even(x,1.,.5))*np.interp(T(L)[:len(x)],[0,2.6,5.4,9.],[.04,1.,.85,0]),.4,2.2)
def applause():      # when it's over: a few pairs of hands, and they stop one by one
    a=bp(f(347034,.3,5.8),180,7000); return fade(tail(nrm(np.tanh(unit(a)*.6))*np.interp(T(len(a)/SR),[0,.3,2.2,5.5],[.4,1,.7,0]),hall,.2,.5),.03,.8)
def busheld():      # a bus that can't go on, with its door open: it idles, and everybody in it finds it funny
    n=6.5; x=bp(f(454420,14,14+n+.1),45,3200)[:S(n)]; return fade(tail(at_(n,(nrm(unit(x)*np.interp(T(n),[0,1.2,4.6,n],[.3,1,.9,0])),0,-4),(nrm(np.tanh(unit(bp(f(438419,3.2,5.8),260,2600))*.6)),1.1,-7),(nrm(np.tanh(unit(bp(f(767470,1.,3.4),260,2400))*.6)),2.7,-9)),yard,.25,.4),.3,1.4)
def foilbag():      # a net bag of chocolate coins changes hands: thin foil on foil, soft inside. Nothing rings
    g=lambda i,a,n,lo,hi: (lambda x: nrm(np.tanh(unit(x)*.6)*np.hanning(len(x))**.5))(bp(f(i,a,a+n),lo,hi)); return tail(at_(1.5,(g(443064,10.2,.75,400,5200),.03,0),(g(443064,12.4,.40,400,4600),.66,-5),(thud(120,.15,30,1481,.1),.66,-12)),hall,.10,.2)
def cakedown():      # something heavy and soft on a board, onto cloth: one is glad to have it out of one's arms
    return tail(at_(.9,(thud(74,.35,15,1482,.15),0,0),(nrm(blow(465451,.9,1.2,.3,120,2600,.9,.15)),.0,-8),(nrm(cut(163164,.42,.4,140,3000,.9,.05,.2)),.10,-14)),near,.12,.2)
# ═══ 15 · THE ROAD, BY DAY ═══  (3.2 to 3.6; the accordion: band/band.py car)
def startsup():      # somebody leaves: the lamps, the starter, it catches and ticks over; at 3.0 it goes
    a=nrm(cut(362942,8.75,1.5,60,4200,1.,.03,.6)); n=6.2; t=T(n); x=bp(f(369053,2,12),52,1900); x=bend(x,((0,1.12),(.4,1.),(2.,1.),(2.8,1.35),(4.,1.6),(6.,1.5)))[:S(n)]; far_=np.clip((t-2.2)/3.6,0,1)**1.3
    y=unit(x)*np.interp(t,[0,.25,1.9,2.8,4.,6.2],[0,.6,.5,1.,.6,.04]); return fade(tail(at_(n+1.2,(nrm(cut(384701,.015,.15,400,6000,1.05,.002,.08)),0,-9),(a,.35,-6),(nrm((1-far_)*y+far_*bp(y,60,700)),1.15,-2)),yard,.22,.4),.002,1.2)
def fitshere():      # it stands: the motor gives one last shake, and in it a hand goes to the brake. Then half a second of nothing (sound.js keeps the trees down)
    return tail(at_(1.2,(nrm(engineoff()),0,0),(nrm(cut(384701,.22,.12,300,4000,.8,.004,.08)),.24,-15)),near,.05,.06)
def foilcoin():      # one gold coin on one note of the tune: a finger on foil, and a small round bell under it. Two of them, for the low notes and the high ones
    return [fade(tail(at_(.9,(modes(((hz(m),1.,9.5),(hz(m)*2.004,.42,10),(hz(m)*3.01,.10,17),(hz(m)*5.4,.04,30)),.85),0,0),(nrm(cut(716438,a,.09,1500,8000,1.,.002,.06)),0,-15)),near,.08,.12),.001,.25) for m,a in((78,3.15),(84,5.65))]
def oldtruck(L=9.): return unit(even(ring(bp(f(438085,14,14+L+1.5),42,2600),L,1.5),1.,.5))*(1+.10*np.sin(2*np.pi*np.round(3.1*L)/L*T(L)))      # Getz's: old, and it doesn't run on all of them
def potholed():      # both axles, everything on the shelves, and the back door, which was never shut. Then gold in foil, on the road: it doesn't ring, it patters
    r=R(1501); L=[(thud(52,.4,14,1502,.3),0,0),(thud(60,.35,16,1503,.3),.24,-3),(nrm(blow(411884,1.0,1.9,.8,120,5200,.92,.5)),.03,-3),(nrm(blow(411884,2.9,3.9,.8,120,4600,1.06,.5)),.31,-6),(nrm(blow(465451,8.3,8.8,.35,90,3600,.9,.18)),.12,-7)]
    for i in range(22): L.append((nrm(blow(465451,3.4,3.8,.07,900,7000,r.uniform(1.6,2.4),.05)),.42+i*.055+r.uniform(0,.05),-19-i*.45+r.uniform(-3,2)))
    return fade(tail(at_(2.4,*L),yard,.25,.5),.001,.5)
def coughs():      # it has had enough: three coughs, further and further apart, a shudder, and steam
    x=bp(f(827934,3.3,7.),48,4200); n=len(x)/SR; h=fade(noi(3.2,1800,9000,1511),.5,2.2)*np.interp(T(3.2),[0,.6,3.2],[.2,1,.15]); return fade(tail(at_(5.4,(nrm(np.tanh(unit(x)*.6))*np.interp(T(n)[:len(x)],[0,2.6,n],[1,.8,0]),0,0),(nrm(bp(f(508281,.2,1.1),160,4000)),2.7,-14),(nrm(h),2.2,-17)),yard,.22,.45),.02,1.)
def truckbeep(): return fade(tail(honk(((370.,1.),(311.1,.85)),((0,.11),(.20,.13)),.55,1700,.6,.10,.012,220,4200,.002,.4,seed=1521),yard,.35,.45),.003,.35)      # twice, short, not angry: somebody's on the road
def woundup():      # a hand, a spring: four turns, and it sets off
    return fade(tail(at_(1.9,(nrm(bp(f(795489,.28,1.12),500,7500)),0,0),(nrm(blow(468081,1.,1.6,.12,900,8000,1.,.06)),1.2,-11),(nrm(blow(468081,1.4,2.,.12,900,8000,.96,.06)),1.6,-12)),near,.08,.1),.005,.1)
def ticking(L=8.):      # and it isn't loud. Five to the second, not quite even, as they are
    o=np.zeros(S(L)); r=R(1531); a=[nrm(cut(468081,q,.10,900,8000,k,.001,.05)) for q,k in((onset(468081,1.,1.5),1.),(onset(468081,1.6,2.1),.93))]
    for i in range(int(L*5)): x=a[i%2]*(1 if i%2 else .75)*r.uniform(.8,1.1); j=S(i/5+(.012 if i%2 else 0)+abs(r.normal(0,.002))); m=min(len(x),len(o)-j); o[j:j+m]+=x[:m]
    return o
def fiveover():      # a little hammer between two little bells. It runs down by itself
    x=bp(f(468081,10.15,13.6),500,8500); return fade(tail(nrm(np.tanh(unit(x)*.7))*np.interp(T(len(x)/SR),[0,.05,.9,2.2,3.45],[1,1,.7,0,0]),near,.10,.15),.002,.5)
def boxin():      # a carton on the back seat: springs, and what's in it slides once
    return [tail(at_(1.1,(nrm(blow(465451,a,a+.5,.35,80,3200,k,.18)),0,0),(thud(76*k,.3,18,1541+j,.1),0,-4),(nrm(cut(716438,b,.30,700,5000,.9,.04,.2)),.10,-15)),near,.10,.14) for j,(a,k,b) in enumerate(((8.3,.85,3.1),(5.9,.92,5.6)))]
def towerin():      # the cake: eleven storeys, very slowly, and nobody breathes. A board, the sugar roses, and a hand that lets go
    return tail(at_(1.5,(nrm(blow(465451,.9,1.2,.3,90,2200,.8,.16)),0,0),(thud(64,.4,13,1551,.08),0,-3),(nrm(np.hanning(S(.5))*bp(f(716438,8.2,8.7),900,5000)),.22,-20),(nrm(cut(163164,.42,.4,140,3000,.9,.05,.2)),.55,-14)),near,.10,.14)
def leaning():      # it's thinking about it: paper lace on paper lace, and wood under it that gives
    return [fade(tail(at_(.9,(nrm(np.hanning(S(.6))*speed(bp(f(864763,a,a+.75),200,4200),k)[:S(.6)]),0,0),(nrm(np.hanning(S(.35))*bp(f(716438,b,b+.35),1200,5500)),.18,-12)),near,.10,.12),.03,.2) for a,b,k in((5.6,3.2,.8),(10.2,5.5,.88),(15.0,9.,.76))]
def getsin():      # somebody with an accordion: the seat goes down, the bellows sigh, the door
    r=R(1561); n=.9; w=noi(n,240,1500,1562)*np.interp(T(n),[0,.25,.6,.9],[0,1,.6,0]); return fade(tail(at_(2.2,(nrm(cut(163164,.42,.5,110,2600,.85,.05,.25)),0,-5),(nrm(w),.25,-12),(nrm(bp(doorshut(),110,3800,1)),1.15,-3)),near,.12,.18),.02,.4)
def busanswers():      # long, and in two notes; behind it a street
    return fade(tail(honk(((233.1,1.),(293.7,.9),(349.2,.45)),((0,.18),(.30,.98)),1.2,1500,.7,.03,.03,150,3800,.002,.1,seed=1571),yard,.45,.6),.003,.6)
def busgoes():      # the air lets go, it pulls itself together, and it's off
    n=8.; x=bp(f(607820,2.6,2.6+n+.1),42,4500)[:S(n)]; return fade(tail(unit(x)*np.interp(T(n),[0,.6,3.5,n],[.7,1.,.8,.04]),yard,.25,.4),.03,2.)
def steeldoor():      # a kitchen door flies open and hits the wall
    return fade(tail(at_(1.8,(nrm(blow(453969,.35,.6,.75,70,6500,1.,.3)),0,-2),(nrm(blow(411884,1.0,1.9,.9,90,5200,.85,.6)),.22,0),(thud(66,.4,14,1581,.1),.22,-5)),hall,.30,.6),.001,.5)
def kitchenday(L=9.):      # behind it: a fan, pans, plates; nobody one would hear speak
    fan=noi(L+1.,90,900,1591); fan=ring(fan,L,1.); return unit(fan)*.8+(lambda x: (x[:S(L)]+.6*np.roll(bp(x,300,2600),S(3.7))[:S(L)])*.9)(tail(rec(709057,10.5,L,250,6000,xf=1.,win=.9,k=.6),hall,.5,0))
def bitten():      # chocolate, and it's a real one: the foil, then teeth
    return fade(tail(at_(.9,(nrm(np.hanning(S(.3))*bp(f(707340,1.2,1.5),1200,8000)),0,-13),(nrm(blow(707340,7.3,7.9,.22,250,6500,1.,.1)),.22,0)),near,.05,.06),.01,.1)
# name: (what, LUFS in the file, a loop?, kbit)
E={'rain-roof':(rainroof,-24,1,56),'rain-ground':(rainground,-24,1,56),'rain-her':(rainher,-26,1,56),'rain-glass':(rainglass,-27,1,48),'rain-umbrella':(umbrella,-26,1,48),'wind-low':(windlow,-22,1,48),'wind-howl':(howl,-26,1,48),'gust':(gust,-21,0,48),'sea-storm':(seastorm,-23,1,56),'breaker':(breaker,-21,0,48),'wave-road':(waveroad,-18,0,56),
 'thunder-near':(crack,-17,0,56),'thunder-roll':(roll,-19,0,48),'thunder-far':(far,-26,0,40),'tires-wet':(tireswet,-25,1,48),'wipers':(wipers,-29,1,40),'door-open':(dooropen,-24,0,40),'door-shut':(doorshut,-21,0,48),'wipe':(wipe,-30,0,40),
 'pull':(pull,-23,0,48),'slip':(slip,-23,0,48),'creak':(creak,-26,0,48),'pulley':(pulley,-30,0,40),'knock':(knock,-19,0,48),'kick':(kick,-18,0,48),'glass':(glass,-29,0,48),'hook':(hook,-23,0,48),'strap':(strap,-24,0,48),'gull-call':(gullcall,-23,0,48),'gull-wings':(gullwings,-26,0,40),'gull-sits':(gullsits,-30,0,40),'her-room':(herroom,-30,1,40),'in-bulb':(inbulb,-20,0,48),'ember':(ember,-33,1,40),
 'bulb-unscrew':(unscrew,-25,0,48),'bulb-old-down':(olddown,-24,0,40),'bulb-seat':(seated,-22,0,40),'bulb-push':(push,-23,0,40),'bulb-wrong':(wrong,-25,0,48),'bulb-turn':(turning,-25,0,48),'bulb-click':(click,-17,0,56),'lamp-on':(lampon,-27,0,48),'lamp-hum':(hum,-34,1,40),'lamp-turn':(turn,-24,1,48),'lamp-joint':(joint,-24,0,40),'motor-catch':(motorcatch,-23,0,48),'motor':(motor,-25,1,48),'van-start':(van,-29,0,40),'horn-far':(hornfar,-24,0,48),'horn-van':(hornvan,-23,0,48),'window':(windows,-26,0,48),
 'tires-dry':(tiresdry,-26,1,48),'radio':(goodradio,-26,1,56),'coin':(coin,-24,0,56),'coin-row':(rowall,-25,0,56),'ring-car':(ringcar,-24,0,48),'hang-up':(hangup,-27,0,40),'line':(line,-35,1,40),'laundry':(laundry,-27,1,48),'foil':(foil,-27,0,48),
 'room-night':(roomnight,-37,1,40),'clock':(clock,-36,1,40),'stair':(stair,-27,0,48),'stair-third':(thirdstair,-23,0,48),'ring-night':(ringnight,-23,0,48),'front-door':(frontdoor,-25,0,40),'crate-slide':(slide,-24,0,48),'slippers':(slippers,-31,0,40),
 'street-day':(streetday,-36,1,48),'brake-soft':(brakesoft,-28,0,40),'dish-give':(dishgive,-27,0,48),'door-hurry':(doorhurry,-25,0,48),'earring':(earring,-37,0,40),'light-pass':(lightpass,-36,0,40),'door-fall':(doorfall,-22,0,48),'key-fob':(keyfob,-31,0,40),'car-unlock':(carunlock,-25,0,40),'relay':(relay,-34,0,40),
 'box-lift':(boxlift,-26,0,48),'box-down':(boxdown,-22,0,48),'box-shuffle':(boxshuffle,-28,0,40),'box-trunk':(boxtrunk,-20,0,48),'shoulder':(shoulder,-36,0,40),'stove-light':(stovelight,-28,0,48),'stove':(stoveburns,-38,1,40),'chair-out':(chairout,-29,0,48),'bowl':(bowldown,-28,0,48),'spoon':(spoon,-33,0,48),
 'street-noon':(streetnoon,-36,1,48),'dish-tug':(dishtug,-30,0,48),'curtain':(curtain,-29,0,48),'cat-asks':(catasks,-29,0,48),'knuckle':(knuckle,-25,0,48),'chair-under':(chairunder,-28,0,48),'door-opens':(dooropens,-28,0,48),'door-shuts':(doorshuts,-24,0,48),'steps-up':(stepsup,-29,0,40),'rain-pipe':(rainpipe,-26,0,48),'pipe-held':(pipeheld,-26,0,40),'he-lands':(hedown,-26,0,40),'glasses':(glasses,-33,0,48),'rub':(rub,-35,0,40),
 'dish-falls':(dishfalls,-20,0,56),'sash':(sash,-25,0,48),'blind':(blind,-28,0,48),'slats-part':(fingers,-37,0,48),'slats-back':(slatsback,-33,0,48),'engine-idle':(idling,-33,1,48),
 'wet-street':(wetave,-37,1,48),'pigeon':(pigeon,-35,0,40),'shutter-up':(shutterup,-36,0,48),'bus-far':(busfar,-37,0,40),'old-street':(oldfeet,-33,1,48),'ball-wall':(ballwall,-34,0,40),'bike-bell':(bikebell,-33,0,48),'water-run':(waterrun,-29,1,48),'splash':(splash,-22,0,48),'splash-high':(splashhigh,-21,0,56),
 'house-lift':(houselift,-25,0,48),'house-steps':(housesteps,-26,0,48),'house-down':(housedown,-22,0,48),'tram-bell':(trambellunder,-26,0,48),'tram-under':(tramunder,-23,0,48),'tram-by':(tramby,-25,0,48),'skates':(skates,-28,0,48),'under':(under,-25,0,48),'horn-here':(hornhere,-20,0,48),'answer':(answers,-22,0,48),'van-waits':(vanwaits,-31,1,40),'van-leaves':(vanleaves,-28,0,48),
 'leaves':(leaves,-37,1,48),'horn-dent':(horndent,-23,0,48),'horn-park':(hornpark,-20,0,48),'park-back':(parkback,-27,0,48),'kerb':(kerbkiss,-30,0,40),'engine-off':(engineoff,-28,0,40),'one-bird':(onebird,-28,0,56),
 'booth-window':(boothwindow,-31,0,48),'torch':(torch,-33,0,48),'sleeve':(sleeve,-41,0,40),'step-her':(stepher,-36,0,40),'step-lulu':(steplulu,-34,0,40),
 'flat-steps':(flatsteps,-34,0,48),'belt':(belt,-31,0,48),'handbag':(handbag,-34,0,40),'bench-sit':(benchsit,-31,0,48),'car-pulls':(carpulls,-30,0,48),'rain-canopy':(raincanopy,-29,1,48),'rain-bench':(rainbench,-30,1,56),
 'hey':(lambda: heys('wwm',6,1301,.013,hall,.2),-24,0,48),'hey-men':(lambda: heys('mmmmw',7,1311,.014,yard,.25),-23,0,48),'hey-all':(lambda: heys('mwwm',22,1321,.020,big,.28),-20,0,56),'cheer':(cheer,-25,0,48),'cheer-all':(cheerbig,-20,0,56),'laugh':(laughs,-29,0,48),'kids':(kids,-28,0,48),'whistle':(whistles,-27,0,48),
 'starts-up':(startsup,-29,0,48),'fits':(fitshere,-29,0,40),'foil-coin':(foilcoin,-25,0,48),'truck-old':(oldtruck,-29,1,40),'pothole':(potholed,-22,0,56),'truck-dies':(coughs,-25,0,48),'truck-beep':(truckbeep,-24,0,48),'timer-wind':(woundup,-31,0,40),'timer-tick':(ticking,-46,1,40),'timer-ring':(fiveover,-26,0,48),
 'box-in':(boxin,-28,0,40),'tower-in':(towerin,-32,0,40),'tower-lean':(leaning,-35,0,40),'gets-in':(getsin,-29,0,48),'bus-answers':(busanswers,-23,0,48),'bus-goes':(busgoes,-27,0,48),'steel-door':(steeldoor,-22,0,56),'kitchen-day':(kitchenday,-34,1,40),'bite':(bitten,-34,0,40),
 'ring-hand':(ringhand,-27,0,40),'stamp':(stamps,-24,0,40),'stamp-run':(allstamp,-23,0,48),'stamp-all':(answer,-19,0,56),'sheet':(sheet,-24,0,48),'popper':(poppers,-22,0,48),'pushed':(pushed,-31,0,40),'ring-doors':(ringdoors,-20,0,56),'flash':(flashes,-27,0,48),'beep':(beeps,-25,0,48),'train':(elevated,-25,0,48),'applause':(applause,-30,0,48),
 'bus-held':(busheld,-30,0,40),'foil-bag':(foilbag,-34,0,40),'cake-down':(cakedown,-29,0,40),
 'room-full':(full,-30,1,56),'street-full':(outside,-33,1,48),'good-nights':(goodnights,-38,0,40),
 'pat':(pat,-42,0,40),'wet-coat':(wetcoat,-33,0,48),'choc-foil':(chocfoil,-38,0,48),'wool-brush':(woolbrush,-38,0,40),'polish':(polish,-41,1,40)}
if __name__=='__main__':
    d=_a[1]; os.makedirs(d,exist_ok=True); tj=f'{d}/table.json'; Q=json.load(open(tj)) if os.path.exists(tj) else {}
    for n in _a[2:] or list(E):
        fn,lu,lp,kb=E[n]; X=fn(); many=isinstance(X,list); X=X if many else [X]; Q={k:v for k,v in Q.items() if v['of']!=n}
        for i,x in enumerate(X,1):
            k=f'{n}-{i}' if many else n; assert np.isfinite(x).all() and rms(x)>1e-6,(k,'empty'); x=x-x.mean(); x=x*dB(lu-LU(x)); p=np.abs(x).max(); x=.80*np.tanh(x/.80) if p>.5 else x; write(d,k,x,kb,lp); Q[k]=dict(of=n,secs=round(len(x)/SR,3),lufs=round(float(LU(x)),1),peak=round(float(20*np.log10(np.abs(x).max())),1),kb=round(os.path.getsize(f'{d}/{k}.mp3')/1024,1),loop=lp); print(k,*list(Q[k].values())[1:],flush=True)
        json.dump(Q,open(tj,'w'),indent=0)
    print('together %.0f KB, %.1f s'%(sum(v['kb'] for v in Q.values()),sum(v['secs'] for v in Q.values())))
