"""On the mountain: one blast before everybody bows; thousands bowing down and getting up.   python mount.py outdir"""
import common as Q; from common import *; from band import Score, note
def trumpet():       # two silver trumpets on one note, held, nearly together; the courts give it back
    s=Score(6.5,3)
    for d,m,db,p in((0,65,-9,-.15),(.035,65.06,-10,.15),(.02,60,-19,0)): s.add(note('trumpet',m,3.3,.95,1,attack=.03,release=.16),.05+d,db,p,.8)
    return norm(s.out(2.6,1.3,hi=5200).mean(1),-9)
def wave(up=False,n=3.4,seed=1):       # cloth, a thousand times, near first and then farther; under it knees and hands on stone
    r=np.random.default_rng(800+seed+up); o=np.zeros(int((n+1.5)*SR)); C=S['house'](); L=C['cloth-sit']+C['cloth-stand']+C['cloth-cloak'] if not up else C['cloth-stand']+C['cloth-move']
    for k in range(260):
        d=r.beta(1.6,1.2); x=L[int(r.integers(len(L)))]; x=bp(speed(x,r.uniform(.75,1.15)),160,4200-3300*d,1); i=int((.05+1.5*d+r.gamma(2.,.16))*SR); x=x/np.abs(x).max()*10**(-(4+20*d)/20)*r.uniform(.4,1); e=min(len(x),len(o)-i)
        if e>0: o[i:i+e]+=x[:e]
    for k in range(120 if not up else 50):
        d=r.beta(1.6,1.2); x=bp(thud(r.uniform(60,110),30,int(r.integers(9999))),50,700); i=int((.35+1.5*d+r.gamma(2.,.2))*SR); e=min(len(x),len(o)-i)
        if e>0: o[i:i+e]+=x[:e]/np.abs(x).max()*10**(-(8+18*d)/20)*r.uniform(.3,1)
    ir=street(6)[:,0]; o=o+fftconvolve(o,ir)[:len(o)]*.8; return norm(fade(o,.02,1.),-13 if not up else -15)
if __name__=='__main__':
    Q.files(sys.argv[1],{'trumpet':[trumpet()],'bow-down':[wave(False,seed=i) for i in(1,2)],'bow-up':[wave(True,seed=i) for i in(1,2)]})
