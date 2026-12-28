"""The sounds of the sea (SEA.md).   python sea.py outdir [name …]      CC0 = the folder with the recordings of CREDITS-SEA.md (<number>.mp3)
A loop is written with .35 s of itself before and after it, and the page goes round inside (heard.js › LOOPS): a browser that keeps the silence an mp3 begins with has no seam either."""
import os,sys,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from kit import *; import pyloudnorm as pl
from scipy.ndimage import uniform_filter1d
C=os.environ.get('CC0','cc0'); R=np.random.default_rng; PAD=.35; _c={}
def f(i,a=0,b=None):
    if i not in _c: _c[i]=load(f'{C}/{i}.mp3')
    return _c[i][int(a*SR):None if b is None else int(b*SR)].copy()
S=lambda t: int(round(t*SR)); rms=lambda x: np.sqrt((x**2).mean())+1e-12; unit=lambda x: x/rms(x); dB=lambda d: 10**(d/20)
def loud(x):      # LUFS; short things by the loudest .4 s
    y=np.tile(x,int(np.ceil(SR/len(x)))+1) if len(x)<SR else x; return pl.Meter(SR).integrated_loudness(y)
# ---- going round: everything below is laid on a ring, so there is no seam to hide
def ring(x,L,xf=1.5):      # a recording: its end goes into its beginning
    n=S(L); m=S(xf); x=x[:n+m]; w=np.linspace(0,np.pi/2,m); y=x[:n].copy(); y[:m]=x[:m]*np.sin(w)+x[n:n+m]*np.cos(w); return y
def lay(o,x,t,g=1.):      # put x into the ring o at second t
    i=S(t)%len(o); 
    while len(x): m=min(len(x),len(o)-i); o[i:i+m]+=x[:m]*g; x=x[m:]; i=0
def rconv(x,ir): n=len(x); h=np.zeros(n); lay(h,ir,0); return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(h),n)
def rbp(x,lo=None,hi=None,n=2):      # a filter that goes round too
    F=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR)+1e-9; g=np.ones(len(q)); g=g/(1+(lo/q)**(2*n)) if lo else g; g=g/(1+(q/hi)**(2*n)) if hi else g; return np.fft.irfft(F*g,len(x))
def noise(L,curve,seed):      # noise of this colour: [[Hz, dB], …]; it goes round by itself
    n=S(L); q=np.fft.rfftfreq(n,1/SR); z,d=zip(*curve); g=10**(np.interp(np.log(q+1),np.log(np.array(z)+1),d,left=-90,right=-90)/20); r=R(seed); return unit(np.fft.irfft(g*(r.standard_normal(len(q))+1j*r.standard_normal(len(q))),n))
def slow(L,seed,k=5,deep=3.):      # a slow up and down, ± deep dB, that closes on itself: k = how many turns at most
    r=R(seed); t=np.arange(S(L))/S(L)*2*np.pi; o=sum(r.uniform(.5,1)*np.sin(j*t+r.uniform(0,6.3)) for j in range(1,k+1)); return dB(o/np.abs(o).max()*deep)
