# lines.js of ci/five-voices gets the lines of chapter 6 from the builders' branches, block by block (words exactly as they stand there)
import subprocess,re
P='3d/js/features/fivemin/lines.js'; R='/home/user/w/voices'
def show(b): return subprocess.run(['git','-C',R,'show',f'origin/{b}:{P}'],capture_output=True,text=True,check=True).stdout.split('\n')
def block(b,no):      # from "// 6.7 …" to the next heading or the end of SAY
    L=show(b); i=next(i for i,l in enumerate(L) if re.match(r'    // '+re.escape(no)+r'\b(?!\d)',l)); j=i+1
    while re.match(r'    [a-z0-9]+: \[',L[j]): j+=1
    return L[i:j]
SRC={'6.1':'ci/five-six','6.3':'ci/five-water','6.4':'ci/five-water','6.7':'ci/five-six','6.8':'ci/five-door','6.9':'ci/five-door','6.10':'ci/five-door'}
f=f'{R}/{P}'; L=open(f).read().split('\n')
for no in SRC:      # what is here from an earlier time goes first
    k=[i for i,l in enumerate(L) if re.match(r'    // '+re.escape(no)+r'\b(?!\d)',l)]
    if k:
        i=k[0]; j=i+1
        while re.match(r'    [a-z0-9]+: \[',L[j]): j+=1
        del L[i:j]
def put(before,nos):
    i=next(i for i,l in enumerate(L) if re.match(before,l)); L[i:i]=[q for n in nos for q in block(SRC[n],n)]
put(r'    // 6\.2',['6.1']); put(r'    // 6\.5',['6.3','6.4'])
i=max(i for i,l in enumerate(L) if re.match(r'    iknowisaid:',l))+1; L[i:i]=[q for n in ('6.7','6.8','6.9','6.10') for q in block(SRC[n],n)]
t='\n'.join(L)
for w,b in (('radio','ci/five-six'),('bagelman','ci/five-water')):
    e=re.search(w+r': \["[^"]+", "#[0-9a-f]+"\]','\n'.join(show(b)))[0]
    if e not in t: t=t.replace('export const WHO = { ','export const WHO = { '+e+', ',1)
open(f,'w').write(t)
