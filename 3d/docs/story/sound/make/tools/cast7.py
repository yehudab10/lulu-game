# season 2's casting: how each trial take sounds, who else it sounds like. python cast7.py <folder with cast-*/> → <folder>/cast.json, emb.npz
import sys,glob,os,json,numpy as np,soundfile as sf,librosa; G=sys.argv[1]; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); sys.argv=['x']; from importlib import import_module; F=import_module('fun-say'); H=import_module('five-hear'); C=import_module('five-cast'); V=import_module('five-voice'); E=F.ear()
O={w:E(*sf.read(f'{M}/takes-five/say/{t}.flac')) for w,t in V.WHO.items() if w!='tape'}
Z=json.load(open(G+'/cast.json')) if os.path.exists(G+'/cast.json') else {}; B=dict(np.load(G+'/emb.npz')) if os.path.exists(G+'/emb.npz') else {}
for f in sorted(glob.glob(G+'/cast-*/*.wav')):
    n=os.path.basename(f)[:-4]; w=n.rsplit('_',1)[0]
    if n in Z: continue
    x,sr=sf.read(f); man=w[:-1] in('kaminer','winston','gus','guy'); r=H.hear(f,C.text(w).replace(' ... ',' '),low=man); e=E(x,sr); q=sorted(((round(float(e@v),2),k) for k,v in O.items()),reverse=True)
    y=librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000); g,v,_=librosa.pyin(y,fmin=60,fmax=500,sr=16000,hop_length=160); g=g[v] if v.any() else np.array([0]); r.pop('words',None)
    r.update(hz=int(np.median(g)),lo=int(np.percentile(g,10)),hi=int(np.percentile(g,90)),voiced=round(float(v.mean()),2),near=q[:4],f=f); Z[n]=r; B[n]=e; json.dump(Z,open(G+'/cast.json','w')); np.savez(G+'/emb.npz',**B)
    print(n.ljust(12),'%4.1fs ok %.2f %d Hz (%d-%d) pace %.1f uneven %.2f longest %.2f mos %s conv %.2f narr %.2f synth %.2f child %.2f w %.2f m %.2f'%(r['secs'],r['ok'],r['hz'],r['lo'],r['hi'],r['pace'],r['uneven'],r['longest'],r['mos'],r['conv'],r['narr'],r['synth'],r['child'],r['woman'],r['man']),q[:3],'|',r['heard'][:230],flush=True)
