"""The sounds of Story Mode, chapter 4 (number37.md).   python four.py outdir [name …]
CC0 = the folder with the recordings of CREDITS.md, as for five.py, whose tools these are. DRY = the folder with the voices as they were spoken, without any room (tapefive-1.wav …, backinfive.wav, imbackhere.wav, comeon.wav): the page's own voices, whoever they are; what they sound like behind a shutter is made here."""
import os,sys; _b=sys.argv; sys.argv=[_b[0]]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from five import *; import five,json,subprocess,soundfile as sf
DRY=os.environ.get('DRY',os.path.join(os.path.dirname(os.path.abspath(__file__)),'dry')); STAND=os.environ.get('STAND')      # (STAND: a line to try it out with, while the right one isn't spoken yet. Nothing made with it goes into the game)
# ═══ 4.4 · THE WINDOWS ═══
corr=room(1.5,9.,3600,71,1.9)[:,0]; vast=room(3.4,34.,2600,72,4.4,.02); vast1=vast[:,0]      # the corridor: marble, long, low. Then the hall, which has no other end
def dry(name,n=1):      # a line as it was spoken. → SR, silence cut off, level
    for p in(f'{DRY}/{name}-{n}.flac',f'{DRY}/{name}.flac',f'{DRY}/{name}-{n}.wav',f'{DRY}/{name}.wav',f'{STAND}/{dict(tapefive="nothome",backinfive="bycar",imbackhere="menow",comeon="menow").get(name)}.mp3'):
        if os.path.exists(p): x=load(p); e=np.convolve(np.abs(x),np.ones(240)/240,'same'); q=np.flatnonzero(e>e.max()*.02); return unit(x[max(0,q[0]-S(.02)):q[-1]+S(.06)])
    raise SystemExit(f'nobody has said "{name}" yet ({DRY})')
def tape(x,k,seed,worn=.5):      # out of a small loudspeaker: how fast this one runs, how worn it is. It drags at first and then runs, the way they do
    r=R(seed); n=len(x)/SR; t=np.linspace(0,n*1.2,40); x=bend(np.r_[x,np.zeros(S(.4))],[(0,k*.93),(.10,k*.985)]+[(q,k*(1+.004*worn*np.sin(q*7.1+seed)+.003*worn*r.normal())) for q in t if q>.12]); y=np.tanh(bp(x,330,3300)*1.1)*.8+.35*bp(x,900,2400); q=np.flatnonzero(np.abs(y)>1e-4); return unit(y[:q[-1]])
def behind(x,ajar=.35): return bp(x,None,1100,1)*(1-ajar)+ajar*bp(x,None,3400,1)+.25*bp(x,300,420,1)      # a wooden shutter, open a hand's breadth at the bottom: the top goes, the wood hums along a little
def hiss(n,seed): return noi(n,900,6500,seed)
PRESS=lambda a: nrm(cut(812371,a,.16,120,4500,1.,.002,.06))
def onevoice(j,k):      # (it's one tape, in every window the same; only the machines differ. In the crowd there are all three, or they'd cancel each other out) a key goes down, the tape begins to hiss, it says it, the key comes up
    v=tape(dry('tapefive',1),k,1600+j); n=len(v)/SR; h=hiss(n+.45,1610+j)*np.interp(T(n+.45),[0,.06,n+.35,n+.45],[0,1,1,0]); return fade(tail(behind(at_(n+.75,(PRESS(.36),0,-19),(nrm(v),.24,0),(nrm(h),.12,-37),(PRESS(2.80),n+.46,-23))),corr,.30,.9),.002,.7)
def voices(): return [onevoice(j,k) for j,k in enumerate((1.,.955,1.045,.98,1.02,.93))]
def lampon4():      # the tube behind the shutter: it catches at the second try, and hums
    o=[]
    for j,(a,k) in enumerate(((1.88,1.),(2.28,.94),(2.52,1.05))): h=bp(f(767055,3.4,4.7),90,4200); o.append(fade(tail(at_(1.5,(nrm(cut(767055,.72,.16,500,7000,k,.003,.08)),0,-9),(nrm(speed(bp(f(767055,a,a+.20),90,6000),k)*np.hanning(int(S(.20)/k)+9)[:len(speed(f(767055,a,a+.20),k))]),.16,-4),(nrm(fade(h[:S(1.1)],.05,.7)),.38+.05*j,-9)),corr,.12,.3),.002,.6))
    return o
