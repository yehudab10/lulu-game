import json,sys,numpy as np,wave,subprocess,os
from PIL import Image,ImageDraw
d,out=sys.argv[1:3]; L=json.load(open(d+'/log.json')); SR=44100; n=len(L['dots']); N=int(SR*(n/30+1)); a=np.zeros(N); rng=np.random.default_rng(3)
def add(x,t):
    i=int(t*SR); 
    if i<0 or i>=N: return
    x=x[:N-i]; a[i:i+len(x)]+=x
for h in L['heard']:
    t0=h[0]-L['t0']
    if h[1]=='t':
        _,_,f,dur,ty,vol,to,when=h; m=int(SR*dur); t=np.arange(m)/SR; fr=f*(to/f)**(t/dur) if to else np.full(m,f); ph=np.cumsum(fr)/SR; s={'sine':np.sin(2*np.pi*ph),'square':np.sign(np.sin(2*np.pi*ph))*.8,'triangle':2/np.pi*np.arcsin(np.sin(2*np.pi*ph)),'sawtooth':2*(ph%1)-1}[ty]; e=np.where(t<.008,t/.008,1)*vol*(0.0001/vol)**(np.maximum(0,t-.008)/max(1e-3,dur-.008)); add(s*e,t0+when)
    else:
        _,_,dur,vol,f,when=h; m=int(SR*dur); x=(rng.random(m)*2-1)*(1-np.arange(m)/m); w=2*np.pi*f/SR; al=np.sin(w)/1.6; b0=al;a0=1+al;a1=-2*np.cos(w);a2=1-al; y=np.zeros(m); x1=x2=y1=y2=0.
        for i in range(m):
            v=(b0*x[i]-b0*x2-a1*y1-a2*y2)/a0; x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v
        add(y*vol,t0+(when or 0))
p=np.abs(a).max(); print('peak',p); a=a/max(1,p/.95)*(1 if p>=.95 else .95/p*.8)
w=wave.open(d+'/a.wav','wb'); w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes());w.close()
for i,q in enumerate(L['dots']):
    if not q: continue
    f=f'{d}/f{i:04d}.jpg'; im=Image.open(f).convert('RGB'); k=im.width/L['w']; o=Image.new('RGBA',im.size,(0,0,0,0)); g=ImageDraw.Draw(o); x,y=q[0]*k,q[1]*k; r=15*k; g.ellipse([x-r,y-r,x+r,y+r],fill=(255,255,255,90),outline=(255,255,255,210),width=int(2*k)); im.paste(Image.alpha_composite(im.convert('RGBA'),o).convert('RGB')); im.save(f,quality=88)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',d+'/f%04d.jpg','-i',d+'/a.wav','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-c:v','libx264','-pix_fmt','yuv420p','-crf','24','-c:a','aac','-shortest',out],check=True); print(out,os.path.getsize(out)//1024,'KB')
