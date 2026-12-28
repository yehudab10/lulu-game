"""Chapter 1's music: the story's old tune, from one string to many.   python music-egypt.py outdir [name …] [--keep]   (band.py; script/1-egypt-v2.md › Music and sounds)"""
import music as U; from music import *; P={}
G3_,Ab3,Bb3_=55,56,58
TB=[(C4,1.5),(F4,1),(G4,.5),(Ab4,3), (G4,2),(Eb4,1),(C4,3), (R,0)]; TA=[(C4,3),(F4,1),(Eb4,1),(C4,1), (Eb4,2),(Ab3,.5),(Bb3_,.5),(C4,3)]; TB=[n for n in TB if n[1]]      # 12 beats each, in threes
TUNE=TB+TA; N=sum(b for _,b in TUNE); assert N==24,N
def twice(fn,L,tail,seed,rt,wet,loud,hi=6000,**g):       # played two times the same; the second time is what one hears, with the ringing of the first in it
    s=Score(2*L+tail,seed,**g); st=s.r.bit_generator.state
    for t in(0,L): s.r.bit_generator.state=st; s.rr=0; fn(s,t+.03)
    return ringcut(s.out(rt,wet,hi=hi,loudness=loud),L)
LOW={0:(36,C3),3:(41,C3),6:(43,55),9:(36,C3),12:(41,C3),15:(36,C3),18:(44,56),21:(36,C3)}      # the ground, one for each bar of three
def quick():       # one string, small and quick: a morning with a lamb in the house. Twice through, the second time with little notes in between
    b=.46; L=4*N*b+6*b
    def f_(s,t):
        s.line('guitar',TUNE,t,b,-5,0,.3,.72,hold=1.5); T=[]
        for m,q in TUNE: T+=[(m,q)] if q<1.5 or m is None else [(m,q-.5),(m+(2 if m!=Eb4 else 2),.25),(m,.25)]
        s.line('guitar',T,t+N*b,b,-5,0,.3,.72,hold=1.4)
        for r_ in(0,N,2*N,3*N+6):
            for u,(a,_) in LOW.items(): s.play('guitar',a+12,t+(r_+u)*b,2.4*b,-13 if r_!=2*N else -8,-.2,.3,.45 if r_!=2*N else .6)
        s.line('guitar',[(R,3),(Ab4,.5),(G4,.5),(Eb4,2),(R,3),(G4,.5),(Eb4,.5),(C4,2),(R,3),(Eb4,.5),(F4,.5),(G4,2),(R,6)],t+2*N*b,b,-8,.05,.35,.6,hold=1.5)      # a bit of it, answered by the low string; then a breath; then an octave higher
        s.line('guitar',TB,t+(3*N+6)*b,b,-7,0,.3,.68,hold=1.5,shift=12); s.line('guitar',TA,t+(3*N+18)*b,b,-5,0,.3,.72,hold=1.5)
    return twice(f_,L,5,21,1.0,.7,-21)
P['music-morning']=quick
def slow():        # the same, slower, and only the bare tune
    b=.82
    def f_(s,t):
        s.line('guitar',TUNE,t,b,-6,0,.45,.62,hold=1.9,release=.9); s.line('guitar',[(R,3),(C4,1.5),(F4,1),(G4,.5),(Eb4,6),(R,3)],t+N*b,b,-8,0,.5,.55,hold=1.9,release=1.); s.line('guitar',[(48,6),(53,6),(51,3)],t+N*b,b,-11,-.2,.5,.5,hold=1.6,release=1.); s.line('guitar',TA,t+(N+15)*b,b,-6,0,.45,.6,hold=1.9,release=.9)
    return twice(f_,(N+15+12+3)*b,6,22,1.8,.9,-22)
P['music-straw']=slow
def street_():     # with a hand drum, nearly cheerful
    b=.44; L=4*N*b
    def f_(s,t):
        for k in range(int(4*N/3)):
            for q,v in((0,1.),(1,.42),(1.5,.35),(2,.7)): s.play('frame',60 if v>.6 else 63,t+(3*k+q)*b,.3,-12,.3,.3,v)
            a,c=LOW[(3*k)%24]; s.play('cello-pizz',a,t+3*k*b,1.6*b,-7,.15,.3,.75); strum(s,(c,c+7 if c!=56 else c+7),t+(3*k+2)*b,.7*b,-17,.45)
        s.line('guitar',TUNE,t,b,-5,-.05,.3,.85,hold=1.2); s.line('guitar',TUNE,t+N*b,b,-7,-.05,.3,.8,hold=1.2); s.line('recorder',TUNE,t+N*b,b,-11,.2,.4,.75,shift=12,hold=.92); s.line('viola-pizz',[(C5,1),(C5,1),(G4,1),(C5,1),(Ab4,1),(F4,1),(Bb4,1),(G4,1),(Eb4,1),(C5,3),(C5,1),(C5,1),(G4,1),(Ab4,1),(F4,1),(Ab4,1),(Eb4,1),(Ab4,1),(Bb4,1),(C5,3)],t+2*N*b,b,-9,.35,.35,.7); s.line('guitar',TUNE,t+3*N*b,b,-6,-.05,.3,.85,hold=1.2); s.line('recorder',[(C5,3),(Ab4,3),(G4,3),(G4,3),(C5,3),(F4,3),(Ab4,1.5),(Bb4,1.5),(C5,3)],t+3*N*b,b,-13,.2,.45,.6,shift=12,hold=.95)
    return twice(f_,L,5,23,1.1,.8,-20,frame=6,cello_pizz=5,recorder=4)
