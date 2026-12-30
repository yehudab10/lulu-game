import sys,json,numpy as np,glob,librosa; from scipy.signal import butter,sosfilt; from faster_whisper import WhisperModel
W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=3)
def bq(x,hz,sr=24000,q=1.0):      # as the browser's lowpass (Q in dB = 1)
    w=2*np.pi*hz/sr; a=np.sin(w)/2/10**(q/20); c=np.cos(w); b=np.array([(1-c)/2,1-c,(1-c)/2])/(1+a); from scipy.signal import lfilter; return lfilter(b,[1,-2*c/(1+a),(1-a)/(1+a)],x)
for k,hzs in dict(nothome=(1100,1500),inbath=(900,1300),soundssame=(1800,2400)).items():
    x,_=librosa.load(f'/home/user/story-sound/3d/assets/fivemin/voice/{k}.mp3',sr=24000)
    for hz in (0,)+hzs:
        y=bq(x,hz) if hz else x; print(k,hz,'%.1f dB'%(10*np.log10((y**2).mean()/(x**2).mean())),[s.text for s in W.transcribe(librosa.resample(y.astype('f'),orig_sr=24000,target_sr=16000),language='en')[0]],flush=True)
