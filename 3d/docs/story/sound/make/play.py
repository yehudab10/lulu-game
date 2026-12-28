"""The sounds of Jerusalem's games (PLAY.md):  python play.py outdir [name …]      CC0 = the folder with the recordings of CREDITS-PLAY.md (<number>.mp3)
First of all what one plays by: the creak that says which side the ladder leans to, the crust that says when the loaf is done, the stone in the air, the gap in the row where nobody snores, the boots that have stopped.
Loops are written with .35 s of themselves before and after (heard.js › LOOPS), as at the sea."""
import sys; sys.argv,_a=[sys.argv[0]],sys.argv
from sea import *; import sea
stony=room(.55,3.6,3600,41,.8)[:,0]; yard=street(43)[:,0]; jar=room(.10,.35,2600,45,.25)[:,0]; well=room(1.3,3.,1500,47,1.8)[:,0]
def cut(i,a,b,lo,hi,k=1.,fi=.004,fo=.08): return fade(speed(bp(f(i),lo,hi)[S(a):S(b)],k),fi,fo)
def nrm(x,d=0): return peak(x,d)
def noi(n,lo,hi,seed): return unit(bp(R(seed).standard_normal(S(n)),lo,hi))
def bump(n,a,k=2.): u=np.linspace(0,1,S(n)); return np.interp(u,[0,a,1],[0,1,0])**k
def hit(lo,hi,ms,seed,body=0,k=.5,n=.25): t=np.arange(S(n))/SR; x=bp(R(seed).standard_normal(S(n))*np.exp(-t*1000/ms),lo,hi); return x/np.abs(x).max()+(k*np.sin(2*np.pi*body*t)*np.exp(-t*38) if body else 0)
# ---- the ladder. To the left it is one long low creak; to the right two short high ones: whoever hears with one ear, or out of one speaker, knows the side too
CR=((5.12,.50,1.),(5.12,.46,1.07),(5.10,.50,.95))      # (an old chair; these places, at this speed, are what a listening machine, too, calls a creak)
def left(): return [tail(fade(speed(bp(f(677152),100,5000)[S(7.1):S(7.1+n)],k),.01,.07),yard,.12,.10) for n,k in((.40,.65),(.40,.67),(.42,.69))]
def right(): return [tail(fade(speed(bp(f(677152),280,9000)[S(a):S(a+n)],k),.008,.06),yard,.12,.10) for a,n,k in CR]
def groan_(): return [tail(fade(at_(1.0,(nrm(speed(bp(f(677152),80,3600)[S(a):S(a+n)],.52)),0,0),(nrm(speed(bp(f(557378),110,2400)[S(3.37):S(4.1)],.75)),.04,-9)),.04,.25),yard,.3,.2) for a,n in((5.10,.50),(7.08,.50))]
RUNG=(1.03,3.46,7.53,13.34)
def rung(): return [tail(nrm(cut(693244,a-.01,a+.26,90,3000,.85,.003,.14)),yard,.2,.1) for a in RUNG]
def slip():      # its foot goes, it scrapes along the wall, and there he hangs: the wall gets a knock, not he
    sc=fade(speed(bp(f(557378),300,6000)[S(.40):S(1.35)],1.5),.02,.2); x=at_(1.5,(nrm(sc),0,-5),(nrm(hit(60,520,42,5,84,.9)),.36,0),(nrm(cut(684001,5.51,5.75,150,4200,.72,.002,.12)),.37,-4),(nrm(cut(693244,13.33,13.55,150,3500,.8)),.55,-8),(nrm(cut(684001,46.08,46.3,150,4000,.8)),.74,-11)); return tail(x,yard,.4,.2)
def slosh(): return [tail(fade(speed(bp(f(414462),160,3200)[S(a):S(b)],.80),.03,.16),jar,.6,.05) for a,b in((11.50,11.84),(9.38,9.74),(14.22,14.56),(13.0,13.4))]
def jugdrip():
    o=[]
    for (i,a,b),q in zip(((524221,0,1.6),(470173,0,1.),(499333,.2,4)),(1.,1.15,.9)): x=bp(f(i,a,b),500,7500); j=int(np.argmax(np.abs(x))); o.append(tail(speed(fade(peak(x[max(0,j-S(.006)):j+S(.14)]),.002,.08),q),yard,.3,.12))
    return o