P['music-street-egypt']=street_
def low():         # one low note under a story: a cello that doesn't go anywhere, and once in a while the fifth
    L=32.
    def f_(s,t):
        for i in range(4): s.play('cello',36,t+i*8,9.6,-9,-.1,.6,.4,attack=2.2,release=1.8)
        s.play('cello',43,t+9,8,-17,.2,.6,.35,attack=2.5,release=2.); s.play('cello',44,t+25,5.5,-18,.2,.6,.35,attack=2.,release=2.)
    return twice(f_,L,6,24,2.4,.9,-25,hi=3000)
P['music-low']=low
def night():       # under Grandpa's story: one string, very slow
    b=1.35; return twice(lambda s,t:s.line('guitar',TUNE,t,b,-6,0,.55,.5,hold=2.6,release=1.6),N*b,8,25,2.2,.9,-24,hi=4000)
P['music-night']=night
def heart():       # a drum like a heart, no tune
    b=.86; L=24*b
    def f_(s,t):
        for k in range(24): s.play('frame',56,t+k*b,.5,-8,0,.4,.9 if k%8 else 1.); s.play('frame',57,t+k*b+.27,.5,-14,0,.4,.6); 
        for k in(0,8,16): s.play('timp-roll',36,t+k*b,1.6,-31,0,.6,.4,attack=.5,release=.8)
    return twice(f_,L,4,26,1.5,.7,-24,hi=2500)
P['music-heart']=heart
def out_():        # outside: the whole of it for the first time, and then wide. The opening plays once: loop [from, to] is printed
    b=.78; L=2*N*b; I=N*b; s=Score(I+2*L+9,27,cello=-1,viola=0,frame=5,cello_pizz=4,recorder=3,flute=1)
    s.line('guitar',TUNE,.03,b,-4,0,.4,.8,hold=1.6)
    for u,(a,_) in LOW.items():
        if u>=12: s.play('cello',a if a>40 else a+12,.03+u*b,3.2*b,-17,-.2,.5,.4,attack=.8,release=.8)
    st=s.r.bit_generator.state
    for z in(0,1):
        s.r.bit_generator.state=st; s.rr=0; t=I+.03+z*L
        for r_ in(0,N):
            for u,(a,c) in LOW.items():
                q=t+(r_+u)*b; third={36:63,41:56+12-12,43:58,44:60}[a]; s.play('cello',a,q,3.4*b,-9,-.3,.55,.7,attack=.18,release=.7); s.play('cello',c,q,3.4*b,-12,-.1,.55,.6,attack=.2,release=.7); s.play('viola',third if third>=57 else third+12,q,3.4*b,-13,.3,.55,.6,attack=.25,release=.7)
                for j,v in((0,1.),(1.5,.4),(2,.65)): s.play('frame',60 if v>.6 else 62,q+j*b,.3,-13,.3,.35,v)
                roll(s,(a+12,c+12,third+12),q,-15,.5,.05,2.4)
            s.line('guitar',TUNE,t+r_*b,b,-6,-.05,.35,.9,hold=1.4)
        s.line('viola',TUNE,t,b,-10,.25,.5,.7,shift=0,hold=1.02,attack=.12,release=.35); s.line('viola',TUNE,t+N*b,b,-9,.25,.5,.8,shift=12,hold=1.02,attack=.12,release=.35); s.line('flute',TUNE,t+N*b,b,-12,.1,.5,.7,shift=12,hold=.98,attack=.05,release=.3); s.line('trumpet',[(R,3),(G3_,1),(C4,5),(R,3),(R,6),(Ab3,1),(Bb3_,1),(C4,4)],t+N*b,b,-19,.4,.7,.5,attack=.06,release=.4)
    lo=I+4*b; print('music-out loop [%.2f, %.2f]'%(lo,lo+L+1.5)); return s.out(2.2,1.,loudness=-20)[:int((lo+L+1.5+.2)*SR)]
P['music-out']=out_
def alone():       # the whistle: only the string is left
    b=.95; return twice(lambda s,t:(s.line('guitar',TUNE,t,b,-6,0,.5,.66,hold=2.,release=1.2),[s.play('guitar',a+12 if a<41 else a,t+u*b,4,-15,-.2,.5,.4) for u,(a,_) in LOW.items() if u%6==0]),N*b,7,28,2.,.9,-22)
P['music-last']=alone
if __name__=='__main__':
    import subprocess; U.subprocess=subprocess
    for k in [a for a in sys.argv[2:] if a!='--keep'] or list(P): U.save(sys.argv[1],k,P[k]())
