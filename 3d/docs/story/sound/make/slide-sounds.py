# the sounds of 7.4, uphill through a town that's sliding (docs/next/home/cold.md). Computed, and out of files the game has already (lib/).   python slide-sounds.py <out folder> [name …]
import sys; from soundkit import *; import soundkit as K; out,loop=K.out,K.loop; rms=lambda x:np.sqrt(np.mean(x**2))
def circle(L,shape):      # noise on a circle: shape(f) = how loud each tone is
    n=s(L); F=np.fft.rfft(R.standard_normal(n)); f=np.fft.rfftfreq(n,1/SR); x=np.fft.irfft(F*shape(np.maximum(f,1)),n); return x/rms(x)
def bubbles(t,dense,lo,hi):
    X=np.zeros(s(t)+s(.4))
    for _ in range(int(dense*t)): f=lo*(hi/lo)**R.random(); d=min(.05,.35/f*R.uniform(8,22)); q=np.arange(s(d*3))/SR; put(X,np.sin(2*np.pi*f*q*(1+.08*q/d))*np.exp(-q/d)*np.minimum(1,q/.002),R.uniform(0,t),R.random()**3*(900/f)**.5)
    return norm(X)
wood=lambda k,l=1.:ring([286*k,447*k,731*k,1190*k],[.045*l,.036*l,.022*l,.012],[.8,1.,.6,.25],.35)
def street():      # houses on a waxed floor, at a walking pace: wood that rubs, never a beat, no build-up. 10 s
    L=10.; t=np.arange(s(L))/SR; hum=lambda f,b:np.exp(-((np.log(f/b[0]))/b[1])**2)
    x=circle(L,lambda f:hum(f,(300,.42))+.35*hum(f,(620,.30))+.10*hum(f,(1500,.5))); g=np.ones(len(t))
    for k in range(1,60): g+=.10*k**-.45*np.sin(2*np.pi*k*t/L+R.uniform(0,6.28))      # it rubs unevenly, on a circle too
    x*=np.clip(g,.55,1.5)
    for _ in range(26):      # a joint in the wood, somewhere; quiet, and at no regular times
        k=R.uniform(.75,1.35); y=wood(k,1.6)*np.minimum(1,np.arange(s(.35))/s(.018)); ring_put(x,y,R.uniform(0,L),R.uniform(.25,.7))
    for _ in range(5): f0=R.uniform(330,470); d=R.uniform(.5,.9); q=np.arange(s(d))/SR; y=np.sin(2*np.pi*np.cumsum(f0*(1+.06*np.sin(2*np.pi*1.3*q)))/SR)*(1+.6*np.sin(2*np.pi*R.uniform(24,33)*q)); ring_put(x,y*np.hanning(len(q)),R.uniform(0,L),.22)      # a long, low groan now and then
    loop('slide-street',x,-9,72)
def off_():      # the first jolt: everything lets go at once
    X=np.zeros(s(1.5)); [put(X,wood(k,3.),t,g) for k,t,g in((.82,0,1.),(.71,.035,.9),(.95,.09,.6),(.78,.26,.35),(1.04,.44,.2))]; put(X,click(.012,260,1500),0,.9); n=hiss(1.45,240,900,lambda q:np.minimum(1,q/.05)*(1-q)**1.1); put(X,n/abs(n).max(),.02,.45); put(X,pitch(lib('creak-1'),.55),.10,.35); out('slide-off',room(X,.6,.2,260,2400,pre=.02),-3,.15)
def creaks():
    c=[lib('creak-1'),lib('creak-2')]
    for i,(j,k,t) in enumerate(((0,.72,.55),(1,.80,.70),(0,.60,.80))): x=pitch(c[j],k); x=x if len(x)>=s(t) else np.r_[x,pitch(c[1-j],k*.93)]; x=cut(x,0,t,.01,.12); q=np.arange(len(x))/SR; put(x,wood(.9+.1*i,1.4),.02,.30); out(f'roof-creak-{i+1}',room(high(x,240),.3,.14,260,3500),-8)
