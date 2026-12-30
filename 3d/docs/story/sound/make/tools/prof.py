import sys,time,glob,torch,soundfile as sf,json; from qwen_tts import Qwen3TTSModel; from torch.profiler import profile,ProfilerActivity
dt=getattr(torch,sys.argv[1]); torch.set_num_threads(2)
m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map='cpu',dtype=dt)
print({n:sum(p.numel() for p in c.parameters())//10**6 for n,c in m.model.named_children()}, m.model.config._attn_implementation, next(m.model.speech_tokenizer.model.parameters()).dtype if hasattr(m.model,'speech_tokenizer') else '')
x,sr=sf.read('takes/v2m/elazar_lively.wav'); P=m.create_voice_clone_prompt(ref_audio=(x,sr),ref_text=json.load(open('takes/v2m/moods.json'))['elazar_lively'])
st=m.model.speech_tokenizer; T={}
def wrap(o,n,k):
    f=getattr(o,n)
    def g(*a,**q):
        t=time.time(); r=f(*a,**q); T[k]=T.get(k,0)+time.time()-t; T[k+' n']=T.get(k+' n',0)+1; return r
    setattr(o,n,g)
wrap(st,'decode','decode'); 
def hook(o,k):
    o.register_forward_pre_hook(lambda *a: T.__setitem__(k+'0',time.time())); o.register_forward_hook(lambda *a: (T.__setitem__(k,T.get(k,0)+time.time()-T[k+'0']),T.__setitem__(k+' n',T.get(k+' n',0)+1))[0] and None)
hook(m.model.talker,'talker+sub'); wrap(m.model.talker.code_predictor,'generate','sub')
torch.manual_seed(1); t=time.time()
with profile(activities=[ProfilerActivity.CPU]) as p: o,sr=m.generate_voice_clone(text=["Why would you say that?"],language=['English'],voice_clone_prompt=P,max_new_tokens=160)
print('total %.1f'%(time.time()-t),len(o[0])/sr,T); print(p.key_averages().table(sort_by='self_cpu_time_total',row_limit=14,max_name_column_width=40))
