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
def _hall2():      # a real one: somebody has measured the hall of the Tànger building
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f"{os.environ['CC0']}/393915.mp3",'-ss','10','-t','3.2','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float); i=int(np.argmax(np.abs(x[:,0]))); x=x[i+S(.004):i+S(2.4)].copy(); x[-S(.6):]*=np.linspace(1,0,S(.6))[:,None]; return x/np.sqrt((x**2).sum(0).mean())
def bang():      # wood that meets its sill, and then the room that answers
    r=R(1785); n=4.6; a=ALL['shut']-ALL['fall']; o=np.zeros((S(n),2)); K=[nrm(cut(386227,onset(386227,c,c+.3)-.002,.16,90,8000,k,.0006,.08)) for c,k in((0.,.62),(2.9,.70),(5.9,.58),(8.9,.66))]+[nrm(blow(444793,11.95,12.3,.18,80,5000,.9,.1)),nrm(blow(444793,10.2,10.5,.18,80,5000,.85,.1))]; sl=[unit(bp(f(444793,x,x+.8),140,3000)) for x in(1.1,3.3,5.4,7.2,11.3)]
    def put(y,t,p,g):
        i=S(t); m=min(len(y),len(o)-i); o[i:i+m,0]+=y[:m]*g*np.cos((p+1)*np.pi/4); o[i:i+m,1]+=y[:m]*g*np.sin((p+1)*np.pi/4)
    for j in range(60): y=speed(sl[j%5],r.uniform(.8,1.3))[:S(a)]; e=np.linspace(0,1,len(y))**3; put(fade(y*e,.02,.02),max(0,a-len(y)/SR+r.normal(0,.02)),r.uniform(-1,1),.016)
    for j in range(8): put(K[j%6],a+(0 if j<2 else .0025*j),(-1)**j*(.2+.1*j),(1.,.9,.55,.5,.45,.4,.35,.3)[j])      # the near ones: one hears that it's wood
    for j in range(260): u=(j+.5)/260; d=8+160*u**1.7; put(bp(speed(K[int(r.integers(6))],r.uniform(.8,1.15)),None,max(500,4200/(1+d/40)),1),a+abs(r.normal(0,.008))+d/343*.5,r.uniform(-1,1),.55/(1+d/9)*r.uniform(.5,1))
    h=_hall2(); w=np.stack([fftconvolve(o[:,c],h[:,c])[:len(o)] for c in(0,1)],1); v=np.stack([fftconvolve(o[:,c],vast[:,c])[:len(o)] for c in(0,1)],1); q=np.sqrt((o**2).sum()); o=o+.75*w*q/np.sqrt((w**2).sum())+.22*v*q/np.sqrt((v**2).sum()); o=np.stack([bp(x,70,None) for x in o.T],1); o=np.tanh(o/np.abs(o).max()*1.5); o[-S(2.6):]*=np.linspace(1,0,S(2.6))[:,None]**1.6; return o
# The last one, very near. It says what she said
def herself(name): y=tape(dry(name),1.,1790,.35); y=unit(y+1.1*bp(y,1500,6000,1)); return .62*bp(y,None,5200,1)+.38*behind(y,.8)      # hers is wide open, and it's the one one has to understand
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
def snips():      # scissors as long as she is: steel scrapes along steel, it meets (.12 s after the pull), it comes apart again. No room on it at all, or one doesn't know it for scissors; and the note is only underneath
    o=[]
    for j,s in enumerate(SNIP): k=(.90,.92,.88,.91)[j]; x=speed(f(424988,.02,.50),k); i=int(np.argmax(np.abs(x[:S(.2)]))); q=i/SR; b=nrm(cut(390167,(.13,.50,.87,1.17)[j]-.012,.10,250,10000,.92,.002,.05)); y=fade(at_(.72,(nrm(.8*np.tanh(nrm(x)/.8)),0,0),(b,q-.012,-13),(nrm(small(D(s+24),14,.4)),q,-33),(nrm(small(D(s+12),12,.4)),q,-31)),.0004,.12); o.append(y)      # (heard in the scene, twelve in a row: the click stood higher than the bang in 4.4, so it's a little rounder)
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
class en:      # x * en([seconds], [how loud]), however long x has turned out
    __array_ufunc__=None
    def __init__(s,at,v): s.a,s.v=at,v
    def __rmul__(s,x): return x*np.interp(np.arange(len(x))/SR,s.a,s.v)
