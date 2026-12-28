"""Chapter 2's music.   python music.py outdir [name …] [--keep]   Every theme is one family: C F G A, rising. The family has it dancing, the mountain has it large; when the mountain burns the A sinks to A flat and the E to E flat, and that is the story's old tune (EGYPT.md)."""
from band import *
C3,D3,E3,F3,G3,A3,Bb3,C4,D4,Eb4,E4,F4,G4,Ab4,A4,Bb4,C5,D5,E5,F5,G5,A5,Bb5,C6=48,50,52,53,55,57,58,60,62,63,64,65,67,68,69,70,72,74,76,77,79,81,82,84; F2,G2,A2,Bb2,C2,D2=41,43,45,46,36,38; R=None; P={}
def strum(s,ch,t,beat,db,vel=.5,inst='guitar',pan=-.25,up=False):
    for i,m in enumerate(ch[::-1] if up else ch): s.play(inst,m,t+i*.016,beat,db,pan,.3,vel*(1-.06*i),loose=.004)
def oom(s,t0,beat,prog,db_b=-9,db_c=-14,from_=0,pizz=True,drum=0,seed=2):      # bass and the after-beat, 4 to the bar; drum 0..2
    r=np.random.default_rng(seed)
    for i,(b,b2,ch) in enumerate(prog):
        t=t0+i*4*beat
        if pizz: s.play('cello-pizz',b,t,beat*1.5,db_b,.15,.3,.8); s.play('cello-pizz',b2,t+2*beat,beat*1.5,db_b-1.5,.15,.3,.7)
        for q in(1,3): strum(s,ch,t+q*beat,beat*.7,db_c,.5+.08*(q==1))
        if drum:
            for q,v in((0,1.),(1.5,.45),(2,.8),(3,.5),(3.5,.35)):
                if q in(1.5,3.5) and drum<2 and r.uniform()<.5: continue
                s.play('frame',60 if v>.6 else 63,t+q*beat,.3,-17,.35,.35,v)
            if drum>1:
                for q in(1,3): s.play('tamb',60,t+q*beat,.2,-27,.45,.4,.6)
F_=(F3,A3,C4); Cc=(E3,G3,C4); Bb_=(F3,Bb3,D4); Dm=(F3,A3,D4); Gm=(G3,Bb3,D4)
FAM_A=[(C4,1),(F4,1),(G4,.5),(A4,1.5), (G4,.5),(F4,.5),(E4,1),(C4,2), (F4,1),(A4,1),(Bb4,.5),(A4,.5),(G4,1), (F4,1),(D4,.5),(E4,.5),(C4,2)]
FAM_A2=[(C4,1),(F4,1),(G4,.5),(A4,1.5), (G4,.5),(A4,.5),(Bb4,1),(C5,2), (D5,1),(C5,.5),(Bb4,.5),(A4,1),(G4,1), (F4,1.5),(E4,.5),(F4,2)]
FAM_B=[(A4,1),(C5,1),(C5,.5),(Bb4,.5),(A4,1), (G4,1),(Bb4,1),(Bb4,.5),(A4,.5),(G4,1), (F4,1),(A4,1),(G4,.5),(F4,.5),(E4,1), (D4,1),(R,3)]
CH_A=[(F2,C3,F_),(C3,G2,Cc),(Bb2,F2,Bb_),(C3,G2,Cc)]; CH_A2=[(F2,C3,F_),(C3,E3,Cc),(Bb2,D3,Bb_),(C3,F2,F_)]; CH_B=[(F2,A2,F_),(G2,C3,Gm),(D2+12,A2,Dm),(G2,G2,Gm)]
def family(full=False):
    b=60/106; s=Score(39.6,3,cello_pizz=7.5,recorder=5,frame=7,tamb=10,bassoon=10,viola_pizz=4,guitar=-1); t=.25; bar=4*b
    oom(s,t,b,CH_A,-10,-15); s.line('guitar',FAM_A,t,b,-4,-.05,.3,.85)                                   # one instrument, at the counter
    t+=4*bar; oom(s,t,b,CH_A2,-9,-15,drum=1); s.line('guitar',FAM_A2,t,b,-7,-.05,.3,.8); s.line('recorder',FAM_A2,t,b,-13,.2,.4,.75,shift=12,hold=.9)
    t+=4*bar; oom(s,t,b,CH_B[:3],-9,-15,drum=2); s.line('recorder',FAM_B,t,b,-10,.2,.4,.85,shift=12,hold=.88); s.line('viola-pizz',[(C5,2),(A4,2),(Bb4,2),(G4,2),(A4,2),(F4,2)],t,b,-15,.4,.35,.6)
    u=t+3*bar; s.play('cello-pizz',43,u,b,-8,.15,.3,.85); strum(s,Gm,u+b,b*.6,-14,.5)                    # everybody waits. Father comes in late, and too low
    s.line('bassoon',[(R,2.35),(C3,.45),(C3,.35),(E3,.6)],u,b,-13,.1,.3,.8,hold=.8,loose=.02)
    t+=4*bar; oom(s,t,b,CH_A2,-8,-14,drum=2); s.line('guitar',FAM_A2,t,b,-6,-.05,.3,.9); s.line('recorder',FAM_A2,t,b,-11.5,.2,.4,.85,shift=12,hold=.9); s.line('harp',[(F4,.5),(A4,.5),(C5,.5),(F5,2.5), (E4,.5),(G4,.5),(C5,.5),(E5,2.5), (Bb3,.5),(F4,.5),(Bb4,.5),(D5,2.5), (C4,1),(G4,1),((F4,A4,C5,F5),2)],t,b,-14,-.45,.45,.6)
    return s.out(1.1,.9,loudness=-19)
