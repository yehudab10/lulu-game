# finished lines from ci/five-voices into ci/five-voices-six: the mp3 and their row in voices.js, in the order of that branch's lines.js. python togame.py key,key [2]   (2: season 2, onto ci/home-voices)
import sys,re,os,shutil,json,subprocess; A,B='/home/user/w/voices/3d/','/home/user/w/voicesix/3d/'
K=sys.argv[1].split(','); S2='2' in sys.argv[2:]; v='js/features/athome/voices.js' if S2 else 'js/features/fivemin/voices.js'; O='assets/athome/voice' if S2 else 'assets/fivemin/voice'; row=lambda s:{m[1]:m[0] for m in re.finditer(r'^    "?([\w-]+)"?: \["[^"]+", [\d.]+\],$',s,re.M)}
a,b=open(A+v).read(),open(B+v).read(); RA,RB=row(a),row(b)
W=lambda t:json.loads(subprocess.run(['node','--no-warnings','--input-type=module','-e',(f'import "{t}js/features/athome/lines.js"; ' if S2 else '')+f'import {{spoken,mark}} from "{t}js/features/fivemin/spoken.js"; console.log(JSON.stringify(spoken().map(l=>[l.key,mark(l.text)])))'],capture_output=True,text=True,check=True).stdout)
w=W(B); m=dict(w)
for k in K:
    assert m[k]==re.search(r'\["([^"]+)"',RA[k])[1],('words differ',k); RB[k]=RA[k]; os.makedirs(B+O,exist_ok=True); shutil.copy(f'{A}{O}/{k}.mp3',f'{B}{O}/{k}.mp3')
head,tail=b.split('export const VOICES = {\n'); open(B+v,'w').write(head+'export const VOICES = {\n'+''.join(RB[k]+'\n' for k,_ in w if k in RB)+'};'+tail.split('\n};',1)[1])
print('rows',len(row(b)),'->',len(row(open(B+v).read())))