def lampoff4(): return [fade(tail(nrm(cut(383487,a,.16,350,6000,k,.003,.08)),corr,.2,.5),.002,.4) for a,k in((15.78,.95),(18.92,.9))]
def windowhum(L=8.): return unit(ring(bp(f(638895,4,4+L+1.3),95,3000),L,1.2)+.5*sum(g*np.sin(2*np.pi*h*T(L)) for h,g in((120,1.),(240,.5),(360,.3))))
def hallair(L=11.): return unit(noise(L,[[30,-14],[60,-2],[120,0],[260,-8],[700,-19],[2000,-32],[6000,-48]],1640)*slow(L,1641,4,2.5))      # a big dark room one is standing in: nearly nothing, and it's wide
def townhum(L=13.):      # hundreds of small lamps, far off. Each of them hums the same note; none of them quite as loud as a moment ago. From a hill a town sounds like this
    t=T(L); o=np.zeros(len(t)); r=R(1650)
    for j in range(46): h=round((120*r.choice([1,2,2,3,3,4,5,6,8,10],p=[.12,.14,.14,.13,.13,.1,.08,.07,.05,.04])+r.uniform(-1.4,1.4))*L)/L; o+=r.uniform(.3,1)*(360/max(h,240))**.8*np.sin(2*np.pi*h*t+r.uniform(0,6.3))*slow(L,1660+j,6,9.)
    x=unit(o)+.5*unit(noise(L,[[60,-9],[150,-2],[500,-9],[2200,-20],[6000,-34]],1651)); return rconv(x,vast1*.8)+.4*x
def _rub(a,b): return bp(f(527421,a,b),1250,6500)      # (without the note the zip had in it)
def thestring():      # one hand and then the other: hemp through a palm, and the hand closing on it
    o=[]
    for j,k in enumerate((.95,1.08,.88,1.18,1.02)): x=speed(_rub(.10,.80),k); x=x*np.interp(np.linspace(0,1,len(x)),[0,.25,.55,1],[.1,1,.45,0]); y=bp(f(231438,(14.66,15.93,17.12,18.22,19.30)[j],(14.66,15.93,17.12,18.22,19.30)[j]+.3),1100,7000); o.append(fade(at_(.85,(nrm(x),0,-7),(nrm(fade(y,.06,.14)),.12,0)),.02,.12))
    return o
def taut(h,n,d,seed): t=T(n); r=R(seed); return sum((1/q**1.15)*np.sin(2*np.pi*h*q*t*(1+.0006*q*q)+r.uniform(0,6))*np.exp(-t*d*(1+.35*q)) for q in range(1,12))*np.minimum(1,t/.004)
def letgo4(): return tail(at_(.7,(nrm(thestring()[1])*.5,0,-6),(nrm(taut(82,.5,11,1701)),.05,-16),(nrm(blow(400649,.7,1.0,.12,200,3000,.8,.08)),.28,-14)),corr,.12,.4)
def found4(): return tail(at_(.6,(nrm(thestring()[0]),0,0),(nrm(taut(98,.45,10,1702)),.14,-15)),corr,.10,.3)
def tugs(): return [tail(at_(1.1,(nrm(speed(thestring()[j],.8)),0,0),(nrm(taut(h,.8,5,1710+j)),.22,-13),(nrm(np.hanning(S(.5))*speed(bp(f(231438,a,a+.45),900,5200),.9)[:S(.5)] if len(speed(bp(f(231438,a,a+.45),900,5200),.9))>=S(.5) else np.zeros(S(.5))+1e-5),.30,-14)),corr,.15,.5) for j,(h,a) in enumerate(((87.3,3.),(82.4,6.)))]
def jerk4(): return tail(at_(.9,(nrm(taut(146.8,.8,9,1720)),0,0),(nrm(fade(speed(_rub(.2,.45),1.5),.003,.12)),0,-1)),near,.12,.2)
def stringhum(L=3.):      # taut hemp with somebody at the other end: two strands that aren't quite of one mind, and the fibres in it. (Too low and too smooth, and it's a ship)
    t=T(L); o=sum((q**-.25)*(np.sin(2*np.pi*196*q*t+q*1.3)+.8*np.sin(2*np.pi*(196*q+round(q*.67*L)/L)*t+q*2.1)) for q in range(1,16)); return unit(unit(bp(o,350,4200))*slow(L,1731,3,9.)+1.1*unit(noise(L,[[250,-16],[600,-3],[1100,0],[2600,-4],[5000,-14]],1730)*slow(L,1732,9,24.)))
