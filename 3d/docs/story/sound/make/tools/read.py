import sys,glob,json,numpy as np,soundfile as sf,librosa
from faster_whisper import WhisperModel; import ctranslate2
from faster_whisper.tokenizer import Tokenizer
W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
T=Tokenizer(W.hf_tokenizer,False)
for f in sys.argv[1:]:
    x,sr=librosa.load(f,sr=16000); x=np.pad(x,(4000,8000)); F=W.feature_extractor(x); F=F[:,:3000]; F=np.pad(F,((0,0),(0,max(0,3000-F.shape[1]))))
    enc=W.encode(F); o=[]
    for s in ("Ettie.","Etty.","Eddie.","at tea."):
        t=T.encode(" You got old"+(", " if s[0]=='E' else " ")+s); r=W.model.align(enc,T.sot_sequence,[t],[3000])[0]; p=np.log(np.array(r.text_token_probs)+1e-9); o.append((s,round(float(p.sum()),1)))
    print(f.split('/')[-1],o,flush=True)
