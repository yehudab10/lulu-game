import sys,json,re,numpy as np,soundfile as sf
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
p,out=sys.argv[1:3]; a,b=(float(v) for v in (sys.argv[3:5] or (0,1e9))); x,SR=sf.read(p+'.rest.wav'); b=min(b,len(x)/SR); x=x[int(a*SR):int(b*SR)]; ev=json.load(open(p+'.json')); fig,ax=plt.subplots(2,1,figsize=(15,7),sharex=True,height_ratios=[3,1.3])
ax[0].specgram(x+1e-9*np.random.randn(len(x)),2048,SR,noverlap=1024,vmin=-130,vmax=-50,xextent=(a,b),cmap='magma'); ax[0].set_yscale('log'); ax[0].set_ylim(50,11000); f=int(.1*SR); e=[10*np.log10((x[i:i+f]**2).mean()+1e-10) for i in range(0,len(x)-f,f)]; ax[1].plot(a+np.arange(len(e))*.1,e,lw=.8)
N=sorted({re.sub(r'-\d+$','',n) for t,n,*r in ev if n not in('VOICE','--','==')}); 
for t,n,*r in ev:
    if n in('VOICE','--','=='): 
        if n=='==' and a<=t<=b: ax[1].text(t,-18,r[0].split()[1] if len(r[0].split())>1 else '',fontsize=7,rotation=60)
        continue
    if a<=t<=b: k=N.index(re.sub(r'-\d+$','',n)); ax[1].plot([t+r[1]],[-62+k*2.2],'|',ms=5,color=f'C{k%10}')
for k,n in enumerate(N): ax[1].text(a,-62+k*2.2,n,fontsize=6,color=f'C{k%10}')
ax[1].set_ylim(-65,-12); plt.tight_layout(); plt.savefig(out,dpi=75)
