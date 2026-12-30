import json,sys; sys.path.insert(0,'/home/user/w/voices/3d/docs/story/sound/make'); K=sys.argv[2].split(','); R=sys.argv[1]; sys.argv=['x']
from importlib import import_module; import soundfile as sf; V=import_module('five-voice'); E=import_module('five-end'); C=json.load(open(R)); L={l['key']:l for l in V.lines('')}
for k in K:
    for t,c in sorted(((t,c) for t,c in C.items() if c['k']==k),key=lambda q:-q[1]['sc'])[:12]:
        x,sr=sf.read(c['f']); print(t,c['own'],c['m'],c['hz'],c['secs'],[(g,b) for _,g,b in E.sentences(x,sr,L[k]['text'],L[k]['who'] in V.MEN)],c['heard'])
