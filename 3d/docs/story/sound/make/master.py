"""Loud enough for a phone: -18 LUFS, no peak over -2 dB (a limiter that looks 5 ms ahead).  python master.py in.wav out.wav"""
import sys,numpy as np,soundfile as sf,pyloudnorm as pl
from scipy.ndimage import maximum_filter1d,uniform_filter1d
def limit(x,top=-2.2,sr=48000):
    t=10**(top/20); p=np.abs(x) if x.ndim==1 else np.abs(x).max(1); w=int(.010*sr)|1; g=np.minimum(1,t/np.maximum(maximum_filter1d(p,w),1e-9)); g=uniform_filter1d(g,w); r=g.copy(); k=np.exp(-1/(.12*sr))
    for i in range(1,len(r)): r[i]=min(g[i],r[i-1]*k+g[i]*(1-k))
    return x*(r if x.ndim==1 else r[:,None])
def master(x,lufs=-18.,sr=48000):
    for _ in range(3): x=limit(x*10**((lufs-pl.Meter(sr).integrated_loudness(x))/20),sr=sr)
    return x
if __name__=='__main__': x,sr=sf.read(sys.argv[1]); y=master(x,sr=sr); sf.write(sys.argv[2],y,sr,subtype='PCM_24'); print('%.1f LUFS, peak %.1f dB'%(pl.Meter(sr).integrated_loudness(y),20*np.log10(np.abs(y).max())))
