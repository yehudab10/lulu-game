import json,glob,sys
ks=sys.argv[2].split(',')
for d in sorted(glob.glob(sys.argv[1]+'/voices-*')):
    h=json.load(open(d+'/heard.json')); e=json.load(open(d+'/ends.json')) if glob.glob(d+'/ends.json') else {}
    for t in sorted(h):
        if t.split('.')[0] in ks: r=h[t]; q=e.get(t,{}); print(d[-1],t.split('.')[0],t[-4:],r['sc'],'like',r['like'],r['hz'],'pace',r['pace'],r['secs'],q.get('ipa'),'|',r['heard'],[x[1] for x in q.get('ends',[])],q.get('names'))
