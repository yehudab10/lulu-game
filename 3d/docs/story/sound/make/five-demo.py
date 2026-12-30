"""The casting's mp3s.   python five-demo.py person lulu out.mp3 linesdir A=id,B=id,C=id   |   python five-demo.py scene out.mp3 linesdir
person: A, B, C one after the other, a short tone before each (one tone for A, two for B, three for C). scene: 1.5 from "Are you okay?" to "Every ninth one.", in the car, rain on the roof.
Rain, wipers, motor, belt and door are computed; the thunder is the sea scene's (../CREDITS-SEA.md). Lines: linesdir/<id>-<nr>.wav and s-<nr>.wav"""
import sys,os,subprocess,tempfile,numpy as np,soundfile as sf; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
from kit import SR,load,bp,fade,room; import pyloudnorm as pl; from scipy.signal import fftconvolve
rng=np.random.default_rng(15)
def loud(x): 
    try: v=pl.Meter(SR).integrated_loudness(np.pad(x,(0,max(0,int(.45*SR)-len(x)))))
    except Exception: v=-70
    return v if np.isfinite(v) else 20*np.log10(np.sqrt((x**2).mean())+1e-9)
def line(f,lu=-19.):
    x=load(f); on=np.where(abs(x)>abs(x).max()*.02)[0]; x=x[max(0,on[0]-int(.02*SR)):on[-1]+int(.09*SR)]; x=fade(bp(x,70),.006,.06); return x*10**((lu-loud(x))/20)
def sil(s): return np.zeros(int(s*SR))
def tone(n): t=np.arange(int(.11*SR))/SR; b=fade(np.sin(2*np.pi*660*t)*.06,.01,.05); return np.concatenate([np.concatenate([b,sil(.09)]) for _ in range(n)])
def save(x,f):
    x=x*min(1,.89/abs(x).max()); w=tempfile.mktemp(suffix='.wav'); sf.write(w,x,SR); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-c:a','libmp3lame','-b:a','160k',f],check=True); os.remove(w); print(f,round(len(x)/SR,1),'s')
def person(out,D,pairs,n):
    o=[sil(.2)]
    for k,p in enumerate(pairs):
        o+=[tone(k+1),sil(.45)]
        for i in range(1,n+1): o+=[line(f'{D}/{p.split("=")[1]}-{i}.wav'),sil(.75)]
        o+=[sil(.7)]
    save(np.concatenate(o),out)
