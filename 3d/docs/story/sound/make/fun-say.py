"""The round of fun: new lines out of the kept takes. Same model, same takes, same three moods as v2-lines.py; on top of that `feel` takes (shout, laugh, breathless …) that a voice makes out of itself.
python fun-say.py lines jobs.json outdir [seeds=3] [batch=4]     jobs = [{name, voice, take?, text, said?, want?, whisper?}]   → outdir/<name>.wav + heard.json (words, pitch, likeness, machine time)
python fun-say.py feels jobs.json outdir                         the same, but EVERY seed is kept as <name>~<seed>.wav: for laughs, where one picks
voice: v2-lines.py's names (her, miriam, father … e_her, e_senbi …); take: plain | lively | quiet | the name of a wav in takes/fun with its words in takes/fun/fun.json
Run it in the working folder of setup.sh (hf/, takes/)."""
import sys,os,json,glob,time,re; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
import numpy as np,soundfile as sf,librosa,torch; from importlib import import_module
TH=int(os.environ.get('THREADS','2')); torch.set_num_threads(TH)
V=import_module('v2-lines'); jer=V.plain; G=import_module('egypt-v2'); J=V.J
def take(v,mood):
    new=json.load(open('takes/fun/fun.json')) if os.path.exists('takes/fun/fun.json') else {}
    if mood in(None,'plain') and v in new: mood=v
    if mood in('lively','quiet'): R=json.load(open('takes/v2m/moods.json')); return f'takes/v2m/{v}_{mood}.wav',R[f'{v}_{mood}']
    if mood not in(None,'plain'): return f'takes/fun/{mood}.wav',new[mood]
    return G.plain(v) if v.startswith('e_') else jer(v)
def ref(v,mood): f,t=take(v,mood); x,sr=sf.read(f); return x,sr,t
def ear():      # who is it: ECAPA, trained on real people's voices (Apache 2.0)
    from speechbrain.inference.speaker import EncoderClassifier; p=glob.glob('hf/hub/models--speechbrain--spkrec-ecapa-voxceleb/snapshots/*')[0]; m=EncoderClassifier.from_hparams(source=p,savedir='hf/ecapa',overrides=dict(pretrained_path=p))
    def e(x,sr): y=librosa.resample(np.asarray(x,'f'),orig_sr=sr,target_sr=16000) if sr!=16000 else np.asarray(x,'f'); v=m.encode_batch(torch.tensor(y)[None])[0,0].numpy(); return v/np.linalg.norm(v)
    return e
def known(v):      # who the player knows: the middle of this person's lines in the game, and between which pitches they speak (same.json from fun-same.py game)
    R=[r for r in (json.load(open('same.json')) if os.path.exists('same.json') else {}).values() if r['kind']=='game' and r['voice']==v and r['secs']>=1.2]
    if len(R)<3: return None
    e=np.mean([r['e'] for r in R],0); return e/np.linalg.norm(e),float(np.percentile([r['hz'] for r in R if r['hz']],10)),float(np.percentile([r['hz'] for r in R if r['hz']],90))
LOW={'father','shimon','oldshimon','tall','uncle','athenian','roofman','potter','oldman','e_grandpa','e_chanan','z5','e5','r5','o5','n5','g5','n6','g6','q5','p5','v5','c6','c6b','x6','x6b','kam','kamb','guy','guyb','win','winb','gus','gusb','feia','feic','p5q','plaf','clk'}
def tone(x,sr,v):      # like v2-lines.hz, but a shout isn't taken for its own undertone: nobody but the men goes under 100 Hz
    g,q,_=librosa.pyin(librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000),fmin=60 if v in LOW else 105,fmax=600,sr=16000,hop_length=320); g=g[q]; return (float(np.median(g)),float(np.std(12*np.log2(g/np.median(g))))) if len(g)>4 else (0.,0.)
def weak(b,j): return b['ok']<.93 or b['like']<j.get('least',.42 if b['secs']<1 else .5 if b['secs']<1.6 else .58) or b.get('off',0)>j.get('off',2.) or not .45<b['pace']<1.5      # speak it again?
def shorter(m,front=75):      # the decoder turns the whole model take into sound again before each line, a third of the time for a short one; six seconds of run-up give the same sound (38 dB under)
    st=m.model.speech_tokenizer; f=st.decode; st.R=[0]
    def g(L,*a,**k):
        c=[max(0,r-front) for r in st.R] if len(st.R)==len(L) else [0]*len(L); w,sr=f([{'audio_codes':q['audio_codes'][n:]} for q,n in zip(L,c)],*a,**k); return [np.concatenate([np.zeros(n*1920,'f'),x]) for x,n in zip(w,c)],sr
    st.decode=g; return st
