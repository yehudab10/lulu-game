"""The two recordings for Jerusalem (Suno, the owner's), with the sounds of the place around them.   python suno.py sample-lamps|sample-street|game outdir    SUNO = folder with lamps.wav, street.wav · CC0, WALLA, TAKES = as for the others"""
import sys,os,subprocess; import common as Q; from common import *; from band import Score, pl; import jerusalem as J
SU=os.environ.get('SUNO','suno'); r=np.random.default_rng(12); last={}; SH={}
def two(n): x,_=sf.read(f'{SU}/{n}.wav',always_2d=True); return x
def hits(m):         # every stroke of the low drum
    from scipy.signal import find_peaks
    d=bp(m,55,170); e=np.sqrt(np.convolve(d**2,np.ones(960)/960,'same'))[::240]; de=np.maximum(0,np.diff(e)); p,_=find_peaks(de,height=de.max()*.25,distance=36); return p*.005
def shelf(k):
    if k not in SH:
        for s in Q.S:
            E.rng=np.random.default_rng(sum(map(ord,s))); SH.update(Q.S[s]())
        SH.update(Q.singles())
    return SH[k]
def one(s,k,t,db=0,pan=None,wet=.1): L=shelf(k); i=int(r.integers(len(L))); i=(i+1)%len(L) if len(L)>1 and last.get(k)==i else i; last[k]=i; s.add(speed(L[i],r.uniform(.96,1.04)),t,db+r.uniform(-1.5,.5),r.uniform(-.8,.8) if pan is None else pan,wet)
def some(s,k,a,b,lo,hi,db=0,wet=.1):
    t=a+r.uniform(0,lo)
    while t<b: one(s,k,t,db,None,wet); t+=r.uniform(lo,hi)
