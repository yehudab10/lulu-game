"""The sounds every chapter shares, by material and never by single event: steps, cloth, things, doors, birds, wind, blows, fire. Several of each, so that nothing repeats audibly.
python common.py outdir [sheet …]   → <sheet>.mp3 + <sheet>.json { "step-stone": [[from, to], …], … }   CC0 = the folder with the recordings (CREDITS.md)"""
import egypt as E; from egypt import *; import jerusalem as J; from jerusalem import far,hit,scrape,soft,crackle,flame,grains,shop,cellar,drain; R=np.random.default_rng; S={}
norm=lambda x,db: peak(x,db)
def settle_(x,d):      # what the foot does stays; the hiss of the recording after it goes
    e=np.abs(x); i=int(np.argmax(e)); t=np.clip((np.arange(len(x))-i)/SR,0,None); w=np.exp(-t*d); b=np.minimum(1,.25+np.arange(len(x))/max(i,1)); return x*w*b
def falls(src,n,ln=.27,lo=60,hi=9000,k=1.,seed=1,d=20.):      # the n cleanest footfalls out of somebody running: loud against what was just before
    x=f(src); on=onsets(x,.22,.10); q=[]
    for a in on[2:-2]:
        y=x[max(0,a-int(.012*SR)):a+int(ln*SR)]; b=x[max(0,a-int(.07*SR)):max(1,a-int(.015*SR))]; q.append((np.abs(y).max()/(np.sqrt((b**2).mean())+1e-5),a,y))
    q.sort(key=lambda t:-t[0]); r=R(seed); return [settle_(fade(bp(speed(y,k*r.uniform(.94,1.05)),lo,hi),.003,.10),d) for _,_,y in q[:n]]
def thud(hz,ms,seed): n=int(.16*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*hz*t*(1-.8*t))*np.exp(-t*1000/ms)+.4*bp(R(seed).standard_normal(n)*np.exp(-t*1000/(ms*.5)),60,500)
def layer(*p):      # (sound, delay, db)
    n=max(int(d*SR)+len(x) for x,d,_ in p); o=np.zeros(n)
    for x,d,db in p: i=int(d*SR); o[i:i+len(x)]+=x/np.abs(x).max()*10**(db/20)
    return o
def grit(seed,ln=.11,lo=1500,hi=6000):      # single grains under the sole, not a hiss
    r=R(seed); o=np.zeros(int(ln*SR)); 
    for _ in range(int(ln*170)): m=int(r.uniform(.001,.004)*SR); i=int(ln*r.beta(1.2,2.4)*(SR-m/ln)); y=r.standard_normal(m)*np.exp(-np.arange(m)/m*5); o[i:i+m]+=y[:len(o[i:i+m])]*r.uniform(.2,1)
    return bp(o,lo,hi)
def steps(src,n,hz,ms,low,gr,seed,var=1.6,out=-14,**k):
    r=R(seed); return [norm(layer((x,0,0),(thud(hz*r.uniform(.9,1.1),ms,seed+i),.002,low+r.uniform(-2,1)),(grit(seed+i),.03,gr+r.uniform(-3,2))),out+r.uniform(-var,0)) for i,x in enumerate(falls(src,n,seed=seed,**k))]
