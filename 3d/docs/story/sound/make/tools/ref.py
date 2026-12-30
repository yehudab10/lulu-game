import soundfile as sf,numpy as np,json
D=json.load(open('takes/fun/fun.json'))
def cut(src,name,parts,text,gap=.35):
    x,sr=sf.read(src); o=[]
    for a,b in parts:
        y=x[int(a*sr):int(b*sr)].copy(); n=int(.01*sr); y[:n]*=np.linspace(0,1,n); y[-n:]*=np.linspace(1,0,n); o+=[y,np.zeros(int(gap*sr))]
    y=np.concatenate(o[:-1]); sf.write(f'takes/fun/{name}.wav',y,sr); D[name]=text; print(name,len(y)/sr)
cut('takes/five/dinac_2.wav','d5c',[(0,1.95),(2.5,5.75),(6.35,8.2),(8.45,10.1),(10.65,12.1)],"It goes around. Look. It's a bagel. It's a bagel, Lulu. But who puts them? I don't think it's the city. Can I have your earrings?")
cut('takes/five/bubbec_3.wav','b5c',[(0,2.95),(3.4,4.95),(5.35,6.95),(12.85,15.3)],"Did I tell you about Mrs. Gahnz at my wedding? I'm standing there in the dress. She comes over with her plate. It was dry. Are you by the car?")
json.dump(D,open('takes/fun/fun.json','w'),indent=0)