STEPS=(.78,1.43,2.09,2.73,3.42,4.08,4.74)
def steps4(ir,w,more): return [fade(tail(nrm(cut(878006,onset(878006,a-.06,a+.14)-.004,.20,260,8000,k,.002,.12)),ir,w,more),.001,more*.6) for a,k in zip(STEPS[1:6],(1.,1.05,.97,1.02,.95))]
def steps(): return steps4(corr,.16,.7)
def stepsfar():      # only what the hall says to it; the foot itself is `hall-step`
    ir=bp(vast1,320); return [fade(fftconvolve(cut(878006,onset(878006,a-.06,a+.14)-.004,.20,300,5000,1.,.002,.12),ir),.03,1.2)[:S(2.8)] for a in STEPS[1:6]]      # the same feet when there's no wall any more. It takes its time coming back
def knock4():      # one knuckle on a thin wooden shutter that's a little loose in its frame
    return [fade(tail(at_(.6,(nrm(blow(494569,a,a+.12,.20,140,3600,k,.12)),0,0),(nrm(blow(735344,b,b+.3,.16,300,5000,1.,.08)),.012,-13),(nrm(modes(((410*k,1.,60),(730*k,.6,75),(1180*k,.4,90)),.12)),0,-9)),bp(corr,260),.14,.7),.001,.5) for j,(a,k,b) in enumerate(((.26,.90,2.2),(.48,.94,6.3),(1.70,.87,16.9)))]
def littledoor(): return fade(tail(at_(2.4,(nrm(blow(400649,.7,1.0,.14,200,5000,.9,.08)),0,-9),(nrm(np.interp(T(1.7),[0,.3,1.1,1.7],[0,1,.6,0])*bend(bp(f(855584,.3,2.6),240,5200),((0,.8),(1.,.66),(3.,.6)))[:S(1.7)]),.14,0)),corr,.25,.8),.002,.7)
def opens4():      # the lamps go on, away from her, left and right and further than the building is long; and one hears how big it is
    r=R(1750); n=4.6; o=np.zeros((S(n+4.4),2)); L=[nrm(cut(767055,.72,.16,500,7000,k,.003,.08)) for k in(1.,.9,1.1,.96)]+[nrm(cut(383487,15.78,.16,350,6000,.95,.003,.08))]
    for q in range(260): u=(q/260)**.42; d=4+150*u**2.4; y=bp(L[int(r.integers(5))],None,max(1100,7000/(1+d/34)),1); i=S(.10+u*4.1+r.uniform(0,.05)); p=(1 if q%2 else -1)*r.uniform(.35,1); g=1/(1+d/22)*r.uniform(.5,1); o[i:i+len(y),0]+=y*g*np.cos((p+1)*np.pi/4); o[i:i+len(y),1]+=y*g*np.sin((p+1)*np.pi/4)
    w=np.stack([fftconvolve(o[:,c],vast[:,c])[:len(o)] for c in(0,1)],1); s=noise(n+4.4,[[40,-6],[90,0],[300,-9],[900,-22],[4000,-44]],1751)*np.interp(T(n+4.4),[0,3.2,5.5,9.],[0,1,.55,0]); o=o+1.6*w; o=o/np.abs(o).max()+.030*s[:len(o),None]; o[-S(2.5):]*=np.linspace(1,0,S(2.5))[:,None]**2; return o
# All of them. Nobody shouts: each one says it as politely as the first, and there are three hundred and forty
ALL=dict(voices=7.0,fall=8.05,shut=8.5,dark=11.7)
def everyone():
    r=R(1760); n=ALL['voices']; o=np.zeros((S(n+4.6),2)); src=[(tape(dry('tapefive',1+j%3),k,1770+j,1.),k) for j,k in enumerate((1.,.955,1.045,.98,1.02,.93,1.07,.965,1.01,.945,1.03,.99))]
    def put(d,t,p,g,j,top):
        y=bp(behind(src[j%12][0],.5 if d<9 else .3),None,top,1); i=S(t); a=(p+1)*np.pi/4; L=np.cos(a),np.sin(a); m=min(len(y),len(o)-i); lag=S(.0005*abs(p))
        for c in(0,1): q=lag if (p>0)==(c==0) else 0; k=min(m,len(o)-i-q); o[i+q:i+q+k,c]+=y[:k]*g*L[c]
    for j in range(9): put(3+.8*j,.10+.17*j+r.uniform(0,.05),(1 if j%2 else -1)*(.95-.08*j),(1.,.72,.66,.58,.6,.5,.52,.44,.4)[j],j,(7000,5600,5200,4700,4400,4000,3700,3500,3200)[j])      # these one can still tell apart. Without them it's only a noise
    for j in range(330):
        u=(j+.5)/330; d=9+165*u**1.5; put(d,.35+abs(r.normal(.1,.28))+d/50+r.uniform(0,.10)*(1+d/50),r.uniform(-1,1)*min(1,.45+d/40),.62/(1+d/9)*r.uniform(.5,1),j,max(1100,4600/(1+d/60)))
    for j in range(120): d=r.uniform(60,170); put(d,4.0+r.normal(0,.16)+(d-60)/200,r.uniform(-1,1),.085*r.uniform(.5,1),j,1000)      # and it comes back from the other end
    w=np.stack([fftconvolve(o[:,c],vast[:,c])[:len(o)] for c in(0,1)],1); o=(o+.42*w)[:S(n)]; return o*np.interp(T(n)[:len(o)],[0,.02,5.7,6.7,n],[0,1,1,.2,0])[:,None]**1.3
