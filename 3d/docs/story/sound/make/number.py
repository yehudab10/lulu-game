"""Numbered voices for somebody's ear: "Number one.", a sentence, "Number two.", …   python number.py parts.json out.mp3"""
import sys,json,os,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode=True; from voice import *
o=[np.zeros(int(.3*SR))]; t=.3; T=[]
for n,s in json.load(open(sys.argv[1])):
    T.append('%d:%02d'%divmod(int(t),60))
    for f,lu,gap in((n,-22,.30),(s,-18,.75)):
        x=load(f); x=fade(bp(x,75,None),.02,.06); e=env(x,100); on=np.where(20*np.log10(e+1e-7)>20*np.log10(e.max())-42)[0]; x=x[max(0,on[0]*480-1500):min(len(x),(on[-1]+1)*480+4000)]; x=x*10**((lu-loud(x))/20); x=x*min(1,.79/np.abs(x).max()); o+=[x,np.zeros(int(gap*SR))]; t+=len(x)/SR+gap
w=sys.argv[2]+'.wav'; sf.write(w,np.concatenate(o),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ac','1','-ar','32000','-b:a','96k',sys.argv[2]],check=True); os.remove(w); print('%.1f s'%t); print(json.dumps(T))
