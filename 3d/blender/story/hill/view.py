# how it will stand in the scene: sky, ridge, the picture, light and smoke over it; wall and roofs are a stand-in
import sys,math,numpy as np,cv2
import os; os.environ.setdefault("X","1")
kind,out,fov,FW,FH=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); rng=np.random.default_rng(3)
X0,X1,Y0,Y1=0,26,0,19.5; D=105.2
def noise(shape,cell,seed,oct=5,an=(1,1)):
    r=np.random.default_rng(seed); o=np.zeros(shape,np.float32);a=1;t=0
    for k in range(oct):
        c=max(1.5,cell/2**k); g=r.random((int(shape[0]/(c*an[1]))+4,int(shape[1]/(c*an[0]))+4)).astype(np.float32); o+=a*cv2.resize(g,(shape[1],shape[0]),interpolation=cv2.INTER_CUBIC); t+=a;a*=.5
    return o/t*2-1
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); C=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)],np.float32)**2.2
mix=lambda a,b,k:a*(1-k)+b*k
f=FH/2/math.tan(math.radians(fov/2)); cy=float(sys.argv[6]) if len(sys.argv)>6 else 7.; cx=float(sys.argv[7]) if len(sys.argv)>7 else -1.
yy,xx=np.mgrid[0:FH,0:FW].astype(np.float32); mx=(xx-FW/2)/f*D+cx; my=-(yy-FH/2)/f*D+cy; S=(FH,FW); u=f/D   # px per metre
tex=np.load(f"p-{kind}.npy"); tw=tex.shape[1]; sx=(mx-X0)/(X1-X0)*tw; sy=(Y1-my)/(Y1-Y0)*tex.shape[0]
pyr=tex.copy(); pyr[...,:3]*=pyr[...,3:]; k=tw/(X1-X0)/u
if k>1: pyr=cv2.GaussianBlur(pyr,(0,0),k*.42)
T=cv2.remap(pyr,sx-.5,sy-.5,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); A=T[...,3:]
mx=mx-12.7; my=my+1.3; wall=4.25+(mx+12.7)*.0491 if kind!="steps" else 6.47+(mx+12.7)*.1141; ridge=6.4+.7*np.sin(mx*.045+1.2)+.35*np.sin(mx*.13+.5)-.0016*(mx-5)**2+.10*noise(S,4*u,8,3)
hgt=(my-3)
if kind=="sunrise":
    g=np.clip(hgt/34,0,1)[...,None]; s=np.exp(-((mx-62)/52)**2)[...,None]; sky=mix(C("#f2c39c"),C("#c3b4c4"),sm(0,.38,g)); sky=mix(sky,C("#7f95bd"),sm(.25,1.1,g)); sky=sky+C("#ffb066")*s*np.exp(-np.maximum(hgt,0)/10)[...,None]*.9
    cl=noise(S,26*u,5,6,(5,1)); cl=sm(.05,.55,cl)*np.exp(-((hgt-17)/9)**2); under=C("#ffc9a0"); sky=mix(sky,under*1.05,.55*cl[...,None]*(.45+.55*s+.2)); far=C("#a58fa8")*.9+C("#ffb98a")*.18*s+0; wl,ws=C("#a78d78"),C("#6f6a80")
elif kind=="night":
    g=np.clip(hgt/44,0,1)[...,None]; sky=mix(C("#27305c"),C("#0b1026"),g); gl=np.exp(-np.hypot((mx-15.4)/15,(my-4.5)/11)); gw=np.exp(-np.hypot((mx-15.4)/40,(my-4.5)/24)); sky=sky+C("#ffb45e")*1.25*(gl**1.5)[...,None]+C("#c9702e")*.30*gw[...,None]; far=C("#181a33")+C("#c9702e")*.25*gw[...,None]; wl,ws=C("#4a3a3a"),C("#15172c")
elif kind in("siege","steps"):
    g=np.clip(hgt/40,0,1)[...,None]; sky=mix(C("#d3c5a4"),C("#a9b0b0"),g)*(1+.05*noise(S,30*u,5,5,(3,1))[...,None]); far=C("#bfb294"); wl,ws=C("#cdb98e"),C("#a59678")
else:
    g=np.clip(hgt/40,0,1)[...,None]; sky=mix(C("#2a1420"),C("#0d0c18"),g); far=C("#1b0f16"); wl,ws=C("#3a1a12"),C("#1c0c0e")
img=sky; soft=.5/u
img=mix(img,far*(1+.06*noise(S,3*u,9,4)[...,None]),sm(-soft,soft,ridge-my)[...,None])
if kind=="sunrise":
    haze=np.exp(-np.abs(my-wall)/2.2)[...,None]; img=mix(img,C("#e8c2a6"),.45*haze)
    n=noise(S,2.2*u,12,4,(1,3)); c0=7.10+.10*n*np.clip((my-15)/6,0,2)+.02*(my-15); wdt=.26+.012*(my-13); sk=np.exp(-((mx-c0)/wdt)**2)*sm(11,14.2,my)*np.exp(-np.maximum(my-26,0)/16)*(.75+.3*n); img=mix(img,mix(C("#8f8790"),C("#ffdcb4"),sm(-.2,.2,mx-c0)[...,None]),.62*sk[...,None])
