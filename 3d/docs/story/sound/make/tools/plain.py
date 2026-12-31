# how plainly something is said: melody (10 to 90 %, half tones), how far the most stressed word stands out in pitch (peak over the middle, half tones) and in loudness (dB), syllables a second without the pauses, the longest pause, roughness. python plain.py file=text …   or as a module: plain(x,sr)
import numpy as np,parselmouth as P,re; from parselmouth.praat import call
def plain(x,sr,text=''):
    s=P.Sound(np.asarray(x,float),sr); g=s.to_pitch_ac(time_step=.01,pitch_floor=75,pitch_ceiling=420).selected_array['frequency']; v=g[g>0]
    if len(v)<8: return None
    m=np.median(v); st=12*np.log2(v/m); st=st[abs(st)<9]; i=s.to_intensity(75,.01).values[0]; top=np.percentile(i,99); on=np.where(i>top-32)[0]; seg=i[on[0]:on[-1]+1]; quiet=seg<top-28; run=mx=tot=0
    for q in quiet: run=run+1 if q else 0; mx=max(mx,run); tot+=q
    loud=seg[seg>top-22]; syl=sum(max(1,len(re.findall('[aeiouy]+',re.sub('e$','',w)))) for w in re.sub(r'[^a-z -]','',text.lower()).replace('-',' ').split())
    return dict(hz=round(float(m)),mel=round(float(np.percentile(st,90)-np.percentile(st,10)),1),peak=round(float(np.percentile(st,98)),1),lean=round(float(np.percentile(loud,97)-np.median(loud)),1),rate=round(syl/max(.1,(len(seg)-tot)/100),1),pause=round(mx/100,2),hnr=round(float(call(call(s,'To Harmonicity (cc)',.01,75,.1,1.),'Get mean',0,0)),1),secs=round(len(seg)/100,2))
if __name__=='__main__':
    import sys,soundfile as sf
    for a in sys.argv[1:]: f,_,t=a.partition('='); print(f.split('/')[-1],plain(*sf.read(f),t))
