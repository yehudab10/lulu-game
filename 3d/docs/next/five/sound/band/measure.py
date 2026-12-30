import glob,os,sys,json,re,numpy as np,soundfile as sf,librosa,warnings; warnings.filterwarnings('ignore')
PER=['drums']; o={}
skip={"caj","fd",'clap','tamb','clash','hat','susc','bd','bd2','sn','sn1','wood','fall'}
def load(f): x,r=sf.read(f,always_2d=True); return x.mean(1),r
def pit(y,m0):
    n=len(y); 
    if n<900: return None
    w=np.hanning(n); X=np.fft.rfft(y*w,4*n); ac=np.fft.irfft(np.abs(X)**2)[:n]; aw=np.fft.irfft(np.abs(np.fft.rfft(w,4*n))**2)[:n]; ac=ac/(aw+1e-9*aw[0]); ac/=ac[0]; c=[]
    for oc in (-12,0,12,24):
        f=440*2**((m0+oc-69)/12)
        if f<26 or f>4500: continue
        a,b=int(32000/(f*2**(1.2/12))),int(32000/(f*2**(-1.2/12)))+2
        if b>=n*.6: continue
        k=a+int(np.argmax(ac[a:b])); v=ac[k]; d=.5*(ac[k-1]-ac[k+1])/(ac[k-1]-2*ac[k]+ac[k+1]+1e-12); c.append((v,oc,69+12*np.log2(32000/(k+d)/440)))
    if not c: return None
    mx=max(t[0] for t in c); return round(max((t for t in c if t[0]>.90*mx),key=lambda t:t[1])[2],2)
D={d:sorted(glob.glob(f'inst/{d}/*.wav')) for d in sorted(os.listdir('inst'))}; D['acc']=sorted(glob.glob('acc/*.flac'))
for k,L in D.items():
    if not L: continue
    row=[]
    for f in L:
        x,r=load(f); a=np.abs(x); pk=a.max(); on=int(np.argmax(a>pk*.05)); e=np.convolve(x*x,np.ones(int(.02*r))/int(.02*r),'same')**.5; at=int(np.argmax(e>e.max()*.5))-on
        q=dict(f=f,sr=r,s=round(len(x)/r,2),on=round(on/r,3),att=round(at/r,3),rms=round(20*np.log10(e.max()+1e-9),1))
        if k not in skip:
            n=re.search(r'([A-G][#b]?)(-?\d)(?:\D|$)',re.sub('HN ','',os.path.basename(f)).replace('Player_vl','')) 
            y=librosa.resample(x[on+int(.06*r):on+int(1.0*r)],orig_sr=r,target_sr=16000); N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}; nm=n.group(1); m0=N[nm[0]]+(1 if '#' in nm else -1 if 'b' in nm else 0)+12*(int(n.group(2))+1); q['name']=m0
            y=librosa.resample(x[on+int(.08*r):on+int(.9*r)],orig_sr=r,target_sr=32000); q['midi']=pit(y,m0)
        row.append(q)
    o[k]=row; print(k,len(row),[(t.get('name'),t.get('midi')) for t in row][:9],'att',[t['att'] for t in row][:5],'s',[t['s'] for t in row][:5],flush=True)
json.dump(o,open('bank.json','w'))
