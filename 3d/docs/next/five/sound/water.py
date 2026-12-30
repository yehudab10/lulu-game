"""The sounds of Story Mode, chapter 6 (the ring of cars, 6.3).   python water.py outdir [name …]
CC0 = the folder with the recordings of CREDITS.md, as for five.py, four.py and trail.py, whose tools these are."""
import os,sys; _a=sys.argv; sys.argv=[_a[0]]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from trail import *; from trail import _squeak; import four
NOTE.update(bus=(451697,1.36,2.36,482),stuck=(569613,5.02,6.50,485))
wet=lambda x,w=.10,m=.5: fade(tail(x,yard,w,m),.002,.25)      # a flooded street with houses along it
# ═══ 6.3 · THE RING ═══
# ten who answer: a truck, a bicycle, one that can't stop, and seven cars. Close by, so they have a top; each with its own hand
def answers():
    c=[says(('bus','bus',4),62.1,.62,1.2,201,110,3400),None,None]+[says(w,m,L,g,204+j,170,h) for j,(w,m,L,g,h) in enumerate((('marquis',64.0,.44,.95,3600),(('two','hard',4),68.0,.40,.9,3400),('austin',74.9,.34,.8,3800),(('tape','reed',3),60.1,.48,1.05,3200),('mini',72.0,.32,.75,3800),(('hard','pair',5),63.1,.42,.9,3000),('nose',69.9,.38,.85,3600)))]
    d=bp(f(383631,0,2.0),900,9000); ting=lambda x,n: fade(nrm(x)[:S(n)].copy(),.001,.06); c[1]=at_(2.0,(ting(d,1.0),0,0),(ting(d,.20),.52,-2),(ting(d,1.1),.74,-2))      # long, short, short, on a bell
    x=steady(sum(g*nrm(bp(held(*NOTE['stuck'][:3],3.3,440*2**((m-69)/12)/485),170,3400,2)) for m,g in((67.1,1.),(71.0,.55)))); t=T(len(x)/SR); x=x*(1-.30*np.clip((t-2.2)/1.0,0,1)); c[2]=at_(3.6,(fade(x[:S(.44)].copy(),.006,.02),0,0),(fade(x[:S(.13)].copy(),.006,.02),.58,0),(fade(x[:S(2.6)].copy(),.006,.05),.81,0))      # and on the last one it sticks
    return [wet(q) for q in c]
def pips():      # over the eight on the road, from very far up: one touch, no more
    return [overwater(bp(fade(steady(bp(held(*NOTE[w][:3],.24,440*2**((m-69)/12)/NOTE[w][3]),260,1500,2))[S(.012):S(.012+n)].copy(),.005,.02),None,1700,1),5900+j,.06,.35) for j,(w,m,n) in enumerate((('marquis',68.0,.15),('austin',72.0,.11),('mini',75.0,.12),('two',63.1,.17),('hard',70.0,.13)))]
def _many(L,n,seed):      # n engines ticking over, no two at the same speed
    r=R(seed); o=np.zeros((S(L),2)); N=S(L)
    for j in range(n):
        k=2**((-4+8*j/(n-1)+r.uniform(-.4,.4))/12); M=round(L*k*8)/8; x=np.tile(idling(M/2),2) if j%4 else rec((536959,453573)[j//4%2],5.+3*j,M,45,2400,win=1.5,k=.4); x=np.interp(np.arange(N)*len(x)/N,np.arange(len(x)+1),np.append(x,x[0]))      # (a loop, faster or slower, and still a loop)
        a=(r.uniform(-1,1)+1)*np.pi/4; x=np.roll(unit(x),int(r.integers(N)))*r.uniform(.4,1.); o+=np.outer(x,(np.cos(a),np.sin(a)))
    return o/np.sqrt((o**2).mean())
def engines(L=9.): e=_many(L,8,6001); return np.stack([e[:,c]+.30*rec(679357,3.+14*c,L,900,7000) for c in(0,1)],1)      # a street full of them, in the rain; it falls on warm hoods
def enginesfar(L=11.): e=_many(L,8,6002); return np.stack([unit(bp(e[:,c],60,420,2))*sea.slow(L,6010+c,5,5.)+.5*unit(noise(L,[[90,-6],[240,0],[700,-9],[1600,-22],[4000,-44]],6020+c)) for c in(0,1)],1)      # the same from up there: a warmth in the dark, next to nothing
def lens(n,slowly,seed):      # two tons of glass on a ring of rollers: it was always turning, and now it runs out. Far off, over water
    t=T(n); v=np.clip(1-t/slowly,0,1)**1.5; ph=2*np.pi*np.cumsum(v*7.)/SR; roll_=unit(noise(n,[[70,-4],[180,0],[420,-5],[1100,-16],[3000,-34]],seed))*v**.8*(.75+.25*np.sin(ph)); hum_=sum(g*np.sin(2*np.pi*np.cumsum(60*k*(.35+.65*v))/SR) for k,g in((2,1.),(3,.45),(5,.2)))*v**.6
    ticks=np.zeros(S(n)); c=nrm(bp(noi(.05,300,2400,seed+2)*en([0,.002,.05],[0,1,0]),260,2400)); w=ph/(2*np.pi)*1.6      # a roller with a flat on it: one hears by it how slow it's getting
    for q in np.flatnonzero(np.diff(np.floor(w))>0): m=min(len(c),len(ticks)-q); ticks[q:q+m]+=c[:m]*(.4+.6*v[q])
    return fade(tail(bp(at_(n+.6,(nrm(roll_),0,-3),(nrm(hum_),0,-21),(ticks,0,-9),(nrm(bp(noi(.35,60,420,seed+1)*en([0,.04,.35],[0,1,.0]),50,420)),slowly*.95,-13),(nrm(modes(((310,1.,26),(747,.4,34)),.2)),slowly*.97,-17)),None,1500,1),water,.10,1.0),.05,.8)
def trayslides(): return wet(at_(.85,(nrm(bp(speed(f(864763,5.55,6.05),.95),160,5200)*en([0,.08,.36,.5],[.2,1,.9,0])),0,-1),(nrm(modes(((236,1.,14),(560,.5,20),(1240,.2,32)),.25)),.37,-9)),.08,.2)      # a board over the sill of a car door
def traylands(): return wet(at_(.55,(nrm(blow(465451,8.3,8.7,.22,110,3400,1.05,.12)),.02,-3),(thud(128,.14,26,6101,.25),.02,-2),(nrm(cut(238421,1.85,.25,500,5200,1.1,.01,.12)),.07,-13)),.07,.18)      # two hands under it, and the slices jump
def wetsqueaks(): return [wet(at_(1.3,(fade(bp(_squeak(j,.98+.04*j),None,4800,1),.01,.08),.03,-5),(nrm(bp(speed(f(464798,a,a+.95),k),200,3400)*en([0,.16,.45,.95],[0,1,.7,0])),0,0)),.08,.25) for j,a,k in((0,4.0,1.15),(2,11.0,1.25),(3,26.0,1.1))]      # the cart, up to its ankles: it pushes the water along in front of it
E6={'near-horn':(answers,-24,0,48),'pip':(pips,-36,0,40),'engines':(engines,-33,1,48),'engines-far':(enginesfar,-44,1,40),'lens-stops':(lambda: lens(3.4,2.7,6031),-33,0,40),'lens-short':(lambda: lens(1.2,.55,6041),-35,0,40),'tray-slides':(trayslides,-28,0,48),'tray-lands':(traylands,-27,0,48),'cart-wet':(wetsqueaks,-31,0,40)}
if __name__=='__main__': four.render(E6,_a[1],_a[2:])
