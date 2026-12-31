# the sounds of chapter 6 (docs/next/home/yourturn.md). Computed, and out of files the game has already (lib/, from fivemin/sound).   python turn-sounds.py <out folder> [name …]
import sys; from soundkit import *; import soundkit as K; out,loop=K.out,K.loop
# ── the bell of the house: ONE short ring, eight floors down, up through the elevator shaft. Twice, .55 s apart; and the same two, but in the middle of the second somebody has put a hand on it ──
AT,STOP=.55,.17
def oneringing(L=.36,hand=None):
    X=np.zeros(s(1.2)); r=np.random.default_rng(8); T=np.arange(s(.6))/SR
    for i in range(int(L*23)+1): X[s(i/23):s(i/23)+len(T)]+=sum(g*np.sin(2*np.pi*f*T+f)*np.exp(-T/d) for f,d,g in((1180,.16,1.),(1610,.12,.55),(2390,.07,.4),(3260,.04,.2)))*(.8 if i==0 else r.uniform(.92,1.))
    t=np.arange(len(X))/SR; e=hand or L; X*=np.where(t<e,1,np.exp(-(t-e)/(.016 if hand else .10)))
    if hand: put(X,ring([410,640],[.018,.012],[1.,.6],.1),hand+.006,1.1)      # the bowl is still, the clapper leans on it: one dull touch
    return high(low(X,2700),420)
def bells():
    A=oneringing(); X=np.zeros(s(2.2)); put(X,A,0); one=room(X,1.0,.55,420,2300,pre=.03); top=abs(one).max(); out('house-bell',one,-9,to=top); put(X,A,AT); out('bell-two',room(X,1.0,.55,420,2300,pre=.03),-9,to=top)
    Y=np.zeros(s(2.2)); put(Y,A,0); put(Y,oneringing(hand=STOP),AT); Y=room(Y,1.0,.55,420,2300,pre=.03); t=np.arange(len(Y))/SR; c=AT+STOP; Y*=np.where(t<c+.03,1,np.exp(-(np.maximum(t,c+.03)-c-.03)/.045)); out('bell-stops',Y,-9,to=top); print('   caught at',c)
# ── the hum of the board, and the tone the light has at seven (6.6): on the hum's own overtones ──
def hum():      # like a model railway: 120 Hz and what lies over it, so that a phone has something, too; it breathes a little. 8 s
    L=8.; t=np.arange(s(L))/SR; X=sum(g*np.sin(2*np.pi*f*t+p)*(1+.10*np.sin(2*np.pi*k*t/L+p)) for f,g,p,k in((120,.8,0,1),(240,1.,1,2),(360,.55,2,1),(480,.30,.5,3),(600,.12,4,2),(720,.08,3,1),(1080,.03,1,2))); F=np.fft.rfft(R.standard_normal(len(t))); f=np.fft.rfftfreq(len(t),1/SR); F*=np.exp(-((np.log(np.maximum(f,1)/900))/.7)**2); n=np.fft.irfft(F,len(t)); loop('board-hum',X+n/np.sqrt(np.mean(n**2))*.03,-18)
def gold():
    L=8.; t=np.arange(s(L))/SR; T=((480,1.),(600,.7),(720,.6),(960,.22),(1200,.10),(1440,.05)); pure=sum(g*np.sin(2*np.pi*f*t+f) for f,g in T)*(1+.05*np.sin(2*np.pi*2*t/L))
    off=sum(g*(np.sin(2*np.pi*(f-a)*t+f)+.8*np.sin(2*np.pi*(f+b)*t+2*f)) for (f,g),(a,b) in zip(T,((4.5,2.25),(3.375,5.25),(6.25,3.),(5.,7.5),(8.,6.),(9.,11.))))      # nothing on the note itself, everything beside it: it beats, never twice the same
    F=np.fft.rfft(R.standard_normal(len(t))); f=np.fft.rfftfreq(len(t),1/SR); F*=np.exp(-((np.log(np.maximum(f,1)/1300))/.55)**2); n=np.fft.irfft(F,len(t)); n/=np.sqrt(np.mean(n**2)); rms=lambda x:np.sqrt(np.mean(x**2)); pure/=rms(pure); off/=rms(off); off=.93*off+.36*n; off/=rms(off)
    top=max(abs(pure).max(),abs(off).max()); loop('gold-pure',pure,-20,to=top); loop('gold-off',off,-20,to=top)
    for d in(0,.25,.5,.75,1): print('   d',d,'sin/cos %.1f dB'%(20*np.log10(rms(np.sin(d*np.pi/2)*off+np.cos(d*np.pi/2)*pure))),'straight %.1f dB'%(20*np.log10(rms(d*off+(1-d)*pure))))
