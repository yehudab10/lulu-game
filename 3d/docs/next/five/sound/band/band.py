"""The band for the ring and "Four hundred" (chapter 3): every note is a real one, recorded singly and given away under CC0 (CREDITS.md › The band). This puts them in time.
   get.py fetches the notes, measure.py finds out which recording is which note as it really sounds ($BAND/bank.json).
   python band.py render out [layer …]          → one dry mono wav per layer and part, PRE seconds before the "one", TAIL after the last bar"""
import os,sys,functools,json,zlib,numpy as np,soundfile as sf,soxr; from scipy.signal import butter,sosfiltfilt
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from tune import *
SR=32000; HOME=os.environ.get('BAND','.'); PRE,TAIL=.10,.90; S=lambda s:int(round(s*SR)); dB=lambda d:10**(d/20); BANK=json.load(open(f'{HOME}/bank.json'))
def bp(x,lo=None,hi=None,o=2):
    if lo: x=sosfiltfilt(butter(o,lo/(SR/2),'high',output='sos'),x)
    if hi and hi<SR*.49: x=sosfiltfilt(butter(o,hi/(SR/2),'low',output='sos'),x)
    return x
# ───────────── one note ─────────────
# sus: long ones, st: short ones; skip: how much of the slow beginning of a long one is left out (dB under its loudest); rel: how it lets go; top: not above this
I={'acc':dict(sus='acc',skip=-14,rel=.05,top=9000),'clar':dict(sus='clar|_v3',st='clar-st',skip=-12,rel=.05),'fid':dict(sus='fid',st='fid-st',skip=-10,rel=.07),
   'vlns':dict(sus='vlns',st='vlns-st',skip=-9,rel=.10),'vla':dict(sus='vla-st',st='vla-st',rel=.12),'vc':dict(sus='vc-st',st='vc-st',rel=.12),'pic':dict(sus='pic',skip=-10,rel=.05),'bass':dict(sus='bass',rel=.09),'pno':dict(sus='pno',rel=.07),
   'tpt':dict(sus='tpt',st='tpt-st',skip=-9,rel=.06),'tbn':dict(sus='tbn',st='tbn-st',skip=-7,rel=.07),'tuba':dict(sus='tuba-st',st='tuba-st',rel=.08),'sax':dict(sus='sax',st='sax-st',skip=-9,rel=.06)}
@functools.lru_cache(None)
def raw(f): x,r=sf.read(os.path.join(HOME,f),always_2d=True); x=x.mean(1); return soxr.resample(x,r,SR,'HQ') if r!=SR else x
@functools.lru_cache(None)
def smp(f,skip):      # from where it begins to sound; all at one loudness
    x=raw(f); a=np.abs(x); on=int(np.argmax(a>a.max()*.04)); w=S(.012); e=np.sqrt(np.convolve(x*x,np.ones(w)/w,'same')); i=on
    if skip is not None: i=int(np.argmax(e>e[:S(1.6)].max()*dB(skip)))
    x=x[max(0,i-S(.003)):]; b=x[S(.02):S(.35)]; return x/max(np.sqrt((b**2).mean()),1e-7)*.1
def pick(bank,m,rr):
    bank,_,has=bank.partition('|'); L=[(abs(q['midi']-m),q['f'],q['midi']) for q in BANK[bank] if q['midi'] and has in q['f']]; d=min(L)[0]; near=sorted(q for q in L if q[0]<d+.9); return near[rr%len(near)]