def spill(): return [tail(fade(bp(x,220,7200),.012,.35),yard,.3,.2) for x in(f(451939,5.20,6.00),f(451939,23.2,24.1),f(464577,.60,1.50))]
def gush(): a=bp(f(621173,2.10,3.75),160,7000); return tail(fade(at_(1.9,(nrm(a)*np.interp(np.arange(len(a))/SR,[0,.25,.8,1.65],[1,1,.55,0]),0,0),(nrm(fade(bp(f(451939,23.2,24.5),160,6500),.03,.7)),.16,-5),(nrm(hit(70,400,50,6)),.0,-8)),.004,.5),yard,.35,.3)      # (a whole jugful, from up there, on the paving)
def wetted(): return [tail(at_(.7,(nrm(fade(bp(f(498572,a,a+.5),200,6000),.003,.25)),0,0),(nrm(cut(74488,b,b+.2,110,1500)),0,-4)),yard,.2,.1) for a,b in((.76,3.64),(.94,6.86))]
# ---- the oven. A crust sings when it is done: single ticks, then more, then all at once (how close together they come, the page does). After that it isn't singing any more
TICK=((471161,.36),(471161,1.37),(471161,2.73),(471161,4.19),(723851,.50),(723851,.68))
def tick(): return [tail(nrm(cut(i,a,a+.075,900,9000,k,.001,.04)),room(.2,.7,5000,49,.3)[:,0],.5,.06) for (i,a),k in zip(TICK,(1.,1.12,.9,1.05,1.2,1.1))]
def done():      # it cracks right through: a run of ticks, and under it the crust gives
    o=[]
    for j in(0,1): r=R(60+j); T_=tick(); P=[(T_[r.integers(6)],.30*(1-(1-q)**1.7),-12+12*q) for q in np.linspace(0,1,11)]; o.append(tail(at_(.85,*P,(nrm(cut(723851,.28,.46,250,5000,.62)),.29,1),(nrm(hit(180,900,18,j,235,.6)),.29,-7)),stony,.25,.1))
    return o
def burn(L=4.): a=ring(bp(f(575267,2,12),500,None),L,2.); b=ring(bp(f(852984,1,11),700,None),L,2.); return rbp(unit(even(a,.4,.7))+.7*unit(even(b,.4,.8)),600,6500)
def puff(): return [fade(tail(noi(.95,150,1500,s)*bump(.95,.16,1.4)+.35*noi(.95,1500,5000,s+9)*bump(.95,.08,2.),stony,.3,.1),.02,.3) for s in(71,72)]      # (smoke out of the oven's mouth)
def knocks():      # her knuckle on the bottom of the loaf: hollow = good
    o=[]
    for s,hz in((1,205),(2,222)): k=lambda g: nrm(hit(120,1100,13,s,hz,1.1,.2),g); o.append(tail(at_(.42,(k(0),0,0),(k(0),.15,-2),(nrm(cut(723851,.30,.42,1200,8000)),.01,-17)),stony,.22,.1))
    return o
