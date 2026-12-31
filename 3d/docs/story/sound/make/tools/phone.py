# who can be told apart on the telephone: reference samples with the phone's sound on, everybody against everybody. python phone.py place name,name…
import sys,json,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); where,N=sys.argv[1],sys.argv[2].split(','); sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); import parselmouth; J=json.load(open(M+'/takes-five/say/words.json')); u=lambda e:e/np.linalg.norm(e); B={};T={}
for n in N:
    x,sr=sf.read(f"{M}/takes-five/say/{V.WHO.get(n,n)}.flac"); y=V.treat(x.astype(float),where); B[n]=u(E(y,sr)); p=parselmouth.Sound(x.astype(float),sr).to_pitch(pitch_floor=60,pitch_ceiling=500).selected_array['frequency']; w=len(J[V.WHO.get(n,n)].split()); T[n]=f"{np.median(p[p>0]):.0f} Hz {w/(len(x)/sr)*60:.0f} words/min"
print(' '*10,' '.join(n[:6].rjust(6) for n in N))
for a in N: print(a.ljust(10),' '.join(('%6.2f'%float(B[a]@B[b]) if a!=b else '     -') for b in N),T[a])