# ═══ 4.8 · BUBBE'S KITCHEN, ELEVEN AT NIGHT ═══
# The room is what one hears when nobody says anything. What Lulu has between two fingers is nearer than anybody's voice: no room on it at all
kit=room(.38,3.4,5200,91,.8)[:,0]
def fridge(L=10.): return unit(rec(144267,2.2,L,60,1100,xf=1.4,win=.8,k=.4))
def fridgeoff():      # it stops, the way they do: a shudder, a small clunk somewhere inside, and one only now hears that it had been on
    x=bp(f(144267,8.0,9.3),60,1100); r=rms(x); h=x*en([0,.25,.75,1.3],[1,.9,.25,0]); return fade(tail(at_(1.9,(h/r*.1,0,0),(nrm(bp(f(573936,5.30,5.60),90,2600)),.30,-22),(nrm(blow(573936,6.95,7.1,.35,60,900,.9,.2)),.62,-15)),kit,.10,.4),.02,.5)
def fridgeon(): x=bp(f(144267,.10,2.2),60,1300); return fade(tail(x*en([0,.02,1.3,2.1],[.5,.9,1,0]),kit,.08,.3),.006,.4)
DRIPS=(1.56,3.02,4.48,5.96,7.42,8.90)
def drips(): return [fade(tail(nrm(cut(389693,onset(389693,a-.08,a+.16)-.004,.22,330,7000,k,.002,.14)),kit,.20,.4),.001,.25) for a,k in zip(DRIPS,(1.,1.03,.97,1.05,.95,1.01))]
THREAD=(3.62,4.22,4.92,5.52,6.02,6.52)
def _thread(j,n,k,lo=1500):      # a very small thread giving, between two fingernails. (Even little steps, and it's a camera; a note in it, and it's a duck)
    r=R(2100+j); y=bp(f(706440,THREAD[j%6]-.05,THREAD[j%6]+n*k+.05),lo,9500); y=speed(y,k)[:S(n)]; e=np.sqrt(np.convolve(y**2,np.ones(960)/960,'same'))+1e-6; y=y/e**.8; y=rms(y)*2.4*np.tanh(y/rms(y)/2.4); return fade(y*np.interp(np.arange(len(y))/SR,np.linspace(0,n,14),r.uniform(.3,1,14)*np.linspace(1,.7,14)),.03,min(.10,n*.4))
def _tooth4(a,k=1.): return nrm(cut(353108,onset(353108,a,a+.25)-.002,.035,2200,12000,k,.0006,.02))
def gives():      # seven would be six: it gives a little, and sits fast. Each time a little further, a little more willingly
    o=[]
    for j in range(6):
        n=(.27,.30,.28,.33,.31,.38)[j]; o.append(fade(at_(.62,(nrm(_thread(j,n,.62+.03*j)),0,0),(_tooth4((5.2,6.6,8.0,10.6,12.5,14.8)[j],.62),n*(.45,.62,.38,.7,.5,.8)[j],(-15,-14,-17,-13,-16,-18)[j]),(nrm(modes(((4180+170*j,1.,46),(6620+90*j,.5,60)),.15)),n*(.45,.62,.38,.7,.5,.8)[j],(-27,-26,-29,-25,-28,-30)[j])),.0006,.10))
    return o
