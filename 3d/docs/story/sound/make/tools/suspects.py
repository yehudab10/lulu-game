# season 1's weak ones by measure: nearest person among everybody's lines of about the same length. python suspects.py
import json,numpy as np; C=json.load(open('v1/scan.json')); Z=np.load('v1/emb.npz'); K=[k for k in C]; X=np.stack([Z[k] for k in K]); X=X/np.linalg.norm(X,axis=1,keepdims=True); W=[C[k]['who']+('~' if C[k]['hush'] else '') for k in K]; S=np.array([C[k]['secs'] for k in K]); out=[]
for i,k in enumerate(K):
    near=np.exp(-np.abs(np.log(S/S[i]))/.45); near[i]=0; q={}
    for w in set(W):
        j=[n for n in range(len(K)) if W[n]==w and n!=i]
        if len(j)<4: continue
        c=(X[j]*near[j][:,None]).sum(0); q[w]=float(X[i]@c/np.linalg.norm(c))
    own=q.pop(W[i],None)
    if own is None: continue
    base=W[i].rstrip('~'); r={w:v for w,v in q.items() if w.rstrip('~')!=base}; o=max(r,key=r.get); C[k].update(own2=round(own,2),o2=o,on2=round(r[o],2)); out.append((own-r[o],k))
json.dump(C,open('v1/scan2.json','w'),ensure_ascii=False); out.sort()
f=lambda k:f"{C[k]['beat']:6} {k:14} {C[k]['who']:8} own {C[k].get('own2')} next {C[k].get('o2')} {C[k].get('on2')} {C[k]['secs']}s {C[k]['lufs']} edge {C[k]['edge']} raw {C[k]['raw']} | {C[k]['text']}"
print('== nearer to somebody else, or within .08'); [print(f(k)) for m,k in out if m<.08]
print('== starts or ends loud'); [print(f(k)) for k in K if (C[k]['raw'] and max(C[k]['raw'])>-22) or max(C[k]['edge'])>-16]
print('== level'); [print(f(k)) for k in K if abs(C[k]['lufs']+18.5)>1.2 and '~' not in k]
print('== the ones named'); [print(f(k),'margin %.2f'%m) for m,k in out if k in 'yesworth whohasbunim theressoup rolls youreup bubbeknows ettieno comeinsoup sitdoesnt yourelate forawalk annoyed'.split()]