# ── 6.3 ──
def laughs(n): x=lib(n); e=np.sqrt(np.convolve(x**2,np.ones(640)/640,'same')); a=np.where(e>.35*e.max())[0][0]; x=x[max(0,a-160):]; return x/np.sqrt(np.mean(x[:s(.8)]**2))
def roar():      # twenty people burst out laughing at once; still strong at 2.9 s, gone by 4.4. (No dip for the bell in it: the scene does that)
    G=[laughs(f'laugh-{i}') for i in(1,2,3,4)]; M=[laughs(f'his-laugh-{i}') for i in(2,3)]; X=np.zeros(s(6)); f=lambda x:cut(x,0,len(x)/SR,.006,.25)
    for i in range(9): x=G[i%4]; put(X,f(pitch(x[s(R.uniform(0,.5)) if i>3 else 0:],R.uniform(.86,1.2))),R.uniform(0,.05),R.uniform(.7,1.))
    for i in range(3): put(X,f(pitch(M[i%2],[.93,1.12,1.3][i])),R.uniform(0,.07),.55)      # two or three who stand out
    for i in range(9): put(X,f(pitch(G[(i*3+1)%4],R.uniform(.88,1.2))),.75+.17*i,R.uniform(.62,.85))      # it catches them once more
    for i in range(4): put(X,f(pitch(G[(i+2)%4],R.uniform(.92,1.15))),2.5+.22*i,.42-.08*i)
    x=room(X,.5,.28,300,4500); t=np.arange(len(x))/SR; e=np.sqrt(np.convolve(x**2,np.ones(s(.5))/s(.5),'same'))+1e-4; want=np.where(t<3.0,1-.12*t,.64*np.exp(-(np.maximum(t,3.)-3.)/.36)); g=np.where(t<.4,want/e[s(.4)],want/e); x=band(x*g,180,9000); x=np.tanh(x/np.percentile(abs(x[:s(2)]),99.6)); out('roar-twenty',x[:s(4.6)],-6,.35,64)
def snort():      # it comes out through her nose first, and then there's no stopping it (the laugh: up-laugh-lulu)
    X=np.zeros(s(2.8)); n=s(.24); t=np.arange(n)/SR; p=hiss(.24,650,3600,lambda q:np.minimum(1,q/.06)*(1-q)**.6)*(.55+.4*np.sign(np.sin(2*np.pi*(31*t-18*t*t)))); x=lib('up-laugh-lulu'); put(X,p/np.sqrt(np.mean(p**2))*.13,0); put(X,pitch(cut(x,.02,.14,.004,.05),.72),.20,.55); put(X,x,.36,.95); out('snort-lulu',room(X,.28,.14,300,4500),-4,.1)
# ── 6.2 ──
def opens():      # "like a drawer full of silver"
    X=np.zeros(s(1.9)); put(X,cut(lib('gold-drawer-1'),0,1.0,.01,.1),0,.9); put(X,hiss(.85,300,1900,lambda q:np.minimum(1,q/.1)*np.minimum(1,(1-q)/.12)),0,.13); sp=[lib(f'spoon-{i}') for i in(1,2,3,4)]
    for i in range(26): put(X,cut(pitch(sp[i%4],R.uniform(1.1,1.9)),0,.12,.001,.08),.05+.95*R.random()**.8*.9,R.uniform(.08,.3))      # knives, forks and spoons, all sliding the same way
    put(X,ring([330,560,910],[.05,.035,.02],[1.,.6,.4],.3),.93,.9); put(X,cut(pitch(sp[1],1.3),0,.25,.001,.1),.95,.45); out('table-opens',room(X,.3,.18,300,5000),-5)
def clack():      # the board drops in: wood on wood along its whole length, and the brass pins find their holes
    X=np.zeros(s(.6)); W=ring([318,506,838,1390],[.050,.040,.026,.014],[.7,1.,.7,.35],.35)
    put(X,W,0,.55); put(X,click(.002,900,5000),0,.4); put(X,W,.026,1.); put(X,click(.003,700,5200),.026,.7); put(X,ring([2740,3990,5210],[.045,.030,.018],[.5,.35,.2],.25),.030,.42); put(X,ring([2820,4100],[.045,.030],[.5,.35],.25),.041,.30); out('leaf-clack',room(X,.25,.16,350,4500),-3)
