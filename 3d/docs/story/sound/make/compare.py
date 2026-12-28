"""One file, the same lines by turns: old, new (and a second new one), a stone's tick between them.   python compare.py parts.json out.mp3   parts = [[file, …], …]; every part -18 LUFS, prints where each part begins"""
import sys,json,os,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode=True; from voice import *; import egypt as E
o=[np.zeros(int(.3*SR))]; t=.3
for n,part in enumerate(json.load(open(sys.argv[1]))):
    if n: k=E.stone(.95,-20); z=np.concatenate([np.zeros(int(.7*SR)),k,np.zeros(int(.7*SR))]); o.append(z); t+=len(z)/SR
    y=[]
    for f in part:
        x=load(f); x=fade(bp(x,75,None),.02,.06); e=env(x,100); on=np.where(20*np.log10(e+1e-7)>20*np.log10(e.max())-42)[0]; x=x[max(0,on[0]*480-2400):min(len(x),(on[-1]+1)*480+4800)]; x=x*10**((-18-loud(x))/20); y+=[x*min(1,.79/np.abs(x).max()),np.zeros(int(.38*SR))]
    y=np.concatenate(y); print('part',n+1,'from %d:%04.1f'%(t//60,t%60),'%.1f s'%(len(y)/SR)); o.append(y); t+=len(y)/SR
w=sys.argv[2]+'.wav'; sf.write(w,np.concatenate(o),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ac','1','-ar','32000','-b:a','96k',sys.argv[2]],check=True); os.remove(w); print('%.1f s'%t)
