"""One file a scene out of single lines (<id>.wav), in the engine's format (ENGINE.md › Voices).   python pack.py chapter folder-with-the-lines outdir [who=dB …]"""
import sys,os,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from voice import *
ch,src,out=sys.argv[1:4]; MORE={k:float(v) for k,v in (a.split('=') for a in sys.argv[4:])}; ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../..'); os.makedirs(out,exist_ok=True)
L=json.loads(subprocess.run(['node',ROOT+'/scripts/story/check.mjs','--lines',ch],capture_output=True,text=True,check=True).stdout)
if os.environ.get('NEW'): L+=[l for l in json.load(open(os.environ['NEW'])) if l['id'] not in {q['id'] for q in L}]      # lines that are written but not in the chapter yet: [{scene, who, text, id}]
if ch=='jerusalem': from importlib import import_module; J=import_module('jerusalem-lines'); L=J.more(L)      # (one line id, two ages: the file is <voice>__<id>.wav)
scenes={}
for l in L: scenes.setdefault(l['scene'],{}).setdefault(l['id'],l)
# who is heard through a wall or a board, in which scene: dull, a little of the other room, quieter
BEHIND={'egypt/wall':('meryt','senbi'),'egypt/lentils':('meryt',),'egypt/knock':('meryt',)}
NIGHT={'egypt/meal':-2,'egypt/awake':-4,'egypt/knock':-4,'egypt/lentils':-4,'jerusalem/lamps':-2,'jerusalem/door':-2,'jerusalem/elazar':-2,'jerusalem/three':-4,'jerusalem/again':-2,'jerusalem/loaf':-3,'jerusalem/lid':-4,'jerusalem/field':-3,'jerusalem/morning':-2}      # dB: at night nobody speaks as by day
def behind(x): x=np.concatenate([x,np.zeros(int(.25*SR))]); r=room(.3,3.4,2400,23,.5)[:,0]; w=x+fftconvolve(x,r)[:len(x)]*.8; return bp(w,140,700,1)+bp(w,700,2600,1)*.30
# in a room of mud brick everybody has a little of it; out of doors nobody. GOOD: recorded with a room of its own and some hiss
OUT={'egypt':('straw','street','noon','meryt','road','last'),'jerusalem':('roof','street','wrong','yard','lamps','thin','again','field','morning')}; GOOD={'egypt':('hadas',)}; MUD=room(.26,3.4,2300,11,.55)[:,0]
CELLAR=room(.62,3.2,2400,13,.6)[:,0]; STONE={('jerusalem','three'),('jerusalem','lid')}
def inroom(x,k,ir=MUD): y=np.concatenate([x,np.zeros(int((.2 if ir is MUD else .45)*SR))]); return y+fftconvolve(y,ir)[:len(y)]*k
def hush(x): e=np.sqrt(np.convolve(x**2,np.ones(1440)/1440,'same')); e/=e.max(); return x*np.clip((20*np.log10(e+1e-6)+48)/14,.12,1)
# calling from some way off, between houses
AWAY={'egypt/road':('voices',)}; ALLEY=street(5)[:,0]
def away(x): x=np.concatenate([x,np.zeros(int(.4*SR))]); return bp(x*.75+fftconvolve(x,ALLEY)[:len(x)]*.9,220,3000,1)
def trim(x):
    e=env(x,100); d=20*np.log10(e+1e-6); on=np.where(d>max(d.max()-40,np.percentile(d,8)+7))[0]; return x[max(0,on[0]*480-int(.09*SR)):min(len(x),(on[-1]+1)*480+int(.16*SR))]
for s,ls in scenes.items():
    o=[np.zeros(int(.1*SR))]; at=.1; m={}; no=[]
    for i,l in ls.items():
        f=f'{src}/{i}.wav' if ch!='jerusalem' else f'{src}/{J.voice(l)}__{i}.wav'
        if not os.path.exists(f): no.append(l['who']+': '+l['text']); continue
        g=l['who'] in GOOD.get(ch,()); x=load(f); x=fade(bp(hush(x) if g else trim(x),75,None),.03,.1); x=fade(inroom(x,.10 if g else .32,CELLAR if (ch,s) in STONE else MUD),.005,.12) if ch in OUT and s not in OUT[ch] else x; far=l['who'] in BEHIND.get(f'{ch}/{s}',()); x=fade(behind(x),.01,.15) if far else x; off=l['who'] in AWAY.get(f'{ch}/{s}',()); x=fade(away(x),.01,.2) if off else x; x=x*10**((-18+NIGHT.get(f'{ch}/{s}',0)-3*far-4*off+MORE.get(l['who'],0)-loud(x))/20); x=x*min(1,.79/np.abs(x).max()); d=len(x)/SR; m[i]=[round(at,3),round(at+d,3)]; o+=[x,np.zeros(int(.25*SR))]; at+=d+.25
    if not m: continue
    w=f'{out}/{s}.wav'; sf.write(w,np.concatenate(o),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ac','1','-ar','32000','-c:a','libmp3lame','-b:a','56k',f'{out}/{s}.mp3'],check=True); os.remove(w); json.dump(m,open(f'{out}/{s}.json','w')); print(s,f'{at:.1f} s',os.path.getsize(f'{out}/{s}.mp3')//1024,'KB',len(m),'lines; without a voice:',no)