def dry(): k=nrm(hit(500,3200,7,4,610,.5,.12)); return tail(at_(.45,(k,0,0),(k,.13,-2),(nrm(cut(863467,.30,.38,900,8000)),.02,-9)),stony,.2,.1)
def black_(): return [tail(at_(.8,(nrm(cut(863467,a,a+.34,350,7500,.8)),0,0),(nrm(cut(475414,b,b+.1,400,6000,.7)),.01,-3),(nrm(hit(300,1500,10,b0)),0,-5)),stony,.2,.1) for a,b,b0 in((5.24,4.35,1),(6.17,9.37,2))]
def raw(): return [tail(at_(.6,(nrm(cut(74488,a,a+.22,60,900,.85)),0,0),(nrm(cut(846432,b,b+.3,120,2200,.8)),.05,-7)),stony,.2,.1) for a,b in((6.86,.3),(3.64,1.2))]
# ---- the five stones. They are small: they click, and one knows without looking how many there are
def st(i,a,k=1.,n=.10,lo=500,hi=9000): return nrm(cut(i,a-.004,a+n,lo,hi,k,.001,n*.6))
CL=((179365,.38),(179365,1.72),(179365,4.41),(179365,7.51),(179365,10.06),(179365,14.33),(734669,.79))
def throw(): return [fade(at_(.42,(st(*CL[j],1.25,.07),0,-9),(noi(.30,500,3400,80+j)*bump(.30,.35,2.)*.18,.02,0)),.002,.12) for j in(0,3)]
def whirr(L=1.6):      # a small stone in the air: hardly anything; the page makes it higher as it goes up and lower as it comes down, and moves it to where it will land
    t=np.arange(S(L))/SR; n=round(17*L)/L; w=.5+.5*np.sin(2*np.pi*n*t); a=noise(L,[[500,-30],[800,-6],[1100,0],[1500,-6],[2400,-30]],82); b=noise(L,[[1800,-30],[2500,0],[3300,-30]],83); h=np.sin(2*np.pi*round(620*L)/L*t+.8*np.sin(2*np.pi*n*t)); return a*(.35+.65*w)+.35*b*w+.30*h*(.4+.6*w)
def palm(): return [at_(.24,(nrm(cut(596511,a-.002,a+.09,140,2400,.72,.001,.06)),0,0),(st(*CL[j],1.1,.07),.006,-10)) for a,j in((1.23,1),(2.58,4),(5.60,5))]
def got(): return [at_(.20,(st(*CL[j],k,.08),0,0),(noi(.08,1500,6000,j)*bump(.08,.7,1.)*.10,0,0)) for j,k in((1,1.),(4,1.06),(5,.95))]
def rattle():      # how many she holds: two · three · four
    o=[]
    for n in(2,3,4): r=R(90+n); P=[(st(*CL[r.integers(7)],r.uniform(.95,1.3),.06),i*r.uniform(.026,.038),r.uniform(-8,0)) for i in range(n*2-1)]; o.append(at_(.34,*P))
    return o
