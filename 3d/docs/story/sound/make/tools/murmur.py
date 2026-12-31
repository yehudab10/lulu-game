# voices with no word in them: a room full of people, or the same behind a wall. python murmur.py out.mp3 <seconds> <people> <LUFS> <seed> [wall]
# Everybody is one of the season's invented voices (their dry takes); what they say is cut at its quietest moments into bits of a syllable or two and shuffled, so no word is left. All of it is laid on a circle as long as the round, the room and the filters, too: there is no seam.
# The file: .35 s of the end, the round, .35 s of the beginning, as fivemin/sound.js wants it (LOOPS: name: seconds).
import sys,glob,json,os,subprocess,numpy as np,soundfile as sf,librosa,scipy.signal as S; import pyloudnorm as ln
out,secs,N,lu,seed=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5]); wall='wall' in sys.argv; SR=24000; n=int(secs*SR); R=np.random.default_rng(seed); M=os.path.dirname(os.path.dirname(os.path.abspath(__file__))) if 'tools' in os.path.abspath(__file__) else '/home/user/w/voices/3d/docs/story/sound/make'
HOUSE='adl kam peg win gus con wom guy guyb c6 y5 a5 t5 conb winb gusb pegb kamb j5 h5 q5 s5 v5 adlb'.split()      # (not Lulu, Platz, Ima, Bubbe, Mirel, Dina: nobody one would look round for)
T={}
for h in sorted(glob.glob(M+'/takes/home[1-4]/*heard.json')):
    p=h[:-len('heard.json')]
    for t,r in json.load(open(h)).items():
        f=p+t+'.flac'
        if r.get('voice') in HOUSE and r.get('ok',0)>.9 and os.path.exists(f): T.setdefault(r['voice'],[]).append(f)
def bits(v):      # one voice, cut at the dips of its loudness; shouts left out
    B=[]; F=[M+f'/takes-five/say/{v}.flac']+[f for f in R.permutation(T.get(v,[]))[:14]]
    for f in F:
        x,sr=sf.read(f); x=x if sr==SR else librosa.resample(x,orig_sr=sr,target_sr=SR); x=x/(np.sqrt(np.mean(x[abs(x)>abs(x).max()*.05]**2))+1e-9)*.06; e=librosa.feature.rms(y=x,frame_length=600,hop_length=120)[0]; e=np.convolve(e,np.ones(5)/5,'same'); d=S.argrelmin(e,order=9)[0]*120; d=[0,*d,len(x)]; a=0
        for q in d[1:]:
            if q-a<.13*SR: continue
            y=x[a:q].copy(); a=q
            if len(y)>.42*SR or np.sqrt(np.mean(y**2))<.012 or np.sqrt(np.mean(y**2))>.12: continue
            w=int(.012*SR); y[:w]*=np.linspace(0,1,w); y[-w:]*=np.linspace(1,0,w); B.append(y)
    return B
def put(X,y,at): i=(at+np.arange(len(y)))%n; np.add.at(X,i,y)
X=np.zeros(n); V=[HOUSE[i%len(HOUSE)] for i in R.permutation(max(N,len(HOUSE)))[:N]]
for v in V:      # (everybody a little higher or lower than the person one knows)
    k=2**(R.uniform(-1.2,1.2)/12); B=[librosa.resample(b,orig_sr=SR,target_sr=int(SR*k)) for b in bits(v)]; g=10**(R.uniform(-5,1)/20); t=0; Y=np.zeros(n); start=R.integers(n); on=0
    while t<n:      # somebody talks for one to three seconds, then eats for a while
        end=t+R.uniform(1.0,3.0)*SR
        while t<min(end,n): y=B[R.integers(len(B))]; put(Y,y*R.uniform(.75,1.05),int(start+t)); t+=int(len(y)-.012*SR)
        t+=int(R.uniform(.5,2.2)*SR)
    X+=Y/(np.sqrt(np.mean(Y**2))+1e-9)*.05*g
def circ(h): L=max(n,len(h)); return np.fft.irfft(np.fft.rfft(X,n)*np.fft.rfft(sum(np.pad(h[i:i+n],(0,max(0,n-len(h[i:i+n])))) for i in range(0,len(h),n)),n),n)
m=int((.55 if wall else .7)*SR); r=R.standard_normal(m)*np.exp(-np.arange(m)/SR*6.9/(.45 if wall else .6)); r=S.sosfilt(S.butter(2,[180,3200],'band',fs=SR,output='sos'),r); r/=np.sqrt((r**2).sum()); h=np.zeros(m+400); h[0]=.55 if wall else .75; h[300:300+m]+=r*.8; X=circ(h)
f=np.fft.rfftfreq(n,1/SR); H=1/np.sqrt(1+(np.maximum(f,1)/(620 if wall else 3400))**(6 if wall else 4))/np.sqrt(1+(120/np.maximum(f,1))**6); X=np.fft.irfft(np.fft.rfft(X)*H,n)
e=np.sqrt(np.convolve(np.r_[X,X,X]**2,np.ones(int(.6*SR))/int(.6*SR),'same')[n:2*n]); X=X*(np.median(e)/e)**.7      # nobody stands out: slowly evened, on the circle, too
P=int(.35*SR); X=X*10**((lu-ln.Meter(SR).integrated_loudness(np.r_[X,X]))/20); Z=np.r_[X[-P:],X,X[:P]]; sf.write('mm.wav',Z,SR); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','mm.wav','-ar','32000','-ac','1','-b:a','40k',out],check=True); print(out,round(len(Z)/SR,2),'s',os.path.getsize(out)//1024,'KB peak',round(20*np.log10(abs(Z).max()),1),' '.join(V))
