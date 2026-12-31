import sys,numpy as np,soundfile as sf,librosa,scipy.signal as S; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); a=sys.argv[1:]; sys.argv=['x']
from importlib import import_module; V=import_module('five-voice')
for f in a:
    x,sr=librosa.load(f,sr=V.SR); y=x if f.endswith('mp3') else V.treat(x.astype(float),'car',-15.5); X=S.welch(y,V.SR,nperseg=1024); fr,P=X; b=lambda p,q:P[(fr>=p)&(fr<q)].sum(); n=int(.05*V.SR); print(f.split('/')[-1],'LUFS %.1f'%V.loud(y),'loudest 50 ms %.1f dB'%(20*np.log10(np.sqrt(np.convolve(y**2,np.ones(n)/n,'same').max()))),'effort (1–4k against 200–1000) %.1f dB'%(10*np.log10(b(1000,4000)/b(200,1000))),'raw peak %.2f'%abs(x).max())
