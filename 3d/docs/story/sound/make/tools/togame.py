# finished lines from ci/five-voices into ci/five-voices-six: the mp3 and their row in voices.js, in the order of that branch's lines.js. python togame.py key,key [2]   (2: season 2, onto ci/home-voices)
import sys,re,os,shutil,json,subprocess,tempfile; A,B='/home/user/w/voices/3d/','/home/user/w/voicesix/3d/'
K=sys.argv[1].split(','); S2='2' in sys.argv[2:]; v='js/features/athome/voices.js' if S2 else 'js/features/fivemin/voices.js'; O='assets/athome/voice' if S2 else 'assets/fivemin/voice'; row=lambda s:{m[1]:m[0] for m in re.finditer(r'^    "?([\w-]+)"?: \["[^"]+", [\d.]+\],$',s,re.M)}
a,b=open(A+v).read(),open(B+v).read(); RA,RB=row(a),row(b)
def W(t):      # every file of lines there is (towlines, waylines, platzlines …), only the words: what else such a file fetches (the stage, the fade) needs a browser and is left out
    d,x=t+'js/features/athome/',''; tmp=tempfile.mkdtemp()
    for f in (['lines.js',*sorted(f for f in os.listdir(d) if f.endswith('lines.js') and f!='lines.js')] if S2 else []):
        q=re.sub(r'^import .*?from "([^"]+)";?.*$',lambda m:m[0].replace(m[1],os.path.normpath(d+m[1])) if m[1].endswith('/lines.js') else '',re.sub(r'^import "[^"]+";?.*$','',open(d+f).read(),flags=re.M),flags=re.M) if f!='lines.js' else ''; u=f'{tmp}/{f[:-3]}.mjs'
        if q: open(u,'w').write(q)
        x+=f'await import("{u if q else d+f}"); '
    return json.loads(subprocess.run(['node','--no-warnings','--input-type=module','-e',x+f'const {{spoken,mark}} = await import("{t}js/features/fivemin/spoken.js"); console.log(JSON.stringify(spoken().map(l=>[l.key,mark(l.text)])))'],capture_output=True,text=True,check=True).stdout)
w=W(B); m=dict(w)
for k in K:
    assert m[k]==re.search(r'\["([^"]+)"',RA[k])[1],('words differ',k); RB[k]=RA[k]; os.makedirs(B+O,exist_ok=True); shutil.copy(f'{A}{O}/{k}.mp3',f'{B}{O}/{k}.mp3')
head,tail=b.split('export const VOICES = {\n'); open(B+v,'w').write(head+'export const VOICES = {\n'+''.join(RB[k]+'\n' for k,_ in w if k in RB)+'};'+('\n'+tail).split('\n};',1)[1])
if S2:      # what's said in which scene, too: only lines that have come over
    B2=r'export const SCENES = \{\n.*?\};'; s=re.search(B2,a,re.S)[0]; L=[(n,[k for k in json.loads(q) if k in RB]) for n,q in re.findall(r'^    ("[\d.]+"): (\[.*\]),$',s,re.M)]
    c=open(B+v).read(); c=c.replace(re.search(B2,c,re.S)[0],'export const SCENES = {\n'+''.join(f'    {n}: {json.dumps(q)},\n' for n,q in L if q)+'};'); open(B+v,'w').write(c)
print('rows',len(row(b)),'->',len(row(open(B+v).read())))