def bang():      # .45 s of wood on its way down, so that nobody is hit out of nowhere; then one stroke. Dull, wide, and all at once
    r=R(1780); n=4.6; a=ALL['shut']-ALL['fall']; o=np.zeros((S(n),2)); L=[(nrm(bp(f(803551,.70,1.03),45,3200)),1.),(nrm(blow(723568,.0,.1,.22,60,3000,.72,.12)),.8),(nrm(blow(41138,4.8,5.1,.40,50,2600,.86,.25)),.9),(nrm(blow(450378,5.6,6.2,.35,70,3400,.85,.2)),.8),(nrm(blow(478238,1.5,1.7,.40,70,2600,.7,.25)),.45)]; sl=[unit(bp(f(444793,x,x+.8),140,3000)) for x in(1.1,3.3,5.4,7.2,11.3)]
    def put(y,t,p,g):
        i=S(t); m=min(len(y),len(o)-i); o[i:i+m,0]+=y[:m]*g*np.cos((p+1)*np.pi/4); o[i:i+m,1]+=y[:m]*g*np.sin((p+1)*np.pi/4)
    for j in range(60): y=speed(sl[j%5],r.uniform(.8,1.3))[:S(a)]; e=np.linspace(0,1,len(y))**2.2; put(fade(y*e,.02,.02),max(0,a-len(y)/SR+r.normal(0,.02)),r.uniform(-1,1),.022)
    for j in range(300):
        u=(j+.5)/300; d=3+170*u**1.7; y,g=L[int(r.integers(5))]; y=bp(speed(y,r.uniform(.72,1.12)),None,max(420,3000/(1+d/34)),1); put(y,a+abs(r.normal(0,.011))+d/343*.55,r.uniform(-1,1),g/(1+d/9)*r.uniform(.5,1))
    put(thud(74,.35,17,1781,0),a,0,1.5); put(modes(((168,1.,22),(231,.8,26),(318,.6,30),(455,.45,36),(690,.3,44)),.3),a+.004,0,1.6); w=np.stack([fftconvolve(o[:,c],vast[:,c])[:len(o)] for c in(0,1)],1); o=np.stack([bp(q,85,None) for q in(o+.34*w).T],1); o=np.tanh(o/np.abs(o).max()*1.4); o[-S(3.2):]*=np.linspace(1,0,S(3.2))[:,None]**2; return o
# The last one, very near. It says what she said
def herself(name,ajar=.62): return behind(tape(dry(name),1.,1790,.35),ajar)
def last(kind):
    a=herself('backinfive' if kind!='with' else 'comeon'); n=len(a)/SR; P=[(PRESS(.36),0,-17),(nrm(a),.42,0)]; q=dict(said=.42)
    if kind=='back': q.update(door=round(.42+n+2.,2)); q['back']=round(q['door']+1.05,2); b=herself('imbackhere'); m=len(b)/SR; q['up']=round(q['back']+m+.55,2); P+=[(nrm(behind(bp(doorshut(),90,2600),.4)),q['door'],-5),(nrm(b),q['back'],0),(PRESS(2.80),q['back']+m+.12,-20)]; n=q['back']+m
    else: P.append((PRESS(2.80),.42+n+.35,-20)); n+=.6
    h=hiss(n+.5,1791); P.append((nrm(h)*np.interp(T(len(h)/SR),[0,.1,n+.4,n+.5],[0,1,1,0]),.16,-36)); q['secs']=round(n+.7,2); TIMES[kind]=q; return fade(tail(at_(n+.8,*P),corr,.20,.9),.002,.7)
