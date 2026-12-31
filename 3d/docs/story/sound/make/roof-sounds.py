# 6.6, the roofs: the trumpet that plays the same piece again and again, the party under it, a window, a grating, a tomato.   python roof-sounds.py <out folder> [names]
import sys; from soundkit import *; import soundkit as K
BEAT=.64; ROUND=16.0      # (the dancers' step; one round, breath and all: 25 beats)
M=dict(G4=392.,A4=440.,B4=493.88,C5=523.25,D5=587.33,E5=659.26,F5=739.99,G5=783.99); M['F4']=369.99      # (F is F sharp)
# an own tune: (note, beats). '!' = there he slips, every time the same: the lip catches the next tone up, breaks, and gets there late
TUNE=[('G4',.5),('B4',.5),('D5',.75),('B4',.25),('E5',.5),('D5',.5),('B4',1), ('C5',.5),('E5',.5),('D5',.5),('B4',.5),('A4',1.5),('-',.5), ('G4',.5),('B4',.5),('D5',.75),('E5',.25),('G5',1),('F5',.5),('E5',.5), ('D5',.5),('C5',.5),('E5!',1),('D5',.5),('B4',.5),('A4',.75),('-',.25), ('B4',.5),('C5',.5),('D5',.5),('B4',.5),('A4',.5),('F4',.5),('A4',.5),('D5',.5), ('G5',2.4)]
def note(f,d,loud,slip=False,last=False):
    n=s(d+.05); t=np.arange(n)/SR; a=np.minimum(1,t/.028)*np.where(t<d-.03,1,np.clip((d+.03-t)/.06,0,1)); a*=(.84+.16*np.exp(-t/.09)); 
    if last: a*=np.clip(1.06-.10*t,.7,1)*np.where(t>d-.35,np.clip((d+.03-t)/.38,0,1)**.8,1)
    vib=np.clip((t-.22)/.35,0,1)*(.0065 if d>.5 else .002)*np.sin(2*np.pi*5.4*t+.4); k=1-.022*np.exp(-t/.022)+vib+.0016*np.sin(2*np.pi*1.7*t+f)
    if slip:
        u=np.where(t<.085,1.335,np.where(t<.135,1.335-(t-.085)/.05*.39,.945+.055*(1-np.exp(-np.maximum(0,t-.135)/.045)))); k=k*u; a*=np.where(t<.085,.62,np.where(t<.15,.22,1-.5*np.exp(-np.maximum(0,t-.15)/.05)))
    ph=2*np.pi*np.cumsum(f*k)/SR; x=np.zeros(n); A=a*loud
    for h in range(1,22):
        fh=f*h
        if fh>9000: break
        env=(.35+np.exp(-((fh-1350)/900)**2)*1.0+.35*np.exp(-((fh-2700)/900)**2)); x+=env*np.exp(-(h-1)*(.52-.34*A))*A*np.sin(h*ph+.3*h*h)      # (the louder, the brighter: that's what makes it brass)
    air=band(R.standard_normal(n),900,5200); x+=air*.035*A*(1+5*np.exp(-t/.012)); 
    if slip: x+=band(R.standard_normal(n),500,2600)*.22*np.exp(-((t-.11)/.03)**2)
    return x
def trumpet():
    X=np.zeros(s(ROUND)); q=0.; r=np.random.default_rng(94)
    for i,(w,b) in enumerate(TUNE):
        if w!='-':
            sl=w.endswith('!'); f=M[w.strip('!')]; last=i==len(TUNE)-1; at=q*BEAT+.03+(0 if last else r.uniform(-.012,.016)); hold=b*BEAT*(1 if last else .92 if b>=1 else .80); put(X,note(f*r.uniform(.998,1.004),hold,.74+.12*(q%2<.01)+.14*(f>700)+r.uniform(-.05,.05),sl,last),at)
        q+=b
    y=high(X,280); z=room(y,.55,.20,400,4200,pre=.012)[:len(X)]; e=low(y,2400); put(z,e[:len(z)-s(.21)],.21,.13); put(z,e[:len(z)-s(.37)],.37,.06)      # (the houses across the street answer)
    z*=10**(-5/20)/abs(z).max(); z[-s(.25):]*=np.linspace(1,0,s(.25)); write('roof-trumpet',z,72); assert abs(q-22.4)<1e-6,q
