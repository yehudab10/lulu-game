import sys,librosa,numpy as np,parselmouth
for f in sys.argv[1:]:
    x,sr=librosa.load(f,sr=24000); p=parselmouth.Sound(x.astype(float),sr).to_pitch(0.01,150,650); q=p.selected_array['frequency']; print(f[-40:],' '.join('%d'%v if v else '.' for v in q[::4]))
