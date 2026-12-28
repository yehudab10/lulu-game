"""Chapter 2's sounds. python jerusalem.py outdir [name …] [--keep]   CC0 = the folder with the recordings of CREDITS.md. No voice sings in here, and no horn and no flute."""
import egypt as E; from egypt import *; P={}; R=np.random.default_rng
# ---- the rooms: the bakery (stone, plaster, full of things), the cellar, the drain under the street, the roofs
shop=room(.34,4.,3000,12,.5); cellar=room(.62,3.2,2400,13,.6); drain=room(1.0,2.2,1900,14,.7)
def far(x,lo,hi,db,ir=1.1,k=2.,seed=31): x=np.concatenate([x,np.zeros(int(1.5*SR))]); r=room(ir,30,2200,seed,.9)[:,0]; return peak(bp(x+fftconvolve(x,r)[:len(x)]*k,lo,hi,2),db)
mix=at
def hit(lo,hi,ms,seed,body=0,k=.5):                      # a short knock: a burst, and what it was struck on
    n=int(.25*SR); t=np.arange(n)/SR; x=bp(R(seed).standard_normal(n)*np.exp(-t*1000/ms),lo,hi); x=x/np.abs(x).max(); return x+(k*np.sin(2*np.pi*body*t)*np.exp(-t*38) if body else 0)
def scrape(n,k=1.,lo=200,hi=3200,seed=1):                # stone over stone, real grains of it
    r=R(seed); g=np.concatenate([f(390858,.38,.62),f(390858,1.22,1.62)]); o=np.zeros(int(n*SR)); t=0
    while t<n-.09: m=int(.08*SR); a=r.integers(0,len(g)-m-1); i=int(t*SR); y=speed(g[a:a+m],k); y=y*np.hanning(len(y)); q=min(len(y),len(o)-i); o[i:i+q]+=y[:q]*r.uniform(.5,1); t+=.03
    u=np.linspace(0,1,len(o)); return peak(bp(o,lo,hi)*np.sin(np.pi*u)**.6,0)
def grains(n,rate,lo,hi,seed,db,k=(.75,1.3)):                        # wheat, salt: single real grains, very many
    r=R(seed); x=bp(f(388594),lo,hi); x=x/np.abs(x).max(); o=np.zeros(int(n*SR)); m=int(.011*SR); w=np.exp(-np.arange(m)/m*5); w[:30]*=np.linspace(0,1,30)
    for _ in range(int(n*rate)): i=int(r.uniform(0,n-.05)*SR); a=r.integers(0,len(x)-m-1); y=speed(x[a:a+m]*w,r.uniform(*k)); o[i:i+len(y)]+=y*r.uniform(.15,1)**2
    u=np.linspace(0,1,len(o)); return peak(o*np.clip(np.minimum(u/.18,(1-u)/.3),0,1),db)
def soft(n,lo,hi,seed,a=.25): y=bp(R(seed).standard_normal(int(n*SR)),lo,hi); u=np.linspace(0,1,len(y)); return peak(y*np.interp(u,[0,a,1],[0,1,0])**1.6,0)
def sh(x,k=.35): return inside(x,k,shop)
# ---- the oven. A slap of dough on hot clay; a loaf peeled off; one that goes into the embers; the fire
dies=lambda x,k: peak(x*np.exp(-np.arange(len(x))/SR*k),0)
def slap(): return mix(.6,(dies(bp(f(95556,2.75,3.05),120,1300),14),.01,-6),(hit(110,900,16,3,150,.7),0,-3),(soft(.35,2500,6500,4,.05),.05,-24))
P['loaf-on']=lambda: peak(sh(slap()),-12)
P['loaf-off']=lambda: peak(sh(mix(.7,(peak(fade(bp(speed(f(406336,.35,.75),.8),350,3600),.05,.15),0),0,-4),(hit(200,1400,12,5,240,.4),.33,-7))),-16)
P['loaf-falls']=lambda: peak(sh(mix(1.6,(hit(90,700,26,6,120,.6),0,0),(soft(1.2,600,4200,7,.06),.03,-15),(crackle(1.3,34,8),.08,-9))),-14)
def crackle(n,rate,seed,db=0):
    r=R(seed); o=np.zeros(int(n*SR)); 
    for _ in range(int(n*rate)): m=int(r.uniform(.002,.011)*SR); y=r.standard_normal(m)*np.exp(-np.arange(m)/m*6); i=int(r.uniform(0,n-.03)*SR); o[i:i+m]+=y*r.uniform(.1,1)**3
    return peak(bp(o,700,6500),db)
