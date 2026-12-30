import sys,json,numpy as np,soundfile as sf,librosa
C=json.load(open(sys.argv[1]))
for k in sys.argv[2].split(','):
    print('##',k)
    for t,c in sorted(((t,c) for t,c in C.items() if c['k']==k),key=lambda q:-q[1]['sc'])[:8]:
        x,sr=sf.read(c['f']); e=librosa.feature.rms(y=x.astype('f'),frame_length=480,hop_length=120)[0]; on=np.where(20*np.log10(e/e.max()+1e-6)>-32)[0]; d=np.diff(on); i=np.where(d>20)[0]; print('  ',t.split('.')[1],c['own'],c['m'],c['hz'],'Hz',c['secs'],'pauses',[f'{on[j]*120/sr-on[0]*120/sr:.2f}+{d[j]*120/sr:.2f}' for j in i],c['heard'])