wet=lambda L,ir,k,tail=.35: [fade(inside(x,k,ir)[:len(x)+int(tail*SR)],.001,.12) for x in L]
S['steps']=lambda: {
 'step-stone': steps(273112,8,95,26,-10,-20,1,hi=7000,k=.96),                          # leather soles, stone floor, out of doors
 'step-stone-bare': steps(273102,6,85,30,-7,-30,2,hi=3600,k=.92,out=-17),              # bare feet on stone: a child in the house, the hungry
 'step-room': wet(steps(273112,6,95,26,-9,-22,3,hi=5000,k=.90,ln=.22),shop,.35,.15),   # the same soles inside the bakery
 'step-dust': steps(278926,8,80,34,-7,-9,4,hi=4200,k=.95,out=-16),                     # the lane, the field: earth, a little sand
 'step-gravel': [norm(layer((x,0,-2),(grit(70+j,.20,900,8000),.0,0),(grit(80+j,.16,2000,9000),.05,-5),(thud(80,30,60+j),.002,-6)),-15.5) for j,x in enumerate(falls(278930,7,hi=5000,seed=5))],
 'step-roof': steps(278927,6,110,40,-3,-18,6,hi=1900,k=.9,out=-17),                    # a flat roof of plaster over beams: it answers a little
 'step-stair': [norm(layer((x,0,0),(norm(scrape(.14,1.1,600,4500,90+i),0),.05,-15)),-14.5) for i,x in enumerate(steps(273104,6,100,26,-9,-24,7,hi=6000,k=.95))],
 'step-weak': [norm(layer((norm(scrape(.30,.8,300,2600,100+i),0),0,-9),(x,.20,0)),-18) for i,x in enumerate(steps(273102,6,80,34,-7,-26,8,hi=2600,k=.86))],     # siege: the foot isn't lifted any more
 'step-boot': wet(steps(278930,6,75,34,-4,-16,9,hi=5200,k=.88,out=-12),shop,.0,.05),
 'step-drain': wet(steps(273102,6,85,30,-6,-28,10,hi=3000,k=.92,out=-17,ln=.2),drain,.7,.45)}
cl=lambda a,b,lo=220,hi=5200,k=1.,src=381656: fade(bp(speed(f(src,a,b),k),lo,hi),.04,.12)
def segs(src,n,ln,lo,hi,k=1.,seed=1,db=-18,gap=.25):      # n different stretches of a longer rustle, loudest first
    x=f(src); h=int(.05*SR); e=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1)); w=int(ln/.05); s=np.convolve(e,np.ones(w)/w,'valid'); o=[]; 
    while len(o)<n and s.max()>0: i=int(np.argmax(s)); o.append(i); s[max(0,i-w):i+w]=0
    r=R(seed); return [norm(fade(bp(speed(x[i*h:i*h+int(ln*SR)],k*r.uniform(.93,1.07)),lo,hi),ln*.18,ln*.35),db+r.uniform(-2.5,0)) for i in o]
