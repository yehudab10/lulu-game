"""THE LINES OF STORY MODE, SPOKEN: one recording a line of 3d/js/features/fivemin/lines.js. It remembers the words each was made from, so after a change only that line is made again.
python five-voice.py list [1|2|3]                 what is missing, changed, or has no line any more (makes nothing)
python five-voice.py make [1|2|3] [seeds=3] [batch=4] [only=key,key]     says those (fun-say.py), picks, treats, packs → 3d/assets/fivemin/voice/*.mp3 + js/features/fivemin/voices.js
python five-voice.py pack [1|2|3] [only=…]        the same from the takes that are here already (after a change of WHERE, TAKE or loudness)
python five-voice.py hear out.json [1|2|3]        reads every packed recording back: words (faster-whisper), loudness, who it is, how fast
1, 2, 3: a chapter. Run it in the working folder of setup.sh. The takes stay there: five-lines/<key>.<what its words are remembered by>.wav"""
import sys,os,re,json,glob,subprocess; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
import numpy as np,soundfile as sf
ROOT=os.path.abspath(H+'/../../../../..'); OUT=ROOT+'/3d/assets/fivemin/voice'; JS=ROOT+'/3d/js/features/fivemin/voices.js'; REC=H+'/five-voices.json'; D='five-lines'; SR=24000
# who speaks with which take (takes-five/say/<name>.flac and words.json there; cut out of the casting's takes next door)
WHO=dict(lulu='l5b',dina='d5c',bubbe='b5c',mirel='m5a',ima='i5',fraidy='f5',leibish='e5',zaidy='z5',bathrobe='r5',
 booth='o5',malka='k5',bubby='y5',man='n6',driveway='w5',sheets='s5',getz='g6',accordion='q5',cook='h5',aunt='a5',knee='t5',bride='j5',cousin='u5',
 tape='f5',bunim='p5',mendel='v5')      # (tape: Fraidy, on an old tape in City Hall's windows)
TAKES=H+'/takes-five/say'
def takes():      # fun-say.py looks for them in the working folder
    os.makedirs('takes/fun',exist_ok=True); f='takes/fun/fun.json'; N=json.load(open(f)) if os.path.exists(f) else {}; W=json.load(open(TAKES+'/words.json'))
    for k,t in W.items():
        if N.get(k)!=t or not os.path.exists(f'takes/fun/{k}.wav'): x,sr=sf.read(f'{TAKES}/{k}.flac'); sf.write(f'takes/fun/{k}.wav',x,sr); N[k]=t
    json.dump(N,open(f,'w'),indent=0); return N
# only for the recording, never on screen: what the machine reads wrong, written the way it's said
SPELL={}
# single lines: said (what the machine reads), pick (the one take out of a round, by the end of its name), take (another take of this person), seed (take exactly this one), lu (quieter or louder than the rest), lead (seconds of nothing in front that belong to the line), where
LINE={}
if os.path.exists(H+'/five-lines.json'): q=json.load(open(H+'/five-lines.json')); SPELL,LINE=q['spell'],q['line']
def lines(ch): return json.loads(subprocess.run(['node','--no-warnings',H+'/five-lines.mjs']+([ch] if ch else []),check=True,capture_output=True,text=True).stdout)
def rec(): return json.load(open(REC)) if os.path.exists(REC) else {}
def said(l):
    t=LINE.get(l['key'],{}).get('said') or l['text']
    for a,b in SPELL.items(): t=re.sub(r'\b'+a+r'\b',b,t)
    if 'said' not in LINE.get(l['key'],{}): t=re.sub(r"\b[A-Z]{2,}\b",lambda m:m[0].lower(),t); t=t[0].upper()+t[1:]; t=re.sub(r'^…\s*','',t); t=re.sub(r"(?<!\w)'(.+?)'(?!\w)",r'"\1"',t) if ", '" in t else t
    return t[0].upper()+t[1:]
