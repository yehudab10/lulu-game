# the best few of every line as the game plays them (place, level, mp3), read back twice. python finall.py <chapter> <n> <folder,folder> [key,key]    out: tries that say a word too many (OUT)
import sys,json,re,os,subprocess,glob,numpy as np,soundfile as sf,librosa; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); ch,n,D=sys.argv[1],int(sys.argv[2]),sys.argv[3].split(','); K=sys.argv[4].split(',') if len(sys.argv)>4 else None; sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); from faster_whisper import WhisperModel; W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
L={l['key']:l for l in V.lines(ch)}; C={}; [C.update({(d,t):c for t,c in json.load(open(d+'/rank.json')).items()}) for d in D]; w=lambda s:re.sub(r'[^a-z ]','',s.lower().replace('-',' ')).split()
for k in (K or L):
    l=L[k]; T=V.LINE.get(k,{}).get('try',[]); q=[]
    for (d,t),c in C.items():
        if c['k']!=k: continue
        i=re.search(r'\+(\d+)',t); s=T[int(i[1]) if i else 0]; s=re.search(r'\[(.*)\]',s)[1] if '[' in s else s
        if w(s)!=w(l['text']): continue
        q.append((c['sc'],d,t,c))
    print('##',k,l['who'],l['text'],V.where(l))
    for sc,d,t,c in sorted(q,key=lambda q:-q[0])[:n]:
        x,sr=sf.read(c['f']); y=V.treat(x,V.where(l)); sf.write('/tmp/claude-0/fa.wav',y,sr); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/claude-0/fa.wav','-ac','1','-b:a','56k','/tmp/claude-0/fa.mp3'],check=True); z,_=librosa.load('/tmp/claude-0/fa.mp3',sr=16000)
        h=[' '.join(s.text for s in W.transcribe(np.pad(z,p),language='en',condition_on_previous_text=False)[0]).strip() for p in (4000,9000)]
        print('  ',d,t.split('.',1)[1].ljust(14),sc,'own',c['own'],'%+.2f'%c['m'],c['o'][:7],round(c['hz']),'Hz %.2fs'%(len(y)/sr),'sw',c['sw'],' '.join('%s%s'%('%.0f/%.0f'%tuple(a) if a else '-',' '+b.upper() if b else '') for a,b in c['ends']),'|',' // '.join(dict.fromkeys(h)),flush=True)
