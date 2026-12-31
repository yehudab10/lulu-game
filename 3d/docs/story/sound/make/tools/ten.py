import sys,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear()
N='kam adl wom guy plaa peg win con gus feia'.split(); B='kamb adlb womb guyb plab pegb winb conb gusb feic'.split(); S={w:t for w,t in V.WHO.items() if t not in N+B and w!='tape'}
R={t:E(*sf.read(f'{M}/takes-five/say/{t}.flac')) for t in set(S.values())|set(N+B)}; print('      '+' '.join(n.rjust(5) for n in N))
for a in N: print(a.ljust(5),' '.join('%5.2f'%float(R[a]@R[b]) if a!=b else '    -' for b in N))
for a in N+B:
    q=sorted(((float(R[a]@R[t]),w) for w,t in S.items()),reverse=True)[:3]; o=sorted(((float(R[a]@R[b]),b) for b in N if b!=a and b!=a[:-1] and not(a=='plab' and b=='plaa')),reverse=True)[:2]; print(a.ljust(5),'season 1:',' '.join(f'{w} {x:.2f}' for x,w in q),'| zaidy %.2f bubbe %.2f lulu %.2f dina %.2f | the ten:'%tuple(float(R[a]@R[V.WHO[w]]) for w in('zaidy','bubbe','lulu','dina')),' '.join(f'{w} {x:.2f}' for x,w in o))