P['family']=family
def ring(o,L,seam=1.5):       # goes round: what rings on after the end belongs to the beginning; then the first seconds once more, for the engine to lay over
    n=int(L*SR); y=o[:n].copy(); t=o[n:]; 
    while len(t): m=min(n,len(t)); y[:m]+=t[:m]; t=t[m:]
    return np.concatenate([y,y[:int(seam*SR)]])
def family_loop():     # 32 bars, 72 seconds, in F
    b=60/106; bar=4*b; L=32*bar; s=Score(L+6,3,cello_pizz=7.5,recorder=5,frame=7,tamb=10,bassoon=10,viola_pizz=4,guitar=-1); t=.02
    def late(u):
        s.play('cello-pizz',43,u,b,-8,.15,.3,.85); strum(s,Gm,u+b,b*.6,-14,.5); s.line('bassoon',[(R,2.35),(C3,.45),(C3,.35),(E3,.6)],u,b,-13,.1,.3,.8,hold=.8,loose=.02)
    oom(s,t,b,CH_A,-10,-15,drum=1); s.line('guitar',FAM_A,t,b,-4,-.05,.3,.85); t+=4*bar
    oom(s,t,b,CH_A2,-9,-15,drum=1,seed=4); s.line('guitar',FAM_A2,t,b,-7,-.05,.3,.8); s.line('recorder',FAM_A2,t,b,-13,.2,.4,.75,shift=12,hold=.9); t+=4*bar
    oom(s,t,b,CH_B[:3],-9,-15,drum=2,seed=5); s.line('recorder',FAM_B,t,b,-10,.2,.4,.85,shift=12,hold=.88); s.line('viola-pizz',[(C5,2),(A4,2),(Bb4,2),(G4,2),(A4,2),(F4,2)],t,b,-15,.4,.35,.6); late(t+3*bar); t+=4*bar
    H=[(F4,.5),(A4,.5),(C5,.5),(F5,2.5), (E4,.5),(G4,.5),(C5,.5),(E5,2.5), (Bb3,.5),(F4,.5),(Bb4,.5),(D5,2.5), (C4,1),(G4,1),((F4,A4,C5,F5),2)]
    oom(s,t,b,CH_A2,-8,-14,drum=2,seed=6); s.line('guitar',FAM_A2,t,b,-6,-.05,.3,.9); s.line('recorder',FAM_A2,t,b,-11.5,.2,.4,.85,shift=12,hold=.9); s.line('harp',H,t,b,-14,-.45,.45,.6); t+=4*bar
    # the shop empties for a moment: the harp has it, slower in the bass, the low strings hum along
    for i,(q,ch) in enumerate(((F2,F_),(C3,Cc),(Bb2,Bb_),(C3,Cc))): s.play('cello-pizz',q,t+i*bar,b*3,-11,.15,.35,.7); s.play('viola',ch[2],t+i*bar,bar*.98,-19,.35,.5,.45,attack=.35,release=.5); s.play('cello',ch[0],t+i*bar,bar*.98,-19,-.3,.5,.45,attack=.35,release=.5)
    s.line('harp',FAM_A,t,b,-9,-.3,.45,.7,shift=12); t+=4*bar
    oom(s,t,b,CH_A2,-10,-16,drum=1,seed=7); s.line('harp',FAM_A2,t,b,-10,-.3,.45,.7,shift=12); s.line('guitar',[(A3,2),(C4,2),(Bb3,2),(G3,2),(Bb3,2),(D4,2),(C4,2),(A3,2)],t,b,-10,-.05,.3,.65); t+=4*bar
    oom(s,t,b,CH_B[:3],-9,-14,drum=2,seed=8); s.line('guitar',FAM_B,t,b,-6,-.05,.3,.9); s.line('recorder',[(F4,2),(A4,2),(D5,1),(C5,1),(Bb4,2),(A4,2),(C5,2)],t,b,-14,.2,.4,.65,shift=12,hold=.95); late(t+3*bar); t+=4*bar
    oom(s,t,b,CH_A2,-8,-14,drum=2,seed=9); s.line('guitar',FAM_A2,t,b,-6,-.05,.3,.9); s.line('recorder',FAM_A2,t,b,-11.5,.2,.4,.85,shift=12,hold=.9); s.line('harp',H,t,b,-14,-.45,.45,.6); t+=4*bar
    return ring(s.out(1.1,.9,loudness=-20),L)
