import sys,json,re,glob,numpy as np,soundfile as sf,librosa; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); K=sys.argv[1].split(','); sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); F=import_module('fun-say'); E5=import_module('five-end'); E=F.ear(); from faster_whisper import WhisperModel; W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
R={w:E(*sf.read(f'{M}/takes-five/say/{t}.flac')) for w,t in V.WHO.items() if w not in('tape',)}; L={l['key']:l for l in V.lines('')}; J=json.load(open(V.REC)); n=lambda s:re.sub(r"[^a-z0-9' ]",'',re.sub('[-—]',' ',s.lower())).split()
for k in [q for q in K if q in L]:
    l=L[k]; x,sr=librosa.load(f'{V.OUT}/{k}.mp3',sr=24000); y=librosa.resample(x,orig_sr=sr,target_sr=16000)
    h=[' '.join(s.text for s in W.transcribe(np.pad(y,p),language='en',condition_on_previous_text=False)[0]).strip() for p in (4000,9000)]; e=E(np.pad(x,(0,max(0,12000-len(x)))),sr); q=sorted(((round(float(e@v),2),w) for w,v in R.items()),reverse=True); own=[a for a,w in q if w==l['who']][0]; o=[(a,w) for a,w in q if w!=l['who']][0]; dry=None
    hz,sw=F.tone(x,sr,V.WHO[l['who']]); en=E5.sentences(x.astype(float),sr,l['text'],l['who'] in V.MEN)
    print(f"{k:13} {l['who']:8} {'OK ' if J[k]['mark']==l['mark'] else 'OLD'} {'word for word' if n(h[0])==n(l['text']) else 'HEARD: '+h[0]+' / '+h[1]} | {V.loud(x):.1f} LUFS {len(x)/sr:.2f}s {hz:.0f} Hz | own {own} next {o} | {[(g,b) for _,g,b in en]} {J[k]['where']}",flush=True)
