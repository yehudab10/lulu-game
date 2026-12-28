"""Chapter 2: each person's lines in one breath, from a description of the voice; the same person at two ages gets the same words about the voice.
python jerusalem-voices.py seed[,seed…] who …   → takes/je/<who>_<seed>.wav   The kept takes are only models for the lines; nobody's own voice is in here."""
import sys,time,os,glob
A="Plain American English, understated film acting, natural, close, never a storyteller."
SH="a slightly husky, low-lying voice with a dry edge, quick and blunt, words bitten off short"; MI="a bright, clear, forward voice with a smile in it, light and a little nasal, sentences that go up"
EL="a light tenor with a crack in it, open and breathy, tripping over his own words"
MO="a cool, even alto, spare, tired, every sentence short and falling"; SN="a narrow, dusty, hesitant baritone, dry in the throat, with long pauses, as if he hadn't spoken to anybody in days"
WHO=dict(
 her=f"A little girl of eight, a small child's high voice, a little husky, with a dry edge, quick and blunt, words bitten off short. Matter-of-fact, not cute, not acting. {A}", grown=f"A young woman of seventeen with {SH}. Hungry and tired, quiet, no self-pity. {A}",
 miriam=f"A girl of nine with {MI}. Cheeky, warm, not cute. {A}", miri=f"A young woman of eighteen with {MI}. Whispering-quiet, thin with hunger, still teasing. {A}",
 yose=f"A little boy of nine, a small child's high, clear, thin, unbroken treble voice. Serious and quiet; he says true things plainly. {A}",
 father=f"A big, floury, warm-hearted baker of thirty-five with a round, booming chest voice, always about to laugh, in no hurry. {A}",
 mother=f"A woman of thirty with {MO}; kind underneath. {A}", mama=f"A woman of forty, very weak, with {MO}; almost no breath left, slow. {A}",
 shimon=f"A gray man of forty-five with {SN}. {A}", oldshimon=f"A man of sixty with {SN}. Low, kept down so nobody hears; a dry humor deep under it. {A}",
 potter=f"A stout, cheerful potter of forty with a high, fat, nasal, chatty tenor voice, mouth half full. {A}",
 elazar=f"A young man of sixteen, his voice newly broken, with {EL}. Out of breath, overjoyed, loud. {A}", tall=f"A young man of twenty-five with {EL}; now flat, hoarse, emptied out, very slow. {A}",
 maid=f"A young servant woman of twenty, high, out of breath, scandalized. {A}", oldman=f"A man of seventy-five, high, cracked, thin old voice, slow and gentle. {A}",
 voice1=f"A man of fifty waiting in a street, low, rough, worn out, talking under his breath to the man beside him. {A}", voice2=f"A man of thirty, thin, sharp, skeptical voice, half whispering. {A}", two2=f"A man of forty, gravelly, short of breath, impatient. {A}",
 someman=f"A man of fifty in a street, broad, friendly, loud voice. {A}", somewoman=f"A woman of fifty in a street, deep, amused, mocking voice. {A}")
TXT=dict(
 her=["He put himself.","There are nineteen people on our roof.","It's always there.","On the other side. We only know it from behind.","Then why don't we?"], grown=["Not yet.","That was a mistake. I told you so back then.","Something with a wall. Or a goat.","It isn't ours, that light.","That's a reason for going."],
 miriam=["You see this every day?","Where's the front?","One and a half.","Now. Look at the wall. Not up. At the wall.","Next year. I want to be awake for it."], miri=["You go with him. He's your brother.","I've got nobody waiting for me out there anyway.","Whose turn was it?","That limping thing?","Next year. It's my turn."],
 yose=["Did he come?","And you?","What did you eat?","Why does it smell like that?","It smells of Father.","It was always there."],
 father=["Who's put the baby in the flour?","Two came late. They only wanted to ask the way.","That one's got character.","Bread without salt is just a warm stone."],
 mother=["Seventeen.","That woman paid for two and you gave her five.","By sight's quicker.","It isn't ours, that light."], mama=["Give him mine. I'm not hungry.","The whole town smells of fire.","You could bake.","Is it Sukkos?"],
 shimon=["Yes.","From him?","It was the only thing anybody ever brought me.","I never had a goat."], oldshimon=["There's a drain under this house. It goes down to the big one.","It's good for two. A third one's feet stick out. I've lain in it.","You brought me a loaf once.","I never had a goat."],
 potter=["Wasn't there going to be a honey loaf?","These are good olives. I'll wait.","Did he say that?","You would."], elazar=["Did you see it? Did you see it? That was me!","One. One lamp. The ladder's this high.","One sees everything. Every courtyard."], tall=["It still smells of it. After four months.","I wanted to go up. There wasn't any ladder.","One sees everything from up there. Every courtyard."],
 maid=["You! Child! You left this in the queen's house!"], oldman=["You're the baker's.","He gave me five once. I'd paid for two."], voice1=["They say he could've asked for something out there. Anything.","A school."], voice2=["And?","And what did he ask for?"], two2=["Well?","Come on. Next door."], someman=["Whose is she?","Mind your basket, little one."], somewoman=["The baker's. The one who can't count.","She's got her father's head."])
if __name__=='__main__':
    import torch,soundfile as sf; from qwen_tts import Qwen3TTSModel; torch.set_num_threads(4); os.makedirs('takes/je',exist_ok=True)
    m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16)
    for s in map(int,sys.argv[1].split(',')):
        for w in sys.argv[2:] or WHO:
            f=f'takes/je/{w}_{s}.wav'
            if os.path.exists(f): continue
            t=time.time(); torch.manual_seed(s); x,sr=m.generate_voice_design(text=' ... '.join(TXT[w]),language='English',instruct=WHO[w],max_new_tokens=260); sf.write(f,x[0],sr); print(w,s,round(len(x[0])/sr,1),round(time.time()-t),flush=True)
