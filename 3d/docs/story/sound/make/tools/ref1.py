# second references out of finished lines of the same person (the raw takes): python ref1.py
import json,numpy as np,soundfile as sf,sys; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); sys.argv=['x']
from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); L={l['key']:l for n in '123456' for l in V.lines(n)}; J=json.load(open(M+'/takes-five/say/words.json'))
for n,ks in dict(b5q=['sucheears','thatsall','inslippers'],m5q=['leftitoff','ifsheknocks','everynightup'],f5q=['atape','holdthis','lighton'],p5q=['itsfriday','stillhaveit','sitdoesnt']).items():
    y=[];w=[]
    for k in ks:
        if k not in L: print('no line',k); continue
        x,sr=sf.read(f"{M}/takes/chosen/{k}.{L[k]['mark']}.flac"); on=np.where(abs(x)>abs(x).max()*.02)[0]; x=x[max(0,on[0]-600):on[-1]+1500]; x=x/abs(x).max()*.75; m=240; x[:m]*=np.linspace(0,1,m); x[-m:]*=np.linspace(1,0,m); y+=[x,np.zeros(int(.35*sr))]; w.append(V.said(L[k]))
    y=np.concatenate(y[:-1]); sf.write(f'{M}/takes-five/say/{n}.flac',y,sr); J[n]=' '.join(w); base=V.WHO[L[ks[-1]]['who']]; b=E(*sf.read(f'{M}/takes-five/say/{base}.flac')); print(n,'%.1f s'%(len(y)/sr),J[n],'like %.2f'%float(E(y,sr)@b))
json.dump(J,open(M+'/takes-five/say/words.json','w'),ensure_ascii=False,indent=1)
