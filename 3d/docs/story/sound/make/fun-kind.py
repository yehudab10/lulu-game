"""What kind of sound is it: laughing, a shout, a whisper, and never singing.   python fun-kind.py file …
AST (trained on AudioSet, BSD) says what it hears; besides that the longest steady tone (within half a half-step), the thing that makes a laugh sound like singing; bursts a second; pitch; loudness against its own breaths."""
import sys,glob,os,numpy as np,librosa,torch; from transformers import ASTForAudioClassification,ASTFeatureExtractor
W=dict(laugh=['Laughter','Giggle','Snicker','Belly laugh','Chuckle, chortle','Baby laughter'],shout=['Shout','Yell','Children shouting','Screaming','Bellow'],whisper=['Whispering'],breath=['Breathing','Pant','Gasp','Sigh','Wheeze'],speech=['Speech','Child speech, kid speaking','Male speech, man speaking','Female speech, woman speaking','Conversation'],sing=['Singing','Female singing','Child singing','Male singing','Humming','Choir','Chant','Song'],cry=['Crying, sobbing','Baby cry, infant cry','Whimper','Wail, moan'],music=['Music'])
p=glob.glob('hf/hub/models--MIT--ast*/snapshots/*')[0]; torch.set_num_threads(int(os.environ.get('THREADS','2'))); m=ASTForAudioClassification.from_pretrained(p); fe=ASTFeatureExtractor.from_pretrained(p); I=m.config.label2id
def kind(y):      # y at 16 kHz
    with torch.no_grad(): q=torch.sigmoid(m(**fe(y,sampling_rate=16000,return_tensors='pt')).logits[0]).numpy()
    return {k:round(float(max(q[I[n]] for n in L if n in I)),2) for k,L in W.items()}
def steady(y):
    g,v,_=librosa.pyin(y,fmin=80,fmax=1100,sr=16000,hop_length=160); s=np.where(v,12*np.log2(np.nan_to_num(g,nan=1.)),np.nan); best=0; i=0
    for j in range(len(s)):
        if np.isnan(s[j]): i=j+1; continue
        while np.nanmax(s[i:j+1])-np.nanmin(s[i:j+1])>1: i+=1
        best=max(best,j+1-i)
    e=librosa.feature.rms(y=y,frame_length=400,hop_length=160)[0]; e=np.convolve(e,np.ones(5)/5,'same'); pk=[k for k in range(2,len(e)-2) if e[k]==e[max(0,k-6):k+7].max() and e[k]>.15*e.max()]; return best/100,len(pk)/max(len(y)/16000,.1),(np.nanmedian(g) if v.any() else 0)
if __name__=='__main__':
    print('file'.ljust(34),'secs  hz  steady  bursts/s  '+'  '.join(W))
    for f in sys.argv[1:]:
        y,_=librosa.load(f,sr=16000); y,_=librosa.effects.trim(y,top_db=40); y=y[:16000*10]; k=kind(y); s,b,h=steady(y); print(os.path.basename(f)[:-4].ljust(34),'%4.1f %4d  %.2f s  %4.1f    '%(len(y)/16000,h,s,b),'  '.join(f'{k[n]:.2f}'.rjust(len(n)) for n in W),flush=True)
