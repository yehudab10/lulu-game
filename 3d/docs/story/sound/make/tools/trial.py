# the finalists of a casting on real lines: python trial.py h1 → per voice: own likeness, nearest other person, words right, pitch, pace, ends; then its best take of every line
import sys,json,glob,os,re,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); D=sys.argv[1]; show=sys.argv[2].split(',') if len(sys.argv)>2 else []; sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear()
ROLE=dict(kam='kaminer',kamb='kaminer',adl='adler',adlb='adler',wom='woman',womb='woman',guy='guy',guyb='guy',plaa='platz',plab='platz',plac='platz',plad='platz',plae='platz',peg='peg',pegb='peg',win='winston',winb='winston',con='connie',conb='connie',gus='gus',gusb='gus',fei='fein',feib='fein',feia='fein',feic='fein',feid='fein')
S1={w:t for w,t in V.WHO.items() if t not in ROLE and w!='tape'}; R={t:E(*sf.read(f'{M}/takes-five/say/{t}.flac')) for t in list(S1.values())+list(ROLE)}; nm={t:w for w,t in S1.items()}|{t:t for t in ROLE}
P=D+'/trial.json'; C=json.load(open(P)) if os.path.exists(P) else {}
for d in sorted(glob.glob(D+'/voices-*')):
    if not os.path.exists(d+'/ends.json'): continue
    h=json.load(open(d+'/heard.json')); en=json.load(open(d+'/ends.json'))
    for t,r in h.items():
        if r['voice'] not in ROLE or t in C or t not in en or '+' in t.split('~')[0] and not re.search(r'\+b~',t): continue
        x,sr=sf.read(f'{d}/{t}.wav'); e=E(np.pad(x,(0,max(0,12000-len(x)))),sr); q={n:float(e@v) for n,v in R.items()}; v=r['voice']; own=q.pop(v); q={n:a for n,a in q.items() if ROLE.get(n)!=ROLE[v]}; o=max(q,key=q.get)
        C[t]=dict(v=v,own=round(own,2),o=nm[o],on=round(q[o],2),ok=r['ok'],hz=r['hz'],sw=r['swing'],pace=r['pace'],secs=r['secs'],bad=len([1 for *_,b in en[t]['ends'] if b]),heard=r['heard'],f=f'{d}/{t}.wav')
json.dump(C,open(P,'w'),ensure_ascii=False)
from collections import Counter; med=lambda a:float(np.median(a))
for v in ROLE:
    q=[c for c in C.values() if c['v']==v]
    if not q: continue
    print(v.ljust(5),ROLE[v].ljust(8),f"{len(q):3} takes own {med([c['own'] for c in q]):.2f} next {med([c['on'] for c in q]):.2f} own ahead in {sum(c['own']>c['on'] for c in q)*100//len(q)}% words {np.mean([c['ok']>.99 for c in q])*100:.0f}% clean ends {np.mean([c['bad']==0 for c in q])*100:.0f}% {med([c['hz'] for c in q]):.0f} Hz (spread {np.std([12*np.log2(c['hz']/med([c['hz'] for c in q])) for c in q if c['hz']]):.1f} st) swing {med([c['sw'] for c in q]):.1f} pace {med([c['pace'] for c in q]):.2f}",'|',' '.join(f'{a} {n}' for a,n in Counter(c['o'] for c in q).most_common(4)))
for v in show:
    print('##',v)
    for k in sorted({t.split('.')[0] for t,c in C.items() if c['v']==v}):
        for t,c in sorted(((t,c) for t,c in C.items() if c['v']==v and t.split('.')[0]==k),key=lambda q:-(q[1]['own']*1-q[1]['on']*.6+1.2*q[1]['ok']-.15*q[1]['bad']))[:2]: print('  ',t.ljust(26),c['own'],c['on'],c['o'],c['hz'],'Hz sw',c['sw'],c['secs'],'s','BAD' if c['bad'] else '',c['heard'])