def flame(n,seed): x=bp(brown(int(n*SR),R(seed)),130,800); w=1+.35*bp(R(seed+1).standard_normal(len(x)),None,3.5)/bp(R(seed+1).standard_normal(len(x)),None,3.5).std(); return rms(x*np.clip(w,.2,2),0)
def takes():    # one straw, another, then it believes in it
    n=5.; u=np.arange(int(n*SR))/SR; a=crackle(n,26,9)*np.interp(u,[0,.4,1.8,3,5],[0,.35,.5,1,.5]); b=flame(n,10)*np.interp(u,[0,1.2,2.6,3.6,5],[0,.05,.5,.8,0]); return peak(sh(1.3*a+.16*b/np.abs(b).max()*4,.25),-15)
P['fire-takes']=takes
P['hiss']=lambda: peak(sh(mix(1.3,(peak(fade(bp(f(405755,1.28,2.3),900,7000),.004,.6),0),0,0),(stone(.8,-6),.0,-3))),-17)
P['flour-puff']=lambda: peak(sh(mix(1.2,(hit(80,600,22,11,130,.8),0,-2),(soft(.95,900,5200,12,.05),.01,-13))),-15)
P['bread-break']=lambda: peak(sh(mix(.8,(crackle(.35,110,13),0,-3),(peak(fade(bp(speed(f(172624,4.0,4.32),.6),180,1500),.08,.25),0),.05,-5)),.25),-17)
P['bread-cut']=lambda: peak(sh(fade(bp(f(272223,.45,2.1),180,4500),.06,.25),.3),-17)
P['salt']=lambda: sh(grains(1.0,170,2600,9000,14,-23),.2)
# ---- wheat, by sight and by touch: the same sound both times. The stone in it is small
P['wheat']=lambda: grains(2.9,230,1100,6000,15,-20,(.34,.7))+np.pad(fade(rms(bp(R(16).standard_normal(int(2.8*SR)),900,3000),-58),.5,.8),(0,int(2.9*SR)-int(2.8*SR)))
P['wheat-stone']=lambda: peak(mix(.35,(stone(1.5,-4),0,0),(stone(1.42,-4),.05,-9)),-15)
def grindq(back):
    x=scrape(.85 if not back else .7,.62,120,2400,17+back); y=scrape(.85 if not back else .7,1.05,900,4200,19+back); return peak(sh(x+.35*y,.25),-15 if not back else -18)
P['grind']=lambda: grindq(0); P['grind-back']=lambda: grindq(1)
P['water-pour']=lambda: sh(peak(fade(bp(f(423488,7.5,9.4),200,5200),.25,.6),-17),.3)
# ---- pebbles, the stone, the clasp
P['pebble-up']=lambda: peak(mix(.4,(soft(.16,500,3500,20,.3),0,-14),(stone(1.3,-6),.03,-8)),-19)
P['stone-falls']=E.P['stone-falls']
def clasp():      # bronze, small: a tongue over an edge
    n=int(.16*SR); t=np.arange(n)/SR; x=sum(a*np.sin(2*np.pi*h*t+i)*np.exp(-t*d) for i,(h,a,d) in enumerate([(2350,1,95),(3710,.7,120),(5480,.45,170),(7200,.25,220)])); c=bp(R(21).standard_normal(n)*np.exp(-t*420),1200,8000); y=x+1.2*c/np.abs(c).max(); return peak(fade(y,.0004,.05),0)
