"""Chapter 1, second telling: steps on its grounds, several takes of things, and what was missing (script/1-egypt-v2.md › Music and sounds).   python egypt-takes.py outdir"""
import common as Q; from common import *
def baby(i,a,b,k=1.): return norm(sh_(fade(bp(speed(f(i,a,b),k),250,6500),.03,.15)),-19)
def egypt():
    H=S['house'](); T=S['town'](); W=Q.singles(); G=falls(395562,8,hi=8000,seed=61,ln=.30,d=11.); o={}
    straw=[layer((x,0,0),(bp(speed(f(421791,.5+.45*i,.85+.45*i),1.1),900,8000)*np.exp(-np.arange(len(speed(f(421791,.5+.45*i,.85+.45*i),1.1)))/SR*9),.0,-5),(thud(80,30,600+i),0,-8)) for i,x in enumerate(G[:5])]
    for k in('step-earth','step-earth-bare','step-boot'): o[k]=W[k]
    o['step-straw']=straw; o['step-straw-bare']=[bp(x,80,4200) for x in straw]; o['step-sand']=[bp(layer((x,0,-3),(grit(610+i,.2,900,5200),.0,0),(grit(620+i,.18,900,4200),.05,-4)),70,5200) for i,x in enumerate(falls(278926,5,hi=2600,seed=62,d=16.))]
    for k in('cloth-move','cloth-sit','cloth-stand','cloth-cloak','clay-up','clay-down','bowl-down','bread-take','bread-down','stone-take','stone-put','wood-down','sack','jar-water','basket-up','basket-down','door-open','door-close','dough-knead'): o[k]=H[k]
    o['baby-wakes']=[baby(416644,.0,1.6),baby(416643,.0,1.5),baby(416676,.0,1.6)]
    o['cheese-knock']=[norm(sh_(layer((hit(300,3400,9,630+i,410+25*i,.9),0,0),(hit(300,3400,9,633+i,420+25*i,.9),.21,-1),(hit(300,3400,10,636+i,400+25*i,.9),.40,1))),-14) for i in range(2)]        # it's hard as a brick: that's the joke
    o['straw-bit']=[norm(fade(bp(speed(f(421791,a,a+.32),1.25),1200,9000),.02,.14),-22) for a in(.6,1.4,2.2,2.9,3.6)]
    o['metal-tap']=[norm(sh_(layer((clay(1900+140*i,640+i,14),0,0),(hit(1500,8000,5,643+i),0,-4))),-20) for i in range(4)]
    o['chest-lid']=[norm(sh_(layer((fade(speed(bp(f(273466,a,a+.8),140,2200),.95),.05,.2),0,-3),(hit(160,1500,16,650+i,190,.7),.78,0))),-17) for i,a in enumerate((.7,1.7))]; o['chest-shut']=[norm(sh_(hit(110,1300,24,655+i,140,1.)),-14) for i in range(2)]
    o['spoon-pot']=[norm(sh_(layer(*[(clay(760+30*j+20*i,660+j+i,20),.0+.19*j+.03*(j%2),-3*(j%2)) for j in range(4)])),-22) for i in range(3)]        # on the other side of a wall: play it low
    rp=lambda i,n: norm(sh_(fade(bp(speed(f(323496,.3+.2*i,.3+.2*i+n),.55),250,3600),.1,.25)),-18); o['rope-run']=[rp(i,.7) for i in range(3)]
    o['twigs']=[norm(sh_(layer((bp(crackle(.22,150,670+i),600,6000),0,-2),(fade(bp(speed(f(411070,.6+.5*i,.85+.5*i),1.1),900,7000),.02,.12),0,0),(thud(150,14,674+i),.02,-6))),-17) for i in range(4)]        # a bunch of twigs, wet, against wood
    o['sandal-shift']=[norm(sh_(layer((norm(scrape(.16,.9,300,3000,680+i),0),0,-2),(x,.05,-4))),-22) for i,x in enumerate(W['step-earth'][:4])]
    o['bundle']=[norm(sh_(layer((x,0,0),(cl(.4+.2*i,.9+.2*i),.05,-4))),-18) for i,x in enumerate(H['sack'])]; o['strap']=[norm(sh_(layer((cl(6.2+.1*i,6.55+.1*i,400,5200,1.1),0,-2),(crackle(.18,40,690+i),.08,-6))),-20) for i in range(3)]
    o['sheep']=[norm(st_(fade(bp(speed(f(414541,a,b),k),200,3600),.04,.2)),-22) for a,b,k in((.0,1.2,1.),(1.3,2.6,1.),(3.0,4.3,.96))]; o['cart']=[norm(st_(fade(bp(layer(*[(scrape(.3,.5,80,1500,700+10*i+j),.26*j,-1.4*abs(j-4)) for j in range(9)],(bp(speed(f(273466,.8,1.6),.7),200,1400),.6,-10)),80,1700),.5,.8)),-23) for i in range(2)]
    o['neighbor']=T['voice-near'][:6]; o['neighbor-far']=T['voice-far']; o['sparrow']=T['sparrow']
    return o
if __name__=='__main__': Q.files(sys.argv[1],egypt())
