"""Everything that isn't a voice: made from the film's own timeline (tl.json: where her feet and his hands are in each picture)."""
import json,sys,os,numpy as np; sys.path.insert(0,os.path.dirname(__file__)); from kit import *
C=os.environ.get('CC0','cc0')          # a folder with the recordings of CREDITS.md, <number>.wav
f=lambda i:f'{C}/{i}.wav'
LEAD=2.4            # s of black before the first picture: one hears the street before one sees it
def events(tl):
    R=json.load(open(tl)); E=dict(steps=[],pulls=[],talk={}); last=-2
    for a,b in zip(R,R[1:]):
        if b[3]>.05:
            if b[4]<a[4]-.5: E['steps'].append((b[0],'L',b[3],b[1],b[2]))
            elif a[4]<.5<=b[4]: E['steps'].append((b[0],'R',b[3],b[1],b[2]))
        if b[8]!=last: E['talk'][b[8]]=b[0]; last=b[8]
    P=[r for r in R if r[7]]; q=0
    for a,b in zip(P,P[1:]):
        if b[6]<a[6]: E['pulls'].append(b[0])          # his hand sets out (phase 0); 1.19 s out, 1.19 s back
    E['pulls'].insert(0,-P[0][6]/.42); E['quiet']=P[-1][0]
    E['sit']=next(r[0] for r in R if r[5]>.02); E['down']=next(r[0] for r in R if r[5]>.62)
    s=[r for r in R if r[0]>E['down']+3 and r[5]<.98]; E['up']=s[0][0] if s else None
    E['inside']=next(r[0] for r in R if r[2]<-.15); E['end']=R[-1][0]+1/30; return E
def pull(rng,secs=.95,hard=1.):
    """a waxed thread through leather: a nail drawn over ribbed cloth, run faster and slower with his hand, so it sings up and down with it"""
    n=int(secs*SR); u=np.arange(n)/n; v=np.sin(np.pi*u**.75)**1.2; x=load(f(323496),.3,2.0); i=rng.integers(0,int(.35*SR)); w=np.cumsum(.42+.62*v)+i; g=np.interp(w,np.arange(len(x)),x)
    # it catches now and then
    k=1-.75*np.convolve(np.interp(np.arange(n)/SR,np.arange(0,secs+.05,.021),rng.random(len(np.arange(0,secs+.05,.021)))**3),np.ones(200)/200,'same')
    y=bp(g,420,3600); y=y+1.6*bp(y,900+250*rng.random(),1900); return peak(fade(y*v**1.3*k,.06,.15),-12)*hard
def awl(rng):
    """the point goes through: leather gives, a small dry tick"""
    n=int(.16*SR); t=np.arange(n)/SR; c=np.sin(2*np.pi*(150-240*t)*t)*np.exp(-t*42)*.6; k=bp(rng.standard_normal(n)*np.exp(-t*90),500,2600)*.7; s=bp(rng.standard_normal(n)*np.clip(t/.05,0,1)*np.exp(-np.maximum(t-.05,0)*60),700,2200)*.35
    return peak(fade(c+k+s,.003,.05),-12)
def hammer(rng,hard=1.):
    a=load(f(203086),.355,.50); b=load(f(386226),0,.30); n=max(len(a),len(b)); x=np.zeros(n); x[:len(a)]+=peak(bp(a,70,1800),0); b=speed(b,rng.uniform(1.03,1.12)); x[:len(b)]+=peak(bp(b,130,1500),-7)
    return peak(fade(x,.001,.12),-6)*hard
