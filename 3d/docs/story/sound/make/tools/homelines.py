# season 2: athome/lines.js of ci/five-voices, put together from the builders' branches, scene by scene, words exactly as they stand there. python homelines.py   (SRC: which branch has the accepted scene)
import subprocess,re; R='/home/user/w/voices'; P='3d/js/features/athome/lines.js'
SRC={n:'ci/home-one' for n in ('1.1','1.2','1.3','1.4','1.5','1.6','1.7','1.8','1.10','1.12')}; SRC.update({n:'ci/home-table' for n in ('2.1','2.2','2.3')}); SRC.update({n:'ci/home-three' for n in ('3.1','3.2','3.3','3.5','3.6','3.8')}); SRC.update({n:'ci/home-platz' for n in ('4.6','4.7')}); SRC.update({n:'ci/home-platz2' for n in ('4.3','4.4')})      # (1.11 stands with 1.10)
TOW={'2.3':'thekugel','2.4':'itssigned cantakekugel notonorder','2.5':'theresaspot wellwalk isitfar andthepot',
    '2.6':'haventeaten wasmyparty nobodyeats takemine onthevan fineform yourturn2 yourtrucks minelove yoursisdown whosigns nobodysees','2.7':'thatsher'}      # chapter 2's big event has a file of its own, towlines.js, without headings
show=lambda b,p=P:subprocess.run(['git','-C',R,'show',f'origin/{b}:{p}'],capture_output=True,text=True,check=True).stdout
def block(b,no):
    L=show(b).split('\n'); o=[]
    for i in [i for i,l in enumerate(L) if re.match(r'    // '+re.escape(no)+r'(?!\d)\b',l)]:      # (a scene can have two headings)
        j=i+1
        while re.match(r'    [a-z0-9]+: \[',L[j]): j+=1
        o+=L[i:j]
    return '\n'.join(o)
WAY={'3.4':'rightatyourdoor closer thatsthursday fish4 idontneed'}      # chapter 3's big event: waylines.js
CH4={'4.1':('ci/home-platz','platzlines','fourminutes4 signinfront whatisitfor idontknow4 itdoesntsay youdrive'),'4.2':('ci/home-platz','platzlines','standhere everyevening sixfortyone doubleparked'),'4.5':('ci/home-pen','penlines','itstwofiftyeight oneavenue thatwasstraight thecircle')}      # chapter 4: every builder's own file
CH4.update({n:('ci/home-full','fulllines',k) for n,k in {'5.8':'thereyouare5 foundyours foundyours2 bytheboiler youliked youmovedme onaspoon andplatz alwayslookingup andyoudid','5.9':'putitback yourself5 whyisshewalking flagsyours havenotpicked itneverdid lookatthat again5','5.10':'nosunthere imeating5','5.11':'alittleleft whoseisthat themother cantyoumove wevetried'}.items()})      # chapter 5, the full room (again5 is said in 5.9)
# chapter 5: the words out of the page itself (docs/next/home/downthehall.md on ci/five), until its branches have them. (Its builder, 2026-12-31: 5.1 to 5.7 stay as they stand)
CH5=['5.1','5.2','5.3','5.5','5.6']; MORE={'5.3':'yesplatz: ["platz", "Yes."],','7.4':'goodevening7: ["sidewalk", "Good evening."], goodevening7b: ["sidewalk", "Good evening."], goodevening7c: ["sidewalk", "Good evening."],'}      # (yesplatz: a spare one, unused for now)
# chapter 6: 6.2 to 6.4 stand in turnlines.js (ci/home-turn), the others out of its page, yourturn.md, until they do
CH4.update({n:('ci/home-turn','turnlines',k) for n,k in {'6.2':'callfirst comingup isthisthebeach nowetfeet thatllbe oneminute6','6.3':'yourstreet goodevening6 youare6 enoughforme','6.4':'aview doagain'}.items()}); CH6=['6.1','6.5','6.6','6.7','6.9','6.10']; CH7=['7.1','7.2','7.3','7.4','7.5','7.6','7.7','7.8 A','7.8 B','7.8 C']; NAMES={'MAN IN LINE':'lineman'}      # (chapter 7: cold.md)
def page(no,D={}):
    f={'6':'yourturn','7':'cold'}.get(no[0],'downthehall'); t=D.setdefault(f,show('ci/five',f'3d/docs/next/home/{f}.md')); b=re.search(rf'^### {re.escape(no)} .*?(?=^##)',t,re.S|re.M)[0]
    return f'    // {no}\n    '+' '.join(f'{k}: ["{NAMES.get(w.strip(),w.lower().strip())}", "{x}"],' for k,w,x in re.findall(r'`(\w+)` ([A-Z][A-Z ]*[A-Z])\b[^:"]*: "([^"]+)"',b))+' '+MORE.get(no,'')
def tow(no):
    b,f,T=(*CH4[no][:2],{no:CH4[no][2]}) if no in CH4 else ('ci/home-three','waylines',WAY) if no in WAY else ('ci/home-table','towlines',TOW); t=show(b,P.replace('lines',f)); return f'    // {no}\n    '+' '.join(re.search(rf'\b{k}: \["[^"]+", "[^"]+"\]',t)[0]+',' for k in T[no].split())
subprocess.run(['git','-C',R,'fetch','-q','origin'],check=True); head=show('ci/home-three').split('Object.assign(SAY, {')[0]; import os; os.makedirs(f'{R}/3d/js/features/athome',exist_ok=True)
open(f'{R}/{P}','w').write(head+'Object.assign(SAY, {\n'+'\n'.join([block(b,n) for n,b in SRC.items()]+[tow(n) for n in [*TOW,*WAY,*CH4]]+[page(n) for n in CH5+CH6+CH7])+'\n});\nObject.assign(WHO, { driver: ["DRIVER", "#d9b48a"], sidewalk: ["SIDEWALK", "#d9c9b0"], platz: ["PLATZ", "#d9c7a0"], nurse: ["NURSE", "#a9d8e0"], clockman: ["MAN WITH A CLOCK", "#d8c39a"], kid5: ["FROM THE DOOR", "#a9c8f0"], baker: ["BAKER", "#f0d9a8"], lineman: ["MAN IN LINE", "#c9d0b0"], neighbor: ["NEIGHBOR", "#e6b8c8"] });\nexport { SAY, WHO };\n')
