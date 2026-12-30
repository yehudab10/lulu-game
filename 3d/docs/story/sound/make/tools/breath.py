# itsmendel6 with a "hah" between its sentences: the "hah"s lose their voice and are only breath (WORLD: no pitch, all noise), a little quieter
import sys,json,re,numpy as np,soundfile as sf,librosa,pyworld as pw,glob; from faster_whisper import WhisperModel
W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2); n=lambda t:re.sub('[^a-z]','',t.lower())
for f in sys.argv[2:]:
    x,sr=sf.read(f); y=librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000); S=[w for s in W.transcribe(np.pad(y,(0,4000)),language='en',word_timestamps=True)[0] for w in s.words]; r=librosa.feature.rms(y=x.astype('f'),frame_length=720,hop_length=120)[0]; T=np.arange(len(r))*120/sr
    print(f.split('/')[-1],' '.join('%s[%.2f-%.2f %.0fdB]'%(w.word.strip(),w.start,w.end,20*np.log10(r[(T>=w.start)&(T<w.end)].max()+1e-6) if ((T>=w.start)&(T<w.end)).any() else -99) for w in S)); d=20*np.log10(r/r.max()+1e-5); print('   sound at',' '.join('%.2f-%.2f(%.0f)'%(T[a],T[b],d[a:b+1].max()) for a,b in (lambda on:[(s[0],s[-1]) for s in np.split(on,np.where(np.diff(on)>8)[0]+1) if len(s)>3])(np.where(d>-32)[0])))
