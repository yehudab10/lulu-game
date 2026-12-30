import sys,glob,librosa,soundfile as sf; from faster_whisper import WhisperModel; W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8')
for f in sys.argv[1:]:
    x,sr=sf.read(f); print(f,round(len(x)/sr,1),' '.join(f'{w.word.strip()}@{w.start:.1f}-{w.end:.1f}' for s in W.transcribe(librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000),word_timestamps=True,language='en')[0] for w in s.words))
    print('   ',[(round(float(a)/sr,2),round(float(b)/sr,2)) for a,b in librosa.effects.split(x,top_db=35)])
