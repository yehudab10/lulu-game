// features/fivemin/nightroad.js — THE ROAD IN THAT SAME NIGHT (1.5): the real car on the real highway, but what one sees is a stage: the sea beside the road, spray and thin water
// over the asphalt, a dark slope, headlights, lightning, and far ahead the tower with its one window. Everything lies on a grid that follows the road: s along it, d across (+ = the sea).
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { ctx } from "../../core/ctx.js";
import * as talk from "./talk.js";
import { rumble } from "../../input.js";
import * as P from "./props.js";
import { NOISE, END, skyOf, rainOf, boltOf, flick } from "./storm.js";
import * as X from "./sound.js";
import { edge } from "./bank.js";
import { lineAt } from "./nightdrive.js";

const K = 41, STEP = 10, BASE = 17000, F1 = STEP.toFixed(1), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;
/** The gusts: how long one warns, how long it pushes (s), how fast it moves the heavy car sideways (m/s), what it does to the wheel, how far apart they are. Nobody ends up in the sea or in the ditch. */
export const GUST = { warn: 1.0, push: 1.7, side: 1.25, steer: 0.1, every: [9, 15] };
/** Where the land ends on the sea's side: right by the road, further out at the light. */
export const shoreAt = (s, light) => 9.6 + 42 * Math.exp(-(((s - light) / 62) ** 2));
// places on the grid, and what the headlights reach
const GRID = `uniform vec4 uR[${K}];uniform float uS0,uLight;
vec3 onRoad(float i,float d,out vec3 T,out vec3 N){int a=int(clamp(floor(i),0.,${(K - 2).toFixed(1)}));vec4 r=mix(uR[a],uR[a+1],i-float(a));vec2 t=normalize(uR[a+1].xy-uR[a].xy);T=vec3(t.x,0.,t.y);N=normalize(vec3(r.z,0.,r.w));return vec3(r.x,0.,r.y)+N*d;}
float shore(float s){float q=(s-uLight)/62.;return 9.6+42.*exp(-q*q);}
float lineAt(float s){float q=(s-uLight-22.)/25.;return 6.95+17.*exp(-q*q);}
`, HEAD = `uniform vec4 uCar;uniform float uHead;
float headAt(vec3 p){vec2 q=p.xz-uCar.xy;float f=dot(q,uCar.zw)-1.9,r=q.y*uCar.z-q.x*uCar.w;if(f<0.)return 0.;float w=.95+f*.2,h=(p.y-.7)/(.62+f*.075);return uHead*exp(-r*r/(w*w))*exp(-h*h)*smoothstep(0.,3.,f)/(1.+f*f*.0011);}
`;

