import json,sys,glob
for d in sys.argv[1].split(','):
    h=json.load(open(d+'/heard.json')); e=json.load(open(d+'/ends.json')); K=sys.argv[2].split(',') if len(sys.argv)>2 else None
    for k,r in sorted(h.items()):
        if K and k.split('.')[0] not in K: continue
        print(k.ljust(26),r['sc'],'ok',r['ok'],'hz',r['hz'],'like',r['like'],'pace',r['pace'],r['secs'],r['heard'][:80],[q[2] for q in e.get(k,{}).get('ends',[])],e.get(k,{}).get('ipa','')[:40])
