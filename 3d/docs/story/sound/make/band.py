"""A small band out of real, single recorded notes (all CC0: CREDITS.md › The band). BAND = folder with inst/ (one-shots by number) and fp/ (FreePats banks).
   note(inst, midi, secs, vel) → mono; Score: put notes with a place in the room, then render → stereo."""
import os,re,json,glob,sys,functools; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from kit import *; import soxr
B=os.environ.get('BAND','.'); IDS=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'band.json')))
N={n:i for i,n in enumerate('C C# D D# E F F# G G# A A# B'.split())}; num=lambda s: 12*(int(s[-1])+1)+N[s[:-1]]
def f0(x,lo,hi):      # the pitch as it really is (yin, on the middle of the note)
    import librosa; y=librosa.resample(x[int(.08*SR):int(1.1*SR)],orig_sr=SR,target_sr=16000); p=librosa.yin(y,fmin=lo,fmax=hi,sr=16000,frame_length=2048); return float(69+12*np.log2(np.median(p)/440))
@functools.lru_cache(None)
def bank(inst):       # → [(midi as measured, x, layer)]
    o=[]
    if inst in('guitar','harp','recorder'):
        d={'guitar':'guitar','harp':'harp','recorder':'rec'}[inst]
        for f in sorted(glob.glob(f'{B}/fp/{d}/*/samples/*.flac')): k=re.match(r'([A-G]#?\d)',os.path.basename(f))[1]; o.append((num(k),load(f),f))
    else:
        for i,k in IDS[inst]: o.append((k,load(f'{B}/inst/{i}.wav'),i))
    r=[]
    for k,x,f in o:
        a=np.abs(x); s=int(np.argmax(a>a.max()*.03)); x=x[max(0,s-int(.004*SR)):]; m=x[int(.02*SR):int(.5*SR)] if inst in PLUCK else x[int(.25*SR):int(1.4*SR)]; r.append((k,x/max(np.sqrt((m**2).mean()),1e-6)*.1,f))
    return r
PLUCK={'crash','guitar','harp','cello-pizz','viola-pizz','timpani','frame','tamb','cymbal'}
@functools.lru_cache(4000)
def tuned(inst,midi,rr):
    b=bank(inst); q=sorted(b,key=lambda t:(abs(t[0]-midi),t[2])); near=[t for t in q if abs(t[0]-midi)-abs(q[0][0]-midi)<.6]; k,x,_=near[rr%len(near)]; r=2**((midi-k)/12); return x if abs(r-1)<1e-4 else soxr.resample(x,SR*r,SR)
def note(inst,midi,secs,vel=1.,rr=0,attack=.004,release=None):
    x=tuned(inst,float(midi),rr); rel=release if release is not None else (.35 if inst in PLUCK else .22); n=int((secs+rel)*SR)
    if len(x)<n and inst not in PLUCK:                 # a long note goes on: its middle joined to itself, softly
        a,b=int(len(x)*.38),int(len(x)*.80); mid=x[a:b]; c=int(min(.25*SR,len(mid)/3)); w=np.sqrt(np.linspace(0,1,c)); y=x[:b].copy()
        while len(y)<n: y=np.concatenate([y[:-c],y[-c:]*np.sqrt(1-np.linspace(0,1,c))+mid[:c]*w,mid[c:]])
        x=y
    x=x[:n].copy(); u=np.arange(len(x))/SR; x*=np.clip(u/attack,0,1)*np.clip((secs+rel-u)/rel,0,1)**1.5; soft=np.clip(vel,.1,1); return (bp(x,None,1800+9000*soft**1.5,1) if soft<.95 else x)*vel
class Score:
    def __init__(s,secs,seed=1,**g): s.g=g; s.n=int(secs*SR); s.dry=np.zeros((s.n,2)); s.send=np.zeros((s.n,2)); s.r=np.random.default_rng(seed); s.rr=0
    def add(s,x,t,db=0,pan=0,wet=.35):
        i=int(t*SR); 
        if i<0: x=x[-i:]; i=0
        m=min(len(x),s.n-i)
        if m<=0: return
        th=(pan+1)*np.pi/4; y=np.stack([x[:m]*np.cos(th),x[:m]*np.sin(th)],1)*10**(db/20)*1.2; s.dry[i:i+m]+=y; s.send[i:i+m]+=y*wet
    def play(s,inst,midi,t,secs,db=0,pan=0,wet=.35,vel=.8,loose=.012,**k): s.rr+=1; s.add(note(inst,midi,secs,float(np.clip(vel*s.r.uniform(.90,1.06),.05,1)),s.rr,**k),t+s.r.normal(0,loose),db+s.g.get(inst.replace('-','_'),0),pan,wet)
    def line(s,inst,notes,t0,beat,db=0,pan=0,wet=.35,vel=.8,hold=.95,shift=0,swing=0,**k):       # [(midi or None, beats)]
        t=0
        for j,(m,b) in enumerate(notes):
            for q in (m if isinstance(m,(list,tuple)) else [m]):
                if q is not None: s.play(inst,q+shift,t0+t*beat,b*beat*hold,db,pan,wet,vel*(1.08 if abs(t%4)<.01 else .96),**k)
            t+=b
        return t0+t*beat
    def out(s,rt=1.6,wet=1.,hi=6000,peak_db=-3,loudness=None):
        r=np.random.default_rng(5); m=int(rt*1.3*SR); u=np.arange(m)/SR; o=s.dry.copy(); 
        for c in(0,1):
            ir=r.standard_normal(m)*10**(-3*u/rt); lo=bp(ir,180,1800); up=bp(ir,1800,hi)*np.exp(-u*2.2/rt); ir=(lo+up)*np.clip(u/.012,0,1); ir[:int(.018*SR)]=0; ir/=np.sqrt((ir**2).sum()); o[:,c]+=fftconvolve(s.send[:,c]*.8+s.send[:,1-c]*.3,ir)[:s.n]*wet
        o=np.stack([bp(o[:,c],35,None) for c in(0,1)],1)
        if loudness is not None: o=o*10**((loudness-pl.Meter(SR).integrated_loudness(o))/20)
        q=10**(peak_db/20); return np.tanh(o/q*1.0)*q if np.abs(o).max()>q else o
import pyloudnorm as pl
def build(D):       # once: which number is which note, measured
    sys.path.insert(0,'work'); g=json.load(open('work/samulis.json')); T={'flute':(['Flute - expressive sustain','Flute - vibrato sustain','Flute - non-vibrato sustain'],200,2400),'cello':(['Cello Section - vibrato sustain'],55,700),'cello-trem':(['Cello Section - tremolo'],55,700),'cello-pizz':(['Cello Section - tight pizzicato'],55,700),'viola':(['Viola Section - vibrato sustain'],110,1100),'viola-pizz':(['Viola Section - pizzicato'],110,1100),'violin-trem':(['Violin Section - tremolo'],180,2000),'trumpet':(['Trumpet - sustain','Trumpet - vibrato sustain'],140,1300),'horn':(['F Horn - sustain'],60,700),'bassoon':(['Bassoon - vibrato sustain'],55,600),'timpani':(['Timpani'],60,260),'timp-roll':(['Timpani - rolls'],60,260)}; o={}
    for k,(L,lo,hi) in T.items(): o[k]=[(i,round(f0(load(f'inst/{i}.wav'),lo,hi),2)) for n in L for i,_,_ in g[n]]; print(k,[(t[1],t[0]) for n in L for t in [(i,p) for i,p,_ in g[n]]][:4],[v for _,v in o[k]])
    json.dump(o,open(D,'w'))
if __name__=='__main__': build(sys.argv[1])