def tocks():      # brick with a flat tar roof · wood with shingles · a tin porch
    X=np.zeros(s(.16)); put(X,ring([340,515,790],[.020,.014,.008],[1.,.7,.3],.14),0); put(X,click(.005,300,1500),0,.9); out('roof-tock-brick',X,-4,.03)
    X=np.zeros(s(.16)); put(X,ring([610,985,1630,2440],[.026,.019,.011,.006],[1.,.75,.4,.15],.15),0); put(X,click(.002,900,4500),0,.35); put(X,click(.002,1500,5000),.018,.12); out('roof-tock-wood',X,-4,.03)
    X=np.zeros(s(.19)); put(X,ring([905,1370,2210,3170,4300],[.045,.040,.030,.020,.012],[.8,1.,.7,.45,.2],.18),0); put(X,ring([410],[.018],[.6],.1),0); put(X,click(.0015,1500,6500),0,.4); out('roof-tock-tin',X,-5,.05)
def awning():
    y=lib('sheet'); X=np.zeros(s(.32)); put(X,cut(pitch(y,.72),0,.26,.002,.14),0,.8); put(X,ring([255,372,540],[.05,.035,.02],[1.,.8,.4],.25),0,.8); put(X,click(.008,400,2600),0,.7); put(X,pitch(lib('spoon-2'),.62)[:s(.06)]*np.linspace(1,0,s(.06)),.05,.12); out('awning-catch',X,-4,.06)
    n=s(.34); q=np.linspace(0,1,n); f=300+520*q**1.4; X=np.zeros(s(.36)); put(X,np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-q*3.2)*.55+.35*np.sin(4*np.pi*np.cumsum(f)/SR)*np.exp(-q*5),0); put(X,cut(pitch(y,1.1),.02,.32,.01,.2),0,.6); put(X,hiss(.33,500,3200,lambda z:z**.5*(1-z)**1.2),0,.30); out('awning-throw',X,-5,.08)
def drag(t,lo,hi,stutter):      # legs over a wooden floor, setting off and slowing down
    q=np.linspace(0,1,s(t)); v=np.sin(np.pi*q**.8)**.7; n=band(R.standard_normal(len(q)),lo,hi); a=np.cumsum(v*stutter)/SR; g=.55+.45*np.sin(2*np.pi*a+1.5*np.sin(2*np.pi*a*.37)); return n/rms(n)*v*np.clip(g,0,1)
def supper():      # a table, two benches, six people
    c=[cut(lib(n),0,.6,.02,.2) for n in('chair-out','chair-under','creak-2')]
    for i,t in enumerate((1.5,1.25,1.05)):
        X=np.zeros(s(t)); put(X,drag(t,280,1700,34),0,.20); put(X,drag(t,330,900,21),0,.16)
        for j in range(3): put(X,pitch(c[j%len(c)],R.uniform(.8,1.1)),R.uniform(.02,.45)*t,.28)
        for j in range(5): put(X,cut(pitch(lib(f'spoon-{j%4+1}'),R.uniform(1.2,1.7)),0,.07,.002,.05),R.uniform(.05,.9)*t,.07)
        out(f'supper-slide-{i+1}',X,-9,.06)
    X=np.zeros(s(.55)); [put(X,wood(k,1.3),a,g) for k,a,g in((.92,0,1.),(1.13,.03,.7),(.84,.075,.5))]; put(X,click(.006,350,2600),0,.7); cu=lib('cup')
    for j in range(6): put(X,cut(pitch(cu,R.uniform(.95,1.35)),0,.10,.001,.07),.02+.055*j*R.uniform(.7,1.2),.36*.82**j)
    out('supper-bump',room(X,.25,.15,280,4500),-4,.08)
    for i,k in enumerate((1.25,1.42,1.12,1.58)): out(f'fork-clink-{i+1}',cut(pitch(lib(f'spoon-{i+1}'),k),0,.18,.001,.12),-17-i%2,.03)