def lay(s,x,a,b,db,pan=0,up=1.5,down=1.5,wet=0.): n=int((b-a)*SR); x=np.tile(x,n//len(x)+2)[:n] if len(x)<n else x[:n]; u=np.arange(n)/SR; s.add(x*np.clip(np.minimum(u/up,(b-a-u)/down),0,1),a,db,pan,wet)
stereo=lambda s,x,a,db: s.dry.__setitem__(slice(int(a*SR),int(a*SR)+min(len(x),s.n-int(a*SR))),s.dry[int(a*SR):int(a*SR)+min(len(x),s.n-int(a*SR))]+x[:s.n-int(a*SR)]*10**(db/20))
def torches(n,seed):     # big open flames, several, each breathing by itself
    o=np.zeros(int(n*SR)); 
    for k in range(4): x=np.resize(loop(bp(f(387924,1+4*k,5+4*k),90,900)),len(o)); t=np.arange(len(o))/SR; o+=rms(x,-20)*(1+.45*np.sin(2*np.pi*t*(.23+.09*k)+k*2)+.25*np.sin(2*np.pi*t*(1.1+.3*k)))
    return rms(o,-34)+crackle(n,9,seed,-26)
def dancers(s,T,a0,many=22,db=-13,first=0):       # clapping and feet on the drum's own strokes
    for j,t in enumerate(T):
        g=min(1,(j+2)/8) if first else 1
        for k in range(many):
            if r.uniform()<.75: d=r.uniform(0,1); s.add(bp(J.hand(int(r.integers(10)),r),260,5200-3200*d,1),t-a0+.012+.05*d+r.normal(0,.013),db-9*d+20*np.log10(g),r.uniform(-.9,.9),.35)
        for k in range(16):
            if r.uniform()<.7: d=r.uniform(0,1); L=shelf('step-stone' if k%3 else 'step-roof'); s.add(speed(bp(L[int(r.integers(len(L)))],70,2600-1300*d),r.uniform(.8,1.02)),t-a0+r.normal(.01,.018)+(0 if k%4 else .29),db+5-8*d+20*np.log10(g),r.uniform(-.9,.9),.25)
def sample_lamps():
    x=two('lamps'); a0=9.25; T=hits(x.mean(1)); N=61.; s=Score(N,1); y=x[int(a0*SR):int((a0+N)*SR)].copy(); u=np.arange(len(y))/SR
    far=np.stack([bp(y[:,c],250,1500) for c in(0,1)],1); w=np.clip((u-5.5)/3.8,0,1)[:,None]; y=far*(1-w)*.55+y*w; y*=np.clip((N-u)/4,0,1)[:,None]; stereo(s,y,0,-3)       # far off, from the roof; then one is there
    lay(s,rms(bp(f(395207),2200,9000),-30),0,16,-7,.2,1,6); lay(s,torches(N,3),3,N,0,0,5,4); w_=J.talk(24,91,4,14,20); lay(s,rms(w_[1],-34)+rms(w_[2],-36),1,N,0,0,3,4,.2)
    dancers(s,[t for t in T if a0+8.5<t<a0+N-1],a0,first=1); some(s,'voice-near',10,N-6,4,8,-2,.3); some(s,'fire-near',6,N-4,2.5,5,2)
    return s.out(1.4,.7,loudness=-18,peak_db=-2)
def sample_street():
    x=two('street'); s=Score(61.,1); A,B=(49.6,79.5),(137.6,171.); u=lambda n: np.arange(n)/SR
    p=x[int(A[0]*SR):int(A[1]*SR)].copy(); p*=np.clip(np.minimum(u(len(p))/.05,(len(p)/SR-u(len(p)))/4),0,1)[:,None]; stereo(s,p,.8,-6); q=x[int(B[0]*SR):int(B[1]*SR)].copy(); q*=np.clip(np.minimum(u(len(q))/2.5,(len(q)/SR-u(len(q)))/4),0,1)[:,None]; stereo(s,q,27.5,-6)
    # nine years later: dry wind, a loose shutter, the blows, and nothing that lives
    lay(s,rms(bp(np.resize(loop(f(411846,.5,9.9)),int(31*SR)),160,1700),-32),0,30,0,0,1,4); some(s,'gust',0,26,5,8,8); some(s,'draught',3,25,8,12,7)
    for t in(4.2,13.6,22.4): one(s,'blow',t,9,-.35,.3); one(s,'settle',t+.75,9,-.2,.2)
    one(s,'shutter-loose',8.7,12,.6,.2); one(s,'shutter-loose',18.9,10,.6,.2)
    for j in range(6): one(s,'step-weak',9.8+j*.95,6,-.3+.1*j,.1)
    # the field, before sunrise: grass, one lark; and then the others
    lay(s,rms(bp(np.resize(loop(f(411846,.5,9.9)),int(34*SR)),350,4200),-35),28,61,0,0,4,4); lay(s,peak(bp(f(244357,1,15),2300,8000),-24),34,48,8,.4,2.5,3,.3); lay(s,peak(bp(f(244357,2,14),2300,8000),-26),49,60,8,.1,2,3,.3); some(s,'sparrow',46,58,1.2,2.6,10,.2); some(s,'swifts',50,58,4,6,9,.2)
    for j in range(9): one(s,'step-field',30.5+j*.66,-16,-.5+.1*j,.05)
    return s.out(1.3,.6,loudness=-18,peak_db=-2)
cutout=lambda x,a,b,i=.04,o=.5: (lambda y,u: y*np.clip(np.minimum(u/i,(len(y)/SR-u)/o),0,1)[:,None])(x[int(a*SR):int(b*SR)].copy(),np.arange(int(b*SR)-int(a*SR))/SR)
def around(x,seam=1.5): return np.concatenate([x,x[:int(seam*SR)]])      # goes round (ENGINE.md › Music)
def chain(x,parts,gaps):
    o=[]
    for (a,b),g in zip(parts,gaps): o+=[cutout(x,a,b),np.zeros((int(g*SR),2))]
    return np.concatenate(o)
level=lambda x,l=-20: (lambda y: np.tanh(y/.8)*.8 if np.abs(y).max()>.8 else y)(x*10**((l-pl.Meter(SR).integrated_loudness(x))/20))
def lamps_near():      # the dance, everybody clapping; goes round from one dance to the same dance again: loop [40.60, 92.51]
    x=two('lamps'); T=hits(x.mean(1)); N=93.9; s=Score(N,1); stereo(s,x[:int(N*SR)],0,-3); dancers(s,[t for t in T if 18<t<N-.2],0,db=-13,first=1); return level(s.out(1.2,.6,peak_db=-1.5))
def lamps_far(): x=two('lamps'); y=cutout(x,0.,18.45,.02,.6); s=Score(18.6,1); z=np.stack([bp(y[:,c],240,1300) for c in(0,1)],1); s.dry[:len(z)]+=z*.6; s.send[:len(z)]+=z*.5; return around(level(s.out(2.2,1.2),-22))
def siege(): return around(level(chain(two('street'),((108.4,122.6),(0.05,9.2),(26.6,33.1),(50.7,60.7),(74.9,84.0)),(2.2,1.6,2.4,1.4,2.6)),-21))      # only the strings; the holes between belong to the wind
def after(): return around(level(cutout(two('street'),60.7,108.4,.05,.6)))
def field(): return level(np.concatenate([cutout(two('street'),122.9,177.3,.05,.6),cutout(two('street'),138.7,140.2,.0001,.0001)]))      # loop [15.80, 55.90]
# ---- what lies under them in the game (18 s, no seam)
BEDS={'bed-torches':B_(lambda n: rms(torches(n,3),-40)+rms(J.talk(n,91,2,14,24)[1],-43)+rms(J.talk(n,91,2,14,24)[2],-45)),'bed-night-town':B_(lambda n: rms(bp(np.resize(loop(f(395207)),int(n*SR)),2200,8000),-50)+rms(J.talk(n,92,1,5,14)[2],-52)+E.air(n,60,420,-54)),
 'bed-dry-wind':B_(lambda n: rms(bp(np.resize(loop(f(411846,.5,9.9)),int(n*SR)),160,1700),-42)*(1+.4*np.sin(2*np.pi*np.arange(int(n*SR))/SR/6))+E.air(n,50,350,-52)),'bed-grass':B_(lambda n: rms(bp(np.resize(loop(f(411846,.5,9.9)),int(n*SR)),350,4200),-47)+E.air(n,60,420,-54)),
 'bed-fire-far':B_(lambda n: rms(bp(np.resize(loop(f(387924,2,19)),int(n*SR)),45,340),-37)*(1+.35*np.sin(2*np.pi*np.arange(int(n*SR))/SR/9))+rms(bp(np.resize(loop(f(411846,.5,9.9)),int(n*SR)),160,900),-46)),
 'bed-mount':B_(lambda n: rms(J.talk(n,93,1,16,60)[2],-41)+rms(J.talk(n,93,1,16,60)[1],-47)+bp(many(n),70,900)*.35+rms(bp(np.resize(loop(f(411846,.5,9.9)),int(n*SR)),200,1500),-49))}
LARK={'lark':[norm(fade(bp(f(244357,a,a+4.),2300,8000),.6,1.2),-26) for a in(1,6,11)]}
G={'music-lamps':lamps_near,'music-lamps-far':lamps_far,'music-siege':siege,'music-after':after,'music-field':field}
def write(d,k,x,kb='160k'): os.makedirs(d,exist_ok=True); w=f'{d}/{k}.wav'; sf.write(w,np.clip(x,-1,1),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ar','44100','-b:a',kb,f'{d}/{k}.mp3'],check=True); print(k,'%.2f s LUFS %.1f'%(len(x)/SR,pl.Meter(SR).integrated_loudness(x)))
if __name__=='__main__':
    if sys.argv[1]=='game': [write(sys.argv[2],k,g(),'96k') for k,g in G.items() if len(sys.argv)<4 or k in sys.argv[3:]]
    if sys.argv[1]=='beds':
        for k,g in BEDS.items(): E.rng=np.random.default_rng(sum(map(ord,k))); E.save(sys.argv[2],k,g())
        Q.files(sys.argv[2],LARK)
    if sys.argv[1]=='sample-lamps': write(sys.argv[2],'jerusalem-lamps-sample',sample_lamps())
    if sys.argv[1]=='sample-street': write(sys.argv[2],'jerusalem-siege-field-sample',sample_street())
