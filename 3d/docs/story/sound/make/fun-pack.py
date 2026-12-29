"""The spoken lines of the round of fun into the game's voice files. The old lines aren't touched: the new ones are laid behind them as whole mp3 frames, so nothing is encoded twice.
python fun-pack.py lines.md ids.json folder[,folder…] voicedir base-git-ref [scene …]      ids.json = node scripts/story/check.mjs jerusalem2 --lines (of the branch that builds); base = where the files without new lines are (e.g. origin/ci/story-fun)
A line that stands in no scene yet goes to HOME: the toys of the yard. Two takes of one line: `<id>` and `<id>-b`."""
import sys,os,json,re,subprocess,collections,hashlib; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
import numpy as np,soundfile as sf; from voice import *; from importlib import import_module; JB=import_module('fun-jobs'); BD=import_module('fun-bend')
ROOM=room(.34,4.,3000,12,.5)[:,0]; CELLAR=room(.62,3.2,2400,13,.6)[:,0]; DRAIN=room(1.0,2.2,1900,14,.7)[:,0]; COURT=street(5)[:,0]; OPEN=room(1.3,26,3000,31,.9)[:,0]
IR={**{s:(OPEN,.12) for s in('rail','oil','boy','race')},'home':(COURT,.12),**{s:(ROOM,.22) for s in('bread','elazar','loaf','door')},'three':(CELLAR,.25),'below':(DRAIN,.35)}; LOW={'door':-1,'elazar':-2,'three':-3,'loaf':-2,'below':-4,'bed':-5}
GAME=dict(grown='her',miri='miri',uncle='uncle',athenian='athenian'); AIR=dict(her='breath-girl',miriam='breath-girl',elazar='breath-boy')
SCREAM=dict(L12=(400,5,1.9),L44=(400,5,1.9),L44b=(440,7,2.6))      # he imitates his mother: high for him; Shappira sounds just like it. The second one is worse
def lid(who,t):
    h=2166136261
    for c in who+'|'+t: h=((h^ord(c))*16777619)&0xffffffff
    s=''; d='0123456789abcdefghijklmnopqrstuvwxyz'
    while h: s=d[h%36]+s; h//=36
    return who+'-'+s
def trim(x): e=env(x,100); d=20*np.log10(e+1e-6); on=np.where(d>max(d.max()-40,np.percentile(d,8)+7))[0]; return x[max(0,on[0]*480-int(.06*SR)):min(len(x),(on[-1]+1)*480+int(.10*SR))]
def holes(x,most=.10):      # where nobody speaks inside a line
    e=env(x,100); q=20*np.log10(e+1e-6)<20*np.log10(e.max())-34; o=[]; a=None
    for i,v in enumerate(q):
        if v and a is None: a=i
        if not v and a is not None: o+=[(a,i)] if (i-a)/100>=most and a else []; a=None
    return o
def tight(x,most):
    for a,b in reversed(holes(x,most)): k=int(most*SR/2); x=np.concatenate([x[:a*480+k],x[b*480-k:]])
    return x
def gasp(x,v):      # real breaths where the line pauses: one before it, one inside
    f=f'takes/fun/{AIR.get(v)}.wav'
    if not os.path.exists(f): return x
    b=load(f); b=b*(10**(-13/20))*np.sqrt((x**2).mean()/max((b**2).mean(),1e-9)); h=holes(x,.05); o=[b[:int(.45*SR)]*np.linspace(1,.6,len(b[:int(.45*SR)]))]
    if h: i=int(np.mean(max(h,key=lambda q:q[1]-q[0]))*480); c=speed(b,1.08); return np.concatenate([fade(o[0],.03,.08),fade(x[:i],.002,.02),fade(c[:int(.4*SR)],.03,.08),fade(x[i:],.02,.002)])
    return np.concatenate([fade(o[0],.03,.08),x])
def ready(f,j,s):
    x=trim(load(f)); x=tight(x,1.2 if '…' in j['text'] else .7)
    if j['name'].split('_')[0] in SCREAM: y=BD.scream(x,SR,*SCREAM[j['name'].split('_')[0]]); x=y/np.abs(y).max()*.7
    elif j.get('shout'): r=48000; y=BD.world(x,r,1.05); y=BD.press(y,r,2.2); x=y/np.abs(y).max()*.7
    if j['name'].split('_')[0] in JB.BREATH: x=gasp(x,j['voice'])
    x=fade(bp(x,75,None),.015,.07); lu=loud(x); ir,w=IR.get(s,(None,0)); ir,w=(COURT,.45) if j.get('shout') and s in('home','race') else (ir,w)
    if ir is not None: y=np.concatenate([x,np.zeros(int((.10 if ir is ROOM else .3)*SR))]); x=fade(y+fftconvolve(y,ir)[:len(y)]*w,.004,.12)
    x=x*10**((-18+LOW.get(s,0)+(-4 if j.get('whisper') else 2 if j.get('shout') else 0)-lu)/20); return x*min(1,.84/np.abs(x).max())
