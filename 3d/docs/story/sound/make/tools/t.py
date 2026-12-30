import time,sys; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); from importlib import import_module; import librosa,json
S=import_module('fun-same'); F=import_module('fun-say'); t=time.time(); E=F.ear(); print('ear',time.time()-t)
x,sr=librosa.load(S.A+'/egypt/voice/v2-rope.mp3',sr=32000)
for i in range(3): t=time.time(); r=S.facts(x[i*40000:(i+2)*40000],sr,E); print(time.time()-t,r['hz'],r['db'])
