import sys,soundfile as sf,numpy as np; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); from importlib import import_module; P=import_module('fun-pack')
for n in sys.argv[1:]:
    j=dict(name=n,voice=n.split('_')[1],text='x',shout=n[0] in 'L'); x=P.ready(f'out/fun/{n}.wav',j,'home'); sf.write(f'out/bent/{n}-yard.wav',x,48000); print(n,len(x)/48000)