P['clasp']=lambda: peak(mix(.7,(peak(fade(bp(f(381656,6.3,6.7),300,3500),.08,.15),0),0,-14),(clasp(),.32,-9),(clasp(),.375,0)),-15)
P['cloth-torn']=lambda: peak(inside(fade(bp(speed(f(172624,3.95,4.75),.95),180,5200),.03,.15),.25,shop),-13)
# ---- hands and feet, doors
def palm(lo,hi,seed,n=1.1): x=soft(n,lo,hi,seed,.4)*(1+.25*bp(R(seed+1).standard_normal(int(n*SR)),None,30)*12); return peak(sh(x+.25*soft(n,80,300,seed+2,.4),.2),-25)
P['hand-wood']=lambda: palm(350,2200,22); P['hand-clay']=lambda: palm(700,4200,25)
def boots(n,every,db,seed,lo=90,hi=2800,env=None):
    r=R(seed); S=[f(422756,.0,.32),f(422762,.0,.3)]; o=np.zeros(int(n*SR)); t=.1; i=0
    while t<n-.4: y=peak(fade(bp(speed(S[r.integers(2)],r.uniform(.84,.98)),lo,hi),.002,.1),db+r.uniform(-2.5,0)-(1.5 if i%2 else 0)); q=int(t*SR); o[q:q+len(y)]+=y; t+=every*r.uniform(.96,1.04); i+=1
    return o*(np.interp(np.linspace(0,1,len(o)),*env) if env else 1)
nails=lambda n,seed: bp(boots(n,.56,-16,seed),1800,7000)*.8
P['steps-above']=lambda: inside(boots(5.7,.56,-13,28,env=([0,.75,1],[.12,.85,1]))+nails(5.7,28)*np.linspace(.05,1,int(5.7*SR)),.4)
P['steps-away']=lambda: inside(boots(5.7,.56,-13,29,env=([0,.25,1],[1,.85,.08]))+nails(5.7,29)*np.linspace(1,.05,int(5.7*SR)),.4)
def stops(): S=boots(1.35,.6,-11,30); x=mix(2.2,(S,0,0)); return inside(x+mix(2.2,(peak(fade(bp(f(422758,.1,.8),300,5000),.05,.4),0),.98,-22)),.4)
P['steps-stop']=stops
P['running']=lambda: mud_steps(4.6,.27,-17,31)*np.interp(np.linspace(0,1,int(4.6*SR)),[0,.5,1],[1,.8,.05])+np.roll(mud_steps(4.6,.225,-22,32,278926),int(.09*SR))*np.interp(np.linspace(0,1,int(4.6*SR)),[0,.5,1],[1,.8,.05])
P['door-slow']=lambda: sh(peak(fade(speed(bp(f(273466,.6,2.9),110,2200),.74),.2,.7),-17),.4)
P['shutter-creak']=lambda: sh(peak(fade(speed(bp(f(389695,.4,1.3),160,2600),.95),.05,.25),-19),.35)
P['stick-knocks']=lambda: peak(sh(mix(.5,(hit(280,2600,7,33,520,.5),0,0),(hit(280,2600,6,34,560,.5),.11,-11)),.35),-13)
P['knock-low']=lambda: peak(mix(1.6,*[(inside(bp(hit(110,1300,20,35+i,150,.8),90,1300),.8,cellar),t,d) for i,(t,d) in enumerate([(0,0),(.42,-2),(.84,-1)])]),-13)
P['stone-lifted']=lambda: peak(sh(mix(1.5,(scrape(.75,.7,120,2400,38),0,-5),(hit(90,800,18,39,140,.6),.86,0)),.4),-15)
P['lid']=lambda: peak(inside(mix(2.2,(scrape(1.15,.5,80,1700,40),0,-4),(hit(60,600,30,41,85,1.),1.2,0)),.5,cellar),-12)
def grating():       # an iron grating, sawn through beforehand: lifted out of its groove, set down on stone without letting it ring
    a=peak(fade(bp(speed(f(391752,2.45,3.1),.6),250,3200),.06,.2),0); b=peak(fade(dies(bp(speed(f(386214,.05,.55),.62),180,3000),16),.001,.2),0); return peak(inside(mix(2.8,(a,0,-8),(scrape(.8,.6,120,2200,42),.35,-7),(b,1.45,-3),(hit(70,700,24,43,110,.8),1.45,-5)),.7,drain),-14)
