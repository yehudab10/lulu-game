# likeness of chosen casting takes to each other and to named season 1 people: python pair.py s2[,s3] a,b,c [who,who]
import sys,json,numpy as np; B={}
for g in sys.argv[1].split(','): B.update(np.load(g+'/emb.npz'))
N=sys.argv[2].split(','); print(' '*12,' '.join(n[-8:].rjust(8) for n in N))
for a in N: print(a.ljust(12),' '.join(('%8.2f'%float(B[a]@B[b]) if a!=b else '       -') for b in N))
if len(sys.argv)>3:
    import soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'; sys.path.insert(0,M); W=sys.argv[3].split(','); sys.argv=['x']; from importlib import import_module; V=import_module('five-voice'); E=import_module('fun-say').ear(); O={w:E(*sf.read(f'{M}/takes-five/say/{V.WHO[w]}.flac')) for w in W}
    for a in N: print(a.ljust(12),' '.join(f'{w} {float(B[a]@O[w]):.2f}' for w in W))
