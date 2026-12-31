import sys,glob,json,numpy as np,soundfile as sf; from plain import plain; from collections import defaultdict
Q=defaultdict(list)
for D in sys.argv[1:]:
    for h in glob.glob(D+'/voices-*/heard.json'):
        for t,r in json.load(open(h)).items():
            if '.trial' in t and t[0]=='p': x,sr=sf.read(h.replace('heard.json',t+'.wav')); p=plain(x,sr,r['heard']); p and Q[r['voice'],t[:3]].append(p)
K=('hz','mel','peak','lean','rate','pause','hnr','secs'); md=lambda q,k:np.median([p[k] for p in q])
for v in sorted({v for v,_ in Q}):
    q=[p for (w,_),z in Q.items() if w==v for p in z]; print(v,'all  ',' '.join(f'{k} {md(q,k):.1f}' for k in K))
    for (w,l),z in sorted(Q.items()):
        if w==v: print('    ',l,' '.join(f'{k} {md(z,k):.1f}' for k in K))
