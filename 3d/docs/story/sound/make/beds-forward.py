"""The crowd under Jerusalem's street, courtyard and feast ran backwards (recording 360702). This takes exactly that layer out of the three finished beds and lays a crowd under them that runs forward; everything else in them (the single people, the birds, the fire) stays as it was.
   python beds-forward.py outdir      CC0 = a folder with 360702.wav and 846900.mp3 · BEDS = the beds as they were (git show 6a7135e9c:3d/assets/story/jerusalem/sound/bed-street.mp3 …)
How the old layer is known: jerusalem.py makes it out of the recording without any chance in it, so it can be made again, sample for sample; how loud it lies in the bed, the bed itself says."""
import os,sys,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); out,sys.argv=sys.argv[1],sys.argv[:1]
from sea import *; B=18.; BEDS=os.environ['BEDS']
def dec(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def loop(x,s=1.5): n=S(s); w=np.linspace(0,np.pi/2,n); y=x[:-n].copy(); y[:n]=x[:n]*np.sin(w)+x[-n:]*np.cos(w); return y      # (egypt.py's)
old=lambda lo,hi: loop(bp(np.resize(loop(load(f'{C}/360702.wav')[::-1]),S(B+1.5)),lo,hi,2))
def new(lo,hi):      # as at the sea: four stretches of one hall full of people, each a little lower or higher than it was, over each other, until no word is left in it
    x=sum(g*unit(ring(speed(bp(f(846900,a,a+23),120,1500),k),B,3.)) for a,k,g in((4,.94,1.),(29,.88,.9),(56,1.03,.8),(92,.86,.8))); return rbp(even(x,1.,.35),lo,hi)
if __name__=='__main__':
    os.makedirs(out,exist_ok=True)
    for b,lo,hi in(('street',200,800),('yard',170,600),('feast',180,800)):
        y=dec(f'{BEDS}/bed-{b}.mp3'); p=old(lo,hi); n=min(len(y),len(p)); y,p=y[:n],p[:n]; F,Q=np.fft.rfft(y),np.fft.rfft(p); q=np.fft.rfftfreq(n,1/SR); w=(q>lo*.6)&(q<hi*2.5); W2=1/(uniform_filter1d(np.abs(F)**2,4001)+1e-9)      # (where the bed is quiet, one hears the layer best)
        def there(F): return ((F*np.conj(Q)*W2)[w].sum()/(np.abs(Q)**2*W2)[w].sum()).real
        g=there(F); left=there(F-g*Q); z=y-g*p; m=new(lo,hi)[:n]; z=z+unit(m)*g*rms(p); print(b,'old layer %.1f dB, the bed %.1f dB, of it left %.4f'%(20*np.log10(g*rms(p)),20*np.log10(rms(y)),left/g),'the new bed %.1f dB'%(20*np.log10(rms(z))))
        sf.write(f'{out}/bed-{b}.wav',z,SR,subtype='PCM_24'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{out}/bed-{b}.wav','-ac','1','-ar','32000','-c:a','libmp3lame','-q:a','4','-map_metadata','-1',f'{out}/bed-{b}.mp3'],check=True); print(os.path.getsize(f'{out}/bed-{b}.mp3')//1024,'KB')
