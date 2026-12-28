"""Which takes sound like one person at two ages, and which two people can't be mixed up: a speaker embedding (cosine), the pitch, and whether a recognizer understands every word.   python same.py takes/je   → takes/je/same.json"""
import sys,glob,os,json,re,difflib,warnings; warnings.filterwarnings('ignore'); import numpy as np,torch,soundfile as sf,librosa
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from importlib import import_module; T=import_module(os.environ.get('VOICES','jerusalem-voices')).TXT
from qwen_tts import Qwen3TTSModel; from faster_whisper import WhisperModel; torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16); W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=4)
D=sys.argv[1]; J=f'{D}/same.json'; R=json.load(open(J)) if os.path.exists(J) else {}; n=lambda s: re.sub(r"[^a-z' ]",' ',s.lower()).split()
for f in sorted(glob.glob(D+'/*.wav')):
    k=os.path.basename(f)[:-4]
    if k in R: continue
    x,sr=sf.read(f); y=librosa.resample(x,orig_sr=sr,target_sr=16000); p,_,_=librosa.pyin(y,fmin=60,fmax=500,sr=16000,hop_length=320); v=m.create_voice_clone_prompt(ref_audio=(x,sr),x_vector_only_mode=True)[0].ref_spk_embedding.float().flatten().numpy(); s,_=W.transcribe(y.astype('f'),language='en'); h=' '.join(q.text for q in s); w=k.rsplit('_',1)[0]
    R[k]=dict(e=[round(float(a),5) for a in v/np.linalg.norm(v)],hz=round(float(np.nanmedian(p))),secs=round(len(x)/sr,1),ok=round(difflib.SequenceMatcher(None,n(' '.join(T[w])),n(h)).ratio(),2),heard=h.strip()); json.dump(R,open(J,'w'),ensure_ascii=False)
MID=np.mean([v['e'] for v in R.values()],0)      # (all voices lie close together: what they have in common is taken off first)
def E(k): v=np.array(R[k]['e'])-MID; return v/np.linalg.norm(v)
for k in R: print(k.ljust(14),R[k]['hz'],'Hz',R[k]['secs'],'s words',R[k]['ok'],'' if R[k]['ok']>.93 else R[k]['heard'])
def pairs(a,b):
    q=sorted(((round(float(E(i)@E(j)),2),i,j) for i in R for j in R if i.rsplit('_',1)[0]==a and j.rsplit('_',1)[0]==b),reverse=True); print(a,'~',b,q[:5],'…',q[-1][0] if q else '')
for a,b in(('her','grown'),('miriam','miri'),('mother','mama'),('shimon','oldshimon'),('elazar','tall'),('potter','shimon'),('potter','oldshimon'),('her','miriam'),('grown','miri')): pairs(a,b)
