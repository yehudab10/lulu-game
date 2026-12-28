"""Three samples for the open game (3d/docs/next/voices-open-game.md): the car, the judge, the rocket's loudspeaker.   python open-voices.py seed[,seed…]   → takes/op/<who>_<seed>.wav"""
import sys,os,glob,time
WHO=dict(car="A car's navigation voice: a woman of about thirty-five, calm, clear, friendly, bright and close, perfectly even, just slightly too proud of herself. Clean studio sound. Plain American English.",
 judge="A judge in a small-town comedy courtroom: a woman of sixty with a deep, dry, worn-out voice, fast, fed up, commanding, very clear. Plain American English, funny because she means it.",
 pad="A man of fifty at a microphone, counting down a rocket launch: calm, low, clear, a little bored, with one tiny bit of worry in it. Plain American English.")
TXT=dict(car=["Autopilot on.","Autopilot off.","Welcome home.","You have arrived.","Fuel is low. Find a gas station."],
 judge=["Guilty! Off to the clink, missy!","Case dismissed! Now get out of my court.","Guilty. See the clerk on your way out."],
 pad=["Ten. Nine. Eight. Seven. Six. Five. Four. Three. Two. One.","Up. And back. Usually in that order."])
if __name__=='__main__':
    import torch,soundfile as sf; from qwen_tts import Qwen3TTSModel; torch.set_num_threads(4); os.makedirs('takes/op',exist_ok=True)
    m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16)
    for s in map(int,sys.argv[1].split(',')):
        for w in WHO: t=time.time(); torch.manual_seed(s); x,sr=m.generate_voice_design(text=' ... '.join(TXT[w]),language='English',instruct=WHO[w],max_new_tokens=230); sf.write(f'takes/op/{w}_{s}.wav',x[0],sr); print(w,s,round(len(x[0])/sr,1),round(time.time()-t),flush=True)
