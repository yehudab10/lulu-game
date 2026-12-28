"""Do new lines sound like the person who is in the game? Numbers only: nobody listens here.
python fun-same.py game out.json                      cuts the game's own lines out of its mp3s (assets/story/…/voice/v2-*) and measures them
python fun-same.py new folder-of-fun-say out.json     measures the new ones the same way: put through the same room, level and mp3 first
python fun-same.py table out.json                     → the table
like = cosine of ECAPA speaker vectors against the middle of all the person's game lines (a game line is held against the middle of the OTHERS)."""
import sys,os,json,glob,subprocess,collections; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
import numpy as np,soundfile as sf,librosa; A=os.path.abspath(H+'/../../../../assets/story'); NAME=dict(hadas='noa',chanan='uri',senbi='paser')
CH=dict(jerusalem=('her','grown','miriam','miri','father','mother','mama','yose','shimon','oldshimon','elazar','tall','potter'),egypt=('her','grandpa','chanan','hadas','meryt','senbi'))
GROWN={'door','thin','elazar','knocking','three','again','loaf','lid','below','hollow','field','morning','after','burning','ground'}; FAR={'wall','knock','lentils'}
def facts(y,sr,E):
    from voice import loud; z=librosa.resample(y.astype('f'),orig_sr=sr,target_sr=16000); g,v,_=librosa.pyin(z,fmin=60,fmax=650,sr=16000,hop_length=512); g=g[v]
    on=np.where(np.abs(y)>np.abs(y).max()*.03)[0]; return dict(secs=round((on[-1]-on[0])/sr,2),hz=round(float(np.median(g))) if len(g) else 0,lo=round(float(np.percentile(g,10))) if len(g) else 0,hi=round(float(np.percentile(g,90))) if len(g) else 0,db=round(float(loud(librosa.resample(y.astype('d'),orig_sr=sr,target_sr=48000))),1),e=[round(float(a),4) for a in E(z,16000)])
def syl(t): import re; return max(1,sum(len(re.findall(r'[aeiouy]+',w)) or 1 for w in re.findall(r"[a-z']+",t.lower())))
def packed(f,ch):      # what the pack does to a line: a little room, level, mp3
    from voice import load,room,bp,fade,loud,SR,fftconvolve; x=fade(bp(load(f),75,None),.02,.07); ir,w=(room(.34,4.,3000,12,.5)[:,0],.22) if ch=='jerusalem' else (room(.26,3.4,2300,11,.55)[:,0],.30)
    y=np.concatenate([x,np.zeros(int(.1*SR))]); x=fade(y+fftconvolve(y,ir)[:len(y)]*w,.004,.12); x=x*10**((-18-loud(x))/20); x*=min(1,.79/np.abs(x).max()); sf.write('/tmp/fs_.wav',x,SR,subtype='PCM_16'); p=dict(check=True); subprocess.run('ffmpeg -loglevel error -y -i /tmp/fs_.wav -ac 1 -ar 32000 -c:a libmp3lame -b:a 56k /tmp/fs_.mp3'.split(),**p); return librosa.load('/tmp/fs_.mp3',sr=32000)
if __name__=='__main__':
    c=sys.argv[1]; out=sys.argv[-1]; R=json.load(open(out)) if os.path.exists(out) else {}
    if c!='table':
        from importlib import import_module; F=import_module('fun-say'); E=F.ear()
    if c=='game':
        for ch in CH:
            T={l['id']:l['text'] for l in json.load(open({'jerusalem':'je.json','egypt':'eg.json'}[ch]))}
            for j in sorted(glob.glob(f'{A}/{ch}/voice/v2-*.json')):
                s=os.path.basename(j)[3:-5]
                if s in FAR and ch=='egypt': continue      # (through a wall)
                x,sr=librosa.load(j[:-4]+'mp3',sr=32000)
                for k,(a,b) in json.load(open(j)).items():
                    who=k.rsplit('-',1)[0]; who='grown' if ch=='jerusalem' and who=='her' and s in GROWN else who
                    if who not in CH[ch] or b-a<.9 or k not in T or sum(r['voice']==('e_' if ch=='egypt' else '')+who for r in R.values())>=30: continue      # (thirty lines a person are enough)
                    n=f"{'e_' if ch=='egypt' else ''}{who}|{s}|{k}"
                    if n not in R: y=x[int(a*sr):int(b*sr)]; R[n]=dict(facts(y,sr,E),voice=n.split('|')[0],text=T[k],kind='game',syl=syl(T[k])); 
                json.dump(R,open(out,'w'))
            print(ch,len(R),flush=True)
    if c=='new':
        D=sys.argv[2]; L=json.load(open(D+'/heard.json')); J={j['name']:j for f in glob.glob('jobs*.json') for j in json.load(open(f))}
        for n,h in L.items():
            if n not in J: continue
            y,sr=packed(f'{D}/{n}.wav','egypt' if h['voice'].startswith('e_') else 'jerusalem'); t=J[n]['text']; R['new|'+n]=dict(facts(y,sr,E),voice=h['voice'],text=t,kind='new',syl=syl(t),ok=h['ok'],heard=h['heard'],take=h['take'],whisper=bool(J[n].get('whisper')))
        json.dump(R,open(out,'w')); print(len(R))
    if c=='table':
        G=collections.defaultdict(list); N=collections.defaultdict(list); [(G if r['kind']=='game' else N)[r['voice']].append((k,r)) for k,r in R.items()]; u=lambda v:v/np.linalg.norm(v); S={v:np.array([r['e'] for _,r in L]) for v,L in G.items()}; M={v:u(e.mean(0)) for v,e in S.items()}
        print('voice        game lines  game~game median (10%)   new~game        nearest other   words  Hz game → new     syll/s game → new')
        for v in G:
            e=S[v]; own=[float(u(e.sum(0)-x)@x) for x in e]; q=N.get(v,[]); lk=[float(np.array(r['e'])@M[v]) for _,r in q]; oth=[max((float(np.array(r['e'])@M[o]),o) for o in M if o!=v and o.startswith('e_')==v.startswith('e_')) for _,r in q]; f=lambda L,k:np.median([r[k] for _,r in L]); sp=lambda L:np.median([r['syl']/r['secs'] for _,r in L])
            print(v.ljust(12),str(len(e)).rjust(4),'  %.2f (%.2f)'%(np.median(own),np.percentile(own,10)),'  ',[round(x,2) for x in lk],[f'{a:.2f} {b}' for a,b in oth],[r['ok'] for _,r in q],'%d..%d → %s'%(f(G[v],'lo'),f(G[v],'hi'),'%d..%d'%(f(q,'lo'),f(q,'hi')) if q else ''),'%.1f → %s'%(sp(G[v]),'%.1f'%sp(q) if q else ''))
            for (k,r),x,o in zip(q,lk,oth): print('     ',k[4:].ljust(26),'%.2f'%x,'rank %d%%'%round(100*np.mean([y<x for y in own])),'other %.2f %s'%o,r['ok'],f"{r['hz']} Hz",f"{r['secs']} s",'whisper' if r['whisper'] else '','' if r['ok']>.93 else 'heard: '+r['heard'])
