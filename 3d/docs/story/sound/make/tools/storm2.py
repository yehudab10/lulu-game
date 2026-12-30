# understood in the lamp room? the game's own mix (sound.js AT.lamp), voice at -20 as packed, ten places in the storm
import sys,glob,numpy as np,soundfile as sf,librosa; sys.path[:0]=['/home/user/story-sound/3d/docs/story/sound/make','tools']; sys.dont_write_bytecode=True
from faster_whisper import WhisperModel; from importlib import import_module; from scipy.signal import butter,sosfilt
V=import_module('five-voice'); W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=4)
A='/home/user/story-sound/3d/assets/fivemin/sound/'; N=30*24000; bed=np.zeros(N)
for n,v in dict([('rain-glass',1.),('wind-low',.40),('wind-howl',.45),('sea-storm',.30)]).items():
    x,_=librosa.load(A+n+'.mp3',sr=24000); x=np.tile(x,N//len(x)+1)[:N]; bed+=v*(x if n=='rain-glass' else sosfilt(butter(2,1500,'low',fs=24000,output='sos'),x))
print('storm %.1f LUFS'%V.loud(bed))
for f in sys.argv[1:]:
    x,s=sf.read(f); x=librosa.resample(x,orig_sr=s,target_sr=24000) if s!=24000 else x; out=[]
    for lu in(-18,):
        y=V.treat(x,'below',lu); k=[]
        for i in np.linspace(2,25,6)*24000:
            i=int(i); m=bed[i-24000:i+len(y)+18000].copy(); m[24000:24000+len(y)]+=y; k.append(' '.join(q.text for q in W.transcribe(librosa.resample(m.astype('f'),orig_sr=24000,target_sr=16000),language='en',beam_size=5)[0]).strip())
        out.append(k)
    print(f.split('/')[-1],'| -20:',' / '.join(out[0]),flush=True)
