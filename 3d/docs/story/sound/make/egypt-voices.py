"""Chapter 1, scene 1 (and Meryt at her door): each person's lines in one breath, from a description of the voice. python egypt-voices.py seed …"""
import sys,time,os,glob,json
if __name__=='__main__': import torch,soundfile as sf
if __name__=='__main__': from qwen_tts import Qwen3TTSModel
if __name__=='__main__': torch.set_num_threads(4)
WHO=dict(
 her="A woman of twenty-eight with a warm, low, practical voice, a little husky from getting up early. She speaks softly and close, dry and fond, never dramatic. Plain American English. Understated film acting, like an ordinary mother in a small room before sunrise.",
 grandpa="A man of eighty. Thin, dry, slightly cracked old voice, low, slow and amused. He hardly bothers to open his mouth; every sentence falls. Tender underneath. Plain American English, natural film acting, not a storyteller, not a wizard.",
 hanan="A big, slow, friendly man of thirty-two with a deep, soft chest voice. A little sleepy, thinking before each sentence, a bit embarrassed. Plain American English, understated and natural.",
 naama="A little girl of six, clear, serious and matter-of-fact, not cute, not acting. She explains things to grown-ups. Plain American English, natural.",
 senbi="A boy of ten, quiet, matter-of-fact, a little shy, with a clear unbroken voice. He talks to grown-ups politely and to little girls strictly. Plain American English, natural, not acting.",
 man="A man of about forty-five, a neighbor, rough warm voice, worried and a little comical without meaning to be. Plain American English, understated and natural.",
 third="A man of about fifty with a dry, light, puzzled voice, tired. Plain American English, understated, natural film acting.",
 ringed="A woman of about fifty, a neighbor, breathless, embarrassed, higher voice. Plain American English, natural, not comical.",
 meryt="A woman of thirty-three with a dry, slightly hoarse mezzo voice, tired and quick. She says kind things as if they were complaints. Quiet, close, plain American English, understated film acting.")
TXT=dict(
 her=["No.","Where are you going?","Hanan. There hasn't been any work since the fall.","Papa. Today you have to pack.","When?","They say it's tonight.","You know who.","Come on. The straw.","I know nobody's asked. Tell THEM."],
 grandpa=["I've packed.","The last time.","Tie it up again. It's packed.","They say. Who's they?","Wake me when it's tomorrow."],
 hanan=["To work.","I know.","I was already standing here when I remembered.","I've built with worse.","Nobody's asked for straw."],
 naama=["Mama! Tomorrow's eating my stone!","Mama! He's eating my stone!","You have to let go, Mama. He only wants it if you want it.","It's a good stone. It's nearly round.","Tomorrow's in the bowl."],
 senbi=["You have to wet it first.","No. Wetter.","Is there any left?","It doesn't wobble at all.","That's a good one."],
 man=["She gave me this. What do I do with it?","I have.","What are we waiting for up there?"],
 third=["What can you say to that?","I don't know. Please, he said.","I just stood there."],
 ringed=["I only asked how she was!","She didn't say a word.","And then she gave me this."],
 meryt=["Strange, how much straw grows on this path.","When it was dark. Those three days. You talked to me through the wall.","I was listening.","You told me how to make lentils. Three times.","They were wrong the third time."])
if __name__=='__main__':
    m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16)
    for s in map(int,sys.argv[1:]):
        for w in WHO:
            f=f'takes/eg/{w}_{s}.wav'
            if os.path.exists(f): continue
            t=time.time(); torch.manual_seed(s); x,sr=m.generate_voice_design(text=' ... ... '.join(TXT[w]),language='English',instruct=WHO[w],max_new_tokens=360); sf.write(f,x[0],sr); print(w,s,round(len(x[0])/sr,1),round(time.time()-t),flush=True)
