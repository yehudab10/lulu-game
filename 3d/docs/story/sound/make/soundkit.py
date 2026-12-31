# what turn-sounds.py (and later chapters) build with: files the game has (lib/ in the working folder), struck things, rooms, and writing the mp3. 32 kHz, mono. For a phone's speaker: what matters lies above 250 Hz.
import os,subprocess,numpy as np,soundfile as sf,librosa,scipy.signal as S
SR=32000; R=np.random.default_rng(6); O='out'; s=lambda t:int(round(t*SR)); PAD=.35
def lib(n,raw=False):
    x,sr=sf.read(f'lib/{n}.mp3'); x=x if x.ndim==1 else x.mean(1); x=x if sr==SR else librosa.resample(x,orig_sr=sr,target_sr=SR); on=np.where(abs(x)>abs(x).max()*.03)[0]; return x if raw else x[max(0,on[0]-16):on[-1]]/abs(x).max()
def pitch(x,k): return np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x)      # k times as high, and as short
def cut(x,a,b,i=.004,o=.03): y=x[s(a):s(b)].copy(); n,m=min(s(i),len(y)),min(s(o),len(y)); y[:n]*=np.linspace(0,1,n); y[len(y)-m:]*=np.linspace(1,0,m); return y
def put(X,y,at,g=1.):
    i=s(at)
    if 0<=i<len(X): y=y[:len(X)-i]; X[i:i+len(y)]+=y*g
def ring_put(X,y,at,g=1.): np.add.at(X,(np.arange(len(y))+s(at))%len(X),y*g)      # onto a circle: what runs out at the end comes in at the beginning
band=lambda x,a,b,o=2:S.sosfilt(S.butter(o,[a,min(b,SR*.49)],'band',fs=SR,output='sos'),x); low=lambda x,b,o=2:S.sosfilt(S.butter(o,b,fs=SR,output='sos'),x); high=lambda x,a,o=2:S.sosfilt(S.butter(o,a,'high',fs=SR,output='sos'),x)
def ring(F,D,G,t):      # something struck: its tones, how long each lasts (s, to 1/e), how loud
    T=np.arange(s(t))/SR; x=sum(g*np.sin(2*np.pi*f*T+R.uniform(0,6.28))*np.exp(-T/d) for f,d,g in zip(F,D,G) if f<SR*.45); a=s(.0006); x[:a]*=np.linspace(0,1,a); return x
def click(d,a,b): return band(R.standard_normal(s(.06))*np.exp(-np.arange(s(.06))/SR/d),a,b)
def hiss(t,a,b,shape): n=s(t); return band(R.standard_normal(n),a,b)*shape(np.linspace(0,1,n))
def room(x,t,wet,a,b,pre=.004,seed=3):
    n=s(t); r=np.random.default_rng(seed); h=band(r.standard_normal(n)*np.exp(-np.arange(n)/SR*6.9/t),a,b); h/=np.sqrt((h**2).sum()); z=np.r_[x,np.zeros(n)]; y=S.fftconvolve(z,h)[:len(z)]; k=s(pre); z[k:]+=wet*y[:len(z)-k]; return z
norm=lambda x:x/abs(x).max()
def write(n,x,kb):
    sf.write('sk.wav',x,SR); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','sk.wav','-ac','1','-b:a',f'{kb}k',f'{O}/{n}.mp3'],check=True); print(n.ljust(20),'%.2f s'%(len(x)/SR),os.path.getsize(f'{O}/{n}.mp3')//1024,'KB',flush=True)
def out(n,x,peak,end=.02,kb=56,to=None):
    x=x*10**(peak/20)/(to or abs(x).max()); on=np.where(abs(x)>10**(-66/20))[0]; x=x[:on[-1]+1]; e=s(end); x[-e:]*=np.linspace(1,0,e)**2; write(n,x,kb)
def loop(n,x,peak,kb=56,to=None): x=x*10**(peak/20)/(to or abs(x).max()); p=s(PAD); write(n,np.r_[x[-p:],x,x[:p]],kb); print('   LOOPS:',len(x)/SR)      # (x: a whole circle; the game wants a bit of itself before and behind it)
def main(T,argv):      # T: name → what makes it
    global O; O=argv[1]; os.makedirs(O,exist_ok=True)
    for n,f in T.items():
        if len(argv)<3 or n in argv[2:]: R.bit_generator.state=np.random.default_rng(sum(ord(c)*31**i for i,c in enumerate(n))%2**31).bit_generator.state; f()      # (every sound its own chance, the same each time)
