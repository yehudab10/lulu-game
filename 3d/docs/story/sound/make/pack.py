"""One file a scene out of single lines (<id>.wav), in the engine's format (ENGINE.md › Voices).   python pack.py chapter folder-with-the-lines outdir [who=dB …]"""
import sys,os,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from voice import *
ch,src,out=sys.argv[1:4]; MORE={k:float(v) for k,v in (a.split('=') for a in sys.argv[4:])}; ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../..'); os.makedirs(out,exist_ok=True)
L=json.loads(subprocess.run(['node',ROOT+'/scripts/story/check.mjs','--lines',ch],capture_output=True,text=True,check=True).stdout); scenes={}
for l in L: scenes.setdefault(l['scene'],{}).setdefault(l['id'],l)
def trim(x):
    e=env(x,100); d=20*np.log10(e+1e-6); on=np.where(d>max(d.max()-40,np.percentile(d,8)+7))[0]; return x[max(0,on[0]*480-int(.09*SR)):min(len(x),(on[-1]+1)*480+int(.16*SR))]
for s,ls in scenes.items():
    o=[np.zeros(int(.1*SR))]; at=.1; m={}; no=[]
    for i,l in ls.items():
        f=f'{src}/{i}.wav'
        if not os.path.exists(f): no.append(l['who']+': '+l['text']); continue
        x=fade(bp(trim(load(f)),75,None),.03,.1); x=x*10**((-18+MORE.get(l['who'],0)-loud(x))/20); x=x*min(1,.79/np.abs(x).max()); d=len(x)/SR; m[i]=[round(at,3),round(at+d,3)]; o+=[x,np.zeros(int(.25*SR))]; at+=d+.25
    if not m: continue
    w=f'{out}/{s}.wav'; sf.write(w,np.concatenate(o),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ac','1','-ar','32000','-c:a','libmp3lame','-b:a','56k',f'{out}/{s}.mp3'],check=True); os.remove(w); json.dump(m,open(f'{out}/{s}.json','w')); print(s,f'{at:.1f} s',os.path.getsize(f'{out}/{s}.mp3')//1024,'KB',len(m),'lines; without a voice:',no)
