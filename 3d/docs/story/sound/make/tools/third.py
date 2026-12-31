# old against new by three rulers, on the finished mp3s: her voice sample, lines of the same length, lines of the same scene. python third.py key,key
import sys,json,numpy as np,soundfile as sf,librosa; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); K=sys.argv[1].split(','); sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); u=lambda e:e/np.linalg.norm(e); C=json.load(open('v1/scan.json')); Z=np.load('v1/emb.npz'); L={l['key']:l for n in '123456' for l in V.lines(n)}
r=lambda f:u(E(*sf.read(f))); REF={w:r(f"{M}/takes-five/say/{t}.flac") for w,t in V.WHO.items() if any(C[k]['who']==w for k in C)}
for k in K:
    w=C[k]['who']; P=[q for q in C if q!=k and C[q]['who']==w and not C[q]['hush']]; s=np.array([C[q]['secs'] for q in P]); G=np.stack([u(Z[q]) for q in P])
    for n,f in (('OLD',f'v1/before/{k}.mp3'),('new',V.mp3(L[k]))):
        x,sr=librosa.load(f,sr=24000); e=u(E(np.pad(x,(0,max(0,12000-len(x)))),sr)); near=np.exp(-np.abs(np.log(s/(len(x)/sr)))/.45); a={v:float(e@REF[v]) for v in REF}; own=a.pop(w); o=max(a,key=a.get); g=G@e; sc=[i for i,q in enumerate(P) if C[q]['beat']==C[k]['beat']]
        print(k.ljust(12),n,f'sample {own:.2f} (next {o} {a[o]:.2f})  each of her lines {g.mean():.2f}  same length {float(e@u((G*near[:,None]).sum(0))):.2f}  the scene {g[sc].mean():.2f}  {len(x)/sr:.2f} s')
