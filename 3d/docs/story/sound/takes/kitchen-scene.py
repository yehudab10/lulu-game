import wave,numpy as np
R=44100
def rd(n):
    w=wave.open(n);return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
T,D=rd("t44.wav"),rd("d44.wav")
# who, source, pieces (start,end), pause before
S=[("ima",T,[(.24,1.77),(3.64,4.39)],0.6),("ima",T,[(6.33,7.21),(8.46,9.82),(11.64,12.40)],.9),
("dina",D,[(25.25,25.99)],1.0),("abba",T,[(132.38,134.55)],.45),
("dina",D,[(27.13,27.70),(28.61,29.21),(29.87,30.32)],1.3),("lulu",D,[(.19,1.06)],.5),("dina",D,[(32.26,32.84)],.45),
("ima",T,[(14.54,14.96),(16.08,16.77)],1.4),("abba",T,[(137.25,137.89)],.5),("ima",T,[(18.13,18.31),(18.86,19.56)],.3),
("abba",T,[(139.67,140.38)],1.3),("ima",T,[(22.46,23.94)],.45),
("bubbe",T,[(72.49,72.74)],1.4),("lulu",D,[(2.58,3.13),(3.68,4.63)],.4),("bubbe",T,[(73.67,75.21),(76.26,77.05)],.55),
("ima",T,[(26.88,27.53)],1.5),("abba",T,[(142.96,143.69)],.6),
("bubbe",T,[(78.99,79.65)],1.6),("ima",T,[(31.65,32.57),(33.65,35.15)],.45),("bubbe",T,[(81.40,82.59)],.6),
("ima",T,[(37.30,37.93),(38.92,39.96)],.5),("bubbe",T,[(83.80,85.74),(86.90,87.95)],.7),
("lulu",D,[(8.20,8.77)],2.0),("ima",T,[(52.18,53.11)],.4),("lulu",D,[(9.65,10.19)],.3),("ima",T,[(54.74,55.06),(56.52,56.68)],.3),
("bubbe",T,[(96.03,96.69)],.8),("ima",T,[(57.21,60.35)],.35),("bubbe",T,[(98.49,99.11)],.6),
("ima",T,[(63.28,64.54)],.5),("bubbe",T,[(102.21,103.19)],.7)]
def cut(x,a,b):
    p=x[int(max(0,a-.20)*R):int((b+.20)*R)].copy();f=int(.03*R);p[:f]*=np.linspace(0,1,f);p[-f:]*=np.linspace(1,0,f);return p
lvl={}
for who in("ima","abba","bubbe","lulu","dina"):
    v=np.concatenate([cut(s,*q) for w,s,ps,_ in S if w==who for q in ps]);v=v[np.abs(v)>.01];lvl[who]=.11/np.sqrt((v**2).mean())
out=[]
for who,s,ps,g in S:
    out.append(np.zeros(int(g*R)))
    for i,q in enumerate(ps):
        if i: out.append(np.zeros(int(min(.28,.28)*R)))
        out.append(cut(s,*q)*lvl[who])
out.append(np.zeros(R));o=np.concatenate(out)
n=np.random.default_rng(3).normal(0,1,len(o));k=np.ones(90)/90;o=o+np.convolve(n,k,"same")*.012
d=int(.021*R);e=o.copy();e[d:]+=.10*o[:-d];d=int(.037*R);e[d:]+=.06*o[:-d]
e=np.tanh(e*1.15)*.9
w=wave.open("scene.wav","wb");w.setparams((1,2,R,0,"NONE",""));w.writeframes((e/max(1,np.abs(e).max()/.92)*32767).astype(np.int16).tobytes());print(len(e)/R,{k:round(v,2) for k,v in lvl.items()})
