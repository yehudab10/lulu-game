import sys,time,glob,torch,soundfile as sf,json,resource; from qwen_tts import Qwen3TTSModel
dt,th=getattr(torch,sys.argv[1]),int(sys.argv[2]); torch.set_num_threads(th)
m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map='cpu',dtype=dt)
x,sr=sf.read('takes/v2m/elazar_lively.wav'); t=time.time(); P=m.create_voice_clone_prompt(ref_audio=(x,sr),ref_text=json.load(open('takes/v2m/moods.json'))['elazar_lively']); print('prompt %.1f'%(time.time()-t))
T=["There's nineteen people up there. They'll take it!","My cousin did it last year with one hand. He's an idiot, but he did it.","Why would you say that?","Everything's lit up out there. Go out and look!"]
for n in map(int,sys.argv[3].split(',')):
    torch.manual_seed(1); t=time.time(); o,sr=m.generate_voice_clone(text=T[:n],language=['English']*n,voice_clone_prompt=P*n,max_new_tokens=160); d=time.time()-t; s=sum(map(len,o))/sr; print(sys.argv[1],th,'threads, batch',n,'%.1f s for %.1f s = %.1f'%(d,s,d/s),flush=True)
print('max RSS %.1f GB'%(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1e6))
