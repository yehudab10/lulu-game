# the wanted sentence by the pauses (which piece of the take: first, last, middle), then pitch and likeness; the recognizer only for the best six of each line
import sys,glob,json,re,os; os.environ['OMP_NUM_THREADS']='2'
import numpy as np,soundfile as sf,librosa,torch; torch.set_num_threads(2); M='/home/user/story-sound/3d/docs/story/sound/make'; sys.path.insert(0,M); sys.dont_write_bytecode=True; sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); F=import_module('fun-say'); E=F.ear(); L={l['key']:l for l in V.lines('6')}; out='cut7'; os.makedirs(out,exist_ok=True); H={}; n=lambda t:re.sub('[^a-z ]','',t.lower()).split(); R={}
P={('zaidyno','0'):-1,('zaidyno','2'):-1,('zaidyno','1'):0,('mgood6','0'):-1,('mgood6','1'):-2,('mgood6','2'):1,('sayhello6','1'):-1,('sayhello6','2'):-1,('fiveminutes6','1'):-1,('justyou','1'):-1,('justme','1'):-1,('iknowasked','0'):0,('iknowasked','1'):-1,('iknowisaid','0'):-1,('iknowisaid','1'):0}
for d in sorted(glob.glob('gh22/voices-*')):
    h=json.load(open(d+'/heard.json'))
    for t,r in h.items():
        a,s=t.split('~'); k=a.split('.')[0]; no=(a.split('+')+['0'])[1]; l=L[k]; m=a.split('+')[0]
        if (k,no) not in P: continue
        x,sr=sf.read(f'{d}/{t}.wav'); e=librosa.feature.rms(y=x.astype('f'),frame_length=480,hop_length=120)[0]; db=20*np.log10(e/e.max()+1e-6); on=np.where(db>-34)[0]; S=[q for q in np.split(on,np.where(np.diff(on)>14)[0]+1) if len(q)>16]
        if len(S)<2 or abs(P[k,no])>len(S): print(t,'pieces',len(S)); continue
        q=S[P[k,no]]; A,B=q[0]*120/sr,q[-1]*120/sr; c=x[max(0,int((A-.03)*sr)):int((B+.09)*sr)].copy(); u=int(.008*sr); c[:u]*=np.linspace(0,1,u); c[-u*3:]*=np.linspace(1,0,u*3); D=B-A
        if l['who'] not in R: y,z=sf.read(f"{M}/takes-five/say/{V.WHO[l['who']]}.flac"); R[l['who']]=E(y,z)
        hz,sw=F.tone(c,sr,'father' if l['who']=='zaidy' else 'her'); like=float(E(np.pad(c,(0,max(0,int(.5*sr)-len(c)))),sr)@R[l['who']]); pace=D/(.25+.058*len(l['text'])); N=f'{m}+t{no}~{s}'
        f0,v,_=librosa.pyin(c.astype('f'),fmin=60 if l['who']=='zaidy' else 105,fmax=600,sr=sr,hop_length=120); g=f0[~np.isnan(f0)]; fall=12*np.log2(np.median(g[-6:])/np.median(g[:8])) if len(g)>14 else 0
        sf.write(f'{out}/{N}.wav',c,sr); H[N]=dict(off=0,ok=1,pace=round(pace,2),swing=round(sw,1),hz=round(hz),like=round(like,2),secs=round(D,2),s=int(s),sc=round(4-2*abs(np.log(max(pace,.05)/.85))+4*like,2),voice=r['voice'],take='cut',heard='',fall=round(float(fall),1),of=len(S))
json.dump(H,open(out+'/heard.json','w'),indent=0)
from faster_whisper import WhisperModel; W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
for k in dict.fromkeys(a for a,_ in P):
    for N in sorted((N for N in H if N.startswith(k+'.')),key=lambda N:-H[N]['sc'])[:7]:
        x,sr=sf.read(f'{out}/{N}.wav'); H[N]['heard']=' '.join(q.text for q in W.transcribe(np.pad(librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000),5000),language='en')[0]).strip(); H[N]['ok']=float(n(H[N]['heard'])==n(L[k]['text'])); r=H[N]; print(N.ljust(27),r['sc'],'%d Hz'%r['hz'],'like',r['like'],r['secs'],'s falls',r['fall'],'of',r['of'],'|',r['heard'],flush=True)
json.dump(H,open(out+'/heard.json','w'),indent=0)
