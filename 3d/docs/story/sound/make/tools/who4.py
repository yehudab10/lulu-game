import sys,glob,json,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); D=sys.argv[1:]; sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); u=lambda e:e/np.linalg.norm(e); from collections import defaultdict; Q=defaultdict(list); r=lambda t:u(E(*sf.read(f'{M}/takes-five/say/{t}.flac'))); O={w:r(V.WHO[w]) for w in('peg','connie','fein','lulu','ima','bubbe','marisol','adler','malka','winston','gus','kaminer')}; A={}
for d in D:
    for f in glob.glob(d+'/voices-*/p*.trial~*.wav'):
        v=f.split('/')[-1][3:7]; A.setdefault(v,r(v)); x,sr=sf.read(f); e=u(E(np.pad(x,(0,max(0,12000-len(x)))),sr)); Q[v].append([float(e@A[v])]+[float(e@O[w]) for w in O])
print('     n  own ',' '.join(w[:6].rjust(6) for w in O),' (middle of all takes; the three that matter most: peg, connie, fein)')
for v in sorted(Q): q=np.array(Q[v]); m=np.median(q,0); print(v,len(q),'%.2f '%m[0],' '.join('%6.2f'%a for a in m[1:]),'| own ahead of peg, connie, fein by at least %.2f in 9 of 10'%np.percentile(q[:,0]-q[:,1:4].max(1),10))