def water(t,dense,lo=500,hi=4200):      # shallow water: thousands of small bubbles, on a circle
    X=np.zeros(s(t))
    for _ in range(int(dense*t)): f=lo*(hi/lo)**R.random(); d=min(.05,.35/f*R.uniform(8,22)); q=np.arange(s(d*3))/SR; ring_put(X,np.sin(2*np.pi*f*q*(1+.08*q/d))*np.exp(-q/d)*np.minimum(1,q/.002),R.uniform(0,t),R.random()**3*(900/f)**.5)
    return norm(X)
def comes():      # a shallow sea comes up a street, takes its time, and stops at a curb
    L=4.6; t=np.arange(s(L))/SR; q=np.clip(t/3.3,0,1); up=q**1.7*np.where(t<3.3,1,np.exp(-np.maximum(t-3.3,0)/.42)); w=lib('wave-road',True); w=np.r_[w,np.zeros(s(L))][:s(L)]; X=band(R.standard_normal(s(L)),350,2600)*up*.10*(1+.25*np.sin(2*np.pi*1.1*t))+water(L,900)*(.12+.5*up)*np.exp(-np.maximum(t-4.0,0)/.2)+w*.22*up
    for a,g in((3.28,1.),(3.52,.5)): put(X,room(hiss(.30,400,3200,lambda z:np.minimum(1,z/.08)*(1-z)**2),.2,.2,300,3500),a,.22*g); put(X,cut(water(.5,1400,400,2600),0,.4,.01,.2),a+.03,.35*g)      # the curb
    out('sea-comes',X,-7,.4,64)
def laps():      # … and laps at it. A circle of 9 s, four small waves, none like the other
    L=9.; X=water(L,420)*.30; T=np.arange(len(X))/SR; F=np.fft.rfft(R.standard_normal(len(X))); f=np.fft.rfftfreq(len(X),1/SR); F*=1/(1+(f/900)**2)*(f>250); n=np.fft.irfft(F,len(X)); X+=n/np.sqrt(np.mean(n**2))*.018*(1+.5*np.sin(4*np.pi*T/L))
    for a,g in((.6,1.),(2.9,.62),(5.0,.88),(7.2,.55)): ring_put(X,hiss(.9,350,2600,lambda z:np.minimum(1,z/.35)*(1-z)**1.4),a,.10*g); ring_put(X,cut(water(.9,1100,380,2800),0,.85,.12,.4),a+.18,.42*g)
    loop('sea-laps',X,-13)
def wheel():      # a big wheel rolls up the street, slower and slower, rocks once, and stands
    L=4.4; X=np.zeros(s(L+.6)); T=3.55; N=17; at=lambda k:T*(1-np.sqrt(1-k/N)); clank=lambda k:ring([286*k,431*k,742*k,1230*k,2040*k],[.16,.12,.08,.05,.03],[.7,1.,.7,.45,.2],.6)
    for k in range(N): v=1-k/N; put(X,clank([1.,1.05,.97][k%3]),at(k),.35+.45*v); put(X,click(.004,500,3000),at(k),.25+.2*v)
    v=np.clip(1-np.arange(len(X))/SR/T,0,1); r=band(R.standard_normal(len(X)),260,900); X+=r/np.sqrt(np.mean(r**2))*.10*v**.7; cr=lib('creak-1'); put(X,pitch(cr,.8),T-.18,.42); put(X,clank(.98),T+.10,.34); put(X,pitch(cr,1.05),T+.42,.16); put(X,clank(1.02),T+.62,.13); out('wheel-stops',room(X,.7,.2,300,3200,pre=.03),-6,.15,64)
def corn():
    X=np.zeros(s(.95)); put(X,cut(pitch(lib('bite'),.88),0,.30,.003,.08),0)
    for a,g in((.06,.8),(.115,.6),(.17,.5),(.34,.32),(.52,.30),(.70,.22)): put(X,click(.006,1300,6000),a,g); put(X,ring([620,980],[.012,.009],[1.,.6],.08),a+.004,g*.5); put(X,cut(water(.2,900,700,3000),0,.09,.005,.05),a+.01,g*.4)      # kernels give way, one row after the other
    out('corn-bite',room(X,.12,.1,300,5000),-6)
