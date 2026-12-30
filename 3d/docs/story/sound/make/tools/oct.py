# is it really as high as pyin says, or an octave lower? harmonic product over 60-450 Hz, frame by frame
import sys,numpy as np,soundfile as sf,librosa
for f in sys.argv[1:]:
    x,sr=sf.read(f); x=librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000); S=np.abs(librosa.stft(x,n_fft=4096,hop_length=320,win_length=960)); fr=np.arange(S.shape[0])*16000/4096; e=S.sum(0); ok=e>np.percentile(e,55); G=np.arange(65,450,1.); R=[]; odd=[]
    L=np.log(S+1e-4*S.max())
    for t in np.where(ok)[0]:
        c=[np.mean([np.interp(k*g,fr,L[:,t])-np.interp((k-.5)*g,fr,L[:,t]) for k in range(1,9)]) for g in G]; R.append(G[int(np.argmax(c))])
    R=np.array(R); print(f.split('/')[-1][:24].ljust(24),'median %.0f, %.0f-%.0f; below 170: %d%%'%(np.median(R),*np.percentile(R,[10,90]),100*np.mean(R<170)))