def tub():      # on four lion's feet over tiles, half full
    tone=lambda k,l:ring([372*k,561*k,918*k,1490*k,2230*k],[.11*l,.09*l,.06*l,.035,.02],[1.,.8,.5,.3,.15],.5)
    for i,t in enumerate((1.6,1.35)):
        X=np.zeros(s(t)); put(X,drag(t,420,2600,46),0,.13); put(X,drag(t,300,760,27),0,.12); n=0.
        while n<t*.9: put(X,tone(R.uniform(.97,1.03),.35),n,.09); n+=R.uniform(.07,.13)      # the feet over the joints
        b=bubbles(t*.95,240,330,1500); put(X,b*np.minimum(1,np.arange(len(b))/s(.5))**1.,0,.42); out(f'tub-slide-{i+1}',X,-9,.08)
    X=np.zeros(s(.62)); put(X,tone(1.,1.),0); put(X,click(.004,500,3200),0,.6); sp=lib('splash-2'); put(X,cut(pitch(sp,.85),0,.5,.02,.25),.05,.55); put(X,bubbles(.35,500,350,1700),.08,.45); out('tub-bump',room(X,.4,.18,300,4000),-4,.12)
    n=s(.13); q=np.arange(n)/SR; X=np.zeros(s(.21)); put(X,np.sin(2*np.pi*np.cumsum(390*(1+1.15*(q/.13)**2))/SR)*np.minimum(1,q/.004)*np.exp(-q/.055),.012); put(X,click(.003,700,3500),0,.30); put(X,bubbles(.06,250,700,1700),.09,.18); out('carp-plop',X,-6,.05)
def lamp():      # a kitchen lamp with a fringe, once across: the chain, and beads against each other
    for i,k in enumerate((1.,1.1)):
        X=np.zeros(s(.62)); put(X,hiss(.6,700,2400,lambda q:np.sin(np.pi*q)**1.5),0,.07); put(X,ring([760*k,1235*k],[.02,.014],[1.,.5],.1),.05+.03*i,.30); put(X,ring([790*k,1270*k],[.02,.014],[1.,.5],.1),.47-.04*i,.22)
        for _ in range(16): put(X,ring([R.uniform(2300,3600)],[.012],[1.],.05),.3+.17*R.standard_normal(),R.uniform(.03,.10))
        out(f'fringe-swing-{i+1}',X,-22,.08)
def past():
    for i,k in enumerate((1.,1.09,.93)): X=np.zeros(s(.24)); put(X,ring([437*k,702*k,1184*k,1930*k,2810*k],[.075,.065,.045,.028,.016],[.8,1.,.6,.35,.2],.22),0); put(X,ring([451*k,718*k],[.05,.04],[.6,.6],.16),.055+.01*i,.35); put(X,click(.002,700,4500),0,.45); out(f'pot-bounce-{i+1}',X,-6-i%2,.06)
    X=np.zeros(s(.45)); y=lib('cart-land-1'); q=np.linspace(0,1,s(.42)); put(X,cut(y,0,min(.3,len(y)/SR),.004,.15),.02,.45); n=0.
    while n<.38: g=np.sin(np.pi*min(1,n/.40))**.8; put(X,ring([R.uniform(1500,2700),R.uniform(3000,4300)],[.012,.008],[1.,.5],.05),n,.4*g+.05); n+=R.uniform(.012,.026)      # wire that rattles, going by
    put(X,hiss(.42,420,1700,lambda z:np.sin(np.pi*z)),0,.16); out('cart-past',X,-8,.08)
def back():      # one long low breath over a whole town; no note one could hum
    L=4.2; q=np.linspace(0,1,s(L)); e=np.sin(np.pi*q**.75)**1.6; x=np.zeros(len(q))
    for lo,hi,a,g in((230,420,0.,1.),(380,700,.10,.55),(650,1250,.18,.20)): n=band(R.standard_normal(len(q)),lo,hi,3); x+=n/rms(n)*g*np.sin(np.pi*np.clip((q-a*.5)/(1-a),0,1)**.75)**1.6
    out('look-back',room(x*(.8+.2*e),1.2,.4,240,1500,pre=.03),-9,.5,64)
if __name__=='__main__': main({'slide-street':street,'slide-off':off_,'roof-creak':creaks,'roof-tock':tocks,'awning':awning,'supper':supper,'tub':tub,'fringe-swing':lamp,'pot-bounce':past,'look-back':back},sys.argv)
