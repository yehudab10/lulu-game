# finer: python cast9.py s2 name,name…  roughness (hnr dB: lower = hoarser, jitter %, shimmer %), breath (cpp: lower = breathier), pitch wander (st SD), level wander (dB SD between sentences), how each sentence ends (st), voiced share, pitch per sentence
import sys,json,numpy as np,soundfile as sf,parselmouth as P; from parselmouth.praat import call; G=sys.argv[1]; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); Z=json.load(open(G+'/cast.json')); N=sys.argv[2].split(','); sys.argv=['x']
from importlib import import_module; C=import_module('five-cast'); E=import_module('five-end')
for n in sorted(k for k in Z if any(k==q or k.rsplit('_',1)[0]==q or k.rsplit('_',1)[0][:-1]==q for q in N)):
    r=Z[n]; w=n.rsplit('_',1)[0]; x,sr=sf.read(r['f']); s=P.Sound(x,sr); man=w[:-1] in('kaminer','winston','gus','guy'); lo,hi=(50,300) if man else (75,500)
    h=call(s,'To Harmonicity (cc)',.01,lo,.1,1.); hn=call(h,'Get mean',0,0); pp=call(s,'To PointProcess (periodic, cc)',lo,hi); jit=call(pp,'Get jitter (local)',0,0,.0001,.02,1.3)*100; shi=call([s,pp],'Get shimmer (local)',0,0,.0001,.02,1.3,1.6)*100
    cp=call(call(s,'To PowerCepstrogram',60,.002,5000,50),'Get CPPS','yes',.02,.0005,60,330,.05,'Parabolic','.001','.05','Straight','Robust') if 0 else 0
    f=s.to_pitch_ac(time_step=.01,pitch_floor=lo,pitch_ceiling=hi).selected_array['frequency']; v=f[f>0]; st=12*np.log2(v/np.median(v)); T=C.text(w).replace(' ... ',' ')
    try: en=[(round(g[0],1) if g else None,b) for _,g,b in E.sentences(x.astype(float),sr,T,man)]
    except Exception as e: en=repr(e)[:60]
    print(n.ljust(12),'%3.0fHz hnr%5.1f jit%4.1f shi%4.1f wander%4.1f (10-90%%: %4.1f st) pace%5.1f near %s%.2f'%(np.median(v),hn,jit,shi,np.std(st),np.percentile(st,90)-np.percentile(st,10),r['pace'],r['near'][0][1],r['near'][0][0]),'ends',en if isinstance(en,str) else ' '.join(f'{g}{"!"+b if b else ""}' for g,b in en),'|',r['heard'] if r['ok']<.95 else '')
