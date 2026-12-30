"""Does a line end as its punctuation says?   python five-end.py file.wav=text …   |   python five-end.py packed [1|2]   (every recording in the game)
The pitch of the last voiced stretch (the last .35 s that have a pitch): where it goes, in half steps, and how it lies to the middle of the line. A statement that climbs sounds like a question.
Yes/no questions should climb or stay up; questions with who, what, where, why, how, whose may do either."""
import sys,os,re,json,numpy as np,librosa
W=re.compile(r"^\W*((so|but|and)\W+)?(who|what|where|why|how|whose|when)\b",re.I)
def ends(x,sr,low=False):      # → (goes: last third against the first third of the last .35 s, lies: the very end against the line's middle), None where nothing has a pitch
    y=librosa.resample(np.asarray(x,'f'),orig_sr=sr,target_sr=16000) if sr!=16000 else np.asarray(x,'f'); f,v,_=librosa.pyin(y,fmin=60 if low else 100,fmax=700,sr=16000,hop_length=160,frame_length=1024); e=librosa.feature.rms(y=y,frame_length=640,hop_length=160)[0][:len(f)]; ok=v&(e>e.max()*.06); i=np.where(ok)[0]
    if len(i)<12: return None
    s=12*np.log2(f/np.median(f[ok])); q=i[i>i[-1]-35]
    if len(q)<8: q=i[-12:]
    n=max(3,len(q)//3); a,b=np.median(s[q[:n]]),np.median(s[q[-n:]]); return round(float(b-a),1),round(float(b),1)
def wants(t):
    t=re.sub(r'[\'"”]+$','',t.strip())
    if not t.endswith('?'): return 'cut' if t.endswith('—') else 'open' if t.endswith('…') else 'down'
    return 'any' if W.match(re.split(r'(?<=[.!?])\s+',t)[-1]) else 'up'
def judge(t,g):      # what's wrong with it, or ''
    if g is None: return ''
    w=wants(t); go,at=g
    if w=='down' and (go>1.5 and at>-1.5 or at>4): return 'climbs'
    if w=='down' and go>.3 and at>0: return 'hangs'
    if w=='up' and go<-1.5 and at<0: return 'falls'
    return ''
_w=None
def sentences(x,sr,t,low=False):      # the same for every sentence of a line: [(its words, what the pitch does, what's wrong)]; where one ends is asked of the recognizer (the time of every word)
    global _w; import glob,difflib
    S=[q for q in re.findall(r'[^.!?…—]+[.!?…—]+[\'"”]*',t) if re.search(r'\w',q)] or [t]
    if len(S)<2: g=ends(x,sr,low); return [(t,g,judge(t,g))]
    if _w is None: from faster_whisper import WhisperModel; _w=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
    y=librosa.resample(np.asarray(x,'f'),orig_sr=sr,target_sr=16000) if sr!=16000 else np.asarray(x,'f'); n=lambda w:re.sub(r'\W','',w.lower()); H=[(n(w.word),w.end-.25) for s in _w.transcribe(np.pad(y,4000),language='en',word_timestamps=True)[0] for w in s.words]
    T=[(n(w),k) for k,q in enumerate(S) for w in re.split(r"[\s-]+",q.strip()) if n(w)]; m=dict((b.a+i,b.b+i) for b in difflib.SequenceMatcher(None,[a for a,_ in T],[a for a,_ in H],autojunk=False).get_matching_blocks() for i in range(b.size))
    if len(T)==len(H): m={i:i for i in range(len(T))}      # (a name it writes its own way)
    e=librosa.feature.rms(y=y,frame_length=640,hop_length=160)[0]; o=[]; a=0.
    for k,q in enumerate(S):
        last=max(i for i,(_,j) in enumerate(T) if j==k); r=[m[i] for i in range(last-1,last+1) if i in m]; b=len(y)/16000
        if k<len(S)-1:
            if not r: a=None; o.append((q.strip(),None,'')); continue
            c=H[r[-1]][1]; i0,i1=int(max(0,c-.12)*100),int((c+.4)*100); w=e[i0:i1]; b=(i0+int(np.argmin(w)))/100 if len(w) else c      # the quietest moment there
        if a is None: a=b; o.append((q.strip(),None,'')); continue
        g=ends(y[int(a*16000):int(b*16000)],16000,low) if b-a>.15 else None; o.append((q.strip(),g,judge(q,g))); a=b
    return o
_i=None
def ipa(x,sr):      # which sounds were made (wav2vec2-lv-60-espeak-cv-ft, Apache 2.0): for the names, which a word recognizer doesn't know
    global _i; import glob,torch
    if _i is None: from transformers import Wav2Vec2ForCTC; p=glob.glob('hf/hub/models--facebook--wav2vec2-lv-60-espeak-cv-ft/snapshots/*')[0]; _i=({v:k for k,v in json.load(open(p+'/vocab.json')).items()},Wav2Vec2ForCTC.from_pretrained(p).eval())
    V,m=_i; y=librosa.resample(np.asarray(x,'f'),orig_sr=sr,target_sr=16000) if sr!=16000 else np.asarray(x,'f'); y=np.pad(y,3200); y=(y-y.mean())/(y.std()+1e-7)
    with torch.no_grad(): I=m(torch.tensor(y)[None].float()).logits[0].argmax(-1).tolist()
    o=[V[k] for j,k in enumerate(I) if (j==0 or k!=I[j-1]) and V[k] not in('<pad>','<s>','</s>','<unk>')]; return ' '.join(o)
NAMES=dict(Bunim=r'b (uː|ʊ|u|oː) n (ɪ|ə|i|iː|ᵻ|ɛ) m',Mirel=r'm (iː|ɪ|ɪɹ) (ɹ )?(ə l|əl)',Ganz=r'ɡ (ɑː|ɔ|ɔː|ɑ) n t? ?s',Bubbe=r'b (ʌ|ʊ|ə|ɐ) b i',Leibish=r'l eɪ b [ɪᵻ] ʃ',Fraidy=r'f ɹ eɪ [dɾ] i',Zaidy=r'z eɪ [dɾ] i',Ima=r'(iː|i) m (ə|ɐ|ʌ|ɑː|a)',Lululeh=r'l uː l [uʊə]ː? l (ɛ|ə|ɐ|eɪ|ʌ|æ)',Ettie=r'(ɛ|e|eɪ) th? i',Dina=r'd iː n (ə|ɐ|ʌ)')
def names(t,p): return [n for n,r in NAMES.items() if re.search(r'\b'+n+r'\b',t) and not re.search(r,p)]      # the ones that came out wrong
if __name__=='__main__':
    if sys.argv[1]=='packed':
        from importlib import import_module; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode=True; V=import_module('five-voice'); J=[(f"{V.OUT}/{l['key']}.mp3",l['text'],l['who']) for l in V.lines(next(iter(sys.argv[2:]),''))]
    else: J=[(*a.split('=',1),'') for a in sys.argv[1:]]
    for f,t,p in J:
        if not os.path.exists(f): continue
        x,sr=librosa.load(f,sr=None); R=sentences(x,sr,t,p in V.MEN if p else False); print(f"{'!' if any(r[2] for r in R) else ' '} {os.path.basename(f):24}",' | '.join(f"{q} {g or ''}{' '+w.upper() if w else ''}" for q,g,w in R),flush=True)
