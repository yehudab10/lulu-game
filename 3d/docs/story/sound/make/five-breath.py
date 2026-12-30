"""Zaidy at the door (itsmendel6), out of breath: the machine only breathes when told to say "hah", and says it like a word. Those two lose their voice here (WORLD: no pitch, only noise) and get longer and softer; his words stay as they were."""
import numpy as np,soundfile as sf,pyworld as pw
from scipy.signal import butter,sosfiltfilt
import os; H_=os.path.dirname(os.path.abspath(__file__))
x,sr=sf.read(H_+'/takes/chapter6/gh22-voices-3-itsmendel6.7a1a8r+1~4.flac'); x=x.astype(float); H=[(1.02,1.42),(3.0,3.42)]; peak=np.sqrt((x[int(.05*sr):int(.55*sr)]**2).mean())
def breath(a,b,db,long):
    c=x[int(a*sr):int(b*sr)].copy(); f0,t=pw.harvest(c,sr,f0_floor=60,f0_ceil=300); sp=pw.cheaptrick(c,np.where(f0>0,f0,95.),t,sr); k=np.clip(np.linspace(0,len(sp)-1,int(len(sp)*long)),0,len(sp)-1).astype(int); sp=sp[k].copy(order='C'); y=pw.synthesize(np.zeros(len(sp)),sp,np.ones_like(sp),sr); y=sosfiltfilt(butter(2,[350,6500],'band',fs=sr,output='sos'),y); m=len(y); e=np.ones(m); u,v=int(.05*sr),int(.22*sr); e[:u]=np.sin(np.linspace(0,np.pi/2,u))**2; e[-v:]=np.cos(np.linspace(0,np.pi/2,v))**2; y*=e; return y*peak*10**(db/20)/np.sqrt((y**2).mean())
g=lambda s:np.zeros(int(s*sr)); w=lambda a,b:(lambda c:(c.__setitem__(slice(0,240),c[:240]*np.linspace(0,1,240)),c.__setitem__(slice(-480,None),c[-480:]*np.linspace(1,0,480)),c)[-1])(x[int(a*sr):int(b*sr)].copy())
y=np.r_[w(0,.72),g(.10),breath(*H[0],-13,1.55),g(.30),w(1.90,2.70),g(.12),breath(*H[1],-13,1.45),g(.28),w(3.80,len(x)/sr)]
sf.write(H_+'/takes-five/shouts/itsmendel6.flac',y/max(1,abs(y).max()/.95),sr); print(round(len(y)/sr,2),'s; whole take was',round(len(x)/sr,2))
