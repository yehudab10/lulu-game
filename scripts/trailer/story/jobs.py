import json,sys   # jobs.py <picks: comma list or 'all'> [test: k stills]  → the JSON page.js wants
S=json.load(open(__file__.replace("jobs.py","scenes.json"))); k=int(sys.argv[2]) if len(sys.argv)>2 else 0; o=[]
for n in (S if sys.argv[1]=="all" else sys.argv[1].split(",")):
    j=dict(S[n],name=n)
    if k: j["every"]=j["n"]//k; j["n"]=k
    o.append(j)
print(json.dumps(o))
