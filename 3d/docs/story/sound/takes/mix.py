import numpy as np
S=48000; talk=np.fromfile("talk.raw",dtype="f4"); th=np.fromfile("theme.raw",dtype="f4"); N=int(41.5*S)
mo=np.fromfile("mose.raw",dtype="f4")
L=[(mo,0,1.05,7.35),(talk,2.05,2.95,9.7),(mo,3.25,4.15,11.8),(talk,6.8,7.95,14.4),(mo,6.4,7.6,16.4),(talk,11.35,12.0,19.0),(mo,9.4,10.65,20.7),(mo,13.8,15.85,26.1),(mo,18.5,20.2,29.1),(mo,24.1,25.25,32.3),(mo,28.0,29.0,33.8)]
v=np.zeros(N,"f4")
def fade(x,i,o):
    x=x.copy(); i=int(i*S); o=int(o*S); x[:i]*=np.linspace(0,1,i); x[-o:]*=np.linspace(1,0,o); return x
for src,a,b,t in L:
    x=fade(src[int(a*S):int(b*S)],.03,.09); q=x[abs(x)>.03]; x=x*min(3,.11/np.sqrt((q**2).mean())); p=int(t*S); v[p:p+len(x)]+=x
rng=np.random.default_rng(4); n=int(.38*S); ir=rng.standard_normal(n)*np.exp(-np.arange(n)/S/.075); ir=np.convolve(ir,np.ones(9)/9,"same"); ir/=np.sqrt((ir**2).sum())
F=np.fft; m=2**22; wet=F.irfft(F.rfft(v,m)*F.rfft(ir,m),m)[:N]
mus=np.zeros(N); a=fade(th[:int(7.2*S)],.3,2.4); mus[:len(a)]+=a*.42; b=fade(th[:int(6.3*S)],.1,2.6); p=int(35.1*S); mus[p:p+len(b)]+=b*.38
w=np.cumsum(rng.standard_normal(N)); k=S//30; w=w-np.convolve(w,np.ones(k)/k,"same"); w/=w.std(); bed=fade(w*.0035,1,2)
o=v*.8+wet*.17+mus+bed; o*=min(1,.85/abs(o).max()); o.astype("f4").tofile("mix.raw")
