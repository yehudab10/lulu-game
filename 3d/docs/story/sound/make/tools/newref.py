# a casting take becomes a reference: python newref.py s2/… name=take:first-last …   (sentences first to last, counted from 1; gaps over .6 s become .45 s) → takes-five/say/<name>.flac + words.json, and what's heard in it
import sys,json,glob,re,numpy as np,soundfile as sf,librosa; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); A=sys.argv[1:]; sys.argv=['x']
from importlib import import_module; C=import_module('five-cast'); from faster_whisper import WhisperModel; W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2); J=json.load(open(M+'/takes-five/say/words.json')); w=lambda t:re.sub(r'\W','',t.lower())
hear=lambda x,sr:[(q.word,q.start-.25,q.end-.25) for s in W.transcribe(np.pad(librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000),4000),language='en',word_timestamps=True,condition_on_previous_text=False)[0] for q in s.words]
for a in A:
    n,t=a.split('='); t,_,rg=t.partition(':'); f=glob.glob(f's[0-9]/cast-*/{t}.wav')[0]; x,sr=sf.read(f); T=re.findall(r'[^.!?]+[.!?]+',' '.join(C.text(t.rsplit('_',1)[0]).replace(' ... ',' ').split())); T=[q.strip() for q in T]; i,j=map(int,rg.split('-')) if rg else (1,len(T))
    e=librosa.feature.rms(y=x.astype('f'),frame_length=480,hop_length=120)[0]; on=20*np.log10(e/e.max()+1e-6)>-38; ix=np.where(on)[0]; G=[(p*120/sr,q*120/sr) for p,q in zip(ix,ix[1:]) if (q-p)*120/sr>.12]      # the quiet stretches
    h=hear(x,sr); cnt=lambda s:len([1 for q in re.split(r'[\s-]+',s) if w(q)]); k0=sum(cnt(s) for s in T[:i-1]); k1=k0+sum(cnt(s) for s in T[i-1:j]); tot=sum(cnt(s) for s in T)
    if len(h)!=tot: print(n,'words heard',len(h),'of',tot,'-> by the pauses:',' '.join(q[0].strip() for q in h)); 
    def edge(k,last): u=(h[min(k,len(h))-1][2] if last else h[k][1]); g=min(G,key=lambda g:min(abs(g[0]-u),abs(g[1]-u))) if G else (u,u); return u,g
    s0=0 if i==1 else edge(k0,False)[1][1]-.05; s1=len(x)/sr if j==len(T) else edge(k1,True)[1][0]+.1; y=x[int(s0*sr):int(s1*sr)]
    e=librosa.feature.rms(y=y.astype('f'),frame_length=480,hop_length=120)[0]; on=np.where(20*np.log10(e/e.max()+1e-6)>-38)[0]; P=[]; p=max(0,on[0]*120-int(.05*sr))
    for u,v in zip(on,on[1:]):
        if (v-u)*120/sr>.6: P.append(y[p:u*120+int(.225*sr)]); p=v*120-int(.225*sr)
    P.append(y[p:on[-1]*120+int(.1*sr)]); out=[]
    for q in P: q=q.copy(); m=int(.01*sr); q[:m]*=np.linspace(0,1,m); q[-m:]*=np.linspace(1,0,m); out.append(q)
    y=np.concatenate(out); y=y/abs(y).max()*.8; sf.write(f'{M}/takes-five/say/{n}.flac',y,sr); J[n]=' '.join(T[i-1:j]); json.dump(J,open(M+'/takes-five/say/words.json','w'),ensure_ascii=False,indent=1); print(n.ljust(6),t,'%.1fs'%(len(y)/sr),J[n],'→',' '.join(q[0].strip() for q in hear(y,sr)),flush=True)
