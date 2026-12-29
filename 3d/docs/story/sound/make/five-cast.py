"""Story Mode "Back in Five Minutes": three voices each for Lulu, Dina, Bubbe, Mirel, made from descriptions, nobody's own voice, no recording as a model.
python five-cast.py seed[,seed…] [who …]   → takes/five/<who>_<seed>.wav      Run it in the working folder of setup.sh; what's there already is skipped."""
import sys,os,glob,time
R="Plain American English from Brooklyn, natural, no put-on accent. Sounds like a real private conversation somebody happened to record: uneven, quick to answer, words run together, never reading aloud, never a narrator, not a cartoon."
WHO=dict(
 lulub=f"A lively young woman of twenty at the wheel of her car, talking to her little sister in the back. Bright, warm, slightly rough voice, talks before she thinks, loud when she's happy, suddenly small when something is bad. {R}",
 luluc=f"A young woman of twenty-one with a medium-low, slightly husky, easygoing voice, a laugh just under it, a little out of breath, tumbling over her words. When it gets serious she goes quiet and mumbles. {R}",
 lulud=f"A girl of nineteen, open and excitable, with a clear, light, quick voice that jumps up when she is surprised. Honest, a bit clumsy, no irony. {R}",
 lulue=f"A young woman of twenty-two with an easy, medium-low, slightly rough voice, talking over her shoulder while she drives. Warm, distracted, a bit tired, starts a sentence before she knows the end of it. {R}",
 luluf=f"A young woman of twenty with a bright, warm, normal speaking voice in the middle range, friendly and quick, on the phone with her grandmother in the middle of the night, half awake, a little confused, still nice about it. {R}",
 dinab=f"A real little girl of six in the back seat, stubborn, matter-of-fact, with a small, slightly hoarse voice. She has one question and doesn't let go of it. She talks to her big sister, not to an audience. {R}",
 dinac=f"A small girl of five with a light, clear, airy child's voice, serious and curious, a little slow while she thinks, then very sure. Never cute on purpose. {R}",
 dinad=f"A tomboyish seven-year-old girl with a husky, surprisingly low, dry little voice, deadpan and suspicious, like a tiny detective who doesn't believe her big sister. Short, flat, quick. {R}",
 bubbea=f"A warm grandmother of eighty-two on the telephone, talking fast and without a break, bossy, loving, always in the middle of a story, a full, slightly worn voice with a smile in it. {R}",
 bubbeb=f"A small, busy old woman of eighty-one with a bright, slightly hoarse voice, quick and impatient, ordering everybody around because she loves them, interrupting herself. {R}",
 bubbec=f"An old woman of eighty-three with a low, soft, round voice, chatty and cozy, gossiping in her kitchen, hurrying along, then forgetting what she wanted to say. {R}",
 mirela=f"A clear-headed woman of eighty-three with a dry, low, slightly worn alto voice. Short sentences, brisk and exact, used to telling people what to do with the car. Not weak, not frail, not mean. She says serious things as if they were nothing. {R}",
 mirelb=f"An old woman of eighty-three with a light, firm, slightly grainy voice, upright and very polite, plain as a schoolteacher on her day off, unhurried but never slow. She doesn't explain and doesn't complain. {R}",
 mirelc=f"A woman of eighty with a warm but matter-of-fact, medium-deep, dry voice, amused at herself, close by in the passenger seat, talking half to the windshield. Tired tonight, but quick. {R}",
 # the others of chapters 1 and 2
 imaa=f"A mother of forty-five, half asleep on the kitchen chair and pretending she isn't. An easy, medium-low, slightly rough voice, warm, practical, a bit hoarse from the night; she asks the next question before the answer comes. {R}",
 imab=f"A tired, warm mother of forty-four with a medium-low, slightly husky, soft voice, late at night, keeping it down because somebody is sleeping. Practical, says things twice. {R}",
 fraidya=f"A nosy, nervous woman of sixty-five with a full, middle-low, brassy, slightly nasal, carrying voice, a chest voice, not high, calling across the street, always with one excuse too many. {R}",
 fraidyb=f"A big, loud woman of seventy with a bright brassy voice, flustered, calling from her window and hiding something badly. {R}",
 leibisha=f"A delighted old man of eighty-four with a high, thin, cracked, cheerful voice, very friendly and already leaving, never quite finishing. {R}",
 leibishb=f"A sprightly old gentleman of eighty-four with a light, dry, wheezy tenor voice, full of compliments, in a hurry to be somewhere else. {R}",
 zaidya=f"A very old man of eighty-eight with a deep, slow, gravelly voice, just woken up in his armchair, three words at a time. {R}",
 zaidyb=f"A sleepy grandfather of eighty-six with a low, mumbling, woolly, kind voice, answering late from the next room. {R}",
 bathrobea=f"A man of fifty with a flat, stuffy, middle-low voice, standing in the street in his bathrobe in the middle of the night, caught and embarrassed, trying to sound normal. {R}",
 # shouts: a voice can't be talked into them out of a quiet take
 mirelx=f"A clear-headed woman of eighty-three with a dry, low, slightly worn alto voice, standing in the street at night in the rain and SHOUTING at the top of her voice to somebody on the top floor of a tall building. Long, loud, cracked shouts, impatient, no fear. {R}",
 bubbex=f"An old woman of eighty-three with a low, soft, round voice, leaning out of her window and calling out loudly and urgently to a child who is about to drop a hot dish. Fast, loud, worried and bossy. {R}")
