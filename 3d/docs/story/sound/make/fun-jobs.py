"""script/2-fun-lines.md → what to speak, block by block.   python fun-jobs.py lines.md outdir   → outdir/<block>.json for fun-say.py, and all.json: number → who, words, how"""
import sys,os,re,json; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
WHO={'IMA':'mother','IMA (41)':'mama','ELAZAR':'elazar','ELAZAR (25)':'tall','SHAPPIRA':'her','SHAPPIRA (17)':'grown','MIRIAM':'miriam','MIRIAM (18)':'miri','ABBA':'father','YOSE':'yose','SHIMON (59)':'oldshimon','THE POTTER':'potter','THE MAN UPSTAIRS':'roofman','THE UNCLE':'uncle','THE ATHENIAN':'athenian'}
SAID={'L13':"No laundry on Khol ha-mo-ed!",'H33':"No eulogies on Khol ha-mo-ed!",'L12':"Ellazaar!",'L44':"Ellazaaar!",'S18':"Ah-choo.",'C7':"Shh.",'O22':"What black ones?",'L29':"And he goes: Shoo! Shoooo!",'L33':"And they all yell: Get down!",'S9':"Yose! Spit! Ugh, it's wet."}
SHOUT='L7 L8 L12 L20 L22 L28 L29 L33 L37 L44 L51 O5 O7 O11 S12 S13 S14 S17 R2 R3 R4 R6 M8 H28'.split(); BREATH=dict(L14=1,R4=1,R8=1)
STRAIGHT='O1 O2 O3 O4 S1 S2 S3 H1 H2 H28 H29 R1 R2 R3 R4 R8 B1 B2 B3 B4 M2 M3 M4 M5 M6 M7 M8 M9 M10 M11 M12 M13 M14 M15 M16 M17 C1 C2 C3 C4 C5 C6 C7 C8 C9'.split()      # the way through, and what they remember on it
LIVELY=r'shout|yell|scream|squeal|loud|calling|happy|excit|thrill|wail|outrag|insult|furious|triumph|delight|proud|disgust|protest|bursting|panting|shocked|pain|heartbroken|grabbing|alarm|cheerful|grinning|from the heart|bossy|quick$|desperate|visitor|pushing|brisk|horrified'; QUIET=r'whisper|\blow\b|quiet|small|tired|careful|shy|cozy|eyes shut|very small|breath'
def table(p):
    o=[]
    for l in open(p):
        c=[q.strip() for q in l.strip().strip('|').split('|')]; m=re.match(r'([LOSHRBMC]\d+)°?$',c[0]) if len(c)>=5 else None
        if not m or c[1] not in WHO and c[1]!='HER': continue
        o.append((m[1],c[1],c[2],c[3],c[4],c[0].endswith('°')))
    return o
def jobs(p):
    J=[]
    for no,who,t,when,how,_ in table(p):
        for v in (['grown','miri'] if who=='HER' else [WHO[who]]):
            wh='whisper' in how or no=='C7'; a,b=re.search(LIVELY,how),re.search(QUIET,how); take='quiet' if wh or (b and '!' not in t and not re.search(r'\b[A-Z]{3,}\b',t)) else 'lively' if a or '!' in t or re.search(r'\b[A-Z]{3,}\b',t) else 'plain'
            if v=='elazar': take='lively'
            if v in('uncle','athenian'): take=v
            if v in('potter','roofman'): take='plain'
            for k in ((1,2) if no=='L44' else (1,)):
                j=dict(name=f"{no}{'b' if k==2 else ''}_{v}",voice=v,take=take,text=t,how=how)
                if no in SAID: j['said']=SAID[no] if k==1 else "Ellazaaaaar!!"
                if no in('L12','L44'): j['want']='Elazar'
                if wh: j['whisper']=True
                if no in SHOUT: j['shout']=True
                if v=='elazar': j['off']=1.
                j['block']='elazar' if v=='elazar' else 'straight' if no in STRAIGHT else {'L':'ladder','O':'oven','S':'stones','H':'home','R':'race','B':'bed','M':'remember','C':'cellar'}[no[0]]; J.append(j)
    return J
if __name__=='__main__':
    J=jobs(sys.argv[1]); os.makedirs(sys.argv[2],exist_ok=True); B={}
    [B.setdefault(j['block'],[]).append(j) for j in J]; [json.dump(L,open(f'{sys.argv[2]}/{b}.json','w'),indent=0,ensure_ascii=False) for b,L in B.items()]; print(len(J),{b:len(L) for b,L in B.items()}); 
    for j in J: print(j['name'].ljust(14),j['take'].ljust(8),'W' if j.get('whisper') else 'S' if j.get('shout') else ' ',j['text'],'|',j['how'])
