"""The sounds of season 2, chapter 1: 1.1 and 1.2 (3d/docs/next/home/key.md).   python home.py outdir [name …]
CC0 = the folder with the recordings of CREDITS.md, as for five.py, four.py, trail.py and water.py, whose tools these are."""
import os,sys; _a=sys.argv; sys.argv=[_a[0]]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from water import *; import four
bed=lambda x,w=.07,m=.18: fade(tail(tame(x,13.),near,w,m),.002,.12)      # a bedroom: soft, small
out=lambda x,w=.06,m=.2: fade(tail(tame(x,13.),yard,w,m),.002,.2)      # the curb
swell=lambda x,*p: x*en(*p)
# ═══ 1.1 · THE LAMP ═══
def spins(L=6.):      # an old record player with a lamp on it: a motor under the wood, a belt, felt, and once a round (3 s) the same small tick. The page plays it faster and slower, as fast as it's turned
    t=T(L); m=.75*rec(828785,8.,L,110,2600,win=.8,k=.7)+.35*rec(708198,4.6,3.,700,5200,xf=.8,win=.4,k=.7)[np.arange(S(L))%S(3.)]; h=sum(g*np.sin(2*np.pi*round(q*L)/L*t) for q,g in((60,.55),(120,.40),(180,.12))); o=unit(m)+.7*unit(h)*(1+.16*np.sin(2*np.pi*t/3)); k=nrm(modes(((640,1.,55),(1480,.4,70)),.12))*2.4
    for q in(.4,3.4): lay(o,k,q); lay(o,.45*k,q+.055)
    return o
def nudges(): return [bed(at_(.5,(thud(150*k,.10,34,7100+j,.3),0,-3),(nrm(cut(637863,a,.06,900,6500)),.0,-9),(nrm(modes(((1240*k,1.,13),(2890*k,.45,18),(4310*k,.2,24)),.4)),.004,-10))) for j,(k,a) in enumerate(((1.,1.62),(1.09,3.14),(.94,6.88)))]      # a finger on it: the glass of the bulb and the shade shiver
def sitsup(): return [bed(at_(n+.2,(nrm(cut(465683,a,n,130,4200,k,.05,.25)),0,0),(nrm(cut(767354,b,.30,300,2600,.72,.02,.16)),.10,-15))) for a,n,k,b in((8.35,.85,1.05,.52),(14.45,.80,1.1,1.10),(17.2,.65,1.1,2.16))]      # a blanket is thrown back; the mattress has something to say, too
def getsout(): return bed(at_(1.5,(nrm(cut(465683,8.35,.9,130,4200,1.05,.05,.25)),0,-1),(nrm(cut(767354,2.68,.4,260,2400,.66,.02,.2)),.16,-10),(nrm(cut(635054,9.42,.26,60,2200,.95,.01,.12)),.60,-5),(nrm(cut(635054,6.50,.26,60,2200,1.05,.01,.12)),.78,-8)))      # and now she's had enough: two bare feet on the floor
def bare(): return [bed(nrm(cut(635054,a-.05,.30,70,2600,1.12,.012,.14)),.05,.1) for a in(6.58,8.34,9.52,17.30,20.72)]
def doorin(): return bed(at_(1.8,(nrm(cut(180742,.72,.16,200,4200,.95,.004,.1)),0,-7),(nrm(swell(bp(speed(f(830204,2.45,2.95),.50),150,2600),[0,.2,.7,.98],[0,.6,1,0])),.12,-9),(nrm(swell(bp(speed(f(547024,.9,1.9),.80),260,3200),[0,.3,.8,1.2],[0,.8,1,0])),.16,-12),(thud(74,.12,24,7130,.2),.10,-10)),.10,.25)      # Ima, who only wants to see: a handle, a hinge, and no noise
def doorto(): return bed(at_(.9,(nrm(swell(bp(speed(f(830204,2.45,2.95),.62),150,2200),[0,.2,.6,.8],[0,1,.6,0])),0,-9),(nrm(cut(180742,.70,.30,90,2600,.85,.01,.18)),.42,-3)),.10,.2)
def washing(): return bed(at_(1.3,(nrm(cut(793364,8.25,.75,140,5200,1.05,.05,.3)),0,-4),(nrm(cut(465683,8.45,.5,110,3000,.9,.02,.25)),.34,0),(thud(70,.18,18,7150,.2),.42,-4)))      # everything that was in the basket
def basket(): return bed(at_(1.4,(nrm(blow(128618,4.45,4.75,.42,90,4200,.92,.2)),0,0),(thud(118,.22,17,7160,.35),0,-4),(nrm(blow(128618,.5,.85,.3,220,3600,1.05,.15)),.085,-9),(nrm(modes(((236,1.,15),(388,.6,19),(702,.3,26)),.4)),.0,-6)),.10,.3)      # over the lamp, and it stays there
# ═══ 1.2 · A BLUE PAPER ═══
def teeth(L=5.): return unit(rec(780968,3.,L,500,5600,win=.4,k=.4))
def flutters(L=9.): return tame(unit(rec(451412,8.5,L,320,6800,win=1.2,k=.35)+.25*rec(789465,5.5,3.,200,2200,xf=.8,win=.5,k=.6)[np.arange(S(L))%S(3.)]),11.)      # paper under a wiper, in the wind
def drags(L=3.):      # it comes, and the blade doesn't like it: paper on wet glass, and rubber that grips and lets go. The page makes it as loud as one pulls
    p=rec(572104,.5,L,350,6500,xf=.8,win=.25,k=.9); r=unit(rec(498424,16.25,L,240,2600,xf=.7,win=.25,k=.8)); t=T(L); return tame(unit(p+.75*tame(r,9.)*(.55+.45*np.sin(2*np.pi*7*t))),11.)