def foley(M,E,rng,talk=()):
    """talk: [[from, to], …] where somebody speaks: his thread is softer there"""
    L=LEAD; soft=[]
    for i in(273112,273103):                          # leather soles on paving stones; each step is another one
        x=load(f(i)); 
        for o in onsets(x,.24,.10)[2:]:
            s=x[max(0,o-int(.006*SR)):o+int(.20*SR)]
            if len(s)>9000: soft.append(s)
    soft=[s for s in soft if np.abs(s).max()<.45]; rng.shuffle(soft)
    dirt=load(f(188848)); dirt=[dirt[o-int(.01*SR):o+int(.24*SR)] for o in onsets(dirt,.3,.12)[1:-1]]
    walk=[(-1.72,'R',1.05,-3.0,3.9),(-1.18,'L',1.08,-2.75,3.4),(-.60,'R',1.1,-2.35,2.9),(-.03,'L',1.1,-1.95,2.2)]+E['steps']; k=0
    for t,side,sp,x,z in walk:
        ins=z<-.1; g=soft[k%len(soft)]; k+=1
        if not ins:
            heel=peak(bp(g,85,5200),0); toe=peak(bp(soft[(k*7)%len(soft)],500,4200),-12); far=0 if t>-.1 else -2.5+t*2
            M.put('street',fade(heel,.002,.08),t+L,-25+far+rng.uniform(-1.5,1),np.clip((x+1.2)*.35-.05,-.6,.6)); M.put('street',fade(toe,.01,.09),t+L+.15,-28+far,np.clip((x+1.2)*.35,-.6,.6))
            M.put('street',fade(peak(bp(g,900,3400),0),.02,.12),t+L+.05,-39+far)
        else:                                         # inside: beaten floor, lower, duller, nearer
            h=dirt[k%len(dirt)]; pan=np.clip(-(x-.2)*.5,-.5,.5); M.put('room',fade(peak(bp(h,60,1500),0),.004,.1),t+L,-27+rng.uniform(-1.5,1),pan); M.put('room',fade(peak(bp(g,120,2600),0),.004,.08),t+L,-32,pan); M.put('room',fade(peak(bp(h,900,3600),0),.02,.1),t+L+.12,-39,pan)
    # her skirt goes along
    c=load(f(14186)); c1=bp(c[int(2.5*SR):int(3.05*SR)],350,5200); c2=bp(load(f(381656),6.2,7.1),300,5200)
    for n,(t,side,sp,x,z) in enumerate(walk): M.put('room' if z<-.1 else 'street',fade(peak(speed(c1,rng.uniform(.85,1.1)),0),.12,.2),t+L-.20,-43)
    # she sits down: cloth, the stool takes her
    M.put('room',fade(peak(c2,0),.12,.35),E['sit']+L-.05,-33,-.25); st=load(f(151892),1.40,2.25); M.put('room',fade(peak(bp(speed(st,.72),90,2600),0),.01,.15),E['down']+L-.12,-31,-.25); th=load(f(203086),1.40,1.62); M.put('room',fade(peak(bp(th,60,420),0),.004,.1),E['down']+L-.02,-31,-.25)
    if E['up']: M.put('room',fade(peak(bp(speed(st,.80),90,2400)[::-1],0),.03,.2),E['up']+L-.05,-33,.1); M.put('room',fade(peak(speed(c2,1.07),0),.12,.3),E['up']+L-.05,-34,.1)
    # his hands
    H=lambda t,h=1.,db=-22: M.put('street',hammer(rng,h),t+L,db,.45)
    for t,h in(((-2.15,.8),(-1.72,1.),(-1.30,.95),(-.62,.9),(-.2,1.)) if L else ((.06,.8),(.47,1.))): H(t,h,-15)
    cut=E['talk']
    for t in E['pulls']:
        if t<.55: continue
        near=-21 if t<2.9 else -17; a=t+.05; near-=5*any(a<q and p<a+1 for p,q in talk)
        if t+.75>E['quiet']: continue
        bus='street' if t<2.9 else 'room'; pan=.45 if t<2.9 else -.35 if t<6.9 else .3
        M.put(bus,pull(rng,rng.uniform(.84,1.0)),a+L,near-9+rng.uniform(-1,1),pan); M.put(bus,awl(rng),t+2.18+L,near-12,pan)
def far(M,E,rng,night,secs,owl=True):
    L=LEAD; end=E['end']; n=M.n; ins=E['inside']+L
    # the street's own air, then the room's
    air=np.stack([bp(brown(n,rng),60,1500) for _ in(0,1)],1); air/=np.sqrt((air**2).mean()); air2=np.stack([bp(brown(n,rng),45,420) for _ in(0,1)],1); air2/=np.sqrt((air2**2).mean()); g=curve([[0,-90],[.5,-56],[ins-.02,-56],[ins+.05,-67],[night+L,-68],[night+L+5,-73],[secs,-73]],n); h=curve([[0,-90],[ins-.05,-90],[ins+.1,-62],[secs-1,-62],[secs,-66]],n); M.bus('dry')[:]+=air*g+air2*h
    # swifts, low through the street, then once more over the roofs
    s=load(f(395629),2.35,6.9); s=bp(s,2600,10500,4); e=np.sqrt(np.convolve(s**2,np.ones(960)/960,'same')); s=s*np.clip(e/(e.max()*.10)-.5,0,1); s=fade(peak(s),.05,.4); p=np.linspace(-.8,.7,len(s)); a=(p+1)*np.pi/4; d=np.clip(1-np.abs(np.linspace(-1,1,len(s)))**1.5*.8,0,1); sw=np.stack([s*np.cos(a)*d,s*np.sin(a)*d],1); M.put('street',sw,.15,-33); q=bp(s,2600,5200); M.put('street',np.stack([q*.7,q*.35],1),L+9.6,-50)
    # one or two voices, a few doors away: no word reaches here
    v=load(f(23640),2.0,9.0); v=bp(v,190,620,4); v=fade(v/np.sqrt((v**2).mean()),.8,1.5); M.put('street',v,.3,-53,-.5); M.put('street',fade(v[int(1.0*SR):int(5*SR)],.6,1.2),L+5.6,-62,-.4)
    # after the last words: somebody closes a shutter down the street; then, a long way off, a small owl
    sh=load(f(394909),1.45,2.75); sh=fade(peak(bp(sh,110,1300)),.01,.4); M.put('street',sh,L+max(night+6.2,E['up']-2.6),-26,.55)
    o=load(f(429185)); 
    for t0,at in ((3.45,L+E['up']+1.15 if E['up'] else secs-4),) if owl else ():
        w=bp(o[int(t0*SR):int((t0+.62)*SR)],1050,1700,4); M.put('street',fade(peak(w),.05,.12),at,-35,.6)
    # the lamp: nearly nothing
    fl=bp(rng.standard_normal(n),70,260)*np.clip(1+.8*np.interp(np.arange(n)/SR,np.arange(0,secs+1,.11),rng.standard_normal(int(secs/.11)+12)[:len(np.arange(0,secs+1,.11))]),0,3); fl/=np.sqrt((fl**2).mean()); M.bus('dry')[:]+=(fl*curve([[0,-90],[ins,-90],[ins+.3,-62],[night+L,-61],[night+L+6,-57],[secs,-57]],n)[:,0])[:,None]*np.array([.8,.55])
    for t in np.cumsum(rng.uniform(1.6,5.5,40)):
        if ins+1<t<secs-1: k=int(.012*SR); M.put('room',bp(rng.standard_normal(k)*np.exp(-np.arange(k)/SR*600),1500,6500)*.5,t,-44+rng.uniform(-5,2),-.45)
