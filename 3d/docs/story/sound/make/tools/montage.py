import sys,json,glob,os,numpy as np,soundfile as sf,librosa,subprocess; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); from importlib import import_module; F=import_module('fun-same'); from voice import loud
R=json.load(open('same.json')); o=[np.zeros(9600)]; at=.3; L=[]
TX=json.load(open('je.json'))+json.load(open('eg.json'))
W=[('her','shappira_egg'),('grown','shappira17_not-cheating'),('miriam','miriam_left'),('miri','miriam18_eyes'),('elazar','elazar_cousin'),('father','abba_goat'),('mother','ima_sandals'),('yose','yose_gets-wet'),('shimon','shimon_waved'),('oldshimon','shimon60_waved'),('e_her','atara_wall'),('e_hadas','noa_sandals'),('e_grandpa','grandpa_hid'),('e_chanan','uri_scratch'),('e_meryt','meryt_onion'),('e_senbi','paser_sticky')]
over=dict(a.split('=') for a in sys.argv[1:])
for v,n in W:
    n=over.get(v,n)
    if not os.path.exists(f'out/lines/{n}.wav'): print('no',n); continue
    ch='egypt' if v[:2]=='e_' else 'jerusalem'; new=R.get('new|'+n); d=new['secs'] if new else 2; q=[(abs(r['secs']-max(d,1.8)),k) for k,r in R.items() if r['voice']==v and r['kind']=='game']; k=min(q)[1]; s,i=k.split('|')[1:]; p=f'{F.A}/{ch}/voice/v2-{s}'; a,b=json.load(open(p+'.json'))[i]; x,_=librosa.load(p+'.mp3',sr=32000); x=x[int(a*32000):int(b*32000)].astype('d'); x=x*10**((-18-loud(librosa.resample(x,orig_sr=32000,target_sr=48000)))/20)
    y,_=F.packed(f'out/lines/{n}.wav',ch); 
    for z,w,t in((x,'old',R[k]['text']),(y,'new',new['text'] if new else n)): L.append(f'{int(at//60)}:{at%60:04.1f}  {w}  {n.split("_")[0]:12s} {t}'); g=.45 if w=='old' else 1.1; o+=[z,np.zeros(int(g*32000))]; at+=len(z)/32000+g
sf.write('/tmp/m_.wav',np.clip(np.concatenate(o),-1,1),32000); subprocess.run('ffmpeg -loglevel error -y -i /tmp/m_.wav -c:a libmp3lame -b:a 96k samples/old-new-all.mp3'.split(),check=True); open('samples/old-new-all.txt','w').write('\n'.join(L)); print('\n'.join(L))