def touches(): return [fade(at_(.35,(nrm(bp(f(701647,a,a+.16),700,7000)*np.hanning(len(f(701647,a,a+.16)))),0,-3),(_tooth4(b,1.1),.09,-6),(_tooth4(b+.3,1.2),.125,-12)),.004,.08) for a,b in((4.1,5.3),(5.45,10.7),(10.2,12.6))]
def slips4(): return [fade(at_(.35,(_tooth4(a,k),0,0),(nrm(_thread(j,.07,1.)),.008,-6),(_tooth4(a+.4,k*1.15),.075,-9)),.0006,.08) for j,(a,k) in enumerate(((5.3,1.15),(10.8,1.),(12.7,1.25)))]
def clicks4():      # push. Then left: and it's out. Two quick parts and one breath between them
    return fade(at_(.95,(nrm(bp(f(701647,4.1,4.26),400,5000)*np.hanning(len(f(701647,4.1,4.26)))),0,-9),(thud(310,.05,90,2031,.3),.03,-9),(nrm(_thread(2,.17,.8)),.25,-8),(nrm(cut(660549,4.18,.09,1200,9000,.8,.0008,.06)),.41,0),(nrm(modes(((2310,1.,70),(3870,.6,80),(5210,.5,70)),.14)),.411,-3)),.0006,.15)
def waits4(): return [fade(at_(.4,(_tooth4(a,.7),.02,0),(nrm(_thread(j+3,.05,.8)),.06,-9)),.001,.1) for j,a in enumerate((6.7,14.9,1.6))]
def inhand(): return fade(at_(.7,(_tooth4(6.7,.8),.03,-3),(_tooth4(8.1,.95),.10,-9),(nrm(modes(((5030,.6,60),(8200,.3,80)),.10)),.032,-17),(nrm(bp(f(701647,10.2,10.46),260,3600)*np.hanning(len(f(701647,10.2,10.46)))),0,0)),.004,.2)
def sits4(): return [fade(tail(at_(1.6,(nrm(bp(f(732163,a,a+.7),200,4200)*en([0,.1,.45,.7],[.2,1,.6,0])),.05,-3),(thud(92,.16,30,2040+j,.1),.04,-9),(nrm(cut(163164,.42,.45,130,3400,.95,.06,.2)),.0,-7)),kit,.20,.4),.004,.4) for j,a in enumerate((4.35,8.1))]
def coats4(): return [fade(tail(at_(1.5,(nrm(cut(163164,a,.62,130,5200,k,.10,.24)),0,0),(nrm(bp(f(701647,b,b+.5),240,4600)*np.hanning(len(f(701647,b,b+.5)))),.30,-4)),kit,.12,.3),.02,.3) for a,k,b in((.30,.98,4.0),(.42,.90,10.0))]
def lock4(): return fade(tail(at_(.6,(nrm(bp(f(701647,5.4,5.56),300,4000)*np.hanning(len(f(701647,5.4,5.56)))),0,-8),(nrm(cut(108844,onset(108844,2.2,2.6)-.004,.08,500,7000,.85,.002,.05)),.07,0)),kit,.22,.4),.002,.3)
def drawers4():      # old wood on old wood, and it's heavier than a drawer in a hall has any business to be: gold, up to the top
    gold=lambda a,n,g,at: (nrm(bp(f(613312,a,a+n),700,9000)*en([0,.05,n*.4,n],[.2,1,.45,0])),at,g)
    return [fade(tail(at_(2.4,(nrm(bp(f(364106,.0,1.0),90,5000)),0,0),(thud(70,.14,26,2050,.05),.76,-6),gold(.55,.9,-4,.30),gold(2.0,.8,-9,.80)),kit,.24,.5),.01,.5),fade(tail(at_(2.2,gold(.75,.7,-8,.05),(nrm(bp(f(364106,2.8,4.12),90,4600)),0,0),(thud(64,.18,22,2051,.05),1.08,-3),gold(1.2,.6,-9,1.08)),kit,.24,.5),.01,.5)]
def rolls4():      # one, over the edge: it lands, runs along the boards, leans over and lies down
    t=T(1.05); spin=bp(f(329033,.45,1.5),500,9500)[:len(t)]*np.interp(t,[0,.1,.7,1.05],[.25,.5,.45,.15]); w=np.zeros(S(.42)); q=0.; d=.050; j=0
    y=nrm(cut(329033,.225,.05,800,9500,1.1,.0008,.03))
    while q<.36 and d>.006: i=S(q); m=min(len(y),len(w)-i); w[i:i+m]+=y[:m]*(.9**j); q+=d; d*=.86; j+=1
    return fade(tail(at_(2.1,(nrm(cut(329033,.225,.12,700,10000,1.,.0008,.06)),0,-1),(nrm(spin),.10,-7),(nrm(w),1.02,-6)),kit,.22,.5),.0006,.4)