P['music-family']=family_loop
def roll(s,ch,t,db,vel=.6,gap=.055,secs=5,pan=-.35):
    for i,m in enumerate(ch): s.play('harp',m,t+i*gap,secs,db,pan+.05*i,.55,vel*(.85+.03*i),loose=.004)
def pad(s,ch,t,secs,db,vel=.5,wet=.6,att=.9,parts=(('cello',0),('viola',12))):
    for i,m in enumerate(ch): inst='cello' if m<57 else 'viola'; s.play(inst,m,t,secs,db-(0 if i==0 else 1.5),(-.3 if inst=='cello' else .3)+.08*i,wet,vel,attack=att,release=1.3)
def intro(s):
    # still blue: the ground, a harp, one drum very far off
    pad(s,(F2,C3),0.1,8.4,-13,.40,att=2.2)
    for t,ch in((.8,(F2,C3,F3,C4)),(4.3,(F2,C3,G3,C4,F4))): roll(s,ch,t,-9,.5,.12)
    s.play('timp-roll',41,4.9,3.2,-24,0,.6,.35,attack=1.5,release=.8)
    # the light runs along it: a flute has the rising notes, and everybody waits for it
    s.line('flute',[(C5,1.5),(F5,1.5),(G5,1),(A5,3.6)],6.2,1.,-9.5,.12,.6,.7,hold=.99,attack=.05,release=.35)
    pad(s,(F2,C3,A3),8.3,4.2,-12.5,.5); roll(s,(F3,A3,C4,F4,A4),8.7,-10,.55,.07)
    s.line('flute',[(G5,1),(F5,1),(E5,1.4),(C5,2.2)],13.8,1.,-9.5,.12,.6,.7,hold=.99,attack=.05,release=.4)
    pad(s,(Bb2,F3,D4),12.5,2.8,-12,.55,att=.6); roll(s,(Bb2,F3,Bb3,D4,F4),13.8,-10,.55,.07); pad(s,(C3,G3,E4),15.2,4.2,-11.5,.6,att=.6); roll(s,(C3,G3,C4,E4,G4),15.8,-9,.6,.07)
    # …the breath is held
    s.add(note('cymbal',60,6,.9)[:int(5*SR)],15.0,-23,.1,.6)
    s.play('timp-roll',36,17.2,2.3,-15,0,.55,.7,attack=1.6,release=.12)
