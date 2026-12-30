"""The sounds of "Roof to roof" (season 2, chapter 2; what each is for: js/features/athome/towsound.js).   python tow.py outdir [name …]
SRC = the folder with the recordings of CREDITS.md (<number>.mp3), INST = the single notes (CREDITS.md › The band: VSCO 2 CE, VCSL). Everything a real thing, struck or blown; computed is only the alarms' beep."""
import os,sys,subprocess,numpy as np,soundfile as sf,soxr; from scipy.signal import butter,sosfiltfilt,fftconvolve
SR=32000; SRC,INST=os.environ['SRC'],os.environ['INST']; S=lambda t:int(round(t*SR)); dB=lambda d:10**(d/20); R=np.random.default_rng
def ld(p): x,r=sf.read(p,always_2d=True); return soxr.resample(x.mean(1),r,SR,'HQ')
_c={}
def f(i,a=0,n=None):
    if i not in _c: _c[i]=ld(f'{SRC}/{i}.mp3')
    return _c[i][S(a):None if n is None else S(a+n)].copy()
def ins(n): 
    if n not in _c: x=ld(f'{INST}/{n}.wav'); a=np.abs(x); _c[n]=x[max(0,int(np.argmax(a>a.max()*.05))-S(.003)):]
    return _c[n].copy()
def bp(x,lo=None,hi=None,o=2):
    if lo: x=sosfiltfilt(butter(o,lo/(SR/2),'high',output='sos'),x)
    if hi and hi<SR*.49: x=sosfiltfilt(butter(o,hi/(SR/2),'low',output='sos'),x)
    return x
def fade(x,i=.002,o=.05): x=x.copy(); i,o=min(S(i),len(x)//2),min(S(o),len(x)//2); x[:i]*=np.linspace(0,1,i); x[-o:]*=np.cos(np.linspace(0,np.pi/2,o))**2; return x
pk=lambda x,d=-3: x/max(1e-9,np.abs(x).max())*dB(d); rate=lambda x,k: np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x); die=lambda x,t: x*np.exp(-np.arange(len(x))/SR/t)
def mix(n,*p):
    o=np.zeros(S(n))
    for x,t,d in p: i=S(t); m=min(len(x),len(o)-i); o[i:i+m]+=x[:m]*dB(d)
    return o
def blow(i,a,b,n): x=f(i,a,b-a); e=np.convolve(np.abs(x),np.ones(96)/96,'same'); j=int(np.argmax(e)); th=e[j]*.15; k=j
def cut(i,a,n):      # from the blow on that's near a
    x=f(i,max(0,a-.08),.3); e=np.convolve(np.abs(x),np.ones(64)/64,'same'); j=int(np.argmax(e)); th=e[j]*.12
    while j>0 and e[j]>th: j-=1
    t=max(0,a-.08)+j/SR-.002; return f(i,max(0,t),n)
def thud(h,n=.3,d=22): t=np.arange(S(n))/SR; return np.sin(2*np.pi*(h*t+h*.5*(1-np.exp(-t*30))/30))*np.exp(-t*d)*np.minimum(1,t/.002)
def street(seed,rt=1.1,n=1.6):      # houses on both sides, thirty meters off: a few answers, then a little haze
    r=R(seed); t=np.arange(S(n))/SR; o=r.standard_normal(len(t))*np.exp(-6.9*t/rt)*np.clip((t-.06)/.12,0,1)*.02
    for k in range(9): i=S(.07+.075*k*r.uniform(.8,1.2)); w=S(.004+.003*k); o[i:i+w]+=r.standard_normal(w)*np.hanning(w)*.16*.72**k
    return bp(o,200,3200)
