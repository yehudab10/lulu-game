import sys,glob,os,numpy as np,soundfile as sf,torch; torch.set_num_threads(2); sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); sys.dont_write_bytecode=True
from importlib import import_module
FS=import_module('fun-say'); E=FS.ear()
def e(f): x,sr=sf.read(f); x=x if x.ndim==1 else x.mean(1); return E(x,sr),FS.tone(x[:12*sr],sr,'father' if any(q in f for q in('leib','zaid','bath')) else 'her')
F=sys.argv[1:]; V=[e(f) for f in F]
for f,(a,p) in zip(F,V): print(os.path.basename(f)[:12].ljust(12),'%3d Hz ±%.1f'%p,' '.join('%.2f'%(a@b[0]) for b in V))
