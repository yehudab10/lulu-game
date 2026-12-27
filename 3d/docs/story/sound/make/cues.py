"""Puts the talk together: which piece of which take, when, how loud → cues (for the picture) and voices (for the mix).  python cues.py lines.json outdir"""
import json,sys,os; sys.path.insert(0,os.path.dirname(__file__)); from voice import *
HERE=os.path.dirname(os.path.abspath(__file__))
where=lambda t: os.path.join(os.environ.get('CC0','cc0'),t[4:]) if t.startswith('cc0/') else os.path.join(HERE,'takes',t)
def build(spec,out):
    os.makedirs(out,exist_ok=True); J=json.load(open(spec)); cues=[]; put=[]
    for n,b in enumerate(J['beats']):
        L=[]; at=0.
        for k,p in enumerate(b.get('say',[])):
            x=line(where(p['take']),p['a'],p['b'],p.get('db',0),hp=p.get('hp',75),i=p.get('i',.012),o=p.get('o',.09),de=p.get('de',0))
            f=f'{out}/{n:02d}{chr(97+k)}.wav'; sf.write(f,x,SR,subtype='FLOAT'); put.append([f,n,p['at'],0,p.get('pan',0)])
            m=mouth(x,p.get('words',[])) if p.get('words') else [[round(len(x)/SR,3),p['lips']]] if p.get('lips') else []
            if m:
                if p['at']>at: L.append([round(p['at']-at,3),{}])
                if L or m: L+=m; at=p['at']+sum(q[0] for q in m)
        cues.append(dict(secs=b['secs'],mouth=L,at=b.get('show',b['say'][0]['at'] if b.get('say') else None)))
    json.dump(cues,open(out+'/cues.json','w')); json.dump(put,open(out+'/put.json','w')); return cues,put
if __name__=='__main__': build(sys.argv[1],sys.argv[2]); print('ok')