def away(): return [tail(at_(.75,(st(*CL[a],.92,.1),0,0),*[(st(*CL[(a+i)%7],1.05+.04*i,.05),.09+.07*i**1.15,-7-3.*i) for i in range(1,6)]),yard,.2,.08) for a in(2,6)]
def drop(): return [tail(nrm(cut(734669,a,b,300,8000,1.1,.002,.2)),yard,.3,.12) for a,b in((5.46,6.05),(1.45,1.98))]
def plop(): x=bp(f(341868),150,5000); j=int(np.argmax(np.abs(x))); y=nrm(fade(speed(x[max(0,j-S(.01)):],.75),.002,.08)); return [tail(at_(.9,(speed(y,k),0,0),(nrm(cut(825807,.19,.75,130,2400,.8)),.03,-9)),well,.85,1.1) for k in(1.,.88)]
def tock(): return tail(at_(.3,(nrm(hit(350,1500,9,7,480,1.2,.18)),0,0),(st(*CL[3],1.3,.05),.0,-10)),yard,.2,.08)
# ---- over the roof: men asleep, each with a breath of his own. Where none of them is heard, there's the gap
SN=((611808,5.15,6.35,1.),(611808,9.15,10.28,.97),(538868,5.10,6.20,.95),(538868,4.15,5.20,.92),(414556,7.0,8.2,.96),(414556,7.62,8.42,.92))
def snore(): return [fade(cut(i,a,b,90,3800,k,.12,.3),.1,.2) for i,a,b,k in SN]
def turn(): return [fade(at_(1.35,(nrm(fade(bp(f(481200,a,a+1.15),130,4200),.08,.4)),0,0),(nrm(cut(680668,g,g+.45,130,2200,.82,.06,.2)),.28,-3),(nrm(hit(60,340,46,s)),.62,-6)),.03,.25) for a,g,s in((12.75,12.86,1),(15.0,16.38,2))]      # (a blanket, a grunt, a hip on the plaster)
def blanket(): return fade(tail(bp(f(637534,1.15,2.15),260,5200),yard,.1,.05),.06,.4)
def strawin(): h=bp(f(708545),350,8000); a=h[S(.62):S(1.75)]; d=bp(f(734627,4.75,5.6),900,9000); return [fade(at_(1.25,(nrm(speed(a,k))*np.interp(np.arange(len(speed(a,k)))/SR,[0,.03,.3,1.1],[0,1,.45,0]),0,0),(nrm(hit(70,380,55,s)),.01,-3),(nrm(d)*np.interp(np.arange(len(d))/SR,[0,.05,.8],[1,.5,0]),.02,-4)),.004,.3) for k,s in((1.,1),(.88,2))]
def straws(): h=bp(f(708545),500,8000); return [fade(h[S(a):S(a+.26)],.03,.14) for a in(2.02,2.60,5.46)]
def lunch(): b=bp(f(790034),350,7000); return tail(at_(1.6,(nrm(cut(206145,4.90,5.4,250,6500,.95,.001,.2)),0,0),(nrm(cut(353793,.07,.2,300,6000,.8)),.21,-6),(nrm(speed(b[S(.0):S(1.0)],.72))*np.interp(np.arange(S(1.0/.72))/SR,[0,.1,1.3],[.4,1,0])[:len(speed(b[S(.0):S(1.0)],.72))],.10,-7)),yard,.15,.1)      # (the potter's bowl, and his olives)
def landing(): return [tail(at_(.40,(nrm(hit(55,360,34,s,92,.5)),0,0),(FEETB()[s],0,-6)),yard,.2,.1) for s in(1,2)]
def FEETB(): x=bp(f(657871),120,3200); return [nrm(fade(x[S(a):S(a+.16)],.003,.09)) for a in(2.24,2.86,3.46)]
def slapwell(): return tail(at_(.35,(nrm(cut(596511,1.225,1.33,160,3600,.8,.001,.06)),0,0),(nrm(hit(90,500,24,8,150,.6)),0,-6)),well,.35,.8)
# ---- the stream bed at night
def gravel(): return [nrm(cut(401346,a-.012,a+.19,130,3300,.9,.006,.10)) for a in(.45,1.19,3.18,3.99,4.78,8.46)]
def flatdown(): a=bp(f(679114,2.38,3.05),110,4200); b=bp(f(244597,5.88,6.5),200,5000); c=bp(f(483236,1.62,2.3),70,900); return [fade(at_(.95,(nrm(x),0,0),(nrm(fade(c,.01,.3)),.02,-5)),.006,.35) for x in(a,b)]
def getup(): return fade(bp(f(584323,1.68,2.35),160,4200),.05,.3)
def lick(L,seed,lo,hi,n):      # flames: air that is torn off, ten times a second, never evenly. Low; what is high in a fire are single cracks, else it sounds like rain
    r=R(seed); g=np.full(S(L),.22); [lay(g,np.hanning(S(r.uniform(.05,.19)))*r.uniform(.3,1.4),r.uniform(0,L)) for _ in range(int(n*L))]; return noise(L,[[lo*.5,-20],[lo,0],[hi,-3],[hi*2.2,-17],[hi*5,-40]],seed+1)*g
def cracks(L,seed,n,lo=700):      # the cracks of a real fire, one by one
    r=R(seed); o=np.zeros(S(L)); x=bp(f(459391),lo,None); e=np.abs(x); q=[a for a in onsets(x,.12,.16) if a>400]; [lay(o,fade(peak(x[a-160:a+S(.05)]),.001,.03),r.uniform(0,L),r.uniform(.12,1)**2) for a in r.choice(q,int(n*L))]; return o
