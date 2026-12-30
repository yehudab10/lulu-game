import json,re,shutil,numpy as np,soundfile as sf,librosa
H=json.load(open('five-hear.json')); n=lambda t:re.sub(r'[^a-z]','',t.lower())
def cut(take,starts,out,first=1,only=None):      # starts = first two words of each line; the cut falls in the quietest spot of the gap
    x,sr=sf.read(f'takes/five/{take}.wav'); y=librosa.resample(x.astype('f'),orig_sr=sr,target_sr=16000); _,(s0,e0)=librosa.effects.trim(y,top_db=40); W=H[take]['words']; e=librosa.feature.rms(y=y,frame_length=320,hop_length=160)[0]; B=[]; k=0
    for a,b in starts:
        i=next(i for i in range(k,len(W)-1) if n(W[i][2])==a and n(W[i+1][2])==b); k=i+1
        if i==0: B.append(0); continue
        lo,hi=int((s0/16000+W[i-1][0]+.12)*100),int((s0/16000+W[i][0]+.12)*100); seg=e[lo:hi+1]; q=np.where(seg<=max(seg.min()*1.6,e.max()*.004))[0]; B.append((lo+int(np.median(q)))/100)
    B.append(len(x)/sr)
    for i,(a,b) in enumerate(zip(B,B[1:]),first):
        if only and i not in only: continue
        z=x[int(a*sr):int(b*sr)].copy(); m=int(.012*sr); z[:m]*=np.linspace(0,1,m); z[-m:]*=np.linspace(1,0,m); sf.write(f'five-pick/{out}-{i}.wav',z,sr); print(out,i,round(a,2),round(b,2))
c=lambda s,d:shutil.copy(f'out/five/{s}.wav',f'five-pick/{d}.wav')
G=[('did','i'),('thats','all')]
for a,t in zip('abc',('bubbea_3','bubbeb_3','bubbec_3')): cut(t,G,'b'+a)
for a,t in zip('abc',('mirela_3','mirelb_3','mirelc_3')): cut(t,[('break','before'),('i','made'),('then','a')],'m'+a)
D=[('it','goes'),('but','who'),('can','i')]
for a,t in zip('bc',('dinac_2','dinad_2')): cut(t,D,'d'+a)
for i,s in((1,1),(2,1),(3,3)): c(f'd5a-{i}~{s}',f'da-{i}')
for i,s in((1,1),(2,3),(3,1)): c(f'l5a-{i}~{s}',f'la-{i}')
c('l5b-1~1','lb-1'); c('l5c-1~3','lc-1')
S=[('no','yes'),('the','coins'),('i','dont'),('i','said')]
for a,t in zip('bc',('lulue_3','lulue_2')): cut(t,S,'l'+a,first=1,only=(2,4)); shutil.move(f'five-pick/l{a}-4.wav',f'five-pick/l{a}-3.wav')
for k,s in((1,'sb-1~3'),(3,'sb-3~1'),(5,'sb-5~3'),(7,'sb-7~3'),(2,'sm-2~3'),(4,'sm-4~3'),(6,'sm-6~3'),(8,'sm-8~3')): c(s,f's-{k}')
