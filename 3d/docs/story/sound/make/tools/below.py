import sys; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); sys.dont_write_bytecode=True
from importlib import import_module; import soundfile as sf,numpy as np,glob,librosa; from faster_whisper import WhisperModel
V=import_module('five-voice'); W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2); H=V.H+'/takes-five/shouts/'
sys.path.insert(0,'tools'); import ipa as I
for n in('push','around'):
    x,sr=sf.read(H+n+'.flac')
    for hi,wet,rt in((2300,.55,1.1),(3200,.4,1.1),(4000,.35,.9),(4500,.25,.9)):
        on=np.where(abs(x)>abs(x).max()*.02)[0]; y=x[on[0]:on[-1]+1]; y=V.bp(y,180,hi); y=V.echo(y,rt,1700,wet,.06); f=lambda y:' '.join(s.text for s in W.transcribe(np.pad(librosa.resample(y.astype('f'),orig_sr=sr,target_sr=16000),4000),language='en')[0]).strip(); print(n,hi,wet,f(y),'|',I.ipa(y,sr))
    print(n,'dry',f(x),'|',I.ipa(x,sr))
