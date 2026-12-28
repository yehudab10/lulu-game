"""Laughs and breaths: real ones, given away (CC0; CREDITS.md › The round of fun), cut short and brought near the person's own pitch.   python fun-laughs.py folder-with-<number>.wav outdir   → outdir/<jerusalem|egypt>/sound/<name>.mp3, takes/fun/breath-*.wav
A machine can't laugh: "Hihihi" is read out."""
import sys,os,subprocess; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
from voice import *; from scipy.signal import resample_poly
L={'jerusalem':{'laugh-her-1':(240324,.32,2.12,.90),'laugh-her-2':(240324,4.68,5.91,.94),'laugh-miriam-1':(343984,.06,.43,1.),'laugh-miriam-2':(252218,.04,.50,1.08),'laugh-elazar-1':(119459,2.87,4.67,1.10),'laugh-elazar-2':(119459,.08,1.88,1.10),'laugh-father-1':(401214,3.69,5.49,.94),'laugh-father-2':(401214,5.49,7.29,1.),'giggle-yose-1':(207327,3.10,4.48,.90),'giggle-yose-2':(207327,5.04,5.80,.95),'giggle-yose-3':(260774,4.47,5.25,.92)},'egypt':{'laugh-hadas-1':(184616,.13,1.59,.95),'laugh-hadas-2':(135387,.0,1.36,.95)}}
BREATH={'breath-girl':('breath/343920',0,.85,1.08),'breath-boy':('breath/65621',.08,.85,1.05)}
if __name__=='__main__':
    src,out=sys.argv[1:3]
    for ch,M in L.items():
        d=f'{out}/{ch}/sound'; os.makedirs(d,exist_ok=True); ir=street(5)[:,0] if ch=='jerusalem' else room(.26,3.4,2300,11,.55)[:,0]
        for n,(k,a,b,p) in M.items():
            x=speed(load(f'{src}/{k}.wav',a,b),p); x=fade(bp(x,130,9000),.015,.12); y=np.concatenate([x,np.zeros(int(.2*SR))]); x=fade(y+fftconvolve(y,ir)[:len(y)]*.12,.002,.12); x=x*10**((-20-loud(x))/20); x*=min(1,.8/np.abs(x).max()); w=f'{d}/{n}.wav'; sf.write(w,x,SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ac','1','-ar','32000','-c:a','libmp3lame','-q:a','4',w[:-3]+'mp3'],check=True); os.remove(w); print(n,round(len(x)/SR,2),'s')
    for n,(k,a,b,p) in BREATH.items(): x=fade(bp(speed(load(f'{src}/{k}.wav',a,b),p),200,9000),.05,.12); sf.write(f'takes/fun/{n}.wav',x/np.abs(x).max()*.5,SR)
