"""corner-takes: the recorded takes and the tune exactly as the owner heard them (takes/mix.py: places, levels, echo), with the street and the shop under them.
python takes.py folder-with-the-takes(48 kHz wav) outdir tl.json takes|voices"""
import sys,json; from mix import *
T,d,tl,which=sys.argv[1:5]; F.LEAD=0.; S=SR; N=int(41.5*S); g=lambda n: load(f'{T}/{n}'); th=g('the-thread.wav')
# part of the talk, who, file, from, to, where in the film, the words really said
L=dict(takes=[(0,'m','mose-alone.wav',0,1.05,7.35,"He offered me."),(1,'t','oro-mose-a.wav',2.05,2.95,9.7,"I heard."),(2,'m','mose-alone.wav',3.25,4.15,11.8,"I thought about it."),(3,'t','oro-mose-a.wav',6.8,7.95,14.4,"How long?"),(4,'m','mose-alone.wav',6.4,7.6,16.4,"As long as a heel."),(5,'t','oro-mose-a.wav',11.35,12.0,19.0,"And?"),(6,'m','mose-alone.wav',9.4,10.65,20.7,"Then the heel was finished."),(8,'m','mose-alone.wav',13.8,15.85,26.1,"I know everybody's feet here."),(8,'m','mose-alone.wav',18.5,20.2,29.1,"I look at the street and I see feet."),(9,'m','mose-alone.wav',24.1,25.25,32.3,"There I look"),(9,'m','mose-alone.wav',28.0,29.0,33.8,"and see people.")],
  voices=[(0,'m','mose_b_1.wav',0,1.02,7.4,"He offered me."),(1,'t','oro_a_3.wav',0,1.18,9.7,"I heard."),(2,'m','mose_b_1.wav',1.66,3.06,11.7,"I thought about it."),(3,'t','oro_a_3.wav',2.06,3.58,14.3,"How long?"),(4,'m','mose_b_1.wav',3.42,4.80,16.4,"As long as a heel."),(5,'t','oro_a_3.wav',4.80,5.95,18.95,"And?"),(6,'m','mose_b_1.wav',5.66,7.17,20.7,"Then the heel was finished."),(8,'m','mose_b_1.wav',7.80,9.72,26.0,"I know everybody's feet here, Oro."),(8,'m','mose_b_1.wav',10.50,13.32,28.7,"I look at the street and I see feet."),(9,'m','mose_b_1.wav',14.06,14.72,32.25,"There"),(9,'m','mose_b_1.wav',15.16,16.52,33.35,"I'll look and see people.")])[which]
def lin(x,i,o): x=x.copy(); i=int(i*S); o=int(o*S); x[:i]*=np.linspace(0,1,i); x[-o:]*=np.linspace(1,0,o); return x
v=np.zeros(N)
for b,k,f_,a,e,t,_ in L: x=lin(g(f_)[int(a*S):int(e*S)],.03,.09); q=x[abs(x)>.03]; x=x*min(3,.11/np.sqrt((q**2).mean())); p=int(t*S); v[p:p+len(x)]+=x
rng=np.random.default_rng(4); n=int(.38*S); ir=rng.standard_normal(n)*np.exp(-np.arange(n)/S/.075); ir=np.convolve(ir,np.ones(9)/9,'same'); ir/=np.sqrt((ir**2).sum()); w=fftconvolve(v,ir)[:N]
mus=np.zeros(N); a=lin(th[:int(7.2*S)],.3,2.4); mus[:len(a)]+=a*.42; b=lin(th[:int(6.3*S)],.1,2.6); p=int(35.1*S); mus[p:p+len(b)]+=b*.38
voice=v*.8+w*.17; k=min(1,.85/abs(voice+mus).max()); st=lambda x: np.stack([x,x],1)*k
# the mouths: the look's own way (look/voice.js): loudness 0…1, 50 a second, from the start of each part of the talk; it takes the sound before any echo
A=starts(tl); R={}
for b in range(11):
    t0=A[b]; t1=A.get(b+1,39.2); y=v[int(t0*S):int(t1*S)]; h=S//50; e=np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1)); ls=[q for q in L if q[0]==b]; c=None
    if ls: top=np.percentile(e[e>1e-4],95); c=dict(curve=[round(float(q),2) for q in np.clip((e-.06*top)/(.94*top),0,1)],text=' '.join(q[6] for q in ls))
    R[b]=c
json.dump(R,open(d+'.curves.json','w'))
E=events(tl); talk=[[q[5],q[5]+q[4]-q[3]] for q in L]; B={k_:x[:N] for k_,x in bed(E,E['end'],talk,owl=False).items()}
out(dict(B,voices=st(voice),tune=st(mus)),d); json.dump([dict(who='Oro' if q[1]=='t' else 'Mosé',words=q[6],start=q[5],end=round(q[5]+q[4]-q[3],2)) for q in L],open(d+'/lines.json','w'),ensure_ascii=False,indent=1)