def where(l):
    w=LINE.get(l['key'],{}).get('where')
    if w: return w
    b,p=l['beat'],l['who']
    if b=='nice': return 'speaker far' if p=='zaidy' else 'speaker' if p=='bubbe' else 'car'
    if b in('night','window','street') and p=='bubbe': return 'phone'
    if b in('night','window') and p in('lulu','ima'): return 'room'
    if b in('window','street'): return 'street'
    if b=='garage': return 'garage'
    if b in('bulb','round'): return 'below'
    if b in('road','ride','hitch','alone'): return 'car'
    if b in('2.1','2.3','2.5','2.6') and p in('lulu','mirel') and l['key'] not in LOT: return 'car'
    if b=='2.2': return 'room'
    if b in('3.2','3.3') and p in('lulu','mirel') or b=='3.6' and p in('lulu','accordion') or l['key']=='cityhallplease': return 'car'
    if b in('3.7','3.8') or p=='cook': return 'room'
    if b in('4.1','4.7') and p in('lulu','mirel') or b=='4.2' and p=='mirel': return 'car'
    if b in('4.3','4.4','4.6'): return 'hall'
    if l['key']=='imsleeping': return 'next door'
    if b in('4.5','4.8','4.9'): return 'room'
    if b in('5.1','5.2','5.3'): return 'street'
    if l['key'] in('mendelsit','zaidyno'): return 'bus'
    if l['key']=='backinfivethen': return 'far below'
    if b in('5.6','5.7','5.8'): return 'lamp'
    return 'out'      # (behind Fraidy's door, too: that door is the game's, voice.js › PLACE)
HUSH=dict(lulu='l5w',mirel='m5w')      # the same two, whispering (tools: v2-lines.py › whisper_)
def hushed(l): return l['beat'] in('5.1','5.2','5.3') and l['key'] not in('yourerunning','imworking') and l['who'] in HUSH      # four in the morning: "People are sleeping."
LOT=set('thekitchen myroom wasbigger bathtub notparking ilivehere iseethat comecold couch justtonight makealeft'.split())      # said outside the car (makealeft: in chapter 3 as well, on foot)
def todo(ch,only):
    R=rec(); return [l for l in lines(ch) if (not only or l['key'] in only) and (only or R.get(l['key'],{}).get('mark')!=l['mark'] or not os.path.exists(f"{OUT}/{l['key']}.mp3"))]
# ── treating a line ──
def loud(x):
    import pyloudnorm as pl
    try: v=pl.Meter(SR).integrated_loudness(np.pad(x,(0,max(0,int(.45*SR)-len(x)))))
    except Exception: v=-70
    return v if np.isfinite(v) else 20*np.log10(np.sqrt((x**2).mean())+1e-9)
def bp(x,lo,hi,n=2):
    from scipy.signal import butter,sosfiltfilt
    s=butter(n,[lo/(SR/2),min(hi,SR/2*.98)/(SR/2)],'band',output='sos'); return sosfiltfilt(s,np.pad(x,2000))[2000:-2000]
def peak(x,f,g,q=1.2):      # a bump of g dB at f
    from scipy.signal import lfilter
    A=10**(g/40); w=2*np.pi*f/SR; a=np.sin(w)/2/q; b=[1+a*A,-2*np.cos(w),1-a*A]; c=[1+a/A,-2*np.cos(w),1-a/A]; return lfilter(np.array(b)/c[0],np.array(c)/c[0],x)
def limit(x,top=.84):      # the highest peaks give way, 3 ms ahead of time
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    n=int(.003*SR)*2+1; g=np.minimum(1,top/np.maximum(abs(x),1e-9)); return x*uniform_filter1d(minimum_filter1d(g,n*2),n)
def echo(x,rt,hi,wet,first=.004,seed=4):      # a small room out of noise that dies away; `first`: when its first wall answers
    from scipy.signal import fftconvolve
    r=np.random.default_rng(seed); n=int(rt*SR); t=np.arange(n)/SR; h=r.standard_normal(n)*np.exp(-6.9*t/rt); h=bp(np.pad(h,(int(first*SR),0)),160,hi); y=fftconvolve(np.pad(x,(0,len(h))),h)[:len(x)+len(h)]; return np.pad(x,(0,len(h)))+y/np.sqrt((y**2).mean())*np.sqrt((x**2).mean())*wet
def flat(x,k):      # evens out loud and soft, as a phone does
    from scipy.ndimage import uniform_filter1d
    e=np.sqrt(uniform_filter1d(x**2,int(.03*SR)))+1e-4; return x*(e/e.max()+.02)**(-k)
