# from cast.json + emb.npz: per person the takes in order; python cast8.py s2 platz,…
import sys,json,numpy as np; G=sys.argv[1]; Z=json.load(open(G+'/cast.json')); B=np.load(G+'/emb.npz')
for w in sys.argv[2].split(','):
    print('##',w)
    for n in sorted((n for n in Z if n[:len(w)]==w and len(n.split('_')[0])==len(w)+1),key=lambda n:Z[n]['near'][0][0]):
        r=Z[n]; print(' ',n.ljust(12),'%4.1fs ok%.2f %3dHz(%d-%d) pace%.1f unev%.2f long%.1f mos%s synth%.2f narr%.2f'%(r['secs'],r['ok'],r['hz'],r['lo'],r['hi'],r['pace'],r['uneven'],r['longest'],r['mos'],r['synth'],r['narr']),' '.join(f'{k}{v}' for v,k in r['near'][:4]))
