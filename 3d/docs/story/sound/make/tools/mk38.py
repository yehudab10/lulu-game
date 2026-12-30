import glob,numpy as np,soundfile as sf; M='/home/user/w/voices/3d/docs/story/sound/make'
a,sr=sf.read(glob.glob('g1/voices-*/cut/thatsme38.7stj2c+1~2.wav')[0]); b,_=sf.read(glob.glob('g1/voices-*/cut/thatsme38.7stj2c+2~8.wav')[0])
t=lambda x:(lambda on:x[max(0,on[0]-int(.02*sr)):on[-1]+int(.03*sr)])(np.where(abs(x)>abs(x).max()*.03)[0]); a,b=t(a).copy(),t(b).copy(); r=lambda x:np.sqrt((x**2).mean())
for x in (a,b): u=int(.008*sr); x[:u]*=np.linspace(0,1,u); x[-3*u:]*=np.linspace(1,0,3*u)
b*=r(a)/r(b)*10**(-7/20); y=np.r_[a,np.zeros(int(.5*sr)),b]; sf.write(M+'/takes-five/shouts/thatsme38.flac',y,sr); print(len(a)/sr,len(b)/sr,len(y)/sr)
