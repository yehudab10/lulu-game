import sys,glob,soundfile as sf; sys.path.insert(0,'/home/user/story-sound/3d/docs/story/sound/make'); sys.dont_write_bytecode=True; from importlib import import_module
a=sys.argv[1:]; sys.argv=['x']; V=import_module('five-voice')
for q in a: src,out=q.split('=>'); x,sr=sf.read(src); y=V.treat(x,'out',-18.); sf.write(out,y,sr,subtype='PCM_24'); print(out,sr,round(len(y)/sr,2),'%.1f'%V.loud(y),round(float(abs(y).max()),2))
