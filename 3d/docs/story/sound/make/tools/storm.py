import sys,glob,subprocess,numpy as np,soundfile as sf,librosa; sys.path[:0]=['/home/user/story-sound/3d/docs/story/sound/make','tools']; sys.dont_write_bytecode=True
from faster_whisper import WhisperModel; from importlib import import_module
V=import_module('five-voice'); FS=import_module('fun-say'); E=import_module('five-end'); W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2); ear=FS.ear()
r,sr=sf.read('/home/user/story-sound/3d/docs/story/sound/make/takes-five/say/m5a.flac'); R=ear(r,sr); O={}
A='/home/user/story-sound/3d/assets/fivemin/'; bed=None
for n in sys.argv[1].split(','):
    f=glob.glob(A+'**/'+n+'.mp3',recursive=True)
    if not f: print('no',n); continue
    x,_=librosa.load(f[0],sr=24000); x=np.tile(x,int(np.ceil(6*24000/len(x))))[:6*24000]; bed=x if bed is None else bed+x
bed*=10**((-20-V.loud(bed))/20); print('storm as loud as the shout')
rng=np.random.default_rng(1)
for f in sys.argv[2:]:
    x,s=sf.read(f); e=ear(x,s); O[f]=e; y=V.treat(x,'below',-20); k=[]
    for a in(.5,2,3.2):
        m=bed.copy(); i=int(a*24000); m[i:i+len(y)]+=y[:len(m)-i]; m=m[max(0,i-24000):i+len(y)+12000]; k.append(' '.join(q.text for q in W.transcribe(librosa.resample(m.astype('f'),orig_sr=24000,target_sr=16000),language='en')[0]).strip())
    print(f[7:],'like Mirel %.2f'%(e@R),'%.1f LUFS'%V.loud(y),k,flush=True)
F=list(O); print('to each other:'); [print(a[7:],' '.join('%.2f'%(O[a]@O[b]) for b in F)) for a in F]
