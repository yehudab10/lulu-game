"""The kitchen's family and three tries at Noa (chapter 1), from descriptions.   python family-voices.py seed[,seed…] who …   → takes/fa/<who>_<seed>.wav.  Nobody's own voice, no recording as a model."""
import sys,os,glob,time
A="Plain American English, no accent, understated film acting, close and quick, a real kitchen, never a storyteller."
N="Plain American English, natural, not acting, not a cartoon."
WHO=dict(
 ima=f"A woman of forty-two with a quick, warm, slightly husky voice, always doing three things at once, impatient on the surface and fond underneath. Dry humor. {A}",
 abba=f"A man of forty-five with a low, sleepy, soft voice, slow, dry, few words, amused. {A}",
 bubbe=f"A woman of seventy-eight with a thin, dry, slightly cracked old voice, calm, short, certain; she says funny things without knowing it. Every sentence falls. {A}",
 lulu=f"A girl of fifteen with a clear, light, easy voice, curious, a bit cheeky, close to laughing. {A}",
 dina=f"A little girl of six with a small, bright, bossy voice, sure of herself, explaining. {N}",
 child=f"A little girl of seven, small soft voice, a little sleepy, asking her mother quietly. {N}",
 noaa=f"A little girl of six. A small, light, airy child's voice, breathy and soft, high but never shrill, a bit slow, every word clear, serious about what she says. {N}",
 noab=f"A real six-year-old girl talking to her mother at home: light, thin voice, unhurried, a little singing at the end of questions, matter-of-fact, clear words. {N}",
 noac=f"A small girl of six with a clear, gentle voice, quiet and close, curious, thinking while she talks, soft consonants, every word can be understood. {N}")
NT=["Mama! Tomorrow's eating my stone!","Where's he going?","You should have told me on the first day.","I'd have named him anyway.","It's a good stone. It's nearly round.","When does it get big?"]
TXT=dict(ima=["No, white. White! What do you mean, which white?","Careful, it's from my wedding.","So? Did I ask it to?","Nobody knows. We're afraid to throw it out.","You took a stone from a landlord?"],
 abba=["That was the weather.","It never worked.","Who gave us that bird?","Twenty-two years.","Why do you wear outdoor shoes in the house?"],
 bubbe=["So it's a heel from Tuesday. Give.","Who's that, with the dog?","Pinsky would look through the curtain. The one with the dog would open.","It came with the window.","Now everybody can see in."],
 lulu=["Why am I so small?","It's a heel. It's from Tuesday.","What did you forget?","What is this?","You're broken."],
 dina=["That was my song!","That's me, that's you, that's Ima.","You're far away.","I made you small because you're far away."],
 child=["Mama. It's my turn.","You said I could.","I'll be careful."],noaa=NT,noab=NT,noac=NT)
if __name__=='__main__':
    import torch,soundfile as sf; from qwen_tts import Qwen3TTSModel; torch.set_num_threads(4); os.makedirs('takes/fa',exist_ok=True)
    m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16)
    for s in map(int,sys.argv[1].split(',')):
        for w in sys.argv[2:] or WHO:
            f=f'takes/fa/{w}_{s}.wav'
            if os.path.exists(f): continue
            t=time.time(); torch.manual_seed(s); x,sr=m.generate_voice_design(text=' ... '.join(TXT[w]),language='English',instruct=WHO[w],max_new_tokens=240); sf.write(f,x[0],sr); print(w,s,round(len(x[0])/sr,1),round(time.time()-t),flush=True)