def wet(x,k,more=.8,seed=3): y=np.r_[x,np.zeros(S(more))]; return y+fftconvolve(y,street(seed))[:len(y)]*k
def ring(x,L,xf=.6): n=S(L); m=S(xf); w=np.linspace(0,np.pi/2,m); y=x[:n].copy(); y[:m]=x[:m]*np.sin(w)+x[n:n+m]*np.cos(w); return np.r_[y[-S(.35):],y,y[:S(.35)]]
rms=lambda x: np.sqrt((x**2).mean())+1e-9; unit=lambda x: x/rms(x)
# ── under her feet
def roof(): return [fade(pk(mix(.42,(pk(bp(die(cut(329516,.16,.4),.09+.02*j),90,2600)),0,0),(pk(bp(die(rate(cut(798843,a,.5),.8),.07),180,1800)),0,-9),(thud(h),0,-5))),.001,.12) for j,(a,h) in enumerate(((1.44,118),(12.53,104),(19.0,128)))]
def hood(): return [fade(pk(mix(.36,(pk(bp(die(rate(cut(329516,.16,.5),1.25),.06),160,4200)),0,0),(pk(bp(die(cut(798843,a,.4),.06),400,4500)),0,-11),(thud(h,.2,30),0,-9))),.001,.1) for a,h in ((13.82,170),(6.65,154))]
def glass(): return [fade(pk(mix(.24,(pk(bp(x,500,7000)),0,0),(thud(210,.12,40),0,-10))),.001,.08) for x in (cut(668384,.07,.2),cut(877037,2.55,.22))]
def cab(): return [fade(pk(mix(.55,(pk(bp(ins(f'LogDrumLo_MedM_{v}_rr1_Sum'),60,2400)[:S(.5)]),0,0),(pk(bp(die(rate(cut(329516,.16,.6),.62),.14),60,1500)),0,-2),(thud(74,.4,13),0,-5))),.001,.2) for v in('v2','v3')]
def seat(): return fade(pk(mix(.6,(pk(bp(f(830203,10.05,.55),120,5000)),0,-3),(thud(82,.3,20),.05,0))),.004,.2)
def mat(): return [fade(pk(mix(.6,(pk(bp(cut(452568,a,.5),70,1800)),0,0),(thud(66,.4,13),0,-1),(pk(bp(cut(452568,a+.02,.4),500,3500)),.07,-14))),.001,.2) for a in(10.17,18.63)]
# ── the tune: every roof is a bar of the same big instrument
def note():
    o=[]
    for n,k in(('G2',.9),('F3',.8),('C4',.7),('G4',.6)): x=ins(f'Marimba_hit_Outrigger_{n}_loud_01')[:S(1.3)]; o.append(fade(pk(mix(1.3,(pk(die(x,k)),0,0),(pk(bp(die(cut(329516,.16,.3),.035),700,5200)),0,-15))),.001,.4))
    return o
def bass(): return fade(pk(bp(die(ins('Marimba_hit_Outrigger_C2_loud_01')[:S(1.2)],.5),50,1400)),.001,.4)
def beep(): t=np.arange(S(.16))/SR; h=1046.5; return fade(pk(bp(np.sign(np.sin(2*np.pi*h*t))*.6+np.sin(2*np.pi*h*2*t)*.3,500,3800)),.004,.05)
E8=.30; HORN=((  # [half-steps above G4, eighths]: he answers, an octave over her
    ((None,1),(7,1),(9,1),(7,1),(4,2),(2,2)),((None,1),(4,1),(2,1),(4,1),(9,2),(6,2)),((None,1),(4,1),(7,1),(9,1),(12,3),(11,1)),((9,1),(7,1),(6,1),(9,1),(7,4)))); TP={65:'F3',67:'G3',70:'A#3',74:'D4',77:'F4',81:'A4',84:'C5'}
def horn():      # the man in the bathrobe, at an open window, a street away and further
    o=[]
    for P in HORN:
        x=np.zeros(S(8*E8+1.2)); t=0
        for m,d in P:
            if m is not None:
                M=67+m; a=min(TP,key=lambda q:abs(q-M)); long=d>1; y=rate(ins(f"Sum_SHTrumpet_{'susvib' if long else 'stac'}_{TP[a]}_v2_rr1"),2**((M-a)/12)); y=y/max(1e-9,rms(y[S(.03):S(.25)])); n=d*E8*(.94 if long else .86); y=fade(y[:S(n+.05)],.004,.07); i=S(t+(.012 if not long else 0)); x[i:i+len(y)]+=y[:len(x)-i]*(1 if long else .85)
            t+=d*E8
        o.append(fade(pk(bp(wet(x,.9,.6),260,3400)),.002,.4))
    return o
