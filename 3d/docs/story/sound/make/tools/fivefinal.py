import sys,glob,os,numpy as np,soundfile as sf,torch,librosa; torch.set_num_threads(2); sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); sys.dont_write_bytecode=True
from importlib import import_module; from faster_whisper import WhisperModel
O='/home/user/story-sound/3d/docs/next/five/voices/'; W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
for f in('lulu','dina','bubbe','mirel','scene-1.5'):
    y,_=librosa.load(O+f+'.mp3',sr=16000); print('==',f,'peak %.2f'%abs(y).max()); [print('   %5.1f-%5.1f %s'%(s.start,s.end,s.text)) for s in W.transcribe(y,language='en')[0]]
del W; E=import_module('fun-say').ear(); e=lambda f:E(*sf.read(f))
def hz(f): x,sr=sf.read(f); y=librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000); g,v,_=librosa.pyin(y,fmin=85,fmax=700,sr=16000,hop_length=160); return int(np.median(g[v])) if v.any() else 0
for a in('la','lb','lc','da','db','dc','ba','bb','bc','ma','mb','mc'):
    F=sorted(glob.glob(f'five-pick/{a}-*.wav')); V=[e(f) for f in F]; print(a,'Hz',[hz(f) for f in F],'like each other',[round(float(V[i]@V[j]),2) for i in range(len(V)) for j in range(i)])
V={k:e(f'five-pick/s-{k}.wav') for k in range(1,9)}; L=np.mean([V[k] for k in(1,3,5,7)],0); M=np.mean([V[k] for k in(2,4,6,8)],0)
print('scene: line to Lulu / to Mirel',[(k,round(float(V[k]@L/np.linalg.norm(L)),2),round(float(V[k]@M/np.linalg.norm(M)),2)) for k in V],[hz(f'five-pick/s-{k}.wav') for k in range(1,9)])
