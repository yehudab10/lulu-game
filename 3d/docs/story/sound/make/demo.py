"""One minute as it would sound in the game: the bakery before sunrise, the street, the siege. Music low under it.   python demo.py common-dir jerusalem-sound-dir family.wav out.mp3"""
import sys,json,subprocess; from band import *
C,J,MU,OUT=sys.argv[1:5]; r=np.random.default_rng(8); SH={}; POS={}; last={}
for k in('steps','house','town','siege'):
    x=load(f'{C}/{k}.wav'); 
    for n,L in json.load(open(f'{C}/{k}.json')).items(): SH[n]=[x[int(a*SR):int(b*SR)] for a,b in L]
def mp3(p): subprocess.run(['ffmpeg','-loglevel','error','-y','-i',p,'work/_d.wav'],check=True); return load('work/_d.wav')
s=Score(64,1)
def one(n,t,db=0,pan=0.,wet=.0):
    L=SH[n]; i=int(r.integers(len(L))); i=(i+1)%len(L) if i==last.get(n) and len(L)>1 else i; last[n]=i; s.add(L[i],t,db+r.uniform(-1.5,.5),pan+r.uniform(-.06,.06),wet)
def walk(n,a,b,every,db=0,p0=0,p1=0,wet=0):
    t=a
    while t<b: one(n,t,db,p0+(p1-p0)*(t-a)/(b-a),wet); t+=every*r.uniform(.95,1.06)
def bed(name,a,b,db):
    x=mp3(f'{J}/{name}.mp3'); n=int((b-a)*SR); x=np.tile(x,n//len(x)+2)[:n]; u=np.arange(n)/SR; s.add(x*np.clip(np.minimum(u/1.2,(b-a-u)/1.2),0,1),a,db,0,0)
def some(n,a,b,lo,hi,db=0):
    t=a+r.uniform(0,lo)
    while t<b-1: one(n,t,db,r.uniform(-.8,.8)); t+=r.uniform(lo,hi)
# 1. before sunrise, in the bakery
bed('bed-bakery',0,21,6); walk('step-room',1.0,3.4,.52,2,-.5,0); one('cloth-move',3.4,2); one('sack',3.9,2,-.1); one('dough-knead',5.0,3); one('dough-knead',6.0,3); one('dough-knead',7.0,3); one('cloth-move',7.7); one('dough-slap',8.5,4); one('embers',9.4,2,.1); one('dough-slap',10.5,4); one('loaf-peel',12.2,3,.1); one('bread-down',13.0,3,.25); one('loaf-peel',14.0,3,.1); one('bread-down',14.7,3,.25); one('cloth-stand',15.4,2); one('basket-up',16.1,4,.2); walk('step-room',16.7,18.7,.5,2,.1,.6); one('door-open',18.6,3,.6); some('sparrow',8,21,3,6,-6)
s.add(load(MU)[:int(20.5*SR)]*np.clip(np.minimum(np.arange(int(20.5*SR))/SR/1,(20.5-np.arange(int(20.5*SR))/SR)/3),0,1),.3,-9,0,.1)
# 2. the street: near, middle, far
bed('bed-street',19.5,41,4); walk('step-stone',20.2,30,.5,3,-.1,.1); walk('step-stair',30.2,33.2,.46,3); walk('step-stone',33.6,40,.5,3); some('voice-near',20.5,40,1.4,3.2,2); some('voice-far',20,40,1.5,3,2); some('sparrow',20,40,3,7,-3); some('swifts',22,38,6,9,0); some('leaves',21,39,3,6,0); some('basket-down',23,38,6,9,-4); one('goat-far',25.5,3,-.7); one('hoof',28.2,2,.7); one('cart',28.6,3,.75); one('mason',34.5,3,-.6); one('wings',37.2,2,.4); walk('step-stone',24,28,.44,-7,.9,-.9); walk('step-stone',31,36,.47,-8,-.9,.8)
# 3. nine years later
bed('bed-still',42.5,64,4); one('draught',43,4,.3); walk('step-weak',45,49.6,.92,3,-.3,.1); one('cloth-sit',50,2); one('sieve',51.3,0); one('sieve',52.4,-1); one('blow',53.6,3,-.5); one('settle',54.4,2,.2); one('sieve',55.9,-2); one('shutter-loose',57.4,0,.7); one('blow',58.6,1,-.5); one('settle',59.5,0,.3); one('draught',59,3,-.3); one('cloth-move',61.2,0)
o=s.out(1.,.3,loudness=-20,peak_db=-2); sf.write(OUT+'.wav',o,SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',OUT+'.wav','-b:a','160k',OUT],check=True); os.remove(OUT+'.wav')
for a,b in((0,19.5),(21,40),(43,63)): q=o[int(a*SR):int(b*SR)]; print(a,b,'LUFS %.1f peak %.1f'%(pl.Meter(SR).integrated_loudness(q),20*np.log10(np.abs(q).max())))
