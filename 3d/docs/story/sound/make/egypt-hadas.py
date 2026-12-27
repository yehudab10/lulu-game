import json,re,difflib,glob,numpy as np,soundfile as sf,librosa,sys
from faster_whisper import WhisperModel
C="""0.05-3.3 4.3-7.3 8.3-12.2|8.5-11.85 12.3-14.55 16.4-17.65 18.15-18.65 19.05-21.0 21.95-24.3 24.45-26.5 27.0-28.45 28.7-30.15 30.8-33.85 34.05-35.05 35.6-36.4 37.42-38.02 38.42-39.42 39.78-40.52 41.05-41.85 42.42-43.42 43.85-45.35 46.0-47.4 47.72-49.64 49.72-50.45 50.75-52.0 52.88-54.1 55.1-56.6 56.8-57.7 58.0-59.22 59.28-62.36 62.72-64.2 64.42-65.15 65.98-67.62 68.02-69.06 69.32-71.45 71.92-73.72 74.0-76.0 76.54-77.36""".split()
C=[c.split('|')[-1] for c in C]; L=[];s=set()
for l in json.load(open('work/l3.json')):
    if l['who']=='hadas' and l['id'] not in s: s.add(l['id']); L.append(l)
assert len(C)==len(L),(len(C),len(L)); W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=4); n=lambda t: re.sub(r"[^a-z' ]",' ',t.lower()).split(); x,sr=sf.read('takes/s/eg-home.wav')
def hear(y): g,_=W.transcribe(librosa.resample(np.pad(y,(sr//4,sr//4)).astype('f'),orig_sr=sr,target_sr=16000),language='en',beam_size=5); return ' '.join(q.text for q in g).strip()
for l,c in zip(L,C):
    a,b=map(float,c.split('-')); y=x[int(a*sr):int(b*sr)]; sf.write(f"takes/eg7/{l['id']}.wav",y,sr); h=hear(y); k=difflib.SequenceMatcher(None,n(l['text']),n(h)).ratio(); print('  ' if k>.85 else '!!',f'{k:.2f}',l['text'],'|',h if k<=.99 else '')
