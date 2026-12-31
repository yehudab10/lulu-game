# the sounds of 5.9 and 5.10 (docs/next/home/downthehall.md): forks-twenty, stop-tick, stop-thump, clocks-300, stop-steps, slippers-window. Computed, and out of files the game has already (lib/: spoon, cup, slippers, chair-…, from fivemin/sound).
# python board-sounds.py <out folder> [name …]      (numpy, scipy, soundfile, librosa, ffmpeg; `lib/` in the working folder)
# For a phone's speaker: what matters lies above 250 Hz everywhere.
import sys,os,subprocess,numpy as np,soundfile as sf,librosa,scipy.signal as S
O=sys.argv[1]; WANT=sys.argv[2:]; os.makedirs(O,exist_ok=True); SR=32000; R=np.random.default_rng(59); s=lambda t:int(t*SR)
def lib(n):
    x,sr=sf.read(f'lib/{n}.mp3'); x=x if x.ndim==1 else x.mean(1); x=x if sr==SR else librosa.resample(x,orig_sr=sr,target_sr=SR); on=np.where(abs(x)>abs(x).max()*.03)[0]; return x[max(0,on[0]-16):on[-1]]/abs(x).max()
pitch=lambda x,k:np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x)      # k times as high, and as short
def put(X,y,at,g=1.):
    i=s(at) if isinstance(at,float) else int(at)
    if i<len(X): y=y[:len(X)-i]; X[i:i+len(y)]+=y*g
band=lambda x,a,b,o=2:S.sosfilt(S.butter(o,[a,b],'band',fs=SR,output='sos'),x); low=lambda x,b,o=2:S.sosfilt(S.butter(o,b,fs=SR,output='sos'),x); high=lambda x,a,o=2:S.sosfilt(S.butter(o,a,'high',fs=SR,output='sos'),x)
def ring(F,D,G,t):      # something struck: its tones, how long each lasts (s, to 1/e), how loud
    T=np.arange(s(t))/SR; x=sum(g*np.sin(2*np.pi*f*T+R.uniform(0,6.28))*np.exp(-T/d) for f,d,g in zip(F,D,G) if f<SR*.45); a=s(.0006); x[:a]*=np.linspace(0,1,a); return x
click=lambda d,a,b:band(R.standard_normal(s(.06))*np.exp(-np.arange(s(.06))/SR/d),a,b)
def room(x,t,wet,a,b,pre=.004,tail=None):
    n=s(tail or t); h=R.standard_normal(n)*np.exp(-np.arange(n)/SR*6.9/t); h=band(h,a,b); h/=np.sqrt((h**2).sum()); y=S.fftconvolve(np.r_[x,np.zeros(n)],h); z=np.r_[x,np.zeros(n)]; k=s(pre); z[k:]+=wet*y[:len(z)-k]; return z
def out(n,x,peak,end=.02,kb=56):
    if WANT and n not in WANT and n.rsplit('-',1)[0] not in WANT: return
    e=s(end); x=x*10**(peak/20)/abs(x).max(); on=np.where(abs(x)>10**(-66/20))[0]; x=x[:on[-1]+1]; x[-e:]*=np.linspace(1,0,e)**2; sf.write('bs.wav',x,SR); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','bs.wav','-ac','1','-b:a',f'{kb}k',f'{O}/{n}.mp3'],check=True); print(n,round(len(x)/SR,2),'s',os.path.getsize(f'{O}/{n}.mp3')//1024,'KB',flush=True)
limit=lambda x,top:np.tanh(x/top)*top

