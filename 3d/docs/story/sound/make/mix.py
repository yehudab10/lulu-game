import sys,os,json; sys.path.insert(0,os.path.dirname(__file__)); from foley import *; import pyloudnorm as pl
BED=10       # dB: what isn't a voice, together
def render(tl,out,voices=None,night_i=9):
    """voices: [[file, t in the film, dB, pan], …]"""
    rng=np.random.default_rng(1492); E=events(tl); secs=E['end']+LEAD; M=Mix(secs); foley(M,E,rng); far(M,E,rng,E['talk'].get(night_i,30),secs)
    st,rm=street(),room(); o=M.bus('dry').copy(); s=M.bus('street'); r=M.bus('room'); ins=E['inside']+LEAD
    w=s+wet(s,st)*.55; 
    # from inside, the street comes through the door and the window: duller, and it has a direction
    g=np.interp(np.arange(M.n)/SR,[ins-.03,ins+.04],[0,1])[:,None]; d=np.stack([bp(w[:,c],80,2100) for c in(0,1)],1)*.55
    q=np.where(np.arange(M.n)[:,None]/SR>ins+20,1,0); d=d
    o+=w*(1-g)+d*g+r+wet(r,rm)*.8
    o*=10**(BED/20)
    if voices:
        V=Mix(secs)
        for f_,t,db,pan in voices: x=load(f_); V.put('v',x,t+LEAD,db,pan)
        v=V.bus('v'); o+=v+wet(np.stack([bp(v[:,c],160,None) for c in(0,1)],1),rm)*.34
    n=int(.9*SR); o[-n:]*=np.cos(np.linspace(0,np.pi/2,n))[:,None]**2
    pk=np.abs(o).max(); 
    if pk>.7: o=np.where(np.abs(o)>.5,np.sign(o)*(.5+.35*np.tanh((np.abs(o)-.5)/.35)),o)
    sf.write(out,o,SR,subtype='PCM_24'); print(out,round(secs,2),'s peak %.2f'%np.abs(o).max(),'LUFS %.1f'%pl.Meter(SR).integrated_loudness(o)); return E
if __name__=="__main__":
    tl=sys.argv[1]; T=events(tl)["talk"]; first={}; R=json.load(open(tl))
    for r in R: first.setdefault(r[8],r[0])
    vs=[[f_,first[n]+at,db,pan] for f_,n,at,db,pan in json.load(open(sys.argv[3]))] if len(sys.argv)>3 else None
    print(render(tl,sys.argv[2],vs))
