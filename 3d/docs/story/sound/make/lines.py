"""Finds each written line in a long take: the recognizer's words are laid along the script's, then the cut goes to the nearest quiet.  find(file, [texts]) → [[from, to, how sure], …]"""
import re,glob,difflib,numpy as np,librosa
from faster_whisper import WhisperModel
W=None; norm=lambda s: re.sub(r"[^a-z' ]",' ',s.lower().replace('’',"'")).split()
def words(y):
    global W; W=W or WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=3); s,_=W.transcribe(y,word_timestamps=True,language='en',beam_size=5,condition_on_previous_text=False); return [(norm(w.word)[0] if norm(w.word) else '',w.start,w.end) for q in s for w in q.words]
def quiet(y,hz=100):
    h=16000//hz; e=20*np.log10(np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1))+1e-6); return np.convolve(e,np.ones(3)/3,'same')
def find(f,texts):
    y,_=librosa.load(f,sr=16000); ws=[w for w in words(y) if w[0]]; T=[(w,i) for i,t in enumerate(texts) for w in norm(t)]; e=quiet(y); th=max(np.percentile(e,97)-34,np.percentile(e,10)+8); hit={}
    for a,b,n in difflib.SequenceMatcher(None,[w for w,_ in T],[w[0] for w in ws],autojunk=False).get_matching_blocks():
        for k in range(n): hit.setdefault(T[a+k][1],[]).append(b+k)
    out=[]
    for i,t in enumerate(texts):
        if i not in hit: out.append(None); continue
        a,b=ws[min(hit[i])][1],ws[max(hit[i])][2]; ia,ib=int((a+.08)*100),min(int((b-.05)*100),len(e)-1); q=0
        while ia>0 and q<14: ia-=1; q=0 if e[ia]>th else q+1
        ia+=q; q=0
        while ib<len(e)-1 and q<14: ib+=1; q=0 if e[ib]>th else q+1
        ib-=q; out.append([round(ia/100,2),round(ib/100,2),round(len(hit[i])/len(norm(t)),2)])
    return out
if __name__=='__main__':
    import sys; from importlib import import_module; sys.path.insert(0,'.'); TXT=import_module('egypt-voices').TXT
    for f in sys.argv[1:]:
        w=f.split('/')[-1].split('_')[0]; print(f); 
        for t,r in zip(TXT[w],find(f,TXT[w])): print('  ',r,t)
