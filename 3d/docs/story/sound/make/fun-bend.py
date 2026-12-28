"""What the voice model can't do by itself, done to a finished line.   python fun-bend.py full|yell|mother|far in.wav out.wav
full   = mouth full: the throat longer, the top gone, consonants blunt      yell = a line already spoken loud gets the harder tone and evenness of a shout
mother = a boy imitating his mother: high and thin, still he                  far  = from across the courtyard, after a splash"""
import sys,os,numpy as np,soundfile as sf,pyworld as pw; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scipy.signal import butter,sosfiltfilt
def f(x,sr,lo=None,hi=None,n=2):
    if lo: x=sosfiltfilt(butter(n,lo,'high',fs=sr,output='sos'),x)
    if hi: x=sosfiltfilt(butter(n,hi,'low',fs=sr,output='sos'),x)
    return x
def world(x,sr,pitch=1.,tract=1.,lift=0.):      # lift: more swing around the middle pitch
    f0,t=pw.harvest(x,sr,f0_floor=60,f0_ceil=700); sp=pw.cheaptrick(x,f0,t,sr); ap=pw.d4c(x,f0,t,sr); n=sp.shape[1]; q=np.minimum(np.arange(n)/tract,n-1); w=lambda S:np.exp(np.stack([np.interp(q,np.arange(n),r) for r in np.log(np.maximum(S,1e-16))]))
    v=f0>0; m=np.median(f0[v]) if v.any() else 1; g=np.where(v,m*(np.maximum(f0,1)/m)**(1+lift),0); return pw.synthesize(g*pitch,w(sp).copy(order='C'),np.clip(w(ap),0,1).copy(order='C'),sr)[:len(x)]
def scream(x,sr,pitch,top,long=1.9):      # a name yelled across a yard: the last syllable drawn out, up and then down again; `pitch` = middle in Hz, `top` = half steps at the highest point
    x=x.astype('d'); f0,t=pw.harvest(x,sr,f0_floor=100,f0_ceil=700); sp=pw.cheaptrick(x,f0,t,sr); ap=pw.d4c(x,f0,t,sr); v=np.where(f0>0)[0]; a,b=v[0],v[-1]; k=a+int((b-a)*.55); n=len(f0)
    old=np.concatenate([np.arange(0,k),np.linspace(k,b-(b-k)*.25,int((b-k)*.75*long)),np.arange(int(b-(b-k)*.25),n)]); i=np.clip(np.round(old).astype(int),0,n-1); m=np.linspace(0,1,len(i)); c=pitch*2**((top*np.sin(np.pi*np.clip(m*1.15,0,1))**1.0-1.5+.25*np.sin(2*np.pi*5.5*np.arange(len(i))*.005)*0)/12)
    g=np.where(f0[i]>0,c,0); y=pw.synthesize(g,sp[i].copy(order='C'),ap[i].copy(order='C'),sr); return press(y,sr,2.6)
def press(x,sr,k=3):      # louder in the middle, even, like somebody shouting
    e=np.sqrt(np.convolve(x**2,np.ones(int(.02*sr))/int(.02*sr),'same'))+1e-4; y=x*(e/e.max())**(1/k-1); return np.where(e>e.max()*.02,y,x)
def bend(how,x,sr):
    x=x.astype('d')
    if how=='full': y=world(x,sr,1.,.88); return f(y,sr,None,1500,1)*.8+f(y,sr,None,700,2)*.5
    if how=='yell': y=press(x,sr); return y+.9*f(y,sr,1200,4200,1)
    if how=='mother': return press(world(x,sr,1.45,1.10,.3),sr)
    if how=='far': from voice import street; from scipy.signal import fftconvolve; import librosa; i=librosa.resample(street(5)[:,0],orig_sr=48000,target_sr=sr); y=press(x,sr); y=np.concatenate([y,np.zeros(sr//2)]); return f(y*.6+fftconvolve(y,i)[:len(y)]*.9,sr,250,3500,1)
if __name__=='__main__': x,sr=sf.read(sys.argv[2]); y=bend(sys.argv[1],x,sr); sf.write(sys.argv[3],y/np.abs(y).max()*.8,sr)
