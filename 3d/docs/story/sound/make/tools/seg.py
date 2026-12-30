import sys,glob,numpy as np,soundfile as sf,librosa
for t in sys.argv[1:]:
    x,sr=sf.read(glob.glob(f's[0-9]/cast-*/{t}.wav')[0]); e=20*np.log10(librosa.feature.rms(y=x.astype('f'),frame_length=480,hop_length=120)[0]+1e-6); e-=e.max(); print(t,'%.1fs'%(len(x)/sr),'floor (10%%) %.0f dB, median %.0f'%(np.percentile(e,10),np.median(e)),end=' | ')
    on=np.where(e>-26)[0]; g=[(a*120/sr,(b-a)*120/sr) for a,b in zip(on,on[1:]) if (b-a)*120/sr>.2]; print(' '.join('%.1f+%.1f'%q for q in g))
