# all of season 1's finished recordings: own likeness, nearest other person, sentence ends, loudness, cut off at the front or back → v1/scan.json (goes on where it stopped)
import sys,json,os,numpy as np,soundfile as sf,librosa; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); F=import_module('fun-say'); E5=import_module('five-end'); E=F.ear(); R={t:E(*sf.read(f'{M}/takes-five/say/{t}.flac')) for t in sorted(set(V.WHO.values()))}; S1={t for w,t in list(V.WHO.items())}; nm={}; [nm.setdefault(t,w) for w,t in V.WHO.items()]
H={**{t:E(*sf.read(f'{M}/takes-five/say/{t}.flac')) for t in('l5w','m5w')}}; P='v1/scan.json'; C=json.load(open(P)) if os.path.exists(P) else {}
N='yesworth whohasbunim theressoup rolls youreup bubbeknows ettieno comeinsoup sitdoesnt yourelate forawalk annoyed'.split(); A=[l for n in '123456' for l in V.lines(n)]; A.sort(key=lambda l:0 if l['key'] in N else 1 if l['beat']=='4.8' else 2)
new={'kam','adl','wom','guy','guyb','plaa','peg','win','con','gus','feia','fei'}
def edge(x,sr):      # how loud the first and the last 15 ms with sound in them are against the loudest moment (dB): a clean start climbs, a cut one jumps
    e=20*np.log10(np.sqrt(np.convolve(x**2,np.ones(int(.005*sr))/int(.005*sr),'same'))+1e-7); e-=e.max(); n=int(.015*sr); return round(float(e[:n].max()),1),round(float(e[-n:].max()),1)
for i,l in enumerate(A):
    k=l['key']
    if k in C or not os.path.exists(V.mp3(l)): continue
    x,sr=librosa.load(V.mp3(l),sr=24000); e=E(np.pad(x,(0,max(0,12000-len(x)))),sr); me='l5w' if V.hushed(l) and l['who']=='lulu' else 'm5w' if V.hushed(l) else V.WHO[l['who']]; q={t:float(e@v) for t,v in R.items() if t not in new and t!=V.WHO[l['who']]}; o=max(q,key=q.get)
    d=f"{M}/takes/chosen/{k}.{l['mark']}.flac"; raw=edge(*sf.read(d)) if os.path.exists(d) else None
    try: en=[(g,b) for _,g,b in E5.sentences(x.astype(float),sr,l['text'],l['who'] in V.MEN)]
    except Exception as z: en=[(None,'? '+str(z)[:40])]
    C[k]=dict(beat=l['beat'],who=l['who'],text=l['text'],own=round(float(e@{**R,**H}[me]),2),o=nm[o],on=round(q[o],2),lufs=round(float(V.loud(x)),1),secs=round(len(x)/sr,2),edge=edge(x,sr),raw=raw,ends=en)
    if i%25==0: json.dump(C,open(P,'w'),ensure_ascii=False); print(i,len(A),flush=True)
json.dump(C,open(P,'w'),ensure_ascii=False); print('done',len(C))