elif kind=="burning":
    # the glow behind it, and the smoke that carries it
    lean=np.maximum(my-10,0)*.20
    w1=noise(S,15*u,15,4); w2=noise(S,15*u,16,4); q0=noise((FH+400,FW+400),11*u,14,7,(1.,1.25)); q=cv2.remap(q0,xx+200+w1*3.2*u-lean*u*.6,yy+200+w2*3.2*u,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); q=np.clip(q*1.5,-1,1); q2=cv2.remap(q0,xx+200+w1*3.2*u-lean*u*.6+.55*u,yy+200+w2*3.2*u-.9*u,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); rim=np.clip((q-np.clip(q2*1.5,-1,1))*1.8,-1,1)
    c=np.exp(-((mx-1-lean)/(9+np.maximum(my-10,0)*.55))**2)*sm(3,12,my); den=np.clip(c*(.95+1.25*q+.35*w1),0,1)**1.1; fg=np.exp(-(((mx-1-lean*.6)/15)**2+((my-11.5)/8)**2)); fg2=np.exp(-(((mx-1-lean)/24)**2+((my-20)/20)**2))
    img=img+C("#ff6a26")*.55*fg[...,None]+C("#b2331a")*.22*fg2[...,None]
    bright=np.exp(-np.maximum(my-11.5,0)/9)*np.clip(.62+.55*q-.75*rim,.06,.95)*np.exp(-np.clip(-8.5-mx,0,None)/3.)*(1-.55*sm(-6.5,-9,mx)*sm(16,12,my)); smoke=C("#1c1013")+C("#ff7a34")*.80*bright[...,None]*(1-.35*den[...,None])+C("#ffd08a")*.35*(bright**4)[...,None]; img=mix(img,smoke,.88*den[...,None])
img=img*(1-A)+T[...,:3]
if kind=="burning":
    e=cv2.GaussianBlur(np.clip(T[...,:3]-.55,0,None),(0,0),.55*u)+.8*cv2.GaussianBlur(np.clip(T[...,:3]-.4,0,None),(0,0),2.2*u); img=img+e*1.1
    img=mix(img,C("#7a2c18"),.25*(np.exp(-((my-4.2)/1.6)**2)*np.exp(-((mx+1)/16)**2))[...,None])
elif kind=="sunrise":
    e=cv2.GaussianBlur(np.clip(T[...,:3]-.62,0,None),(0,0),.8*u)+.5*cv2.GaussianBlur(np.clip(T[...,:3]-.62,0,None),(0,0),3*u); img=img+e*.55; ed=np.exp(-((mx-9.0)/.09)**2)*sm(5,8,my)*sm(14.1,13.7,my); eg=np.exp(-((mx-9.0)/1.2)**2)*np.exp(-((my-11.5)/3.6)**2); img=img+C("#fff0cc")*(1.6*ed+.35*eg)[...,None]
    img=mix(img,C("#e2bda6"),.30*np.exp(-np.maximum(my-wall,0)/2.4)[...,None])
if kind=="night": img=img+cv2.GaussianBlur(np.clip(T[...,:3]-.30,0,None),(0,0),.7*u)*.9
if kind in("siege","steps"): img=mix(img,C("#cfc0a0"),(.30*np.exp(-np.abs(my-wall)/3.))[...,None])
# the wall and a few roofs: stand-ins
wa=sm(-soft,soft,wall-my)[...,None]; dp=(wall-my); cr=np.floor(dp/.42); stn=noise(S,1.2*u,30,3,(3,1)); pil=(np.mod(mx+dp*0,1.72+mx*.004)<.45)&(dp>.75)&(dp<4.4); base=mix(ws,wl,(.45+.25*sm(-12,14,mx)+.18*pil+.12*(dp<.6))[...,None])*(1+.10*stn[...,None])*(1-.10*(np.mod(dp,.42)<.05))[...,None]
if kind=="burning": base=base*(1+1.6*np.exp(-((mx+1)/22)**2)*np.exp(-dp/2.5))[...,None]
img=mix(img,base,wa)
for x0,x1,y,dk in ((-60,-9,-2.2,.9),(-14,6,-3.1,1.05),(2,60,-3.6,.95),(-60,-20,-5,.8),(-24,12,-5.6,.85),(8,60,-6.4,.8)):
    m=((mx>x0)&(mx<x1)&(my<y)); img[m]=(wl*dk*(1.0+.25*(np.abs(my[m]-y)<.35))[:,None])*(1+.08*stn[m][:,None])
img=np.clip(img,0,None); img=img*(1+.02*img)/(1+.30*img); img=img**(1/2.2); r=((xx/FW-.5)**2+(yy/FH-.5)**2); img*=(1-.30*r)[...,None]; img+=rng.normal(0,.008,S)[...,None]
cv2.imwrite(out,(np.clip(img,0,1)[...,::-1]*255).astype(np.uint8))
