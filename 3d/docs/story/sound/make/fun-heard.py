"""The finished files, checked the way the game plays them: every NEW piece cut out as whole mp3 frames, unpacked by itself, and heard by a recognizer.   python fun-heard.py ids.json packdir [olddir]"""
import sys,os,json,glob,re,subprocess,warnings; warnings.filterwarnings('ignore'); H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
import numpy as np,soundfile as sf,librosa; from importlib import import_module; P=import_module('fun-pack'); J=import_module('jerusalem-lines'); JB=import_module('fun-jobs')
from faster_whisper import WhisperModel; W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=int(os.environ.get('THREADS','2')))
T={l['id']:l['text'] for l in json.load(open(sys.argv[1]))}; [T.setdefault(P.lid(j['voice'],j['text']),j['text']) for j in JB.jobs('lines.md')]; old=sys.argv[3] if len(sys.argv)>3 else None; n=bad=0
for f in sorted(glob.glob(sys.argv[2]+'/v2-*.json')):
    m=json.load(open(f)); b=open(f[:-4]+'mp3','rb').read(); _,F=P.frames(b); F=F[1:]; o=json.load(open(old+'/'+os.path.basename(f))) if old and os.path.exists(old+'/'+os.path.basename(f)) else {}; s=os.path.basename(f)[3:-5]
    if o: q=P.frames(open(old+'/'+os.path.basename(f)[:-4]+'mp3','rb').read())[1][1:]; print(s,'old frames untouched:',F[:len(q)]==q,'| old times untouched:',all(m.get(k)==v for k,v in o.items()))
    lead=(1105)/32000
    for k,(a,z) in m.items():
        if k in o: continue
        i=max(0,int((a+lead-.15)*32000/1152)); e=min(len(F),int(np.ceil((z+lead)*32000/1152))+2); open('/tmp/fh.mp3','wb').write(b''.join(F[i:e])); subprocess.run('ffmpeg -loglevel error -y -i /tmp/fh.mp3 -ar 16000 /tmp/fh.wav'.split(),check=True); x,_=sf.read('/tmp/fh.wav',dtype='float32'); t0=i*1152/32000-lead; y=x[max(0,int((a-t0)*16000)):int((z-t0)*16000)]; h=' '.join(q.text for q in W.transcribe(np.pad(y,4000),language='en')[0]).strip(); t=T.get(k) or T.get(re.sub('^miri-','her-',k[:-2] if k.endswith('-b') else k)) or '?'; ok=J.near(t.replace('Shappira','Shapira'),h); n+=1; bad+=ok<.85; print(('  ok ' if ok>=.85 else '  ?? ')+f'{s} {k} {z-a:.2f}s {t}'+('' if ok>=.85 else f'  -> heard: {h}'),flush=True)
print(n,'pieces,',bad,'not understood')