def picks4(): return [fade(tail(at_(.6,(nrm(cut(705327,a,.09,1400,11000,k,.001,.05)),.05,-3),(nrm(bp(f(701647,4.1,4.24),600,5000)*np.hanning(len(f(701647,4.1,4.24)))),0,-10)),kit,.12,.3),.002,.2) for a,k in((2.05,.95),)]+[fade(tail(at_(.9,(nrm(cut(705327,2.05,.09,1400,11000,1.,.001,.05)),0,-3),(nrm(bp(f(613312,3.05,3.4),900,9000)*en([0,.03,.35],[.5,1,0])),.03,0)),kit,.16,.4),.001,.3)]
def zaidy4(): return fade(tail(bp(at_(1.7,(nrm(bp(f(677152,3.0,4.0),160,3000)*en([0,.1,.6,1.],[.2,1,.6,0])),0,0),(nrm(cut(163164,.42,.45,110,2000,.85,.08,.2)),.45,-8)),None,1100,1),kit,.45,.6),.01,.5)      # through an open door: he's lying quite still, only the chair isn't
# ═══ 4.9 · THE COUCH, ONE O'CLOCK, AND FOUR ═══
def blanket4(): return fade(tail(at_(1.9,(nrm(bp(f(465683,2.0,2.9),260,6000)*en([0,.15,.6,.9],[.1,1,.6,0])),0,0),(nrm(cut(163164,.42,.6,260,5600,.9,.12,.3)),.40,0)),kit,.10,.3),.03,.5)
def lamp4(): return fade(tail(at_(.6,(nrm(cut(817045,onset(817045,3.0,3.3)-.003,.16,160,9000,.95,.0008,.06)),0,0)),kit,.20,.4),.0008,.3)
def floor4(): return fade(tail(at_(1.6,(nrm(cut(163164,.30,.7,110,3600,.9,.10,.3)),0,-2),(thud(66,.16,28,2060,.05),.42,-5),(nrm(cut(679755,1.0-.02,.45,70,2400,1.,.01,.25)),.62,-4)),kit,.12,.3),.03,.5)
def _breath(i,a,b,k,lo,hi,L): x=bp(speed(f(i,a,b),k),lo,hi); x=np.r_[x,np.zeros(max(0,S(L)-len(x)))][:S(L)]; w=S(.12); x[:w]*=np.linspace(0,1,w); x[-w:]*=np.linspace(1,0,w); return x
def breatha(): return unit(_breath(554074,.9,9.4,1.10,300,2600,7.7))      # asleep, or very good at it: slow and even
def breathb(): return unit(_breath(554074,.9,9.4,1.27,360,2900,6.7))
def ticks4():      # the clock again, four times, nearer than all night. Then one is awake
    P=[(nrm(cut(331370,onset(331370,2.+j,2.95+j)-.003,.13,170,7000,.96,.001,.07)),j*1.,-6+2*j) for j in range(4)]; return fade(tail(at_(4.2,*P),kit,.24,.5),.001,.5)
def window4(): return fade(tail(at_(1.5,(nrm(cut(565086,12.6,.7,140,4200,.92,.12,.25)),0,-3),(nrm(blow(565086,13.5,13.75,.3,80,2600,.9,.2)),.72,-8)),kit,.18,.4),.02,.4)
def dawn(L=14.):      # wet, gray, nobody: what's left of the rain falls off things
    x=unit(noise(L,[[60,-6],[150,0],[500,-10],[1800,-20],[6000,-34]],2070)*slow(L,2071,4,3.)); r=R(2072); c=np.zeros(S(L))
    for q in range(15): y=nrm(cut(389693,onset(389693,DRIPS[q%6]-.08,DRIPS[q%6]+.16)-.004,.2,500,6000,r.uniform(.8,1.3),.002,.12))*r.uniform(.15,1); i=S(r.uniform(0,L-.4)); c[i:i+len(y)]+=y
    return .35*x+1.7*bp(np.real(np.fft.ifft(np.fft.fft(c)*np.fft.fft(np.pad(yard[:len(c)],(0,max(0,len(c)-len(yard)))))))+c,300,None)
