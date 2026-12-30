"""Chapter 4, 4.7: Mirel has to laugh, and then Lulu. Real people (both CC0, CREDITS.md), a machine cannot laugh.   python five-laughs.py folder-with-<number>.wav outdir"""
import sys,os; sys.dont_write_bytecode=True; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); src,out=sys.argv[1:3]; sys.argv=['x']
import importlib,numpy as np,soundfile as sf,librosa; V=importlib.import_module('five-voice'); SR=V.SR
def seg(f,a,b,p): x,_=librosa.load(f,sr=SR); x=x[int(a*SR):int(b*SR)]; return librosa.resample(x,orig_sr=SR,target_sr=int(SR/p)).astype(float)
def join(parts,gap):
    out=[]
    for p in parts:
        a,b=int(.004*SR),int(.03*SR); p[:a]*=np.linspace(0,1,a); p[-b:]*=np.linspace(1,0,b); out+=[p,np.zeros(int(gap*SR))]
    return np.concatenate(out[:-1])
m=seg(src+'/235101.wav',0,2.46,.94)
f=src+'/218308.wav'; l=join([seg(f,3.20,3.95,.93),seg(f,5.16,5.68,.93),seg(f,7.05,7.50,.93)*1.2],.09)
for n,x,lu in(('mirel',m,-20),('lulu',l,-21)):
    y=V.treat(x,'car',lu); sf.write(f'{out}/up-laugh-{n}.wav',y,SR); print(n,round(len(y)/SR,2),round(V.loud(y),1),round(abs(y).max(),2))
