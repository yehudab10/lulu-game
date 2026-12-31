# what a phone's small speaker leaves of a sound: python phonecheck.py <folder> [name …]. Loudness as it is and above 350 Hz, onset, half seconds (dB, of what the phone plays), where it sinks 40 dB under its loudest.
import sys,glob,os,numpy as np,soundfile as sf,scipy.signal as S
for f in sorted(glob.glob(sys.argv[1]+'/*.mp3')):
    n=os.path.basename(f)[:-4]
    if len(sys.argv)>2 and not any(n.startswith(a) for a in sys.argv[2:]): continue
    x,sr=sf.read(f); y=S.sosfilt(S.butter(4,350,'high',fs=sr,output='sos'),x); w=int(.02*sr); e=np.sqrt(np.convolve(y**2,np.ones(w)/w,'same')); db=lambda v:20*np.log10(v+1e-7); pk=e.max(); a=np.where(e>pk*.1)[0][0]; b=np.where(e>pk*.7)[0][0]; last=np.where(e>pk*.01)[0][-1]/sr; F=np.fft.rfftfreq(len(x),1/sr); P=abs(np.fft.rfft(y))**2; c=np.cumsum(P)/P.sum()
    step=max(.5,len(x)/sr/24); H=[int(round(db(np.sqrt(np.mean(y[int(i*step*sr):int((i+1)*step*sr)]**2))))) for i in range(int(np.ceil(len(x)/sr/step-.1)))]
    print(n.ljust(20),'%.2fs peak %.1f | loudest 20 ms %.1f, phone %.1f | 10→70%% %d ms | half of it under %d Hz | silent from %.2f |'%(len(x)/sr,db(abs(x).max()),db(np.sqrt(np.convolve(x**2,np.ones(w)/w,'same')).max()),db(pk),(b-a)/sr*1000,F[np.searchsorted(c,.5)],last),'%.2f s:'%step,*H)