def treat(x,w,lu=-18.,cut=False):
    on=np.where(abs(x)>abs(x).max()*.02)[0]; x=x[max(0,on[0]-int(.02*SR)):on[-1]+int((.0 if cut else .1)*SR)].astype(float); x=bp(x,75,11000); a,b=int(.006*SR),int((.012 if cut else .07)*SR); x[:a]*=np.linspace(0,1,a); x[-b:]*=np.linspace(1,0,b)
    if w in('car','ride'): x=echo(x,.09,3500,.13)
    elif w=='bus': x=echo(x,.2,3800,.16,.008)
    elif w=='speaker': x=np.tanh(2.2*flat(bp(x,260,4300),.35)/abs(x).max())/2.2; x=echo(peak(peak(x,900,3),2300,3),.1,3500,.25)
    elif w=='speaker far': x=echo(x,.45,2600,.9,.02); x=bp(x,260,2600); x=echo(x,.1,3000,.2)
    elif w=='phone': x=peak(flat(bp(x,320,3500,3),.35),1600,3)
    elif w=='room': x=echo(x,.28,4500,.14,.007)
    elif w=='hall': x=echo(x,1.1,3600,.19,.014)      # City Hall at night: marble, nobody there
    elif w=='next door': x=echo(bp(x,120,1700),.5,2200,.3,.01)
    elif w=='lamp': x=echo(x,.38,6500,.15,.006)      # the lamp room: all glass and iron
    elif w=='far below': x=echo(bp(x,220,3000),.6,2000,.22,.05)      # out of a car window, down on the road, going away
    elif w=='garage': x=echo(x,.55,4200,.24,.009)
    elif w=='street': x=echo(x,.5,3000,.12,.03)
    elif w=='below': x=bp(x,180,4500); x=echo(x,.9,1700,.25,.06)      # (darker or wetter than this and nobody hears that it's "push")
    on=np.where(abs(x)>abs(x).max()*.004)[0]; x=x[:on[-1]+1]; b=min(len(x),int((.01 if cut else .03)*SR)); x[-b:]*=np.linspace(1,0,b); x=limit(x*10**((lu-loud(x))/20)); return limit(x*10**((lu-loud(x))/20))
MEN=('zaidy','leibish','bathrobe','booth','man','getz','accordion','bunim','mendel')
def measure(D,J):      # what fun-say.py doesn't look at: does each sentence end as its punctuation says, are the names right → D/ends.json
    from importlib import import_module; E=import_module('five-end'); f=D+'/ends.json'; R=json.load(open(f)) if os.path.exists(f) else {}
    for n in json.load(open(D+'/heard.json')):
        j=J.get(n.split('~')[0])
        if not j or n in R: continue
        x,sr=sf.read(f'{D}/{n}.wav'); p=E.ipa(x,sr); R[n]=dict(ends=E.sentences(x,sr,j.get('line') or j['text'],j.get('who') in MEN),ipa=p,names=E.names(j['text'],p)); json.dump(R,open(f,'w'),ensure_ascii=False,indent=0)
def pick(dirs,L):      # the best of all takes of a line, with what's wrong counted against it → five-lines/, and what was left to choose from
    import shutil; H_=json.load(open(D+'/heard.json')) if os.path.exists(D+'/heard.json') else {}
    from importlib import import_module; E_=import_module('five-end'); N=E_.names; A={}      # (how high each of them usually speaks: a line far off that is somebody else's)
    for d in dirs:
        for r in json.load(open(d+'/heard.json')).values(): r['hz'] and A.setdefault(r['voice'],[]).append(r['hz'])
    A={v:float(np.median(a)) for v,a in A.items()}
    for k,l in L.items():
        n=f"{k}.{l['mark']}"; C=[]
        for d in dirs:
            h=json.load(open(d+'/heard.json')); e=json.load(open(d+'/ends.json'))
            for t,r in h.items():
                if re.split('[~+]',t)[0]!=n or t not in e: continue
                bad=[w for w in (E_.judge(q,g) for q,g,_ in e[t]['ends']) if w]+[b for b in N(l['text'],e[t]['ipa']) if not (b=='Bubbe' and 'bubb' in r['heard'].lower() and 'b l ʌ b i' not in e[t]['ipa'])]+(['spelled out'] if re.search(r'\b[A-Z]-[A-Z]\b',r['heard']) else []); high=(6 if r['hz']>140 else 0) if r['voice'] in HUSH.values() else max(0,abs(12*np.log2((r['hz'] or 1)/A[r['voice']]))-2); C.append((r['sc']-.25*high-1.5*len(bad)-(2 if r['ok']<.9 else 0)-(1.5 if r['like']<.45 else 0),f'{d}/{t}.wav',r,bad,e[t]))
        if k in LINE and 'pick' in LINE[k]: C=[c for c in C if c[1].endswith(LINE[k]['pick']+'.wav')] or C
        if hushed(l): C=[c for c in C if '+w' in c[1]] or C
        if not C: continue
        C.sort(key=lambda c:-c[0]); s,f,r,bad,e=C[0]; shutil.copy(f,f'{D}/{n}.wav'); H_[n]={**r,'from':f}; print(f"{k:12} {s:5.2f} of {len(C)} | {r['hz']} Hz like {r['like']} ok {r['ok']} {' '.join(bad).upper():8} | {l['text']} → {r['heard']}")
    json.dump(H_,open(D+'/heard.json','w'),ensure_ascii=False,indent=0)
