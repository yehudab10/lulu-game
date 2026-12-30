import soundfile as sf,numpy as np,sys,glob
from faster_whisper import WhisperModel
import librosa
W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
for f in sys.argv[1:]:
    x,sr=sf.read(f); y=librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000); print(f,len(x)/sr)
    print(' '.join(f'{w.word.strip()}[{w.start:.2f}-{w.end:.2f}]' for s in W.transcribe(y,language='en',word_timestamps=True)[0] for w in s.words))