def snaps(): return out(at_(1.0,(nrm(blow(547980,5.6,5.8,.30,400,8000,1.1,.14)),0,0),(nrm(blow(637534,1.1,1.5,.28,500,7000,1.6,.12)),.01,-5),(thud(168,.16,30,7210,.45),.035,-2),(nrm(blow(709230,.1,.3,.20,160,3800,1.15,.1)),.03,-6),(nrm(modes(((420,1.,20),(1130,.4,30)),.3)),.035,-13)))      # free: the paper cracks like a small sail, and the blade claps on the glass
def opens(): return out(at_(1.0,(nrm(cut(547980,4.48,.42,300,7500,.95,.01,.18)),0,0),(nrm(cut(572104,3.6,.55,300,6000,1.,.04,.25)),.24,-8)),.04,.15)
def gustup():      # nobody pulls. A gust comes up the street, has it, lets it flap, and at 1.3 s it's off
    n=2.4; e=en([0,.5,1.2,1.6,2.4],[.05,.6,1,.5,0]); w=unit(noise(n,[[110,-8],[260,0],[700,-6],[1800,-16],[4500,-30]],7230)); x=bp(f(789465,3.,3.+n),260,6500); m=min(len(w),len(x)); return fade(.8*(w[:m]*e)+1.5*(unit(x[:m])*en([0,.35,1.25,1.4,2.4],[0,.7,1,.15,0])),.05,.3)
def onface(): return out(at_(.7,(nrm(cut(547980,5.62,.30,200,6000,.85,.002,.16)),0,0),(thud(140,.08,40,7240,.6),.0,-6),(nrm(cut(637534,1.25,.35,150,2600,1.1,.02,.2)),.02,-8)),.04,.12)      # and there it stays
def comesoff(): return out(at_(.8,(nrm(cut(572104,3.6,.60,300,6000,.95,.05,.25)),0,0)),.04,.12)
def potgiven(): return out(at_(1.1,(nrm(blow(835823,3.7,3.95,.30,400,6000,.80,.18)),.0,-6),(nrm(blow(835823,.2,.45,.5,300,5200,.74,.3)),.13,-12),(nrm(cut(465683,8.5,.45,130,2600,1.1,.05,.2)),.0,-9)),.05,.2)      # out of two hands, over the door: the lid says something
def potlands(): return out(at_(1.4,(thud(62,.30,13,7260,.2),0,0),(nrm(cut(465683,14.55,.45,80,1600,.8,.01,.25)),.0,-5),(nrm(blow(835823,4.65,4.95,.55,350,5600,.72,.35)),.05,-9),(nrm(modes(((286,1.,7),(713,.5,10),(1290,.25,15)),.8)),.02,-14)),.05,.25)      # a full one, on a car seat
def jumps(): return [out(bp(at_(.8,(nrm(cut(767354,a,.36,200,3600,k,.004,.2)),0,0),(thud(84,.14,20,7270+j,.2),.0,-4),(nrm(cut(465683,8.45,.35,130,2600,1.1,.01,.2)),.05,-9)),None,2100,1),.16,.3) for j,(a,k) in enumerate(((.52,.80),(1.10,.86),(2.16,.76),(2.72,.83)))]      # a bed by a window, one floor up, heard from the street
E1={'home-spins':(spins,-38,1,48),'home-nudge':(nudges,-33,0,40),'home-sits':(sitsup,-35,0,40),'home-out':(getsout,-31,0,48),'home-bare':(bare,-37,0,40),'home-door':(doorin,-34,0,48),'home-door-to':(doorto,-35,0,40),'home-wash':(washing,-31,0,48),'home-basket':(basket,-25,0,56),
 'curb-teeth':(teeth,-40,1,40),'curb-flutter':(flutters,-39,1,40),'curb-drags':(drags,-31,1,48),'curb-snap':(snaps,-22,0,56),'curb-opens':(opens,-29,0,48),'curb-gust':(gustup,-28,0,48),'curb-face':(onface,-26,0,48),'curb-off':(comesoff,-32,0,40),'curb-pot':(potgiven,-32,0,48),'curb-seat':(potlands,-28,0,56),'curb-bed':(jumps,-33,0,40)}
if __name__=='__main__': four.render(E1,_a[1],_a[2:])
