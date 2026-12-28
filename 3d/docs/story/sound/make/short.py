"""Very short lines come out badly alone. Here each is spoken alone and inside longer sentences, with several seeds; the piece is cut out at the pauses, and everything is measured: words, pitch against the voice's own, speech quality.   python short.py jobs.json outdir   jobs = {name: {voice, take, hz, want, texts: [[text, which piece], …]}}"""
import sys,json,glob,os,re,warnings; warnings.filterwarnings('ignore'); sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode=True
import numpy as np,torch,soundfile as sf,librosa; from importlib import import_module; from qwen_tts import Qwen3TTSModel; from faster_whisper import WhisperModel; from speechmos import dnsmos
TXT=import_module(os.environ.get('VOICES','jerusalem-voices')).TXT; J=import_module('jerusalem-lines'); torch.set_num_threads(2); JOBS=json.load(open(sys.argv[1])); D=sys.argv[2]; SEEDS=range(1,int(sys.argv[3])+1)
m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16); W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
def pieces(x,sr):      # what lies between pauses of .16 s and more
    h=int(.01*sr); e=20*np.log10(np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1))+1e-7); on=e>e.max()-38; o=[]; a=None; q=0
    for i,v in enumerate(on):
        if v: a=i if a is None else a; q=0
        elif a is not None:
            q+=1
            if q>=16: o.append((a,i-q+1)); a=None
    if a is not None: o.append((a,len(on)))
    return [(max(0,a*h-int(.03*sr)),b*h+int(.05*sr)) for a,b in o if b-a>8]
R=[]
for name,j in JOBS.items():
    x,sr=sf.read(f"{os.environ.get('TAKES','takes/je')}/{j['take']}.wav"); P=m.create_voice_clone_prompt(ref_audio=(x,sr),ref_text=' ... '.join(TXT[j['voice']]))
    for s in SEEDS:
        T=j['texts']; torch.manual_seed(900+s); o,sr=m.generate_voice_clone(text=[t for t,_ in T],language=['English']*len(T),voice_clone_prompt=P*len(T),max_new_tokens=75)
        for i,(x,(t,k)) in enumerate(zip(o,T)):
            if k is not None:
                p=pieces(x,sr)
                if len(p)!=len(re.findall(r'[.?!]+',t)): continue
                a,b=p[k]; x=x[a:b].copy(); f=int(.012*sr); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
            y=librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000); q,_=W.transcribe(np.pad(y,10000),language='en'); h=' '.join(z.text for z in q).strip(); g,v,_=librosa.pyin(y,fmin=60,fmax=550,sr=16000,hop_length=320); hz=float(np.nanmedian(g)) if v.any() else 0
            z=y/np.abs(y).max()*.6; z=np.tile(np.pad(z,(0,3200)),int(9.1*16000/len(z))+1); mos=dnsmos.run(z,16000); f=f'{name}_{i}_{s}'; sf.write(f'{D}/{f}.wav',x,sr); R.append(dict(f=f,ok=round(J.near(j['want'],h),2),hz=round(hz),voiced=round(float(v.mean()),2),mos=round(float(mos['ovrl_mos']),2),secs=round(len(x)/sr,2),heard=h)); json.dump(R,open(D+'/short.json','w'),indent=0); print(R[-1],flush=True)
