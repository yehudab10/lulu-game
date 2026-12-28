"""Egypt, second telling: every line, with the machinery of v2-lines.py (three moods a person).   python egypt-v2.py refs | moods | lines ids.json outdir [voice …] [again=1] | pack ids.json outdir-of-lines voice-folder
ids.json = node scripts/story/check.mjs egypt2 --lines"""
import sys,os,json,re,glob; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
from importlib import import_module; V=import_module('v2-lines'); T=import_module('egypt-voices').TXT; NT=import_module('family-voices').NT
REF=dict(her=('takes/eg/her_1.wav',10.9,T['her'][:4]),grandpa=('takes/eg/grandpa_1.wav',12.3,T['grandpa'][:4]),chanan=('takes/eg/hanan_2.wav',10.8,T['hanan'][:4]),senbi=('takes/eg/senbi_1.wav',None,T['senbi']),man=('takes/eg/man_1.wav',None,T['man']),third=('takes/eg/third_1.wav',None,T['third']),voices=('takes/eg/third_1.wav',None,T['third']),ringed=('takes/eg/ringed_1.wav',None,T['ringed']),meryt=('takes/eg/meryt_1.wav',None,T['meryt']),woman=('takes/qwen/oro_c_1.wav',None,["I heard.","How long?","And?"]),hadas=('takes/fa/noaa_14.wav',None,NT))
QUIET={'awake','lentils','wall'}; Q_={"For a second.","Yes.","No, sweetheart. We can't.","Yes. …I liked him too.","They got killed on the way. I knew them.","Can't we just keep him?","I'd have named him anyway.","So he's all gone.","Give him back.","He should be in his own bed. I can't sit there and not see him.","But he'd be with somebody.","I've got two more at home.","I have to bury Paser.","Was she?","Papa?"}
def table(p):
    o=[]
    for l in json.load(open(p)):
        t=l['text']; w=l['who']; m='quiet' if (l['scene'] in QUIET and '!' not in t) or (t in Q_ and l['scene'] not in('strokes',)) else 'lively' if '!' in t or re.search(r'\b[A-Z]{3,}\b',t) else 'plain'; v='lulu' if w=='lulu' else 'e_'+w
        o.append(dict(no=l['id'],scene=0,place=l['scene'],who=w,voice=v,when='',text=t,mood='',m=m,whisper=False))
    return o
old=V.plain
def plain(v): return old(v) if v=='lulu' else (f'takes/e2/{v[2:]}.wav',' ... '.join(REF[v[2:]][2]))
V.plain=plain; V.table=table
if __name__=='__main__':
    c=sys.argv[1]
    if c=='refs':
        import soundfile as sf; os.makedirs('takes/e2',exist_ok=True)
        for k,(f,b,_) in REF.items(): x,sr=sf.read(f); sf.write(f'takes/e2/{k}.wav',x[:int(b*sr)] if b else x,sr)
    if c=='moods': V.moods(['e_'+k for k in('her','grandpa','chanan','hadas','meryt','senbi')])
    if c=='lines': opt=dict(a.split('=') for a in sys.argv[4:] if '=' in a); V.run(sys.argv[2],sys.argv[3],'0',[a for a in sys.argv[4:] if '=' not in a],int(opt.get('seeds',3)),opt.get('again')=='1')
    if c=='pack':
        import numpy as np,soundfile as sf,subprocess,collections; from voice import env,loud,load,room,street,bp,fade,fftconvolve,SR
        MUD=room(.26,3.4,2300,11,.55)[:,0]; ALLEY=street(5)[:,0]; OUT={'straw','street','noon','step','meryt','road','last'}; NIGHT={'meal':-2,'awake':-4,'knock':-4,'lentils':-4,'wall':-2}; BEHIND={'wall':('meryt','senbi'),'lentils':('meryt',),'knock':('meryt',)}
        P=sys.modules.get('v2-pack'); S=collections.OrderedDict(); [S.setdefault(l['place'],[]).append(l) for l in table(sys.argv[2])]; tot=0; os.makedirs(sys.argv[4],exist_ok=True)
        def trim(x): e=env(x,100); d=20*np.log10(e+1e-6); on=np.where(d>max(d.max()-40,np.percentile(d,8)+7))[0]; return x[max(0,on[0]*480-int(.06*SR)):min(len(x),(on[-1]+1)*480+int(.10*SR))]
        for s,L in S.items():
            o=[np.zeros(int(.08*SR))]; at=.08; m={}; no=[]
            for l in L:
                f=f"{sys.argv[3]}/{l['no']}_{l['voice']}.wav"
                if not os.path.exists(f): no.append(l['text']); continue
                if l['no'] in m: continue
                x=fade(bp(trim(load(f)),75,None),.02,.07); lu=loud(x); far=l['who'] in BEHIND.get(s,()) and not(s=='knock' and l['who']=='senbi')
                if s not in OUT and l['who']!='lulu': y=np.concatenate([x,np.zeros(int(.12*SR))]); x=fade(y+fftconvolve(y,MUD)[:len(y)]*.30,.004,.10)
                if far: r=room(.3,3.4,2400,23,.5)[:,0]; y=np.concatenate([x,np.zeros(int(.12*SR))]); y=y+fftconvolve(y,r)[:len(y)]*.8; x=fade(bp(y,140,700,1)+bp(y,700,2600,1)*.30,.01,.12)
                if s=='road' and l['who']=='voices': y=np.concatenate([x,np.zeros(int(.3*SR))]); x=fade(bp(y*.75+fftconvolve(y,ALLEY)[:len(y)]*.9,220,3000,1),.01,.2)
                x=x*10**((-18+NIGHT.get(s,0)-3*far-(4 if s=='road' and l['who']=='voices' else 0)-loud(x))/20); x=x*min(1,.79/np.abs(x).max()); d=len(x)/SR; m[l['no']]=[round(at,3),round(at+d,3)]; o+=[x,np.zeros(int(.05*SR))]; at+=d+.05
            w=f'{sys.argv[4]}/v2-{s}.wav'; sf.write(w,np.concatenate(o),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ac','1','-ar','32000','-c:a','libmp3lame','-b:a','56k',w[:-3]+'mp3'],check=True); os.remove(w); json.dump(m,open(w[:-3]+'json','w')); tot+=os.path.getsize(w[:-3]+'mp3'); print(s,f'{at:.1f} s',f'{at*.125:.1f} MB',len(m),'missing',no)
        print('%.2f MB'%(tot/1048576))
