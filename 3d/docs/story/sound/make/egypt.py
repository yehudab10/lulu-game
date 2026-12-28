"""Chapter 1's sounds. python egypt.py outdir [name …]   CC0 = the folder with the recordings of CREDITS-egypt.md"""
import os,sys,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from kit import *
C=os.environ.get('CC0','cc0'); f=lambda i,a=0,b=None: load(f'{C}/{i}.wav',a,b); rng=np.random.default_rng(15)
mud=room(.26,3.4,2300,11,.55)                      # one room of mud brick, mats on the floor: short and dull
def inside(x,k=.6,ir=mud): x=np.concatenate([x,np.zeros(int(.4*SR))]); return x+fftconvolve(x,ir[:,0])[:len(x)]*k
def at(n,*p):
    o=np.zeros(int(n*SR))
    for x,t,db in p: i=int(t*SR); m=min(len(x),len(o)-i); o[i:i+m]+=x[:m]*10**(db/20)
    return o
def rms(x,db): return x/max(np.sqrt((x**2).mean()),1e-9)*10**(db/20)
def loop(x,s=1.5): n=int(s*SR); w=np.linspace(0,np.pi/2,n); y=x[:-n].copy(); y[:n]=x[:n]*np.sin(w)+x[-n:]*np.cos(w); return y
# ---- the drill: a splinter of flint turned in limestone by a bow. One pull, about a second; it bites hardest in the middle
grit=lambda: np.concatenate([f(390858,.38,.62),f(390858,1.22,1.62)])
def drill(secs=1.05,back=False,hard=1.):
    n=int(secs*SR); u=np.arange(n)/n; v=np.sin(np.pi*u)**.8; g=grit(); L=len(g); o=np.zeros(n); t=0.
    while t<secs-.05:                              # grains of real stone, as fast as the splinter turns
        i=int(t*SR); k=v[i]; m=int(.045*SR); a=rng.integers(0,L-m-1); y=g[a:a+m]*np.hanning(m)*rng.uniform(.6,1.); q=min(m,n-i); o[i:i+q]+=y[:q]*k; t+=.012
    turn=np.cumsum(.5+7.5*v)/SR; o*=.62+.38*np.sin(2*np.pi*turn+rng.uniform(0,6))        # the bad edge comes round
    y=bp(o,320,5200); y=y/np.abs(y).max(); w=bp(rng.standard_normal(n)*v,90,240); y=y+.10*w/np.abs(w).max()
    if back: y=bp(y,None,3600)*.72
    return peak(fade(y,.07,.12),-14)*hard
def slip():                                        # through, all at once, crooked
    n=int(.5*SR); t=np.arange(n)/SR; k=bp(rng.standard_normal(n)*np.exp(-t*70),700,5200); c=np.sin(2*np.pi*640*t*(1-.25*t))*np.exp(-t*60)*.5; g=grit()[:int(.09*SR)]; o=k/np.abs(k).max()*.8+c; o[int(.012*SR):int(.012*SR)+len(g)]+=peak(fade(g,.002,.05),-3); d=bp(f(203086,1.42,1.6),80,700); o[int(.10*SR):int(.10*SR)+len(d)]+=peak(d,-9); return peak(fade(o,.0005,.2),-9)
# ---- one voice, next door. Not a scream: it starts as an "ah" and doesn't stop at once. One brick of mud between.
def cry():
    x=f(238250,.66,2.93); x=speed(x,.93); n=len(x); u=np.arange(n)/n; x=x*np.interp(u,[0,.03,.10,.30,.62,1],[0,.55,1,.85,.5,0])
    x=np.concatenate([x,np.zeros(SR)]); r=room(.34,3.6,2600,23,.6)[:,0]; w=x+fftconvolve(x,r)[:len(x)]*1.1      # her own room first
    low=bp(w,120,430,2); patch=bp(w,300,1300,2)*.16                    # the wall, and the round patch in it
    return inside(low+patch,.35)
def night(n): a=bp(brown(int(n*SR),rng),40,300); return rms(a,-60)
def quiet(n,parts,stop=None):
    o=at(n,*parts)+night(n)
    if stop: g=np.interp(np.arange(len(o))/SR,[stop,stop+.05],[1,0]); o=o*np.maximum(g,0)
    return o