def pack(L):
    os.makedirs(OUT,exist_ok=True); R=rec(); heard=json.load(open(D+'/heard.json')) if os.path.exists(D+'/heard.json') else {}
    for l in L:
        k=l['key']; o=LINE.get(k,{}); f=f"{H}/takes-five/shouts/{o['file']}" if 'file' in o else f"{D}/{k}.{l['mark']}.wav"
        if not os.path.exists(f): print('no take for',k); continue
        x,sr=sf.read(f); assert sr==SR; w=where(l); y=treat(x,w,o.get('lu',-20. if hushed(l) else -18.),l['text'].endswith('—')); y=np.r_[np.zeros(int(o.get('lead',0)*SR)),y]; t=f'{D}/_.wav'; sf.write(t,y,SR); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',t,'-ac','1','-ar',str(SR),'-c:a','libmp3lame','-b:a','48k','-map_metadata','-1',f'{OUT}/{k}.mp3'],check=True)
        h=heard.get(f"{k}.{l['mark']}",{}); R[k]=dict(mark=l['mark'],secs=round(len(y)/SR,2),said=said(l),where=w,seed=h.get('s'))
    now={l['key'] for l in lines('')}
    for k in [k for k in R if k not in now]: del R[k]; os.path.exists(f'{OUT}/{k}.mp3') and os.remove(f'{OUT}/{k}.mp3'); print('no such line any more:',k)
    json.dump(R,open(REC,'w'),indent=0,sort_keys=True); order=[l['key'] for l in lines('') if l['key'] in R]; head=open(JS).read().split('export')[0]
    open(JS,'w').write(head+'export const VOICES = {\n'+''.join(f'    {json.dumps(k) if "-" in k else k}: ["{R[k]["mark"]}", {R[k]["secs"]}],\n' for k in order)+'};\n'); print(len(order),'recordings,',round(sum(os.path.getsize(f'{OUT}/{k}.mp3') for k in order)/1024),'KB,',round(sum(R[k]['secs'] for k in order)),'s')
