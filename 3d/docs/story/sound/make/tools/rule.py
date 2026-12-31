# the rule for replacing a recording of season 1: the old one is an outlier among the same person's lines of about its length, and the new one isn't. Finished sound (mp3 against treated take). python rule.py [r1]
import sys,json,re,numpy as np,soundfile as sf,librosa; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); G0=sys.argv[1] if len(sys.argv)>1 else 'r'; sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); u=lambda e:e/np.linalg.norm(e); C=json.load(open('v1/scan.json')); Z=np.load('v1/emb.npz'); R=json.load(open('v1/versus.json')); L={l['key']:l for n in '123456' for l in V.lines(n)}; hd=json.load(open(M+'/takes/chosen/heard.json')); ref={}
hzof=lambda q:(hd.get(f"{q}.{L[q]['mark']}") or {}).get('hz') or 0
for k in dict.fromkeys(c['k'] for n,c in R.items() if n.startswith(G0)):
    w=C[k]['who']; s0=C[k]['secs']; P=sorted((q for q in C if q!=k and C[q]['who']==w and C[q]['hush']==C[k]['hush']),key=lambda q:abs(np.log(C[q]['secs']/s0)))[:40]
    if len(P)<12: print('   ',k,'too few lines of',w,'to compare'); continue
    G=np.stack([u(Z[q]) for q in P]); T=G.sum(0); ref.setdefault(w,u(E(*sf.read(f"{M}/takes-five/say/{V.WHO[w]}.flac")))); peer=np.array([float(g@u(T-g)) for g in G]); m=u(T); smp=G@ref[w]; hz=[hzof(q) for q in P if hzof(q)]; lo,hi=np.percentile(hz,[8,92])
    e=u(Z[k]); o=float(e@m); po=100*(peer<o).mean(); so=float(e@ref[w]); out=[]
    for n,c in sorted(((n,c) for n,c in R.items() if c['k']==k and '/' in n),key=lambda q:-q[1]['sc'])[:6]:
        x,sr=sf.read(c['f']); y=V.treat(x.astype(float),V.where(L[k])); y=np.pad(y,(0,max(0,12000-len(y)))); e=u(E(y,sr)); a=float(e@m); s=float(e@ref[w]); bad=[b for _,b in c['ends'] if b]
        ok=po<25 and 100*(peer<a).mean()>=45 and a>=o+.06 and s>=so-.06 and c['ok']>=(R[k+'.OLD']['ok'] or 1)-.02 and not bad and lo-5<=c['hz']<=hi+5 and abs(np.log(c['secs']/s0))<.26
        out.append(f"      {'YES' if ok else '   '} {n.split('.',1)[1]:18} among hers {a:.2f} ({100*(peer<a).mean():.0f}%) sample {s:.2f} {c['hz']} Hz {c['secs']} s {' '.join(bad)}")
    print('***' if po<25 else '   ',C[k]['beat'],k,f"OLD among hers {o:.2f} ({po:.0f}%) sample {so:.2f} {R[k+'.OLD']['hz']} Hz {s0} s | usual {lo:.0f} to {hi:.0f} Hz"); po<25 and print('\n'.join(out))
