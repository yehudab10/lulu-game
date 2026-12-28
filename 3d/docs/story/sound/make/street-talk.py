"""People in a full street, for the background only: ordinary sentences in the voices of people who are not in the scene, later laid far and near over each other so that one hears talk and seldom a word.   python street-talk.py → takes/walla/*.wav"""
import sys,json,glob,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode=True
T=dict(someman=["Mind the ladder, please! Coming through!","No, no, the other way. The other way!","Did you find a place to sleep?","Six days on the road, and he forgets the oil.","Hold on to my sleeve and don't let go."],
 somewoman=["Not so close to the edge, sweetheart.","How much do you want for the figs?","I told him, bring the big basket.","We're eleven people on one roof.","Come here, let me see your face."],
 potter=["Good jugs! Look, no cracks at all!","He's my cousin. Everybody's my cousin.","Two for the price of nearly two!","Ha! That's what your father said."],
 oldman=["Slowly, slowly. I've got time.","When I was a boy there was a tree here.","Give me your arm a minute."],
 maid=["Excuse me! Excuse me, please!","Where are they all coming from?","I'm late, I'm late, I'm late."],
 voice2=["Did you see where she went?","It's down by the pool, I think.","That one? That's not mine."],
 miri=["Wait for me!","Look at that, look at that!","She's got the same one, only blue."])
if __name__=='__main__':
    import torch,soundfile as sf; from importlib import import_module; from qwen_tts import Qwen3TTSModel; torch.set_num_threads(4); V=import_module('jerusalem-voices').TXT; C=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/jerusalem-cast.json')); os.makedirs('takes/walla',exist_ok=True)
    m=Qwen3TTSModel.from_pretrained(glob.glob('hf/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16)
    for w,L in T.items():
        x,sr=sf.read(f'takes/je/{C[w]}.wav'); P=m.create_voice_clone_prompt(ref_audio=(x,sr),ref_text=' ... '.join(V[w])); torch.manual_seed(5); o,sr=m.generate_voice_clone(text=L,language=['English']*len(L),voice_clone_prompt=P*len(L),max_new_tokens=70)
        for i,x in enumerate(o): sf.write(f'takes/walla/{w}_{i}.wav',x,sr)
        print(w,len(L),flush=True)
