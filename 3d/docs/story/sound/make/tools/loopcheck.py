# is a loop a loop, and is it wordless? python loopcheck.py file.mp3 <seconds of the round>
import sys,glob,numpy as np,soundfile as sf,librosa,pyloudnorm as ln; from faster_whisper import WhisperModel; W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
for a in sys.argv[1:-1]:
    x,sr=sf.read(a); n=int(float(sys.argv[-1])*sr); P=int(.17*sr); y=x[P:P+n]; L=np.r_[y,y,y]; d=abs(np.diff(L)); j=d[n-3:n+3].max(); e=np.sqrt(np.convolve(y**2,np.ones(sr//2)/(sr//2),'valid')[::sr//10]); A,B=x[:int(.6*sr)],x[n:n+int(.6*sr)]; m=min(len(A),len(B)); m=min(m,len(x)-n)
    z=librosa.resample(L[:2*n].astype('f'),orig_sr=sr,target_sr=16000); T=[]
    for q,k in((z,'as it is'),(z/abs(z).max()*.9,'loud'),(librosa.resample(z,orig_sr=16000,target_sr=20000),'slower')):
        s=[(w.word.strip(),round(w.probability,2)) for g in W.transcribe(q,language='en',word_timestamps=True,condition_on_previous_text=False)[0] for w in g.words or []]; T.append((k,len(s),' '.join(w for w,p in s if p>.6)[:120]))
    print(a,round(len(x)/sr,2),'s |',round(ln.Meter(sr).integrated_loudness(L),1),'LUFS | step at the seam',round(j/np.percentile(d,99),2),'of the usual 99% step | .5 s loudness',round(20*np.log10(e.min()/np.median(e)),1),'to',round(20*np.log10(e.max()/np.median(e)),1),'dB | ends alike',round(float(np.corrcoef(A[:m],B[:m])[0,1]),3),'|',T)
