"""The sounds of the hail (toysegypt/hail.js):  python hail.py outdir [name …]      CC0 = the folder with the recordings of CREDITS-HAIL.md (<number>.mp3)
The point is the second in which all of it stops. So the noise is real hail, three deep, and full up to the last sample; and after it there is nearly nothing: an ear that rings and lets go, one heart, one breath, one drop, and then, slowly, the wind in their own barley.
The ear, the heart and the finger on the ice are made, not recorded. Loops as in play.py: .35 s of themselves before and after."""
import sys; from play import *; import play
def far(L=9.):      # over the whole field: two storms on open ground, a third dark one under them
    a=ring(bp(f(819793,5,17),140,7500),L,2.); b=ring(bp(f(620489,11,23),90,5000),L,2.); c=ring(bp(speed(f(620489,9,27),.62)[:S(12)],50,420),L,2.); return .8*unit(even(a,.8,.7))+.7*unit(even(b,.8,.7))+.8*unit(even(c,1.,.7))
def close(L=6.):      # what comes down next to the bank: one hears single pieces; on ice and on mud, not on a roof: so the ringing top is gone and there's a blow under it
    a=.8*unit(ring(bp(f(215180,28,37),220,6000),L,1.5))+.75*unit(ring(bp(f(859468,1,10),260,5200),L,1.5)); o=np.zeros(S(L)); r=R(12)
    for i in range(26): lay(o,hit(60,900+r.uniform(0,900),26+r.uniform(0,30),100+i,r.uniform(62,120),.9,.3),r.uniform(0,L),r.uniform(.2,1.)**1.6)
    for i in range(70): lay(o,hit(700,4200,9,300+i,0,0,.08),r.uniform(0,L),r.uniform(.15,.7)**1.4)
    return .95*unit(a)+.45*unit(o)
def clap1(): return fade(tail(bp(f(613276,.75,7.6),45,3600),W,.2,.4),.004,2.6)
def clap2(): x=speed(f(613276,.75,7.),.78); return fade(tail(bp(x,38,1900),W,.35,.6),.02,3.2)
def ear(n=9.5):      # after a great noise: a thin high tone, two that rub against each other, and a wad over everything. It goes away by itself. (soft on purpose: nobody should reach for the volume)
    t=np.arange(S(n))/SR; k=np.exp(-t/2.5)*np.minimum(1,t/.08); z=(np.sin(2*np.pi*3920*t)+.6*np.sin(2*np.pi*3927.3*t+1.)+.25*np.sin(2*np.pi*5210*t))*k*(1+.10*np.sin(2*np.pi*.7*t)); w=unit(bp(R(5).standard_normal(len(t)),60,240))*np.exp(-t/1.7)*np.minimum(1,t/.03); return fade(z*.5+w*.16,.02,1.5)
def barley(L=9.): a=ring(bp(f(447810,14,27),420,9000),L,2.5); return a*sea.slow(L,8,4,2.5)      # (blades on blades; the gusts stay in it: leveled, it was a waterfall)
def heart():      # felt in the head, not heard in a chest: two dull knocks; high enough that a phone still has some of it
    def b(hz,g): t=np.arange(S(.22))/SR; return (np.sin(2*np.pi*(hz*t+3*(1-np.exp(-t*30))/3))*np.exp(-t*22)+.8*np.sin(2*np.pi*2.4*hz*t)*np.exp(-t*30))*np.minimum(1,t/.008)*g
    return fade(at_(.62,(b(66,1.),0,0),(b(78,.7),.27,0)),.004,.08)
def drop():      # one, from the edge of a piece, onto wet ground
    o=[]
    for (i,a,b),q in zip(((524221,0,1.6),(499333,.2,4)),(.92,1.12)): x=bp(f(i,a,b),300,3400); j=int(np.argmax(np.abs(x))); o.append(tail(speed(fade(peak(x[max(0,j-S(.006)):j+S(.20)]),.002,.10),q),yard,.18,.15))
    return o
def touched():      # a wet cold skin on ice: it sticks for an instant, and the piece, which hangs on nothing, gives a very small clear sound
    t=np.arange(S(.9))/SR; o=sum(g*np.sin(2*np.pi*h*t+i)*np.exp(-t*d) for i,(h,g,d) in enumerate(((1730,1.,26),(2890,.6,34),(4410,.4,45),(6120,.2,60)))); s=bp(R(21).standard_normal(S(.16)),1400,6500)*bump(.16,.3,1.5); return fade(at_(.95,(nrm(s),0,-5),(nrm(o*np.minimum(1,t/.003)),.05,-3),(hit(900,5000,5,22,0,0,.05),.05,-7)),.003,.2)
def blows():      # a child, cheeks full, close by
    n=1.05; x=bp(R(31).standard_normal(S(n)),380,5200); a=unit(x)*bump(n,.22,1.2); b=unit(bp(R(32).standard_normal(S(n)),700,1500))*bump(n,.3,1.6); return fade(a+.7*b,.05,.25)
def lets(): return fade(bp(breaths(((.8,3.2),),.92)[0],420,3600),.45,.9)
def draws(): return bp(play.scared()[1],420,4200)
E2={'hail-roar':(far,-17,1,64),'hail-near':(close,-19,1,56),'hail-thunder-1':(clap1,-16,0,48),'hail-thunder-2':(clap2,-17,0,48),'ear':(ear,-33,0,48),'barley':(barley,-29,1,48),'heart':(heart,-32,0,32),'hail-drop':(drop,-28,0,48),'ice-touch':(touched,-28,0,48),'noa-blows':(blows,-27,0,40),'breath-lets':(lets,-29,0,40),'breath-draws':(draws,-31,0,40)}
if __name__=='__main__':
    d=play._a[1]; os.makedirs(d,exist_ok=True); T={}
    for n in play._a[2:] or list(E2):
        fn,lu,lp,kb=E2[n]; X=fn(); many=isinstance(X,list)
        for i,x in enumerate(X if many else [X],1):
            k=f'{n}-{i}' if many else n; x=x*dB(lu-loud(x)); p=np.abs(x).max(); x=.80*np.tanh(x/.80) if p>.55 else x; q=write(d,k,x,kb,lp); T[k]=(round(len(x)/SR,3),round(float(loud(x)),1),round(float(20*np.log10(q)),1),round(os.path.getsize(f'{d}/{k}.mp3')/1024,1),lp); print(k,*T[k],flush=True)
    print('together %.0f KB, %.1f s'%(sum(v[3] for v in T.values()),sum(v[0] for v in T.values())))
