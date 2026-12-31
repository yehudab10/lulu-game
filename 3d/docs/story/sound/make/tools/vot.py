# is a line's first sound a k or a g? the breath between the burst and the voice (ms): k 50 to 90, g under 30. python vot.py wav…
import sys,numpy as np,librosa,parselmouth
for f in sys.argv[1:]:
    x,sr=librosa.load(f,sr=24000); x=x.astype(float); e=np.sqrt(np.convolve(x**2,np.ones(48)/48,'same')); b=np.where(e>e.max()*.04)[0][0]; p=parselmouth.Sound(x,sr).to_pitch_ac(0.002,75,very_accurate=False,voicing_threshold=.5,pitch_ceiling=500); t=p.xs(); v=p.selected_array['frequency']>0; on=next((t[i] for i in range(len(t)-6) if v[i:i+6].all() and t[i]>b/sr-.01),None); print(f[-52:],'%.0f ms'%((on-b/sr)*1000) if on else '?')
