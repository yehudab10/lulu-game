# every take of a line as the game would play it: own likeness, the nearest other, pitch
import sys,json,glob,os,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); D,K=sys.argv[1],sys.argv[2].split(','); sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); F=import_module('fun-say'); E=F.ear(); R={w:E(*sf.read(f'{M}/takes-five/say/{t}.flac')) for w,t in V.WHO.items() if w!='tape'}; L={l['key']:l for l in V.lines('6')}
for k in K:
    l=L[k]; O=[]
    for d in glob.glob(D+'/voices-*')+glob.glob(D+'/voices-*/cut'):
        if not os.path.exists(d+'/ends.json'): continue
        h=json.load(open(d+'/heard.json')); en=json.load(open(d+'/ends.json'))
        for t,r in h.items():
            if t.split('.')[0]!=k or t not in en: continue
            x,sr=sf.read(f'{d}/{t}.wav'); y=V.treat(x,V.where(l)); e=E(np.pad(y,(0,max(0,12000-len(y)))),sr); q={w:float(e@v) for w,v in R.items()}; own=q.pop(l['who']); o=max(q,key=q.get); O.append((own,own-q[o],o,t,r,en[t]))
    print('##',k)
    for own,m,o,t,r,en in sorted(O,key=lambda z:-(z[0]+z[1]))[:9]: print('  ',t.split('.')[1].ljust(13),'own %.2f margin %+.2f (%s)'%(own,m,o),'ok',r['ok'],'%d Hz'%r['hz'],r['secs'],'sw',r['swing'],r['heard'],[(q[1],q[2]) for q in en['ends']],en['ipa'][-34:],flush=True)