# ── twenty forks: one blow, china more than steel, and then nothing ──
SPOON=[lib(f'spoon-{i}') for i in(1,2,3,4)]; CUP=lib('cup')
def forks(wide,deep,ringing):
    X=np.zeros(s(.8)); at=np.clip(R.normal(0,wide/2.6,20),-wide/2,wide/2); at-=at.min(); at.sort()
    for i,t in enumerate(at):
        k=R.uniform(.72,1.25)*deep; y=pitch(SPOON[i%4] if i%3 else CUP,k)[:s(.30)]; y=y*np.exp(-np.arange(len(y))/SR/(ringing*R.uniform(.7,1.2))); put(X,y,float(t),R.uniform(.6,1.))
        f=R.uniform(820,1500)*deep; put(X,ring([f,f*1.73,f*2.71,f*3.9,f*5.3],[ringing*.8,ringing*.65,ringing*.5,ringing*.35,.012],[.5,.8,.6,.35,.2],.4),float(t),R.uniform(.4,.7))      # the plate itself
        put(X,click(.004,1200,6500),float(t),.5)
    put(X,band(pitch(lib('knuckle-1'),1.5*deep),260,1400),float(at.mean()),1.6); X=low(X,6800); X=room(X,.22,.35,400,5000,tail=.25); T=np.arange(len(X))/SR; t0=wide+.10; X*=np.where(T<t0,1,np.exp(-(T-t0)/.055)); return limit(X/abs(X).max()*1.9,1.)
out('forks-tight',forks(.014,1.,.055),-1.5); out('forks-wide',forks(.040,1.04,.060),-1.5); out('forks-deep',forks(.026,.66,.075),-1.5)

# ── the flag, one notch: wood and tin; and the same thing, large, outside ──
def tick(k):
    X=np.zeros(s(.35)); a=s(.018); X[:a]+=band(R.standard_normal(a),1500,5000)*np.linspace(.0,.10,a); t=.018      # the ribbon, just before
    put(X,ring([880*k,1610*k,2350*k],[.016,.012,.009],[1.,.7,.4],.2),t); put(X,ring([2870*k,4180*k,5630*k],[.040,.030,.018],[.34,.22,.10],.3),t); put(X,click(.0025,900,6000),t,.55); return X
TICK=[tick(k) for k in(.96,1.,1.05)]
for i,x in enumerate(TICK): out(f'stop-tick-{i+1}',x,-9,kb=64)
def thump():
    big=pitch(TICK[1],1/3.1); X=np.zeros(s(1.9)); put(X,big,0,1.); n=s(.16); put(X,band(R.standard_normal(n),350,1700)*np.hanning(n)*.25,.02);      # (out of the sidewalk)
    put(X,ring([141,274,408],[.10,.12,.09],[.15,.35,.35],.7),0.); X=room(X,1.1,.36,250,2600,pre=.035); return high(low(X,2900),190)      # the street, and the pane between
out('stop-thump',limit(thump()*1.1,1.2),-4)

# ── three hundred clocks ──
def clocks():
    L=11.; X=np.zeros(s(L)); SC=[0,2,4,7,9]; note=lambda lo,hi:(lambda c:c[R.integers(len(c))])([f for o in range(7) for q in SC for f in[98*2**(o+q/12)] if lo<=f<=hi])*2**(R.normal(0,16)/1200)      # (all of them about in one happy key, none quite in tune)
    start=lambda:float(abs(R.normal(0,.010)) if R.random()<.85 else R.uniform(.03,.40)); stop=lambda:min(8.0,.9+R.exponential(2.05))
    def alarm(a,b,g):      # a hammer between two bells
        f=note(1150,2350); q=[ring([f*m,f*m*2.32,f*m*3.6],[.10,.06,.03],[1.,.34,.12],.3) for m in(1,1.122)]; r=R.uniform(13,21); t=a; i=0
        while t<b: put(X,q[i%2],float(t),g*(1 if b-t>.5 else .5+(b-t))*R.uniform(.8,1.)); t+=1/r*R.uniform(.95,1.05); i+=1; r*=.9992
    def wall(a,b,g):      # strikes
        f=note(290,800); y=ring([f,f*2.0,f*2.76,f*4.1],[.75,.5,.32,.12],[1.,.7,.45,.2],1.9)+np.r_[click(.003,700,4000)*.25,np.zeros(s(1.9)-s(.06))]; d=R.uniform(.62,1.15); t=a
        while t<b: put(X,y,float(t),g*R.uniform(.85,1.)); t+=d
    def chime(a,b,g):      # three or four notes, up and down
        N=[note(780,2100) for _ in range(4)]; Y=[ring([f,f*2.76,f*5.4],[.42,.16,.05],[1.,.28,.07],1.1) for f in N]; d=R.uniform(.16,.34); t=a; i=0
        while t<b: put(X,Y[[0,1,2,3,2,1][i%6]],float(t),g); t+=d; i+=1
    def cuckoo(a,b,g):
        f=note(560,760); t=a
        while t<b:
            for q,at in((f,0),(f*2**(-4/12),.27)): n=s(.21 if at==0 else .3); T=np.arange(n)/SR; put(X,(np.sin(2*np.pi*q*T)+.18*np.sin(4*np.pi*q*T)+.04*band(R.standard_normal(n),q*.8,q*2.4))*np.hanning(n)**.5,float(t+at),g)
            t+=R.uniform(.85,1.2)
    for i in range(297):
        g=10**(R.uniform(-13,0)/20); u=i%20; a=start(); b=max(a+.25,stop()); (alarm if u<7 else chime if u<12 else wall if u<19 else cuckoo)(a,b,g*(.30 if u<7 else .55 if u<12 else .60 if u<19 else .8))
    X/=np.sqrt(np.mean(X[:s(.5)]**2)); X[:s(.35)]*=1+.9*np.exp(-np.arange(s(.35))/SR/.10)      # the blow
    G=.30; chime(8.45,8.62,G*.9); wall(9.02,9.05,G); f=1174.7; put(X,ring([f,f*2.76],[.6,.2],[1.,.2],1.4),9.72,G*.8)      # the last three, singly: a chime, a wall clock, and one small one that's late
    X=room(X,1.3,.45,350,4200,pre=.05); X=low(X,5200,4); X=high(X,230); return limit(X/np.percentile(abs(X[:s(3)]),99.5)*.9,1.)
