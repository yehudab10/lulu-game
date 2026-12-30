# the last sentence of a take: where it starts, and where its weight is
import sys,glob,numpy as np,soundfile as sf,librosa; from faster_whisper import WhisperModel
W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2); n=lambda t:''.join(c for c in t.lower() if c.isalpha())
for f in sorted(glob.glob(sys.argv[1])):
    x,sr=sf.read(f); y=librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000); S=[w for s in W.transcribe(np.pad(y,(0,4000)),language='en',word_timestamps=True)[0] for w in s.words]; ws=[n(w.word) for w in S]
    I=[i for i in range(len(ws)-2) if ws[i:i+3]==['i','want','them']]
    if not I: print(f.split('/')[-1],'?',' '.join(ws)); continue
    i=I[-1]; a,b,c,d=S[i].start,S[i+1].start,S[i+2].start,S[i+2].end; f0,_,_=librosa.pyin(x.astype('f'),fmin=80,fmax=500,sr=sr,frame_length=1024,hop_length=120); r=librosa.feature.rms(y=x.astype('f'),frame_length=720,hop_length=120)[0]; T=np.arange(len(f0))*120/sr
    def m(p,q): k=(T>=p)&(T<q); g=f0[k]; e=r[:len(f0)][k]; ok=~np.isnan(g)&(e>.1*e.max()); return (np.percentile(g[ok],85) if ok.any() else np.nan, 20*np.log10(e.max()+1e-6))
    A,B=m(b,c),m(c,d); g=S[i].start-(S[i-1].end if i else 0)
    print(f.split('/')[-1][:-4].ljust(24),'%.2f-%.2f'%(a,d),'gap before %.2f'%g,'want %.0f Hz, them %.0f Hz: %+.1f st, %+.1f dB'%(A[0],B[0],12*np.log2(B[0]/A[0]),B[1]-A[1]),'long %.2f/%.2f'%(c-b,d-c),'|',' '.join(w.word.strip() for w in S))