# ---- the night: the baby's bowl, rocked with a foot; one voice; the stone falls on the hearth and a piece of its edge jumps off
def rock(back=False): x=bp(speed(f(159645,1.3,2.0),.55 if back else .6),90,620); w=peak(bp(f(203086,1.44,1.6),70,420),-7); x=peak(fade(x,.2,.35),0); o=at(1.5,(x,0,-4),(w,.95,0)); return peak(o,-19 if back else -17)
def chip():         # stone on stone, small; one splinter skitters away over the floor
    k=lambda hz,db: peak(np.sin(2*np.pi*hz*np.arange(int(.05*SR))/SR)*np.exp(-np.arange(int(.05*SR))/SR*190)+.5*bp(rng.standard_normal(int(.05*SR))*np.exp(-np.arange(int(.05*SR))/SR*300),1500,8000),db)
    o=[(stone(.86,-8),0,0),(peak(fade(bp(grit()[:int(.05*SR)],1800,7000),.001,.03),-13),.004,0),(stone(.95,-20),.21,0),(stone(.97,-27),.30,0)]; t=.09; d=.085
    for i in range(6): o.append((k(3300+180*rng.uniform(-1,1),-22-3.2*i),t,0)); t+=d; d*=.80
    return inside(at(1.0,*o),.45)
def house(x,lo,hi,db,ir=.5):   # the same thing, some houses farther: only what comes over the roofs
    x=np.concatenate([x,np.zeros(SR)]); r=room(ir,8,1500,31,.9)[:,0]; return peak(bp(x+fftconvolve(x,r)[:len(x)]*2,lo,hi,2),db)
def wide(n=20.):    # and farther, till it's everywhere, as when it begins to rain: no voice in it that one could pick out, hardly more than air
    r=np.random.default_rng(40); m=int(n*SR); o=np.zeros(m); src=[f(238250,.7,2.9),f(238250,3.6,5.8),f(172738,22.1,24.3),f(172738,17.4,18.7),f(99499,18.6,20.0),f(154428,6.2,7.3),f(154427,4.7,5.4)]; src=[q/np.sqrt((q**2).mean()) for q in src]
    for _ in range(46):
        q=speed(src[r.integers(len(src))],r.uniform(.78,1.0)); q=fade(bp(q,150,900),.25,.4); t=n*r.beta(1.7,2.2)*.9; i=int(t*SR); e=min(len(q),m-i); o[i:i+e]+=q[:e]*r.uniform(.4,1.)
    s_=int(2.2*SR); ir=r.standard_normal(s_)*np.exp(-np.arange(s_)/SR/.55)*np.clip(np.arange(s_)/SR/.18,0,1); o=fftconvolve(o,ir)[:m]; o=bp(bp(o,150,520,2),None,700); w=bp(brown(m,r),90,420); o=o/o.std()+.55*w/w.std(); u=np.arange(m)/SR; return rms(o,-44)*np.interp(u,[0,3,8,12,n],[0,.55,1,.8,0])
P={}
ROCK=[(.5,0),(2.3,1),(4.1,0),(5.9,1),(7.7,0)]
def bowl(): return [(inside(rock(bool(b)),.3),t,0) for t,b in ROCK]
P['cry-alone']=lambda: quiet(7,[(peak(cry()),1.5,-22)])
P['night-one']=lambda: quiet(21,bowl()+[(peak(cry()),8.55,-22),(chip(),9.05,0)])
P['night-wide']=lambda: quiet(32,bowl()+[(peak(cry()),8.55,-22),(chip(),9.05,0),(house(fade(speed(f(172738,22.1,24.3),.95),.15,.6),150,600,-31),11.9,0),(house(fade(speed(f(172738,17.4,18.7),.86),.15,.5),150,420,-37),14.1,0),(wide(18.),13.2,0)])
P['night-silence']=lambda: quiet(21,bowl()+[(chip(),9.05,0)],9.6)
# ---- by day
def mud_steps(n,every=.55,db=-20,seed=1,src=278925):
    r=np.random.default_rng(seed); x=f(src); on=onsets(x,.26,.10)[4:]; o=np.zeros(int(n*SR)); t=.2
    while t<n-.4: a=on[r.integers(len(on))]; y=fade(bp(speed(x[max(0,a-300):a+int(.2*SR)],r.uniform(.9,1.05)),90,2600),.004,.1); y=y/np.abs(y).max()*10**((db+r.uniform(-4,2))/20); i=int(t*SR); o[i:i+len(y)]+=y; t+=every*r.uniform(.8,1.25)
    return o
