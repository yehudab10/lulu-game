import sys,glob,torch,numpy as np,time; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); from importlib import import_module; F=import_module('fun-say')
from qwen_tts import Qwen3TTSModel; torch.set_num_threads(2)
m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16)
x,sr,t=F.ref('e_meryt','plain'); P=m.create_voice_clone_prompt(ref_audio=(x,sr),ref_text=t); c=P[0].ref_code; R=len(c)-20; f=m.model.speech_tokenizer.decode
t=time.time(); a,sr=f([{'audio_codes':c}]); print('whole %.1f s'%(time.time()-t)); st=F.shorter(m); st.R=[R]; t=time.time(); b,_=st.decode([{'audio_codes':c}]); print('short %.1f s'%(time.time()-t),len(a[0]),len(b[0]))
a,b=a[0][R*1920:],b[0][R*1920:]; print('difference %.1f dB under the sound'%(20*np.log10(np.std(a)/np.std(a-b))))
print('decoder params M',sum(p.numel() for p in m.model.speech_tokenizer.model.parameters())//10**6)
m.model.speech_tokenizer.model.to(torch.float32)
t=time.time(); w,_=f([{'audio_codes':c}]); print('whole f32 %.1f s'%(time.time()-t)); w=w[0][R*1920:]; print('bf16 vs f32: %.1f dB'%(20*np.log10(np.std(w)/np.std(a-w))))
for n in(25,75):
    t=time.time(); y,_=f([{'audio_codes':c[R-n:]}]); y=y[0][n*1920:]; print(n,'%.1f s'%(time.time()-t),'%.1f dB'%(20*np.log10(np.std(w)/np.std(w-y))))