# ── 6.4 ──
def long(y,t):      # held as long as wanted: its middle laid over itself
    a=s(.18); m=y[s(.2):len(y)-s(.12)]; Z=y[:len(y)-s(.12)].copy(); f=np.sqrt(np.linspace(0,1,a))
    while len(Z)<s(t)+a: Z[-a:]*=f[::-1]; q=m.copy(); q[:a]*=f; Z=np.r_[Z,np.zeros(len(q)-a)]; Z[-len(q):]+=q
    return Z[:s(t)]
def chord(notes,t,to,shape):      # accordion reeds; they bend towards `to` half tones when the bellows are pressed hard
    X=np.zeros(s(t+.3)); have=(62,63,66,67,69,70,72,74,75)
    for m,g in notes:
        n=min(have,key=lambda q:abs(q-m)); y=long(pitch(lib(f'reed-{n}-1'),2**((m-n)/12)),t*1.05); z=np.linspace(0,1,len(y)); j=np.cumsum(2**(to*np.sin(np.pi*z)/12)); y=np.interp(np.clip(j,0,len(y)-1),np.arange(len(y)),y)[:s(t)]; put(X,y*shape(np.linspace(0,1,len(y))),0,g)
    return X
def houses():      # squeezed: a row of houses breathes out; let go: it breathes in, on another chord
    a=chord([(62,.9),(67,1.),(70,.8),(74,.8)],1.05,.25,lambda q:np.minimum(1,q/.10)*(1-.25*q)*np.minimum(1,(1-q)/.10)); b=chord([(62,.9),(66,1.),(69,.8),(72,.7)],1.15,-.2,lambda q:np.minimum(1,q/.18)*(.7+.3*q)*np.minimum(1,(1-q)/.16)); put(a,pitch(lib('creak-1'),1.2),.02,.3); put(b,pitch(lib('creak-2'),.95),.05,.25); out('houses-chord-1',room(a,.4,.16,300,4500),-6); out('houses-chord-2',room(b,.4,.16,300,4500),-6)
def washing():      # a whole roof of it, once
    X=np.zeros(s(1.1)); y=lib('sheet'); put(X,cut(y,0,.5,.002,.25),0,.75); put(X,click(.007,500,6000),0,1.1); put(X,cut(pitch(y,1.35),.05,.45,.004,.2),.035,.45); put(X,click(.006,700,6000),.045,.5); put(X,cut(pitch(y,.85),.1,.7,.05,.4),.10,.3); out('washing-snap',room(high(X,250),.35,.14,300,4000,pre=.03),-5)
# ── 6.5 ──
def broom():      # from below, small: a splinter with bristles
    def one(g,b): x=np.zeros(s(.3)); put(x,ring([392*b,655*b,1120*b],[.030,.022,.012],[1.,.7,.35*b],.2),0,g); put(x,click(.003,500,3200),0,.35*g*b); put(x,hiss(.07,1500,5000,lambda q:(1-q)**2),.012,.10*g); return x
    for n,T,b in(('broom-knock-3',(0,.43,.86),1.),('broom-knock-2',(0,.36),1.12)):
        X=np.zeros(s(1.4)); [put(X,one([1.,.92,1.05][i],b*[1.,.985,1.01][i]),t) for i,t in enumerate(T)]; out(n,room(low(X,3400 if b==1 else 4200),.35,.28,300,2600,pre=.01),-12 if b==1 else -8)
def nail():      # a fingernail against a painted wooden bead: thirty times in a row, so nothing sharp in it, and over at once
    for i,k in enumerate((1.,1.06,.955)): X=np.zeros(s(.12)); put(X,ring([1090*k,1760*k,2650*k],[.0075,.0055,.0035],[1.,.55,.22],.06),0); put(X,click(.0012,900,3600),0,.35); out(f'nail-tk-{i+1}',low(X,4200),-13-.6*i,.01)
def strip():      # a strip of card turned over on its back
    for i,k in enumerate((1.,1.08,.93)): X=np.zeros(s(.35)); put(X,hiss(.11,900*k,6000,lambda q:q**1.5*(1-q)**.4*2),0,.35); put(X,ring([540*k,870*k,1480*k],[.012,.010,.007],[1.,.7,.4],.08),.105,.9); put(X,click(.004,800,4500),.105,.5); put(X,click(.003,900,4000),.128+.006*i,.18); out(f'card-turn-{i+1}',room(X,.1,.08,400,5000),-10)
