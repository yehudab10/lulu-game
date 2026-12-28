"""Jerusalem, second telling: the new voices.   python v2-voices.py seed[,seed…] who …   → takes/v2/<who>_<seed>.wav"""
import sys,os,glob,time
A="Plain American English, no accent. Natural, unpolished, like a real conversation, never a narrator, never an audiobook, no announcer."
WHO=dict(
 lulua=f"A warm young woman of twenty-five telling her best friend a story over the kitchen table. Medium-low, slightly husky voice, relaxed, smiling, close to the microphone, sentences that run on a little. {A}",
 lulub=f"A lively young woman of twenty-three on the phone with a friend. Bright, quick, warm voice, a laugh just under it, casual, a little breathless. {A}",
 luluc=f"A young woman of twenty-eight, sitting on the floor next to you, talking quietly. Soft, clear, honest voice, unhurried, warm, dry humor. {A}",
 maid2=f"A servant woman of twenty-five who has just run down a street after a child. Out of breath, kind, calling out, loud but friendly. {A}",
 roofman=f"A good-humored man of forty-five shouting down from a roof into a courtyard. Big open voice, grinning. {A}",
 outman=f"A rough, impatient man of thirty calling into a house from the street. Hard, hoarse, tired, a low voice. {A}")
TXT=dict(maid2=["Girl! You, with the basket! You left your stone at the queen's house!","Wait! Wait a minute!"],roofman=["Chananyah! It goes UP there!","No, no, higher! Up!"],outman=["Well? Anything?","Are you sure?","Come on, next house."])
for k in('lulua','lulub','luluc'): TXT[k]=["This time I'm eight years old, and my name's Shapeera. My father's a baker.","We live in Yerushalayim, right across from the Beis Hamikdash. And it's Sukkus.","Nine years later. I'm seventeen. There's a war with the Romans."]
if __name__=='__main__':
    import torch,soundfile as sf; from qwen_tts import Qwen3TTSModel; torch.set_num_threads(4); os.makedirs('takes/v2',exist_ok=True)
    m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16)
    for s in map(int,sys.argv[1].split(',')):
        for w in sys.argv[2:] or WHO:
            t=time.time(); torch.manual_seed(s); x,sr=m.generate_voice_design(text=' '.join(TXT[w]) if w.startswith('lulu') else ' ... '.join(TXT[w]),language='English',instruct=WHO[w],max_new_tokens=230); sf.write(f'takes/v2/{w}_{s}.wav',x[0],sr); print(w,s,round(len(x[0])/sr,1),round(time.time()-t),flush=True)
