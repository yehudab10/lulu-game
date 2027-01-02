// features/fivemin/waterset.js — BIG WATER, WHAT ONE SEES (chapter 6.3; bigwater.js plays on it). Black flat water, a hand deep, a road under it that nobody sees until light lies on it, rain, the lighthouse, and cars.
// Metres as in waterpath.js: the ring's middle is 0,0, the line goes up −z, the water's top is y = 0. A hundred cars are three draws: their lamps, the same lamps in the water, what they throw ahead. Only who's near the lens is a car as well.
// The higher the lens, the more a car is only its lamps: a lamp is never smaller than a dot one can see, and a pair of them never closes into one.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { nearCarsMesh, truckMesh, setShapeAt } from "../town/carshape.js";
import { END, NOISE, rainOf } from "./storm.js";
import { SKY, dome, skyU, two } from "./nightsky.js";
import { RING } from "./waterpath.js";
import { WHOSE, brideMesh } from "./ringcars.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, num = v => ({ value: v });
/** Where the lighthouse stands, how high its lamp is · how many cars are cars (low, else) · as far as they are */
export const SEA = { tower: [-34, 196], lamp: 27, real: [6, 9], far: 62 };
const PAINT = ["#dfe3e6", "#30343c", "#8d949c", "#3e5f86", "#c9ccc8", "#54705a", "#b7a27a", "#7a3b36", "#efe9dc", "#4f8d97", "#c99a3a", "#45618c"], KIND = ["sedan", "minivan", "suv", "sedan", "wagon", "minivan", "sedan", "suv", "wagon", "sedan"];
/** The i-th car behind her. 1: the man in the minivan · 100: the bride · none: somebody else draws it (ringcars.js) · hook: its nose hangs on the one before it */
export const carOf = i => (i === 1 ? { shape: "minivan", col: "#2e6a52" } : i === RING.cars ? { shape: "sedan", col: "#f3efe6", veil: true } : i === WHOSE.getz || i === WHOSE.tow ? { none: true } : i % 17 === 2 && i !== 53 ? { truck: true, col: PAINT[i % 12] } : { shape: KIND[(i * 7 + 3) % 10], col: PAINT[(i * 5 + (i >> 2)) % 12], hook: i > WHOSE.tow && i <= WHOSE.tow + WHOSE.hook });

