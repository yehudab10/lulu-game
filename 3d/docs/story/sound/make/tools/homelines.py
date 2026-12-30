# season 2: athome/lines.js of ci/five-voices, put together from the builders' branches, scene by scene, words exactly as they stand there. python homelines.py   (SRC: which branch has the accepted scene)
import subprocess,re; R='/home/user/w/voices'; P='3d/js/features/athome/lines.js'
SRC={'1.1':'ci/home-lamp','1.2':'ci/home-lamp','1.3':'ci/home-lobby','1.4':'ci/home-lobby','1.5':'ci/home-rooms','1.6':'ci/home-rooms','1.7':'ci/home-rooms','1.8':'ci/home-rooms'}
show=lambda b:subprocess.run(['git','-C',R,'show',f'origin/{b}:{P}'],capture_output=True,text=True,check=True).stdout
def block(b,no):
    L=show(b).split('\n'); i=next(i for i,l in enumerate(L) if re.match(r'    // '+re.escape(no)+r'(?!\d)\b',l)); j=i+1
    while re.match(r'    [a-z0-9]+: \[',L[j]): j+=1
    return '\n'.join(L[i:j])
subprocess.run(['git','-C',R,'fetch','-q','origin'],check=True); head=show('ci/home-rooms').split('Object.assign(SAY, {')[0]; import os; os.makedirs(f'{R}/3d/js/features/athome',exist_ok=True)
open(f'{R}/{P}','w').write(head+'Object.assign(SAY, {\n'+'\n'.join(block(b,n) for n,b in SRC.items())+'\n});\nexport { SAY, WHO };\n')