CNT=[0]; SWING=.028      # (two quick notes are never quite equal: the second comes a hair late, for everybody alike)
def note(inst,m,secs,vel=.8,leg=False,scoop=0.,fall=0.):
    """leg: tied to the one before (its own beginning left out) · scoop: begins so many half-steps too low and slides up within .07 s · fall: sinks so far at its end"""
    p=I[inst]; CNT[0]+=1; short=secs<.27 and 'st' in p and not leg; _,f,mm=pick(p['st'] if short else p['sus'],m,CNT[0]); x=smp(f,None if short else p.get('skip')); n=S(secs+p['rel'])
    r=2**((m-mm)/12); u=np.arange(n+8)/SR; k=np.full(n+8,float(r))
    if scoop: k*=2**(-scoop/12*np.clip(1-u/.075,0,1)**1.4)
    if fall: k*=2**(-fall/12*np.clip((u-secs*.55)/(secs*.45+p['rel']),0,1)**1.5)
    pos=(S(.09) if leg else 0)+np.cumsum(k)-k[0]; need=int(pos[-1])+4
    if len(x)<need:      # a long note goes on: its middle joined to itself
        a,b=int(len(x)*.35),int(len(x)*.78); c=min(S(.12),(b-a)//3); mid=x[a:b]; y=x[:b].copy(); g=np.sqrt(np.linspace(0,1,c))
        while len(y)<need: y=np.concatenate([y[:-c],y[-c:]*g[::-1]+mid[:c]*g,mid[c:]])
        x=y
    if r>1.3: x=bp(x,None,SR*.46/r)
    y=np.interp(pos,np.arange(len(x)),x)[:n]; u=u[:n]; y=y*np.clip(u/(.022 if leg else .003),0,1)*np.clip((secs+p['rel']-u)/p['rel'],0,1)**1.4
    return bp(y,None,p.get('top',12500)*(.45+.55*vel),1)*vel**1.3
@functools.lru_cache(None)
def files(d,has=''): return [q['f'] for q in BANK[d] if all(h in os.path.basename(q['f']) for h in has.split('|'))]
@functools.lru_cache(None)
def blow(f): x=smp(f,None); return x/np.abs(x[:S(.2)]).max()*.5
def hit(d,has='',vel=.8,k=1.,secs=.6,lo=None,hi=None,rel=None):
    L=files(d,has); CNT[0]+=1; x=blow(L[CNT[0]%len(L)]); n=min(S(secs),int(len(x)/k)-2); y=np.interp(np.arange(n)*k,np.arange(len(x)),x)*np.clip((n-np.arange(n))/S(rel or secs*.4),0,1); return (bp(y,lo,hi) if lo or hi else y)*vel
@functools.lru_cache(None)
def shoes():      # real ones on real boards (freesound, CC0): heavy, plain, light
    o=[]
    for f,n,gap in(('784295',.45,1.2),('464125',.22,.3),('792076',.20,.3)):
        x=raw(f'shoes/{f}.mp3'); e=np.sqrt(np.convolve(x*x,np.ones(160)/160,'same')); L=[]; i=0
        while i<len(x):
            j=i+int(np.argmax(e[i:i+S(gap)])) if len(e[i:i+S(gap)]) else i
            if e[j]>e.max()*.35 and (not L or j-L[-1]>S(gap*.8)): L.append(j)
            i=max(j,i)+S(gap*.8)
        o.append([(lambda y: y/np.abs(y).max()*.5*np.clip((len(y)-np.arange(len(y)))/S(.08),0,1))(x[max(0,j-S(.012)):j+S(n)].copy()) for j in L if j+S(n)<len(x)])
    return o
def step(kind,vel,k=1.,lo=None,hi=None): L=shoes()[kind]; CNT[0]+=1; x=L[CNT[0]*7%len(L)]; n=int(len(x)/k)-1; y=np.interp(np.arange(n)*k,np.arange(len(x)),x); return (bp(y,lo,hi) if lo or hi else y)*vel
class Part:
    def __init__(s,bars,seed,secs=None,when=None): s.swing=True; s.when=when or (lambda b: b*BEAT); s.n=S(PRE+(secs or bars*4*BEAT)+TAIL); s.o=np.zeros(s.n+S(6)); s.r=np.random.default_rng(seed); s.bars=bars
    def put(s,x,beat,g=1.,loose=.005,off=0.):
        f_=beat%1; i=S(PRE+s.when(beat+(SWING*(1-abs(f_-.5)*2) if s.swing else 0))+off+s.r.normal(0,loose))
        if i<0: x=x[-i:]; i=0
        m=min(len(x),len(s.o)-i); s.o[i:i+m]+=x[:m]*g
    def done(s): x=s.o[:s.n].copy(); k=S(.25); x[-k:]*=np.linspace(1,0,k)**2; return x
MODE=sorted(m+12*k for m in(50,51,54,55,57,58,60) for k in range(-1,5)); up=lambda m,k=1: MODE[MODE.index(m)+k] if m in MODE else m+2*k
lean=lambda t: {0:1.,2:.92,1:.84,3:.84}.get(t%4,.74)      # where one leans
ALL={'A':(A,HA,MA),'B':(B,HB,MB),'C':(C,HC,None),'A2':(A2,HA,None)}; chords=lambda H: [(2*i,h) for i,h in enumerate(H)]
def tied(L,i): return i>0 and L[i-1][0]+L[i-1][2]==L[i][0]
# ───────────── the layers ─────────────
def feet(P,H,part):      # a wooden floor, six pairs of shoes that don't quite agree, and hands on two and four
    for b in range(P.bars*4):
        for j in range(3): P.put(step(0,.40*P.r.uniform(.6,1),P.r.uniform(.85,1.1),50,3000),b,.8 if b%2==0 else .45,.011)
        for j in range(3): P.put(step(1,.16*P.r.uniform(.6,1),P.r.uniform(.75,1.),60,2600),b,.8,.014)
        for j in range(3): P.put(step(2,.22*P.r.uniform(.5,1),P.r.uniform(.9,1.15),120,6000),b+(.5 if j==2 else 0),.8,.018)
        if b%2:
            for j in range(5): P.put(hit('clap','Clap' if j%2 else 'Solo',.30*P.r.uniform(.5,1),P.r.uniform(.9,1.1),.25,350,9000),b,1.,.011)
def accch(P,H,part):      # the left hand and a lazy right one: on two and four, and a push before the bar
    for t,h in chords(H):
        c=CH[h]; C_=part=='C'
        for m in c: P.put(note('acc',m,.55 if C_ else .24,.62),t+1,.55,.004)
        for m in c[:2]: P.put(note('acc',m-12 if m-12>46 else m,.8 if C_ else .18,.55),t,.5,.004)
        if not C_ and t%8==2:
            for m in c[1:]: P.put(note('acc',m,.13,.55),t+1.5,.40,.004)
def acctune(P,H,part):
    L=ev(ALL[part][0])
    for i,(t,m,b) in enumerate(L):
        d=b*BEAT; P.put(note('acc',m+12,d*(.86 if b<=.5 else .80 if b==1 else .93),.88*lean(t),tied(L,i) and b<=.5 and t%1!=0),t,1.,.004)
        if b>=1:      # a third or a sixth under it, out of the chord
            q=[x for x in(y+12*k for y in CH[H[int(t//2)]] for k in(-1,0,1)) if 3<=m-x<=9]
            if q: P.put(note('acc',max(q)+12,d*(.78 if b==1 else .9),.60*lean(t)),t,.6,.005)
        if b>=2: P.put(note('acc',up(m)+12,.045,.6),t,.6,.002,-.045)
def clar(P,H,part):      # the tune where a clarinet is dark and woody (the second half of B an octave up), and everything it can't leave alone: it slides in from below, it cuts, it sobs, it fills whatever is left open
    L=ev(ALL[part][0])
    for i,(t,m,b) in enumerate(L):
        d=b*BEAT; O=12 if part=='B' and t>=16 else 0; m+=O; j_=tied(L,i); v=.90*lean(t)
        if b<=.5: P.put(note('clar',m,d*.97,v,j_ and t%1!=0),t,1.,.005); continue
        if b==1:
            same=i+1<len(L) and L[i+1][1]+O==m; P.put(note('clar',up(m),.05,v*.8),t,.8,.002,-.05); P.put(note('clar',m,d*(.55 if same else .80),v,scoop=.7),t,1.,.004)
            if not same and part!='C': P.put(note('clar',up(m),.055,v*.6,True),t+.80,.65,.002); P.put(note('clar',m,.06,v*.55,True),t+.80,.6,.002,.055)
            continue
        if part=='C':      # long lines: in from below, plain, then a turn at the end
            P.put(note('clar',m,d*.80,v*.95,scoop=1.1),t,1.,.006); q=t+b*.80; e=b*.20/3
            for j,k in enumerate((1,0,-1)): P.put(note('clar',up(m,k),e*BEAT*1.05,v*.75,True),q+j*e,.85,.002)
        else:      # two beats: a trill that slows down, and it sinks away
            P.put(note('clar',m,.20,v,scoop=.8),t,1.,.004); q=.20/BEAT; j=0
            while q<1.25: e=(.062+.004*j)/BEAT; P.put(note('clar',up(m) if j%2==0 else m,e*BEAT*1.15,v*.72,True),t+q,.85,.002); q+=e; j+=1
            P.put(note('clar',m,(1.95-q)*BEAT*.7,v*.8,True,fall=.6),t+q,.9,.002)
    for j,k in enumerate({'A':(74,75,78,79),'A2':(86,84,82,81),'B':(69,67,66,63)}.get(part,())): P.put(note('clar',k,.10,.64+.03*j,j>0),31+j*.25,.8,.003)      # a run into what follows
def fiddle(P,H,part):      # at the accordion's height, with its own hands: open strings under the long ones, sawing where the tune holds still
    L=ev(ALL[part][0])
    for i,(t,m,b) in enumerate(L):
        d=b*BEAT; v=.88*lean(t); c=CH[H[int(t//2)]]
        if b<=.5:
            P.put(note('fid',m,d*.92,v,tied(L,i) and t%1!=0),t,1.,.006)
            if t%1==0: P.put(note('fid',m,.10,v*.8),t,.35,.005)
            continue
        P.put(note('fid',up(m,-1),.055,v*.7),t,.7,.002,-.052); P.put(note('fid',m,d*(.72 if b==1 else .95),v,scoop=.5),t,1.,.006)
        for s in(62,69):
            if 3<=m-s<=12 and s%12 in {x%12 for x in c}: P.put(note('fid',s,d*(.6 if b==1 else .9),v*.7),t,.55,.006); break
        if b>=2 and part!='C':
            for q in(1.,1.25,1.5): P.put(note('fid',c[2],.09,.60),t+q,.55,.004)
def bassp(P,H,part):      # plucked bass, an old upright piano that says "tsa", and a snare that keeps itself small
    q=chords(H); C_=part=='C'
    for i,(t,h) in enumerate(q):
        a,b=ROOT[h]; r=b if i and q[i-1][1]==h and t%4==2 else a; nx=ROOT[q[(i+1)%len(q)][1]][0]
        if part=='A' and t>=28:
            for k in range(3) if t==28 else ():
                P.put(note('bass',33 if k==1 else 38,.30,1.),28+k,1.15,.003)
                for m in CH['D']: P.put(note('pno',m,.20,.8),28+k,.5,.003)
            continue
        P.put(note('bass',r,.75 if C_ else .40,.95),t,1.15,.004)
        if not C_ and t%8==6 and nx!=r: P.put(note('bass',nx+(-1 if r<nx else 2),.18,.75),t+1.5,1.,.004)
        for m in CH[h]:
            P.put(note('pno',m,.5 if C_ else .19,.85),t+1,.62,.004); P.put(note('pno',m-12,.17,.8),t+1,.45,.004)
            if not C_ and m!=CH[h][0]: P.put(note('pno',m,.12,.6),t+1.5,.36,.004)
    for b in range(P.bars*4):
        if part=='A' and b>=28:
            if b<31: P.put(hit('sn','low_sn|vl2',.5,1.1,.2),b,.5)
            continue
        for e,v in((.5,.26),) if C_ else ((0,.30),(.5,.42),(.75,.16)): P.put(hit('sn','hi_sn|vl2',v*(1.25 if (b*2+e*2)%8 in(3,6) else 1),1.12,.16,250,9500),b+e,.55,.004)
def drum(P,H,part):      # the big one, with a cymbal the other hand strikes, and the snare finally let off its lead: three, three, two
    Q=[]
    for bar in range(P.bars):
        z=bar*4; last=bar==P.bars-1; calm=part=='C' and bar<8
        if part=='A' and last: Q+=[('B',z,1.),('B',z+1,.95),('B',z+2,1.1)]+[('S',z+k,1.) for k in range(3)]+[('S',z+3+j*.25,.45+.15*j) for j in range(4)]; continue
        if part=='C' and last: Q+=[('B',z,1.1),('S',z,1.)]+[('S',z+2+j*.25,.30+.09*j) for j in range(8)]; continue
        Q+=[('B',z,1.),('B',z+2,.85)]+([] if calm else [('B',z+1.5,.55),('B',z+3.5,.40)])
        if not calm:
            Q+=[('S',z+k,.95) for k in(1.5,3.)]+[('S',z,.6)]+[('S',z+k,.26) for k in(.5,1,2,2.5,3.5,.75,2.75)]
            if bar%4==3: Q+=[('S',z+3+j*.25,.5+.13*j) for j in range(4)]
        Q+=[('Z',z+k,.5 if k%1 else .32) for k in((1,3) if calm else (.5,1.5,2.5,3.5))]
        if part=='C' and 8<=bar<11: Q+=[('S',z+k*.25,.12+.04*(bar-8)+.012*k) for k in range(16)]
    for k,t,v in Q:
        if k=='B': P.put(hit('bd','v7' if v>.9 else 'v5',v,1.05,.55,None,3800),t,1.3,.003); P.put(hit('caj','hit1_f',.4*v,.5,.25,40,300),t,.8,.003)
        if k=='S': P.put(hit('sn','hi_sn|vl4' if v>.8 else 'low_sn|vl3' if v>.4 else 'low_sn|vl2',v,1.03,.24),t,.75,.004)
        if k=='Z': P.put(hit('hat','HitLoose' if v>.4 else 'HitC_v3',v,1.,.22,1500),t,.5,.004)
def under(m,h): c=[x+12*k for x in CH[h] for k in(-2,-1,0,1,2) if x+12*k<=m-3]; return max(c)      # the next note of the chord below
def brass(P,H,part):      # two trumpets, two trombones, a tuba. In A they answer, in B the tune is theirs; in C they hold their breath and one long note
    def ch(t,h,secs,v,fall=0):
        c=CH[h]
        for m in(c[1],c[2]): P.put(note('tpt',m if m>63 else m+12,secs,v,fall=fall),t,.75,.006)
        for m in(c[0],c[2]-12): P.put(note('tbn',m,secs,v,fall=fall),t,.75,.007)
    def low(t,h,secs,v): P.put(note('tuba',ROOT[h][0],secs,v),t,1.,.005)
    if part!='C':
        for t,h in chords(H):
            if part=='A' and t>=28: continue
            low(t,h,.30,.8)
            if t%4==2: low(t+1,h,.2,.6)
    if part=='A':
        for z in(0,16):      # the scale goes up, they come in under it and lift
            for j,m in enumerate((50,54,57,62)): P.put(note('tbn',m,.40,.66+.08*j),z+j,.8,.006)
        ch(4,'Gm',.30,.92); ch(5,'Gm',.30,.88); ch(6,'D',.80,.95)
        for t,h in((8,'Cm'),(9.5,'Cm'),(11,'Cm'),(12,'D7'),(13.5,'D7'),(15,'D'),(20,'Gm'),(21,'Gm'),(22,'Gm'),(23.5,'Gm'),(24,'Gm'),(25.5,'Gm'),(26,'D7'),(27,'D7')): ch(t,h,.17,.87)
        for k in range(3): ch(28+k,'D',.24 if k<2 else .42,1.); low(28+k,'D',.3,1.)
    if part=='E':
        for t,h in((0,'D'),(1.5,'D'),(3,'D'),(4,'Gm'),(5,'Gm'),(6,'Gm'),(7,'Gm'),(8,'Gm'),(9,'Gm'),(10,'D7'),(11,'D7')): ch(t,h,.19,.92)
    if part=='B':
        for i,(t,m,b) in enumerate(ev(B)):
            d=b*BEAT*(.80 if b<=.5 else .72 if b==1 else .9); v=.96*lean(t); P.put(note('tpt',m,d,v,b<=.5 and t%1!=0),t,1.,.005)
            if b>=1 or t%1==0: P.put(note('tpt',under(m,H[int(t//2)]),d,v*.8),t,.7,.006)
        for t,m,b,f in((0,55,3,0),(3,54,1,0),(4,55,2,0),(6,58,2,0),(8,60,3,0),(11,58,1,0),(12,57,2,0),(14,54,2,3),(16,55,2,0),(18,58,2,0),(20,60,2,0),(22,63,2,0),(24,62,2,0),(26,60,2,0),(28,57,1.5,0),(30,54,1,2)): P.put(note('tbn',m,b*BEAT*.92,.88,fall=f),t,1.,.008); P.put(note('tbn',under(m,H[int(t//2)]),b*BEAT*.9,.75),t,.7,.008)
    if part=='C':
        for t in range(0,32,4):
            c=CH[H[t//2]]
            for m in(c[0],c[2]-12): P.put(note('tbn',m,4*BEAT*.92,.42),t,.7,.01)
        for t,h,v,b in((32,'Cm',.55,4),(36,'Cm',.68,4),(40,'D7',.80,2),(42,'D',.88,2)):
            for m in CH[h]: P.put(note('tpt',m+12 if m<62 else m,b*BEAT*.95,v),t,.6,.008)
            for m in(CH[h][0]-12,CH[h][2]-12): P.put(note('tbn',m,b*BEAT*.95,v),t,.7,.008)
        ch(44,'D',.30,1.); low(44,'D',.4,1.)
def high(P,H,part):      # on the roofs: a whole row of violins with the tune at the top, violas and cellos sawing under it, and a piccolo that has gone up there without asking
    L=ev(ALL[part][0])
    for i,(t,m,b) in enumerate(L):
        d=b*BEAT; v=.92*lean(t)
        for c_,of,g in((-.07,-.006,.8),(.02,.004,.9),(.09,.013,.7)): P.put(note('fid',m+12+c_,d*(.94 if b<=.5 else .92),v,tied(L,i) and b<=.5 and t%1!=0,scoop=.35 if b>=1 else 0),t,g,.007,of)
        P.put(note('vlns',m+12,.2 if b<=.5 else d*.95,v),t,.7,.010)
        if b>=1 and part!='C': P.put(note('vlns',under(m,H[int(t//2)])+12,d*.95,v*.8),t,.6,.008)
        p=m+24 if m+24<=96 else m+12
        if b<=1: 
            if t%1==0: P.put(note('pic',p,min(d,.16),.62),t,.28,.006)
        else:
            q=0; j=0
            while q<b-.15: P.put(note('pic',up(p) if j%2 else p,.070,.55,j>0),t+q,.26,.002); q+=.066/BEAT; j+=1
    for t,h in chords(H):
        c=CH[h]
        if part=='C':
            for m in c: P.put(note('vlns',m if m>=62 else m+12,2*BEAT*.99,.5,t%4==2),t,.6,.012)
            continue
        if part=='A' and t>=28: continue
        for e in(0,.5,1,1.5): P.put(note('vla',c[1] if e%1 else c[2],.13,.70 if e%1 else .55),t+e,.55,.007); P.put(note('vc',c[0]-12 if e%1 else ROOT[h][0]+12,.13,.65),t+e,.6,.007)
    if part=='A':
        for k in range(3):
            for m in(62,66,69,74,78): P.put(note('vlns',m,.22,.95),28+k,.6,.007)
        for j,m in enumerate((86,87,90,91,93,94,96,98)): P.put(note('pic',m,.07,.6,j>0),31+j*.125,.40,.002)
def crowd(P,H,part):      # four hundred: everybody's hands, two tambourines, and the big cymbals where a line begins
    for b in range(P.bars*4):
        if part=='C' and b<32 and b%4 not in(1,3): continue
        for j in range(46): P.put(hit('clap','Clap' if j%3 else 'Solo',P.r.uniform(.05,.20),P.r.uniform(.78,1.25),.28,380,(3500,7000,12000)[j%3]),b,1.,.027,P.r.exponential(.012))
        for e,v in((0,.34),(.5,.26)): P.put(hit('tamb','Hit',v,P.r.uniform(.97,1.05),.22,900),b+e,.40,.005)
    for z in {'A':(0,16,28,29,30),'B':(0,16),'C':(44,)}.get(part,(0,)): s_=z>=28 and part=='A'; P.put(hit('clash','short' if s_ else 'mf',.9,1.,.5 if s_ else 2.2,250,None,.4 if s_ else 1.6),z,.55,.003)
def men(P,H,part):      # their own: a tenor sax, two trombones, a tuba, boots, and hands on every beat. It comes from one side of the street
    for t,m,b in ev(ALL[part][2]):
        d=b*BEAT*(.80 if b==1 else .92); v=.95*lean(t); P.put(note('sax',m,d,v,scoop=.4),t,1.,.007); P.put(note('sax',m+12,d,v*.7),t,.45,.009); P.put(note('tbn',m,d,v),t,.9,.008); P.put(note('tbn',m-12,d,v*.8),t,.6,.009)
    for t,h in chords(H): P.put(note('tuba',ROOT[h][0],.32,.9),t,1.,.006); P.put(note('tuba',ROOT[h][1],.28,.8),t+1,.9,.006)
    for b in range(P.bars*4):
        for j in range(7): P.put(step(0,.45*P.r.uniform(.6,1),P.r.uniform(.72,.95),40,2200),b,.9 if b%2==0 else .55,.015)
        for j in range(9): P.put(hit('clap','Clap',.20*P.r.uniform(.5,1),P.r.uniform(.72,.9),.25,250,5200),b,.8,.016)
# ───────────── the end ─────────────
LEVEL={'feet':-31,'acc-chords':-30,'acc-tune':-25,'clarinet':-25,'fiddle':-26,'bass':-25,'drum':-23,'brass':-22.5,'high':-23.5,'crowd':-26,'men':-21}      # LUFS of each in the whole; the page has the same places in the room (band.js)
PAN={'acc-chords':-.3,'acc-tune':-.2,'clarinet':.55,'fiddle':-.6,'bass':.12,'brass':.5,'high':-.45,'drum':.05}
TAILA=[n for (n,t) in zip(A,np.cumsum([0]+[b for _,b in A])[:-1]) if 16<=t<28]; REF={}
def end():      # the row goes up once more, everybody leans back into the last bar; one long chord that wants to come home, home, and one short one behind it. Then nothing
    HE=HA[8:14]; ALL['E']=(TAILA,HE,None); w=lambda b: b*BEAT if b<=8 else 8*BEAT+(b-8)*BEAT*(1+.055*(b-8)); h0=w(12)+.05; h1=h0+1.55; h2=h1+2.55; secs=h2+.5; out=np.zeros((S(PRE+secs+TAIL),2))
    for l in LAY:
        if l=='men': continue
        CNT[0]=0; P=Part(3,zlib.crc32(f'{l}E'.encode()),secs,w); LAY[l](P,HE,'E'); P.o[S(PRE+h0-.02):]=0; P.when=lambda s_: s_; P.swing=False
        def hold(inst,ms,at,n,v,g,trem=None):
            for m in ms:
                if trem:
                    k=0; u=at
                    while u<at+n-.03: P.put(note(inst,m,trem*.9,v*(.55+.45*min(1,(u-at)/(n*.8)))),u,g*.8,.006); u+=trem; k+=1
                else: P.put(note(inst,m,n*.97,v),at,g,.007)
        for at,n,c,b,top in((h0,1.45,CH['Cm'],36,75),(h1,2.25,CH['D'],38,74),(h2,.20,CH['D'],38,74)):
            last=n<1
            if l=='acc-chords': hold('acc',c,at,n,.8,.6)
            if l=='acc-tune': hold('acc',(top+12,c[2]+12),at,n,.9,.9)
            if l=='clarinet':
                P.put(note('clar',top,.18 if not last else n,.95,scoop=1.),at,1.)
                q=.18; j=0
                while not last and q<n-.08: P.put(note('clar',up(top) if j%2==0 else top,.075,.85,True),at+q,.95,.002); q+=.064; j+=1
            if l=='fiddle': hold('fid',(top,c[1]),at,n,.95,.9,None if last else .115)
            if l=='bass': hold('bass',(b,),at,max(n,.5),1.,1.3); hold('pno',(b,b+12)+c,at,n if not last else .25,.95,.6)
            if l=='drum':
                P.put(hit('bd','v7',1.1,1.,.9,None,3800),at,1.4,.002); P.put(hit('sn','hi_sn|vl4',1.,1.,.3),at,.8,.002)
                if not last:
                    u=.12
                    while u<n-.02: P.put(hit('sn','low_sn|vl3',(.25+.6*(u/n)**1.5)*(1 if at==h0 else .8),1.,.12),at+u,.7,.004); P.put(hit('bd','v3',.35+.4*u/n,1.,.3,None,2500),at+u,.6,.006) if int(u/.056)%2 else 0; u+=.056
            if l=='brass': hold('tpt',(top if not last else 74,c[1]+(12 if c[1]<62 else 0),c[2]),at,n,1.,.8); hold('tbn',(c[0],c[2]-12),at,n,1.,.8); hold('tuba',(b,),at,min(n,1.2),1.,1.1)
            if l=='high': hold('vlns',(top+12,c[2]+12,c[1]+12),at,n,.95,.7,None if last else .105); hold('vc',(b+12,),at,n,.9,.8,None if last else .115); hold('pic',(top+24 if top<74.5 else 96,),at,min(n,.3),.7,.3)
            if l=='crowd':
                P.put(hit('clash','short' if last else 'ff',1.,1.,.6 if last else 3.,220,None,.3 if last else 2.2),at,.8,.001)
                if last: P.put(hit('tamb','Hit',1.,1.,.4,700),at,.6)
            if l=='feet': 
                for j in range(9): P.put(step(0,.45,P.r.uniform(.8,1.1),45,3000),at,.8,.010)
        if l=='clarinet':      # from the long chord up into home
            for j,m in enumerate((62,63,66,67,69,70,72)): P.put(note('clar',m,.05,.6+.05*j,j>0),h1-.05*(7-j),.9,.001)
        x=P.done(); g=LEVEL[l]-REF[l]; a=(PAN.get(l,0)+1)*np.pi/4; out+=np.stack([x*np.cos(a),x*np.sin(a)],1)*dB(g)
    return out,dict(home=round(h1,3),last=round(h2,3),secs=round(secs,3))
LAY={'feet':feet,'acc-chords':accch,'acc-tune':acctune,'clarinet':clar,'fiddle':fiddle,'bass':bassp,'drum':drum,'brass':brass,'high':high,'crowd':crowd,'men':men}
def make(layer,part):
    if layer=='men' and part=='C': return None
    CNT[0]=0; H=ALL[part][1]; P=Part(len(H)//2,zlib.crc32(f'{layer}{part}'.encode())); LAY[layer](P,H,part); return P.done()
def loudness():      # how loud each layer is by itself, over A and B: from here everything gets its place
    import pyloudnorm as pl; me=pl.Meter(SR)
    for l in LAY: REF[l]=float(me.integrated_loudness(np.concatenate([make(l,'A'),make(l,'B')])))
if __name__=='__main__' and sys.argv[1]=='render':
    d=sys.argv[2]; os.makedirs(d,exist_ok=True)
    for l in sys.argv[3:] or LAY:
        if l=='end': continue
        for p in ('A','B','C')+(('A2',) if l=='clarinet' else ()):
            x=make(l,p)
            if x is not None: sf.write(f'{d}/{l}-{p}.wav',x.astype(np.float32),SR,subtype='FLOAT'); print(l,p,round(len(x)/SR,2),'rms %.1f peak %.1f'%(20*np.log10(np.sqrt((x**2).mean())),20*np.log10(np.abs(x).max())),flush=True)
    if not sys.argv[3:] or 'end' in sys.argv: loudness(); x,q=end(); sf.write(f'{d}/end.wav',x.astype(np.float32),SR,subtype='FLOAT'); print('end',q,'peak',np.abs(x).max()); json.dump(q,open(f'{d}/end.json','w'))
if __name__=='__main__' and sys.argv[1]=='mp3':      # dry folder → what the page fetches
    import subprocess; d,o=sys.argv[2:4]; os.makedirs(o,exist_ok=True); loudness(); tot=0
    for l in LAY:
        for p in ('A','A2','B','C'):
            f=f'{d}/{l}-{p}.wav'
            if not os.path.exists(f) or (l=='feet' and p!='B') or (l=='crowd' and p=='C'): continue
            x,_=sf.read(f); x=bp(x,42 if l in('bass','drum','men','brass') else 90)*dB(LEVEL[l]-REF[l]); x=x*(dB(np.interp(np.arange(len(x))/SR-PRE,[0,8*4*BEAT,11*4*BEAT],[-4.5,-4.5,0])) if p=='C' else 1); pk=np.abs(x).max(); x=np.tanh(x/.9)*.9 if pk>.8 else x; subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',{'feet':'32k','acc-chords':'40k','bass':'40k','men':'40k','brass':'40k','drum':'56k','crowd':'56k'}.get(l,'48k'),'-cutoff','14000' if l in('drum','crowd') else '11500','-compression_level','0',f'{o}/{l}-{p}.mp3'],input=x.astype(np.float32).tobytes(),check=True)
            k=os.path.getsize(f'{o}/{l}-{p}.mp3')/1024; tot+=k; print(l,p,'%.0f KB peak %.2f'%(k,pk))
    x,_=sf.read(f'{d}/end.wav'); x=np.stack([bp(x[:,c],42) for c in(0,1)],1); x=np.tanh(x/.9)*.9; subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','80k',f'{o}/end.mp3'],input=x.astype(np.float32).tobytes(),check=True); tot+=os.path.getsize(f'{o}/end.mp3')/1024; print('together %.0f KB'%tot)
