"""The round of fun: two new people, made from a description like everybody else.   python fun-voices.py seed[,seed…] who …   → takes/fun/<who>_<seed>.wav"""
import sys,os,glob,time
A="Plain American English, no accent. Natural, unpolished, like a real conversation, never a narrator, never an audiobook, no announcer."
WHO=dict(athenian=f"A polite, clever man of fifty, a traveler, who is sure he has a good one this time. A light, precise, dry baritone, well-spoken, pleased with himself, never angry. {A}",
 uncle=f"A heavy man of fifty-five who has just been woken from a deep sleep. A thick, slow, breathy, gravelly low voice, mumbling, comfortable, a bit sorry the dream is over. {A}")
TXT=dict(athenian=["Little girl! White goat, black goat. Whose cheese is this?","That's what the last one said.","Wait. I'm thinking."],uncle=["Is it morning?","I was dreaming about the sea.","Is this Shimon's roof?","Don't tell your father."])
if __name__=='__main__':
    import torch,soundfile as sf; from qwen_tts import Qwen3TTSModel; torch.set_num_threads(int(os.environ.get('THREADS','2'))); os.makedirs('takes/fun',exist_ok=True)
    m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16); m.model.speech_tokenizer.model.to(torch.float32)
    for s in map(int,sys.argv[1].split(',')):
        for w in sys.argv[2:] or WHO: t=time.time(); torch.manual_seed(s); x,sr=m.generate_voice_design(text=' ... '.join(TXT[w]),language='English',instruct=WHO[w],max_new_tokens=230); sf.write(f'takes/fun/{w}_{s}.wav',x[0],sr); print(w,s,round(len(x[0])/sr,1),'s in',round(time.time()-t),flush=True)