def full(s,T):
    B=1.02; s.play('timpani',41,T,3,-9,0,.55,1.); s.add(note('crash',60,6,.8),T,-19,0,.6); roll(s,(F2,C3,F3,A3,C4,F4,A4,C5),T,-8,.85,.035,6)
    pad(s,(29,F2,C3,A3,F4),T,5.2,-10,.85,att=.08)
    s.line('trumpet',[(C4,.75),(C4,.25),(F4,1),(G4,1),(A4,3)],T-B*1.0,B,-10.5,.22,.6,.8,hold=.97,attack=.03,release=.25); s.line('trumpet',[(R,1),(C4,1),(E4,1),(F4,3)],T-B,B,-13.5,.35,.6,.75,hold=.97,attack=.03,release=.25)
    s.line('flute',[(R,1),(F5,1),(G5,1),(A5,3)],T-B,B,-12,-.1,.6,.8,attack=.04)
    t=T+5*B; pad(s,(Bb2,F3,D4,Bb4),t,4.2,-10,.8,att=.25); roll(s,(Bb2,F3,Bb3,D4,F4,Bb4),t,-9,.75,.04); s.play('timpani',34,t,2.5,-12,0,.5,.8); s.line('trumpet',[(D5,2),(C5,1),(Bb4,1)],t,B,-11,.22,.6,.8,hold=.98,attack=.03); s.line('horn',[(F3,2),(G3,2)],t,B,-13,-.3,.6,.7,attack=.1); s.line('flute',[(D5+12-12,2),(C5,1),(Bb4,1)],t,B,-13,-.1,.6,.7,attack=.04)
    t+=4*B; pad(s,(C3,G3,E4,C5),t,4.2,-10,.8,att=.25); roll(s,(C3,G3,C4,E4,G4,C5),t,-9,.75,.04); s.play('timpani',36,t,2.5,-12,0,.5,.8); s.line('trumpet',[(A4,1.5),(G4,.5),(G4,2)],t,B,-11,.22,.6,.78,hold=.98,attack=.03); s.line('flute',[(C5,1.5),(E5,.5),(G5,2)],t,B,-13,-.1,.6,.7,attack=.04)
    t+=4*B; pad(s,(29,F2,C3,A3,F4),t,6.2,-10.5,.8,att=.25); roll(s,(F2,C3,F3,A3,C4,F4,A4,C5,F5),t,-8.5,.75,.06,7); s.play('timpani',41,t,3,-11,0,.55,.85); s.line('trumpet',[(F4,4.6)],t,B,-12,.22,.6,.7,attack=.05,release=1.2); s.line('flute',[(A5,5.2)],t,B,-13,-.1,.6,.6,attack=.1,release=1.4)
def mountain():
    s=Score(43.5,4,trumpet=6,timpani=8,cello=-3,viola=-2,horn=6,flute=2,harp=1); intro(s); full(s,20.35)
    return s.out(3.2,1.25,hi=7000,loudness=-18)
P['mountain']=mountain
def mountain_loop():     # as the sample, and then it stays, wide and quieter, going round: loop [from, to] is printed
    B=1.02; s=Score(132,4,trumpet=6,timpani=8,cello=-3,viola=-2,horn=6,flute=2,harp=1); intro(s)
    T=20.35; full(s,T); a=T+13*B+5.4; 
    def round_(t):     # 32 slow beats: harp and low strings; the flute, then the horn, then both; the trumpets only far away
        for i,(bass,ch,ro) in enumerate((((F2),(F2,C3,A3),(F3,A3,C4,F4)),((D2+12-12),(D2,A2,F3),(D3,A3,D4,F4)),((Bb2-12),(34,F2,D3),(Bb2,F3,Bb3,D4)),((C2),(C2,G2,E3),(C3,G3,C4,E4)))*2):
            u=t+i*4*B; pad(s,ch,u,4.6*B,-14,.55,att=.8); roll(s,ro,u+.02,-11,.6,.10,5); roll(s,ro[1:]+(ro[1]+12,),u+2*B,-14,.5,.12,4,pan=.25)
        s.line('flute',[(C5,1.5),(F5,1.5),(G5,1),(A5,4), (F5,1),(G5,1),(F5,1),(D5,3),(E5,2)],t,B,-13,.12,.65,.6,hold=.99,attack=.06,release=.4)
        s.line('horn',[(F3,2),(G3,2),(A3,4),(F3,2),(D3+12-12,2),(G3,2),(E3,2)],t+16*B,B,-15,-.3,.65,.6,hold=.99,attack=.12,release=.5); s.line('flute',[(R,8),(A5,1.5),(G5,.5),(F5,2),(E5,2),(C5,2)],t+16*B,B,-15,.12,.65,.55,hold=.99,attack=.06,release=.4)
        s.line('trumpet',[(R,4),(C4,.75),(C4,.25),(F4,3)],t+16*B,B,-27,.6,1.2,.45,attack=.05,release=.5)
    L=32*B; st=s.r.bit_generator.state; q=s.rr; round_(a); s.r.bit_generator.state=st; s.rr=q; round_(a+L); lo=a+9*B; hi=lo+L; print('music-mountain loop [%.2f, %.2f]'%(lo,hi+1.5)); return s.out(3.2,1.25,hi=7000,loudness=-20)[:int((hi+1.5+.2)*SR)]
