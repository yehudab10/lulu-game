# 7.6: her pots come home. The moments of clanking are the picture's own (3d/js/features/athome/coldpots.js): change them there, then run this again.   python cold-pots.py <out folder> <a checkout that has coldpots.js>
import sys,json,subprocess; from soundkit import *; import soundkit as K
ROOT=sys.argv[2]; js='const {pot,POTS}=await import(process.argv[1]);console.log(JSON.stringify(POTS.map((_,k)=>{const p=pot(k),w=[];for(let t=0;t<p.secs;t+=.05){const a=p.at(t);w.push([a.x,a.z])}return{secs:p.secs,rolls:p.rolls,size:p.size,knocks:p.knocks,way:w}})))'
P=json.loads(subprocess.run(['node','--input-type=module','-e',js,f'{ROOT}/3d/js/features/athome/coldpots.js'],check=True,capture_output=True,text=True).stdout)
F=[437,702,1184,1930,2810]; D=[.13,.11,.075,.045,.025]; G=[.8,1.,.6,.35,.2]; LENS=(2.6,2.4)
def one(k,p):
    up=1/p['size']**1.1*(1+.05*((k*3)%4-1.5)); X=np.zeros(s(p['secs']+1.)); far=lambda t: np.hypot(*np.subtract(p['way'][min(len(p['way'])-1,int(t/.05))],LENS))
    for i,(t,h,w) in enumerate(p['knocks']):
        d=far(t); g=h*(3.2/max(3.2,d))**1.15; a=.985+.03*(i%2)      # (its two handles don't sound the same)
        if w=='roll': y=ring([f*up*a*R.uniform(.992,1.008) for f in F],D,G,.5); put(y,click(.0025,600,5000),0,.7)
        elif w=='rim': y=ring([f*up*(1.02+.03*(t-p['rolls'])) for f in F],[q*(.35+.5*h) for q in D],G,.3); put(y,click(.0015,900,5000),0,.3)
        else: y=ring([f*up for f in F],[q*1.5 for q in D],G,.8); put(y,click(.006,300,1500),0,.9)
        put(X,low(y,9000 if d<5 else max(2200,9000*(5/d)**1.1)),t,g)
    n=len(X); t=np.arange(n)/SR; dd=np.array([far(q) for q in t[::320]]).repeat(320)[:n]; r=band(R.standard_normal(n),350,1500)*(t<p['rolls'])*(3.2/np.maximum(3.2,dd))**1.2; X+=.018*r      # (iron on asphalt, hardly there)
    out(f'pot-home-{k+1}',room(high(X,260),.6,.14,300,4000,pre=.02),(-5,-6,-6.5,-6,-9)[k],.3,56)
if __name__=='__main__': main({f'pot-home-{k+1}':(lambda k=k:one(k,P[k])) for k in range(len(P))},[sys.argv[0],sys.argv[1]])
