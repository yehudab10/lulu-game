# measures the sounds of board-sounds.py. python boardcheck.py <folder> <murmur.mp3> [picture.png]
import sys,glob,os,numpy as np,soundfile as sf,scipy.signal as S; D,M=sys.argv[1:3]; db=lambda v:20*np.log10(v+1e-9); m,_=sf.read(M); mr=np.sqrt(np.mean(m**2))
def load(f): x,sr=sf.read(f); return (x if x.ndim==1 else x.mean(1)),sr
for f in sorted(glob.glob(D+'/*.mp3')):
    x,sr=load(f); e=np.sqrt(np.convolve(x**2,np.ones(int(.003*sr))/int(.003*sr),'same')); p=e.argmax(); a=np.where(e>e[p]*.1)[0][0]; l40=np.where(e>e[p]*.01)[0][-1]; l20=np.where(e>e[p]*.1)[0][-1]; X=abs(np.fft.rfft(x))**2; fr=np.fft.rfftfreq(len(x),1/sr); w=lambda a,b:X[(fr>=a)&(fr<b)].sum()/X.sum(); ph=S.sosfilt(S.butter(3,350,'high',fs=sr,output='sos'),x); n=int(.05*sr); st=lambda x:np.sqrt(np.convolve(x**2,np.ones(n)/n,'same').max())
    print(os.path.basename(f)[:-4].ljust(16),'%.2fs | 10%%→peak %.0f ms, down 20 dB after %.0f, 40 dB after %.0f ms | peak %.1f dB | middle %d Hz | under 250 %.0f%%, over 6k %.1f%% | phone loses %.1f dB | loudest 50 ms %.1f dB, over the murmur %+.1f'%(len(x)/sr,(p-a)/sr*1000,(l20-a)/sr*1000,(l40-a)/sr*1000,db(abs(x).max()),X@fr/X.sum(),100*w(0,250),100*w(6000,99999),db(st(x))-db(st(ph)),db(st(x)),db(st(x)/mr)))
if os.path.exists(D+'/stop-thump.mp3'):      # is the large one the small one? slowed back up, its tones and the small one's
    t,sr=load(D+'/stop-tick-2.mp3'); T,_=load(D+'/stop-thump.mp3'); b=np.interp(np.arange(0,len(T)-1,3.1),np.arange(len(T)),T); sp=lambda x:np.log(np.maximum(S.welch(x[:int(.12*sr)],sr,nperseg=512)[1],1e-12)); fr=np.fft.rfftfreq(512,1/sr); k=(fr>700)&(fr<4600); o,_=load(D+'/stop-steps-1.mp3'); ob=np.interp(np.arange(0,len(o)-1,3.1),np.arange(len(o)),o)
    print('twin: tones alike',round(np.corrcoef(sp(t)[k],sp(b)[k])[0,1],2),'(a step of the bus stop, for comparison:',round(np.corrcoef(sp(t)[k],sp(ob)[k])[0,1],2),')')
f=D+'/clocks-300.mp3'
if os.path.exists(f):
    x,sr=load(f); print('clocks, each half second, dB:',' '.join('%.0f'%db(np.sqrt(np.mean(x[i:i+sr//2]**2))) for i in range(0,len(x),sr//2))); e=np.sqrt(np.convolve(x**2,np.ones(int(.01*sr))/int(.01*sr),'same')); print('from nothing to full in',round((np.where(e>e[:sr].max()*.8)[0][0]-np.where(e>e[:sr].max()*.02)[0][0])/sr*1000),'ms; crest',round(db(abs(x).max()/np.sqrt(np.mean(x[:3*sr]**2))),1),'dB')
    if len(sys.argv)>3:
        import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as P; fig,ax=P.subplots(3,1,figsize=(13,10))
        for a,n in zip(ax,('clocks-300','forks-wide','stop-thump')): y,sr=load(f'{D}/{n}.mp3'); a.specgram(y,512,sr,noverlap=384,vmin=-130); a.set_ylim(0,9000); a.set_title(n)
        P.tight_layout(); P.savefig(sys.argv[3])