P['grating']=grating
# ---- breath
P['blow-out']=lambda: peak(inside(fade(bp(f(406646,1.0,1.75),300,5000),.03,.2),.3,cellar),-18)
P['breath-in']=lambda: peak(sh(fade(bp(f(394732,.35,1.9),350,4500),.15,.3),.2),-21)
P['swallow']=lambda: peak(sh(fade(bp(f(418853,.08,.30),120,2200),.01,.06),.2),-18)
def ah():            # everybody in the courtyard, softly: a breath let go, with hardly any voice in it (men's; nobody sings it)
    r=R(44); o=[]
    for i in range(9): y=speed(bp(f(334061,.1,1.25),140,1500),r.uniform(.84,1.02)); o.append((peak(fade(y,.18,.5),0),r.uniform(0,.45),-6+r.uniform(-8,0)))
    for i in range(14): y=speed(f(409853) if i%2 else f(340985),r.uniform(.6,1.1)); o.append((peak(fade(bp(y,350,4200),.08,.25),0),r.uniform(0,.8),-7+r.uniform(-7,0)))
    x=mix(2.6,*o); return peak(x+fftconvolve(x,street(4)[:,0])[:len(x)]*.5,-20)
P['ah']=ah
# ---- clapping: her own hands; the roofs; and the roofs by themselves, for a while, till one can't say where it comes from
CL=[(432910,.10),(417594,.40),(417594,1.10),(411021,.20),(411021,.50),(411021,2.10),(411021,2.60),(262660,.0),(395375,16.60),(395375,.20)]
def hand(i,r): c,t=CL[i%len(CL)]; x=f(c); w=x[max(0,int((t-.02)*SR)):int((t+.24)*SR)]; j=max(0,int(np.abs(w).argmax())-60); y=w[j:j+int(.12*SR)]; return peak(fade(speed(bp(y,250,6500),r.uniform(.86,1.1)),.0005,.06),0)
def roofs(n,beats,many,seed,close=0):    # each pair of hands on a roof of its own: later, duller and softer the farther off
    r=R(seed); o=np.zeros(int((n+1.5)*SR)); H=[]
    for k in range(many): d=r.beta(1.4,1.6); H.append((k,d,r.normal(0,.030),10**(-(9+22*d)/20),5200-4300*d))
    for t,g in beats:
        for k,d,lag,a,hi in H:
            if r.uniform()>.86: continue
            y=bp(hand(k+int(r.integers(3)),r),260,hi,1)*a*g*r.uniform(.6,1.1); i=int(max(0,t+lag+.10*d+r.normal(0,.014))*SR)
            if i+len(y)<len(o): o[i:i+len(y)]+=y
    s=int(1.4*SR); ir=r.standard_normal(s)*np.exp(-np.arange(s)/SR/.22); ir=bp(ir,250,2600); ir/=np.sqrt((ir**2).sum()); return o+fftconvolve(o,ir)[:len(o)]*.55
P['clap']=lambda: peak(mix(.45,(hand(1,R(46)),0,0))+0,-12)
P['claps-roofs']=lambda: peak(roofs(.3,[(.02,1)],42,47),-15)
def song_roofs():    # the work song's beat: long, long, short-short, long
    b=[]; t=.1; q=.46; bars=5
    for m in range(bars):
        g=[1,.9,.6,.35,.16][m]                    # it comes in where her own clapping stops, and goes away
        for p in(0,2,4,5,6): b.append((t+p*q/2*1.0,g*(1 if p%4==0 else .75)))
        t+=8*q/2
    return peak(roofs(t,b,46,48),-15)
