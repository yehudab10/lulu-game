# last voiced stretch against the rest: pitch in semitones and loudness; and the slope in the last voiced 150 ms
import sys,numpy as np,soundfile as sf,librosa,glob
for pat in sys.argv[1:]:
    for f in sorted(glob.glob(pat)):
        x,sr=sf.read(f); x,_=librosa.effects.trim(x.astype('f'),top_db=35); f0,v,_=librosa.pyin(x,fmin=80,fmax=600,sr=sr,frame_length=1024,hop_length=120); r=librosa.feature.rms(y=x,frame_length=720,hop_length=120)[0][:len(f0)]; f0=f0[:len(r)]; ok=~np.isnan(f0)&(r>r.max()*.08); i=np.where(ok)[0]; n=len(r); st=12*np.log2(f0/np.nanmedian(f0[ok])); th=[ [k for k in i if a*n<=k<b*n] for a,b in((0,.33),(.33,.66),(.66,1))]
        t=i[-30:]; sl=np.polyfit(t*120/sr,st[t],1)[0]*.15 if len(t)>8 else 0
        print(f.split('/')[-1][:-4].ljust(26),'%.2fs'%(len(x)/sr),'thirds st',' '.join('%5.1f'%np.median(st[k]) if k else '  -  ' for k in th),'| dB',' '.join('%5.1f'%(20*np.log10(np.sqrt((r[k]**2).mean())/r.max())) if k else '  -  ' for k in th),'| max at %.2f'%(np.argmax(np.where(ok,np.nan_to_num(st,nan=-99),-99))/n),'| end %+.1f'%sl)