TIMES={}
def lastdown(): return fade(tail(at_(1.6,(nrm(bp(f(444793,11.0,11.95),140,3600)*np.interp(T(.95),[0,.3,.9,.95],[.2,1,.7,0])[:S(.95)]),0,-8),(nrm(blow(444793,11.9,12.4,.3,70,3000,.85,.18)),.97,-3)),corr,.28,1.),.01,.8)      # and this one comes down as well. Quietly; it's polite
def lastup(): return fade(tail(at_(2.0,(nrm(blow(444793,10.1,10.5,.2,90,3200,1.,.12)),0,-9),(nrm(bend(bp(f(444793,7.0,8.3),140,4000),((0,.8),(.5,1.1),(1.3,1.))))[:S(1.1)],.10,-5),(nrm(blow(723568,.38,.46,.16,120,3000,.8,.1)),1.16,-12)),corr,.28,1.),.004,.8)
def closet(L=9.):      # behind the last door: a tape recorder that turns, and a draft that has been looked for since 2009
    w=noise(L,[[120,-20],[300,-6],[620,0],[1100,-8],[3000,-24]],1800)*slow(L,1801,6,6.); m=unit(rec(423876,6,L,420,5200,xf=1.2,win=.6,k=.3)); t=T(L); wob=1+.18*np.sin(2*np.pi*round(1.55*L)/L*t); return .55*unit(w)+.9*m*wob
BELL=2349.3/2093.2      # the service bell sits on C; everything in the lobby is in D, where the wedding's tune is at home
def _bell(k=1.): x=f(879808); x=x[max(0,int(np.argmax(np.abs(x)>np.abs(x).max()*.2))-24):]; return nrm(fade(bp(speed(x,BELL*k),400*k,10500),.0005,.5))
def ding(): return tail(at_(2.6,(_bell(),0,0)),hall,.18,.5)
# ═══ 4.3 · THE STRINGS ═══
# Every one of them begins at 0.000 with what one beats time by, is over (nearly) within a sixth of a second and then only rings. In D: D F sharp A B, so any two of them at once are right. Each has a tune of its own, that goes on from pull to pull
lob=room(1.9,14.,4200,81,2.4); lob1=lob[:,0]
D=lambda s: 146.83*2**(s/12)      # half tones above the D below the middle
def wood(h,g=1.,d=34): return g*modes(((h,1.,d),(h*2.76,.42,d*1.9),(h*5.4,.16,d*3.2)),.22)      # a slat, the length one wants it
def small(h,d=9,n=.5): return modes(((h,1.,d),(h*2.0,.30,d*1.3),(h*3.01,.34,d*2.),(h*4.7,.12,d*3.)),n)
def dryly(x,w=.13,more=.55): return fade(tail(x,bp(lob1,300),w,more),.0004,more*.7)
SNIP=(12,16,19,16)
def snips():      # scissors as long as she is: the blades meet (that's the beat), ring, and come apart again
    x=f(669297,.60,.85); i=int(np.argmax(np.abs(x))); b=nrm(fade(speed(bp(x[max(0,i-S(.003)):][:S(.10)],300,9500),.62),.0008,.06)); o=[]
    for j,s in enumerate(SNIP):
        a=(.413,.934,1.402,2.32)[j]; sl=nrm(cut(51164,a-.014,.15,260,10000,.74,.002,.05)); k=int(np.argmax(np.abs(sl)))/SR      # steel along steel, and it meets
        o.append(dryly(at_(.75,(sl,0,0),(b,k-.003,-3),(small(D(s+24),18,.35),k,-21),(small(D(s+12),14,.4),k,-23),(nrm(cut(51164,a+.13,.10,300,9000,.7,.003,.05)),k+.12,-13))))
    return o
CLICKS=(.671,.755,.822,.881,.936,1.0,1.047,1.109,1.177,1.222,1.271,1.319)
def clocks():      # the hands: seven teeth up to five o'clock, and it's five; back down again the same way, only tired
    o=[]
    for up in(1,0):
        N=(0,4,7,9,12,16,19); N=N if up else N[::-1]; P=[]; t0=0.
        for q,s in enumerate(N): t0=q*(.044 if up else .050); P+=[(nrm(cut(734567,CLICKS[q+up*3]-.003,.045,700,9000,.8,.0008,.02)),t0,-3 if q else 0),(wood(D(s+12),1,30),t0,-7)]
        P+=[(nrm(small(D(24 if up else 12),14,.35)),t0+.045,-9)]; o.append(dryly(at_(.85,*P),.12,.5))
    return o