def _squeak(j,k=1.):      # one wheel, once a turn. It wants oil. (Clean, it was somebody whistling; so it's an old rusty wheel, and the note only sits on top of it)
    a,n=((2.36,.50),(6.42,.50),(7.52,.52))[j%3]; b,m=((1.12,.50),(2.38,.42),(3.12,.42))[j%3]; x=nrm(fade(speed(bp(f(559470,a,a+n),650,9000),k),.03,.12)); y=nrm(fade(speed(bp(f(577320,b,b+m),700,9000),k*.80),.03,.10)); return at_(.62,(x,0,0),(y,.03,-11))
def squeaks():      # round the corner, coming nearer, getting slower; and then it stands still. It would be under the window
    r=R(2080); P=[]; q=.15; d=.92; j=0; L=9.; W=[]
    while q<8.0: near_=q/8.; y=bp(_squeak(j,1.02-.10*near_+r.uniform(-.01,.01)),None,2300+5200*near_,1); P.append((y,q,-17+15*near_)); W.append(q); q+=d; d*=1.115; j+=1
    x=at_(L,*P); g=bp(f(559470,.2,2.2),260,6000)+.6*bp(f(397994,4.,6.),300,6000)[:len(bp(f(559470,.2,2.2),260,6000))]; g=np.tile(g,6)[:S(L)+10]; rol=np.interp(np.cumsum(np.interp(T(L),[0,L],[1.05,.6])),np.arange(len(g)),g)*np.interp(T(L),[0,7.2,8.0,8.25,L],[.10,1,.8,0,0]); x=x+.42*rol/np.abs(rol).max(); y=nrm(cut(353108,onset(353108,2.9,3.1)-.002,.05,600,5000,.4,.001,.03))*.12; i=S(8.22); x[i:i+len(y)]+=y; return fade(tail(x,yard,.14,.6),.02,.5)
# ═══ 4.6 · THIRTY-EIGHT ═══
def laces():      # left, right, a loop, round, through. A flat old lace on a good shoe: the first two are pulls, the third is only fingers, the fourth is quick, and the last one sits
    o=[]
    for a,n,k,g in((.38,.42,.95,0),(2.30,.40,1.02,0),(6.62,.36,.85,-5),(1.22,.36,1.25,-3),(14.30,.80,.95,1)): x=bp(f(734618,a,a+n),700,8000); o.append(fade(tail(at_(n+.35,(nrm(speed(x,k)*np.interp(np.arange(len(speed(x,k)))/SR*k/n,[0,.2,.7,1],[.3,1,.8,.1])),0,g)),bp(lob1,300),.05,.3),.006,.2))
    o[4]=o[4]+0; i=S(.62); y=nrm(cut(734618,16.12,.10,240,6000,1.,.002,.06))*.7; o[4][i:i+len(y)]+=y; return o
def letter4():      # it has been folded so often that it's more like cloth
    y=bp(f(863467,1.2,2.6),650,4200); q=np.sqrt(np.convolve(y**2,np.ones(1200)/1200,'same'))+1e-5; y=y/q**.6*en([0,.2,.6,.9,1.4],[.2,1,.35,.8,.1]); return fade(tail(at_(1.7,(nrm(y),0,-8),(nrm(bp(f(701647,4.0,4.7),450,3800)*en([0,.2,.7],[.1,1,.1])),.05,0),(nrm(bp(f(701647,10.0,10.5),600,3600)*en([0,.2,.5],[.1,1,.1])),.80,-3)),bp(lob1,300),.05,.3),.03,.4)