def even(x,win=1.5,k=.6):      # gusts half leveled: a gust one knows by heart is a loop one hears
    e=np.sqrt(np.fft.irfft(np.fft.rfft(x**2)*np.fft.rfft(np.r_[np.ones(S(win))/S(win),np.zeros(len(x)-S(win))]),len(x)).clip(1e-12)); e=np.roll(e,-S(win)//2); return x*(rms(x)/e)**k
def at_(n,*p):      # (sound, second, dB)
    o=np.zeros(S(n))
    for x,t,d in p: i=S(t); m=min(len(x),len(o)-i); o[i:i+m]+=x[:m]*dB(d)
    return o
def tail(x,ir,k,more): y=np.concatenate([x,np.zeros(S(more))]); return y+fftconvolve(y,ir)[:len(y)]*k
# ---- two rooms
def between(seed=5,rt=2.6,dur=3.2):
    """between the walls: eleven meters of way between two smooth walls that go up 290 m. A sound goes to and fro and a little of it is lost upward each time; no ceiling answers. Each echo is smeared more than the last (thousands of blocks, none quite straight), or it would buzz"""
    r=R(seed); n=S(dur); o=np.zeros(n); t=np.arange(n)/SR
    for k in range(1,70):
        c=.0318*k*r.uniform(.94,1.06); w=S(.0004+.0011*k); i=S(c); 
        if i+w>=n: break
        o[i:i+w]+=r.standard_normal(w)*np.hanning(w)/np.sqrt(w)*1.9*.905**k*np.exp(-c*.4)
    o+=bp(r.standard_normal(n),140,2600)*np.exp(-6.91*t/rt)*np.clip(t/.09,0,1)*.0085; lo=bp(o,110,1500); return np.interp(t,[0,.05,.6,dur],[1,.75,.15,0])*(bp(o,110,5200)-lo)+lo
def vault(seed=9): return room(1.25,9.,1500,seed,1.7,.010)[:,0]*1.0      # under the water: near, round, and its top is gone
W=between(); V=vault()
# ---- 1. the shore, and in the water
def wind(L=11.):      # a gale from over water and sand: a storm in the mountains, one on an open coast; the thumping of the microphone taken out
    a=ring(bp(f(876000,1,17),130,None),L,3.); b=ring(bp(f(454092,2,18),120,None),L,3.); x=.8*unit(even(a,1.2,.35))+.6*unit(even(b,1.2,.35)); return rbp(x+.45*unit(rbp(x,350,1500))*slow(L,3,4,7),130,5200)
def waves(L=10.):      # open water in that wind, short and black
    a=ring(bp(f(616222,3,16),110,None),L,2.5); b=ring(bp(f(575902,14,28),120,None),L,3.); g=np.zeros(S(L)); [lay(g,np.hanning(S(w))**1.5,t,k) for t,w,k in((.2,2.4,1.),(2.3,1.9,.6),(3.9,2.8,.85),(6.4,2.0,.55),(7.7,2.7,1.))]; m=rbp(unit(even(b,1.2,.5)),420,4200); return rbp(unit(even(a,1.2,.4))*.55+unit(even(b,1.2,.5))*.45+m*g*1.0,120,4600)
def laps(n,seed):      # single small waves that break on something near: the loudest of three quiet shores, each lower than it was (a body is bigger than a pebble)
    r=R(seed); P=[]
    for i,lo in((573163,250),(464798,300),(464799,300)):
        x=bp(f(i),lo,None); e=np.sqrt(uniform_filter1d(x**2,S(.05))); m=np.percentile(e,60)
        for o in onsets(x,.5,.10): 
            y=x[max(0,o-S(.03)):o+S(.55)]
            if len(y)>S(.5) and np.abs(y).max()/m>9: P.append(fade(speed(y,.72),.02,.25)/np.abs(y).max())
    r.shuffle(P); return P[:n]
def chin(L=9.):      # the water at her chin: it slaps, sucks, runs off; from close by, so low and soft
    r=R(4); o=np.zeros(S(L)); P=laps(26,4); t=0; i=0
    while t<L-.12: lay(o,rbp(P[i%len(P)],180,3600,1),t,r.uniform(.25,1.)*(1.25 if i%5==0 else .8)); t+=r.choice([.16,.28,.42,.62],p=[.25,.3,.3,.15]); i+=1
    m=ring(bp(f(637957,8.2,20.5),200,3000),L,2.); return rbp(unit(o)+.65*unit(even(m,.8,.5))+.16*noise(L,[[90,-6],[180,0],[420,-9],[1500,-26]],8)*slow(L,8,3,4),110,4600)
IN=((.62,2.18),(4.55,6.2),(9.45,11.3)); OUT=((2.45,4.35),(6.6,9.1),(11.95,14.4))
def breaths(L,k=1.): return [fade(rbp(speed(f(627854,a,b),k),260,5200,2),.12,.35) for a,b in L]
def wade(n=5):      # legs through water, not yet deep
    x=bp(f(861369),140,6000); r=R(7); on=(.62,1.18,2.25,3.35,4.95); return [fade(np.pad(speed(x[S(a):S(a+.62)],r.uniform(.8,.92)),(0,S(.02))),.05,.28) for a in on[:n]]
def wadedeep():      # to the belt and over it: the whole skirt goes along
    x=bp(f(637957),120,4200); return [fade(speed(x[S(a):S(a+b)],.74),.16,.4) for a,b in((4.95,1.0),(8.25,1.0),(13.1,1.0),(15.1,.95))]
def swell():      # one swell comes in and goes on past her
    return [fade(at_(2.7,(unit(speed(bp(f(637957,a,a+1.9),110,3600),.72)),0,0),(unit(bp(f(575902,b,b+2.6),110,2200)),0,-3))*np.interp(np.arange(S(2.7))/SR,[0,.8,1.1,2.7],[.05,.9,1,0]),.2,.8) for a,b in((12.6,14.6),(19.4,27.2))]
# ---- 2. it goes down. No bang: a wave that draws back over stones, and goes on doing it
def drain(L=6.5): a=ring(bp(f(803187,17,27),220,4200),L,2.); b=ring(bp(f(855795,29.5,39),200,3600),L,2.); return rbp(.8*unit(even(a,.8,.7))+.8*unit(even(b,.8,.7)),200,3800)
def drops(n=4):      # out of sleeves and hems, onto wet ground
    r=R(2); src=[(524221,0,1.6),(470173,0,1.),(499333,.2,4),(207371,1.1,2.2)]; o=[]
    for i,a,b in src[:n]: x=bp(f(i,a,b),350,7000); k=int(np.argmax(np.abs(x))); o.append(tail(fade(peak(x[max(0,k-S(.006)):k+S(.16)]),.002,.09),W[:S(.5)],.25,.18))
    return o
# ---- 3. it stands up. Nothing here has a pitch, glides or beats like a word: it has weight, and it takes its time
def deep(L=9.):
    a=noise(L,[[26,-14],[40,0],[70,0],[110,-5],[170,-12]],31)*slow(L,31,3,2.5); b=noise(L,[[110,-14],[160,-2],[250,0],[360,-5],[520,-15]],32)*slow(L,32,4,3.5); c=noise(L,[[320,-12],[480,0],[720,-3],[1100,-14],[1800,-32]],33)*slow(L,33,5,4)
    m=ring(bp(speed(f(702903,1,7),.42),60,520),L,3.); g=ring(bp(speed(f(348827,4,12),.55),160,900),L,3.); return a*1.0+b*.62+unit(even(m,1.,.6))*.55+unit(g)*.30+c*.17
def tear(L=7.):      # the water itself, close by, on both sides: it runs, it tears, it heaves. All of it between 200 Hz and 2 kHz, where a phone still has a voice; no tone in it anywhere
    a=ring(bp(speed(f(803187,14,27),.8),220,2400),L,2.); b=ring(bp(f(575902,14,25),240,2200),L,2.); c=ring(bp(f(855795,28,39),300,2600),L,2.); r=R(43); t=np.zeros(S(L))
    for _ in range(230): m=S(r.uniform(.03,.16)); lo=r.uniform(260,900); y=bp(r.standard_normal(m+S(.05)),lo,lo*2.2)[:m]; lay(t,unit(y)*np.linspace(0,1,m)**2.2*np.r_[np.ones(m-S(.008)),np.linspace(1,0,S(.008))],r.uniform(0,L),r.lognormal(-1.2,.7))      # (one seam gives: it comes on, and is through)
    h=noise(L,[[190,-12],[300,0],[620,-2],[1100,-10],[2200,-26]],44)*slow(L,44,3,6); return rbp(.8*unit(even(a,.8,.6))+.8*unit(even(b,1.,.5))+.6*unit(even(c,.8,.6))+.75*unit(t)+.8*unit(h),200,2300)
def course(seed):      # a course of it has set: tons, without a blow. It comes on in a tenth of a second and is felt more than heard
    r=R(seed); n=S(1.5); t=np.arange(n)/SR; u=np.clip(t/.09,0,1)**2*np.exp(-np.maximum(t-.09,0)*5.5); x=bp(r.standard_normal(n),48,150)*u*1.4+bp(r.standard_normal(n),150,420)*u**1.3*1.0+bp(r.standard_normal(n),420,900)*u**2*.45; c=bp(speed(f(369982,[24.9,18.7,13.8][seed%3],[25.5,19.3,14.4][seed%3]),.4),200,1300); return fade(tail(unit(x)+at_(1.5,(unit(fade(c,.08,.7)),.07,-15)),W,.5,.9),.03,.9)
# ---- 4. between the walls
FEET=lambda: [(657871,(2.24,2.86,3.46,4.12,5.42,9.78)),(488076,(1.18,2.52,4.0,5.5,6.36,7.12,7.9,8.62))]
def feet():      # hard wet ground, sandals and bare soles
    o=[]
    for i,L in FEET():
        x=bp(f(i),85,5200)
        for a in L: w=x[S(a-.12):S(a+.25)]; k=int(np.argmax(np.abs(w))); y=w[max(0,k-S(.012)):k+S(.17)]; o.append(fade(y/np.abs(y).max(),.004,.10))
    for i in(789609,758223):
        x=bp(f(i),90,4200); q=onsets(x,.2,.25)[1:16]
        for a in q: y=x[max(0,a-S(.008)):a+S(.16)]; o.append(fade(y/max(np.abs(y).max(),1e-6),.004,.09))
    return o
def soft():      # the same feet on wet sand: the click before the sole taken off, and under it a little of the mud
    x=bp(f(488068),90,1500); M=[fade(x[S(a):S(a+.24)],.02,.14) for a in(.16,1.95,3.45,5.05)]; M=[m/np.abs(m).max() for m in M]; o=[]
    for i,y in enumerate(feet()): z=np.zeros(S(.26)); y=bp(np.r_[y,np.zeros(S(.05))],90,1500); y=y*np.clip(np.arange(len(y))/S(.022),0,1); z[:len(y)]+=y[:len(z)]/np.abs(y).max(); z+=.7*M[i%4][:len(z)] if len(M[0])>=len(z) else np.pad(.7*M[i%4],(0,len(z)-len(M[i%4]))); o.append(fade(z,.02,.08))
    return o
def walkers_(L,n,seed,near,far,hush,F):      # n people, each at their own pace and distance; whoever is far off has lost their top
    r=R(seed); o=np.zeros(S(L)); bands=[np.zeros(S(L)) for _ in range(4)]
    for _ in range(n):
        d=near*(far/near)**r.uniform(0,1)**.75; k=int(round(L/r.uniform(.56,.80))); p=L/k; t0=r.uniform(0,p); mine=[F[i] for i in r.integers(0,len(F),3)]; q=r.uniform(.82,1.1); b=min(3,int(np.log(d/near)/np.log(far/near)*4))
        for j in range(k):
            y=speed(mine[j%3],q*r.uniform(.96,1.04)); lay(bands[b],y,t0+j*p+r.normal(0,.018),(near/d)**.85*dB(r.uniform(-5,1)))
    for b,h in zip(bands,(5200,3200,1900,1100)): o+=rbp(b,80,h*hush)
    return o
def steps(L=10.):      # seven one can tell apart, and forty-six behind them. Wet sand: the foot comes down soft, without a click; more of them, and it crackled
    F=soft(); x=.62*unit(walkers_(L,46,51,10.,60.,.55,F))+unit(walkers_(L,7,54,3.,6.,.6,F)); r=R(52); h=hoof(); 
    for t in(1.1,6.3): [lay(x,rbp(speed(h,k),90,2600)/np.abs(h).max(),t+d,1.7) for d,k in((0,1.),(1.02,.96))]
    cloth=ring(bp(f(701647,1,13),500,3200),L,1.2); return unit(x+rconv(x,W)*.55)+.05*unit(cloth)*slow(L,53,5,4)
def murmur(L=8.):      # a great many, low, under a high place: four stretches of one hall full of people, each a little lower or higher than it was, laid over each other and far off, until no word is left in it. Forwards: turned round it would be uncanny
    x=sum(g*unit(ring(speed(bp(f(846900,a,a+13),170,1500),k),L,2.5)) for a,k,g in((4,.94,1.),(21,.88,.9),(56,1.03,.8),(92,.84,.8))); return rbp(even(x+rconv(x,W)*.4,1.,.35),170,1600)
def beyond(L=8.):      # the others, through five meters of it: the blow of the foot comes through, the foot doesn't
    F=feet(); x=unit(walkers_(L,70,61,9.,40.,1.,F))+1.1*unit(walkers_(L,6,63,3.,6.,1.,F)); r=R(62); h=hoof(); h=h/np.abs(h).max(); [lay(x,speed(h,k),t,2.2) for t,k in((.6,1.),(1.6,.97),(4.9,.9),(5.9,.92))]; x=x+rconv(x,W)*.8; lo=rbp(x,95,300,3); hi=rbp(x,300,640,2); return unit(lo)+.55*unit(hi)
def hoof(): return bp(f(813383,.15,1.12),80,3000)
def donkeysteps():      # little hard hoofs, four and four; then he stands
    h=f(813383); g=lambda a,b,k: speed(bp(h[S(a):S(b)],95,4200),k); q=unit(bp(f(159498,1.,3.2),500,3600)); return [fade(tail(at_(2.1,(unit(g(a,a+1.95,k)),0,0),(q*np.repeat(np.interp(np.arange(0,2.2,.02),[0,.1,2,2.2],[0,1,1,0]),S(.02))[:len(q)],0,-20)),W,.35,1.),.02,.8) for a,k in((.15,1.18),(1.7,1.12))]
def donkeynose(): return [fade(tail(bp(f(25518,a,b),120,5200),W,.3,1.),.08,.8) for a,b in((.35,1.05),(7.35,8.1))]+[fade(tail(peak(bp(speed(f(856327,.12,.95),1.05),140,4200)),W,.3,1.1),.06,.9)]
def drip(ir,k,hi,ts,more):      # one drop; the place answers
    o=[]
    for (i,a,b),q in zip(((524221,0,1.6),(207371,1.1,2.2),(499333,.2,4),(470173,0,1.)),(.8,.72,.9,.66)[:ts]):
        x=bp(f(i,a,b),260,hi); j=int(np.argmax(np.abs(x))); x=speed(fade(peak(x[max(0,j-S(.006)):j+S(.20)]),.003,.12),q); o.append(fade(tail(x,ir,k,more),.001,more*.5))
    return o
# ---- 5. under the water
def under(L=8.): a=noise(L,[[55,-8],[90,0],[190,-3],[330,-7],[560,-17],[1100,-34]],71)*slow(L,71,3,2); g=ring(bp(speed(f(727857,3,16),.7),180,800),L,2.); w=rconv(rbp(ring(bp(f(637957,8,19),300,1500),L,2.),300,900),V); return a+.35*unit(g)+.10*unit(w)
def groan(j):      # ice on a lake, a third as fast: it is long, it goes down a little, and nothing answers. (one crack after another, never a held tone: a held one would be a voice)
    a,b,k=((22.95,25.4,.62),(9.30,10.7,.46),(27.0,29.6,.62))[j]; x=speed(f(737896,a,b),k); x=unit(bp(x,60,260))*.6+unit(bp(x,220,1200))*.9; x=x*np.interp(np.arange(len(x))/len(x),[0,.10,.35,1],[0,.8,1,0]); e=np.sqrt(uniform_filter1d(x**2,S(.35)))+.12*rms(x); x=x/e**.5; return fade(tail(unit(x),V,.8,1.),.25,1.1)
# ---- 6. behind them
def thunder(j): a,b=((2.0,9.5),(21.2,28.5))[j]; x=f(717845,a,b); lo=bp(x,38,160); mid=bp(x,160,900); return fade(tail(unit(lo)*.8+unit(mid)*.75,W,.25,.5),.5,3.)
def roar(n=11.):      # the sea closes, far off, once: it comes up like any wave, only it doesn't stop for a long time. Then there's nothing
    t=np.arange(S(n))/SR; a=ring(bp(f(702903,1,14),45,900),n,1.5); b=ring(bp(f(616222,2,15),80,1500),n,1.5); c=bp(f(575902,13.5,13.5+n),200,1800); g=np.interp(t,[0,1.6,3.3,5.2,7.5,n],[0,.10,.62,1,.42,0])**1.25; hi=np.interp(t,[0,3.3,5.5,n],[.1,.75,1,.1]); return fade((unit(a)+.7*unit(b)*g+.4*unit(c)*hi)*g,.3,2.5)
# ---- 7. the quiet
def quiet(L=10.5):      # flat water at the edge of the sand: something so small that one hears how quiet it is
    r=R(81); o=np.zeros(S(L)); P=laps(14,81); 
    for i,t in enumerate((.7,1.5,2.9,4.6,5.3,7.1,8.9)): y=rbp(speed(P[i],1.25),420,3600,1); lay(o,np.tanh(unit(y)*.5),t,r.uniform(.45,.8))      # (all of one size: one that sticks out is one that one waits for)
    a=ring(bp(f(872755,2.2,14),500,5200),L,.9); return unit(np.tanh(unit(o)*.25))*.26+.30*unit(rbp(a,600,4200))+.12*noise(L,[[120,-8],[300,0],[900,-6],[2500,-20]],82)*slow(L,82,3,3)
DOUM=lambda: [bp(f(140291,.14,1.0),70,5000),bp(f(381444,.0,.42),70,5000),bp(f(88592,0,.9),75,5000),bp(f(345635,0,.9),60,5000)]
TEK=lambda: [bp(f(140291,2.02,2.5),150,6500),bp(f(381444,.46,.66),150,6500),bp(f(381444,1.18,1.5),150,6500)]
BEAT=.6; BAR=8*BEAT/2      # 2.4 s: doum · tek tek · doum tek · — skins only, no jingles, nobody sings
PAT=((0,'d',1.),(.75,'t',.45),(1.0,'t',.75),(2.0,'d',.85),(2.5,'d',.5),(3.0,'t',.8),(3.5,'t',.35))
def timbrel(L,n,seed,near,far,k):      # n women, each with her own drum, not one exactly with the other
    r=R(seed); skin=lambda x,k: bp(x,None,170)*k+bp(x,170,None)+1.6*bp(x,380,3800); D=[fade(peak(skin(x,.17)),.001,.12) for x in DOUM()]; T=[fade(peak(skin(x,.5)),.001,.10) for x in TEK()]      # (on a phone the lowest note of a drum isn't there: what lies over it carries it)
    B=[np.zeros(S(L)) for _ in range(3)]; bars=int(round(L/BAR))
    for i in range(n):
        d=near if n==1 else near*(far/near)**r.uniform(0,1); q=1. if n==1 else r.uniform(.86,1.2); a,b=D[i%len(D)],T[i%len(T)]; off=0 if n==1 else r.normal(0,.022)+d/343*.35; lazy=r.uniform(0,.35) if n>1 else 0; j=0 if d<near*3 else 1 if d<near*9 else 2
        for m in range(bars):
            for t,w,g in (PAT if i%3 or n<100 else tuple((q*.5,'t' if q%2 or i%2 else 'd',.45+.3*(q%4==0)) for q in range(8))):
                if r.uniform()<lazy: continue
                lay(B[j],speed(a if w=='d' else b,q*r.uniform(.985,1.015)),m*BAR+t*BEAT+off+r.normal(0,.007 if n==1 else .012),g*r.uniform(.8,1.1)*(near/d)**.75*(1 if w=='d' else .8))
    x=B[0]+rbp(B[1],80,3000)+rbp(B[2],90,1500); return x+rconv(x,street(8)[:,0])*k
def men(n=3.0):      # thousands of men draw breath. That is all: nobody has begun
    r=R(91); src=[bp(f(850702,.08,1.02),200,6000),bp(f(850702,7.62,8.40),200,6000),bp(f(536840,.62,1.9),260,4500),bp(f(763856,1.0,2.2),500,6500),bp(f(818133,.45,1.0),400,5000)]; src=[fade(unit(x),.12,.12) for x in src]; o=np.zeros(S(n)); far=np.zeros(S(n))
    for i in range(420): x=speed(src[r.integers(len(src))],r.uniform(.62,.95)); t=.10+.75*r.beta(2,2.4); g=r.uniform(.3,1.); y=o if i<60 else far; j=S(t); m=min(len(x),len(y)-j); y[j:j+m]+=x[:m]*g*(1 if i<60 else .8)
    x=o*.9+bp(far,160,2300); u=np.arange(len(x))/SR; return fade(x*np.interp(u,[0,.3,1.9,2.45,2.6,n],[.0,.35,1,.5,0,0]),.05,.05)[:S(2.65)]
# ---- cloth in the wind, and feet
def flap(): x=bp(f(701647),130,4800); return [fade(x[S(a):S(b)],.12,.5) for a,b in((.6,1.9),(6.0,7.3),(10.2,11.6))]
def mud():      # it holds the sandal, and lets go
    x=bp(f(488068),70,4200); y=bp(f(207142),300,5000); return [fade(at_(.62,(peak(x[S(a):S(a+.34)]),0,0),(peak(speed(y[S(b):S(b+.26)],.8)),.20,-7)),.01,.16) for a,b in((.16,1.95),(1.95,5.45),(3.45,7.75),(5.05,8.55))]
def hard(): F=feet(); return [tail(x,W[:S(.8)],.4,.35) for x in(F[0],F[3],F[6],F[8],F[10])]
# name: (what, loudness in LUFS as it lies in the file (one loudness for all takes), a loop?, kbit)
E={'sea-wind':(wind,-30,1,48),'sea-waves':(waves,-30,1,48),'sea-chin':(chin,-30,1,48),'sea-drain':(drain,-31,1,40),'sea-deep':(deep,-25,1,48),'sea-tear':(tear,-28,1,48),'sea-steps':(steps,-31,1,48),'sea-murmur':(murmur,-33,1,40),'sea-beyond':(beyond,-33,1,32),'sea-under':(under,-32,1,32),'sea-quiet':(quiet,-36,1,48),
 'timbrel-one':(lambda: timbrel(BAR*2,1,101,2,2,.12),-27,1,48),'timbrel-tens':(lambda: timbrel(BAR*2,34,102,4,30,.3),-26,1,48),'timbrel-hundreds':(lambda: timbrel(BAR*4,300,103,6,150,.5),-23,1,56),
 'breath-in':(lambda: breaths(IN),-31,0,40),'breath-out':(lambda: breaths(OUT),-33,0,40),'wade':(wade,-28,0,48),'wade-deep':(wadedeep,-29,0,48),'swell':(swell,-30,0,40),'drops':(drops,-36,0,48),'course':(lambda:[course(i) for i in range(3)],-30,0,32),
 'drip-wide':(lambda: drip(W,.85,5200,4,1.9),-36,0,40),'donkey-steps':(donkeysteps,-34,0,40),'donkey-nose':(donkeynose,-37,0,40),'drip-under':(lambda: drip(V,1.2,2600,3,1.),-36,0,32),'groan':(lambda:[groan(i) for i in range(3)],-31,0,32),
 'thunder-far':(lambda:[thunder(i) for i in range(2)],-33,0,32),'roar':(roar,-24,0,48),'men-breath':(men,-25,0,56),'step-mud':(mud,-30,0,48),'step-hard':(hard,-30,0,48),'flap':(flap,-33,0,40)}
def write(d,n,x,kb,L=0):
    if L: x=np.concatenate([x[-S(PAD):],x,x[:S(PAD)]])
    p=np.abs(x).max(); assert p<.89,(n,'peak',p); w=f'{d}/{n}.wav'; sf.write(w,x,SR,subtype='PCM_24'); subprocess.run(['ffmpeg','-loglevel','fatal','-y','-i',w,'-ac','1','-ar','32000','-c:a','libmp3lame','-b:a',f'{kb}k','-map_metadata','-1',f'{d}/{n}.mp3'],check=True); os.remove(w); return p
if __name__=='__main__':
    d=sys.argv[1]; os.makedirs(d,exist_ok=True); tj=f'{d}/table.json'; T=json.load(open(tj)) if os.path.exists(tj) else {}
    for n in sys.argv[2:] or list(E):
        fn,lu,lp,kb=E[n]; X=fn(); many=isinstance(X,list); X=X if many else [X]; T={k:v for k,v in T.items() if k!=n and k.rsplit('-',1)[0]!=n}
        for i,x in enumerate(X,1):
            k=f'{n}-{i}' if many else n; x=x*dB(lu-loud(x)); p=np.abs(x).max(); x=x*min(1,.70/p); q=write(d,k,x,kb,lp); T[k]=dict(secs=round(len(x)/SR,3),lufs=round(float(loud(x)),1),peak=round(float(20*np.log10(q)),1),kb=round(os.path.getsize(f'{d}/{k}.mp3')/1024,1),loop=lp); print(k,*T[k].values(),flush=True)
        json.dump(T,open(tj,'w'),indent=0)
    print('together %.0f KB, %.1f s'%(sum(v['kb'] for v in T.values()),sum(v['secs'] for v in T.values())))