def rustle(a,b,k=1.,src=421791): x=bp(speed(f(src,a,b),k),500,7000); return peak(fade(x,.04,.15),-14)
def bleat(i):       # short, content, half swallowed: never frightened
    x=[lambda:f(380042,.42,.92),lambda:f(380042,1.0,1.5),lambda:f(182509,1.36,2.08)][i](); x=bp(speed(x,[.97,.94,1.][i]),250,4200); return peak(inside(fade(x,.05,.16),.4),-15)
def hooves(n=2.2,seed=2):
    r=np.random.default_rng(seed); o=np.zeros(int(n*SR)); t=.1; x=f(406285,.06,.13)
    while t<n-.2:
        for d in(0,r.uniform(.06,.10)): y=peak(fade(bp(speed(x,r.uniform(.62,.8)),110,1500),.001,.04),-16+r.uniform(-5,0)); i=int((t+d)*SR); o[i:i+len(y)]+=y
        t+=r.uniform(.22,.5)
    return inside(o,.35)
def chew(n=4,seed=3):
    r=np.random.default_rng(seed); x=f(390800); on=onsets(x,.16,.08); o=np.zeros(int(n*SR)); t=.1
    while t<n-.3: a=on[r.integers(len(on))]; y=fade(bp(x[max(0,a-400):a+int(.13*SR)],250,3800),.01,.05); y=y/max(np.abs(y).max(),1e-6)*10**(r.uniform(-24,-18)/20); i=int(t*SR); o[i:i+len(y)]+=y; t+=r.uniform(.30,.36)
    return inside(o,.3)
def air(n,lo,hi,db): return rms(bp(brown(int(n*SR),rng),lo,hi),db)
def sparrows(n,k,db,seed=4):
    r=np.random.default_rng(seed); o=np.zeros(int(n*SR)); X=[f(431781,.04,.40),f(431781,.95,1.30)]
    for _ in range(k): y=peak(bp(speed(X[r.integers(2)],r.uniform(.92,1.12)),1800,8000),db+r.uniform(-8,0)); i=r.integers(0,len(o)-len(y)); o[i:i+len(y)]+=y
    return o
