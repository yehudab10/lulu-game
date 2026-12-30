"""ev6.py <prefix>: how far each sound stands out, phone band (300…8000), against the half-second before it. And the room, shot by shot."""
import sys,json,re,subprocess,numpy as np,soundfile as sf,collections
from scipy.signal import butter,sosfilt
p=sys.argv[1]; SR=24000
for k in('voice','rest'): subprocess.run(['ffmpeg','-v','error','-y','-i',f'{p}.{k}.webm','-af','aresample=async=1:min_hard_comp=0.02:first_pts=0','-ac','1','-ar',str(SR),f'{p}.{k}.wav'],check=True)
R=sf.read(p+'.rest.wav')[0]; ev=json.load(open(p+'.json')); X=sosfilt(butter(4,[300,8000],'bp',fs=SR,output='sos'),R); f=int(.04*SR); e=np.array([10*np.log10((X[i:i+f]**2).mean()+1e-11) for i in range(0,len(X)-f,f)]); at=lambda t:int(max(0,t)/.04)
D=collections.defaultdict(list)
for t,n,*r in ev:
    if n in('VOICE','--','==') or not isinstance(n,str): continue
    t+=(r[1] if len(r)>1 else 0); a=e[at(t-.55):at(t-.05)]; b=e[at(t):at(t+.6)]
    if len(a) and len(b): D[re.sub(r'-\d+$','',n)].append((b.max()-np.median(a),b.max(),r[0]))
print('sound                 n  over the room (min median max)   peak dB   vol')
for n,v in sorted(D.items()): q=np.array(v,float); print(f"{n:20s}{len(q):4d}   {q[:,0].min():5.1f} {np.median(q[:,0]):5.1f} {q[:,0].max():5.1f}      {np.median(q[:,1]):6.1f}   {np.median(q[:,2]):.2f}")
s=[(t,r[0]) for t,n,*r in ev if n=='==']+[(len(R)/SR,'')]
print('\nroom by picture (median, whole band)'); E=np.array([10*np.log10((R[i:i+f]**2).mean()+1e-11) for i in range(0,len(R)-f,f)])
for (a,n),(b,_) in zip(s,s[1:]):
    if b-a>.3: print(f"{a:6.1f} {b-a:5.1f}s {n:26s} {np.median(E[at(a):at(b)]):6.1f}  phone {np.median(e[at(a):at(b)]):6.1f}")
