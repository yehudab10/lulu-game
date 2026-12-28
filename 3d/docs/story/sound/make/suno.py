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
def write(d,k,x,kb='160k'): os.makedirs(d,exist_ok=True); w=f'{d}/{k}.wav'; sf.write(w,np.clip(x,-1,1),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ar','44100','-b:a',kb,f'{d}/{k}.mp3'],check=True); print(k,'%.2f s LUFS %.1f'%(len(x)/SR,pl.Meter(SR).integrated_loudness(x)))
if __name__=='__main__':
    if sys.argv[1]=='sample-lamps': write(sys.argv[2],'jerusalem-lamps-sample',sample_lamps())
    if sys.argv[1]=='sample-street': write(sys.argv[2],'jerusalem-siege-field-sample',sample_street())
