import json,glob,sys
D=sys.argv[1]; h=json.load(open(D+'/heard.json')); e=json.load(open(D+'/ends.json'))
for t in sorted(h): r=h[t]; q=e.get(t,{}); print(t.split('.')[0],t[-4:],r['sc'],'like',r['like'],r['hz'],'swing',r['swing'],'pace',r['pace'],r['secs'],q.get('ipa'),'|',r['heard'],[x[1] for x in q.get('ends',[])],q.get('names'))
