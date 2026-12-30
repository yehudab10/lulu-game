# where in the CC0 recordings are the short clean laughs
import sys,numpy as np,librosa; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); from importlib import import_module; K=import_module('fun-kind')
for f in sys.argv[1:]:
    y,_=librosa.load(f'cc0/{f}.wav',sr=16000,duration=14); e=librosa.feature.rms(y=y,frame_length=800,hop_length=160)[0]; d=20*np.log10(e+1e-6); on=d>d.max()-26; S=[]; a=None; gap=0
    for i,v in enumerate(on):
        if v: a=i if a is None else a; gap=0
        elif a is not None:
            gap+=1
            if gap>22: S.append((a,i-gap)); a=None
    if a is not None: S.append((a,len(on)))
    fl=np.percentile(d,5)-d.max()
    for a,b in S:
        a,b=a/100,b/100
        while b-a>.35:
            c=min(b,a+1.8); s=y[int(a*16000):int(c*16000)]; k=K.kind(np.pad(s,(0,max(0,16000-len(s))))); st,bu,h=K.steady(s); print(f,'%.2f-%.2f'%(a,c),'laugh %.2f sing %.2f speech %.2f cry %.2f'%(k['laugh'],k['sing'],k['speech'],k['cry']),'%d Hz steady %.2f floor %d dB'%(h,st,fl),flush=True); a=c
