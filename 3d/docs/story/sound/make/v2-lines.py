"""Jerusalem, second telling: every line of script/2-lines-v2.md, spoken.
python v2-lines.py moods voice …            three models of each person out of their own voice: plain (the cast), lively, quiet → takes/v2m/<voice>_<mood>.wav
python v2-lines.py lines.md outdir scene[-scene] [voice …] [seeds=3]   → outdir/<number>_<voice>.wav + heard.json. One person can be done again without touching the rest: delete their entries, or name the voice with again=1."""
import sys,os,re,glob,json,time,difflib,warnings; warnings.filterwarnings('ignore'); H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
from importlib import import_module; J=import_module('jerusalem-lines')
VOICE={'ABBA':'father','YOSE':'yose','THE POTTER':'potter','THE MAID':'maid2','A MAN ON THE ROOF':'roofman','A MAN OUTSIDE':'outman','THE OLD MAN':'oldman','LULU':'lulu'}; AGED={'IMA':('mother','mama',36),'SHAPPIRA':('her','grown',12),'MIRIAM':('miriam','miri',12),'SHIMON':('shimon','oldshimon',55),'ELAZAR':('elazar','tall',20)}
LIVELY=r'shout|excit|thrill|burst|outrag|triumph|laugh|horrif|loud|calling|delight|indign|eager|overjoy|amaz|startl|giggl|wail|bragg|breath|jolly|surprised|alarm|proud|pushing|happy|teasing|rattling|exasper|wide-eyed|blustering|bossy|mock|insist|offended|angry|urgent|sharp|cheerful'; QUIET=r'quiet|\blow\b|tired|sad|weak|hushed|sleepy|mumbl|shy|sinking|gentle|whisper|let down|careful|small|under her breath|wary|ashamed|soft'
def table(p):
    o=[]
    for l in open(p):
        c=[q.strip() for q in l.strip().strip('|').split('|')]
        if len(c)<6 or not re.match(r'\d+\.\d+$',c[0]): continue
        no,who,age,when,t,mood=c[:6]; a=int(age) if age.isdigit() else 0; W=[who]
        if who=='HER': W=['MIRIAM','SHAPPIRA'] if not re.search('Shappira|Miriam',when) else [re.search('Shappira|Miriam',when)[0].upper()]; a=17
        for w in W:
            v=VOICE.get(w) or (AGED[w][0] if a and a<AGED[w][2] else AGED[w][1]); wh='whisper' in mood or 'whisper' in when or 'mumbl' in mood; i,j=[(m.start() if (m:=re.search(r,mood)) else 99) for r in(LIVELY,QUIET)]
            o.append(dict(no=no,scene=int(no.split('.')[0]),who=who,voice=v,when=when,text=t,mood=mood,m='quiet' if wh or j<i else 'lively' if i<99 or t.count('!') else 'plain',whisper=wh))
    return o
def say(t): t=J.say(t); t=t.replace('Beis Hamikdash','Base Ha-mikdash').replace('Sukkos','Sukkus').replace('korbanos','korbonnis').replace('Elazar','Ellazar').replace('Yose has','Yosay has').replace('Yom Tov','Yom Tov'); return re.sub(r'^\W+','',t)
def hz(x,sr): import librosa,numpy as np; g,v,_=librosa.pyin(librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000),fmin=60,fmax=600,sr=16000,hop_length=320); g=g[v]; return (float(np.median(g)),float(np.std(12*np.log2(g/np.median(g))))) if len(g)>4 else (0.,0.)
def models():
    import torch; from qwen_tts import Qwen3TTSModel; from faster_whisper import WhisperModel; torch.set_num_threads(4)
    return Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16),WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=4)
CAST=json.load(open(H+'/jerusalem-cast.json'))|json.load(open(H+'/v2-cast.json')); TX=import_module('jerusalem-voices').TXT|import_module('v2-voices').TXT
def plain(v): return (f'takes/je/{CAST[v]}.wav',' ... '.join(TX[v])) if os.path.exists(f'takes/je/{CAST[v]}.wav') else (f'takes/v2/{CAST[v]}.wav',(' ' if CAST[v].startswith('lulu') else ' ... ').join(TX[CAST[v].split('_')[0] if v=='lulu' else v]))
SEEDL=["What? No! That's not true at all! Who told you that?","Ha! Look at that! I can't believe it! Come here, quick!"]; SEEDQ=["I know. It's all right. Don't say anything now.","Shh. Come here. Sit down next to me for a minute."]
def moods(names,n=4):
    import numpy as np,torch,soundfile as sf; m,W=models(); os.makedirs('takes/v2m',exist_ok=True); R=json.load(open('takes/v2m/moods.json')) if os.path.exists('takes/v2m/moods.json') else {}
    emb=lambda x,sr: (lambda e:e/np.linalg.norm(e))(m.create_voice_clone_prompt(ref_audio=(x,sr),x_vector_only_mode=True)[0].ref_spk_embedding.float().flatten().numpy())
    for v in names:
        f,t=plain(v); x,sr0=sf.read(f); P=m.create_voice_clone_prompt(ref_audio=(x,sr0),ref_text=t); e0=emb(x,sr0); h0,_=hz(x,sr0)
        for mood,L in(('lively',SEEDL),('quiet',SEEDQ)):
            c=[]; T=L*n; torch.manual_seed(31 if mood=='lively' else 32); o,sr=m.generate_voice_clone(text=T,language=['English']*len(T),voice_clone_prompt=P*len(T),max_new_tokens=80)
            for t_,y in zip(T,o):
                h,s=hz(y,sr); ok=J.near(t_,' '.join(q.text for q in W.transcribe(__import__('librosa').resample(y.astype('f'),orig_sr=sr,target_sr=16000),language='en')[0])); d=len(y)/sr; sim=float(emb(y,sr)@e0); up=12*np.log2(max(h,1)/max(h0,1)); rate=len(t_)/d
                sc=(s+.25*max(-2,min(up,5))+.10*rate if mood=='lively' else -s*.6-.25*max(-6,min(up,6))-.06*rate)-6*max(0,.975-sim)*10-(9 if ok<.85 else 0)-1.2*max(0,abs(up)-4.5); c.append((sc,round(h),round(s,1),round(d,1),round(sim,3),t_,y))
            b=max(c,key=lambda q:q[0]); sf.write(f'takes/v2m/{v}_{mood}.wav',b[6],sr); R[f'{v}_{mood}']=b[5]; json.dump(R,open('takes/v2m/moods.json','w')); print(v,mood,'plain %d Hz →'%h0,b[1],'Hz, swing',b[2],'like',b[4],flush=True)
