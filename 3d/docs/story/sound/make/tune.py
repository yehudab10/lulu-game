"""The story's tune for home: our plucked string, and under it a second, lower one that only marks where it stands. Computed, no recording.   python tune.py out.wav"""
import sys; from egypt import *
def two(q=.66,seed=7):
    r=np.random.default_rng(seed); o=[]; t=.1
    A=[(C4,3,48),(F4,1,0),(Eb,1,0),(C4,3,48),(Eb,3,56),(A3,1,0),(B3,1,58),(C4,4,48)]; B=[(C4,1.5,48),(F4,1,53),(G4,1,0),(Ab,3.5,56),(G4,2,51),(Eb,2,55),(C4,5,48)]
    for i,(m,b,low) in enumerate(A+B):
        o.append((pluck(m-4,min(b*q+1.6,4.5),-13+r.uniform(-1.5,1),i),t,0))
        if low: o.append((pluck(low-4,min(b*q+2.6,5),-19,40+i),t+.012,0))
        t+=b*q*r.uniform(.98,1.05)+(.35 if i==len(A)-1 else 0)
    x=at(t+2.6,*o); ir=room(.45,5,3200,17,.5)[:,0]; return peak(x+fftconvolve(x,ir)[:len(x)]*.35,-9)
if __name__=='__main__': sf.write(sys.argv[1],two(),SR,subtype='PCM_16'); print(len(two())/SR)