/** Two lanterns on posts, by the road, where the white line swings out to the tower and where it comes back (m from the light): what one sees of the place to stop, long before one sees the place. */
const LANTERNS = [60, -16];
/** after: the storm has gone by (6.7), or it isn't there yet (6.1): no gusts, no lightning, a few drops · sea: how high the water stands (m; the road is 0), rough: how much of a sea it is, 0…1 · drops: how much of the rain, 0…1 (0: as it was meant) */
export function makeRoad({ light, d: lightD, after = false, sea: level = -1.5, rough = 1, drops = 0 }) {
    const low = gfx.tier === "low", set = makeSet({ light: "night", sky: "#050a16", shadows: false }), cam = set.camera, hw = ctx.world.highway, car = ctx.car, home = car.obj.parent;
    const V3 = () => ({ value: new THREE.Vector3() }), V4 = () => ({ value: new THREE.Vector4() }), num = v => ({ value: v });
    const U = { uT: num(0), uFlash: num(0), uAt: { value: new THREE.Vector3(120, 60, -260) }, uCam: V3(), uEye: V3(), uOrg: V3(), uWind: { value: new THREE.Vector3(-4, -26, 3) }, uFall: V3(), uR: { value: Array.from({ length: K }, () => new THREE.Vector4()) }, uS0: num(0), uLight: num(light - BASE), uCar: V4(), uHead: num(1), uGust: num(0), uSpeed: num(0), uHome: num(0), uWide: num(after ? 0 : 1), uPane: V4(), uPx: num(400), uHit: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 9, 0, 0)) }, uSide: { value: new THREE.Vector2() }, uSea: { value: new THREE.Vector2(level, rough) } };
    const OCT = { OCT: low ? 3 : 4, LA: LANTERNS[0].toFixed(1), LB: LANTERNS[1].toFixed(1) }, shader = o => new THREE.ShaderMaterial(Object.assign({ uniforms: U, defines: Object.assign({}, OCT), fog: false }, o));
    const add = (m, p = set.scene) => { m.traverse(o => { if (o.isMesh || o.isLineSegments || o.isPoints) set.own(o.geometry, ...(Array.isArray(o.material) ? o.material : [o.material])); }); p.add(m); return m; };
    set.scene.userData.vignette = false; set.keyLevel = 0; set.hemi.color.set("#6f8cc8"); set.hemi.groundColor.set("#141a2c"); set.sun.color.set("#a9c0ff"); cam.near = 0.1; cam.far = 900;
    const sky = skyOf(add, shader), root = new THREE.Group(); set.scene.add(root);
    const grid = (along, across) => { const pos = [], ix = [], n = across.length; for (let i = 0; i <= (K - 1) * along; i++) for (const [d, k] of across) pos.push(i / along, k || 0, d); for (let i = 0; i < (K - 1) * along; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; ix.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); return g; };

    // ── the road, the slope beside it, the edge of the land ── (position.y > 0: how far from the asphalt to the water's edge)
    const land = add(new THREE.Mesh(grid(2, [[-120], [-92], [-70], [-54], [-42], [-33], [-26], [-20], [-15], [-11.5], [-9], [-7.6], [-3.8], [0], [3.8], [7.6], [7.61, 0.35], [7.61, 0.7], [7.61, 0.88], [7.61, 1]]), shader({ side: THREE.DoubleSide, vertexShader: `${GRID}${NOISE}varying vec3 vW;varying float vS,vD;
void main(){vec3 T,N;vS=uS0+position.x*${F1};float k=position.y;vD=k>0.?7.6+k*(shore(vS)+2.2-7.6):position.z;vec3 p=onRoad(position.x,vD,T,N);float r=max(0.,-vD-13.);p.y=k>0.?-2.6*smoothstep(.72,1.,k)+.25*smoothstep(.2,.6,k)*vn(vec2(vS*.4,k*9.))*smoothstep(.3,2.5,vD-lineAt(vS)):pow(r,1.2)*.036*(.25+vn(vec2(vS*.021,3.))*1.3+vn(vec2(vS*.09,vD*.06))*.3)-.35*smoothstep(7.8,10.,-vD)*(1.-smoothstep(11.,15.,-vD));vW=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec3 vW;varying float vS,vD;uniform float uT,uFlash,uGust,uLight,uHome,uWide;uniform vec3 uEye;uniform vec4 uHit[3],uPane;
${NOISE}${HEAD}
float lineAt(float s){float q=(s-uLight-22.)/25.;return 6.95+17.*exp(-q*q);}
void main(){float d=length(uEye-vW),ad=abs(vD),h=headAt(vW),out_=vD>0.?lineAt(vS):6.95,sl=vD>0.?(out_-6.95)*(vS-uLight-22.)/312.:0.,road=1.-smoothstep(.55,.8,ad-out_);vec3 col,lamp=vec3(1.5,1.28,.88)*h;
float n=vn(vec2(vS*1.7,vD*1.7)),film=0.,lip=0.;
for(int i=0;i<3;i++){vec4 q=uHit[i];float x=(vS-q.x)/(7.+q.z*6.),t=q.y;float f=q.w-(1.-exp(-t*1.5))*(8.+q.z*9.)*(1.-x*x*.5)-(vn(vec2(vS*.55,t*1.3))-.5)*2.4;float a=(1.-smoothstep(3.2,6.5,t))*step(abs(x),1.4);film=max(film,smoothstep(-.2,.5,vD-f)*a);lip=max(lip,exp(-(vD-f-.3)*(vD-f-.3)*3.5)*a*(1.-smoothstep(1.4,3.4,t)));}
vec2 fl=vec2(vS+vn(vec2(vS*.5,vD*.5+uT*1.2))*1.5,vD*.42+uT*1.5);float r1=vn(fl*vec2(1.15,.8)),r2=vn(fl*vec2(3.1,1.7)+7.);float thread=pow(1.-abs(r1*2.-1.),9.)*.8+pow(1.-abs(r2*2.-1.),11.)*.45;float wet=clamp(.35+.5*vn(vec2(vS*.12,vD*.35))+film*.7,0.,1.);
if(road>0.){float line=1.-smoothstep(.06,.1,abs(ad-out_)/sqrt(1.+sl*sl));line+=(1.-smoothstep(.05,.09,abs(ad-3.5)))*step(mod(vS,12.),3.2);float yel=1.-smoothstep(.05,.09,abs(ad-.17));
vec3 base=vec3(.017,.019,.024)*(.75+n*.5);base=mix(base,vec3(.30,.31,.33),clamp(line,0.,1.)*.8);base=mix(base,vec3(.40,.26,.05),yel*.85);
col=base*(.42+uFlash*vec3(3.2,3.9,5.8))+min(base,vec3(.16))*lamp*7.5;
vec3 e=normalize(uEye-vW);float gr=pow(1.-max(0.,e.y),5.);col+=wet*gr*(vec3(.02,.028,.046)+uFlash*vec3(.30,.38,.66)*(.6+.6*r1));
col+=lamp*wet*(thread*(.5+film*.9)+.10*r2+.05)*vec3(.86,1.,.95);col+=(vec3(.03,.036,.045)+uFlash*vec3(.16,.2,.3))*thread*wet*.35;}
else{float side=step(0.,vD),g=fbm(vec2(vS*.55,vD*.8)),bl=vn(vec2(vS*7.,vD*2.4))*vn(vec2(vS*2.2-uT*2.6*(.4+uGust),vD*.8));vec3 grass=mix(vec3(.014,.017,.015),vec3(.052,.050,.036),g*g*1.1+bl*.55),rock=vec3(.035,.038,.046)*(.6+g);col=mix(grass,rock,side);col*=(.40+lamp*3.8+uFlash*vec3(1.6,1.9,3.0)*(.25+g*1.2));col+=side*(film*.8+.25)*thread*(lamp*.6+uFlash*.3);}
col+=(lip*(.4+n*.8)+film*.10*r2)*(vec3(.10,.125,.16)+lamp*vec3(.75,.95,.85)+uFlash*vec3(.5,.6,.85));
float mist=smoothstep(.62,.95,vn(vec2(vS*.22-uT*.6,vD*.16+uT*(1.6+uGust*3.))))*(.25+uGust)*(1.-smoothstep(9.,30.,-vD));col+=mist*(lamp*vec3(.4,.46,.46)+vec3(.012,.016,.022)+uFlash*.05);
// (the lit window of the little house: it lies on the wet asphalt in front of it, and shines back up at whoever comes)
if(uHome>.001){vec2 q=vW.xz-uPane.xy;float al=dot(q,uPane.zw),ac=q.x*uPane.w-q.y*uPane.z,wd=.75+max(0.,al)*mix(.30,.62,uWide);float pn=exp(-pow(abs(ac)/wd,4.))*(1.-.45*exp(-ac*ac/(wd*wd*.012)))*smoothstep(.5,3.,al)/(1.+al*al*mix(.0042,.0016,uWide))*mix(1.,smoothstep(5.,9.,vD),uWide);vec3 v=vW-uEye;v.y=-v.y;v=normalize(v);vec3 X=normalize(vec3(-v.z,0.,v.x)),L=vec3(uPane.x,1.7,uPane.y)-vW;float t=max(0.,dot(L,v));vec3 m=L-v*t;float x=dot(m,X)+(vn(vec2(vS*2.5,vD*3.+uT*1.5))-.5)*(.5+t*.05),st=exp(-x*x*1.3)*exp(-m.y*m.y*.32)*step(.5,dot(L,v))*road*wet*(.35+.65*r1);
col+=uHome*vec3(1.,.60,.24)*(pn*(.30+.42*n+.7*thread*wet)*(road>0.?1.:.6)+st*1.1);}
// (the two lanterns where the line swings out: each in its own pool of light)
if(uWide>.5){vec2 a=vec2(vS-uLight-LA,vD-7.5),b=vec2(vS-uLight-LB,vD-7.5);float l=exp(-dot(a,a)*.022)+exp(-dot(b,b)*.022);col+=vec3(1.,.62,.26)*l*(.20+.30*n+.5*thread*wet);}
// (the tail lights in the wet road: from each one a streak toward the eye, and the water breaks it)
if(road>0.){vec3 v=vW-uEye;v.y=-v.y;v=normalize(v);vec3 X=normalize(vec3(-v.z,0.,v.x));float bk=-dot(vW.xz-uCar.xy,uCar.zw);float rip=(vn(vec2(vS*5.5+uT*1.1,vD*2.2+uT*2.))-.5)*.5+(vn(vec2(vS*14.-uT*2.,vD*4.))-.5)*.26,s=0.;
for(int i=0;i<2;i++){vec3 L=vec3(uCar.x,.62,uCar.y)-vec3(uCar.z,0.,uCar.w)*2.02+vec3(-uCar.w,0.,uCar.z)*(i<1?-.62:.62)-vW;float t=max(0.,dot(L,v));vec3 m=L-v*t;float x=dot(m,X)+rip*(.35+bk*.10),y=m.y;s+=exp(-x*x*22.)*exp(-y*y*(y>0.?1.3:.55));}
float br=smoothstep(.30,.62,vn(vec2(vS*4.2+uT*1.3,vD*1.1+3.)))*.75+.25;col+=vec3(.62,.022,.012)*s*br*smoothstep(1.75,2.15,bk)*exp(-max(0.,bk-2.)*.16)*(.25+wet*.75);}
col=mix(col,vec3(.018,.027,.046)+uFlash*vec3(.10,.135,.26),smoothstep(70.,330.,d)*.92);gl_FragColor=vec4(col,1.);${END}}` })), root); land.frustumCulled = false;

    // ── the sea ──
    const J = low ? 26 : 40, across = []; for (let j = 0; j <= J; j++) across.push([230 * Math.pow(j / J, 2.1)]);
    const sea = add(new THREE.Mesh(grid(low ? 2 : 3, across), shader({ side: THREE.DoubleSide, vertexShader: `uniform float uT;uniform vec2 uSea;${GRID}varying vec3 vW,vN;varying float vH,vO,vS;
vec3 wv(vec2 p,vec2 d,float l,float a,float s){float k=6.2832/l,f=k*(dot(d,p)-s*uT),S=sin(f),e=exp(S-1.);return vec3(e*a*2.,a*2.*e*cos(f)*k*d);}
void main(){vec3 T,N;vS=uS0+position.x*${F1};vO=position.z;float d=shore(vS)-.4+vO;vec3 P=onRoad(position.x,d,T,N);vec2 p=vec2(vS,-vO);float amp=.04+.34*smoothstep(1.,11.,vO)+.62*smoothstep(9.,62.,vO);amp*=(1.-smoothstep(150.,230.,vO)*.7)*uSea.y;
vec3 w=wv(p,normalize(vec2(.22,1.)),78.,3.7,9.5)+wv(p,normalize(vec2(-.35,1.)),47.,2.1,8.)+wv(p,normalize(vec2(.6,1.)),27.,1.1,6.4)+wv(p,normalize(vec2(-.1,1.)),13.,.42,4.6);
vH=w.x;w*=amp;vN=normalize(vec3(0.,1.,0.)-w.y*T+w.z*N);vW=vec3(P.x,uSea.x+w.x-amp*2.6,P.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(vW,1.);}`, fragmentShader: `varying vec3 vW,vN;varying float vH,vO,vS;uniform float uT,uFlash;uniform vec3 uAt,uEye;
${NOISE}${HEAD}
void main(){vec3 V=normalize(uEye-vW);vec2 q=vec2(vS,-vO);float d=length(uEye-vW);float r1=fbm(q*.33+vec2(uT*.5,-uT*1.1)),r2=vn(q*1.3-vec2(0.,uT*2.2));vec3 n=normalize(vN+vec3(r1-.5,0.,r2-.5)*.55*exp(-d*.006));
float fr=pow(1.-max(0.,dot(n,V)),4.);vec3 col=mix(vec3(.005,.019,.030),vec3(.040,.062,.105),fr*.8+.08);
vec3 L=normalize(uAt-vW);float df=max(0.,dot(n,L)),sp=pow(max(0.,dot(n,normalize(L+V))),26.);col+=uFlash*(vec3(.05,.17,.24)*(.35+df*1.5)+vec3(.6,.75,1.1)*sp*.9);
float r3=vn(q*vec2(2.6,3.4)-vec2(0.,uT*3.));float foam=smoothstep(8.0,12.,vH+r1*5.)*(.2+.5*r2+.4*r3)*smoothstep(3.,22.,vO);foam=max(foam,smoothstep(.36,.74,fbm(q*.8+vec2(r2*.4,-uT*1.2)))*(.35+.65*r3)*(1.-smoothstep(2.,17.,vO)));
col=mix(col,vec3(.20,.245,.32)*(1.+uFlash*3.6),foam*.78);float h=headAt(vW)+headAt(vec3(vW.x,.7,vW.z))*.25;col+=h*(vec3(.10,.75,.5)+vec3(1.,.95,.7)*foam);
col=mix(col,vec3(.024,.036,.062)+uFlash*vec3(.14,.19,.36),smoothstep(110.,330.,d)*.88);gl_FragColor=vec4(col,1.);${END}}` })), root); sea.frustumCulled = false;

    // ── spray: three breakers at a time against the rocks, and what the back wheels throw up. Many fine drops and, one in four, a torn wisp of mist (vS > 0: its number); laid over the picture, not added to it: however many lie on top of each other, spray never gets brighter than spray ──
    const PER = low ? 150 : 260, WHEEL = low ? 50 : 90, n = PER * 3 + WHEEL, sp = new Float32Array(n * 3), sr = new Float32Array(n * 4); for (let i = 0; i < n; i++) { sp[i * 3] = i < PER * 3 ? Math.floor(i / PER) : 3; for (let k = 0; k < 4; k++) sr[i * 4 + k] = Math.random(); }
    const spg = new THREE.BufferGeometry(); spg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); spg.setAttribute("r", new THREE.BufferAttribute(sr, 4));
    const spray = add(new THREE.Points(spg, shader({ transparent: true, depthWrite: false, vertexShader: `attribute vec4 r;uniform float uT,uFlash,uSpeed,uGust,uPx;uniform vec4 uHit[3];uniform vec2 uSide;${GRID}${HEAD}varying vec3 vC;varying float vA,vS;
void main(){vec3 T,N,p;float a,size;if(position.x<2.5){vec4 q=uHit[int(position.x+.5)];float t=q.y-r.w*.35;vec3 b=onRoad((q.x+(r.x-.5)*(9.+q.z*9.)-uS0)/${F1},q.w,T,N);float up=(5.+r.y*r.y*11.)*(.5+q.z*.75),c=max(t,0.);p=b+vec3(0.,-.6+up*c-5.2*c*c,0.)-N*(c*(1.5+r.z*5.)+c*c*(2.2+uGust*3.))+T*(r.x-.5)*c*5.;float mist=step(.72,r.w);vS=mist>.5?r.x*40.+1.:0.;a=step(0.,t)*(1.-smoothstep(mist>.5?.35:1.1,mist>.5?1.25:2.3,t))*step(-.8,p.y)*mix(.65+.35*r.y,.55,mist);size=mix(.10+.2*r.w*r.w,(1.1+c*2.6)*(.7+.6*r.z),mist);vC=vec3(.17,.20,.25)*(1.-mist*.2)+uFlash*vec3(.40,.47,.62)+min(headAt(p),.5)*vec3(1.1,1.05,.85);}
else{float t=fract(uT*1.7+r.x)*.62;vec3 F=vec3(uCar.z,0.,uCar.w),R=vec3(-uCar.w,0.,uCar.z);p=vec3(uCar.x,0.,uCar.y)-F*(1.5+t*uSpeed*(.35+.4*r.y))+R*(r.z<.5?-.78:.78)*(1.+t*(.5+r.w))+vec3(0.,.1+t*(1.2+r.w*2.2)-t*t*3.4,0.)-vec3(uSide.x,0.,uSide.y)*t*t*(2.+uGust*6.);a=smoothstep(5.,22.,uSpeed)*(1.-t/.62)*.42;size=.16+t*1.5;vS=r.x*40.+1.;vC=vec3(.10,.11,.135)+vec3(.13,.012,.008)*exp(-t*5.)+uFlash*vec3(.2,.24,.34);}
vec4 m=modelViewMatrix*vec4(p,1.);float px=size*projectionMatrix[1][1]*uPx/max(.5,-m.z);if(vS<.5)a*=min(1.,px/1.6);gl_PointSize=clamp(px,1.6,150.);vA=a*smoothstep(1.,4.,-m.z);gl_Position=projectionMatrix*m;}`, fragmentShader: `varying vec3 vC;varying float vA,vS;${NOISE}void main(){vec2 q=gl_PointCoord*2.-1.;float a=max(0.,1.-dot(q,q));if(vS>.5){float n=vn(q*2.3+vS*7.)*.6+vn(q*5.7+vS*3.)*.4;a*=smoothstep(.34,.78,n+a*.18);}a*=vA;gl_FragColor=vec4(vC,a);${END}}` })), root); spray.frustumCulled = false; spray.renderOrder = 3;
    const rain = rainOf(add, shader, low, `${HEAD}uniform vec3 uOrg;float lightAt(vec3 p){return headAt(p-uOrg)*1.1;}`); const bolt = boltOf(set); if (after) rain.geometry.setDrawRange(0, drops ? 2 * Math.floor((low ? 700 : 1700) * drops) : low ? 160 : 380);

    // ── rocks along the water, posts whose little glass eyes only the headlights wake ──
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler(), X3 = new THREE.Vector3(), S3 = new THREE.Vector3(), NR = low ? 70 : 120, NP = 52;
    const rocks = add(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), P.M("#747d8c", { roughness: 0.35, flatShading: true }), NR), root), posts = add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 1.0, 0.09), P.M("#b9b6ac", { roughness: 0.6 }), NP), root);
    const eyeG = new THREE.InstancedBufferGeometry(), eyeP = new Float32Array(NP * 3); { const q = new THREE.PlaneGeometry(1, 1); eyeG.index = q.index; eyeG.setAttribute("position", q.attributes.position); eyeG.setAttribute("c", new THREE.InstancedBufferAttribute(eyeP, 3).setUsage(THREE.DynamicDrawUsage)); }
    const eyes = add(new THREE.Mesh(eyeG, shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec3 c;${HEAD}varying vec2 v;varying float a;void main(){v=position.xy*2.;a=headAt(vec3(c.x,.7,c.z))*1.7;vec4 m=modelViewMatrix*vec4(c,1.);float s=.16+.004*-m.z;m.xy+=position.xy*s*2.4;m.z+=.1;gl_Position=projectionMatrix*m;}`, fragmentShader: `varying vec2 v;varying float a;void main(){float d=max(0.,1.-length(v));gl_FragColor=vec4(vec3(1.,.66,.26)*(pow(d,4.)*3.+d*d*.25)*min(a,1.6),1.);${END}}` })), root);
    for (const o of [rocks, posts, eyes]) o.frustumCulled = false; for (const o of [rocks, posts]) o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const h1 = v => { const q = Math.sin(v * 127.1) * 43758.5453; return q - Math.floor(q); };

    // ── far ahead: the tower, its one window ── (its true direction; its distance pressed together, so that it's there from the first minute and grows all the way)
    const far = new THREE.Group(); set.scene.add(far);
    { const g = new THREE.CylinderGeometry(2.0, 3.3, 24, 24, 8, true), q = g.toNonIndexed(), y = q.attributes.position, c = [], A = new THREE.Color("#a92f27"), B = new THREE.Color("#dcd8cd"); g.dispose(); for (let i = 0; i < y.count; i += 3) { const m = (y.getY(i) + y.getY(i + 1) + y.getY(i + 2)) / 3 + 12, C = Math.floor(m / 3) % 2 ? B : A; for (let k = 0; k < 3; k++) c.push(C.r, C.g, C.b); } q.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
        const w = add(new THREE.Mesh(q, P.M("#ffffff", { vertexColors: true, roughness: 0.5 })), far); w.position.y = 12; const dark = P.M("#20242c"); add(P.cyl(3.1, 3.1, 0.7, dark, 0, 24.3, 0, 20), far); add(P.cyl(2.4, 2.4, 3.2, dark, 0, 26.3, 0, 12), far); add(P.cyl(0.1, 2.8, 2, P.M("#7c241d"), 0, 28.8, 0, 16), far); }
    const win = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 v;void main(){float d=max(0.,1.-length(v));vec2 q=abs(v)*vec2(1.15,1.);float w=1.-smoothstep(.10,.14,max(q.x,q.y));gl_FragColor=vec4(vec3(1.,.60,.24)*(pow(d,3.)*.55)+vec3(1.9,1.25,.55)*w,1.);${END}}` })));

    // ── at its foot the keeper's little house (storm.js has it from close by): one window with a light in it. While the storm is on it's what one steers by: seen from half a mile off, and the piece of asphalt in front of it lies in its light ──
    const home2 = new THREE.Group(), glow = new THREE.Mesh(win.geometry, win.material); { const p = hw.point(light + 11, lightD - 1.5, {}), q = hw.point(light + 11, 0, {}), nx = q.x - p.x, nz = q.z - p.z, l = Math.hypot(nx, nz); home2.position.set(p.x, 0, p.z); home2.rotation.y = Math.atan2(nx, nz); const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 3.6, 2.3, 4, 1), P.M("#8b2a23", { roughness: 0.5 })); roof.rotation.y = Math.PI / 4; roof.scale.set(1.45, 1, 1.12); roof.position.y = 4.1;
        home2.add(P.box(7, 3, 5.4, "#cfc9ba", 0, 1.5, 0), roof, P.box(1.4, 1.1, 0.1, new THREE.MeshBasicMaterial({ color: "#ffd38a" }), 1.2, 1.6, 2.72)); add(home2, set.scene); home2.userData.pane = [p.x + nx / l * 2.8 + nz / l * 1.2, p.z + nz / l * 2.8 - nx / l * 1.2, nx / l, nz / l]; set.scene.add(glow); }
    const lanterns = after ? [] : LANTERNS.map(o => { const p = hw.point(light + o, lineAt(light + o, light) + 1.5, {}), g = new THREE.Group(), q = new THREE.Mesh(win.geometry, win.material); g.position.set(p.x, 0, p.z); g.add(P.cyl(0.07, 0.1, 3.3, P.M("#2a2118"), 0, 1.65, 0, 7), P.box(0.42, 0.5, 0.42, new THREE.MeshBasicMaterial({ color: "#ffd38a" }), 0, 3.5, 0), P.cyl(0.05, 0.38, 0.24, P.M("#2a2118"), 0, 3.87, 0, 7)); add(g, set.scene); q.position.set(p.x, 3.5, p.z); set.scene.add(q); return { g, q }; });

    // ── somebody walking there: long before one sees who, something on her catches the headlights; and the light finds her before it finds the grass ──
    const glint = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: num(0) }, vertexShader: "varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 v;uniform float k;void main(){float d=max(0.,1.-length(v)),s=max(0.,1.-abs(v.x)*9.)*max(0.,1.-abs(v.y))+max(0.,1.-abs(v.y)*9.)*max(0.,1.-abs(v.x));gl_FragColor=vec4(vec3(.92,.97,1.)*k*(pow(d,5.)*3.+d*d*.12+s*.5),1.);${END}}` }))), found = new THREE.PointLight("#ffe9c4", 0, 9, 1.2); glint.visible = false; set.scene.add(found);

    // ── what lights her things: the headlights, a little glow from the dashboard ──
    const spot = new THREE.SpotLight("#ffe6b8", 150, 95, 0.46, 0.8, 1.05), dash = new THREE.PointLight("#ffc98a", 1.5, 3.2, 1.6), warm = new THREE.PointLight("#ffcf96", 0, 9, 1.4); set.scene.add(spot, spot.target); dash.position.set(0, 1.12, 0.75); set.scene.add(warm); set.scene.add(car.obj); car.tilt.add(dash);
    // (nothing of the regular world is out there tonight: nothing to run into that one can't see, and nobody gets out in this — foot/ reads `riding` as "not hers to get out of")
    for (const ch of ctx.world.activeChunks()) ch.colliders.length = 0; const hadOW = ctx.openworld; ctx.openworld = { riding: true, hopOut() { } };
    const lulu = P.driver({ night: true });

    const O = new THREE.Vector3(), a = {}, b = {}, C = new THREE.Vector3(), L = new THREE.Vector3(), T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), lp = hw.point(light, lightD, {}); let i0 = null, dir = -1, snap = true, hit = 0, nextHit = 1.2, headL = null, lean = 0;
    const S = {
        set, U, far, spot, fl: 0, flT: 0, flash: 0, t: 0, calm: after ? 0.25 : 1, next: after ? 1e9 : 5, wind: 0.2, windZ: 0, sound: X.storm("road"), gust: null, nextGust: after ? 1e9 : 7, push: 0, g: 0, near: 0,
        /** Lightning: `side` radians from straight ahead (+ = over the sea). */
        strike(side = 0.25 + Math.random() * 0.9, hold = 0.35, loud = 0) { const h = car.h + side, x = Math.sin(h), z = Math.cos(h), D = 250, p = cam.position, over = car.h + 1.7, r = () => (Math.random() - 0.5) * 50; U.uAt.value.set(x * D, 85, z * D); bolt.make(new THREE.Vector3(p.x + x * D, 185, p.z + z * D), new THREE.Vector3(p.x + x * D + r(), 0, p.z + z * D + r())); S.fl = hold; S.flT = 0; S.next = 8 + Math.random() * 9; set.sun.position.set(car.pos.x + Math.sin(over) * 30 + x * 14, 34, car.pos.z + Math.cos(over) * 30 + z * 14); set.sun.target.position.copy(car.pos); S.sound.thunder(loud || 0.35 + Math.random() * 0.4, 0, D, Math.sin(side)); },
        /** The car's cell of the grid moves on: the road under it, posts, rocks. */
        lay() {
            const s = car.s, i = Math.floor(s / STEP), rh = hw.at(s, a).h, down = Math.cos(car.h - rh); if (Math.abs(down) > 0.35) dir = Math.sign(down); const first = i - (dir < 0 ? K - 8 : 7); if (first === i0) return; i0 = first;
            hw.point(i * STEP, 0, a); O.set(a.x, 0, a.z); root.position.copy(O); U.uOrg.value.copy(O); U.uS0.value = first * STEP - BASE; for (let k = 0; k < K; k++) { hw.point((first + k) * STEP, 0, a); hw.point((first + k) * STEP, 1, b); U.uR.value[k].set(a.x - O.x, a.z - O.z, b.x - a.x, b.z - a.z); }
            let n = 0; for (let k = Math.ceil(first / 2.5); n < NP; k++) { const ps = k * 25; if (ps > (first + K - 1) * STEP) break; for (const d of [-8.5, 8.4]) { if (n >= NP || d > 0 && lineAt(ps, light) > 7.2) continue; hw.point(ps, d, a); posts.setMatrixAt(n, M4.compose(X3.set(a.x - O.x, 0.42, a.z - O.z), Q.setFromEuler(E3.set((h1(k) - 0.5) * 0.12, a.h, (h1(k + d) - 0.5) * 0.14)), S3.set(1, 1, 1))); eyeP.set([a.x - O.x, 0.78, a.z - O.z], n * 3); n++; } }
            // (and close together along the white line where it swings out to the tower: the headlights find them one after the other)
            for (let k = -5; k <= 5 && n < NP; k++) { const ps = light + 22 + k * 9; if (ps < first * STEP || ps > (first + K - 1) * STEP) continue; hw.point(ps, lineAt(ps, light) + 1.4, a); posts.setMatrixAt(n, M4.compose(X3.set(a.x - O.x, 0.42, a.z - O.z), Q.setFromEuler(E3.set((h1(k + 40) - 0.5) * 0.12, a.h, 0)), S3.set(1, 1, 1))); eyeP.set([a.x - O.x, 0.78, a.z - O.z], n * 3); n++; } posts.count = eyeG.instanceCount = n; posts.instanceMatrix.needsUpdate = eyeG.attributes.c.needsUpdate = true;
            const span = (K - 1) * STEP / NR, j0 = Math.ceil(first * STEP / span); for (let k = 0; k < NR; k++) { const j = j0 + k, r = h1(j), ps = j * span, z = 0.8 + r * 0.95; hw.point(ps, shoreAt(ps, light) - 0.5 + h1(j + 0.5) * 2.2, a); rocks.setMatrixAt(k, M4.compose(X3.set(a.x - O.x, -0.55 + h1(j + 0.2) * 0.35, a.z - O.z), Q.setFromEuler(E3.set(r * 6, r * 17, r * 31)), S3.set(z * 1.25, z * 0.85, z))); } rocks.instanceMatrix.needsUpdate = true;
        },
        /** Somebody out there, d metres ahead (null: nobody). */
        find(m, d, t) {
            S.ahead = m ? (m.x - car.pos.x) * Math.sin(car.h) + (m.z - car.pos.z) * Math.cos(car.h) : 0; const k = m ? clamp((400 - d) / 70, 0, 1) * clamp((d - 55) / 60, 0, 1) : 0; glint.visible = k > 0; found.intensity = 0; if (!m || d > 400) return; const fx = Math.sin(car.h), fz = Math.cos(car.h), x = m.x - car.pos.x, z = m.z - car.pos.z, f = x * fx + z * fz, on = f > 0 ? Math.exp(-(((z * fx - x * fz) / (6 + f * 0.5)) ** 2)) : 0, s = Math.sin(t * 5.6), c = cam.position, D = Math.hypot(c.x - m.x, c.z - m.z) || 1;
            glint.position.set(m.x + (c.x - m.x) / D * 0.4, 0.86 + s * 0.03, m.z + (c.z - m.z) / D * 0.4); glint.quaternion.copy(cam.quaternion); glint.scale.setScalar(0.5 + D * 0.024); glint.material.uniforms.k.value = k * on * (0.8 + 1.7 * Math.max(0, s) ** 3); found.position.set(m.x - x / d * 2.4, 1.5, m.z - z / d * 2.4); found.intensity = (f > -2 ? Math.max(on, clamp((40 - d) / 20, 0, 1) * 0.8) : 0) * 42 * clamp((330 - d) / 110, 0, 1) * clamp((d - 3) / 10, 0, 1);
        },
        /** One looks at somebody one drives past: held upright she was beside the picture three seconds before the car was beside her. m: where she walks (null: nobody); only as far as it takes to keep her in it, and not when the car stands. */
        glance(dt, view, m) {
            let want = 0; if (m) { const fx = Math.sin(car.h), fz = Math.cos(car.h), x = m.x - car.pos.x, z = m.z - car.pos.z, f = x * fx + z * fz; if (f > 1 && f < 95) { const q = m.x - view.position.x, w = m.z - view.position.z, half = Math.atan(Math.tan(view.fov * Math.PI / 360) * view.aspect), ang = Math.atan2(q * fz - w * fx, q * fx + w * fz); want = Math.sign(ang) * clamp(Math.abs(ang) - half * 0.5, 0, 0.5) * ease((f - 1) / 9) * clamp(car.speed / 5, 0, 1); } }
            S.look = (S.look || 0) + (want - (S.look || 0)) * (1 - Math.exp(-dt * (want ? 4 : 2.2))); if (Math.abs(S.look) < 0.002) return; Q.setFromAxisAngle(X3.set(0, 1, 0), S.look); view.position.sub(car.pos).applyQuaternion(Q).add(car.pos); view.quaternion.premultiply(Q); view.updateMatrixWorld();
        },
        /** who: somebody standing by the car (or null). S.push: how hard the wind has the car by the bulb right now (stage.js › controls turns the wheel by it). */
        update(dt, who) {
            S.t += dt; U.uT.value = S.t; S.lay(); const fx = Math.sin(car.h), fz = Math.cos(car.h), v = car.speed; hw.point(car.s, 0, a); hw.point(car.s, 1, b); const nx = b.x - a.x, nz = b.z - a.z; U.uSide.value.set(nx, nz);
            // gusts: heard, seen, felt
            let g = 0; S.push = 0; if (!S.gust && v > 9 && (S.nextGust -= dt) < 0) S.gust = { t: 0 };
            if (S.gust) { const q = S.gust, W = GUST.warn, E = W + GUST.push; q.t += dt; g = q.t < W ? ease(q.t / W) * 0.8 : q.t < E ? 1 : Math.max(0, 1 - (q.t - E) / 0.9); if (q.t > W) { if (!q.hit) { q.hit = 1; car.jolt(-nx * 7, -nz * 7); rumble(0.7, 0.6, 320, true); } S.push = clamp((q.t - W) / 0.25, 0, 1) * clamp((E - q.t) / 0.5, 0, 1) * Math.min(1, v / 16); car.pos.x -= nx * S.push * GUST.side * dt; car.pos.z -= nz * S.push * GUST.side * dt; } if (q.t > E + 0.9) { S.gust = null; S.nextGust = lerp(...GUST.every, Math.random()); } }
            S.g = lerp(S.g, g, Math.min(1, dt * 5)); U.uGust.value = S.g; S.wind = 0.22 + 0.1 * Math.sin(S.t * 0.9) + S.g * 0.75;
            // (the rocks on one side, the ditch on the other: no part of the car gets over them, however she comes at them)
            edge(-12.9, lineAt(car.s, light) + 2.1);
            U.uCar.value.set(car.pos.x - O.x, car.pos.z - O.z, fx, fz); U.uSpeed.value = v;
            // breakers
            const H = U.uHit.value; for (const q of H) q.y += dt; if ((nextHit -= dt) < 0) { nextHit = 1.1 + Math.random() * 1.7; hit = (hit + 1) % 3; const s = car.s + dir * (14 + v * 0.9 + Math.random() * 46), p = Math.pow(Math.random(), 1.6), sh = shoreAt(s, light); H[hit].set(s - BASE, 0, 0.25 + p * 0.75, sh); if (sh < 14) S.sound.breaker(p, dir > 0 ? 0.6 : -0.6, sh + 6); }
            if ((S.next -= dt) < 0) S.strike(); U.uFlash.value = flick(S, dt); bolt.show(S); set.sun.intensity = 0.28 + S.flash * 4.6; set.hemi.intensity = 0.42 + S.flash * 1.7;
            const w = U.uWind.value, fl = U.uFall.value, q = 3 + S.g * 17; w.set(-nx * q, -25, -nz * q); fl.addScaledVector(w, dt); fl.set(fl.x % 40, fl.y % 40, fl.z % 40); w.x -= car.vx * 0.55; w.z -= car.vz * 0.55;      // (…and its streaks lean toward the lens the faster she goes)
            spot.position.set(car.pos.x + fx * 1.9, 0.95, car.pos.z + fz * 1.9); spot.target.position.set(car.pos.x + fx * 26, 0.35, car.pos.z + fz * 26);
            // (the wind of the road from in front, the gust from the side of the sea, both in her own metres)
            { const speak = talk.speaking(), side = -nx * fz + nz * fx; lulu.steer = car.steerVal || 0; lulu.look(who && v < 2.2 ? who : null); lulu.update(dt, { sit: true, talk: speak === "lulu" || speak === "both", wind: [side * (1.5 + S.g * 9), S.g * 0.8, -v * 0.3] }); }
            S.lens(dt, who, fx, fz, v);
            const p = cam.position; sky.position.copy(p); U.uCam.value.copy(p); U.uEye.value.copy(p).sub(O); U.uPx.value = ctx.renderer ? ctx.renderer.domElement.height / 2 : innerHeight / 2;
            const dx = lp.x - p.x, dz = lp.z - p.z, D = Math.hypot(dx, dz) || 1; S.v = v; S.sound.nearer(1 - clamp((D - 60) / 1500, 0, 1)); S.sound.update(S); const seen = D < 300 ? D : 300 + (D - 300) * 0.13, at = Math.min(seen, 420), k = at / seen; far.position.set(p.x + dx / D * at, 0, p.z + dz / D * at); far.scale.setScalar(k); win.position.set(far.position.x - dx / D * 5 * k, 12.4 * k, far.position.z - dz / D * 5 * k); win.scale.setScalar(Math.max(6, at * 0.036 * (1 + 0.04 * Math.sin(S.t * 7)))); win.quaternion.copy(cam.quaternion);
            { const h = home2.position, q = home2.userData.pane, d = Math.hypot(h.x - p.x, h.z - p.z), k = after ? clamp((460 - d) / 160, 0, 1) : clamp((820 - d) / 220, 0, 1); home2.visible = d < (after ? 380 : 640); glow.visible = k > 0; U.uHome.value = k; U.uPane.value.set(q[0] - O.x, q[1] - O.z, q[2], q[3]); glow.position.set(q[0], 1.65, q[1]); glow.quaternion.copy(cam.quaternion); glow.scale.setScalar((2.6 + d * 0.022) * k + 0.01); }
            for (const [i, l] of lanterns.entries()) { const d = Math.hypot(l.g.position.x - p.x, l.g.position.z - p.z), k = clamp((900 - d) / 250, 0, 1); l.g.visible = d < 500; l.q.visible = k > 0; l.q.quaternion.copy(cam.quaternion); l.q.scale.setScalar((2.2 + d * 0.03) * k * (1 + 0.06 * Math.sin(S.t * 5.3 + i * 2)) + 0.01); }
        },
        /** Behind the car, low, a little late in the bends; it comes round when somebody stands beside it. */
        lens(dt, who, fx, fz, v) {
            const t9 = cam.aspect < 1, soft = r => (snap ? 1 : 1 - Math.exp(-dt * r)); if (snap) headL = car.h; const dh = car.h - headL; headL += Math.atan2(Math.sin(dh), Math.cos(dh)) * soft(4.2);
            // (rolling out in front of the tower: round the car toward it, so that it's in the picture where she stops)
            { const x = lp.x - car.pos.x, z = lp.z - car.pos.z, q = Math.hypot(x, z), a = Math.atan2(x, z) - headL, on = q < 85 ? clamp((15 - v) / 9, 0, 1) : 0; S.turn = snap ? 0 : lerp(S.turn || 0, on * clamp(Math.atan2(Math.sin(a), Math.cos(a)) * 0.62, -0.62, 0.62), soft(1)); }
            const hx = Math.sin(headL + S.turn), hz = Math.cos(headL + S.turn); S.near = lerp(S.near, who && v < 2.2 ? 1 : 0, soft(1.3)); const m = ease(S.near), back = (t9 ? 8.6 : 7.0) + v * 0.035, on = t9 ? 11 : 12;
            C.set(car.pos.x - hx * back, (t9 ? 3.0 : 2.35) + S.g * 0.15, car.pos.z - hz * back); L.set(car.pos.x + hx * on, t9 ? 1.9 : 1.75, car.pos.z + hz * on);
            // (somebody walking ahead: a little to that side and a little closer, so that the car and what's on it don't hide her; back again before she's reached)
            S.peek = snap ? 0 : lerp(S.peek || 0, S.ahead > 24 && S.ahead < 270 ? 1 : 0, soft(1.1)); if (S.peek > 0.001) { const r = (t9 ? 1.15 : 2.2) * S.peek * (1 - m); C.x -= hz * r; C.z += hx * r; L.x -= hz * r * 0.9; L.z += hx * r * 0.9; }
            if (!who && S.near < 0.02) S.side = null; if (who) (S.who = S.who || new THREE.Vector3()).copy(who); warm.intensity = m * 7; if (m > 0.001 && S.who) { const w = S.who, f = t9 ? 2.6 : 4.4, lat = (w.z - car.pos.z) * fx - (w.x - car.pos.x) * fz, to = lat > 0.3 === t9 ? 1 : -1;
                // (from the side she's on: there one sees both of them talk, and her get in; from the other the car and the bulb are before her. Upright there's no room beside the bulb: past it, from the far side, over Lulu's shoulder)
                S.side = S.side == null || snap ? to : lerp(S.side, to, soft(1.6)); const r = (t9 ? 3.2 : 2.7) * S.side; T1.set(car.pos.x - fx * f + fz * r, t9 ? 2.1 : 1.9, car.pos.z - fz * f - fx * r); const q = t9 ? 0.17 : lerp(0.38, 0.6, clamp((S.side + 1) / 2, 0, 1)), b = t9 ? -0.35 : 1.5; T2.set(lerp(car.pos.x + fx * b, w.x, q), t9 ? 1.15 : 1.1, lerp(car.pos.z + fz * b, w.z, q)); C.lerp(T1, m); L.lerp(T2, m); warm.position.set(lerp(w.x, C.x, 0.22), 1.9, lerp(w.z, C.z, 0.22)); }
            if (snap) { S.c = C.clone(); S.l = L.clone(); } else { const x = car.vx * dt, z = car.vz * dt; S.c.x += x; S.c.z += z; S.l.x += x; S.l.z += z; S.c.lerp(C, soft(7)); S.l.lerp(L, soft(7)); }
            lean = lerp(lean, S.push * 0.03 + S.g * 0.012 * Math.sin(S.t * 9), soft(3.6)); snap = false; cam.position.copy(S.c); const sh = S.g * 0.025 + Math.min(1, v / 40) * 0.006; cam.position.x += Math.sin(S.t * 31) * sh; cam.position.y += Math.sin(S.t * 37 + 1) * sh; cam.up.set(-hz * lean, 1, hx * lean).normalize(); cam.lookAt(S.l); cam.fov = lerp((t9 ? 66 : 56) * (1 - 0.18 * S.peek), t9 ? 62 : 50, m) + Math.min(6, v * 0.13); cam.updateProjectionMatrix();
        },
        cut() { snap = true; },
        dispose() { S.sound.stop(); lulu.free(); bolt.dispose(); dash.removeFromParent(); (home || ctx.scene).add(car.obj); ctx.openworld = hadOW; set.dispose(); },
    };
    return S;
}
