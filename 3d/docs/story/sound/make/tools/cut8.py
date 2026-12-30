import sys,glob,json,re,os; os.environ['OMP_NUM_THREADS']='2'
import numpy as np,soundfile as sf,librosa,torch; torch.set_num_threads(2); M='/home/user/story-sound/3d/docs/story/sound/make'; sys.path.insert(0,M); sys.dont_write_bytecode=True; sys.argv=['x']
from importlib import import_module; F=import_module('fun-say'); E=F.ear(); from faster_whisper import WhisperModel; W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
os.makedirs('cut8',exist_ok=True); R={}
def ref(w):
    if w not in R: R[w]=E(*sf.read(f'{M}/takes-five/say/{w}.flac'))
    return R[w]
def pieces(x,sr,gap=14):
    e=librosa.feature.rms(y=x.astype('f'),frame_length=480,hop_length=120)[0]; on=np.where(20*np.log10(e/e.max()+1e-6)>-34)[0]; return [(q[0]*120/sr,q[-1]*120/sr) for q in np.split(on,np.where(np.diff(on)>gap)[0]+1) if len(q)>10]
for pat,w,skip in (('thestove.10gnecm+2','m5a',1),('gooddriver6.19v7i4r+1','b5c',1)):
    for f in sorted(glob.glob(f'gh22/voices-*/{pat}~*.wav')):
        x,sr=sf.read(f); S=pieces(x,sr)
        if len(S)<=skip: print(f,'pieces',len(S)); continue
        c=x[int((S[skip][0]-.03)*sr):int((S[-1][1]+.09)*sr)].copy(); u=192; c[:u]*=np.linspace(0,1,u); c[-3*u:]*=np.linspace(1,0,3*u); o='cut8/'+f.split('/')[-1]; sf.write(o,c,sr); hz,sw=F.tone(c,sr,'her'); print(o[5:],'%d Hz like %.2f %.2fs'%(hz,E(c,sr)@ref(w),len(c)/sr),[tuple(round(v,2) for v in s) for s in S],'|',' '.join(q.text for q in W.transcribe(np.pad(librosa.resample(c.astype('f'),orig_sr=sr,target_sr=16000),5000),language='en')[0]),flush=True)
print('--- No.')
for f in ['gh20/voices-1/zaidyno.mtgzbw~9.wav','cut6b/zaidyno.mtgzbw+p1a~4.wav','cut6b/zaidyno.mtgzbw+p2a~10.wav']+['cut7/zaidyno.mtgzbw+%s.wav'%q for q in('t0~1','t0~2','t0~4','t0~5','t0~6','t0~7','t0~8','t1~2','t1~3','t2~5','t2~6')]:
    x,sr=sf.read(f); on=np.where(abs(x)>abs(x).max()*.03)[0]; x=x[on[0]:on[-1]].astype('f'); f0,_,_=librosa.pyin(x,fmin=60,fmax=300,sr=sr,hop_length=120,frame_length=1024); r=librosa.feature.rms(y=x,frame_length=480,hop_length=120)[0]; P=np.abs(np.fft.rfft(x))**2; fr=np.fft.rfftfreq(len(x),1/sr); tilt=10*np.log10(P[(fr>1500)&(fr<5000)].sum()/P[(fr>80)&(fr<1000)].sum()); h=librosa.effects.harmonic(x); g=[int(np.nanmedian(f0[i:i+max(1,len(f0)//5)])) if (~np.isnan(f0[i:i+max(1,len(f0)//5)])).any() else 0 for i in range(0,len(f0),max(1,len(f0)//5))]
    print(f.split('/')[-1][:-4].ljust(24),'%.2fs'%(len(x)/sr),'tilt %.0f dB'%tilt,'peak at %.0f%%'%(100*r.argmax()/len(r)),'pitch',g,'like %.2f'%(E(np.pad(x,(0,max(0,12000-len(x)))),sr)@ref('z5')))
