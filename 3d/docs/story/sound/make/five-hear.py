"""Does it sound like talking or like reading?   python five-hear.py out.json file=words …   (or: python five-hear.py out.json casting = every take in takes/five)
Words (whisper small.en, with the time of every word) · tempo in letters a second without the pauses, and how much it changes from word to word (readers are even, talkers aren't) · pauses · pitch and its reach ·
AST (AudioSet): conversation, narration, speech synthesizer, child, singing · DNSMOS P.835 overall (is the sound clean). Numbers only; an ear has the last word."""
import sys,os,glob,json,re,difflib,numpy as np,librosa,torch; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
from faster_whisper import WhisperModel; from transformers import ASTForAudioClassification,ASTFeatureExtractor; from speechmos import dnsmos; from importlib import import_module
T=int(os.environ.get('THREADS','2')); torch.set_num_threads(T); W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=T)
p=glob.glob('hf/hub/models--MIT--ast*/snapshots/*')[0]; A=ASTForAudioClassification.from_pretrained(p); F=ASTFeatureExtractor.from_pretrained(p); I=A.config.label2id
L=dict(conv='Conversation',narr='Narration, monologue',synth='Speech synthesizer',child='Child speech, kid speaking',woman='Female speech, woman speaking',man='Male speech, man speaking',sing='Singing',laugh='Laughter')
norm=lambda s:re.sub(r"[^a-z0-9 ]","",s.lower().replace('gahnz','ganz').replace('gonz','ganz').replace('gans ','ganz ')).split()
def hear(f,want,low=False):
    y,_=librosa.load(f,sr=16000); y,_=librosa.effects.trim(y,top_db=40); w=[(q.start,q.end,q.word.strip()) for s in W.transcribe(np.pad(y,4000),language='en',word_timestamps=True)[0] for q in s.words]; w=[(a-.25,b-.25,t) for a,b,t in w]
    ok=difflib.SequenceMatcher(None,norm(want),norm(' '.join(t for *_,t in w))).ratio(); gaps=[b[0]-a[1] for a,b in zip(w,w[1:])]; r=np.array([len(re.sub(r'\W','',t))/max(b-a,.06) for a,b,t in w if len(t)>1])
    e=librosa.feature.rms(y=y,frame_length=640,hop_length=160)[0]; talk=(e>e.max()*.05).mean()*len(y)/16000
    g,v,_=librosa.pyin(y,fmin=80 if low else 100,fmax=700,sr=16000,hop_length=160); q=g[v]; st=12*np.log2(q/np.median(q)) if len(q)>5 else np.zeros(6)
    with torch.no_grad(): k=torch.sigmoid(A(**F(y[:16000*10],sampling_rate=16000,return_tensors='pt')).logits[0]).numpy()
    try: mos=dnsmos.run(np.clip(y/max(abs(y).max(),1e-6)*.7,-1,1).astype('f'),16000); mo=round(float(mos['ovrl_mos']),2); sg=round(float(mos['sig_mos']),2)
    except Exception as x: mo=sg=repr(x)[:40]
    return dict(ok=round(ok,2),secs=round(len(y)/16000,1),pace=round(len(re.sub(r'\W','',want))/talk,1),uneven=round(float(np.std(np.log(r))),2) if len(r)>3 else 0,longest=round(max(gaps+[0]),2),hz=int(np.median(q)) if len(q) else 0,reach=round(float(np.percentile(st,95)-np.percentile(st,5)),1),mos=mo,sig=sg,**{n:round(float(k[I[c]]),2) for n,c in L.items()},heard=' '.join(t for *_,t in w),words=[(round(a,2),round(b,2),t) for a,b,t in w])
if __name__=='__main__':
    o=sys.argv[1]; R=json.load(open(o)) if os.path.exists(o) else {}; J=[]
    if sys.argv[2:]==['casting']: C=import_module('five-cast'); J=[(f,' '.join(C.TXT.get(os.path.basename(f).rsplit('_',1)[0]) or C.TXT[os.path.basename(f).rsplit('_',1)[0][:-1]])) for f in sorted(glob.glob('takes/five/*_*.wav'))]
    else: J=[tuple(a.split('=',1)) for a in sys.argv[2:]]
    for f,t in J:
        n=os.path.basename(f)[:-4]
        if n not in R: R[n]=hear(f,t); json.dump(R,open(o,'w'),ensure_ascii=False)
        r=R[n]; print(n.ljust(14),' '.join(f'{k} {r[k]}' for k in('ok','secs','pace','uneven','longest','hz','reach','mos','sig','conv','narr','synth','child','woman','man','sing','laugh')),'|',r['heard'],flush=True)
