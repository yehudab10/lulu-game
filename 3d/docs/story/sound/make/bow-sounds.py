# 6.3 (docs/next/home/yourturn.md): roar-twenty, about twenty people burst out laughing at once. Out of the game's own laughs (laugh-1…4: small groups, CC0; his-laugh-2, -3: one man).   python bow-sounds.py <out>   (lib/ in the working folder)
import sys,os,subprocess,numpy as np,soundfile as sf,librosa,scipy.signal as S
O=sys.argv[1]; os.makedirs(O,exist_ok=True); SR=32000; R=np.random.default_rng(63); s=lambda t:int(t*SR)
def lib(n):      # from where it's really going
    x,_=librosa.load(f'lib/{n}.mp3',sr=SR); e=np.sqrt(np.convolve(x**2,np.ones(640)/640,'same')); a=np.where(e>.35*e.max())[0][0]; x=x[max(0,a-160):]; return x/np.sqrt(np.mean(x[:s(.8)]**2))
fast=lambda x,k:np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x)
G=[lib(f'laugh-{i}') for i in(1,2,3,4)]; M=[lib(f'his-laugh-{i}') for i in(2,3)]; X=np.zeros((2,s(5.2)))
def put(x,at,g,pan):
    x=x.copy(); n=min(s(.006),len(x)); x[:n]*=np.linspace(0,1,n); m=s(.25); x[-m:]*=np.linspace(1,0,m); i=s(at); x=x[:X.shape[1]-i]
    for c,v in((0,np.cos((pan+1)*np.pi/4)),(1,np.sin((pan+1)*np.pi/4))): X[c,i:i+len(x)]+=x*g*v
for i in range(9): x=G[i%4]; k=R.uniform(.86,1.2); a=s(R.uniform(0,.5)) if i>3 else 0; put(fast(x[a:],k),R.uniform(0,.05),R.uniform(.7,1.),R.uniform(-.9,.9))      # all at once
for i in range(3): put(fast(M[i%2],[.93,1.12,1.3][i]),R.uniform(0,.07),.55,R.uniform(-.7,.7))      # two or three who stand out
for i in range(5): put(fast(G[(i*3+1)%4],R.uniform(.9,1.18)),R.uniform(.8,1.7),R.uniform(.45,.65),R.uniform(-.9,.9))      # it catches them once more
for i in range(3): put(fast(G[(i+2)%4],R.uniform(.92,1.15)),2.1+.35*i,.30-.06*i,R.uniform(-.8,.8))      # and runs out
x=X.mean(0); h=R.standard_normal(s(.5))*np.exp(-np.arange(s(.5))/SR*6.9/.5); h=S.sosfilt(S.butter(2,[300,4500],'band',fs=SR,output='sos'),h); h/=np.sqrt((h**2).sum()); x=x+.28*S.fftconvolve(x,h)[:len(x)]
t=np.arange(len(x))/SR; x*=np.where(t<1.6,1,np.exp(-(np.maximum(t,1.6)-1.6)/1.35)); x=S.sosfilt(S.butter(2,[180,9000],'band',fs=SR,output='sos'),x); p=np.percentile(abs(x[:s(1.5)]),99.7); x=np.tanh(x/p*1.05); x*=10**(-3/20)/abs(x).max(); e=s(4.5); x=x[:e]; x[-s(.5):]*=np.linspace(1,0,s(.5))**2
sf.write('br.wav',x,SR); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','br.wav','-ac','1','-b:a','64k',f'{O}/roar-twenty.mp3'],check=True); print('roar-twenty',round(len(x)/SR,2),'s')
