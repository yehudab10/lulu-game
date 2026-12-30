# is every picked line nearer to its own person than to the others who talk in the same scene?
import sys,json,numpy as np,soundfile as sf; M='/home/user/story-sound/3d/docs/story/sound/make'; sys.path.insert(0,M); sys.dont_write_bytecode=True; from importlib import import_module
ch,who=sys.argv[1],sys.argv[2].split(','); beat=sys.argv[3] if len(sys.argv)>3 else ''; sys.argv=['x']; V=import_module('five-voice'); F=import_module('fun-say'); ear=F.ear()
R={}
for w in who: x,s=sf.read(f'{M}/takes-five/say/{V.WHO[w]}.flac'); R[w]=ear(x,s)
h=json.load(open('five-lines/heard.json')); bad=0; Z={w:[] for w in who}
for l in V.lines(ch):
    if l['who'] not in who or not l['beat'].startswith(beat): continue
    n=f"{l['key']}.{l['mark']}"
    try: x,s=sf.read(f'five-lines/{n}.wav')
    except Exception: continue
    e=ear(x,s); q={w:round(float(e@R[w]),2) for w in who}; hz=h.get(n,{}).get('hz'); Z[l['who']].append((q[l['who']],max(v for w,v in q.items() if w!=l['who']),hz)); o=max((w for w in who if w!=l['who']),key=lambda w:q[w])
    if q[l['who']]-q[o]<.12: print(' ?',l['key'],l['who'],q,hz,round(len(x)/s,2),l['text'])
for w,z in Z.items(): z and print(w,len(z),'own %.2f, nearest other %.2f, %s Hz'%(np.mean([a for a,_,_ in z]),np.mean([b for _,b,_ in z]),np.median([c for _,_,c in z if c])))