def shutters():      # it rattles up, slat by slat, and down again, and shuts its mouth
    r=R(1920); o=[]
    for up in(1,0):
        N=(0,2,4,7,9,12); N=N if up else N[::-1]; P=[]
        for q,s in enumerate(N): t0=q*.040+(0 if q==0 else r.uniform(-.004,.004)); P+=[(wood(D(s),1.,24),t0,-2),(nrm(cut(735344,(2.2,6.3,16.9)[q%3]+.01,.05,350,6000,1.1,.001,.03)),t0,-6)]
        P+=[(nrm(bend(bp(f(444793,(7.0,1.1)[1-up],(7.0,1.1)[1-up]+.8),250,4200),((0,1.5),(.5,1.8)))[:S(.28)]*np.interp(T(.28),[0,.04,.2,.28],[.3,1,.8,0])[:S(.28)]),0,-10),(nrm(blow(723568,.38,.46,.14,90,2800,.85,.09)),.255,-3 if up else 1)]; o.append(dryly(at_(.9,*P),.14,.55))
    return o
TEETH=(3.255,3.636,3.748,3.826,4.176,4.365,4.489,4.643)
def _tooth(j,k=1.): return nrm(cut(217181,TEETH[j%8]-.004,.075,260,8500,k,.001,.03))
def ticketed():      # four teeth and the bell: here's your number
    return fade(tail(at_(2.4,*[(_tooth(j),j*.0415,-8+j) for j in range(4)],*[(wood(D((7,9,12,16)[j]),1.,34),j*.0415,-15) for j in range(4)],(_bell(),.1667,0)),lob1,.12,.5),.0004,.6)
def paperstarts(): return dryly(at_(.6,(_tooth(1,.9),0,0),(wood(D(7)),0,-9),(_tooth(5),.083,-3),(nrm(cut(396467,.52,.12,200,7000,1.2,.002,.06)),.125,-6)),.12,.4)
def papers():      # it prints, and prints: twelve teeth in two seconds, and every fourth one it says ti-ta
    L=2.; x=np.zeros(S(L)); pr=unit(rec(345057,1.,L,300,8500,xf=.5,win=.3,k=.5)); N=(7,None,12,9,7,None,16,14,12,None,9,4)
    for j in range(12):
        for y,g in((_tooth(j,.95+.1*(j%3==0)),(1.,.6,.75)[j%3]),(wood(D(N[j]) if N[j] is not None else D(0),1.,40),.34 if N[j] is not None else 0)): i=S(j*L/12); x[np.arange(i,i+len(y))%len(x)]+=y*g*.8
    x=unit(x)+.32*pr; return x+.12*np.real(np.fft.ifft(np.fft.fft(x)*np.fft.fft(np.pad(lob1,(0,max(0,len(x)-len(lob1))))[:len(x)])))
def paperstops(): return dryly(at_(.8,(_tooth(3),0,-3),(nrm(cut(210094,1.29,.14,300,8000,1.,.002,.06)),.083,0),(wood(D(0)),.083,-9)),.12,.4)
def stiffs(): return [dryly(at_(1.,(nrm(taut(D(-12),.7,8,1930+j)),0,-2),(nrm(cut(231438,a,.30,200,1300,.8,.006,.14)),.01,0)),.10,.4) for j,a in enumerate((20.46,14.66,18.22))]
PULLS=(12,16,19,23,-12)      # white, green, parcel, red; and the one that's dark with hands
def pulls():
    o=[]
    for j,s in enumerate(PULLS): big=j==4; P=[(nrm(cut(527421,.25+.05*j,.16 if not big else .30,600 if not big else 220,7000,1.4 if not big else .9,.003,.08)),0,-6),(nrm(small(D(s+12),15,.35) if not big else taut(D(s),.9,6,1940)),0,-3)]; o.append(dryly(at_(.6 if not big else 1.1,*P),.10,.35))
    return o
def rattle():      # everything in the house at once, faster and faster, and what it runs into is the bell (which is a file of its own)
    L=[snips(),clocks(),shutters(),[paperstarts(),paperstops()],[ticketed()[:S(.17)]]]; n=1.2; P=[]; t0=0.; j=0; r=R(1950)
    while t0<n-.02: w=(2,3,2,0,2,3,1,2)[j%8]; y=bp(L[w][int(r.integers(len(L[w])))],None,(3400,4200)[w==0],1); P.append((nrm(y),t0,-15+13*t0/n)); t0+=.1667*(1-.72*(t0/n)**.8); j+=1
    y=at_(n+.5,*P,(nrm(taut(D(-12),1.2,2.5,1951)*np.linspace(0,1,S(1.2))**2),0,-15)); return fade(tail(y*np.r_[np.linspace(.45,1,S(n)),np.linspace(1,0,len(y)-S(n))**2],lob1,.15,.4),.0004,.4)
