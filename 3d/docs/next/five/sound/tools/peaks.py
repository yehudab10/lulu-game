import sys,subprocess,numpy as np
SR=16000
for q in sys.argv[1:]:
    n,gap=q.split(':'); x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'../seasound/src/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32); X=np.r_[x[0],np.diff(x)]; h=320; e=np.array([10*np.log10((x[i:i+h]**2).mean()+1e-9) for i in range(0,len(x)-h,h)]); s=np.convolve(10**(e/10),np.ones(5)/5,'same'); s=10*np.log10(s); g=int(float(gap)/.02); P=[]
    for i in np.argsort(-s):
        if all(abs(i-p)>g for p in P) and len(P)<26: P.append(int(i))
    print(n,'floor',round(float(np.percentile(e,15))),' '.join(f"{p*.02:.2f}:{s[p]:.0f}" for p in sorted(P)))
