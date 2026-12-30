"""HOW MIREL'S COAT LIES ON HER (chapter 4, the couch): a piece of cloth in the shape of an open coat falls on her where she sleeps.  python drape.py body.json -> asleep.json (asleep.py makes the coat out of it)
body.json: [[points, triangles], …] of what one sees of her in the pose "couch" without a coat, in her .obj's own space, 1/10000 m (printed by a page: Mesh.getVertexPosition). Only needed when she lies differently."""
import json, os, sys
import numpy as np
D=json.load(open(sys.argv[1]))
h=.01; X0,X1,Z0,Z1=-.75,.45,-1.62,-.30; nx=int((X1-X0)/h)+1; nz=int((Z1-Z0)/h)+1
xs=X0+np.arange(nx)*h; zs=Z0+np.arange(nz)*h
H=np.where(xs[:,None]>-.345,-.02,-.46)*np.ones((nx,nz)); H[xs>.33]=.36
for P,I in D:
    P=np.array(P).reshape(-1,3)/1e4; T=np.array(I).reshape(-1,3)
    for t in T:
        a=P[t]
        if a[:,2].max()<-1.60 or a[:,2].min()>-.35: continue
        c=a.mean(0)
        if -.32<c[0]<-.11 and c[1]>.10 and c[2]<-1.41: continue   # the hand that has the collar
        i0,i1=int(max(0,(a[:,0].min()-X0)/h)),int(min(nx-1,(a[:,0].max()-X0)/h+1)); k0,k1=int(max(0,(a[:,2].min()-Z0)/h)),int(min(nz-1,(a[:,2].max()-Z0)/h+1))
        if i1<=i0 or k1<=k0: continue
        gx,gz=np.meshgrid(xs[i0:i1+1],zs[k0:k1+1],indexing="ij"); d=(a[1,2]-a[2,2])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,2]-a[2,2])
        if abs(d)<1e-10: continue
        u=((a[1,2]-a[2,2])*(gx-a[2,0])+(a[2,0]-a[1,0])*(gz-a[2,2]))/d; v=((a[2,2]-a[0,2])*(gx-a[2,0])+(a[0,0]-a[2,0])*(gz-a[2,2]))/d; w=1-u-v
        y=u*a[0,1]+v*a[1,1]+w*a[2,1]; ok=(u>=-.02)&(v>=-.02)&(w>=-.02); S=H[i0:i1+1,k0:k1+1]; S[ok&(y>S)]=y[ok&(y>S)]
# (her skirt ends like a tube: cloth would fall in there, and its rim come through. Past the rim it goes down to her shins, and the coat's long enough to lie on them)
k=(zs>-1.05)&(zs<-.70); F=H.copy()
for d in range(1,11): F[:,d:]=np.maximum(F[:,d:],np.where(k[d:],H[:,:-d]-.003*d-.0030*d*d,-9))
H=F
def blur(A,n):
    for _ in range(n):
        A=(np.pad(A,1,"edge")[2:,1:-1]+np.pad(A,1,"edge")[:-2,1:-1]+np.pad(A,1,"edge")[1:-1,2:]+np.pad(A,1,"edge")[1:-1,:-2]+4*A)/8
    return A
B=H.copy(); m=xs>-.345; B[m]=np.maximum(blur(H,6),H)[m]; B[~m]=H[~m]
G=np.gradient(B,h)
def hat(p):
    i=np.clip((p[:,0]-X0)/h,0,nx-1.001); k=np.clip((p[:,2]-Z0)/h,0,nz-1.001); a=i.astype(int); c=k.astype(int); u=i-a; v=k-c
    f=lambda M:M[a,c]*(1-u)*(1-v)+M[a+1,c]*u*(1-v)+M[a,c+1]*(1-u)*v+M[a+1,c+1]*u*v
    return f(B),f(G[0]),f(G[1])
NS,NA=40,48; L=.93; s=np.linspace(0,1,NS); a=np.linspace(-1,1,NA)
W=np.interp(s*L,[0,.05,.12,.25,.45,.76,.93],[.34,.48,.60,.70,.86,.98,.98])
rest=np.stack([a[None]*W[:,None]/2,np.zeros((NS,NA)),s[:,None]*L*np.ones(NA)+(.020*np.abs(a)**2)[None]*0],-1)
off=np.interp(s,[0,.3,.6,1],[.000,.000,-.006,-.022])
p=rest+np.stack([off[:,None]*np.ones(NA),np.full((NS,NA),.44),np.full((NS,NA),-1.525)],-1); p=p.reshape(-1,3); R=rest.reshape(-1,3); q=p.copy()
rng=np.random.default_rng(3); p[:,1]+=rng.normal(0,.002,len(p))
idx=np.arange(NS*NA).reshape(NS,NA); C=[]
def add(A,B_,k): C.append((A.ravel(),B_.ravel(),np.linalg.norm(R[A.ravel()]-R[B_.ravel()],axis=1),k))
for o in (0,1):
    add(idx[o:-1:2],idx[o+1::2],1.); add(idx[:,o:-1:2],idx[:,o+1::2],1.)
    add(idx[o:-1:2,:-1],idx[o+1::2,1:],.6); add(idx[o:-1:2,1:],idx[o+1::2,:-1],.6)
for o in range(4): add(idx[[i for i in range(NS-2) if i%4==o]],idx[[i+2 for i in range(NS-2) if i%4==o]],.10); J=[j for j in range(NA-2) if j%4==o]; add(idx[:,J],idx[:,[j+2 for j in J]],.10)
v=np.zeros_like(p); dt=1/90; th=.019
for it in range(900):
    v[:,1]-=9.8*dt; v*=.985 if it<700 else .93; old=p.copy(); p=p+v*dt
    for _ in range(14):
        for A,B_,l,k in C:
            d=p[B_]-p[A]; n=np.linalg.norm(d,axis=1)+1e-9; e=d*((n-l)/n*.5*k)[:,None]
            p[A]+=e; p[B_]-=e
    y,gx,gz=hat(p); gx=np.clip(gx,-3,3); gz=np.clip(gz,-3,3); nn=np.sqrt(1+gx**2+gz**2); pen=(y+th*nn-p[:,1])/nn; hit=pen>0
    N=np.stack([-gx,np.ones(len(p)),-gz],1)/nn[:,None]; push=np.minimum(pen,.05); p[hit]+=N[hit]*push[hit,None]
    mv=p-old; t=mv-(mv*N).sum(1)[:,None]*N; p[hit]-=t[hit]*(.90 if it<250 else .985)          # friction
    p[:,2]=np.maximum(p[:,2],-1.545)
    v=(p-old)/dt
    if it%150==0: print(it,np.abs(v).mean().round(4),p[:,1].min().round(3),p[:,1].max().round(3))
P=p.reshape(NS,NA,3)
# (a little smoother, and fewer rows)
for _ in range(2): P[1:-1,1:-1]=(P[1:-1,1:-1]*4+P[2:,1:-1]+P[:-2,1:-1]+P[1:-1,2:]+P[1:-1,:-2])/8
def fewer(P,n,ax): g=np.linspace(0,P.shape[ax]-1,n); i=np.minimum(g.astype(int),P.shape[ax]-2); k=(g-i).reshape([-1 if q==ax else 1 for q in range(3)]); return np.take(P,i,ax)*(1-k)+np.take(P,i+1,ax)*k
P=fewer(fewer(P,24,0),28,1); json.dump(np.round(P*1e4).astype(int).tolist(),open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"asleep.json"),"w"),separators=(",",":"))
