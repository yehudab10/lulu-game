"""Today's lines in the voices that were found (each voice is one of our own made takes). A line is tried again, up to three times, until a recognizer hears its words.   python egypt-lines.py lines.json outdir"""
import sys,os,glob,json,time,re,difflib,numpy as np,torch,soundfile as sf,librosa
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from importlib import import_module; TXT=import_module("egypt-voices").TXT
from qwen_tts import Qwen3TTSModel; from faster_whisper import WhisperModel
torch.set_num_threads(4); os.makedirs(sys.argv[2],exist_ok=True)
W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=4)
m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16)
REF=dict(her=('takes/eg/her_1.wav',0,10.9,TXT['her'][:4]),grandpa=('takes/eg/grandpa_1.wav',0,12.3,TXT['grandpa'][:4]),chanan=('takes/eg/hanan_2.wav',0,10.8,TXT['hanan'][:4]),hadas=('takes/eg/naama_1.wav',0,10.6,TXT['naama'][:3]),senbi=('takes/eg/senbi_1.wav',0,None,TXT['senbi']),man=('takes/eg/man_1.wav',0,None,TXT['man']),third=('takes/eg/third_1.wav',0,None,TXT['third']),voices=('takes/eg/third_1.wav',0,None,TXT['third']),ringed=('takes/eg/ringed_1.wav',0,None,TXT['ringed']),meryt=('takes/eg/meryt_1.wav',0,None,TXT['meryt']),woman=('takes/qwen/oro_c_1.wav',0,None,["I heard.","How long?","And?"]))
def prompt(f,a,b,t): x,sr=sf.read(f); return m.create_voice_clone_prompt(ref_audio=(x[int(a*sr):int(b*sr) if b else None],sr),ref_text=' ... '.join(t))
P={k:prompt(*v) for k,v in REF.items()}; n=lambda s: re.sub(r"[^a-z' ]",' ',s.lower()).split()
def hears(x,sr,t): s,_=W.transcribe(librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000),language='en'); h=' '.join(q.text for q in s); return difflib.SequenceMatcher(None,n(t),n(h)).ratio(),h
L={l['id']:l for l in json.load(open(sys.argv[1]))}; best={}; log=sys.argv[2]+'/heard.json'; best=json.load(open(log)) if os.path.exists(log) else {}
say=lambda t: t.replace('Chanan','Hanan').replace('THEM','them').replace('EITHER','either').replace('…','').replace('“','').replace('”','').replace('PLEASE','please').replace('WANT','want').replace('HIM','him').replace('THERE','there').replace('NOT','not').replace('WAS','was').replace('IS he','is he').replace('Chanan','Hanan').replace('Atara','Atara')
for s in(1,2,3):
    todo=[l for l in L.values() if not (s==1 and l['id'] in best) and best.get(l['id'],[0])[0]<.86]
    for who in P:
        q=[l for l in todo if l['who']==who]
        for k in range(0,len(q),5):
            b=q[k:k+5]; t0=time.time(); torch.manual_seed(100*s+k); w,sr=m.generate_voice_clone(text=[say(l['text']) for l in b],language=['English']*len(b),voice_clone_prompt=P[who]*len(b),max_new_tokens=90)
            for l,x in zip(b,w):
                r,h=hears(x,sr,say(l['text']))
                if r>best.get(l['id'],[0])[0]: sf.write(f"{sys.argv[2]}/{l['id']}.wav",x,sr); best[l['id']]=[round(r,2),h.strip(),s]
            json.dump(best,open(log,'w'),ensure_ascii=False,indent=0); print(s,who,len(b),round(time.time()-t0),[best.get(l['id'],[0])[0] for l in b],flush=True)