/** tower: where the lighthouse stands · isle: the rock under it · cars: how many come behind hers (the veil is on the hundredth only) · open: no cloud from the first picture on (nightsky.js › two) */
export function makeWater({ low = false, line, tower = SEA.tower, isle: rock = true, cars: many = RING.cars, open = false } = {}) {
    const set = makeSet({ light: "night", sky: "#04060b", fov: 60, shadows: false }), scene = set.scene, cam = set.camera; scene.userData.vignette = false; scene.userData.bloom = { thr: 1.15, knee: 0.4, k: 0.30 }; set.keyLevel = 0; cam.near = 0.1; cam.far = 4200;
    set.hemi.color.set("#4e6796"); set.hemi.groundColor.set("#0c1018"); set.hemi.intensity = 1.0; set.sun.color.set("#c9d6ff"); set.sun.intensity = 0.9; set.sun.position.set(2, 3, 9);
    // (how much further ahead than on a car the lamps are: a truck's would be inside it)
    const NOSE = Float32Array.from({ length: many + 1 }, (_, i) => { const w = carOf(i); return i === WHOSE.getz ? 0.56 : w.none || w.truck ? 1.56 : 0; });
    const U = { uT: num(0), uCam: { value: new V3() }, uPx: num(1000), uMin: num(2), uUp: num(0), uA: { value: new THREE.Vector2(0, 0) }, uB: { value: new THREE.Vector2(0, -1) }, uW: num(3), uOn: num(0), uX: num(null), uEnd: num(line.end), uRoad: num(0), uMe: { value: new THREE.Vector4(0, 0, 0, 0) }, uWind: { value: new V3(-3, -24, 2) }, uFall: { value: new V3() }, uFlash: num(0), uGo: num(0), uWet: num(0), uLit: { value: new THREE.Vector4(0, 0, 0, 0) }, ...skyU() };      // (uLit: from … to how many metres up the line there's gold under the water, how bright, where one is just now)
    const shader = o => new THREE.ShaderMaterial(Object.assign({ uniforms: U, defines: { OCT: low ? 2 : 3 }, fog: false }, o)), glow = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
    const add = (m, p = scene) => { m.traverse(o => { if (o.isMesh || o.isPoints || o.isLineSegments) { set.own(o.geometry, o.material); o.frustumCulled = false; } }); p.add(m); return m; };
    // (how far to the side the road lies, and between which two coins one is: the water looks it up)
    { const n = 512, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a[i * 4] = line.x(-i / (n - 1) * line.end); { const C = line.coins; let j = 0; for (let i = 0; i < n; i++) { const d = i / (n - 1) * line.end; while (j < C.length - 2 && -C[j + 1].z < d) j++; if (C.length > 1) { const p = -C[j].z, q = -C[j + 1].z; a[i * 4 + 1] = j + (d - p) / (q - p); } } } const t = new THREE.DataTexture(a, n, 1, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; U.uX.value = set.own(t); }

    // ── the light that lies on it ── a strip from uA to uB, uW wide to each side
    const LIGHT = `uniform vec2 uA,uB;uniform float uW,uOn;float lying(vec2 q){vec2 d=uB-uA;float t=clamp(dot(q-uA,d)/max(dot(d,d),.01),0.,1.);float r=length(q-uA-d*t)/uW;return uOn*exp(-r*r*r*r*.8);}
`;
    const gg = new THREE.PlaneGeometry(7000, 7000, 24, 24); { const p = gg.attributes.position, near = v => Math.sign(v) * Math.pow(Math.abs(v) / 3500, 4) * 3500; for (let i = 0; i < p.count; i++) p.setXY(i, near(p.getX(i)), near(p.getY(i))); }      /* (one sheet of seven kilometres is a centimetre wrong before the lens, now up, now down: a road that's just dry flickered) */ gg.rotateX(-PI / 2);
    const turnSea = two(CLEAR => { const sea = add(new THREE.Mesh(gg, shader({ defines: { OCT: low ? 2 : 3, CLEAR }, vertexShader: "varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}", fragmentShader: `varying vec3 vW;uniform float uT,uUp,uEnd,uRoad,uGo,uWet;uniform vec3 uCam;uniform vec4 uMe,uLit;uniform sampler2D uX;
${NOISE}${LIGHT}${SKY}
vec2 side(float z){float q=clamp(-z/uEnd,0.,1.)*511.,i=floor(q);return mix(texture2D(uX,vec2((i+.5)/512.,.5)).xy,texture2D(uX,vec2((min(i+1.,511.)+.5)/512.,.5)).xy,q-i);}
void main(){vec2 q=vW.xz;vec3 V=normalize(uCam-vW);float D=length(uCam-vW),fine=exp(-D*.035),mid=exp(-D*.006);
float w1=vn(q*vec2(.22,.34)+vec2(uT*.35,uT*.22)),w2=vn(q*vec2(1.3,1.7)+vec2(-uT*.8,uT*.6)),w3=fine<.015?.5:vn(q*5.3+vec2(uT*1.7,-uT*1.2));      // (nothing is reckoned where it doesn't show: half of a phone's picture is this)
// (without rain it lies stiller: a mirror)
float still=mix(1.,.36,uClear);vec3 n=normalize(vec3(((w1-.5)*.10+(w2-.5)*.13*mid+(w3-.5)*.10*fine)*still,1.,((w1-.5)*.12-(w2-.5)*.12*mid+(w3-.5)*.10*fine)*still));
float F=.025+.90*pow(1.-max(0.,dot(n,V)),4.5);vec3 R=reflect(-V,n);
#if CLEAR == 0
vec3 sky=mix(vec3(.030,.041,.066),vec3(.007,.010,.018),smoothstep(0.,.38,R.y));
#else
vec3 sky=skyAt(R,.35+.3*w1);
F=mix(F,min(1.,F*1.15+.10),uClear);/* (a star in it hardly wavers: with the whole wave it was a scratch) */ float lie=mix(1.,.07,smoothstep(.05,.20,V.y));/* (and from above hardly at all: there one star was a dozen white scratches) */ vec3 R2=reflect(-V,normalize(vec3(n.x*.16*lie,1.,n.z*.30*lie)));sky+=vec3(.80,.90,1.)*stars(R2,420.)*opened(max(R2.y,0.),.5)*1.25*smoothstep(3.,26.,D)*exp(-D*.0022);
#endif
vec3 c=mix(vec3(.0030,.0052,.0085)+vec3(.001,.004,.006)*uClear,sky,F);
// the moon's road on it: where a small wave could turn it toward whoever looks
#if CLEAR > 0
{vec3 h=normalize(V+uMoon);vec2 sl=h.xz/h.y+(n.xz)*.9;float g=exp(-dot(sl*vec2(1.,.55),sl*vec2(1.,.55))*110.);if(g>.004){float sp=vn(q*vec2(1.1,2.6)+vec2(uT*.9,-uT*1.3))*vn(q*vec2(.31,.77)-vec2(uT*.3,uT*.45));c+=vec3(.92,.90,.78)*g*opened(uMoon.y,.5)*mix(.30,smoothstep(.16,.52,sp)*1.5,exp(-D*.0035))*.62;}}
#endif
// drops: small rings that open and are gone
if(D<34.&&uStorm>.01){vec2 g=q*1.15,i=floor(g),f=fract(g)-.5;float h=h1(i),t=fract(uT*(.55+.4*h)+h*7.);vec2 o=(vec2(h1(i+3.1),h1(i+9.7))-.5)*.5;float r=length(f-o),rr=(r-t*.42)*26.,e=exp(-rr*rr)*(1.-t)*step(1.-.65*uStorm,h);c+=vec3(.09,.12,.17)*e*fine*1.6*(.5+F*2.);}
// the road underneath: seen where light lies, and a little from far up, where one looks straight through
float z=clamp(q.y,-uEnd,0.);vec2 xs=side(z);float x=xs.x,sl=(side(z-1.).x-x),dd=abs(q.x-x)/sqrt(1.+sl*sl);if(q.y>0.)dd=length(vec2(q.x-x,q.y));float road=1.-smoothstep(4.0,4.9,dd),dash=(1.-smoothstep(.09,.16+.4*uUp,abs(dd)))*step(fract(q.y/9.),.38);
float L=lying(q),deep=max(0.,dot(V,vec3(0.,1.,0.)));vec3 bed=mix(vec3(.030,.070,.075),vec3(.150,.150,.145)*(.75+.5*w2),road)+vec3(.55,.40,.10)*dash*road;
c+=road*uRoad*(vec3(.0075,.0100,.0145)*(.25+uUp)+vec3(.10,.075,.02)*dash*uUp*.35)*smoothstep(-uGo-520.,-uGo-40.,q.y);
// (uWet: from close by the light lies on ripples, not on a floor)
if(L>.002){float rip=vn(q*vec2(1.0,2.3)+vec2(uT*.45,-uT*.7))*.58+vn(q*vec2(3.1,6.6)+vec2(-uT*1.1,uT*.9))*.42;L*=mix(1.,.16+3.1*rip*rip*rip+.9*smoothstep(.62,.80,rip),uWet*exp(-D*.022));
c+=L*(bed*(.55+.9*deep)*vec3(1.,.95,.82)+vec3(1.,.95,.82)*(.05+.28*pow(vn(q*vec2(.9,1.6)+vec2(uT*.7,uT*.4)),3.)+.4*F));}
// the gold lies under the water, and lights it from below: a warm heart, and green around it, that dances with the waves
if(uLit.z>.001){float up=-q.y,al=(fract(xs.y+.5)-.5)*5.2,on=smoothstep(uLit.x-3.,uLit.x+1.,up)*(1.-smoothstep(uLit.y-3.,uLit.y+1.,up));if(on>.001&&dd<9.){float r2=dd*dd+al*al,far=smoothstep(90.,330.,D),dance=.34+1.5*w2*w2+.8*w3*fine*w2,here=1.+1.6*exp(-(up-uLit.w)*(up-uLit.w)*.012);
vec3 g=vec3(1.,.60,.14)*mix(exp(-r2*2.4)*1.5,exp(-dd*dd*1.3)*.34,far)+vec3(.13,.74,.34)*mix(exp(-r2*.42)*.62,exp(-dd*dd*.36)*.30,far)+vec3(.02,.30,.27)*exp(-dd*dd*.075)*.34;g*=mix(.62,1.,smoothstep(2.,30.,D));c+=g*dance*here*on*uLit.z*(1.-.45*F);}}
// where she drives the water is white: behind each wheel a stripe that closes again
vec2 m=q-uMe.xy;vec2 fw=vec2(sin(uMe.z),cos(uMe.z));float al=-dot(m,fw),ac=abs(dot(m,vec2(fw.y,-fw.x)));float wk=(ac-.82-al*.05)*2.2,wake=al<.2||al>60.?0.:exp(-wk*wk)*smoothstep(.2,1.6,al)*exp(-al*.13)*uMe.w;c+=vec3(.20,.25,.31)*wake*(.35+w3*.9)*(1.-uUp);
if(D>30.){
#if CLEAR == 0
vec3 hz=vec3(.026,.036,.058)*.9;
#else
vec3 hz=skyAt(vec3(-V.x,.004,-V.z),.5);
#endif
c=mix(c,hz,(1.-exp(-(D-30.)*.0011))*(1.-uUp)*mix(1.,.55,uClear));}gl_FragColor=vec4(c,1.);${END}}` }))); sea.renderOrder = -3; return sea; }, open);
    // the sky: while it rains nothing, a little less black near the water
    const turnSky = dome(add, shader, low ? 2 : 3, open);

    // ── lamps ── each car: two yellow in front, two red behind; one more for the veil
    const N = many + 1, veiled = many === RING.cars, PN = N * 4 + 4, pos = new Float32Array(PN * 3), dir = new Float32Array(PN * 4), amp = new Float32Array(PN), pg = new THREE.BufferGeometry(), dyn = (a, n) => new THREE.BufferAttribute(a, n).setUsage(THREE.DynamicDrawUsage); pg.setAttribute("position", dyn(pos, 3)); pg.setAttribute("dir", dyn(dir, 4)); pg.setAttribute("amp", dyn(amp, 1));
    // (from the water a lamp is seen by whom it shines at; from above everybody is seen, each a warm spot before the car and a small red one behind it. wide: half of how far apart two lamps are: never less than one can tell apart)
    const PUT = `attribute vec4 dir;attribute float amp;uniform vec3 uCam;uniform float uPx,uMin,uUp;varying vec4 k;varying float vK;
vec3 put(out float sz,float mir){vec3 c=position;float D=length(uCam-c),mpp=D/uPx,wide=max(.70,mpp*uMin*1.05*uUp);vec2 f=dir.xy,s=vec2(f.y,-f.x);float veil=step(1.5,dir.w),amb=step(3.5,dir.w),box=step(4.5,dir.w),red=step(.5,dir.w)-veil;
c.xz+=s*dir.z*wide+f*(red>.5?-mix(2.42,max(2.6,mpp*uMin*1.7),uUp):mix(2.36,max(4.6,mpp*uMin*1.2),uUp))*(1.-veil);c.y=position.y+(veil>.5?mix(3.45,mix(2.35,1.9,box),amb):.74*(1.-.6*uUp));vec2 v=uCam.xz-position.xz;float see=dot(v/max(length(v),.01),f)*(red>.5?-1.:1.);see=veil>.5?1.:mix(smoothstep(-.05,.55,see),1.,uUp);
float a=amp*see*(red>.5?mix(.85,1.15,uUp):1.)*mix(1.,exp(-D*.0012)*.6+.4,1.-uUp);k=vec4(veil>.5?(amb>.5?mix(vec3(1.,.42,.04),vec3(1.,.62,.28),box):dir.w>2.5?vec3(1.,.30,.46):vec3(.95,.97,1.)):red>.5?vec3(1.,.055,.03):vec3(1.,.70,.32),a);vK=red;sz=max(uMin*(red>.5?2.:amb>.5?2.4:veil>.5?4.2+2.6*uUp:2.6),uPx*(red>.5?.62*max(1.,amp*.7):veil>.5?mix(1.5,mix(2.2,3.6,box),amb):1.35)/D);c.y*=mir;return c;}`;
    const lamps = add(new THREE.Points(pg, shader({ ...glow, vertexShader: `${PUT}
void main(){float s;vec3 p=put(s,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=k.a<.004?0.:min(s,260.);}`, fragmentShader: `varying vec4 k;varying float vK;uniform float uUp;void main(){float r=length(gl_PointCoord-.5)*2.;float a=k.a*(exp(-r*r*34.)*2.6+exp(-r*r*5.)*(.42+.30*uUp))*(1.-smoothstep(.75,1.,r));gl_FragColor=vec4(k.rgb*a+vec3(.5,.4,.25)*exp(-r*r*60.)*k.a*(1.-vK),1.);${END}}` }))); lamps.renderOrder = 6;
    // (…and in the water: each a long shaky stripe toward whoever looks)
    const wet = add(new THREE.Points(pg, shader({ ...glow, vertexShader: `${PUT}
varying float vS;void main(){float s;vec3 p=put(s,-1.);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;vS=position.x*3.1+position.z*1.7;gl_PointSize=k.a<.004||uUp>.6?0.:min(s*2.6,320.);}`, fragmentShader: `varying vec4 k;varying float vS;uniform float uT,uUp;
${NOISE}
void main(){vec2 p=(gl_PointCoord-.5)*2.;float w=(vn(vec2(p.y*9.-uT*2.2,vS))-.5)*.34*(1.+p.y);float x=p.x+w,a=k.a*exp(-x*x*70.)*exp(-p.y*p.y*3.2)*(1.-smoothstep(.8,1.,abs(p.y)))*(.45+.9*vn(vec2(vS,p.y*15.-uT*3.)));gl_FragColor=vec4(k.rgb*a*.62*max(0.,1.-uUp*1.6),1.);${END}}` }))); wet.renderOrder = 2;
    // what each pair throws on the water ahead of it
    const tg = new THREE.PlaneGeometry(1, 1); tg.rotateX(-PI / 2); tg.translate(0, 0, 0.5); const throwM = add(new THREE.InstancedMesh(tg, shader({ ...glow, vertexShader: "varying vec2 v;varying float a;uniform float uUp;void main(){v=vec2(position.x*2.,position.z);a=length(instanceMatrix[1].xyz);mat4 M=instanceMatrix;M[1]=vec4(0.,1.,0.,0.);gl_Position=projectionMatrix*viewMatrix*M*vec4(position*vec3(6.4,1.,13.),1.);}", fragmentShader: `varying vec2 v;varying float a;uniform float uUp;void main(){float y=v.y,w=.22+y*.8,g=exp(-v.x*v.x/(w*w)*2.4)*smoothstep(0.,.12,y)*pow(1.-y,1.7)*(1.-smoothstep(.8,1.,abs(v.x)));gl_FragColor=vec4(mix(vec3(1.,.84,.60)*.17,vec3(1.,.74,.40)*.34,uUp)*g*a,1.);${END}}` }), N)); throwM.renderOrder = 1; throwM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    // ── who's near is a car ──
    const CAP = SEA.real[low ? 0 : 1], cars = nearCarsMesh(CAP, false, { solid: true }), trucks = truckMesh(2); for (const m of [cars, trucks]) { m.frustumCulled = false; scene.add(m); }
    // the veil: on a broomstick, a flashlight in it, and who holds it
    const veil = new THREE.Group(); { const g = new THREE.CylinderGeometry(0.05, 0.62, 1.5, 14, 6, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) - 0.75; p.setX(i, p.getX(i) + y * y * 0.06); p.setZ(i, p.getZ(i) * (1 + 0.12 * Math.sin(i * 2.4)) - y * y * 0.42); } g.computeVertexNormals(); const m = add(new THREE.Mesh(g, shader({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: "uniform float uT;varying vec3 n,e;varying float y;void main(){vec3 p=position;y=(.75-p.y)/1.5;p.z+=sin(uT*5.+y*5.)*.09*y;p.x+=sin(uT*3.7+y*4.)*.06*y;vec4 v=modelViewMatrix*vec4(p,1.);n=normalMatrix*normal;e=-v.xyz;gl_Position=projectionMatrix*v;}", fragmentShader: `varying vec3 n,e;varying float y;void main(){float k=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.,.985,.95)*(1.5-1.0*y),(.34+.5*(1.-k))*(1.-.35*y));${END}}` })), veil); m.position.y = 2.85; if (veiled) { const b = brideMesh(low); add(b, veil); b.material.fog = false; } veil.children[0].position.z = 0.13; scene.add(veil); }

    // ── the lighthouse, and its beam ──
    { const T = new THREE.Group(); T.position.set(tower[0], 0, tower[1]); scene.add(T); const dark = new THREE.MeshStandardMaterial({ color: "#5a6070", roughness: 0.9 }), t = add(new THREE.Mesh(new THREE.CylinderGeometry(2.2, 4.2, SEA.lamp - 2, 18), dark), T); t.position.y = SEA.lamp / 2 - 1; const top = add(new THREE.Mesh(new THREE.ConeGeometry(2.9, 2.2, 18), dark), T); top.position.y = SEA.lamp + 3.2; const isle = add(new THREE.Mesh(new THREE.CylinderGeometry(9, 15, 2.4, 20), new THREE.MeshStandardMaterial({ color: "#20242c", roughness: 1 })), T); isle.position.y = 0.2; isle.visible = rock; }
    const EU = Object.assign({}, U, { uK: num(1) }), eye = add(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array([tower[0], SEA.lamp, tower[1]]), 3)), shader({ ...glow, uniforms: EU, vertexShader: "uniform float uPx,uMin,uK;void main(){vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(400.,max(uMin*9.,uPx*22./-v.z));}", fragmentShader: `uniform float uK;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.93,.76)*uK*(exp(-r*r*50.)*3.+exp(-r*3.8)*.42*(1.-smoothstep(.6,1.,r))),1.);${END}}` }))); eye.renderOrder = 7;
    // (a ribbon from the lamp to where it lies, always broadside to the lens; in the rain one sees it)
    const bg = new THREE.PlaneGeometry(1, 1, 1, 24), BU = Object.assign({}, U, { uP: { value: new V3() }, uQ: { value: new V3() }, uR: { value: new THREE.Vector2(0.8, 6) }, uK: num(1), uSoft: num(0) }), beam = add(new THREE.Mesh(bg, shader({ ...glow, uniforms: BU, side: THREE.DoubleSide, vertexShader: "uniform vec3 uP,uQ,uCam;uniform vec2 uR;varying vec2 v;varying float near,high;void main(){float t=position.y+.5;vec3 p=mix(uP,uQ,t),d=normalize(uQ-uP),s=cross(d,normalize(uCam-p));s=normalize(s+vec3(1e-5));v=vec2(position.x*2.,t);near=smoothstep(2.,16.,length(uCam-p));p+=s*v.x*mix(uR.x,uR.y,t);high=p.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}", fragmentShader: `varying vec2 v;varying float near,high;uniform float uK,uT,uUp,uSoft;
${NOISE}
void main(){float x=v.x*v.x,a=(exp(-x*5.)*.75+exp(-x*40.)*.35)*(1.-smoothstep(.75,1.,abs(v.x)))*(1.-.55*v.y)*(1.-smoothstep(.72,1.,v.y))*max(0.,1.-uUp*90.)*(.8+.4*vn(vec2(v.y*30.-uT*1.5,v.x*3.)));gl_FragColor=vec4(vec3(1.,.93,.78)*a*uK*near*mix(1.,smoothstep(0.,1.,high/max(uSoft,.01)),step(.01,uSoft))*.34,1.);${END}}` }))); beam.renderOrder = 5;

    // what her front wheels throw up: on each side a sheet of water that leans outward, higher the faster she goes
    const wings = new THREE.Group(), WU = Object.assign({}, U, { uGoes: num(0) }); for (const k of [-1, 1]) { const g = new THREE.PlaneGeometry(1, 1, 14, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5; p.setXYZ(i, k * (0.82 + u * 0.95 + v * (0.25 + u * 0.75)), v, 1.15 - u * 3.4); } const m = add(new THREE.Mesh(g, shader({ ...glow, uniforms: WU, side: THREE.DoubleSide, vertexShader: "varying vec2 v;uniform float uGoes;void main(){v=uv;vec3 p=position;p.y*=uGoes*(.95*sin(min(1.,uv.x*1.25+.12)*2.7));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}", fragmentShader: `varying vec2 v;uniform float uT,uGoes,uUp;
${NOISE}
void main(){float n=vn(vec2(v.x*7.-uT*7.,v.y*3.+v.x*4.-uT*2.)),f=vn(vec2(v.x*24.-uT*15.,v.y*11.-uT*4.));float a=smoothstep(0.,.10,v.x)*(1.-smoothstep(.30,.92,v.x))*(1.-smoothstep(.25,1.,v.y+(n-.5)*.7))*smoothstep(-.02,.30,v.y+(f-.5)*.2)*(.10+f*n*2.5)*.72;gl_FragColor=vec4(vec3(.42,.52,.64)*a*min(1.,uGoes*1.3)*(1.-uUp),1.);${END}}` })), wings); m.renderOrder = 3; } scene.add(wings);

    const rain = rainOf(add, shader, low, `${LIGHT}float lightAt(vec3 p){return lying(p.xz)*.7*step(p.y,9.);}`);

    // ── gold, from far up ── each coin a spark that stays on
    const G = line.coins.length, gp = new Float32Array(G * 3), gk = new Float32Array(G).fill(-1); const hers = new Float32Array(G); line.coins.forEach((c, i) => { gp.set([c.x, 0.1, c.z], i * 3); hers[i] = c.own ? 1 : 0; }); const ggeo = new THREE.BufferGeometry(); ggeo.setAttribute("position", new THREE.BufferAttribute(gp, 3)); ggeo.setAttribute("on", dyn(gk, 1)); ggeo.setAttribute("hers", new THREE.BufferAttribute(hers, 1)); const sparks = add(new THREE.Points(ggeo, shader({ ...glow, vertexShader: "attribute float on,hers;uniform float uT,uPx,uMin,uUp;varying float a,o;void main(){float t=uT-on;o=hers;a=on<0.?0.:(.55+2.2*exp(-t*2.6)+hers*(1.1+.5*sin(uT*3.1+position.z)))*uUp;vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=a<.01?0.:max(uMin*(1.5+2.*exp(-t*3.)+hers*1.7),uPx*2.4/-v.z);}", fragmentShader: `varying float a,o;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(1.,.62,.13),vec3(1.,.74,.26),o)*a*(exp(-r*r*8.)*(1.-smoothstep(.8,1.,r))),1.);${END}}` }))); sparks.renderOrder = 4;

    // ── once a frame ──
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new V3(0, 1, 0), P = new V3(), one = new V3(1, 1, 1), sc = new V3(), col = new THREE.Color(), order = [], near = [], LIFT = new THREE.Matrix4().makeRotationX(-0.095), QT = new THREE.Quaternion(), EX = new V3(1, 0, 0), slope = q => { Q.setFromAxisAngle(UP, q.h); return q.tilt ? Q.multiply(QT.setFromAxisAngle(EX, -q.tilt)) : Q; };
    return {
        set, U, BU, WU, wings, scene, cam, veil, rain, eye, cars, line, low, near, real: 0, less: 0,      // (near: who of the list is a car just now, not only lamps)
        /** list[i] = { x, z, h, lamp: 0…1+, brake: 0…1, y, tilt: on a slope, glass: has lamps of its own to be looked at from near by (frontlamps.js) }: 0 is hers (its body is the scene's). */
        put(list) {
            order.length = 0; const c = cam.position, gz = cam.getWorldDirection(sc), ax = gz.x, az = gz.z; for (let i = 0; i < N; i++) {
                const q = list[i], fx = Math.sin(q.h), fz = Math.cos(q.h); for (let j = 0; j < 4; j++) { const k = i * 4 + j, red = j > 1; const o = red ? 0 : i ? NOSE[i] : -0.62; pos[k * 3] = q.x + fx * o; pos[k * 3 + 1] = q.y || 0; pos[k * 3 + 2] = q.z + fz * o; dir[k * 4] = fx; dir[k * 4 + 1] = fz; dir[k * 4 + 2] = j % 2 ? 1 : -1; dir[k * 4 + 3] = red ? 1 : 0; amp[k] = red ? (i || U.uUp.value > 0.2 ? 0.42 + 0.9 * (q.brake || 0) : 0) : 0.9 * (i ? q.lamp : Math.max(q.lamp - 1, lerp(0.22, 1, U.uUp.value) * q.lamp) * (q.glass ? Math.min(1, Math.max(0, Math.hypot(q.x - c.x, q.z - c.z) / 8 - 1)) : 1)); }      // (her own car has its taillights)
                throwM.setMatrixAt(i, M.compose(P.set(q.x + fx * 2.3, 0.03 + (q.y || 0), q.z + fz * 2.3), slope(q), sc.set(1, Math.max(0.001, q.lamp), 1))); if (i) { const d = Math.hypot(q.x - c.x, q.z - c.z); if (d < SEA.far && c.y < 95 && ((q.x - c.x) * ax + (q.z - c.z) * az > -3.5 || c.y > 14)) { q.d = d; q.i = i; order.push(q); } }
            }
            { const b = list[N - 1], k = PN - 4; pos[k * 3] = b.x; pos[k * 3 + 1] = (b.y || 0) + 3.45 * (veil.scale.y - 1); pos[k * 3 + 2] = b.z; dir.set([Math.sin(b.h), Math.cos(b.h), 0, 2], k * 4); amp[k] = veiled ? (veil.scale.y < 1 ? 0.5 : 0.95) : 0; const n = Math.hypot(b.x - c.x, b.z - c.z); veil.visible = veiled && n < 160 && c.y < 90; veil.position.set(b.x, b.y || 0, b.z); veil.rotation.y = b.h; }
            { const b = list[0], k = PN - 3; pos[k * 3] = b.x; pos[k * 3 + 2] = b.z; dir.set([Math.sin(b.h), Math.cos(b.h), 0, 3], k * 4); amp[k] = 1.3 * U.uUp.value; }      // (the pen)
            if (veiled) for (const [j, i, w, a] of [[2, WHOSE.tow, 4, Math.pow(Math.max(0, Math.sin(U.uT.value * 5.2)), 3) * 1.5], [1, WHOSE.getz, 5, 0.55]]) { const b = list[i], k = PN - j, s = Math.sin(b.h), c = Math.cos(b.h), z = w > 4 ? -1.9 : 2.7; pos[k * 3] = b.x + s * z; pos[k * 3 + 1] = b.y || 0; pos[k * 3 + 2] = b.z + c * z; dir.set([s, c, 0, w], k * 4); amp[k] = a * (1 - U.uUp.value); }      // (what turns on the tow truck's roof; the light in Getz's truck)
            for (const a of ["position", "dir", "amp"]) pg.attributes[a].needsUpdate = true; throwM.instanceMatrix.needsUpdate = true;
            order.sort((a, b) => a.d - b.d); let n = 0, m = 0; near.length = 0; for (const q of order) { const w = carOf(q.i); if (w.none) continue; M.compose(P.set(q.x, (w.hook ? 0.13 : -0.02) + (q.y || 0), q.z), slope(q), one); if (w.hook) M.multiply(LIFT); q.w = w; if (w.truck) { if (m < 2) { trucks.setMatrixAt(m, M); trucks.setColorAt(m++, col.set(w.col)); near.push(q); } } else if (n < CAP - this.less) { cars.setMatrixAt(n, M); cars.setColorAt(n, col.set(w.col)); setShapeAt(cars, n, w.shape); n++; near.push(q); } }
            cars.count = n; trucks.count = m; cars.visible = n > 0; trucks.visible = m > 0; for (const q of [cars, trucks]) { q.instanceMatrix.needsUpdate = q.instanceColor.needsUpdate = true; q.geometry.attributes.ishape.needsUpdate = true; } this.real = n + m;
        },
        /** A coin begins to shine (from far up). */
        spark(i) { gk[i] = U.uT.value; ggeo.attributes.on.needsUpdate = true; },
        /** The light: from the lamp, lying on the water from a to b, w wide. on: 0…1 · high: 0 on the water … 1 up in the rain */
        light(ax, az, bx, bz, w, on, high = 0) { U.uA.value.set(ax, az); U.uB.value.set(bx, bz); U.uW.value = w; U.uOn.value = on * (1 - cl(high)); BU.uP.value.set(tower[0], SEA.lamp, tower[1]); if (Math.hypot(bx - ax, bz - az) > 120) BU.uQ.value.set(bx, high * 26, bz); else BU.uQ.value.set((ax + bx) / 2, high * 26, (az + bz) / 2); BU.uR.value.set(0.7, w * 0.95); BU.uK.value = on; EU.uK.value = 0.35 + 0.9 * on; },
        update(dt) { U.uT.value += dt; turnSea(U.uClear.value); turnSky(U.uClear.value); const h = innerHeight * Math.min(2, devicePixelRatio || 1); U.uCam.value.copy(cam.position); U.uPx.value = h / (2 * Math.tan(cam.fov * PI / 360)); U.uMin.value = Math.max(1.5, h / 520) * (1 + 0.65 * cl((cam.position.y - 350) / 600));      // (the higher, the bigger a lamp has to be to stay one)
             U.uFall.value.addScaledVector(U.uWind.value, dt); { const k = U.uStorm.value; rain.visible = cam.position.y < 45 && k > 0.01; rain.geometry.setDrawRange(0, Math.round(rain.geometry.attributes.e.count / 2 * k) * 2); }  wet.visible = U.uUp.value < 0.6; },
        dispose() { for (const m of [cars, trucks]) { m.geometry.dispose(); m.dispose(); } set.dispose(); },
    };
}
