import sys; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); sys.dont_write_bytecode=True
import importlib,json; D=sys.argv[1]; sys.argv=['x']; V=importlib.import_module('five-voice')
J={}
for t in json.load(open(D+'/heard.json')): J.setdefault(t.split('~')[0],None)
for l in V.lines(""): 
    for n in J:
        if n.split('+')[0]==f"{l['key']}.{l['mark']}": J[n]=dict(l,line=l['text'])
print(len(J),[k for k in J if not J[k]]); V.measure(D,{k:v for k,v in J.items() if v})