# ── the hooks
def clack():      # forty at one moment: never quite one
    r=R(5); P=[(pk(bp(die(rate(cut(798843,(1.44,2.84,4.92,6.65,7.93,15.45,17.66,20.2)[k%8],1.),r.uniform(.72,1.1)),.12+.1*(k<3)),110,5200)),max(0,.004+abs(r.normal(0,.011))) if k else 0,0 if k<2 else -8-k*.35) for k in range(26)]; return fade(pk(wet(mix(1.4,*P,(thud(52,.7,7),0,0),(pk(cut(504877,.08,.4)),.03,-10)),.8,1.0),-1),.001,.7)
def lift(): 
    a=f(454148,.35,2.4); return fade(pk(mix(2.2,(pk(bp(rate(a,1.2),120,3800)),0,0),(pk(bp(rate(a,1.0),90,2600)),.06,-3),(pk(bp(rate(a,.86),90,2200)),.02,-3))),.02,.5)
# ── what's on the way
def wash():      # water, brushes that come round, foam
    L=6.; a=unit(bp(f(498502,3,L+1),250,8000)); b=unit(bp(f(211940,8,L+1),180,6000)); c=np.zeros(len(a)); q=[bp(cut(873905,t,.42),350,7000) for t in(2.64,3.35,9.24,9.94)]
    for k in range(16): y=unit(q[k%4]); y=y*np.hanning(len(y)); i=S(.42*k); c[i:i+len(y)]+=y[:max(0,len(c)-i)]
    return pk(ring(a*.8+b[:len(a)]*.7+c*1.1,L),-4)
def boing(): return fade(pk(mix(1.1,(pk(bp(cut(767354,.3,1.),120,5000)),0,-4),(thud(88,.5,9),0,0),(pk(np.sin(2*np.pi*np.cumsum(np.interp(np.arange(S(.5))/SR,[0,.12,.5],[120,240,520]))/SR)*np.exp(-np.arange(S(.5))/SR*5)),.02,-8))),.001,.4)
def mint(): return fade(pk(mix(1.1,(pk(bp(cut(466209,1.4,.4),400,9000)),0,0),(pk(bp(cut(466209,2.44,.4),400,9000)),.42,-3))),.002,.2)
def clap():      # some of them clap
    L=6.; x=unit(bp(f(417554,.4,5.4),300,5000)); y=unit(bp(f(383432,4.6,6.7),300,5000)); x=np.r_[x,x][:S(6.7)]; return pk(ring(bp(fftconvolve(x*.7+y[:len(x)]*.7,np.r_[1.,street(9)*1.2])[:S(6.6)],None,4200),L),-4)
ALL=dict(roof=roof,hood=hood,glass=glass,cab=cab,seat=seat,mat=mat,note=note,bass=bass,beep=beep,horn=horn,clack=clack,lift=lift,wash=wash,boing=boing,mint=mint,clap=clap)
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True)
    for n in sys.argv[2:] or ALL:
        r=ALL[n](); L=r if isinstance(r,list) else [r]
        for i,x in enumerate(L):
            q=f"tow-{n}"+(f"-{i+1}" if isinstance(r,list) else ''); assert np.isfinite(x).all(); sf.write(f'/tmp/{q}.wav',x,SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/{q}.wav','-ac','1','-codec:a','libmp3lame','-b:a','56k' if n in('wash','clap') else '80k',f'{out}/{q}.mp3'],check=True); print(q,round(len(x)/SR,2),'s peak',round(float(np.abs(x).max()),2),'rms',round(20*np.log10(rms(x)),1)); os.remove(f'/tmp/{q}.wav')
