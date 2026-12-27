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
STROKES=[(.6,0),(1.85,1),(3.1,0),(4.35,1),(5.6,0),(6.85,1)]
def strokes(): return [(inside(drill(back=bool(b))),t,-2) for t,b in STROKES]
P={}
P['cry-alone']=lambda: quiet(7,[(peak(cry()),1.5,-25)])
P['night-cry']=lambda: quiet(20,strokes()+[(inside(drill(.62)),8.1,-1),(peak(cry()),8.55,-25),(inside(slip()),8.72,0)])
P['night-silence']=lambda: quiet(20,strokes()+[(inside(drill(.62)),8.1,-1),(inside(slip()),8.72,0)],8.95)
def save(d,k,x): 
    os.makedirs(d,exist_ok=True); sf.write(f'{d}/{k}.wav',np.clip(x,-1,1),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{d}/{k}.wav','-ac','1','-ar','32000','-c:a','libmp3lame','-q:a','4',f'{d}/{k}.mp3'],check=True); print(k,'%.1f s peak %.1f dB rms %.1f dB'%(len(x)/SR,20*np.log10(np.abs(x).max()+1e-9),20*np.log10(np.sqrt((x**2).mean())+1e-9)),os.path.getsize(f'{d}/{k}.mp3')//1024,'KB'); os.remove(f'{d}/{k}.wav') if '--keep' not in sys.argv else None
if __name__=='__main__':
    want=[a for a in sys.argv[2:] if a!='--keep'] or list(P)
    for k in want: save(sys.argv[1],k,P[k]())