def rain(n,roof):      # hiss of the street, and on the roof single drops, each a short knock of tin
    x=bp(rng.standard_normal(n),700,7000 if not roof else 3200)*.05; m=1+.25*np.interp(np.arange(n),np.arange(0,n,SR//2),rng.standard_normal(len(np.arange(0,n,SR//2)))*.6); x*=m
    for _ in range(int(n/SR*(120 if roof else 45))):      # every drop its own size and place: with one pitch for all of them the roof hums
        f=np.exp(rng.uniform(*np.log((350,2600) if roof else (1800,6000)))); m=int(SR*rng.uniform(.006,.018)); t=np.arange(m)/SR; i=rng.integers(0,n-m); x[i:i+m]+=(np.sin(2*np.pi*f*t)*.6+rng.standard_normal(m)*.4)*np.exp(-t*rng.uniform(300,700))*rng.exponential(.045 if roof else .02)
    return x
def wiper(n,start,every=1.55):
    x=np.zeros(n); t=start
    while t*SR<n-SR:
        for k,(dt,g) in enumerate(((0,1),(.62,.8))):
            m=int(.5*SR); e=np.sin(np.linspace(0,np.pi,m))**1.5; y=bp(rng.standard_normal(m),250,1400)*e*.05*g; th=int(.03*SR); y[-th:]+=bp(rng.standard_normal(th+400),60,300)[:th]*np.exp(-np.arange(th)/300)*.22*g; a=int((t+dt)*SR); y=y[:max(0,n-a)]; x[a:a+len(y)]+=y
        t+=every
    return x
def motor(n,rev):      # rev = turns a minute at each sample
    ph=np.cumsum(rev/60/SR)*2*np.pi; x=sum(a*np.sin(ph*k+p) for k,a,p in((1,.25,0),(2,1,.4),(4,.45,1.3),(6,.2,2.),(3,.12,.7))); w=bp(rng.standard_normal(n),40,240); return bp(x*.05*(1+.15*w/np.std(w)*.3)+w*.05,30,600)
def thump(f,l,g): m=int(l*SR); t=np.arange(m)/SR; return (np.sin(2*np.pi*f*t)*np.exp(-t*28)+bp(rng.standard_normal(m),100,1800)*np.exp(-t*60)*.8)*g
def scene(out,D):
    # (line, gap before it, where) ; doors and the belt lie between
    S=[('s-1',1.6,'out'),('s-2',.35,'out'),('s-3',.12,'out'),('s-4',.3,'out'),('door',.5,''),('s-5',2.4,'in'),('s-6',.55,'in'),('s-7',.25,'in'),('s-8',1.2,'in')]; at=0; V=[]; ev={}
    for k,g,w in S:
        at+=g
        if k=='door': ev['door']=at; at+=1.1; continue
        x=line(f'{D}/{k}.wav'); V.append((at,x,w,k)); at+=len(x)/SR
    n=int((at+3.5)*SR); d=int((ev['door']+1.1)*SR); m=np.zeros(n); s=int(.25*SR); m[d:]=1; m=np.convolve(m,np.ones(s)/s,'same')
    outside,inside=rain(n,False)*1.5,rain(n,True); r=np.interp(np.arange(n)/SR,[0,at-6,at-3,n/SR],[760,760,1150,1350]); bed=outside*(1-m)+(inside+bp(outside,None,900)*.5)*m+motor(n,r)*(.5+.4*m)+wiper(n,.3)*(.35+.65*m)
    for t,q in((.0,thump(95,.4,.35)),(-1.0,thump(180,.2,.12)),(2.0,thump(1500,.05,.12))): a=int((ev['door']+1.1+t)*SR); bed[a:a+len(q)]+=q       # it opens, it shuts, the belt clicks
    y=load(H+'/../../../../assets/story/sea/sound/thunder-far-1.mp3'); a=int(2.*SR); y=y[:n-a]; bed[a:a+len(y)]+=y*.35
    L=np.zeros((n,2)); L+=bed[:,None]*10**((-31-loud(bed))/20); car=room(rt=.10,size=1.4,hi=3500,seed=5,dur=.2)
    car=np.atleast_2d(car); car=car if car.shape[0]>car.shape[1] else car.T
    for t,x,w,k in V:
        her=k in('s-2','s-4','s-6','s-8'); x=bp(x,120,6500) if w=='out' and her else x; p=.62 if her else .42; a=int(t*SR); q=np.stack([x*np.cos(p*np.pi/2),x*np.sin(p*np.pi/2)],1)*1.41; L[a:a+len(q)]+=q*(.8 if w=='out' and her else 1)
        if w=='in': z=np.stack([fftconvolve(x,car[:,min(c,car.shape[1]-1)])[:len(x)] for c in(0,1)],1); L[a:a+len(z)]+=z/max(abs(z).max(),1e-9)*abs(x).max()*.16
    L[:int(.6*SR)]*=np.linspace(0,1,int(.6*SR))[:,None]; f=int(2.2*SR); L[-f:]*=np.linspace(1,0,f)[:,None]**1.5; save(L,out)
if __name__=='__main__':
    if sys.argv[1]=='scene': scene(sys.argv[2],sys.argv[3])
    else: person(sys.argv[3],sys.argv[4],sys.argv[5].split(','),3 if sys.argv[2]!='bubbe' else 2)
