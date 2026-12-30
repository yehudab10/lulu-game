import sys,glob,os; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); sys.dont_write_bytecode=True; sys.argv=['x','cast5.json']
from importlib import import_module; import json
C=import_module('five-cast'); H=import_module('five-hear'); R=json.load(open('cast5.json')) if os.path.exists('cast5.json') else {}
for f in sorted(glob.glob('cast5/*.wav')):
    n=os.path.basename(f)[:-4]; w=n.rsplit('_',1)[0]
    if n in R: continue
    R[n]=H.hear(f,C.text(w).replace(' ... ',' '),w.startswith(('getz','bunim','man')) or w in('booth','man','getz','accordion')); json.dump(R,open('cast5.json','w'))
    r=R[n]; print(n.ljust(14),' '.join(f'{k} {r[k]}' for k in('ok','secs','pace','uneven','longest','hz','reach','mos','sig','conv','narr','synth','child','woman','man','sing','laugh')),'|',r['heard'],flush=True)