if not WANT or 'clocks-300' in WANT: out('clocks-300',clocks(),-2.5,end=.6,kb=64)

# ── a bus stop goes home from work: iron, a rubber sole, now and then the bench knocks ──
STEP=[lib(f'hall-step-{i}') for i in(1,2,3)]
def step(i):
    X=np.zeros(s(.75))
    for at,g in((0.,1.),(.075,.55)): n=s(.09); put(X,band(R.standard_normal(n),240,1500)*np.exp(-np.arange(n)/SR/.020),at,g*.5); put(X,low(pitch(STEP[i%3],.8),1300),at,g*.8)
    put(X,ring([318,470],[.045,.035],[.8,.5],.3),0.,.6); k=[1.,.97,1.03,.985,1.015][i]; put(X,ring([347*k,812*k,1490*k,2210*k],[.17,.13,.08,.05],[.30,.34,.20,.10],.6),.012,.8)      # the pole
    if i in(1,4): put(X,ring([455,1040,1730],[.040,.026,.015],[1.,.6,.3],.25),.29+.03*(i==4),.42)      # the bench under its arm
    return high(low(room(X,.7,.30,300,2600,pre=.03),3000),250,3)
for i in range(5): out(f'stop-steps-{i+1}',step(i),-9)

# ── twenty people in slippers are at the window ──
def rush():
    X=np.zeros(s(2.2)); SL=[lib(f'slippers-{i}') for i in(1,2,3)]; CH=[lib('chair-out'),lib('chair-under'),lib('chair-next-door')]
    for i in range(9): y=pitch(CH[i%3],R.uniform(1.05,1.6))[:s(R.uniform(.25,.5))].copy(); y[-s(.06):]*=np.linspace(1,0,s(.06)); put(X,high(y,240),float(R.uniform(0,.38)),R.uniform(.25,.55))
    for i in range(20):
        t=R.uniform(.10,.45); end=R.uniform(1.05,1.48); d=R.uniform(.15,.21); j=i
        while t<end: put(X,high(pitch(SL[j%3],R.uniform(.9,1.35)),220),float(t),R.uniform(.22,.5)); t+=d*R.uniform(.9,1.1); j+=1
        put(X,ring([R.uniform(270,420),R.uniform(600,900)],[.03,.02],[1.,.4],.15),float(end+.04),R.uniform(.08,.22))      # hands on the sill
    return low(room(X,.35,.25,300,4000),6000)
out('slippers-window',limit(rush(),2.),-6)