P['song-roofs']=song_roofs
# ---- Father's song: the story's own tune (Egypt's string, a work song's step). Three notes in it he has never got right: the high one, the one after, and the one before the end. Yose has it from him
A4,E4,Bn=69,64,59            # right would be 68, 63, 58: each of them half a step too high
SONG=[(C4,1),(F4,.5),(G4,.5),(A4,2),(G4,1),(E4,1),(C4,2),(Eb,1.5),(A3,.5),(Bn,1),(C4,3)]
def song(q,db,low,seed,soft_=None):
    r=R(seed); o=[]; t=.12
    for i,(m,b) in enumerate(SONG): y=pluck(m-7,min(b*q+1.3,4.),-13+r.uniform(-1.5,1),60+i); y=bp(y,None,soft_,2) if soft_ else y; o.append((y,t,0)); t+=b*q*r.uniform(.97,1.04)
    x=at(t+2.,*o); return peak(x+fftconvolve(x,(shop if low else street(4))[:,0])[:len(x)]*.4,db)
P['song-father']=lambda: song(.50,-15,False,51)
P['hum-yose']=lambda: song(.62,-23,True,52,900)
# ---- far off
def cock():
    x=fade(bp(f(268018,.95,3.3),500,3600),.05,.4); return far(x,450,2400,-25,1.4,1.6)
P['cock']=cock
def thud(): x=mix(1.4,(hit(40,420,60,53,62,1.),0,0),(hit(150,900,30,54),.01,-12),(soft(.8,200,1100,55,.05),.05,-26)); return far(x,45,650,-13,1.3,1.4)
P['thud-far']=thud
# ---- the town's cry (NOT in the game till a person has listened to it): real voices, hoarse; from all the roofs at once; the hills give it back; and after that nothing
def cry_town():
    r=R(56); n=11.; m=int(n*SR); o=np.zeros(m); src=[f(238250,.7,2.9),f(238250,3.6,5.8),f(172738,22.1,24.3),f(172738,17.4,18.7),f(99499,18.6,20.0),f(154428,6.2,7.3),f(154427,4.7,5.4)]; src=[q/np.sqrt((q**2).mean()) for q in src]
    for i in range(70): q=speed(src[r.integers(len(src))],r.uniform(.60,.95)); q=fade(bp(q,150,1100),.20,.6); t=.15+1.9*r.beta(1.2,2.6); a=int(t*SR); e=min(len(q),m-a); o[a:a+e]+=q[:e]*r.uniform(.3,1.)
    s=int(2*SR); ir=r.standard_normal(s)*np.exp(-np.arange(s)/SR/.45)*np.clip(np.arange(s)/SR/.12,0,1); o=fftconvolve(o,ir)[:m]; o=bp(o,150,900,2); o=o/np.abs(o).max(); b=np.zeros(m); d=int(2.7*SR); b[d:]=bp(o,180,520,2)[:m-d]*.32; b[int(4.3*SR):]+=bp(o,180,420,2)[:m-int(4.3*SR)]*.13; x=o+b; return peak(x*np.interp(np.arange(m)/SR,[0,8.6,10.6,11],[1,1,0,0]),-22)