def frames(b):
    i=10+((b[6]&127)<<21|(b[7]&127)<<14|(b[8]&127)<<7|b[9]&127) if b[:3]==b'ID3' else 0; o=[]
    while i+4<=len(b):
        if b[i]!=0xff or b[i+1]!=0xfb: i+=1; continue
        k=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320][b[i+2]>>4]; n=144000*k//[44100,48000,32000][b[i+2]>>2&3]+(b[i+2]>>1&1)
        if i+n>len(b): break
        o.append(b[i:i+n]); i+=n
    return b[:b.index(o[0])],o
def encode(x,f): sf.write(f+'.wav',x,SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f+'.wav','-ac','1','-ar','32000','-c:a','libmp3lame','-b:a','56k','-reservoir','0',f],check=True); os.remove(f+'.wav'); return open(f,'rb').read()
def join(old,new):
    if not old: return new,0.
    h,a=frames(old); _,b=frames(new); info=bytearray(a[0]); k=max(info.find(b'Info'),info.find(b'Xing')); assert k>0,'no Info frame'; n=len(a)-1; body=a[1:]+b[1:]
    if info[k+7]&1: info[k+8:k+12]=len(body).to_bytes(4,'big')
    if info[k+7]&2: info[k+12:k+16]=(len(info)+sum(map(len,body))).to_bytes(4,'big')
    return h+bytes(info)+b''.join(body),n*1152/32000
if __name__=='__main__':
    md,ids,src,out,base=sys.argv[1:6]; only=sys.argv[6:]; src=src.split(','); I=json.load(open(ids)); J=JB.jobs(md); by=collections.defaultdict(list); [by[l['text']].append(l) for l in I]; S=collections.OrderedDict((l['scene'],[]) for l in I); no=[]
    MOVE=dict(M='rail oil door elazar loaf three home'.split(),C=['three'],B=['bed','below'],R=['race','home'],H=['home','boy'],O=['bread','home'],S=['bread','home'],L=['home'])
    for j in J:
        L=[l['scene'] for l in by[j['text']] if l['scene'] in MOVE[j['name'][0]] and l['who'] in(j['voice'],'her',GAME.get(j['voice']))] or (['home'] if j['name'][0]=='L' else [])
        f=[f"{d}/{j['name']}.wav" for d in src if os.path.exists(f"{d}/{j['name']}.wav")]
        if not L: no.append(j['name']+' has no scene')
        if not f: no.append(j['name']); continue
        [S.setdefault(s,[]).append((j,f[-1])) for s in dict.fromkeys(L)]
    for s,L in S.items():
        if not L or only and s not in only: continue
        p=f'3d/assets/story/jerusalem/voice/v2-{s}'; g=lambda e:subprocess.run(['git','-C',H,'show',f'{base}:{p}.{e}'],capture_output=True); a=g('mp3'); old,m=(a.stdout,json.loads(g('json').stdout)) if a.returncode==0 else (b'',{}); had=len(m)
        o=[np.zeros(int(.08*SR))]; at=.08; q={}
        for j,f in L:
            x=ready(f,j,s); d=len(x)/SR; v=j['voice']; k=lid('her',j['text']) if v in('grown','miri') and j['name'][0]=='B' else lid(GAME.get(v,v),j['text']); k='miri-'+k.split('-',1)[1] if v=='miri' and j['name'][0]=='B' else k; k+='-b' if j['name'].split('_')[0].endswith('b') else ''
            if k in m: del m[k]
            q[k]=[round(at,3),round(at+d,3)]; o+=[x,np.zeros(int(.05*SR))]; at+=d+.05
        w=f'{out}/v2-{s}.mp3'; os.makedirs(out,exist_ok=True); b,off=join(old,encode(np.concatenate(o+[np.zeros(int(.1*SR))]),w)); open(w,'wb').write(b); m.update({k:[round(a+off,3),round(b_+off,3)] for k,(a,b_) in q.items()}); json.dump(m,open(w[:-3]+'json','w')); print(s.ljust(8),had,'+',len(q),'lines, %.0f s, %.0f KB'%(off+at,len(b)/1024))
    print('not there yet:',no)
