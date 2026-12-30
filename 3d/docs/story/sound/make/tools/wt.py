import sys,glob,numpy as np,soundfile as sf,librosa; from faster_whisper import WhisperModel
W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
for f in sorted(glob.glob(sys.argv[1])):
    x,sr=sf.read(f); y=librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000); S=[w for s in W.transcribe(np.pad(y,(0,4000)),language='en',word_timestamps=True)[0] for w in s.words]; r=librosa.feature.rms(y=x.astype('f'),frame_length=720,hop_length=120)[0]; T=np.arange(len(r))*120/sr
    print(f.split('/')[-1][:-4].ljust(22),' '.join('%s[%.0fdB %.2fs]'%(w.word.strip(),20*np.log10(r[(T>=w.start)&(T<w.end)].max()+1e-6) if ((T>=w.start)&(T<w.end)).any() else -99,w.end-w.start) for w in S))
