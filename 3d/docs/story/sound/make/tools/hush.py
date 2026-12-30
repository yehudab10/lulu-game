# a voice held back: breath for most of the voice (WORLD), b = how much breath, v = how much voice stays; the effort goes out of it too (less of the strong low harmonics)
import sys,numpy as np,soundfile as sf,pyworld as pw
def hush(x,sr,b=.85,v=.28,lift=1.):
    x=x.astype('d'); f0,t=pw.harvest(x,sr,f0_floor=60,f0_ceil=650); sp=pw.cheaptrick(x,f0,t,sr); ap=pw.d4c(x,f0,t,sr); y=pw.synthesize(np.zeros_like(f0),sp,np.ones_like(ap),sr)[:len(x)]; z=pw.synthesize(f0*lift,sp,np.clip(ap+.25,0,1),sr)[:len(x)]; n=min(len(y),len(z)); y,z=y[:n],z[:n]; y=np.concatenate([[0],np.diff(y)])*.8+y*.6; y*=np.sqrt((z**2).mean()/max((y**2).mean(),1e-9)); return b*y+v*z
if __name__=='__main__':
    x,sr=sf.read(sys.argv[1]); y=hush(x,sr,*map(float,sys.argv[3:])); sf.write(sys.argv[2],y/abs(y).max()*.6,sr)