def slow(L,seed,n): r=R(seed); g=np.full(S(L),.15); [lay(g,np.hanning(S(r.uniform(.12,.4)))*r.uniform(.4,1.2),r.uniform(0,L)) for _ in range(int(n*L))]; return g
def real(L,a,k): return ring(speed(bp(f(459391,a,a+(L+2.4)*k),110,12000),k),L,1.8)      # a real fire, close by
def torch(L=5.): return rbp(unit(real(L,5.,1.))*(.6+.4*slow(L,121,3.5))+.35*unit(lick(L,121,170,520,7.)),130,9000)      # his torch, held out over them: it flaps. While it is there, they are stones
def beam():      # a roof beam behind them, before it gives: that's the warning
    return [tail(at_(1.1,(nrm(cut(183450,.10,.95,90,4200,.62,.002,.3)),0,0),(nrm(cut(183453,.0,.5,90,3500,.55,.002,.2)),.12,-4),(nrm(hit(50,300,60,3)),.02,-6)),yard,.8,.5),tail(at_(1.1,(nrm(cut(501303,.0,.9,90,4200,.6,.002,.3)),0,0),(nrm(cut(183452,.18,.4,100,3800,.55)),.16,-3),(nrm(hit(50,300,60,4)),.17,-5)),yard,.8,.5)]
def blaze(L=6.): c=cracks(L,132,5.,500); return rbp(unit(real(L,5.,.88))+.3*unit(lick(L,131,130,420,9.))+.3*c/np.abs(c).max()*3,90,10000)
def caved(): x=bp(f(675900,.05,3.9),70,3200); return fade(tail(x*np.interp(np.arange(len(x))/SR,[0,.2,1.2,3.8],[.7,1,.7,0]),yard,.7,.5),.02,1.2)
def trickle(L=6.): a=ring(bp(f(803664,3,16),300,None),L,2.5) if os.path.exists(f'{C}/803664.mp3') else ring(bp(f(637957,8,20),300,None),L,2.5); return rbp(even(a,1.,.7),350,4200)
def scared(): return [fade(at_(1.5,(unit(fade(speed(bp(f(627854,a,b),320,5200),1.45),.05,.12)),0,0),(unit(fade(speed(bp(f(627854,c,d),320,5000),1.5),.05,.15)),.62,-3)),.04,.2) for a,b,c,d in((.62,1.5,2.45,3.7),(4.55,5.4,6.6,7.9))]
def grit_(): return [fade(tail(bp(f(668606,a,b),500,7000),yard,.4,.2),.02,.4) for a,b in((8.34,9.1),(1.62,2.4))]
def knee(): return tail(at_(.7,(nrm(hit(120,900,16,11,210,.5)),0,0),(nrm(cut(389618,.06,.5,200,4500)),.0,-3),(nrm(cut(401346,3.97,4.2,130,3300,.85)),.03,-6)),yard,.25,.1)
def surge(): x=bp(f(637986,0,6),120,3000); return fade(tail(x[:S(4.2)]*np.interp(np.arange(S(4.2))/SR,[0,1.2,1.9,4.2],[.03,.5,1,0])**1.2,room(1.0,2.2,1900,14,.7)[:,0],.8,.6),.1,1.2)      # (the drain runs over: it comes, and it goes by)
# ---- Yose's grasshopper: a tick, a whirr, and he's sitting somewhere else
def flick():
    o=[]
    for s,n in((1,.20),(2,.28),(3,.16)): t=np.arange(S(n))/SR; w=np.maximum(0,np.sin(2*np.pi*(62-40*t)*t))**3; o.append(at_(n+.08,(nrm(hit(1800,7000,2.2,s,0,0,.05)),0,0),(noi(n,2200,8500,s+140)*w*bump(n,.2,1.)*.16,.012,0)))
    return o
