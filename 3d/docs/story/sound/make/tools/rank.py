# all takes of a round, each treated as the game plays it: own likeness, the nearest other person, pitch against this person's usual, sentence ends. python rank.py g2 [key,key] [top]
import sys,json,glob,os,re,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); D=sys.argv[1]; K=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None; top=int(sys.argv[3]) if len(sys.argv)>3 else 6; sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); F=import_module('fun-say'); E=F.ear(); R={t:E(*sf.read(f'{M}/takes-five/say/{t}.flac')) for t in sorted(set(V.WHO.values()))}; name={}; [name.setdefault(t,w) for w,t in V.WHO.items()]; CH=__import__('os').environ.get('CH','h1'); L={l['key']:l for l in V.lines(CH)}; alt={}      # CH=6 python rank.py …: another chapter
HZ=dict(m5a=200,y5=194,p5=160,f5=326,l5b=302,d5c=377,b5c=214,i5=242,a5=293,t5=198); C=json.load(open(D+'/rank.json')) if os.path.exists(D+'/rank.json') else {}
for d in sorted(glob.glob(D+'/voices-*')+glob.glob(D+'/voices-*/cut')):
    if not os.path.exists(d+'/ends.json'): continue
    h=json.load(open(d+'/heard.json')); en=json.load(open(d+'/ends.json'))
    for t,r in h.items():
        k=t.split('.')[0]
        if t in C or t not in en or k not in L or K and k not in K: continue
        l=L[k]; x,sr=sf.read(f'{d}/{t}.wav')
        if abs(x).max()<.01: continue
        try: y=V.treat(x,V.where(l))
        except IndexError: print('  broken take:',t,len(x)/sr,abs(x).max(),file=sys.stderr); continue
        e=E(np.pad(y,(0,max(0,12000-len(y)))),sr); q={w:float(e@v) for w,v in R.items()}; v=r['voice']; me=V.WHO[l['who']]
        if v not in R: alt[v]=alt[v] if v in alt else E(*sf.read(f'{M}/takes-five/say/{v}.flac')); q.pop(me); q[v]=float(e@alt[v])      # (the reserve is measured against itself)
        own=q.pop(v); o=max(q,key=q.get); bad=[b for _,_,b in en[t]['ends'] if b]; hz=HZ.get(r['voice']); off=abs(12*np.log2(r['hz']/hz)) if hz and r['hz'] else 2.
        C[t]=dict(k=k,f=f'{d}/{t}.wav',own=round(own,2),m=round(own-q[o],2),o=name.get(o,o),v=v,ok=r['ok'],hz=r['hz'],secs=r['secs'],sw=r['swing'],pace=r['pace'],heard=r['heard'],ends=[(g,b) for _,g,b in en[t]['ends']],ipa=en[t]['ipa'],sc=round(own+.6*(own-q[o])+1.2*r['ok']-.1*len(bad)-.03*max(0,off-2)-.15*abs(np.log(max(r['pace'],.05)/.85)),2))
json.dump(C,open(D+'/rank.json','w'),ensure_ascii=False)
for k in (K or sorted({c['k'] for c in C.values()},key=list(L).index)):
    print('##',k,L[k]['who'],L[k]['text'])
    for t,c in sorted(((t,c) for t,c in C.items() if c['k']==k),key=lambda q:-q[1]['sc'])[:top]: print('  ',re.sub('^[^.]*\\.','',t).ljust(13),c['sc'],'own',c['own'],'%+.2f'%c['m'],c['o'][:8],'ok',c['ok'],c['hz'],'Hz',c['secs'],'s sw',c['sw'],'|',c['heard'],'|',' '.join('%s%s'%(g and '%.0f/%.0f'%tuple(g),' '+b.upper() if b else '') for g,b in c['ends']))
