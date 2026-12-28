"""All sounds on their places, in stems that add up to the film: street, room, air, voices, tune.
Used by takes.py."""
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import foley as F; from foley import *; import pyloudnorm as pl
BED=8.5     # dB: what isn't a voice, together
def bed(E,secs,talk=(),night_i=9,owl=True,db=BED):
    """the film without its people: { street, room, air }, wet and in place"""
    rng=np.random.default_rng(1492); M=Mix(secs); F.foley(M,E,rng,talk); F.far(M,E,rng,E['talk'].get(night_i,30),secs,owl)
    st,rm=street(),room(); s=M.bus('street'); r=M.bus('room'); ins=E['inside']+F.LEAD; w=s+wet(s,st)*.55; g=np.interp(np.arange(M.n)/SR,[ins-.03,ins+.04],[0,1])[:,None]; d=np.stack([bp(w[:,c],80,2100) for c in(0,1)],1)*.55; k=10**(db/20)
    return dict(street=(w*(1-g)+d*g)*k,room=(r+wet(r,rm)*.8)*k,air=M.bus('dry')*k)
def out(stems,d,end=.9):
    os.makedirs(d,exist_ok=True); n=int(end*SR); o=0
    for k,x in stems.items(): x=x.copy(); x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))[:,None]**2; sf.write(f'{d}/stem-{k}.wav',x,SR,subtype='PCM_24'); o=o+x
    p=np.abs(o).max(); o=o*min(1,.84/p); sf.write(d+'/mix.wav',o,SR,subtype='PCM_24'); print(d,'%.2f s peak %.2f LUFS %.1f'%(len(o)/SR,p,pl.Meter(SR).integrated_loudness(o)),{k:round(pl.Meter(SR).integrated_loudness(x),1) for k,x in stems.items()})
def starts(tl):
    a={}
    for r in json.load(open(tl)): a.setdefault(r[8],r[0])
    return a
