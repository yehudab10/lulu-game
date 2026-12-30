import sys,glob,os,numpy as np,soundfile as sf,torch,librosa; torch.set_num_threads(2); sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); sys.dont_write_bytecode=True
from importlib import import_module
FS=import_module('fun-say'); E=FS.ear()
def e(f): x,sr=sf.read(f); return E(x,sr)
G={'lulu':['takes/v2/lulua_3','takes/fa/lulu_22']+[f'takes/five/{n}' for n in('luluc_1','luluc_3','lulue_1','lulue_2','lulue_3','luluf_1','luluf_2')],'dina':['takes/fa/dina_24']+[f'takes/five/{n}' for n in('dinab_2','dinab_3','dinac_2','dinac_3')],'bubbe':['takes/fa/bubbe_5']+[f'takes/five/{n}' for n in('bubbea_1','bubbea_3','bubbeb_1','bubbeb_3','bubbec_1','bubbec_3')],'mirel':[f'takes/five/{n}' for n in('mirela_2','mirela_3','mirelb_1','mirelb_3','mirelc_1','mirelc_3')]}
for g,F in G.items():
    V=[e(f+'.wav') for f in F]; print(g); [print('  ',os.path.basename(f).ljust(10),' '.join('%.2f'%(a@b) for b in V)) for f,a in zip(F,V)]
