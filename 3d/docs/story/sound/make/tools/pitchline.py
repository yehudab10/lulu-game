# how high, how loud, how much of a voice (periodic: 1 = sung, under .5 = whispered). python pitchline.py files…
import sys,numpy as np,librosa,pyworld as pw
for f in sys.argv[1:]:
    x,sr=librosa.load(f,sr=16000); x=x.astype(float); f0,t=pw.harvest(x,sr,f0_floor=80,f0_ceil=1100); r=np.sqrt(np.convolve(x**2,np.ones(320)/320,'same'))[(t*sr).astype(int).clip(0,len(x)-1)]; v=(f0>0)&(r>.08*r.max()); P=[np.correlate(q-q.mean(),q-q.mean(),'full')[len(q)+14:len(q)+200].max()/(((q-q.mean())**2).sum()+1e-9) for q in [x[i:i+640] for i in range(0,len(x)-640,320)] if (q**2).mean()>.1*(x**2).mean()]
    print(f.split('/')[-1],round(len(x)/sr,2),'s loud %.1f dB'%(20*np.log10(np.sqrt((x**2).mean()))),'periodic %.2f'%np.median(P),'pitch each 50 ms',' '.join('%d'%np.median(f0[i:i+10][v[i:i+10]]) if v[i:i+10].sum()>3 else '-' for i in range(0,len(f0),10)))
