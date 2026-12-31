# sentence ends after the place's sound is on: python tail.py h2 key 'glob' …
import sys,glob,os,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); ch,k,G=sys.argv[1],sys.argv[2],sys.argv[3:]; sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E5=import_module('five-end'); l={q['key']:q for q in V.lines(ch)}[k]
for f in sorted(sum((glob.glob(g) for g in G),[])):
    x,sr=sf.read(f); y=V.treat(x.astype(float),V.where(l)); print(f[-46:-4].ljust(44),'dry',[(g,b) for _,g,b in E5.sentences(x.astype(float),sr,l['text'],l['who'] in V.MEN)],'finished',[(g,b) for _,g,b in E5.sentences(y,sr,l['text'],l['who'] in V.MEN)])
