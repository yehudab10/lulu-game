import sys,json,glob,collections,numpy as np,soundfile as sf,librosa; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); from importlib import import_module; F=import_module('fun-say'); S=import_module('fun-same'); E=F.ear()
from faster_whisper import WhisperModel; W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=1)
R=json.load(open('same.json')); G=collections.defaultdict(list); [G[r['voice']].append(r['e']) for r in R.values() if r['kind']=='game']; u=lambda v:v/np.linalg.norm(v); M={v:u(np.mean(e,0)) for v,e in G.items() if v in('father','shimon','oldshimon','potter','tall','elazar','mother')}
x,sr=sf.read('takes/v2/roofman_13.wav'); M['roofman']=E(x,sr); C={}
for f in sorted(glob.glob('takes/fun/*_[12].wav')):
    x,sr=sf.read(f); q=S.facts(x,sr,E); C[f]=np.array(q['e']); h=' '.join(z.text for z in W.transcribe(librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000),language='en',word_timestamps=False)[0]); print(f,q['secs'],'s',q['hz'],q['lo'],q['hi'],'Hz | '+' '.join(f'{k} {C[f]@m:.2f}' for k,m in M.items()),'|',h)
k=list(C); print('athenian~uncle',[(a[-14:],b[-11:],round(float(C[a]@C[b]),2)) for a in k[:2] for b in k[2:]])