def sit(): return [at_(.12,(nrm(hit(900,5000,3.,s,0,0,.06)),0,0),(nrm(hit(900,5000,3.,s+5,0,0,.06)),.021,-7)) for s in(151,152)]
def sing(): x=bp(f(827358),1800,9000); e=np.sqrt(uniform_filter1d(x**2,S(.8))); j=int(np.argmax(e[S(.6):-S(.8)]))+S(.6); return fade(x[j-S(.55):j+S(.55)],.12,.25)
# name: (what, LUFS, a loop?, kbit)
E={'creak-left':(left,-24,0,40),'creak-right':(right,-24,0,48),'creak-deep':(groan_,-22,0,40),'rung':(rung,-28,0,40),'ladder-slips':(slip,-19,0,48),'jug-slosh':(slosh,-29,0,40),'jug-drip':(jugdrip,-30,0,48),'jug-spill':(spill,-24,0,48),'jug-gush':(gush,-19,0,48),'wetted':(wetted,-23,0,40),
 'crust-tick':(tick,-27,0,48),'crust-done':(done,-21,0,48),'crust-burns':(burn,-28,1,48),'smoke-puff':(puff,-28,0,32),'loaf-good':(knocks,-24,0,40),'loaf-dry':(dry,-25,0,48),'loaf-black':(black_,-23,0,48),'loaf-raw':(raw,-22,0,32),
 'stone-throw':(throw,-30,0,40),'stone-whirr':(whirr,-26,1,40),'stone-palm':(palm,-23,0,48),'stone-got':(got,-25,0,48),'stones-hand':(rattle,-26,0,48),'stone-away':(away,-24,0,48),'stone-drop':(drop,-23,0,48),'stone-plop':(plop,-24,0,40),'stone-tock':(tock,-23,0,40),
 'snore':(snore,-27,0,40),'row-turns':(turn,-23,0,40),'blanket':(blanket,-26,0,40),'straw-in':(strawin,-22,0,48),'straw-step':(straws,-30,0,40),'lunch':(lunch,-21,0,48),'roof-land':(landing,-24,0,32),'well-slap':(slapwell,-21,0,40),
 'gravel':(gravel,-27,0,48),'gravel-down':(flatdown,-24,0,48),'gravel-up':(getup,-28,0,40),'guard-torch':(torch,-26,1,40),'beam-cracks':(beam,-21,0,48),'blaze':(blaze,-24,1,48),'caves-in':(caved,-23,0,40),'stream':(trickle,-34,1,32),'breath-scared':(scared,-30,0,40),'grit':(grit_,-32,0,40),'knee':(knee,-24,0,40),'drain-surge':(surge,-24,0,40),
 'hop':(flick,-27,0,48),'hop-sits':(sit,-31,0,48),'hop-sings':(sing,-33,0,48)}
if __name__=='__main__':
    d=_a[1]; os.makedirs(d,exist_ok=True); tj=f'{d}/table-play.json'; T=json.load(open(tj)) if os.path.exists(tj) else {}
    for n in _a[2:] or list(E):
        fn,lu,lp,kb=E[n]; X=fn(); many=isinstance(X,list); X=X if many else [X]; T={k:v for k,v in T.items() if k!=n and k.rsplit('-',1)[0]!=n}
        for i,x in enumerate(X,1):
            k=f'{n}-{i}' if many else n; x=x*dB(lu-loud(x)); p=np.abs(x).max(); x=.70*np.tanh(x/.70) if p>.5 else x; q=write(d,k,x,kb,lp); F=np.abs(np.fft.rfft(x))**2; c=(F*np.fft.rfftfreq(len(x),1/SR)).sum()/F.sum(); T[k]=dict(secs=round(len(x)/SR,3),lufs=round(float(loud(x)),1),peak=round(float(20*np.log10(q)),1),kb=round(os.path.getsize(f'{d}/{k}.mp3')/1024,1),loop=lp,hz=int(c)); print(k,*T[k].values(),flush=True)
        json.dump(T,open(tj,'w'),indent=0)
    print('together %.0f KB, %.1f s'%(sum(v['kb'] for v in T.values()),sum(v['secs'] for v in T.values())))
