import sys; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); sys.dont_write_bytecode=True
from importlib import import_module; import soundfile as sf,os
B=import_module('fun-bend'); os.makedirs('bent',exist_ok=True)
for a in sys.argv[1:]:
    f,p,t=a.split(','); x,sr=sf.read(f'takes/five/{f}.wav'); sf.write(f'bent/{f}-{p}-{t}.wav',B.world(x.astype('d'),sr,float(p),float(t)),sr)
