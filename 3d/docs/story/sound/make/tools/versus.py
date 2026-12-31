# season 1 again: every new take against the recording that's in the game, both treated as the game plays them. python versus.py v1/r1[,v1/r2] [key,key] [top]
import sys,json,glob,os,re,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); D=sys.argv[1].split(','); KK=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None; top=int(sys.argv[3]) if len(sys.argv)>3 else 4; sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); E5=import_module('five-end'); C=json.load(open('v1/scan.json')); Z=np.load('v1/emb.npz'); K=list(C); X=np.stack([Z[k]/np.linalg.norm(Z[k]) for k in K]); W=np.array([C[k]['who']+('~' if C[k]['hush'] else '') for k in K]); S=np.array([C[k]['secs'] for k in K]); L={l['key']:l for n in '123456' for l in V.lines(n)}
P='v1/versus.json'; R=json.load(open(P)) if os.path.exists(P) else {}
def likes(k,e,secs):      # own and nearest other, against everybody's finished lines of about this length
    near=np.exp(-np.abs(np.log(S/secs))/.45); near[K.index(k)]=0; me=W[K.index(k)]; q={}
    for w in set(W):
        j=W==w
        if j.sum()<4 or not near[j].sum(): continue
        c=(X[j]*near[j][:,None]).sum(0); q[w]=float(e@c/np.linalg.norm(c))
    own=q.pop(me,0); r={w:v for w,v in q.items() if w.rstrip('~')!=me.rstrip('~')}; o=max(r,key=r.get); return round(own,2),o,round(r[o],2)
def edge(x,sr):
    e=20*np.log10(np.sqrt(np.convolve(x**2,np.ones(int(.005*sr))/int(.005*sr),'same'))+1e-7); e-=e.max(); n=int(.01*sr); return round(float(e[:n].max()),1),round(float(e[-n:].max()),1)
def look(k,x,sr,ok,hz,sw,pace,heard):
    l=L[k]; y=V.treat(x.astype(float),V.where(l)); e=E(np.pad(y,(0,max(0,12000-len(y)))),sr); e=e/np.linalg.norm(e); secs=len(y)/sr; own,o,on=likes(k,e,secs)
    try: en=[(g,b) for _,g,b in E5.sentences(x.astype(float),sr,l['text'],l['who'] in V.MEN)]
    except Exception as z: en=[(None,'')]
    bad=[b for g,b in en if b]; off=abs(np.log(secs/C[k]['secs']))
    return dict(k=k,own=own,o=o,on=on,m=round(own-on,2),secs=round(secs,2),ok=ok,hz=hz,sw=sw,pace=pace,heard=heard,edge=edge(x,sr),ends=en,sc=round(own+.6*(own-on)+1.2*(ok or 0)-.1*len(bad)-.15*abs(np.log(max(pace or .85,.05)/.85))-.4*max(0,off-.12)-(.3 if max(edge(x,sr))>-25 else 0),3))
hd=json.load(open(M+'/takes/chosen/heard.json'))
def old(k):
    t=f"{k}.{L[k]['mark']}"; f=f'{M}/takes/chosen/{t}.flac'; f=f if os.path.exists(f) else f"{M}/takes-five/shouts/{k}.flac"
    if k+'.OLD' not in R: h=hd.get(t,{}); x,sr=sf.read(f); R[k+'.OLD']={**look(k,x,sr,h.get('ok',1.),h.get('hz'),h.get('swing'),h.get('pace'),h.get('heard')),'f':f}
for g in D:
    for d in sorted(glob.glob(g+'/voices-*')+glob.glob(g+'/voices-*/cut')):
        if not os.path.exists(d+'/heard.json'): continue
        for t,r in json.load(open(d+'/heard.json')).items():
            k=t.split('.')[0]; n=f'{g[-2:]}/{t}'
            if n in R or KK and k not in KK or r['ok']<.8 or not os.path.exists(f'{d}/{t}.wav') or r.get('part') and not d.endswith('cut'): continue
            x,sr=sf.read(f'{d}/{t}.wav')
            if abs(x).max()<.01: continue
            old(k)
            try: R[n]={**look(k,x,sr,r['ok'],r['hz'],r['swing'],r['pace'],r['heard']),'f':f'{d}/{t}.wav'}
            except IndexError: continue
json.dump(R,open(P,'w'),ensure_ascii=False)
for k in KK or [k for k in K if k+'.OLD' in R]:
    if k+'.OLD' not in R: continue
    f=lambda n,c:f"{re.sub('^[^/]*/[^.]*[.]','',n) if '/' in n else 'OLD':18} {c['sc']:.2f} own {c['own']} {c['m']:+.2f} {c['o']} ok {c['ok']} {c['hz']} Hz {c['secs']} s sw {c['sw']} edge {c['edge']} | {c['heard']} | "+' '.join('%s%s'%(e and '%.0f/%.0f'%tuple(e),' '+b.upper() if b else '') for e,b in c['ends'])
    print('##',C[k]['beat'],k,C[k]['who'],C[k]['text']); print('   ',f(k,R[k+'.OLD'])); [print('   ',f(n,c)) for n,c in sorted(((n,c) for n,c in R.items() if c['k']==k and '/' in n),key=lambda q:-q[1]['sc'])[:top]]
