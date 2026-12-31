import sys,numpy as np,librosa,scipy.signal as S; sys.path.insert(0,'/home/user/w/voices/3d/docs/story/sound/make'); a=sys.argv; UPV=float(a[1]); sys.argv=['x']; from importlib import import_module; V=import_module('five-voice'); SR=48000; R=np.random.default_rng(1)
def tone(X,at,f,d,ty,v,to=0,when=0):
    t=np.arange(int((d+.03)*SR))/SR; q=np.minimum(t/d,1); fr=f*(to/f)**q if to else np.full(len(t),f); ph=np.cumsum(fr)/SR; w={'sine':np.sin(2*np.pi*ph),'triangle':2*abs(2*((ph+.25)%1)-1)-1,'sawtooth':2*((ph+.5)%1)-1}[ty]
    g=np.where(t<.008,v*t/.008,v*(1e-4/v)**np.clip((t-.008)/(d-.008),0,1)); i=int((at+when)*SR); X[i:i+len(t)]+=(w*g)[:len(X)-i]
def noise(X,at,d,v,f,when=0):
    n=int(d*SR); x=R.uniform(-1,1,n)*(1-np.arange(n)/n); w=2*np.pi*f/SR; al=np.sin(w)/1.6; b=[al,0,-al]; A=[1+al,-2*np.cos(w),1-al]; i=int((at+when)*SR); y=S.lfilter(b,A,x)*v; X[i:i+n]+=y[:len(X)-i]
hi=lambda x:S.sosfilt(S.butter(3,350,'high',fs=SR,output='sos'),x)
def creak(s,k=1.,L=3.,ty='sawtooth'):
    X=np.zeros(int(L*SR)); t=0
    while t<L-.1: tone(X,t,120+170*s,.05,ty,(.012+.02*s)*k,135+190*s); t+=max(1/60,np.ceil((.11-.05*s)*60)/60)
    return X
n50=int(.05*SR); st=lambda x:20*np.log10(np.sqrt(np.convolve(x**2,np.ones(n50)/n50,'same').max())+1e-9); l=lambda x:V.loud(librosa.resample(x,orig_sr=SR,target_sr=V.SR)); say=lambda n,x:print(n.ljust(34),'LUFS %.1f'%l(x),'| loudest 50 ms %.1f'%st(x),'| on a phone %.1f / %.1f'%(l(hi(x)),st(hi(x))))
for s in(.25,.6,1.): say(f'creak, strain {s}',creak(s))
def tight(a=1.):
    X=np.zeros(int(1.2*SR)); noise(X,.05,.10+.10*(1-a),.24,2400-900*a); tone(X,.05,260,.12,'sawtooth',.03,700+500*a)
    for f in(120+60*a,): tone(X,.05,f,.16,'sine',.24,f*.55); noise(X,.05,.05,.24,700)
    tone(X,.05,784,.5,'triangle',.05,0,.12); tone(X,.05,1175,.6,'triangle',.04,0,.20); return X
say('tight',tight())
for f in a[2:]: x,_=librosa.load(f,sr=SR); say('Lulu: '+f.split('/')[-1],x*UPV)