def cushion4(): return fade(tail(at_(1.1,(nrm(cut(163164,.42,.4,90,2400,.85,.05,.2)),0,-2),(nrm(noi(.5,180,1500,2090)*en([0,.12,.5],[.2,1,0])),.08,-6),(thud(74,.14,32,2091,.05),.05,-6)),bp(lob1,200),.07,.4),.01,.4)
# ═══ 4.1, 4.2, 4.7 · THE CAR, UPTOWN ═══
def keyhand():      # one key, no bunch: out of one hand and into another
    return fade(at_(.7,(nrm(cut(36842,onset(36842,.05,.2)-.003,.09,900,9000,1.,.001,.05)),.02,0),(nrm(cut(36842,onset(36842,1.25,1.4)-.003,.10,900,9000,1.1,.001,.06)),.16,-6),(nrm(bp(f(701647,4.0,4.3),260,3600)*np.hanning(len(f(701647,4.0,4.3)))),.05,-5)),.003,.2)
def windteeth(): return [fade(at_(.16,(nrm(cut(403518,onset(403518,a,a+.13)-.002,.055,300,9000,k,.0006,.03)),0,0)),.0006,.05) for a,k in((8.55,1.),(8.85,1.03),(9.15,.98),(9.45,1.01),(9.75,1.04))]
def timershake():      # it has stopped, in all that cake; so she shakes it, twice
    P=[]
    for j,(at,g) in enumerate(((0,0),(.185,-4),(.40,-1),(.585,-5))): P+=[(nrm(cut(403518,.17+.13*(j%3),.09,350,8000,.9+.06*j,.001,.05)),at,g),(nrm(modes(((2650,1.,22),(4120,.5,28)),.3)),at+.01,g-19)]
    return fade(at_(1.1,*P),.001,.2)
def paneknock():      # two knuckles, from inside, and one is outside in the wet
    P=[(nrm(at_(.3,(nrm(blow(494569,a,a+.12,.12,380,5200,1.15,.07)),0,-3),(nrm(modes(((410,1.,34),(960,.6,44),(1730,.35,55)),.2)),0,-2))),t,g) for a,t,g in((.26,0,-2),(.48,.17,0),(1.70,.34,-1))]; return fade(tail(bp(at_(1.1,*P),None,3800,1),yard,.20,.4),.0006,.4)
