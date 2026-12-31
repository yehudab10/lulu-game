# candidates as the game plays them (place, level, mp3), read back by the recognizer, with nothing given away: python fin.py h2 key wav…
import sys,glob,os,subprocess,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); ch,k,F=sys.argv[1],sys.argv[2],sys.argv[3:]; sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); from faster_whisper import WhisperModel; import librosa
W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=3); l={q['key']:q for q in V.lines(ch)}[k]
for f in F:
    x,sr=sf.read(f); y=V.treat(x.astype(float),V.where(l),V.LINE.get(k,{}).get('lu',-18.)); sf.write('/tmp/fin.wav',y,sr); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/fin.wav','-ac','1','-c:a','libmp3lame','-b:a','48k','/tmp/fin.mp3'],check=True); o=[]
    for pad in (0,.3,.6):
        z,_=librosa.load('/tmp/fin.mp3',sr=16000); z=np.r_[np.zeros(int(pad*16000)),z,np.zeros(int(pad*16000))].astype('float32'); s,_=W.transcribe(z,language='en',beam_size=5); o.append(' '.join(q.text.strip() for q in s))
    print(os.path.basename(f)[:-4],'|',' | '.join(o),'| %.2f s'%(len(y)/sr))
