# do finalists fit the same person's other lines in the same scene? likeness and pitch, old against new. python neigh.py name,name…   (r1/key.mark~n)
import sys,json,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); N=sys.argv[1].split(','); sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); L={l['key']:l for n in '123456' for l in V.lines(n)}; C=json.load(open('v1/scan.json')); Z=np.load('v1/emb.npz'); R=json.load(open('v1/versus.json')); hd=json.load(open(M+'/takes/chosen/heard.json')); u=lambda e:e/np.linalg.norm(e)
for n in N:
    k=n.split('/')[1].split('.')[0]; O=[q for q in C if q!=k and C[q]['who']==C[k]['who'] and (C[q]["beat"]==C[k]["beat"] or len([1 for z in C if C[z]["who"]==C[k]["who"] and C[z]["beat"]==C[k]["beat"]])<3 and C[q]["ch"]==C[k]["ch"])]; G=np.stack([u(Z[q]) for q in O]); hz=[hd[f"{q}.{L[q]['mark']}"]['hz'] for q in O if f"{q}.{L[q]['mark']}" in hd]
    for t in (k+'.OLD',n):
        c=R[t]; x,sr=sf.read(c['f']); y=V.treat(x.astype(float),V.where(L[k])); s=G@u(E(np.pad(y,(0,max(0,12000-len(y)))),sr)); print(('new ' if '/' in t else 'OLD ')+t.ljust(28),'to the scene %.2f (weakest %.2f)'%(s.mean(),s.min()),c['hz'],'Hz, the scene',f'{min(hz):.0f} to {max(hz):.0f}, usually {np.median(hz):.0f}' if hz else '',c['secs'],'s')
