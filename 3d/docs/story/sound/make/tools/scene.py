import sys,glob; from faster_whisper import WhisperModel
W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
for s in W.transcribe(__import__("soundfile").read(sys.argv[1],dtype="float32")[0],language='en')[0]: print(round(s.start,1),s.text)
