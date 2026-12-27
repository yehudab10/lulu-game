"""The kitchen's voices: cut out of the two long takes, one file a scene (.mp3) with the engine's map of it (.json, ENGINE.md › Voices), and a table to read.   python kitchen.py folder-with-the-takes(wav) outdir"""
import sys,os,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from voice import *
T,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True); F_='kitchen-family.wav'; G='kitchen-girls.wav'
# who, the line in script.js, pieces [from, to] in the take; what is really said, if it's something else
E_=[("ima","No, white. WHITE. What do you mean, which white?",F_,[(.24,1.78),(3.65,4.40)]),("ima","The painters come at eight. Don't stand there with arms. Take something down.",F_,[(6.34,7.21),(8.47,9.82),(11.65,12.41)]),("dina","That was my SONG.",G,[(25.26,26.12)]),("abba","That was the weather.",F_,[(132.36,134.56)]),
("dina","That's me, that's you, that's Ima.",G,[(27.13,27.90),(28.61,29.23),(29.87,30.49)],"That's me. That's you. That's Ima."),("her","Why am I so small?",G,[(.19,1.06)]),("dina","You're far away.",G,[(32.26,32.97)]),
("ima","Careful, it's from my wedding.",F_,[(14.55,14.95),(16.09,16.77)]),("abba","It never worked.",F_,[(137.26,137.89)]),("ima","So? Did I ask it to?",F_,[(18.13,18.30),(18.87,19.56)]),("abba","Who gave us that bird?",F_,[(139.67,140.40)]),("ima","Nobody knows. We're afraid to throw it out.",F_,[(22.46,23.94)]),
("bubbe","No.",F_,[(72.50,72.75)]),("her","It's a heel. It's from Tuesday.",G,[(2.58,3.13),(3.69,4.64)]),("bubbe","So it's a heel from Tuesday. Give.",F_,[(73.67,75.30),(76.24,77.04)]),("ima","It made a NOISE?",F_,[(26.90,27.53)]),("abba","Twenty-two years.",F_,[(142.97,143.69)]),
("her","What did you forget?",G,[(6.08,6.76)]),("ima","Nothing. I always look.",F_,[(29.08,29.89)]),("bubbe","Who's that, with the dog?",F_,[(78.99,79.65)]),("ima","That's Mr. Russo, Ma. He's been there thirty years.",F_,[(31.66,32.57),(33.65,35.15)]),("bubbe","He'd open.",F_,[(81.36,82.59)]),("ima","She does this. She does the whole block.",F_,[(37.31,37.94),(38.92,39.96)]),
("bubbe","Pinsky, no. Pinsky would look through the curtain. The one with the dog would open.",F_,[(83.77,85.74),(86.91,87.94)]),("abba","Why do you wear outdoor shoes in the house?",F_,[(144.42,146.34)]),("ima","You never know.",F_,[(43.69,44.99)])]
S_=[("bubbe","Lululeh, eat something first. You're taking down a house on an empty stomach.",F_,[(91.35,94.22)]),("ima","The shade too. Mind the cord, it's older than me.",F_,[(46.06,46.72),(48.06,48.72),(49.25,49.88)]),("her","What is this?",G,[(8.20,8.77)]),("ima","That's the thing from the shade.",F_,[(52.19,53.05)]),("her","What thing?",G,[(9.66,10.19)]),("ima","The THING. You pull it.",F_,[(54.74,55.06),(56.50,56.68)]),("bubbe","It came with the window.",F_,[(96.08,96.69)]),("ima","Ma. It was on YOUR shade.",F_,[(57.16,58.40),(59.66,60.31)]),("bubbe","So it came with that window.",F_,[(98.13,99.13)]),("ima","You took a stone from a landlord?",F_,[(63.28,64.54)]),("bubbe","He owed me.",F_,[(102.15,103.22)]),("bubbe","It's nothing. Put it somewhere.",F_,[(104.48,105.38)]),("ima","Lights, Lulu.",F_,[(66.60,67.98)]),("bubbe","Now everybody can see in.",F_,[(107.66,109.38)])]
A_=[("her","You're broken.",G,[(11.69,12.24)]),("child","Mama. It's my turn.",G,[(33.10,33.6),(34.15,35.22)])]
W={n:load(f'{T}/{n}') for n in(F_,G)}; GAP=.28; R=.2; ID={(l['scene'],l['who'],l['text']):l['id'] for l in json.loads(subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../../scripts/story/check.mjs'),'--lines','home'],capture_output=True,text=True,check=True).stdout)}; tab={}; lv={}
def piece(f,a,b): x=W[f][max(0,int((a-R)*SR)):int((b+R)*SR)]; return fade(bp(x,75,None),.05,.09)
for q in E_+S_+A_: lv.setdefault(q[0],[]).append(np.concatenate([W[q[2]][int(a*SR):int(b*SR)] for a,b in q[3]]))
person={k:loud(np.concatenate(v)) for k,v in lv.items()}
WEAK=set()
C="0123456789abcdefghijklmnopqrstuvwxyz"
for name,L in(("empty",E_),("shade",S_),("alone",A_)):
    o=[np.zeros(int(.1*SR))]; at=.1; rows=[]
    for who,text,f,ps,*said in L:
        x=[]; 
        for i,(a,b) in enumerate(ps):
            y=piece(f,a,b); x+=([np.zeros(int((GAP-.2)*SR))] if i else [])+[y]
        x=np.concatenate(x); l=loud(x); g=-18-person[who]; g+=np.clip(-18-(l+g),-3,3)*.6; x=x*10**(g/20); k=min(1,.8/abs(x).max()); x*=k
        e=env(x,50); top=np.percentile(e,95); cv=''.join(C[int(round(v*35))] for v in np.clip((e-.06*top)/(.94*top),0,1)); d=len(x)/SR
        rows.append(dict(who=who,t=text,said=said[0] if said else text,a=round(at,3),b=round(at+d,3),curve=cv,**({'weak':True} if text in WEAK else {}))); o+=[x,np.zeros(int(.25*SR))]; at+=d+.25
    y=np.concatenate(o); sf.write(f'{out}/{name}.wav',y,SR,subtype='PCM_16'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{out}/{name}.wav','-ac','1','-ar','32000','-c:a','libmp3lame','-b:a','56k',f'{out}/{name}.mp3'],check=True); json.dump({ID[name,r['who'],r['t']]:[r['a'],r['b']] for r in rows},open(f'{out}/{name}.json','w')); os.remove(f'{out}/{name}.wav'); tab[name]=dict(file=name+'.mp3',secs=round(len(y)/SR,2),lines=rows); print(name,round(len(y)/SR,1),'s',os.path.getsize(f'{out}/{name}.mp3')//1024,'KB',len(rows))
open(out+'/table.js','w').write('// The kitchen\'s voices: which line lies where (seconds in the scene\'s file), what is really said, how loud it is (50 a second, 0-9a-z = 0…1; look/voice.js takes it). A line is found by who says it and its exact words: change a word in script.js and it has no voice any more, only its text.\nexport default {\n'+',\n'.join(f' {k}: {{ file: "{v["file"]}", secs: {v["secs"]}, lines: [\n'+',\n'.join('  '+json.dumps(r,ensure_ascii=False) for r in v['lines'])+'\n ] }' for k,v in tab.items())+'\n};\n')
