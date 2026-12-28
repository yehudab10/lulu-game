"""Chapter 2's lines, each in the voice of a take that was chosen (jerusalem-cast.json: who → take). A line is tried again, up to four times, until a recognizer hears its words and it isn't oddly long or short.
python jerusalem-lines.py lines.json outdir     lines.json = node scripts/story/check.mjs --lines jerusalem   → outdir/<voice>__<id>.wav, heard.json
`her` is a child until "goat … lamps" and grown from "door" on. In "morning" whoever got away says the line: her or Miriam (miri-<the same hash>)."""
import sys,os,glob,json,time,re,difflib
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); CHILD={'flour','bread','roof','shutter','errand','street','wrong','goat','yard','lamps','cockcrow'}
def voice(l): return 'grown' if l['who']=='her' and l['scene'] not in CHILD and not os.environ.get('VOICES') else l['who']      # (VOICES, CAST, TAKES: another chapter's people)
def more(L): return L+[dict(l,who='miri',id='miri-'+l['id'].split('-')[1]) for l in L if not os.environ.get('VOICES') and l['scene']=='morning' and l['who']=='her']
def say(t): t=re.sub(r"\b[A-Z]{2,}\b",lambda m: m[0].lower(),t.replace('…',' ').replace('Shappira','Shapeera').replace('Pesach','Paysach')); return re.sub(r'\s+',' ',t).strip()
NUM={'2':'two','6':'six','19':'nineteen','17':'seventeen','to':'two','too':'two'}
n=lambda s: [NUM.get(w,w) for w in _n(s)]
_n=lambda s: re.sub(r"[^a-z0-9' ]",' ',s.lower().replace('passover','paysach').replace('pesach','paysach')).split()
def near(t,h): a,b=n(t),n(h); return max(difflib.SequenceMatcher(None,a,b).ratio(),difflib.SequenceMatcher(None,''.join(a),''.join(b)).ratio())
if __name__=='__main__':
    import torch,soundfile as sf,librosa,numpy as np; from importlib import import_module; from qwen_tts import Qwen3TTSModel; from faster_whisper import WhisperModel
    TXT=import_module(os.environ.get('VOICES','jerusalem-voices')).TXT; torch.set_num_threads(4); D=sys.argv[2]; os.makedirs(D,exist_ok=True); CAST=json.load(open(H+'/'+os.environ.get('CAST','jerusalem-cast.json')))
    W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=4); m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16)
    def prompt(w): x,sr=sf.read(f"{os.environ.get('TAKES','takes/je')}/{CAST[w]}.wav"); return m.create_voice_clone_prompt(ref_audio=(x,sr),ref_text=' ... '.join(TXT[{'her':'lulu'}.get(w,w) if 'lulu' in TXT else w]))
    def hears(x,sr,t): s,_=W.transcribe(librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000),language='en'); h=' '.join(q.text for q in s).strip(); return near(t,h),h
    log=D+'/heard.json'; best=json.load(open(log)) if os.path.exists(log) else {}; L={}
    for l in more(json.load(open(sys.argv[1]))): L.setdefault(f"{voice(l)}__{l['id']}",l)
    for s in(1,2,3,4):
        for who in dict.fromkeys(voice(l) for l in L.values()):
            q=[k for k,l in L.items() if voice(l)==who and (best.get(k,[0])[0]<.9) and best.get(k,[0,0,0])[2]<s]; P=prompt(who) if q else None
            for i in range(0,len(q),5):
                b=q[i:i+5]; t0=time.time(); torch.manual_seed(100*s+i); w,sr=m.generate_voice_clone(text=[say(L[k]['text']) for k in b],language=['English']*len(b),voice_clone_prompt=P*len(b),max_new_tokens=100)
                for k,x in zip(b,w):
                    t=say(L[k]['text']); r,h=hears(x,sr,t); d=len(x)/sr; want=.35+.062*len(t); r-=.3 if d>3.2*want+1 else 0
                    if r>best.get(k,[0])[0]: sf.write(f'{D}/{k}.wav',x,sr); best[k]=[round(r,2),h,s,round(d,1)]
                    else: best.setdefault(k,[0,h,s,0])[2]=s
                json.dump(best,open(log,'w'),ensure_ascii=False,indent=0); print(s,who,len(b),round(time.time()-t0),[best[k][0] for k in b],flush=True)
