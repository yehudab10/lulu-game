"""A line out of a take: cut, cleaned, made as loud as talk, with a mouth to go with it."""
import sys,os,json; sys.path.insert(0,os.path.dirname(__file__)); from kit import *; import pyloudnorm as pl
from pyloudnorm import Meter
def kw(x):
    m=Meter(SR); y=x.copy()
    for k in m._filters.values(): y=k.apply_filter(y)
    return y
def loud(x):
    y=kw(x)**2; w=int(.1*SR); e=np.convolve(y,np.ones(w)/w,'valid')[::480]; e=e[e>1e-9]; l=-.691+10*np.log10(e); g=l[l>l.max()-14]; return -.691+10*np.log10(np.mean(10**((g+.691)/10)))
def env(x,hz=100):
    k=SR//hz; n=len(x)//k; return np.sqrt((x[:n*k].reshape(-1,k)**2).mean(1))
V=dict(a=(.12,dict(jaw=.52,lower=.1)),e=(.10,dict(jaw=.28,wide_=.35,lower=.12)),i=(.09,dict(jaw=.16,wide_=.55,upper=.1)),o=(.12,dict(jaw=.38,pucker=.62)),u=(.11,dict(jaw=.16,pucker=.9)),m=(.09,dict(press=1.25,jaw=-.10)),f=(.08,dict(lower=-.55,upper=.30,jaw=.02)),l=(.06,dict(jaw=.22,upper=.1)),s=(.06,dict(wide_=.28,jaw=.06,lower=.15,upper=.08)),r=(.06,dict(jaw=.14,pucker=.35)),t=(.05,dict(jaw=.10,upper=.05)),h=(.04,dict(jaw=.12)),T=(.07,dict(jaw=.12,upper=.08)))
# sounds, not letters: how each word of these lines is really said
SAID=dict(he="hi",offered="aferd",me="mi",i="ai",thought="Tot",about="ebaut",it="it",as_="es",as2="ez",long="long",a="e",heel="hil",then="Ten",the="Te",was="ues",finished="finist",know="nou",everybodys="efribadis",feet="fit",here="hir",oro="oro",look="luk",at="et",street="strit",and_="en",see="si",there="Ter",ill="ail",people="pipl",heard="hrd",how="hau")
M=dict(a='a',e='e',i='i',o='o',u='u',m='m',b='m',p='m',f='f',v='f',l='l',n='l',s='s',z='s',r='r',t='t',d='t',k='t',g='t',h='h',T='T')
def mouth(x,words,lead=.05):
    """words: [[word, from, to]] in the cut line → [[secs, moves], …]; the jaw opens as far as the voice is loud, and a little before it"""
    e=env(x); e=np.convolve(e,np.ones(5)/5,'same'); e/=np.percentile(e,97); L=[]; at=0.
    for w,a,b in words:
        a=max(a-lead,at); 
        if a>at: L.append([round(a-at,3),{}])
        k=''.join(c for c in w.lower() if c.isalpha()); s=SAID.get(k,SAID.get(k+'_',k)); d=np.array([V[M[c]][0] for c in s]); d=d/d.sum()*max(b-lead-a,.06)
        # lips that close need their time, or one never sees it
        for q,c in enumerate(s):
            if M[c] in 'mf' and d[q]<.075 and len(d)>1: r=.075-d[q]; k_=np.arange(len(d))!=q; d[k_]*=1-r/max(d[k_].sum(),1e-6) if d[k_].sum()>2*r else 1; d[q]+=r if d[k_].sum()>r else 0
        t=a
        for c,q in zip(s,d):
            i=int((t+lead)*100); j=max(i+1,int((t+lead+q)*100)); g=float(np.clip(e[i:j].mean() if i<len(e) else .3,.25,1.1)); mv={m:round(v*(.45+.6*g) if m in('jaw','wide_','pucker') else v,3) for m,v in V[M[c]][1].items()}; L.append([round(float(q),3),mv]); t+=q
        at=t
    return L
def line(take,a,b,db=0,target=-20,hp=75,i=.012,o=.09,de=0):
    x=load(take,a,b); x=bp(x,hp,None); 
    if de: x=x-de*bp(x,5200,None)
    x=fade(x,i,o); return x*10**((target+db-loud(x))/20)
