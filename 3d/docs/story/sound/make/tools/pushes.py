# every "Push!" out of the shouting takes: cut at the silences, lowered as the old one was, asked of whisper and of the phonemes
import sys,glob,os,numpy as np,soundfile as sf,librosa; sys.path[:0]=['/home/user/story-sound/3d/docs/story/sound/make','tools']; sys.dont_write_bytecode=True
from faster_whisper import WhisperModel; from importlib import import_module; import pyworld as pw
E=import_module('five-end'); FS=import_module('fun-say'); V=import_module('five-voice'); W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2); os.makedirs('pushes',exist_ok=True)
def low(x,sr,k,tr=1.): f,t=pw.harvest(x.astype('d'),sr,f0_floor=90,f0_ceil=900); s=pw.cheaptrick(x.astype('d'),f,t,sr); a=pw.d4c(x.astype('d'),f,t,sr); return pw.synthesize(f*k,s,a,sr)
h=lambda y,sr:' '.join(s.text for s in W.transcribe(np.pad(librosa.resample(y.astype('f'),orig_sr=sr,target_sr=16000),4000),language='en')[0]).strip()
for f in sys.argv[1:]:
    x,sr=sf.read(f); iv=librosa.effects.split(x,top_db=32,frame_length=1024,hop_length=256); J=[]
    for a,b in iv:
        if J and a-J[-1][1]<.22*sr: J[-1][1]=b
        else: J.append([a,b])
    for i,(a,b) in enumerate(J):
        y=x[max(0,a-600):b+2400]; 
        if len(y)<.25*sr or len(y)>3.2*sr: continue
        hz,_=FS.tone(y,sr,'her'); k=min(1,330/hz) if hz else 1; k=max(k,.68); z=low(y,sr,k) if k<1 else y; o=f'pushes/{os.path.basename(f)[:-4]}-{i}.wav'; sf.write(o,z,sr); w=V.treat(z,'below',-20); print(o,'%.2f s %d Hz x%.2f'%(len(y)/sr,hz,k),'|',h(z,sr),'|',E.ipa(z,sr),'| below:',h(w,24000),'|',E.ipa(w,24000),flush=True)
