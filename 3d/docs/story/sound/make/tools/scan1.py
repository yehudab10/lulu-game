# all of season 1's finished recordings: the voice print of each, level, cut off at the front or back → v1/scan.json, v1/emb.npz. python scan1.py
import sys,json,os,numpy as np,soundfile as sf,librosa; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); C={}; B={}
def env(x,sr): return 20*np.log10(np.sqrt(np.convolve(x**2,np.ones(int(.005*sr))/int(.005*sr),'same'))+1e-7)
def edge(x,sr):      # how loud the first and the last 10 ms are against the loudest moment (dB): near 0 = cut off in the middle of a sound
    e=env(x,sr); e-=e.max(); n=int(.01*sr); return round(float(e[:n].max()),1),round(float(e[-n:].max()),1)
A=[(n,l) for n in '123456' for l in V.lines(n)]
for i,(n,l) in enumerate(A):
    k=l['key']
    if k in C or not os.path.exists(V.mp3(l)): continue
    x,sr=librosa.load(V.mp3(l),sr=24000); B[k]=E(np.pad(x,(0,max(0,12000-len(x)))),sr); d=f"{M}/takes/chosen/{k}.{l['mark']}.flac"
    C[k]=dict(ch=n,beat=l['beat'],who=l['who'],text=l['text'],lufs=round(float(V.loud(x)),1),secs=round(len(x)/sr,2),edge=edge(x,sr),raw=edge(*sf.read(d)) if os.path.exists(d) else None,hush=bool(V.hushed(l)),where=str(V.where(l)))
    if i%50==0: print(i,len(A),flush=True)
json.dump(C,open('v1/scan.json','w'),ensure_ascii=False); np.savez('v1/emb.npz',**B); print('done',len(C))
