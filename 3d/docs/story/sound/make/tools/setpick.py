import json,sys
f='/home/user/w/voices/3d/docs/story/sound/make/five-lines.json'; d=json.load(open(f))
for a in sys.argv[1:]:
    k,_,v=a.partition('='); o=d['line'].setdefault(k,{})
    for q in v.split(','):
        if ':' in q: n,_,w=q.partition(':'); o[n]=w if n=='file' else float(w)
        else: o['pick']=q
json.dump(d,open(f,'w'),indent=1,ensure_ascii=True)
