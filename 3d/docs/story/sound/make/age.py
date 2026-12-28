"""The same person, younger or older: pitch and vocal tract each by a factor (WORLD vocoder; its artefacts go away when the line model speaks in that voice).   python age.py in.wav out.wav pitch tract"""
import sys,numpy as np,soundfile as sf,pyworld as pw
x,sr=sf.read(sys.argv[1]); x=(x if x.ndim==1 else x.mean(1)).astype('d'); p,k=map(float,sys.argv[3:5])
f0,t=pw.harvest(x,sr,f0_floor=60,f0_ceil=650); sp=pw.cheaptrick(x,f0,t,sr); ap=pw.d4c(x,f0,t,sr); n=sp.shape[1]; q=np.minimum(np.arange(n)/k,n-1)
w=lambda S: np.exp(np.stack([np.interp(q,np.arange(n),r) for r in np.log(np.maximum(S,1e-16))])); y=pw.synthesize(f0*p,w(sp).copy(order='C'),np.clip(w(ap),0,1).copy(order='C'),sr); sf.write(sys.argv[2],y/np.abs(y).max()*min(.8,np.abs(x).max()),sr)
