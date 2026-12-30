import sys,os,glob,json; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); sys.dont_write_bytecode=True
from importlib import import_module
C=import_module('five-cast'); a=[f'{f}='+' '.join(C.TXT.get(w) or C.TXT[w[:-1]]) for f in sys.argv[1:] for w in [os.path.basename(f).rsplit('_',1)[0]]]
sys.argv=['five-hear.py','five-hear.json']+a; exec(open('/home/user/story-sound/3d/docs/story/sound/make/five-hear.py').read().replace('os.path.abspath(__file__)',"'/home/user/story-sound/3d/docs/story/sound/make/x'"))
