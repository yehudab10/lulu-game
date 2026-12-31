# 5.9: laugh-too-high (one person, once, much too high, breaks off) and the child's whispered "Again." Both without the speaking machine.   python board-voices.py <laugh folder> <casting folder> <out>
import sys,os,glob,subprocess,re,numpy as np,soundfile as sf,librosa,pyworld as pw,scipy.signal as S
L,C,O=sys.argv[1:4]; os.makedirs(O,exist_ok=True); SR=32000
def out(n,x,peak):
    x=x/abs(x).max()*10**(peak/20); a,b=int(.003*SR),int(.02*SR); x[:a]*=np.linspace(0,1,a); x[-b:]*=np.linspace(1,0,b); sf.write(f'{O}/{n}.wav',x,SR); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{O}/{n}.wav','-ac','1','-b:a','64k',f'{O}/{n}.mp3'],check=True)
def world(x,k,formant,noise=0.):      # pitch k times, mouth `formant` times smaller; noise 1 = a whisper
    x=x.astype(float); f,t=pw.harvest(x,SR,f0_floor=90,f0_ceil=1000); sp=pw.cheaptrick(x,f,t,SR); ap=pw.d4c(x,f,t,SR); n=sp.shape[1]; q=np.clip(np.arange(n)/formant,0,n-1); lo=q.astype(int); hi=np.minimum(lo+1,n-1); w=q-lo; mv=lambda A:A[:,lo]*(1-w)+A[:,hi]*w; return f,np.ascontiguousarray(mv(sp)),np.ascontiguousarray(np.clip(mv(ap),0,1)),t
def laugh():      # his-laugh-3 (CC0, a man, clean): his first syllables, three and a half times as high, climbing; the last one is cut through the middle, a gasp's worth of nothing after it
    x,_=librosa.load(f'{L}/his-laugh-3.mp3',sr=SR); f,sp,ap,t=world(x,1,1.22); e=np.sqrt(np.convolve(x**2,np.ones(640)/640,'same')); k=np.convolve(e,np.ones(320)/320,'same'); pk,_=S.find_peaks(k,height=k.max()*.18,distance=int(.09*SR)); print('syllables at',[round(p/SR,2) for p in pk]); m=int(pk[3 if len(pk)>3 else -1])      # stop inside the fourth
    f=np.where(f>0,np.median(f[f>0])*(f/np.median(f[f>0]))**1.3*(3.3+.9*np.clip(t/(m/SR),0,1)),0); f=np.clip(f,0,980); y=pw.synthesize(f,sp,ap,SR)[max(0,int(pk[0]-.06*SR)):m+int(.012*SR)]; y=S.sosfilt(S.butter(2,[250,7000],'band',fs=SR,output='sos'),y); h=np.random.default_rng(3).standard_normal(int(.3*SR))*np.exp(-np.arange(int(.3*SR))/SR*6.9/.35); h/=np.sqrt((h**2).sum()); z=np.r_[y,np.zeros(len(h))]; z+=.22*S.fftconvolve(z,S.sosfilt(S.butter(2,[300,4500],'band',fs=SR,output='sos'),h))[:len(z)]; return z
def whisper(n,a,b):      # the word out of the casting take; breath instead of a voice, the same mouth
    x,_=librosa.load(f'{C}/{n}.wav',sr=SR); x=x[int(a*SR):int(b*SR)]; f,sp,ap,t=world(x,1,1.); fr=np.linspace(0,SR/2,sp.shape[1]); tilt=np.clip((fr/900)**.9,.05,6)      # (a whisper has little below and more above than a voice)
    y=pw.synthesize(np.zeros_like(f),np.ascontiguousarray(sp*tilt**2),np.ones_like(ap),SR); return S.sosfilt(S.butter(2,[350,9500],'band',fs=SR,output='sos'),y)
if __name__=='__main__':
    out('laugh-too-high',laugh(),-5)
    import glob as g; from faster_whisper import WhisperModel; rd=lambda f:librosa.load(f,sr=16000)[0]; W=WhisperModel(g.glob('hf/hub/models--Systran--faster-whisper-small.en/snapshots/*')[0],compute_type='int8',cpu_threads=2)
    for n in('kida_5','kidb_6','kida_4'):
        w=[q for s in W.transcribe(rd(f'{C}/{n}.wav'),word_timestamps=True)[0] for q in s.words]; i=[k for k,q in enumerate(w) if re.sub('[^a-z]','',q.word.lower())=='again']; q=w[i[0]]; a,b=q.start-.05,min(q.end+.12,w[i[0]+1].start-.02 if i[0]+1<len(w) else 99); y=whisper(n,a,b); out(f'again5-{n}',y,-8); r=[s.text for s in W.transcribe(rd(f'{O}/again5-{n}.mp3'))[0]]; print(n,round(a,2),round(b,2),'heard:',r)
