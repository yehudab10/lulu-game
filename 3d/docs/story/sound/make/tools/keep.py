# raw takes of a round → takes/<folder>/ (only on ci/five-voices; chapter6 or home1, home2 …): python keep.py <round's folder> <number> [folder]
import sys,glob,os,shutil,subprocess,json; M='/home/user/w/voices/3d/docs/story/sound/make'; g,no=sys.argv[1:3]; OUTDIR=sys.argv[3] if len(sys.argv)>3 else 'chapter6'
S={}      # the ten best of every line (a cut one: the whole take it came from); the numbers of all
for f in glob.glob(g+'/voices-*/heard.json')+glob.glob(g+'/voices-*/cut/heard.json'):
    if os.path.exists(f.replace('heard','ends')):
        e=json.load(open(f.replace('heard','ends')))
        for t,r in json.load(open(f)).items():
            if t in e: S.setdefault(t.split('.')[0],{}); S[t.split('.')[0]][t]=max(r['sc'],S[t.split('.')[0]].get(t,-9))
P=json.load(open(M+'/five-lines.json'))['line']; KEEP={t for k,q in S.items() for t in sorted(q,key=lambda t:-q[t]-(99 if t.endswith(P.get(k,{}).get('pick','?')) else 0))[:10]}
for d in sorted(glob.glob(g+'/voices-*')):
    a=os.path.basename(d)
    for s,tag in (('',''),('/cut','-cut')):
        if not os.path.isdir(d+s): continue
        for j in ('heard','ends'):
            if os.path.exists(f'{d}{s}/{j}.json'): shutil.copy(f'{d}{s}/{j}.json',f'{M}/takes/{OUTDIR}/gh{no}-{a}{tag}-{j}.json')
        for f in glob.glob(d+s+'/*.wav'):
            o=f'{M}/takes/{OUTDIR}/gh{no}-{a}{tag}-{os.path.basename(f)[:-4]}.flac'
            if tag or os.path.basename(f)[:-4] not in KEEP: continue      # (cuts can be made again from the whole takes)
            os.path.exists(o) or subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,o],check=True)