if __name__=='__main__':
    c=sys.argv[1]; ch=next((a for a in sys.argv[2:] if a in('1','2','3','4','5','6')),''); opt=dict(a.split('=',1) for a in sys.argv[2:] if '=' in a); only=set(opt['only'].split(',')) if 'only' in opt else None
    if c=='list':
        R=rec(); L=lines(ch); T=todo(ch,None); print(len(L),'lines,',len(T),'to make:',' '.join(l['key']+('' if l['key'] not in R else '*') for l in T),'(* its words have changed)'); gone=set(R)-{l['key'] for l in lines('')}; gone and print('no line any more:',*gone)
    if c=='make':
        L=todo(ch,only); os.makedirs(D,exist_ok=True); N=takes(); v=lambda l:LINE.get(l['key'],{}).get('take') or WHO[l['who']]; no=[l['key'] for l in L if v(l) not in N]; no and print('nobody has a take for',*no); L=[l for l in L if v(l) in N]; J=[dict(name=f"{l['key']}.{l['mark']}",voice=v(l),text=re.sub('…','',l['text']),said=said(l)) for l in L if 'file' not in LINE.get(l['key'],{})]; J.sort(key=lambda j:(j['voice'],len(j['said']))); json.dump(J,open(D+'/jobs.json','w'),ensure_ascii=False,indent=0)
        if J: subprocess.run([sys.executable,H+'/fun-say.py','lines',D+'/jobs.json',D,f"seeds={opt.get('seeds',3)}",f"batch={opt.get('batch',4)}"],check=True)
        pack(L)
    if c=='share':      # one machine's part of a big round (.github/workflows/five-voices.yml): python five-voice.py share jobs.json out nr of
        q=json.load(open(sys.argv[2])); nr,of=int(sys.argv[4]),int(sys.argv[5]); takes(); B=[]
        for v in dict.fromkeys(j['voice'] for j in q['jobs']): K=sorted((j for j in q['jobs'] if j['voice']==v),key=lambda j:len(j['said'])); B+=[K[i:i+q['batch']] for i in range(0,len(K),q['batch'])]
        B.sort(key=lambda b:-sum(len(j['said']) for j in b)); mine=[[0,[]] for _ in range(of)]
        for b in B: m=min(mine,key=lambda m:m[0]); m[0]+=max(len(j['said']) for j in b)+12; m[1].append(b)
        os.makedirs(sys.argv[3],exist_ok=True); json.dump([j for b in mine[nr-1][1] for j in b],open('share.json','w'),ensure_ascii=False)
        if mine[nr-1][1]: subprocess.run([sys.executable,H+'/fun-say.py','feels','share.json',sys.argv[3],f"seeds={q['seeds']}",f"batch={q['batch']}"],check=True)
        if mine[nr-1][1]: measure(sys.argv[3],{j['name']:j for j in q['jobs']})
    if c=='cast':      # one machine's part of a casting (the same workflow): python five-voice.py cast jobs.json out nr of
        q=json.load(open(sys.argv[2])); nr,of=int(sys.argv[4]),int(sys.argv[5])
        for w,k in q['cast'][nr-1::of]: subprocess.run([sys.executable,H+'/five-cast.py',str(k),w],check=True)
        os.rename('takes/five',sys.argv[3])
    if c=='round':      # the lines for such a round: python five-voice.py round [1|2|3] [machines=6 seeds=4 batch=4 only=… not=… plus=lines of another chapter cast=who,who,… castseeds=5 castmachines=3]
        out=set(opt.get('not','').split(',')); plus=set(opt.get('plus','').split(',')); here=[l for l in lines(ch) if not only or l['key'] in only]; N=takes(); J=[dict(name=f"{l['key']}.{l['mark']}"+(f'+{i}' if i else ''),voice=v,text=re.sub('…','',l['text']),line=l['text'],who=l['who'],said=t) for l in lines('') if (l['key'] in plus or l['key'] in {q['key'] for q in here}) and l['key'] not in out and 'file' not in LINE.get(l['key'],{}) for v in [LINE.get(l['key'],{}).get('take') or WHO.get(l['who'])] if v in N for i,t in enumerate(LINE.get(l['key'],{}).get('try') or [said(l)])]
        J+=[{**j,'name':re.split('[+]',j['name'])[0]+'+w'+(j['name'].split('+')[1] if '+' in j['name'] else ''),'voice':HUSH[j['who']]} for j in J if any(j['name'].startswith(l['key']+'.') and hushed(l) for l in here)]      # (try: several ways to write it for the machine)
        json.dump(dict(machines=int(opt.get('machines',6)),seeds=int(opt.get('seeds',4)),batch=int(opt.get('batch',4)),jobs=J,castmachines=int(opt.get('castmachines',3)) if 'cast' in opt else 0,cast=[[w,k] for k in range(1,int(opt.get('castseeds',5))+1) for w in opt.get('cast','').split(',') if w]),open(H+'/five-github.json','w'),ensure_ascii=False,indent=0); print(len(J),'lines')
    if c=='pick': pick([a for a in sys.argv[2:] if os.path.isdir(a)],{l['key']:l for l in lines(ch) if not only or l['key'] in only})
    if c=='pack': pack([l for l in lines(ch) if not only or l['key'] in only])
    if c=='hear':
        from faster_whisper import WhisperModel; import librosa; W=WhisperModel(glob.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2); O=[]; n=lambda s:re.sub(r"[^a-z0-9' ]",'',re.sub('[-—]',' ',s.lower())).split()
        for l in lines(ch):
            f=f"{OUT}/{l['key']}.mp3"
            if not os.path.exists(f): print('NONE',l['key']); continue
            x,_=librosa.load(f,sr=SR); h=' '.join(s.text for s in W.transcribe(np.pad(librosa.resample(x,orig_sr=SR,target_sr=16000),4000),language='en',condition_on_previous_text=False)[0]).strip(); O.append(dict(key=l['key'],who=l['who'],text=l['text'],heard=h,same=n(h)==n(l['text']),lufs=round(loud(x),1),secs=round(len(x)/SR,2)))
            if not O[-1]['same']: print(f"{l['key']:12} {l['who']:8} {l['text']}  →  {h}",flush=True)
        json.dump(O,open(sys.argv[2],'w'),ensure_ascii=False,indent=0); print(sum(o['same'] for o in O),'of',len(O),'word for word; loudness',min(o['lufs'] for o in O),'to',max(o['lufs'] for o in O))
