import sys,itertools,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); u=lambda e:e/np.linalg.norm(e)
S='booth accordion bagelman radio bride aunt malka getz mendel bubby'.split(); B={}
for n in ['guy','woman']+S:
    x,sr=sf.read(f"{M}/takes-five/say/{V.WHO[n]}.flac"); B[n]=u(E(V.treat(x.astype(float),'phone'),sr))
R=[]
for c in itertools.combinations(S,4):
    g=['guy','woman',*c]; q=sorted(((float(B[a]@B[b]),a,b) for a,b in itertools.combinations(g,2)),reverse=True); R.append((q[0][0],sum(max(0,v-.35) for v,*_ in q),c,[(round(v,2),a,b) for v,a,b in q[:4]]))
for r in sorted(R,key=lambda r:(round(r[1],2),r[0]))[:10]: print('%.2f over %.2f'%r[:2],*r[2:])