def whisper_(x,sr):      # breath in place of most of the voice
    import numpy as np,pyworld as pw; x=x.astype('d'); f0,t=pw.harvest(x,sr); sp=pw.cheaptrick(x,f0,t,sr); ap=pw.d4c(x,f0,t,sr); y=pw.synthesize(np.zeros_like(f0),sp,np.ones_like(ap),sr)[:len(x)]; z=pw.synthesize(f0,sp,ap,sr)[:len(x)]; n=min(len(y),len(z)); y=np.concatenate([[0],np.diff(y[:n])])*.8+y[:n]*.6; y*=np.sqrt((z[:n]**2).mean()/max((y**2).mean(),1e-9)); return .85*y+.28*z[:n]
def run(md,D,scenes,voices,seeds=3,again=False):
    import numpy as np,torch,soundfile as sf,librosa; a,b=(scenes.split('-')+[scenes])[:2]; L={f"{l['no']}_{l['voice']}":l for l in table(md) if int(a)<=l['scene']<=int(b) and (not voices or l['voice'] in voices)}; os.makedirs(D,exist_ok=True); log=D+'/heard.json'; best=json.load(open(log)) if os.path.exists(log) else {}
    if again: best={k:v for k,v in best.items() if k not in L}
    m,W=models(); MT=json.load(open('takes/v2m/moods.json'))
    for s in range(1,seeds+1):
        G={}
        for k,l in L.items():
            q=best.get(k)
            if not q or (q['s']<s and (q['ok']<.93 or q['pace']>1.45 or q['pace']<.45 or (l['m']=='lively' and q['swing']<2.2))): G.setdefault((l['voice'],l['m']),[]).append(k)
        for (v,mood),K in G.items():
            f,t=plain(v) if mood=='plain' or f'{v}_{mood}' not in MT else (f'takes/v2m/{v}_{mood}.wav',MT[f'{v}_{mood}']); x,sr=sf.read(f); P=m.create_voice_clone_prompt(ref_audio=(x,sr),ref_text=t)
            for i in range(0,len(K),6):
                B=K[i:i+6]; t0=time.time(); torch.manual_seed(1000*s+i); o,sr=m.generate_voice_clone(text=[say(L[k]['text']) for k in B],language=['English']*len(B),voice_clone_prompt=P*len(B),max_new_tokens=130)
                for k,y in zip(B,o):
                    l=L[k]; h=' '.join(q.text for q in W.transcribe(np.pad(librosa.resample(y.astype('f'),orig_sr=sr,target_sr=16000),4000),language='en')[0]).strip(); ok=J.near(re.sub('Shappira','Shapira',l['text']),re.sub('Shap[eir]+a','Shapira',h)); p,sw=hz(y,sr); on=np.where(np.abs(y)>np.abs(y).max()*.03)[0]; d=(on[-1]-on[0])/sr; pace=d/(.25+.058*len(l['text']))
                    sc=ok*4-2*abs(np.log(max(pace,.05)/(.85 if l['m']=='lively' else 1.05)))+(.18*min(sw,5) if l['m']=='lively' else 0); q=best.get(k)
                    if not q or sc>q['sc']: sf.write(f'{D}/{k}.wav',whisper_(y,sr) if l['whisper'] else y,sr); best[k]=dict(ok=round(ok,2),pace=round(pace,2),swing=round(sw,1),hz=round(p),s=s,sc=round(sc,2),heard=h)
                    else: q['s']=s
                json.dump(best,open(log,'w'),ensure_ascii=False,indent=0); print(s,v,mood,len(B),round(time.time()-t0),[best[k]['ok'] for k in B],flush=True)
if __name__=='__main__':
    if sys.argv[1]=='moods': moods(sys.argv[2:])
    elif sys.argv[1]=='count':
        import collections; T=table(sys.argv[2]); print(len(T),collections.Counter(l['voice'] for l in T if l['scene']<=7),collections.Counter(l['m'] for l in T),sum(l['whisper'] for l in T))
    else: opt=dict(a.split('=') for a in sys.argv[4:] if '=' in a); run(sys.argv[1],sys.argv[2],sys.argv[3],[a for a in sys.argv[4:] if '=' not in a],int(opt.get('seeds',3)),opt.get('again')=='1')