P['music-mountain']=mountain_loop
def fire():      # the mountain's theme with two notes sunk (A flat, E flat), very low and slow: mostly the one long note under it. Goes round, 64 seconds
    B=2.0; L=32*B; s=Score(L*2+12,5,cello=2,horn=3,timpani=6)
    def once(t):
        for i,(ch,db) in enumerate((((29,36),-9),((29,36),-9),((29,36,44),-10),((29,36),-9),((25,32,41),-10),((29,36),-9),((34,41),-10),((29,36),-9))): pad(s,ch,t+i*4*B,4.7*B,db,.45,att=2.2,wet=.7)
        s.line('cello',[(C3,2),(F3,2),(G3,2),(Ab4-12,6),(R,4)],t+2*B,B,-11,-.15,.7,.5,hold=1.02,attack=.5,release=1.2)
        s.line('horn',[(Ab4-12,3),(G3,2),(Eb4-12,3),(C3,6)],t+17*B,B,-15,.2,.9,.4,hold=1.0,attack=.6,release=1.4)
        for q in(0,16): s.play('timp-roll',36,t+q*B+.3,5.5,-30,0,.8,.35,attack=2.5,release=2.)
        s.play('harp',Eb4,t+12*B,5,-21,-.4,.9,.35); s.play('harp',C4,t+13*B,5,-22,-.4,.9,.35)
    st=s.r.bit_generator.state; q=s.rr; once(0); s.r.bit_generator.state=st; s.rr=q; once(L); o=s.out(4.2,1.2,hi=3500,loudness=-22); a=int(8*SR); return o[a:a+int((L+1.5)*SR)]
P['music-fire']=fire
FSLOW=[(C4,2),(F4,2),(G4,1),(A4,4),(R,1), (G4,1),(F4,1),(E4,2),(C4,4),(R,2), (F4,2),(A4,2),(Bb4,1),(A4,1),(G4,3),(R,1), (F4,2),(D4,1),(E4,1),(C4,5),(R,3)]
def family_slow():      # one string, so slow that one hardly knows it. 42 beats at 1.15 s
    b=1.15; n=sum(q for _,q in FSLOW); L=n*b; s=Score(L*2+8,6)
    for t in(0,L): r0=s.r.bit_generator.state if t==0 else r0; s.r.bit_generator.state=r0; s.rr=0; s.line('guitar',FSLOW,t+.4,b,-6,0,.55,.62,hold=2.2,release=1.5)
    o=s.out(2.4,1.,loudness=-23); return ringcut(o,L)
def ringcut(o,L,seam=1.5): a=int(L*SR); y=np.concatenate([o[a:2*a],o[a:a+int(seam*SR)]]); return y      # the second round: what rings on from the first is in it
P['music-family-slow']=family_slow
def dawn():      # the field: the family's tune on one low flute, a lyre under it now and then
    b=.92; n=sum(q for _,q in FSLOW); L=n*b; s=Score(L*2+8,7,flute=0)
    for t in(0,L):
        r0=s.r.bit_generator.state if t==0 else r0; s.r.bit_generator.state=r0; s.rr=0; s.line('flute',FSLOW,t+.4,b,-8,.1,.6,.55,hold=.97,attack=.07,release=.45); u=0
        for ch in((F2+12,C4),(C3,G3),(F3-12+12,C4),(C3,G3)): s.play('guitar',ch[0],t+.4+u*b,5,-13,-.25,.5,.45); s.play('guitar',ch[1],t+.4+(u+.12)*b,5,-15,-.25,.5,.4); u+=n/4
    return ringcut(s.out(2.0,1.,loudness=-21),L)
P['music-dawn']=dawn
IDS['cymbal']=[['375537',60]]; IDS['crash']=[['x',60]]
_g=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'band-cym.json'))) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'band-cym.json')) else {}; IDS.update(_g)
def save(d,k,x):
    os.makedirs(d,exist_ok=True); w=f'{d}/{k}.wav'; sf.write(w,np.clip(x,-1,1),SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ar','44100','-b:a','96k' if k.startswith('music-') else '160k',f'{d}/{k}.mp3'],check=True); print(k,'%.1f s peak %.1f LUFS %.1f'%(len(x)/SR,20*np.log10(np.abs(x).max()),pl.Meter(SR).integrated_loudness(x))); '--keep' in sys.argv or os.remove(w)
if __name__=='__main__':
    import subprocess
    for k in [a for a in sys.argv[2:] if a!='--keep'] or list(P): save(sys.argv[1],k,P[k]())