def bigding():      # DING. Out of the door, down the whole street, and back
    n=6.; x=at_(n,(_bell(),0,-3),(_bell(.5),0,0),(_bell(.25),.002,-7),(nrm(taut(D(-12),2.,2.2,1961)),0,-12)); o=np.stack([x,x],1)*.9; w=np.stack([fftconvolve(x,vast[:,c])[:len(x)] for c in(0,1)],1); o=o+.55*w
    for k,(d,p,g,top) in enumerate(((.62,-.8,.26,2600),(1.24,.8,.17,2000),(2.1,-.4,.10,1500))): y=bp(x,None,top,1)[:len(x)-S(d)]; o[S(d):,0]+=y*g*np.cos((p+1)*np.pi/4)*1.4; o[S(d):,1]+=y*g*np.sin((p+1)*np.pi/4)*1.4
    o[-S(3.):]*=np.linspace(1,0,S(3.))[:,None]**1.6; return o
def farwindow(): return fade(tail(bp(at_(1.6,(nrm(cut(767055,.72,.16,500,5000,.9,.003,.08)),0,0),(nrm(fade(bp(f(767055,3.4,4.3),90,2600),.05,.5)),.30,-14)),None,2200,1),yard,.35,.8),.002,.6)
def bigjerk(): return tail(at_(1.6,(nrm(taut(D(-12),1.4,4,1960)),0,0),(nrm(fade(_rub(.2,.55),.002,.12)),0,-3),(nrm(cut(231438,17.12,.30,1000,6000,1.1,.002,.14)),.09,-9),(nrm(small(D(0),12,.4)),.0,-12)),lob1,.14,.7)
FLIP=(1.639,3.169,5.055,6.81,7.617,9.26,10.298)
def allout():      # one after the other, very quickly, away from her. The last one takes a moment longer than it should
    P=[]; t0=0.
    for j in range(8): P+=[(nrm(bp(cut(637863,FLIP[j%7]-.004,.12,110,6500,(.72,.80,.68,.77)[j%4],.0008,.06),None,6500-560*j,1)),t0,-1.4*j),(nrm(bp(cut(383487,(15.78,18.92)[j%2],.18,350,5000,.9,.003,.12),None,5000-450*j,1)),t0+.02,-7-1.4*j)]; t0+=(.15,.13,.16,.12,.14,.13,.42,0)[j]
    return fade(tail(at_(t0+.4,*P),lob1,.30,1.8),.0004,1.)
def allon(): return fade(tail(at_(2.2,(nrm(cut(637863,1.635,.14,90,6500,.7,.0008,.07)),0,0),*[(nrm(cut(767055,.72,.16,500,7000,k,.003,.08)),d,g) for d,k,g in((.35,1.,-9),(.47,.92,-12),(.62,1.08,-11),(.70,.96,-14),(.95,1.,-13))],(nrm(fade(bp(f(767055,3.4,4.6),90,4200),.1,.8)),.6,-14)),lob1,.24,.8),.0004,.8)
def lobbyair(L=15.):      # marble at night, a clock somewhere in it, and the rain has the street to itself
    x=unit(noise(L,[[40,-10],[70,-2],[140,0],[300,-9],[800,-21],[2500,-34],[7000,-50]],1970)*slow(L,1971,4,2.5)); x=x+.28*unit(noise(L,[[300,-10],[900,-2],[2500,0],[6000,-10]],1972)*slow(L,1973,6,2.)); k=nrm(cut(331370,onset(331370,1.,2.4)-.003,.10,300,5000,.9,.001,.05))
    c=np.zeros(S(L))
    for j in range(15): i=S(j); c[i:i+len(k)]+=k*(1 if j%2 else .75)
    c=np.real(np.fft.ifft(np.fft.fft(c)*np.fft.fft(np.pad(lob1,(0,len(c)-len(lob1)))))); return x+3.2*nrm(c)
