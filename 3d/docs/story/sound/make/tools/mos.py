import sys,numpy as np,librosa; from speechmos import dnsmos
for f in sys.argv[1:]:
    y,_=librosa.load(f,sr=16000); y,_=librosa.effects.trim(y,top_db=40); y=np.pad(y,(0,max(0,16000*2-len(y)))); m=dnsmos.run(np.clip(y/abs(y).max()*.7,-1,1).astype('f'),16000); print(f.split('/')[-1].ljust(26),'ovrl %.2f sig %.2f bak %.2f'%(m['ovrl_mos'],m['sig_mos'],m['bak_mos']))
