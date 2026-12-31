import sys,glob,numpy as np,soundfile as sf
def eff(x,sr):
    f=np.fft.rfftfreq(2048,1/sr); n=len(x)//512-4; S=np.array([np.abs(np.fft.rfft(x[i*512:i*512+2048]*np.hanning(2048)))**2 for i in range(max(n,1))]); e=S.sum(1); S=S[e>e.max()*.05]; return float(np.median(10*np.log10(S[:,(f>1000)&(f<5000)].sum(1)/S[:,(f>50)&(f<=1000)].sum(1))))
for g in sorted(sum((glob.glob(q) for q in sys.argv[1:]),[])): print(g.split('/')[-1][:-4].ljust(24),'%.1f dB'%eff(*sf.read(g)),'level %.1f'%(20*np.log10(np.sqrt(np.mean(sf.read(g)[0]**2)))))
