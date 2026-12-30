# the wanted sentence out of a longer take → cut6/<key>.<mark>+<round><n>~<seed>.wav + heard.json, ends.json, as five-voice.py pick wants them. python tools/cut6.py out dir:letter …
import sys,glob,json,re,os,numpy as np,soundfile as sf,librosa,torch; torch.set_num_threads(3); M='/home/user/story-sound/3d/docs/story/sound/make'; sys.path.insert(0,M); sys.dont_write_bytecode=True
from importlib import import_module; from faster_whisper import WhisperModel
A=sys.argv[1:]; sys.argv=['x']; V=import_module('five-voice'); F=import_module('fun-say'); E=F.ear(); J_=F.J if hasattr(F,'J') else None
W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=3); L={l['key']:l for l in V.lines('6')}; n=lambda t:re.sub(r"[^a-z]",'',t.lower()); out=A[0]; os.makedirs(out,exist_ok=True); H={}; R={}
hear=lambda y:[w for s in W.transcribe(np.pad(y,(0,5000)),language='en',word_timestamps=True)[0] for w in s.words]
def ref(w):
    if w not in R: x,sr=sf.read(f'{M}/takes-five/say/{V.WHO[w]}.flac'); R[w]=E(x if x.ndim==1 else x.mean(1),sr)
    return R[w]
for a in A[1:]:
    d,z=a.split(':'); h=json.load(open(d+'/heard.json'))
    for t,r in h.items():
        k=t.split('.')[0]
        if k not in L or k in('itsmendel6','gooddriver6','somebodywent','thestove') and '+0' in t: continue
        l=L[k]; want=[n(w) for w in l['text'].split()]; was=[n(w) for w in r['heard'].split()]
        if len(was)<=len(want) or not any(was[i:i+len(want)]==want for i in range(len(was))): continue
        x,sr=sf.read(f'{d}/{t}.wav'); y=librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000); S=hear(y); ws=[n(w.word) for w in S]; I=[i for i in range(len(ws)-len(want)+1) if ws[i:i+len(want)]==want]
        if not I or len(ws)==len(want): continue
        e=librosa.feature.rms(y=y,frame_length=320,hop_length=80)[0]; T=lambda s:int(s*200); m,no=(t.split('~')[0].split('+')+['0'])[:2]
        for q,i in enumerate(I):
            def quiet(p,s):      # the quietest spot between p and s
                p,s=max(0,T(p)),min(len(e)-1,max(T(p)+1,T(s))); g=e[p:s+1]; c=np.where(g<=max(g.min()*1.5,e.max()*.004))[0]; return p+c
            a_=0. if i==0 else quiet((S[i-1].start+S[i-1].end)/2,S[i].start+.12)[-1]/200; j=i+len(want)-1; b_=len(y)/16000 if j==len(S)-1 else quiet(S[j].end-.1,(S[j+1].start+S[j+1].end)/2)[0]/200
            c=x[int(a_*sr):int(b_*sr)].copy()
            if len(c)<.15*sr: continue
            u=int(.008*sr); c[:u]*=np.linspace(0,1,u); c[-u:]*=np.linspace(1,0,u); on=np.where(abs(c)>abs(c).max()*.03)[0]; D=(on[-1]-on[0])/sr; edge=max(e[int(a_*200)] if i else 0,e[min(len(e)-1,int(b_*200))] if j<len(S)-1 else 0)/e.max()
            c2=librosa.resample(c.astype('f'),orig_sr=sr,target_sr=16000); got=' '.join(w.word.strip() for w in hear(c2)); ok=float([n(w) for w in got.split()]==want); hz,sw=F.tone(c,sr,l['who'] if l['who']!='zaidy' else 'father'); like=float(E(np.pad(c,(0,max(0,int(.5*sr)-len(c)))),sr)@ref(l['who'])); pace=D/(.25+.058*len(l['text']))
            N=f"{m}+{z}{no}{'abc'[q]}~{t.split('~')[1]}"; sf.write(f'{out}/{N}.wav',c,sr); H[N]=dict(off=0,ok=ok,pace=round(pace,2),swing=round(sw,1),hz=round(hz),like=round(like,2),secs=round(D,2),s=int(t.split('~')[1]),sc=round(ok*4-2*abs(np.log(max(pace,.05)/.85))+4*like,2),voice=r['voice'],take='cut',heard=got,edge=round(float(edge),3))
            print(N.ljust(28),H[N]['sc'],'ok',ok,'%d Hz'%hz,'like %.2f'%like,'%.2fs'%D,'edge %.3f'%edge,got,flush=True)
json.dump(H,open(out+'/heard.json','w'),ensure_ascii=False,indent=0); V.measure(out,{f"{k}.{l['mark']}+{z}{c}{b}":dict(text=l['text'],line=l['text'],who=l['who']) for k,l in L.items() for z in 'pqrst' for c in '0123' for b in 'abc'})