if __name__=='__main__':
    if sys.argv[1]=='again':
        D=sys.argv[2]; B=json.load(open(D+'/heard.json'))
        for n,r in B.items():
            K_=known(r['voice']); x,sr=sf.read(f'{D}/{n}.wav'); p,sw=tone(x,sr,r['voice']); off=0 if not K_ or not p else max(0,12*np.log2(K_[1]/p),12*np.log2(p/K_[2])); r['sc']=round(r['sc']+.25*(r.get('off',0)-off),2); print(n,r['hz'],'->',round(p),r.get('off'),'->',round(off,1)); r.update(hz=round(p),swing=round(sw,1),off=round(off,1))
        json.dump(B,open(D+'/heard.json','w'),ensure_ascii=False,indent=0); sys.exit()
    from qwen_tts import Qwen3TTSModel; from faster_whisper import WhisperModel
    keep=sys.argv[1]=='feels'; jobs=json.load(open(sys.argv[2])); D=sys.argv[3]; opt=dict(a.split('=') for a in sys.argv[4:]); N=int(opt.get('seeds',3)); B=int(opt.get('batch',4)); os.makedirs(D,exist_ok=True); log=D+'/heard.json'; best=json.load(open(log)) if os.path.exists(log) else {}
    t0=time.time(); m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16); W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=TH); E=ear(); m.model.speech_tokenizer.model.to(torch.float32); st=shorter(m); print('loaded in %d s'%(time.time()-t0),flush=True)
    torch.set_num_threads(TH); tm=0.; ts=0.
    for s in range(1,N+1):
        Q={}; [Q.setdefault((j['voice'],j.get('take') or 'plain'),[]).append(j) for j in jobs if (f"{j['name']}~{s}" not in best if keep else j['name'] not in best or (best[j['name']]['s']<s and weak(best[j['name']],j)))]
        for (v,mood),K in Q.items():
            x,sr,t=ref(v,mood); P=m.create_voice_clone_prompt(ref_audio=(x,sr),ref_text=t); a,b,_=ref(v,'plain'); e0=E(a,b); K_=known(v)
            for i in range(0,len(K),B):
                k=K[i:i+B]; t1=time.time(); st.R=[int(P[0].ref_code.shape[0])]*len(k); torch.manual_seed(1000*s+i); o,sr=m.generate_voice_clone(text=[j.get('said') or V.say(j['text']) for j in k],language=['English']*len(k),voice_clone_prompt=P*len(k),max_new_tokens=int(opt.get('most',160))); dt=time.time()-t1; tm+=dt; ts+=sum(map(len,o))/sr
                for j,y in zip(k,o):
                    w=j.get('want',j['text']); h=' '.join(q.text for q in W.transcribe(np.pad(librosa.resample(y.astype('f'),orig_sr=sr,target_sr=16000),4000),language='en')[0]).strip(); ok=J.near(re.sub('Shappira','Shapira',w),re.sub('Shap[eir]+a','Shapira',h)); p,sw=tone(y,sr,v); on=np.where(np.abs(y)>np.abs(y).max()*.03)[0]; d=(on[-1]-on[0])/sr; pace=d/(.25+.058*len(w)); ev=E(y,sr); like=float(ev@(K_[0] if K_ else e0)); off=0 if not K_ or not p else max(0,12*np.log2(K_[1]/p),12*np.log2(p/K_[2]))      # half steps outside of where they usually speak
                    sc=ok*4-2*abs(np.log(max(pace,.05)/(.85 if mood!='quiet' else 1.05)))+(.18*min(sw,5) if mood=='lively' else 0)+4*like-.25*off; r=dict(off=round(off,1),ok=round(ok,2),pace=round(pace,2),swing=round(sw,1),hz=round(p),like=round(like,2),secs=round(d,2),s=s,sc=round(sc,2),voice=v,take=mood,heard=h); n=f"{j['name']}~{s}" if keep else j['name']; q=best.get(n)
                    if not q or sc>q['sc']: sf.write(f'{D}/{n}.wav',V.whisper_(y,sr) if j.get('whisper') else y,sr); best[n]=r
                    else: q['s']=s
                    print(' ',n,r,flush=True)
                json.dump(best,open(log,'w'),ensure_ascii=False,indent=0); print(s,v,mood,len(k),'lines, %.1f s spoken in %.0f s'%(sum(map(len,o))/sr,dt),flush=True)
    if ts: print('machine time: %.0f s for %.1f s of speech = %.1f s a spoken second (%d threads, batches of %d)'%(tm,ts,tm/ts,TH,B))