def breaths(n):     # a child asleep: hardly there
    x=bp(f(352627,.6,5.6),500,4200); x=rms(x,-50); y=np.tile(x,int(n*SR//len(x))+1)[:int(n*SR)]; return y*np.clip(np.interp(np.arange(len(y))/SR%5,[0,.4,4.6,5],[0,1,1,0]),0,1)
B=18.                # a bed: 18 seconds, joined to itself without a seam
def B_(fn): return lambda: loop(fn(B+1.5))
P['bed-stubble']=B_(lambda n: rms(bp(np.resize(loop(f(411846,.5,9.9)),int(n*SR)),180,2600),-50)+air(n,60,500,-52)+at(n,(peak(bp(f(244357,2,14),2500,7000),0),3,-44))+sparrows(n,3,-42,9))
P['bed-alley']=B_(lambda n: air(n,90,900,-52)+sparrows(n,9,-34)+at(n,(peak(bp(f(395593,0,8),180,2500),0),6,-46))+bp(mud_steps(n,1.7,-40,6),90,900))
P['bed-room']=B_(lambda n: air(n,50,380,-56)+bp(sparrows(n,5,-38,7),1500,2600)+at(n,(chew(3.5),2.,-12),(hooves(1.2),7.5,-10),(chew(4,8),10.5,-13)))
P['bed-night']=B_(lambda n: night(n)+breaths(n)*.3)
P['lamb-1']=lambda: bleat(0); P['lamb-2']=lambda: bleat(1); P['lamb-3']=lambda: bleat(2); P['lamb-feet']=hooves; P['lamb-chew']=chew
P['lamb-tug']=lambda: inside(at(1.8,(hooves(1.4,5),0,0),(peak(fade(bp(f(323496,.4,1.0),300,1800),.1,.2),-22),.3,0)),.3)
P['straw-1']=lambda: rustle(.55,1.05); P['straw-2']=lambda: rustle(1.35,1.9,.93); P['straw-3']=lambda: rustle(2.85,3.4,.9); P['straw-drop']=lambda: rustle(3.6,4.6,1.05)
def stone(k=1.,db=-12): n=int(.22*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*1750*k*t)*np.exp(-t*85)+.6*np.sin(2*np.pi*2930*k*t)*np.exp(-t*130)+.5*bp(rng.standard_normal(n)*np.exp(-t*160),400,3000); return peak(fade(x,.0005,.08),db)
P['stone-falls']=lambda: inside(at(.9,(stone(),0,0),(stone(1.04),.17,-9),(stone(.98),.27,-15)),.35)
def limp():         # the stone turning on trodden earth: it limps, tk, t-tk, and slower
    o=[]; t=.1; d=.34
    for i in range(9): o+=[(stone(.9,-17),t,-i*.6),(stone(.95,-17),t+d*.62,-5-i*.6),(stone(.92,-17),t+d*.62+.085,-2-i*.6)]; t+=d+.30; d*=1.05
    return at(t+.8,*o,(inside(at(.9,(stone(),0,0),(stone(1.04),.17,-9)),.2),t+.1,-3))
P['stone-limps']=limp
def dough(a,b): x=f(95556,a,b); y=bp(speed(x,.62),90,1500); w=bp(rng.standard_normal(len(y)),60,240)*np.interp(np.arange(len(y)),[0,len(y)*.35,len(y)],[0,1,0]); return inside(peak(fade(y/np.abs(y).max()+w/np.abs(w).max()*.7,.08,.25),-15),.3)
P['dough-1']=lambda: dough(2.7,3.3); P['dough-2']=lambda: dough(1.6,2.2)
P['bowl-set']=lambda: inside(peak(fade(bp(speed(f(203086,1.42,1.62),1.25),90,1300),.001,.1),-12),.4)
P['bowl-rock']=lambda: inside(rock(),.3)
P['water-pour']=lambda: inside(peak(fade(bp(f(423488,7.5,10.2),200,5200),.25,.6),-15),.35)
P['mat']=lambda: inside(rustle(4.2,5.0,.72)*.8,.3)
P['cloth-knot']=lambda: inside(at(1.6,(peak(fade(bp(speed(f(323496,.3,1.6),.6),200,2400),.2,.3),-19),0,0),(peak(fade(bp(f(381656,6.2,7.0),250,3800),.1,.3),-20),.7,0)),.3)
P['steps-in']=lambda: inside(mud_steps(3.2,.62,-18,3),.35)
P['sandal-loose']=lambda: at(2.6,*[(peak(fade(bp(speed(f(188848)[o:o+int(.2*SR)],1.1),200,4200),.003,.08),-17),.15+i*.58+(.12 if i%2 else 0),-3*(i%2)) for i,o in enumerate(onsets(f(188848),.3,.12)[1:5])])
P['dog-bark']=lambda: peak(bp(f(170015,1.15,1.75),200,3600),-14)
P['drill-1']=lambda: inside(drill()); P['drill-2']=lambda: inside(drill(1.1,True)); P['drill-3']=lambda: inside(drill(.98)); P['drill-through']=lambda: inside(peak(fade(bp(slip(),200,3800),.001,.2),-17)); P['stone-breaks']=chip; P['cry-far']=lambda: wide(18.); P['bowl-rock-back']=lambda: inside(rock(True),.3); P['cry-next']=lambda: fade(house(fade(speed(f(172738,22.1,24.3),.95),.15,.6),150,600,-22),.35,.5); P['cry']=lambda: peak(cry(),-20)
# ---- a bar that has never been used; and in the morning seven doors, nearly at once
def bar(up=True): a=peak(fade(bp(speed(f(188204,6,6.9),.8),90,1100),.08,.2),-20); b=peak(fade(bp(speed(f(203086,1.42,1.62),.85),70,900),.001,.1),-11); return inside(at(1.6,(a,0 if up else .0,0),(b,.75 if up else .62,0 if not up else -5)),.4)
P['bar-up']=lambda: bar(); P['bar-down']=lambda: bar(False)
def door(i):
    x=bp(f(*[(389698,.3,3.2),(273466,.6,3.0),(389695,.4,2.6),(389699,.4,3.0),(273466,1.6,3.6)][i%5]),110,2600); return peak(fade(speed(x,[.92,.8,.86,.78,.72][i%5]),.03,.5),-16)
st=lambda x: x+fftconvolve(x,street(4)[:,0])[:len(x)]*.5
def doors():
    r=np.random.default_rng(6); o=[]
    for i,(t,db) in enumerate([(.2,0),(.75,-7),(1.05,-4),(1.5,-10),(1.85,-6),(2.6,-12),(3.4,-15)]): o+=[(bar(),t,db-2),(door(i),t+1.0+r.uniform(-.1,.15),db)]
    return st(at(8.5,*o))
P['doors-many']=doors; P['door-one']=lambda: st(at(3.6,(door(0),0,0)))
def many(n):
    o=np.zeros(int(n*SR)); 
    for k in range(16): y=mud_steps(n,.52+.02*(k%5),-22-1.1*k,40+k,[278925,278926,278927][k%3]); o+=bp(y,None,3000-120*k)
    return st(o)
P['bed-feet']=B_(lambda n: rms(many(n),-34)+air(n,60,600,-56)+sparrows(n,2,-46,12))
def morning(n):      # voices from house to house, hoarse, hurrying; no word reaches in; far behind them still the other thing
    r=np.random.default_rng(12); o=np.zeros(int(n*SR)); v=f(23640,1,15); on=onsets(v,.5,.35)
    for i in range(int(n/1.1)): a=on[r.integers(len(on))]; q=v[a:a+int(r.uniform(.35,.8)*SR)]; q=peak(fade(bp(speed(q,r.uniform(.9,1.1)),230,900),.06,.15),-26+r.uniform(-9,0)); k=int(r.uniform(0,n-1.3)*SR); o[k:k+len(q)]+=q
    return st(o)+air(n,60,500,-54)+bp(mud_steps(n,.38,-30,21),90,1500)+rms(wide(n),-54)
P['bed-morning']=B_(morning)
P['breath']=lambda: inside(bp(at(2.2,(peak(fade(bp(f(429321,1.05,1.45),250,5000),.08,.15),-6),0,0),(peak(fade(bp(f(318084,2.05,3.1),250,4500),.08,.4),0),.75,0)),None,900,2)*10**(-20/20),.3)     # held for a long time, on the other side of a board
# the most ordinary night there is: far off somebody coughs once, somebody puts a pot down
P['cough-far']=lambda: house(fade(speed(f(432380,.90,1.38),.96),.01,.12),160,800,-24)
P['pot-far']=lambda: house(at(.5,(peak(fade(bp(speed(f(51161,.175,.30),.62),120,2600),.001,.09),-3),0,0),(peak(fade(bp(speed(f(51161,.31,.42),.7),120,2200),.001,.08),-3),.17,-12)),150,1000,-24)
def dough_cloth(down):      # through the scarf: the hand goes down into it, slow and soft; it comes off, lighter, with the cloth
    n=int((.44 if down else .32)*SR); u=np.linspace(0,1,n); fit=lambda x: np.pad(x[:n],(0,max(0,n-len(x)))); q=fit(bp(speed(f(95556,2.75,3.05) if down else f(95556,1.65,1.95),.68),120,1300)); c=fit(bp(speed(f(381656,6.3,6.75) if down else f(381656,6.55,6.95),.95),260,2600)); w=bp(rng.standard_normal(n),70,520)*np.sin(np.pi*u**.6)**1.5
    q,c,w=(x/np.abs(x).max() for x in(q,c,w)); return peak(fade(w+.7*q+.40*c if down else .25*w+.35*q+.8*c,.03,.12),-16 if down else -21)
P['dough-cloth-1']=lambda: dough_cloth(True); P['dough-cloth-2']=lambda: dough_cloth(False)
def scratch():      # one finger on wood, twice; she doesn't knock any more
    x=f(323496,.4,1.6); o=[]
    for t,d,db in((0,.20,0),(.27,.16,-3),(1.05,.24,-2)): i=int(rng.uniform(0,.6)*SR); o.append((peak(fade(bp(speed(x[i:i+int(d*SR)],.8),280,2100),.02,.06),-17),t,db))
    return inside(at(1.6,*o),.4)
P['scratch']=scratch
P['whistle-air']=lambda: peak(fade(bp(rng.standard_normal(int(.55*SR)),900,5200),.05,.2),-24)
def whistle():      # it works, at last: a thin, cracked note on a straw
    n=int(.8*SR); t=np.arange(n)/SR; hz=1180+60*np.minimum(t/.08,1)+9*np.sin(2*np.pi*6.3*t); a=np.cumsum(hz)/SR*2*np.pi; x=np.tanh(1.6*np.sin(a))+.35*np.sin(2*a); return peak(fade(x*(1+.25*bp(rng.standard_normal(n),None,40)*8)+bp(rng.standard_normal(n),1500,6000)*.25,.03,.12),-19)
P['whistle']=whistle
# ---- the story's tune before it was a tune: one gut string, plucked with a nail, no chords; what the others have added over the centuries left away
def pluck(midi,secs,db,seed):
    r=np.random.default_rng(seed); hz=440*2**((midi-69)/12); N=int(SR/hz); fr=SR/hz-N; n=int(secs*SR); b=bp(r.uniform(-1,1,N*4),None,2600)[N:2*N]; b=b-b.mean(); o=np.zeros(n); o[:N]=b/np.abs(b).max(); damp=.9935-.0009*(midi-50)/12
    for i in range(N,n): j=i-N; o[i]=damp*((1-fr)*(.5*o[j]+.5*o[j-1])+fr*(.5*o[j-1]+.5*o[j-2])) if j>1 else o[j]*damp
    k=bp(r.standard_normal(int(.02*SR)),900,5000)*np.exp(-np.arange(int(.02*SR))/SR*220); o[:len(k)]+=k/np.abs(k).max()*.10
    body=bp(o,110,420)*.8+bp(o,150,2800); return peak(fade(body,.001,.25),db)
def tune(notes,q=.70,seed=1):
    r=np.random.default_rng(seed); o=[]; t=.15
    for i,(m,b) in enumerate(notes): o.append((pluck(m-7,min(b*q+1.6,4.5),-13+r.uniform(-1.5,1),i),t,0)); t+=b*q*r.uniform(.98,1.04)
    x=at(t+2.6,*o); return x+fftconvolve(x,mud[:,0])[:len(x)]*.45
C4,Eb,F4,G4,Ab,G3,A3,B3=60,63,65,67,68,55,56,58
P['tune-in']=lambda: tune([(C4,3),(F4,1),(Eb,1),(C4,3),(Eb,3),(A3,1),(B3,1),(C4,4)])
P['tune-out']=lambda: tune([(C4,1.5),(F4,1),(G4,1),(Ab,3.5),(G4,2),(Eb,2),(C4,5)],.76,2)
def save(d,k,x): 
    os.makedirs(d,exist_ok=True); sf.write(f'{d}/{k}.wav',np.clip(x,-1,1),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{d}/{k}.wav','-ac','1','-ar','32000','-c:a','libmp3lame','-q:a','4',f'{d}/{k}.mp3'],check=True); print(k,'%.1f s peak %.1f dB rms %.1f dB'%(len(x)/SR,20*np.log10(np.abs(x).max()+1e-9),20*np.log10(np.sqrt((x**2).mean())+1e-9)),os.path.getsize(f'{d}/{k}.mp3')//1024,'KB'); os.remove(f'{d}/{k}.wav') if '--keep' not in sys.argv else None
if __name__=='__main__':
    want=[a for a in sys.argv[2:] if a!='--keep'] or list(P)
    for k in want: rng=np.random.default_rng(sum(map(ord,k))); save(sys.argv[1],k,P[k]())
