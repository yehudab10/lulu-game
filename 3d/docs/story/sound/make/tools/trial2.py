# a trial round: jobs named <line><voice>.trial. Per voice: likeness to itself, nearest other person, words, pitch, tempo, melody, endings, and one row per line with its best take. python trial2.py <folder> [show]
import sys,json,glob,re,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); D=sys.argv[1]; show='show' in sys.argv; sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); u=lambda e:e/np.linalg.norm(e); med=lambda a:float(np.median(a)); J=json.load(open(M+'/takes-five/say/words.json'))
nm={}; [nm.setdefault(t,w) for w,t in V.WHO.items()]; R={t:u(E(*sf.read(f'{M}/takes-five/say/{t}.flac'))) for t in nm}; A={}; C=[]
for d in sorted(glob.glob(D+'/voices-*')):
    h=json.load(open(d+'/heard.json')); en=json.load(open(d+'/ends.json'))
    for t,r in h.items():
        if '.trial' not in t or t not in en: continue
        v=r['voice']; A.setdefault(v,u(E(*sf.read(f'{M}/takes-five/say/{v}.flac')))); x,sr=sf.read(f'{d}/{t}.wav'); e=u(E(np.pad(x,(0,max(0,12000-len(x)))),sr)); q=sorted(((float(e@w),nm[k]) for k,w in R.items() if k!=v and not(v[:3]=='pla' and k[:3]=='pla')),reverse=True)
        C.append(dict(t=t,v=v,line=t[:3],own=float(e@A[v]),near=q[:2],ok=r['ok'],hz=r['hz'],sw=r['swing'],secs=r['secs'],text=r.get('text',''),bad=[b for *_,b in en[t]['ends'] if b],ends=[g for _,g,b in en[t]['ends']],heard=r['heard'],f=f'{d}/{t}.wav'))
for v in dict.fromkeys(c['v'] for c in sorted(C,key=lambda c:c['v'])):
    q=[c for c in C if c['v']==v]; refnear=sorted(((float(A[v]@w),nm[k]) for k,w in R.items() if k!=v and not(v[:3]=='pla' and k[:3]=='pla')),reverse=True)[:3]
    print(v,len(q),'takes | sample next to',' '.join(f'{b} {a:.2f}' for a,b in refnear),f"| own {med([c['own'] for c in q]):.2f} next {med([c['near'][0][0] for c in q]):.2f}, own ahead {np.mean([c['own']>c['near'][0][0] for c in q])*100:.0f}% | words {np.mean([c['ok']>.97 for c in q])*100:.0f}% ends clean {np.mean([not c['bad'] for c in q])*100:.0f}% | {med([c['hz'] for c in q]):.0f} Hz ±{np.std([12*np.log2(c['hz']/med([c['hz'] for c in q])) for c in q if c['hz']]):.1f} melody {med([c['sw'] for c in q]):.1f}")
    for l in sorted({c['line'] for c in q}):
        s=[c for c in q if c['line']==l]; b=max(s,key=lambda c:c['own']-c['near'][0][0]*.3+c['ok']-.1*len(c['bad'])); print('   ',l,len(s),'mid %.2fs %3.0fHz own %.2f'%(med([c['secs'] for c in s]),med([c['hz'] for c in s]),med([c['own'] for c in s])),'best',b['t'],'%.2f %s %.2f %.0fHz %.2fs'%(b['own'],b['near'][0][1],b['near'][0][0],b['hz'],b['secs']),b['heard'],b['ends'],b['bad'])