def wetsteps(): return [fade(tail(at_(.45,(nrm(cut(878006,onset(878006,a-.06,a+.14)-.004,.20,300,8000,k,.002,.10)),0,0),(nrm(cut(433882,b,.16,500,7000,1.,.02,.08)),.03,-10)),bp(lob1,340),.13,1.),.001,.8) for a,k,b in((1.43,1.,3.1),(2.09,1.04,6.2),(2.73,.97,9.4),(3.42,1.02,12.5))]
def glassdoor(): return [fade(tail(at_(2.2,(nrm(bp(f(455830,.25,1.5),260,6500)*np.interp(T(1.25),[0,.2,.9,1.25],[0,1,.6,0])[:len(f(455830,.25,1.5))]),0,0),(nrm(blow(402459,8.6,9.,.2,80,3500,1.,.1)),0,-5)),lob1,.22,.9),.002,.8),fade(tail(at_(1.8,(nrm(bp(f(455830,8.6,9.55),90,5200)*np.linspace(.1,1,len(f(455830,8.6,9.55)))),0,-7),(nrm(blow(455830,9.5,9.8,.35,45,3800,.85,.2)),.93,0)),lob1,.24,1.1),.002,.8)]
E4={'hall-air':(hallair,-47,1,32),'hall-town':(townhum,-41,1,40),'window-hum':(windowhum,-43,1,32),'hall-step':(steps,-42,0,40),'hall-step-far':(stepsfar,-45,0,40),'string':(thestring,-39,0,40),'string-letgo':(letgo4,-37,0,40),'string-find':(found4,-37,0,40),'string-tug':(tugs,-34,0,40),'string-jerk':(jerk4,-28,0,40),'string-hum':(stringhum,-34,1,40),
 'little-door':(littledoor,-32,0,40),'window-on':(lampon4,-37,0,40),'window-off':(lampoff4,-39,0,40),'window-knock':(knock4,-35,0,40),'window-voice':(voices,-26,0,40),'hall-opens':(opens4,-33,0,56),'hall-all':(everyone,-22,0,72),'hall-bang':(bang,-19,0,64),'last-late':(lambda: last('late'),-24,0,48),'last-back':(lambda: last('back'),-25,0,48),'last-with':(lambda: last('with'),-24,0,48),'last-down':(lastdown,-33,0,40),'last-up':(lastup,-31,0,40),'closet':(closet,-40,1,40),'ding':(ding,-23,0,48),
 'snip':(snips,-26,0,48),'clock-hands':(clocks,-28,0,48),'shutter-pull':(shutters,-26,0,48),'ticket':(ticketed,-25,0,48),'paper-on':(paperstarts,-28,0,40),'paper':(papers,-30,1,48),'paper-off':(paperstops,-28,0,40),'thick':(stiffs,-27,0,40),'eye':(pulls,-32,0,40),'rattle':(rattle,-20,0,56),'big-ding':(bigding,-19,0,72),'far-window':(farwindow,-40,0,40),'thick-jerk':(bigjerk,-23,0,48),
 'lamps-out':(allout,-27,0,48),'lamps-on':(allon,-28,0,48),'lobby-air':(lobbyair,-40,1,40),'lobby-step':(wetsteps,-39,0,40),'glass-door':(glassdoor,-28,0,40)}
def write2(d,k,x,kb):      # two channels: only what's all around her
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-ar','32000','-c:a','libmp3lame','-b:a',f'{kb}k',f'{d}/{k}.mp3'],input=x.astype(np.float32).tobytes(),check=True)
if __name__=='__main__':
    d=_b[1]; os.makedirs(d,exist_ok=True); tj=f'{d}/table.json'; Q=json.load(open(tj)) if os.path.exists(tj) else {}
    for n in _b[2:] or list(E4):
        fn,lu,lp,kb=E4[n]; X=fn(); many=isinstance(X,list); X=X if many else [X]; Q={k:v for k,v in Q.items() if v['of']!=n}
        for i,x in enumerate(X,1):
            k=f'{n}-{i}' if many else n; assert np.isfinite(x).all() and rms(x)>1e-6,(k,'empty'); x=x-x.mean(0); two=x.ndim==2; me=lambda y: float(pl.Meter(SR).integrated_loudness(y)) if two else float(LU(y)); x=x*dB(lu-me(x)); p=np.abs(x).max(); x=.80*np.tanh(x/.80) if p>.5 else x
            write2(d,k,x,kb) if two else write(d,k,x,kb,lp); Q[k]=dict(of=n,secs=round(len(x)/SR,3),lufs=round(me(x),1),peak=round(float(20*np.log10(np.abs(x).max())),1),kb=round(os.path.getsize(f'{d}/{k}.mp3')/1024,1),loop=lp); print(k,*list(Q[k].values())[1:],flush=True)
        json.dump(Q,open(tj,'w'),indent=0)
    if TIMES: print(json.dumps(TIMES))
