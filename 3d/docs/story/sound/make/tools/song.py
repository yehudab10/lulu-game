import numpy as np,librosa,json,sys
A4,E4,Bn=69,64,59; C4,F4,G4,Eb,A3=60,65,67,63,56
S=[(C4,1),(F4,.5),(G4,.5),(A4,2),(G4,1),(E4,1),(C4,2),(Eb,1.5),(A3,.5),(Bn,1),(C4,3)]; R={A4:68,E4:63,Bn:58}
N='C C# D Eb E F F# G Ab A Bb B'.split(); nm=lambda m:N[m%12]+str(m//12-1)
D='/home/user/story-sound/3d/assets/story/jerusalem/sound/'
for f,q,seed in(('song-father',.50,51),('hum-yose',.62,52)):
    r=np.random.default_rng(seed); t=.12; P=[]
    for m,b in S: r.uniform(-1.5,1); P.append((m,t,b*q)); t+=b*q*r.uniform(.97,1.04)
    x,sr=librosa.load(D+f+'.mp3',sr=32000); print(f,'length %.2f'%(len(x)/sr))
    e=np.sqrt(np.convolve(x**2,np.ones(160)/160,'same'))
    for i,(m,t,b) in enumerate(P):
        # measured: the steepest rise near the expected time; pitch by FFT peak against the harmonics of candidates
        a=int((t-.06)*sr); w=e[a:a+int(.16*sr)]; k=int(.004*sr); on=(a+np.argmax(w[k:]-w[:-k]))/sr
        s=x[int((on+.05)*sr):int((on+min(b,.9))*sr)]; F=np.abs(np.fft.rfft(s*np.hanning(len(s)),1<<18)); hz=lambda n:440*2**((n-69)/12)
        c=np.arange(m-7-3,m-7+3.01,.05); sc=[sum(np.interp(hz(n)*h,np.fft.rfftfreq(1<<18,1/sr),F) for h in(1,2,3)) for n in c]; got=c[int(np.argmax(sc))]
        print(f'{i+1:2d} {nm(m-7):4s} from {t:5.2f}  measured onset {on:5.2f}  pitch {got:6.2f} (written {m-7})', f'<-- WRONG, right would be {nm(R[m]-7)}; until {P[i+1][1]:.2f}' if m in R else '')