wicker=lambda i,ln: norm(layer((crackle(ln,52,200+i),0,0),(bp(crackle(ln,30,230+i),400,1600),.01,-3)),0)
clay=lambda hz,i,d=26: (lambda n: sum(a*np.sin(2*np.pi*hz*m*np.arange(n)/SR+i)*np.exp(-np.arange(n)/SR*d*(1+.5*j)) for j,(m,a) in enumerate(((1,1),(2.31,.55),(3.87,.3),(5.6,.15))))+.7*bp(R(i).standard_normal(n)*np.exp(-np.arange(n)/SR*240),300,5000))(int(.22*SR))
S['house']=lambda: {
 'cloth-move': segs(381656,6,.42,240,5200,seed=11,db=-22), 'cloth-sit': segs(381656,3,.75,180,3800,.85,12,-19), 'cloth-stand': segs(14186,3,.6,200,4200,1.,13,-20), 'cloth-cloak': segs(396429,3,.55,150,3600,.8,14,-18),
 'basket-up': [norm(layer((wicker(i,.42),0,0),(cl(.3,.6,k=1.),.05,-12)),-19) for i in range(3)], 'basket-down': [norm(layer((thud(120,28,240+i),0,0),(wicker(10+i,.35),.01,-4)),-16) for i in range(3)],
 'clay-up': [norm(sh_(layer((norm(scrape(.12,1.2,500,3800,250+i),0),0,-6),(clay(520+60*i,i),.09,-9))),-20) for i in range(2)], 'clay-down': [norm(sh_(layer((clay(430+70*i,i+3),0,0),(thud(130,20,260+i),0,-3))),-16) for i in range(3)],
 'bowl-down': [norm(sh_(layer((hit(300,3800,9,270+i,680+50*i,.5),0,0),(norm(scrape(.10,1.3,600,4500,275+i),0),.02,-14))),-16) for i in range(3)],
 'bread-down': [norm(layer((thud(140,16,280+i),0,0),(crackle(.16,60,283+i),.01,-14)),-18) for i in range(3)], 'bread-take': [norm(layer((crackle(.25,70,290+i),0,-3),(cl(.2+.2*i,.5+.2*i),0,-8)),-21) for i in range(3)],
 'stone-take': [norm(scrape(.13,1.3,700,5200,300+i),-21) for i in range(3)], 'stone-put': [norm(sh_(layer((stone(.9+.05*i,0),0,0),(stone(.97,0),.07+.02*i,-12))),-17) for i in range(4)],
 'wood-down': [norm(sh_(layer((hit(200,2200,11,310+i,330+40*i,.7),0,0),)),-16) for i in range(3)], 'sack': [norm(layer((norm(fade(bp(x,120,2600),.02,.2),0),0,0),(thud(85,36,320+i),.04,-3)),-17) for i,x in enumerate(segs(396429,3,.5,120,2600,.7,15,0))],
 'jar-water': [norm(sh_(bp(speed(f(423488,a,a+.7),.8),160,2600)*np.hanning(len(speed(f(423488,a,a+.7),.8)))),-20) for a in(7.6,8.3,9.0)], 'leaves': segs(411070,4,.5,900,9000,1.,16,-22),
 'dough-slap': [norm(sh_(layer((hit(120,1100,15,330+i,150+12*i,.8),0,0),(norm(bp(f(95556,2.7+.08*i,2.95+.08*i),160,1800),0),.01,-5),(grit(335+i,.12,2200,7000),.03,-20))),-13) for i in range(5)],
 'dough-knead': [norm(sh_(layer((dough(a,a+.55)*np.hanning(len(dough(a,a+.55))),0,0),(thud(70,60,340+i),.12,-6))),-20) for i,a in enumerate((1.6,2.1,2.7,3.2))], 'loaf-peel': [norm(sh_(layer((fade(bp(speed(f(406336,.1+.35*i,.5+.35*i),.8),300,3800),.05,.15),0,0),(hit(200,1400,12,350+i,230,.4),.36,-7))),-16) for i in range(4)],
 'embers': [norm(sh_(layer((crackle(.7,38,360+i),0,0),(soft(.6,300,2400,363+i,.15),0,-12))),-19) for i in range(3)], 'sieve': [norm(layer((grains(.62,420,900,5600,370+i,0,(.4,.8)),0,0),(soft(.6,180,900,375+i,.4),0,-13)),-19) for i in range(4)],
 'door-open': [norm(sh_(layer((hit(200,1600,14,380+i,170,.8),0,-6),(fade(speed(bp(f(a,b,b+1.1),110,2600),k),.04,.3),.08,0))),-16) for i,(a,b,k) in enumerate(((389698,.4,.9),(273466,.7,.78),(389699,.5,.85)))],
 'door-close': [norm(sh_(layer((fade(speed(bp(f(389695,.5+.3*i,1.0+.3*i),120,2200),.8),.05,.1),0,-9),(hit(60,900,34,390+i,95,1.),.5,0),(hit(500,3000,8,395+i,900,.3),.53,-12))),-12) for i in range(3)],
 'shutter': [norm(sh_(layer((fade(speed(bp(f(389695,.4+.4*i,1.0+.4*i),180,2800),1.05),.04,.2),0,-3),(hit(140,1500,15,400+i,210,.6),.55,0))),-15) for i in range(2)]}
sh_=lambda x,k=.3: fade(inside(x,k,shop)[:len(x)+int(.18*SR)],.001,.14); dies_=lambda x,k: x*np.exp(-np.arange(len(x))/SR*k)
def bits(n,ln,lo,hi,db,seed):       # single people passing or some way off (street-talk.py)
    r=R(seed); k=r.permutation(len(J.WALLA))[:n]; return [norm(st_(fade(bp(speed(J.saying(J.WALLA[i])[:int(ln*SR)],r.uniform(.92,1.08)),lo,hi),.04,.2)),db+r.uniform(-4,0)) for i in k]