def cars():      # a parked car comes down on its wheels, down in the street: body, springs, one hubcap
    for i,k in enumerate((1.,1.09,.92,1.03)):
        X=np.zeros(s(1.)); put(X,ring([262*k,388*k,570*k],[.06,.05,.03],[1.,.8,.4],.4),0); put(X,click(.010,350,1800),0,.7); put(X,ring([262*k,388*k],[.05,.04],[1.,.6],.3),.15+.01*i,.35); put(X,hiss(.12,700,1900,lambda q:np.sin(np.pi*q)*(1+np.sin(70*q))),.06,.07); put(X,ring([1730*k,2620*k],[.06,.04],[1.,.5],.3),.04+.02*i,.10); out(f'car-bump-{i+1}',room(low(X,2400),.7,.35,300,1900,pre=.04),-10)
def horns():      # a real horn (near-horn-1): short and puzzled, it goes up at its end like a question; long and resigned, it sinks and gives up
    y=lib('near-horn-1')
    def bend(t,shape,env): z=long(y,t*1.2); n=s(t); q=np.linspace(0,1,n); j=np.cumsum(2**(shape(q)/12)); w=np.interp(j,np.arange(len(z)),z)*env(q); return w
    a=bend(.34,lambda q:1.8*np.clip((q-.45)/.5,0,1)**1.5,lambda q:np.minimum(1,q/.03)*np.minimum(1,(1-q)/.12)); b=bend(1.75,lambda q:-2.2*np.clip((q-.35)/.65,0,1)**1.6,lambda q:np.minimum(1,q/.01)*(1-.35*q)*np.minimum(1,(1-q)/.22)); out('horn-puzzled',room(a,.6,.2,300,3500,pre=.04),-8); out('horn-resigned',room(b,.6,.2,300,3500,pre=.04),-8)
def plates():      # a plate is put on a plate, softly; the pile grows (1 to 5: the later, the duller)
    for i in range(5): k=[1.,.93,1.05,.90,.97][i]; X=np.zeros(s(.6)); F=[742*k,1185*k,1930*k,2870*k]; dl=1-.12*i; put(X,ring(F,[.050*dl,.045*dl,.028*dl,.015],[.8,1.,.5*dl,.2*dl],.35),.020); put(X,ring([f*1.07 for f in F],[.03,.025,.015,.01],[.5,.6,.25,.1],.25),0,.5); put(X,cut(pitch(lib('bowl'),1.5*k),0,.16,.001,.1),.018,.35); put(X,hiss(.05,1200,4500,lambda q:(1-q)**2),.0,.06); out(f'plate-soft-{i+1}',room(low(X,4200),.25,.14,300,4000),-14)
