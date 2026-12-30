import json,sys,glob,os
K=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None; top=int(sys.argv[3]) if len(sys.argv)>3 else 99; R={}
for d in sorted(glob.glob(sys.argv[1]+'/voices-*'))+sorted(glob.glob(sys.argv[1]+'/voices-*/cut')):
    if not os.path.exists(d+'/heard.json') or not os.path.exists(d+'/ends.json'): continue
    h=json.load(open(d+'/heard.json')); e=json.load(open(d+'/ends.json'))
    for k,r in h.items():
        if k in e and (not K or k.split('.')[0] in K): R.setdefault(k.split('.')[0],[]).append((r['sc'],k,r,e[k]))
for k in sorted(R):
    print('##',k,len(R[k]))
    for sc,n,r,e in sorted(R[k],key=lambda q:-q[0])[:top]: print('  ',n.split('.')[1].ljust(14),sc,'ok',r['ok'],'hz',r['hz'],'like',r['like'],'sw',r['swing'],r['secs'],'gap',r.get('gap','-'),'|',r['heard'][:70],[(q[1],q[2]) for q in e['ends']],e['ipa'][:60])
