"""The stone that comes (toys/stone.js), all of it computed: python stone.py OUT_DIR
stone-hum     goes round (2.4 s, with .35 s of itself before and behind): a rough stone that turns as it flies, eight and a half times a second. How near it is, the page does with volume, top and pitch
stone-hit-1/2 it lands in earth, near / far · stone-hit-3 the last one: heavier, and longer before it's over
stone-dirt-1/2 what comes down again"""
import sys,subprocess,os,numpy as np,soundfile as sf
from kit import SR,bp,fade
import pyloudnorm as pl
S=lambda s:int(s*SR); OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True); unit=lambda x:x/np.sqrt((x**2).mean()+1e-12)
def noise(L,lo,hi,seed): x=np.random.default_rng(seed).standard_normal(S(L)); X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=(1/(1+(lo/np.maximum(f,1))**6))*(1/(1+(f/hi)**6)); return unit(np.fft.irfft(X,len(x)))      # (made in the frequencies of its own length, so it closes)
def hum(L=2.4):
    t=np.arange(S(L))/SR; n=round(8.5*L)/L; turn=.5+.5*np.sin(2*np.pi*n*t); half=.5+.5*np.sin(2*np.pi*n/2*t+1); x=np.zeros(len(t))
    for lo,hi,k,w,s in ((95,190,.9,.35,1),(200,420,1.,.55,2),(430,900,.75,.8,3),(950,2100,.42,1.,4),(2300,4500,.14,1.,5)): x+=k*noise(L,lo,hi,s)*(1-w+w*turn**1.6)*(1-.25*half)
    for h,k in ((1,.5),(2,.42),(3,.26),(5,.1)): f=round(118*h*L)/L; x+=k*np.sin(2*np.pi*f*t+.5*np.sin(2*np.pi*n*t)*h)*(.45+.55*turn)       # (it whirrs, a little; no tune: the turning blurs it)
    return x
def hit(seed,heavy=1.,far=0.):
    r=np.random.default_rng(seed); L=1.9+.9*heavy; t=np.arange(S(L))/SR; f=(82-34*np.minimum(1,t/.16))/heavy**.5; b=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/(.17*heavy)); x=1.1*np.tanh(2.6*b)
    n=lambda lo,hi,s:bp(np.random.default_rng(seed*10+s).standard_normal(S(L)),lo,hi)
    x+=1.5*unit(n(90,420,1))*np.exp(-t/(.13*heavy))+1.0*unit(n(350,1500,2))*np.exp(-t/(.07*heavy))+(.75-.6*far)*unit(n(1500,6500,3))*np.exp(-t/.022)+.20*unit(n(120,800,4))*np.exp(-t/(.6*heavy))*np.clip(t/.08,0,1)
    return bp(x,38,9000-6500*far)
def dirt(seed,L=1.9,n=420):
    r=np.random.default_rng(seed); x=np.zeros(S(L+.2))
    for _ in range(n):
        a=min(L-.05,r.gamma(2.2,.26)); d=r.uniform(.004,.022); m=S(d*5); t=np.arange(m)/SR; hz=r.uniform(500,3800); c=bp(np.r_[r.standard_normal(m)],hz*.5,min(hz*1.8,9000))*np.exp(-t/d); i=S(a); x[i:i+m]+=c[:len(x)-i]*r.lognormal(-.3,.8)*(1.6 if hz<1100 else .8)
    return x
def out(name,x,lufs,loop=False,kb=48,o=.25):
    if loop: x=np.r_[x[-S(.35):],x,x[:S(.35)]]
    else: x=fade(x,.0005,o)
    m=pl.Meter(SR,block_size=min(.4,len(x)/SR*.9)); x=x*10**((lufs-m.integrated_loudness(x))/20); p=np.abs(x).max(); x=x*min(1,.75/p) if p<1.4 else np.tanh(x/p*3)*.75/np.tanh(3); sf.write(f'{OUT}/{name}.wav',x,SR); subprocess.run(['ffmpeg','-loglevel','fatal','-y','-i',f'{OUT}/{name}.wav','-ac','1','-ar','32000','-b:a',f'{kb}k',f'{OUT}/{name}.mp3'],check=True); os.remove(f'{OUT}/{name}.wav'); print(name,round(len(x)/SR,2),'s',round(float(m.integrated_loudness(x)),1),'LUFS peak',round(20*np.log10(np.abs(x).max()),1),os.path.getsize(f'{OUT}/{name}.mp3')//1024,'KB')
out('stone-hum',hum(),-20,True); out('stone-hit-1',hit(1),-15); out('stone-hit-2',hit(2,.9,.6),-19); out('stone-hit-3',hit(3,1.7),-13,o=.8); out('stone-dirt-1',dirt(5),-22); out('stone-dirt-2',dirt(6,1.6,260),-25)
