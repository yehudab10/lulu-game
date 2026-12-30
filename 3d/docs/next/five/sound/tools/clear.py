"""clear.py <prefix> : each line against what else sounds while it's said, on a phone's small speaker. AI = share of speech (octaves 500…4000, clipped at ±15 dB) that stands clear of the rest: 0…1"""
import sys,json,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
p=sys.argv[1]; SR=24000; T={}
for k in('voice','rest'):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{p}.{k}.webm','-af','aresample=async=1:min_hard_comp=0.02:first_pts=0','-ac','1','-ar',str(SR),f'{p}.{k}.wav'],check=True); T[k]=sf.read(f'{p}.{k}.wav',dtype='float32')[0]
n=min(len(T['voice']),len(T['rest'])); V,R=T['voice'][:n],T['rest'][:n]; ev=json.load(open(p+'.json'))
import pyloudnorm as pn
M=pn.Meter(SR)
def lu(x):
    try: return M.integrated_loudness(x) if len(x)>SR*.45 else float('nan')
    except Exception: return float('nan')
BANDS=[(500,.20),(1000,.27),(2000,.33),(4000,.20)]; db=lambda x:10*np.log10((x**2).mean()+1e-11)
so=[butter(3,[f/2**.5,min(f*2**.5,SR/2*.98)],'bp',fs=SR,output='sos') for f,_ in BANDS]
VB=[sosfilt(s,V) for s in so]; RB=[sosfilt(s,R) for s in so]
rows=[]; beat='?'; fr=int(.02*SR); vs=[i for i,e in enumerate(ev) if e[1]=='VOICE']
for i,e in enumerate(ev):
    if e[1]=='==': beat=e[2]; 
    if e[1]!='VOICE': continue
    a=int(max(0,e[0]-.1)*SR); nx=[q[0] for q in ev[i+1:] if q[1]=='VOICE']; b=min(int((nx[0] if nx else e[0]+12)*SR),a+12*SR,n); x=V[a:b]; m=len(x)//fr
    if m<10: continue
    en=np.array([db(x[j*fr:(j+1)*fr]) for j in range(m)]); on=np.flatnonzero(en>en.max()-30)
    if en.max()<-60: rows.append((beat,e[2],e[0],0,None,None,None,None,'SILENT')); continue
    s,t=a+on[0]*fr,a+(on[-1]+1)*fr; ai=0; act=np.concatenate([np.arange(a+j*fr,a+(j+1)*fr) for j in on])
    lo=[]
    for (f,w),vb,rb in zip(BANDS,VB,RB): snr=db(vb[act])-db(rb[s:t]); ai+=w*np.clip((snr+12-(-3))/30,0,1) if False else w*np.clip((snr+15)/30,0,1); lo.append(snr)
    rs=R[s:t]; near=[q[1] for q in ev if q[1] not in('VOICE','--','==') and s/SR-1<=q[0]+(q[3] if len(q)>3 else 0)<=t/SR]
    rows.append((beat,e[2],round(s/SR,1),round((t-s)/SR,1),lu(V[s:t]),lu(rs),ai,min(lo),' '.join(dict.fromkeys(near))[:90]))
last=None
for r in rows:
    if r[0]!=last: last=r[0]; q=[x for x in rows if x[0]==last and x[6] is not None]; print(f"\n## {last}: {len(q)} lines, speech {np.nanmedian([x[4] for x in q]):.1f}, room {np.nanmedian([x[5] for x in q]):.1f} LUFS, clear median {np.median([x[6] for x in q]):.2f} worst {min(x[6] for x in q):.2f}")
    if r[6] is None: print('  !!',r[1],r[2],r[8])
    elif r[6]<.8 or '-a' in sys.argv: print(f"  {r[1]:16s} at {r[2]:7.1f} {r[3]:4.1f}s speech {r[4]:6.1f} rest {r[5]:6.1f} clear {r[6]:.2f} worst band {r[7]:+.0f}  {r[8]}")
said={e[2] for e in ev if e[1]=='VOICE'}; print('\nwithout a voice:',' '.join(e[2] for e in ev if e[1]=='--' and e[2] not in said))