TXT=dict(
 ima=["I'm just resting.","I was resting. What time is it? Did you eat?","Sit, sit. Give me the coat, it's soaking.","All right. Sit. It's barley.","You're letting it get cold."],
 fraidy=["Go inside, you'll get soaked.","Nothing! The weather.","I'm not home! I'm in the bath! I can't come, I'm in the bath!","Oh, she sounds the same."],
 leibish=["Look at you! You look so well! Doesn't she look well?","One minute. I'll just get my… one minute.","I'm walking the dog.","Thank you. You look well too."],
 zaidy=["Who is it?","I'm not sleeping.","It was a blue car.","Tell her I said good night.","What time is it?"],
 bathrobe=["I thought I heard a cat.","It's nothing. I was just looking.","I came down for the garbage. That's all.","Good night. Good night."],
 lulu=["Whoo! Did you see that?","What boats? It's a highway!","I said five minutes, and there was this cake, and… I forgot."],
 dina=["It goes around. Look. It's a bagel. It's a BAGEL, Lulu.","But who puts them? I don't think it's the city.","Can I have your earrings? Not now. When I'm big."],
 bubbe=["Did I tell you about Mrs. Ganz? At my wedding? I'm standing there in the dress. She comes over with her plate. She says, \"The chicken's dry.\" To me! In the dress! …It was dry. Are you by the car?","That's all it was. I wanted him to come back and sit down."],
 mirel=["Brake before the curve. Not in it.","I made it, and then I went for my coat.","Then a while."])
TXT['mirelx']=["Push!","Puuush!","Push it around!","Push it arouuund!"]; TXT['bubbex']=["Catch! Slower! Slower, it's hot!","Catch! Catch! Slower, it's hot!","Lulu! Catch! Slower! It's, it's hot!"]
TXT['lulue']=TXT['luluf']=["No. Yes. What time is it?","I'm driving, Dina, I can't look.","The coins? Nobody. They're just there.","I don't know. She has a lot of stuff in there.","I said five minutes, and there was this cake, and… I forgot."]      # a take that starts with "Whoo!" is a child's all the way through: 420 to 560 Hz
def text(w): return ' ... '.join(TXT.get(w) or TXT[w[:-1]]).replace('Ganz','Gahnz').replace('BAGEL','bagel')
if __name__=='__main__':
    import torch,soundfile as sf; from qwen_tts import Qwen3TTSModel; torch.set_num_threads(int(os.environ.get('THREADS','2'))); os.makedirs('takes/five',exist_ok=True)
    m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16); m.model.speech_tokenizer.model.to(torch.float32)
    for s in map(int,sys.argv[1].split(',')):
        for w in sys.argv[2:] or WHO:
            f=f'takes/five/{w}_{s}.wav'
            if os.path.exists(f): continue
            t=time.time(); torch.manual_seed(s); x,sr=m.generate_voice_design(text=text(w),language='English',instruct=WHO[w],max_new_tokens=280); sf.write(f,x[0],sr); print(w,s,round(len(x[0])/sr,1),'s in',round(time.time()-t),flush=True)