# ── 6.7, 6.9: down the stairs, one after another, until there's nothing left to hear ──
def down(n,who,flights,peak,extra=None):      # who: list of (every how many seconds, pitch, how much slipper, how loud, when they start)
    ST=[lib(f'slippers-{i}') for i in(1,2,3)]+[lib(f'soup-step-{i}') for i in(1,2,3)]; WD=[lib(f'stair-{i}') for i in(1,4,5)]; X=[]; end=0
    for d,k,sl,g,t0 in who:
        t=t0; r=np.random.default_rng(int(1000*k)); j=0; E=[]
        for fl in range(flights):
            for st in range(7): E.append((t,fl+st/7,1.)); t+=d*r.uniform(.94,1.06)
            t+=d*.25
            for _ in range(2): E.append((t,fl+1.,.7)); t+=d*1.12*r.uniform(.95,1.05)      # the landing: two flat steps
        for t,deep,h in E:
            y=np.zeros(s(.45)); put(y,pitch(ST[(j*2+j//5)%6],k*r.uniform(.94,1.07)),0,sl*r.uniform(.8,1.1)); put(y,cut(pitch(WD[j%3],k*r.uniform(.95,1.05)),0,.25),.05,.40*h); put(y,ring([310*k,470*k],[.03,.02],[1.,.5],.2),.06,.35*h)
            if sl>.5: put(y,click(.004,900,3500),.115+.03*r.random(),.16*sl)      # the heel of the slipper comes after
            X.append((t,deep,y,g)); j+=1
        end=max(end,t)
    if extra: X+=extra(end)
    Z=np.zeros(s(end+2.5)); DEPTH=flights
    for t,deep,y,g in X:      # every step down: softer, darker, more of the staircase in it
        q=deep/DEPTH; y=low(y,5200*(1-q)**1.5+480); w=.18+1.5*q; r_=room(y,1.15,w,300,2300,pre=.01+.02*q); put(Z,r_,t,g*10**(-(3*q+30*q**1.7)/20))
    Z=high(Z,260); a=abs(Z).max(); e=np.sqrt(np.convolve(Z**2,np.ones(s(.05))/s(.05),'same')); last=np.where(e>e.max()*10**(-33/20))[0][-1]; Z=Z[:last+s(.3)]; out(n,Z,peak,.3,64)      # (33 dB under the first step: on a telephone that's gone, and the picture waits for the end)
def mumble(v,t0,span,flights,gain):      # somebody says something, and one can't make out what: bits of the voice, shuffled and backwards, as through two floors
    x,sr=sf.read(f'{os.path.dirname(os.path.abspath(__file__))}/takes-five/say/{v}.flac'); x=librosa.resample(x,orig_sr=sr,target_sr=SR); x/=np.sqrt(np.mean(x[abs(x)>abs(x).max()*.05]**2)); e=np.convolve(librosa.feature.rms(y=x,frame_length=800,hop_length=160)[0],np.ones(5)/5,'same'); d=[q*160 for q in S.argrelmin(e,order=9)[0]]; B=[x[a:b] for a,b in zip(d,d[1:]) if .11*SR<b-a<.34*SR and .3<np.sqrt(np.mean(x[a:b]**2))<2.2]; E=[]; t=t0
    while t<t0+span:
        stop=t+R.uniform(.9,2.1)
        while t<min(stop,t0+span): b=B[R.integers(len(B))]; E.append((t,flights*min(.98,t/(t0+span+3)),low(cut(b[::-1],0,len(b)/SR,.03,.03),950,3),gain)); t+=len(b)/SR-.012
        t+=R.uniform(.35,1.0)
    return E
def two(): down('slippers-down-two',[(.62,.86,.7,.95,0.),(.54,1.14,.9,.75,.31)],3,-8,lambda end:mumble('con',2.2,9.,3,.20))      # Winston and Connie. Two flights, three, she's still saying something
def leg():      # the man from six: a table leg under his arm; it knocks on every step
    def knocks(end): r=np.random.default_rng(5); return [(.13+.60*k+5.694*f,f+k/7,ring([356*q,590*q,1010*q],[.045,.030,.016],[1.,.7,.3],.3),.55) for f in range(2) for k in range(7) for q in[r.uniform(.96,1.04)]]
    down('leg-down',[(.60,.98,.55,.8,0.)],2,-7,knocks)
def gus(): down('slippers-down-gus',[(.86,.80,1.,.9,0.)],3,-10)      # alone, and in no hurry
def peg(): down('slippers-down-peg',[(.56,1.22,.8,.8,0.)],3,-10)
def breath():      # Platz on the telephone, waiting: exact and even. In 1.7 s, out 2.1 s, a rest of .2. Two of them, 8 s
    X=np.zeros(s(8.))
    for i in(0,1): ring_put(X,hiss(1.7,900,3000,lambda q:np.sin(np.pi*q**.8)**1.6),4*i,1.); ring_put(X,hiss(2.1,480,2000,lambda q:np.sin(np.pi*q**.6)**1.8),4*i+1.8,.8)
    F=np.fft.rfft(X); f=np.fft.rfftfreq(len(X),1/SR); X=np.fft.irfft(F*(1/(1+(330/np.maximum(f,1))**6))*(1/(1+(f/3300)**8)),len(X)); loop('platz-breath',X,-26)
if __name__=='__main__': main({'house-bell':bells,'board-hum':hum,'gold':gold,'roar-twenty':roar,'snort-lulu':snort,'table-opens':opens,'leaf-clack':clack,'sea-comes':comes,'sea-laps':laps,'wheel-stops':wheel,'corn-bite':corn,'houses-chord':houses,'washing-snap':washing,'broom-knock':broom,'nail-tk':nail,'card-turn':strip,'car-bump':cars,'horn-puzzled':horns,'plate-soft':plates,'slippers-down-two':two,'leg-down':leg,'slippers-down-gus':gus,'slippers-down-peg':peg,'platz-breath':breath},sys.argv)