st_=lambda x: fade((x+fftconvolve(x,street(4)[:,0])[:len(x)]*.6),.01,.1)
S['town']=lambda: {
 'voice-near': bits(7,1.5,200,2800,-21,410), 'voice-far': bits(4,1.6,250,1000,-28,420),
 'sparrow': [norm(bp(speed(f(431781,a,b),k),1800,9000),-28-2*i) for i,(a,b,k) in enumerate(((.04,.40,1),(.95,1.30,1.05),(.04,.40,.93),(.95,1.30,.9)))], 'swifts': [norm(fade(bp(speed(f(395629,3.0,4.7),k),3200,9000),.3,.6),-31) for k in(1.,.94)], 'starlings': [norm(fade(bp(f(223125,a,a+1.8),1500,8000),.4,.7),-31) for a in(6,14)],
 'dove': [norm(fade(bp(f(271038,a,a+1.9),180,1500),.25,.5),-27) for a in(1.6,6.9)], 'wings': [norm(fade(bp(f(153277,.1,1.3),200,5000),.05,.5),-24)],
 'goat-far': [far(fade(f(200333,a,b),.03,.15),350,2400,-27,.9,1.2)[:int(1.6*SR)] for a,b in((3.0,3.75),(4.95,5.75))], 'mason': [far(layer(*[(bp(speed(f(389692,.45+.02*j,.62+.02*j),.62),500,5200),t,-2*abs(j-1)) for j,t in enumerate((0,.42,.85,1.27))]),400,3200,-29,.8,1.3)[:int(2.2*SR)]],
 'cart': [norm(st_(fade(bp(layer(*[(scrape(.3,.55,90,1600,430+j),.24*j,-1.5*abs(j-4)) for j in range(9)]),90,1600),.5,.8)),-26)], 'hoof': [norm(st_(layer(*[(hit(300,2200,9,440+j,520,.5),t,-j%2*3) for j,t in enumerate((0,.21,.46,.67,.93,1.14))])),-25)]}
S['siege']=lambda: {
 'blow': [J.P['thud-far']()[:int(2.4*SR)]]+[norm(fade(far(layer((hit(40,420,60,450+i,56+4*i,1.),0,0),(hit(150,900,30,455+i),.012,-12),(crackle(.9,22,460+i),.25,-26)),45,700,0,1.3,1.4)[:int(2.4*SR)],.001,.8),-15-2*i) for i in range(4)],
 'settle': [norm(sh_(fade(bp(layer(*[(stone(.6+.1*R(470+i+j).uniform(),0),.05+.10*j+.07*R(480+i+j).uniform(),-3*j) for j in range(6)],(soft(.9,500,3500,490+i,.1),0,-14)),200,5000),.001,.4)),-25) for i in range(3)],
 'gust': [norm(fade(bp(f(a,b,b+3.2),140,1500),.9,1.4),-24) for a,b in((182923,.6),(182904,3.0),(182915,.3))], 'draught': [norm(fade(bp(speed(f(a,b,b+3.),.8),300,1500),.9,1.3)*(1+.3*np.sin(np.arange(len(speed(f(a,b,b+3.),.8)))/SR*1.7)),-33) for a,b in((182923,.8),(182904,3.4))],
 'shutter-loose': [norm(st_(layer((hit(150,1400,14,500+i,200,.6),0,0),(hit(150,1400,14,505+i,205,.6),.23+.05*i,-7),(hit(150,1400,14,507+i,198,.6),.52,-12))),-25) for i in range(2)],
 'fire-near': [norm(layer((fade(bp(f(a,b,b+1.6),300,9000),.2,.5),0,0),(fade(flame(1.55,510+b),.2,.5),0,-8)),-22) for a,b in((410404,3),(400407,3),(400407,7),(410404,13))], 'fire-far': [norm(fade(bp(f(387924,b,b+3.2),60,420),1.0,1.4),-24) for b in(3,9,15)],
 'fall-far': [norm(fade(far(layer((hit(50,500,70,520+i,60,1.),.1,0),(crackle(1.4,45,523+i),.05,-10),(soft(1.6,200,1800,526+i,.12),.1,-12)),50,1100,0,1.6,1.8)[:int(3*SR)],.02,1.),-19) for i in range(2)]}
