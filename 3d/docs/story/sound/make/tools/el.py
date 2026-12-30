import sys,json,numpy as np,soundfile as sf; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); from importlib import import_module; F=import_module('fun-say'); S=import_module('fun-same'); E=F.ear()
R=json.load(open('same.json')); 
for r in R.values():
    if r['voice']=='elazar' and r['kind']=='game': print(r['hz'],r['lo'],r['hi'],r['secs'],r['text'])
k=F.known('elazar'); print('range',k[1:])
import glob
for f in ['takes/je/elazar_12.wav','takes/v2m/elazar_lively.wav','takes/v2m/elazar_quiet.wav']+sorted(glob.glob('out/lines/elazar*.wav')): x,sr=sf.read(f); q=S.facts(x,sr,E); print(f,q['hz'],q['lo'],q['hi'],q['secs'],'like %.2f'%(np.array(q['e'])@k[0]))
