"""python tools/ipa.py wav…  what sounds were made: wav2vec2-lv-60-espeak-cv-ft (Apache 2.0), as IPA"""
import sys,glob,json,torch,soundfile as sf,librosa,numpy as np
torch.set_num_threads(2)
from transformers import Wav2Vec2ForCTC
p=glob.glob('hf/hub/models--facebook--wav2vec2-lv-60-espeak-cv-ft/snapshots/*')[0]; V={v:k for k,v in json.load(open(p+'/vocab.json')).items()}; m=Wav2Vec2ForCTC.from_pretrained(p).eval()
def ipa(x,sr):
    y=librosa.resample(np.asarray(x,'f'),orig_sr=sr,target_sr=16000) if sr!=16000 else x; y=np.pad(y,3200); y=(y-y.mean())/(y.std()+1e-7)
    with torch.no_grad(): i=m(torch.tensor(y)[None].float()).logits[0].argmax(-1).tolist()
    o=[];l=None
    for k in i:
        if k!=l and V[k] not in('<pad>','<s>','</s>','<unk>'): o.append(V[k])
        l=k
    return ' '.join(o)
if __name__=='__main__':
    for f in sys.argv[1:]: x,sr=sf.read(f); print(f.split('/')[-1],'|',ipa(x,sr),flush=True)