def tail(x): e=np.sqrt((x[:len(x)//480*480].reshape(-1,480)**2).mean(1)); on=np.where(e>e.max()*10**(-38/20))[0]; n=min(len(x),(on[-1]+2)*480); return fade(x[:n],.0005,min(.06,n/SR/4))
# ---- the same as single files, by the engine's names (steps.js, sound.js › vary): <name>-1.mp3 …
def hitfirst(x,ln=.33): i=int(np.argmax(np.abs(x)>np.abs(x).max()*.25)); x=x[max(0,i-int(.003*SR)):][:int(ln*SR)]; return fade(x,.001,.06)
def singles():
    a=S['steps'](); h=lambda x,k: inside(x,k,shop)[:len(x)+int(.1*SR)]; g=a['step-gravel']; d=a['step-dust']
    return {'step-stone':a['step-stone'][:5],'step-stone-bare':a['step-stone-bare'][:5],'step-earth':[h(x,.25) for x in a['step-roof'][:2]+d[:3]],'step-earth-bare':[h(bp(x,60,1700),.25) for x in a['step-stone-bare'][1:6]],
     'step-plaster':a['step-roof'][:5],'step-plaster-bare':[bp(x,70,1500) for x in a['step-stone-bare'][:5]],'step-wet':a['step-drain'][:5],'step-field':[layer((x,0,0),(g[i],.01,-6)) for i,x in enumerate(d[3:8])],'step-weak':a['step-weak'][:5],'step-boot':a['step-boot'][:5]}
def files(d,F,ln=None,db=None):
    os.makedirs(d,exist_ok=True); tot=0
    for n,L in F.items():
        for i,x in enumerate(L,1): x=tail(x); x=hitfirst(x) if n.startswith('step-') and n not in('step-weak',) else x; x=norm(x,db) if db else x; w=f'{d}/{n}-{i}.wav'; sf.write(w,x,SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ac','1','-ar','32000','-c:a','libmp3lame','-q:a','4',w[:-3]+'mp3'],check=True); os.remove(w); tot+=len(x)/SR
        print(n,len(L),'files, %.2f s each'%(sum(len(tail(x)) for x in L)/len(L)/SR))
    print('%.1f s = %.2f MB decoded'%(tot,tot*.125))
def sheet(d,k):
    E.rng=np.random.default_rng(sum(map(ord,k))); M_=S[k](); o=[np.zeros(int(.05*SR))]; t=.05; m={}
    for n,L in M_.items():
        for x in L: x=tail(x); d_=len(x)/SR; m.setdefault(n,[]).append([round(t,3),round(t+d_,3)]); o+=[x,np.zeros(int(.05*SR))]; t+=d_+.05
    os.makedirs(d,exist_ok=True); w=f'{d}/{k}.wav'; sf.write(w,np.clip(np.concatenate(o),-1,1),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ac','1','-ar','32000','-c:a','libmp3lame','-q:a','3',f'{d}/{k}.mp3'],check=True); '--keep' in sys.argv or os.remove(w); json.dump(m,open(f'{d}/{k}.json','w'),separators=(',',':')); print(k,'%.1f s = %.1f MB decoded, %d KB,'%(t,t*.125,os.path.getsize(f'{d}/{k}.mp3')//1024),len(M_),'kinds,',sum(map(len,M_.values())),'sounds')
if __name__=='__main__':
    import json
    if '--steps' in sys.argv: files(sys.argv[1],singles(),db=-13); sys.exit()
    if '--files' in sys.argv:
        for k in('house','town','siege'): E.rng=np.random.default_rng(sum(map(ord,k))); files(sys.argv[1],S[k]())
        sys.exit()
    for k in [a for a in sys.argv[2:] if a!='--keep'] or list(S): sheet(sys.argv[1],k)
