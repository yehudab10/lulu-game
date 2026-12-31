# shouted or only said? energy at 1 to 5 kHz against 50 to 1000 Hz (dB), pitch, on the raw takes. python effort.py key,key [n best]
import sys,json,numpy as np,soundfile as sf,parselmouth; R=json.load(open('v1/versus.json')); M='/home/user/w/voices/3d/docs/story/sound/make/takes/chosen/'; import glob,random
def eff(x,sr):
    f=np.fft.rfftfreq(2048,1/sr); n=len(x)//512-4; S=np.array([np.abs(np.fft.rfft(x[i*512:i*512+2048]*np.hanning(2048)))**2 for i in range(max(n,1))]); e=S.sum(1); S=S[e>e.max()*.05]; hi=S[:,(f>1000)&(f<5000)].sum(1); lo=S[:,(f>50)&(f<=1000)].sum(1); p=parselmouth.Sound(x.astype(float),sr).to_pitch(pitch_floor=90,pitch_ceiling=650).selected_array['frequency']; p=p[p>0]; return float(np.median(10*np.log10(hi/lo))),(np.median(p),np.percentile(p,95)) if len(p) else (0,0)
C=json.load(open('v1/scan.json')); a=[]
for k in [k for k in C if C[k]['who']=='mirel' and not C[k]['hush'] and k not in('around','thenleft','push')][::6]:
    g=glob.glob(f'{M}{k}.*.flac'); g and a.append(eff(*sf.read(g[0]))[0])
print('Mirel talking, %d lines: %.1f±%.1f dB'%(len(a),np.mean(a),np.std(a)))
for k in sys.argv[1].split(','):
    for n,c in [(k+'.OLD',R[k+'.OLD'])]+sorted(((n,c) for n,c in R.items() if c['k']==k and '/' in n),key=lambda q:-q[1]['sc'])[:int(sys.argv[2]) if len(sys.argv)>2 else 8]:
        e,(m,t)=eff(*sf.read(c['f'])); print(' ',n.ljust(26),'%.1f dB'%e,'pitch %.0f, top %.0f'%(m,t),'own',c['own'],c['o'],c['on'],c['secs'],'s ok',c['ok'])
