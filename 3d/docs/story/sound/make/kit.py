"""Small tools for sound: cut, filter, place, a room of stone. 48 kHz, stereo out."""
import numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfiltfilt, sosfilt, fftconvolve
SR=48000
def load(p,a=0,b=None,mono=True):
    x,sr=sf.read(p,always_2d=True); x=x.mean(1); b=len(x)/sr if b is None else b; x=x[int(a*sr):int(b*sr)]
    return librosa.resample(x,orig_sr=sr,target_sr=SR) if sr!=SR else x
def bp(x,lo=None,hi=None,n=2):
    if lo: x=sosfiltfilt(butter(n,lo,'high',fs=SR,output='sos'),x)
    if hi: x=sosfiltfilt(butter(n,hi,'low',fs=SR,output='sos'),x)
    return x
def fade(x,i=.004,o=.03):
    x=x.copy(); i=min(int(i*SR),len(x)//2); o=min(int(o*SR),len(x)//2)
    if i: x[:i]*=np.sin(np.linspace(0,np.pi/2,i))**2
    if o: x[-o:]*=np.cos(np.linspace(0,np.pi/2,o))**2
    return x
def peak(x,db=0): return x/max(np.abs(x).max(),1e-9)*10**(db/20)
def speed(x,k): return np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x)
def onsets(x,gap=.2,th=.12):
    e=np.sqrt(np.convolve(x**2,np.ones(240)/240,'same')); m=e.max(); r=[]; i=0
    while i<len(e):
        if e[i]>th*m: r.append(i); i+=int(gap*SR)
        else: i+=48
    return r
def brown(n,rng): 
    w=rng.standard_normal(n); return bp(np.cumsum(w)/300,25,None)[:n]
def room(rt=.42,size=4.2,hi=3800,seed=3,dur=.9,pre=.004):
    """impulse of a small room, plaster over stone: a handful of early bounces, then a short tail whose top dies first"""
    rng=np.random.default_rng(seed); n=int(dur*SR); t=np.arange(n)/SR; out=[]
    for ch in range(2):
        tail=np.zeros(n)
        for lo,h,k in ((90,350,1.15),(350,1400,1.),(1400,3800,.72),(3800,9000,.4)):
            tail+=bp(rng.standard_normal(n),lo,min(h,hi*2.2))*np.exp(-6.91*t/(rt*k))*{90:.7,350:1,1400:.65,3800:.25}[lo]
        tail*=np.clip((t-.012)/.02,0,1)*.045
        for _ in range(9):
            d=pre+rng.uniform(.5,2.6)*size/343; i=int(d*SR); tail[i:i+3]+=rng.choice([-1,1])*.32*np.exp(-d*34)*np.array([.5,1,.5])
        out.append(bp(tail,70,hi*2))
    return np.stack(out,1)
def street(seed=8):
    """between two walls 3.5 m apart, open above: slaps that lose their top, no real tail"""
    rng=np.random.default_rng(seed); n=int(1.1*SR); o=np.zeros((n,2)); 
    for ch in range(2):
        for k in range(1,26):
            i=int((.0105*k+rng.uniform(0,.004))*SR); o[i:i+4,ch]+=rng.choice([-1,1])*.30*np.exp(-k*.17)*np.array([.3,.8,.8,.3])
        o[:,ch]+=bp(rng.standard_normal(n),120,1800)*np.exp(-6.91*np.arange(n)/SR/.8)*.010
        o[:,ch]=bp(o[:,ch],90,3200)
    return o
class Mix:
    def __init__(s,secs): s.n=int(secs*SR); s.b={}
    def bus(s,k): return s.b.setdefault(k,np.zeros((s.n,2)))
    def put(s,k,x,t,db=0,pan=0):
        """pan -1 … 1, constant power"""
        i=int(round(t*SR)); a=(pan+1)*np.pi/4; g=10**(db/20); st=np.stack([x*np.cos(a),x*np.sin(a)],1)*g*2**.5 if x.ndim==1 else x*g
        if i<0: st=st[-i:]; i=0
        m=min(len(st),s.n-i)
        if m>0: s.bus(k)[i:i+m]+=st[:m]
def wet(x,ir): return np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in (0,1)],1)
def curve(pts,n):
    """[[t, dB], …] → gain"""
    t,d=zip(*pts); return 10**(np.interp(np.arange(n)/SR,t,d)/20)[:,None]
