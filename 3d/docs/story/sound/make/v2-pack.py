"""Jerusalem, second telling: one file a scene out of the spoken lines.   python v2-pack.py ids.json lines.md folder-with-the-lines outdir [scene …]
ids.json = node scripts/story/check.mjs jerusalem2 --lines  → outdir/v2-<scene>.mp3 + .json"""
import sys,os,json,subprocess,collections; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode=True; from voice import *; from importlib import import_module; V=import_module('v2-lines')
ids,md,src,out=sys.argv[1:5]; only=sys.argv[5:]; os.makedirs(out,exist_ok=True); T=V.table(md); by=collections.defaultdict(list); [by[V.J.n(t['text']).__repr__()].append(t) for t in T]
NUMS=dict(up=5,court=5,round=5,gold=5,gate=5,boy=5,rail=6,lamps=6,oil=6,city=6,flour=1,bread=1,roof=2,errand=3,street=3,wrong=3,goat=4,yard=7,door=8,thin=9,elazar=10,knocking=11,three=11,again=12,loaf=12,lid=14,below=15,hollow=15,field=15,morning=15)
WHO=dict(her='SHAPPIRA',miriam='MIRIAM',miri='MIRIAM',father='ABBA',mother='IMA',mama='IMA',yose='YOSE',shimon='SHIMON',oldshimon='SHIMON',potter='THE POTTER',elazar='ELAZAR',tall='ELAZAR',oldman='THE OLD MAN',lulu='LULU',maid='THE MAID',roofman='A MAN ON THE ROOF',two2='A MAN OUTSIDE')
ROOM=room(.34,4.,3000,12,.5)[:,0]; CELLAR=room(.62,3.2,2400,13,.6)[:,0]; DRAIN=room(1.0,2.2,1900,14,.7)[:,0]; COURT=street(5)[:,0]
OPEN=room(1.3,26,3000,31,.9)[:,0]
IR={**{s:(OPEN,.12) for s in('court','round','gold','gate','boy','rail','lamps','oil')},'up':(DRAIN,.10),**{s:(ROOM,.22) for s in('flour','bread','errand','goat','door','elazar','again','loaf')},'three':(CELLAR,.25),'lid':(CELLAR,.16),'below':(DRAIN,.35),'yard':(COURT,.12),'street':(COURT,.10),'wrong':(COURT,.10)}; LOW={'door':-1,'elazar':-2,'knocking':-3,'three':-3,'again':-2,'loaf':-2,'lid':-3,'below':-4,'hollow':-5,'field':-2,'yard':-1}
def trim(x): e=env(x,100); d=20*np.log10(e+1e-6); on=np.where(d>max(d.max()-40,np.percentile(d,8)+7))[0]; return x[max(0,on[0]*480-int(.06*SR)):min(len(x),(on[-1]+1)*480+int(.10*SR))]
def tight(x,most):       # a pause inside a line longer than `most` seconds: the rest of it goes (the player waits for nothing)
    e=env(x,100); d=20*np.log10(e+1e-6); q=d<d.max()-36; o=[]; i=0; cut=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]==q[i]: j+=1
        n=(j-i)*480; y=x[i*480:j*480]
        if q[i] and i>0 and j<len(q) and n>most*SR: k=int(most*SR/2); y=np.concatenate([y[:k]*np.linspace(1,.6,k),y[-k:]*np.linspace(.6,1,k)]); cut+=n-2*k
        o.append(y); i=j
    return np.concatenate(o+[x[len(q)*480:]]),cut/SR
CUT=0.
S=collections.OrderedDict(); [S.setdefault(l['scene'],collections.OrderedDict()).setdefault(l['id'],l) for l in json.load(open(ids))]; tot=0
for s,L in S.items():
    if only and s not in only: continue
    o=[np.zeros(int(.08*SR))]; at=.08; m={}; no=[]
    for i,l in L.items():
        q=[t for t in by[V.J.n(l['text']).__repr__()] if t['who'] in(WHO.get(l['who'],''),'HER')]; q=sorted(q,key=lambda t:abs(t['scene']-NUMS.get(s,t['scene'])))
        if not q: no.append(l['who']+': '+l['text']); continue
        for t in {t['voice']:t for t in q if t['scene']==q[0]['scene']}.values():
            f=f"{src}/{t['no']}_{t['voice']}.wav"; k=i if t['who']!='HER' or t['voice']!='miri' else 'miri-'+i.split('-',1)[1]
            if not os.path.exists(f): no.append(t['no']+' '+t['voice']); continue
            x=trim(load(f)); x,c_=tight(x,.75 if '…' in t['text'] else .42); CUT+=c_; x=fade(bp(x,75,None),.02,.07); lu=loud(x)
            if s in IR: ir,w=IR[s]; y=np.concatenate([x,np.zeros(int((.10 if ir is ROOM else .25)*SR))]); x=fade(y+fftconvolve(y,ir)[:len(y)]*w,.004,.12)
            x=x*10**((-18+LOW.get(s,0)+(-4 if t['whisper'] else 0)-lu)/20); x=x*min(1,.79/np.abs(x).max()); d=len(x)/SR; m[k]=[round(at,3),round(at+d,3)]; o+=[x,np.zeros(int(.05*SR))]; at+=d+.05
    if not m: continue
    w=f'{out}/v2-{s}.wav'; sf.write(w,np.concatenate(o),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ac','1','-ar','32000','-c:a','libmp3lame','-b:a','56k',w[:-3]+'mp3'],check=True); os.remove(w); json.dump(m,open(w[:-3]+'json','w')); tot+=os.path.getsize(w[:-3]+'mp3'); print(s,f'{at:.1f} s, {at*.125:.1f} MB decoded',len(m),'lines; missing:',no)
print('%.2f MB'%(tot/1048576),'pauses shortened by %.1f s'%CUT)
