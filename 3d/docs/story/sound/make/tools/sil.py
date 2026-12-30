import sys,soundfile as sf,numpy as np
for f in sys.argv[1:]:
    x,sr=sf.read(f); n=int(.02*sr); e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]); q=e<e.max()*.025; o=[];s=None
    for i,v in enumerate(list(q)+[False]):
        if v and s is None: s=i
        if not v and s is not None:
            if i-s>=8: o.append(f'{s*.02:.2f}-{i*.02:.2f}')
            s=None
    print(f.split('/')[-1],round(len(x)/sr,2),' '.join(o))
