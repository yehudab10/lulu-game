# likeness of finished or trial files to one another with the telephone's sound on. python pairs.py name=file …
import sys,numpy as np,soundfile as sf; A=[a.split('=') for a in sys.argv[1:]]; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); B={}
for n,f in A: x,sr=sf.read(f); y=V.treat(x.astype(float),'phone'); e=E(np.pad(y,(0,max(0,12000-len(y)))),sr); B[n]=e/np.linalg.norm(e)
print(' '*10,' '.join(n[:6].rjust(6) for n in B))
for a in B: print(a.ljust(10),' '.join('     -' if a==b else '%6.2f'%float(B[a]@B[b]) for b in B))