P['cry-town']=cry_town
# ---- what lies under a scene (18 s, joined to itself)
people=lambda n,lo,hi,db: rms(bp(np.resize(loop(f(360702)[::-1]),int(n*SR)),lo,hi,2),db)      # (backwards: a crowd stays a crowd, and there is no word in it in any language)
P['bed-oven']=B_(lambda n: rms(flame(n,61),-47)+crackle(n,5,62,-31)+air(n,50,350,-58))
P['bed-bakery']=B_(lambda n: rms(flame(n,61),-48)+crackle(n,5,62,-32)+bp(rms(talk(n,63,2,7,5)[1],-45),150,620)+bp(mud_steps(n,1.3,-32,63),70,420)+at(n,(sparrows(8,3,-42,64),6,0)))      # (above it nineteen people on the roof, through the beams)
WALLA=sorted(__import__('glob').glob(os.environ.get('WALLA','takes/walla')+'/*'))      # (street-talk.py: single people, ordinary sentences)
@__import__('functools').lru_cache(None)
def saying(p): x=load(p); e=np.abs(x); on=np.where(e>e.max()*.02)[0]; return x[on[0]:on[-1]]
def talk(n,seed,near,mid,farr):      # a full street isn't one noise: single people, each somewhere, with holes between them; the farther, the duller and the more echo
    r=R(seed); N_=int(n*SR); L=[np.zeros(N_) for _ in range(3)]
    for k,(m,lo,hi) in enumerate(((near,190,1050),(mid,220,850),(farr,260,650))):
        for z in range(m):
            q=saying(WALLA[int(r.integers(len(WALLA)))]); q=fade(bp(speed(q,r.uniform(.88,1.12)),lo,hi,1 if k==0 else 2),.03,.12); q=q/np.sqrt((q**2).mean())*r.uniform(.3,1)**1.3; t=int((z+r.uniform(0,.9))/m*N_); L[k][(t+np.arange(len(q)))%N_]+=q
    ir=street(6)[:,0]; h=lambda x: fftconvolve(np.tile(x,2),ir)[N_:2*N_]; q=[L[0]+.35*h(L[0]),.5*L[1]+.8*h(L[1]),h(L[2])]; return [x/x.std() for x in q]
def street_bed(n):
    a,b,c=talk(n,65,7,16,30); return rms(a,-43)+rms(b,-42)+rms(c,-46)+people(n,200,800,-57)+bp(many(n),120,2200)*.5+sparrows(n,5,-37,65)+air(n,60,500,-56)
P['bed-street']=B_(street_bed)
P['bed-roof']=B_(lambda n: rms(bp(np.resize(loop(f(411846,.5,9.9)),int(n*SR)),220,2400),-50)+sparrows(n,8,-37,66)+air(n,60,420,-54)+at(n,(house(f(432380,.90,1.38),160,800,-40),11.,0)))
P['bed-yard']=B_(lambda n: air(n,50,380,-54)+people(n,170,600,-52)+crackle(n,1.2,67,-46))
P['bed-feast']=B_(lambda n: rms(talk(n,68,2,8,24)[1],-49)+rms(talk(n,68,2,8,24)[2],-49)+people(n,180,800,-56)+air(n,60,420,-54)+at(n,*[(hand(k,R(k)),t,-44) for k,t in enumerate(np.sort(R(68).uniform(.5,n-1,14)))]))
P['bed-still']=B_(lambda n: air(n,45,320,-57))
P['bed-nobody']=B_(lambda n: rms(bp(np.resize(loop(f(411846,.5,9.9)),int(n*SR)),200,1500),-50)*(1+.4*np.sin(2*np.pi*np.arange(int(n*SR))/SR/9))+air(n,50,350,-50))
P['bed-farwind']=B_(lambda n: rms(bp(brown(int(n*SR),R(69)),110,520),-42)*(1+.35*np.sin(2*np.pi*np.arange(int(n*SR))/SR/9)+.2*np.sin(2*np.pi*np.arange(int(n*SR))/SR/6)))
P['bed-drain']=B_(lambda n: air(n,60,420,-52)+at(n,*[(inside(peak(fade(bp(f(392668,a,a+.35),700,5000),.02,.2),-34),1.2,drain),t,d) for a,t,d in((3.8,1.2,0),(7.9,4.9,-4),(12.2,8.1,-2),(18.7,13.,-5))]))
if __name__=='__main__':
    for k in [a for a in sys.argv[2:] if a!='--keep'] or list(P): E.rng=rng=np.random.default_rng(sum(map(ord,k))); save(sys.argv[1],k,P[k]())