def party():
    n=s(8.); X=np.zeros(n); src=[lib(k) for k in('good-nights','cheer-all-1','cheer-all-2','hey-all-1','hey-all-2')]; near=np.zeros(n)
    for x in src: x/= np.sqrt((x**2).mean())
    for i in range(620):      # (a murmur of many: snippets too short for a word, from people who were all talking at once)
        x=src[R.choice(5,p=[.4,.2,.2,.1,.1])]; d=R.uniform(.11,.19); a=R.uniform(.05,len(x)/SR-d-.05); y=cut(pitch(x,1),a,a+d,.05,.05); ring_put(near,pitch(y,R.uniform(.82,1.12)),R.uniform(0,8),R.uniform(.3,1))
    X+=band(near,280,2600)*.16/np.sqrt((near**2).mean()); L=[lib(k) for k in('laugh-1','laugh-2','laugh-3','laugh-4','his-laugh-1','his-laugh-2')]; far=np.zeros(n)
    for i,at in enumerate((.6,1.9,2.7,3.9,5.1,6.0,7.1)): y=L[i%6][:s(1.5)].copy(); y[-s(.2):]*=np.linspace(1,0,s(.2)); ring_put(far,band(pitch(y,R.uniform(.92,1.1)),350,2400 if i%2 else 3600),at+R.uniform(-.2,.2),(.16,.42)[i%3==0])
    T=[lib(k) for k in('glasses','cup','bowl','ding')]; C=[lib(k) for k in('chair-out','chair-sits-1','chair-sits-2')]
    for i in range(15): ring_put(far,pitch(T[int(R.choice(4,p=[.45,.3,.2,.05]))],R.uniform(.95,1.25))[:s(.6)],R.uniform(0,8),R.uniform(.05,.24))
    for i in range(5): ring_put(far,band(C[i%3][:s(.9)],250,2600),1.1+1.6*i+R.uniform(-.3,.3),R.uniform(.12,.24))
    w=room(np.r_[far,far],.7,.5,350,3000,pre=.03)[n:2*n]; X+=w; loop('roof-party',high(X,240),-9)
def window():
    X=np.zeros(s(1.1)); put(X,click(.0018,1200,6000),.02,.8); put(X,ring([1650,2720,3900],[.03,.02,.012],[.6,.4,.3],.12),.02,.35); c=lib('creak-1'); c=pitch(c,1.7)[:s(.42)]; c[-s(.12):]*=np.linspace(1,0,s(.12)); put(X,high(c,500),.10,.32); put(X,hiss(.5,500,2600,lambda k:np.sin(np.pi*k)**1.5)*.10,.08); 
    for a,g in((.60,.8),(.645,.55)): put(X,ring([330,540,910,1480],[.05,.04,.025,.015],[1,.8,.5,.25],.2),a,.5*g); put(X,click(.004,300,2400),a,.7*g)      # (both wings, against the wall)
    put(X,ring([2350,3150],[.05,.035],[.5,.35],.2),.61,.12); out('sill-window',room(high(X,220),.3,.16,400,3600),-7)
def grating():
    X=np.zeros(s(.9)); put(X,hiss(.20,500,3200,lambda k:np.sin(np.pi*k)**1.2)*.22,.0)
    for a,g,q in((.17,.8,1.),(.30,1.,1.06)): put(X,ring([f*q for f in(412,688,1130,1745,2610)],[.10,.08,.05,.03,.02],[.7,1,.7,.4,.25],.35),a,.42*g); put(X,click(.004,350,2200),a,.8*g)
    out('grating-sit',room(high(X,240),.3,.14,400,3600),-9)
def tomato():
    X=np.zeros(s(.45)); put(X,hiss(.10,700,3400,lambda k:k**2*(1-k)**.4)*.5,.0); put(X,ring([620,980,1540],[.018,.014,.009],[1,.7,.4],.08),.10,.6); put(X,click(.003,500,2600),.10,.5); put(X,hiss(.07,500,1900,lambda k:np.sin(np.pi*k)**2)*.22,.15); out('peel-tomato',room(high(X,260),.15,.10,400,3600),-13)
def street():      # 6.8: warm wind, the sea in it, a slow fan, a few leaves; all of it on a circle of 12 s, and it never swells to anything
    n=s(12.); T=np.arange(n)/SR; w=2*np.pi*T/12
    def air(a,b,o=2): x=R.standard_normal(n); return norm(band(np.r_[x,x],a,b,o)[n:])      # (twice round, the second time: no seam)
    X=air(300,1000)*(.62+.14*np.sin(w+.4)+.09*np.sin(2*w+2)+.05*np.sin(5*w+1))*.55+air(700,2200)*(.40+.16*np.sin(2*w+4)+.08*np.sin(3*w))*.22
    X+=air(260,900)*np.clip(np.sin(3*w-.6),0,1)**1.6*.26+air(1200,3400)*np.clip(np.sin(3*w-1.1),0,1)**3*.07      # (the sea: every four seconds, from far away)
    b=(T*20/12*1.)%1; X+=air(320,760)*np.exp(-((b-.5)/.13)**2)*.20      # (the fan: five blades would whirr, one hears only one of them)
    for i in range(20): ring_put(X,ring([612,934],[.010,.007],[1,.5],.06),i*.6+.31,.035)
    for at in (1.7,2.05,6.4,9.1,9.35,9.7): d=R.uniform(.18,.34); ring_put(X,hiss(d,2200,6000,lambda k:np.sin(np.pi*k)**2*(1+.6*np.sin(k*70))),at,R.uniform(.05,.09))
    loop('long-street',high(X,240),-10)
if __name__=='__main__': main({'long-street':street,'roof-trumpet':trumpet,'roof-party':party,'sill-window':window,'grating-sit':grating,'peel-tomato':tomato},sys.argv)