def towel4(): return fade(at_(1.5,(nrm(bp(f(507904,5.4,6.2),160,5200)*en([0,.12,.5,.8],[.2,1,.4,0])),0,0),(nrm(cut(163164,.30,.55,200,4600,1.,.08,.2)),.42,-3),(nrm(cut(163164,.42,.45,200,4600,1.05,.08,.2)),.80,-6)),.02,.3)
E4={'hall-air':(hallair,-47,1,32),'hall-town':(townhum,-41,1,40),'window-hum':(windowhum,-43,1,32),'hall-step':(steps,-42,0,40),'hall-step-far':(stepsfar,-45,0,40),'string':(thestring,-39,0,40),'string-letgo':(letgo4,-37,0,40),'string-find':(found4,-37,0,40),'string-tug':(tugs,-34,0,40),'string-jerk':(jerk4,-28,0,40),'string-hum':(stringhum,-34,1,40),
 'little-door':(littledoor,-32,0,40),'window-on':(lampon4,-37,0,40),'window-off':(lampoff4,-39,0,40),'window-knock':(knock4,-35,0,40),'window-voice':(voices,-26,0,40),'hall-opens':(opens4,-33,0,56),'hall-all':(everyone,-22,0,72),'hall-bang':(bang,-22.4,0,64),'last-late':(lambda: last('late'),-19.5,0,48),'last-back':(lambda: last('back'),-20,0,48),'last-with':(lambda: last('with'),-19.5,0,48),'last-down':(lastdown,-33,0,40),'last-up':(lastup,-31,0,40),'closet':(closet,-40,1,40),'ding':(ding,-23,0,48),
 'snip':(snips,-29,0,48),'clock-hands':(clocks,-28,0,48),'shutter-pull':(shutters,-26,0,48),'ticket':(ticketed,-25,0,48),'paper-on':(paperstarts,-28,0,40),'paper':(papers,-30,1,48),'paper-off':(paperstops,-28,0,40),'thick':(stiffs,-27,0,40),'eye':(pulls,-32,0,40),'rattle':(rattle,-20,0,56),'big-ding':(bigding,-19,0,72),'far-window':(farwindow,-40,0,40),'thick-jerk':(bigjerk,-23,0,48),
 'lace':(laces,-37,0,48),'letter':(letter4,-41,0,48),'cushion':(cushion4,-37,0,40),
 'key-hand':(keyhand,-34,0,48),'wind-tooth':(windteeth,-34,0,48),'timer-shake':(timershake,-32,0,48),'pane-knock':(paneknock,-32,0,40),'towel':(towel4,-34,0,48),
 'fridge':(fridge,-46,1,40),'fridge-off':(fridgeoff,-40,0,40),'fridge-on':(fridgeon,-43,0,40),'drip':(drips,-42,0,40),'screw-touch':(touches,-46,0,56),'screw-give':(gives,-40,0,64),'screw-slip':(slips4,-46,0,56),'screw-click':(clicks4,-35,0,64),'screw-wait':(waits4,-52,0,56),'earring-hand':(inhand,-40,0,56),
 'chair-sits':(sits4,-34,0,40),'coat-sleeve':(coats4,-34,0,40),'lock-hand':(lock4,-36,0,48),'gold-drawer':(drawers4,-28,0,48),'coin-rolls':(rolls4,-30,0,56),'coin-picked':(picks4,-34,0,56),'chair-next-door':(zaidy4,-38,0,40),
 'blanket':(blanket4,-36,0,40),'lamp-off':(lamp4,-32,0,48),'floor-sits':(floor4,-35,0,40),'breath-a':(breatha,-44,1,40),'breath-b':(breathb,-46,1,40),'four-ticks':(ticks4,-37,0,40),'window-up':(window4,-34,0,40),'gray-dawn':(dawn,-43,1,40),'cart-comes':(squeaks,-30,0,56),
 'lamps-out':(allout,-27,0,48),'lamps-on':(allon,-28,0,48),'lobby-air':(lobbyair,-40,1,40),'lobby-step':(wetsteps,-39,0,40),'glass-door':(glassdoor,-28,0,40)}
def write2(d,k,x,kb,L=0):      # two channels: only what's all around her. (What goes round has .35 s of itself before and behind, here too)
    if L: p=S(sea.PAD); x=np.concatenate([x[-p:],x,x[:p]])
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-ar','32000','-c:a','libmp3lame','-b:a',f'{kb}k',f'{d}/{k}.mp3'],input=x.astype(np.float32).tobytes(),check=True)
def render(E,d,names):
    os.makedirs(d,exist_ok=True); tj=f'{d}/table.json'; Q=json.load(open(tj)) if os.path.exists(tj) else {}
    for n in names or list(E):
        fn,lu,lp,kb=E[n]; X=fn(); many=isinstance(X,list); X=X if many else [X]; Q={k:v for k,v in Q.items() if v['of']!=n}
        for i,x in enumerate(X,1):
            k=f'{n}-{i}' if many else n; assert np.isfinite(x).all() and rms(x)>1e-6,(k,'empty'); x=x-x.mean(0); two=x.ndim==2; me=lambda y: float(pl.Meter(SR).integrated_loudness(y)) if two else float(LU(y)); x=x*dB(lu-me(x)); p=np.abs(x).max(); x=.80*np.tanh(x/.80) if p>.5 else x
            write2(d,k,x,kb,lp) if two else write(d,k,x,kb,lp); Q[k]=dict(of=n,secs=round(len(x)/SR,3),lufs=round(me(x),1),peak=round(float(20*np.log10(np.abs(x).max())),1),kb=round(os.path.getsize(f'{d}/{k}.mp3')/1024,1),loop=lp); print(k,*list(Q[k].values())[1:],flush=True)
        json.dump(Q,open(tj,'w'),indent=0)
if __name__=='__main__':
    render(E4,_b[1],_b[2:])
    if TIMES: print(json.dumps(TIMES))
