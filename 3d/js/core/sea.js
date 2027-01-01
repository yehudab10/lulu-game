// core/sea.js — 🌊 A PAINTED SEA THAT COMES UP A BEACH: one sheet, one material, one small picture (128 × 128, made here). Light at the shore and deep outside, the sky and the sun's path in it, slow
// rollers, foam that runs up the sand and out again, and wet sand where it was. It takes its light from the sky as it is (the same color at the horizon, so there is no line), so every hour and weather fits.
//   const W = makeSea({ x0, x1, shore, y, far, colors: [at the sand, further out, far out], blocks: [[x0, x1, z0, z1], …], lamps: { x: [a, b], z0, z1, step, y }, low })
//       in the parent's own metres: the sand lies toward −z, `shore` is where the water stands at rest, y how high, the sheet begins WET metres before it. blocks: piers, rocks: a little foam and shade round them (≤ 3).
//       lamps: a row on both sides of a pier, seen in the water after dark (not on LOW)
//   W.mesh → add it to the place · W.update(dt, calm)  once a frame, nothing is made there · W.edge(x) → where the water's edge is just now (z) · W.rush(x) → how fast it comes in, 0…1 (for its sound) · W.dispose()
// COST: 1 draw, 1,200 triangles. LOW: 2 reads of the picture a dot (3 in the strip by the sand) instead of a lit MeshStandardMaterial; else one more, and the sun's shadow.
// `uT` goes round after LOOP seconds: every speed in here is a whole number of turns in that time, so nothing jumps and no phone runs out of digits.
import * as THREE from "three";
import { ctx } from "./ctx.js";

const LOOP = 512, TAU = Math.PI * 2, N = 128;
/** The sheet begins so far up the sand (on LOW a little later) · where the edge stands on the average · how far it runs up and down from there · its beat (turns in LOOP) */
export const WET = 6, RUN = { mid: -0.95, by: 1.75, turns: 40 };
/** Where the edge is: x along the beach, t seconds, k how much of the way (the same words in the shader). */
const beat = (x, t) => TAU * RUN.turns / LOOP * t + 1.7 * Math.sin(x * 0.023) + 0.8 * Math.sin(x * 0.061 + 2);
export const edgeAt = (x, t, k = 1) => RUN.mid - RUN.by * k * Math.sin(beat(x, t));

// ── the picture: r, g two soft noises (the water's skin) · b a net of thin lines (foam) · a a finer noise. Nothing shows where it ends. ──
let DOTS = null;
/** Its dots, worked out once for every sea there is (≈ 60 ms on a slow machine): `yield* paintSea()` before makeSea spreads that out. */
export function* paintSea() {
    if (DOTS) return;
    const d = new Uint8Array(N * N * 4), f = new Float32Array(N * N), rnd = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647, sm = t => t * t * (3 - 2 * t);
    const soft = function* (c, seed, cells) {
        f.fill(0); let amp = 1, all = 0; const R = rnd(seed);
        for (const n of cells) { const g = Array.from({ length: n * n }, R); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x * n / N, v = y * n / N, i = Math.floor(u), j = Math.floor(v), a = sm(u - i), b = sm(v - j), at = (p, q) => g[(q % n) * n + p % n]; f[y * N + x] += amp * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b); } all += amp; amp *= 0.5; yield; }
        for (let i = 0; i < N * N; i++) d[i * 4 + c] = Math.max(0, Math.min(255, ((f[i] / all - 0.5) * 1.45 + 0.5) * 255));
    };
    yield* soft(0, 11, [5, 11, 23]); yield* soft(1, 77, [6, 13, 27]); yield* soft(3, 501, [13, 29]);
    const n = 9, R = rnd(909), P = Array.from({ length: n * n }, () => [R(), R()]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const u = x * n / N, v = y * n / N, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9;
        for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const c = P[((j + q + n) % n) * n + (i + p + n) % n], l = Math.hypot(i + p + c[0] - u, j + q + c[1] - v); if (l < a) { b = a; a = l; } else if (l < b) b = l; }
        d[(y * N + x) * 4 + 2] = 255 * Math.max(0, 1 - (b - a) * 1.7);
        if (x === N - 1 && y % 24 === 23) yield;
    }
    DOTS = d;
}
function picture() {
    if (!DOTS) for (const _ of paintSea()); const d = DOTS;
    const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.name = "sea"; t.needsUpdate = true;
    return t;
}

const VERT = `varying highp vec2 vP;varying highp vec3 vD;uniform float uShore;
#include <common>
#include <shadowmap_pars_vertex>
void main(){vP=vec2(position.x,position.z-uShore);vec4 worldPosition=modelMatrix*vec4(position,1.);vD=worldPosition.xyz-cameraPosition;vec3 transformedNormal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition;}`;
const FRAG = `varying highp vec2 vP;varying highp vec3 vD;uniform highp float uT;uniform sampler2D uN;
uniform vec3 uAmb,uKey,uTop,uMid,uBot,uGlow,uGlit,uShal,uDeep,uFar,uSun;uniform float uWay,uRun,uRain,uNight;uniform vec2 uSunH;uniform vec4 uBlock[BLOCKS];uniform vec2 uSeen;
#ifdef LAMPS
uniform vec4 uLampA;uniform vec2 uLampB;
#endif
#ifdef USE_FOG
uniform float fogNear,fogFar;
#endif
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#define SEC(k) (uT*(k)/${LOOP.toFixed(1)})
void main(){
float x=vP.x,z=vP.y,D=length(vD);vec3 V=vD/D;float mid=exp(-D*.0042),mid2=mid*mid,near=mid2*mid2*mid;
highp vec2 gx=dFdx(vP),gy=dFdy(vP);
// (how coarse the lace is read, worked out here: it is read inside an if, where a phone does not know it by itself)
vec4 A=texture2D(uN,vP*vec2(.0117,.0193)+vec2(SEC(3.),SEC(9.))),B=texture2D(uN,vP*vec2(.049,.083)+vec2(SEC(-11.),SEC(26.)));
vec2 n=(A.xy-.5)*.42+(B.xy-.5)*(.10+.42*mid);
#ifdef FINE
vec4 C=texture2D(uN,vP.yx*vec2(.27,.21)+vec2(SEC(61.),SEC(-37.)));n+=(C.xw-.5)*.42*near;
#else
vec4 C=vec4(B.y,B.w,B.z,A.w);
#endif
// ── what the light does ── (uKey: the sun's part, the shadow takes it away)
vec3 lit=uAmb+uKey;
#ifdef USE_SHADOWMAP
if(D<90.)lit=uAmb+uKey*getShadowMask();
#endif
// ── the edge that comes and goes: d is how far this dot is behind it (d < 0: sand) ──
float s=0.,ph=0.,rag=0.,d=9.;
if(z<10.){ph=TAU_*${(RUN.turns / LOOP).toFixed(6)}*uT+1.7*sin(x*.023)+.8*sin(x*.061+2.);s=sin(ph);rag=(B.x-.5)*1.15+(A.y-.5)*1.2;d=z-(${RUN.mid.toFixed(3)}-${RUN.by.toFixed(3)}*uRun*s+rag);}
// ── the sky in it, and the path of the sun (or the moon): broad and soft, hardly any of it straight down ── (on LOW wet sand makes do with a plain sky)
float mirror=.1,f=1.,to2=0.,path=0.;vec3 sky=uMid*.8,glow=uGlow*.3;
#ifndef FINE
if(d>=-.06)
#endif
{
float up=clamp(-V.y+n.y*.34,0.,1.);f=(1.-up)*(1.-up);mirror=.03+.50*f*f*(1.-.35*f);
float e=clamp(up*1.15+.10+n.x*.55,0.,1.);sky=mix(mix(uBot,uMid,smoothstep(.0,.20,e)),uTop,smoothstep(.16,.78,e));
vec2 H=V.xz*inversesqrt(dot(V.xz,V.xz)+1e-8);float to=max(0.,dot(H,uSunH));to2=to*to;
glow=uGlow*(.18+.82*to2*(.45+.55*to));sky+=glow*(1.-e)*(1.-e)*.9;
float wide=.085+.10*mid2*mid+n.x*.10,q=-V.y-uSun.y;path=exp(-(1.-to2)/(wide*wide)-q*q*(q>0.?7.:2.2))*step(.0001,to)*(.08+.92*smoothstep(.12,.66,f));
}
float a=1.,foam=0.;vec3 col;
if(d<-.06){
// ── sand: dark where the water was, with the sky in it, and for a moment a thread of foam where it turned ──
float top=${RUN.mid.toFixed(3)}-${RUN.by.toFixed(3)}*uRun+rag*.8,wet=smoothstep(top-1.3,top+.5,z)*(.70+.30*smoothstep(-1.,.6,s));
#ifdef FINE
foam=(1.-smoothstep(.02,.13,abs(z-top-.10)))*smoothstep(.20,.42,C.z)*smoothstep(-.9,.9,s*.6-cos(ph))*.5*uRun;
#endif
a=max(.30*smoothstep(-BACK+.3,-2.4,z),wet*.60)*smoothstep(-BACK,-BACK+.6,z);col=mix(vec3(.12,.075,.040)*lit,sky,clamp(wet*(.14+mirror*1.1),0.,.8))+uGlit*path*wet*.5;
}else{
// ── its own color: light at the sand, deep outside, large soft patches in it ──
float zz=max(z,0.),e1=exp(-zz*.012),e2=e1*e1,patchy=A.x*.6+A.w*.4;vec3 body=mix(uDeep,uShal,e2);body=mix(body,uFar,smoothstep(70.,480.,z));
body=mix(body,uShal,.30*smoothstep(.50,.78,patchy)*e1);body*=(.80+.40*patchy+(n.y)*.9*mid)*lit;
body=mix(body,vec3(dot(body,vec3(.25,.6,.15)))*vec3(.92,1.,1.03),uRain*.42);
col=mix(body,sky,mirror)+body*(smoothstep(.40,.66,A.y*.62+B.x*.38)-.35)*.34*e2*e2;
float fleck=mix(.42,smoothstep(.50,.68,B.x*.58+C.y*.46),.25+.75*mid),gem=smoothstep(.60,.84,A.y*.34+B.w*.36+C.x*.34)*mid;
col+=uGlit*(path*(.10+.95*fleck)+to2*to2*to2*(.03+gem*.55)*(.35+.65*uWay));col+=lit*sky*gem*.32;
// ── by the sand ──
if(z<56.&&D<420.){
float far=1.-smoothstep(120.,420.,D),lace=textureLod(uN,vP*vec2(.31,.37)+vec2(n.x*.16+SEC(9.),SEC(38.)+n.y*.16),.5*log2(max(dot(gx,gx),dot(gy,gy))+1e-9)+5.2).z*.64+B.z*.36;
// rollers: each a bright front toward the sand with thinning foam behind it, lighter water in its face, never the whole beach at once
if(z>ROLL){
float sw=z*.071+SEC(43.)+(A.x-.5)*1.5+.35*sin(x*.017),id=floor(sw),k=sw-id;id=mod(id,43.);float has=smoothstep(-.1,.9,sin(x*.021+id*2.4)+.7*sin(x*.053+id*5.1)),in_=smoothstep(ROLL,ROLL+4.,z)*(1.-smoothstep(20.,54.,z))*far;
foam=has*in_*smoothstep(.0,.02,k)*(1.-smoothstep(.02,.30,k))*smoothstep(.37+1.1*k,.64+1.1*k,lace+.34*(1.-smoothstep(.0,.045,k)));
col=mix(col,(uShal*1.2+.04)*lit,smoothstep(.62,.93,k)*(1.-smoothstep(.93,1.,k))*in_*(.25+.75*has)*.5);
}
// the edge: a thin full lip, a net of foam behind it that opens as the water runs out; the sand shows through where it is thin
if(z<NET){
float open=.32+.34*(1.-exp(-max(d,0.)*.75))-.05*s+(A.y-.5)*.42,lip=smoothstep(-.06,.03,d)*(1.-smoothstep(.06,.10+.42*lace,d)),net=smoothstep(.0,.1,d)*smoothstep(NET-4.5,.6,d)*smoothstep(open,open+.30,lace);
foam=max(foam,max(lip*.93,net*.74)*(.35+.65*far));
float w=smoothstep(-.06,.06,d)*mix(.36,1.,smoothstep(.1,5.,d));a=w+(1.-w)*.58*smoothstep(NET,NET-3.,z);col=mix(mix(vec3(.12,.075,.040)*lit,sky,.14+mirror*.6),col,w/a);
}
}
}
// ── round what stands in it: a little shade, a little foam ──
float by=1e3;for(int i=0;i<BLOCKS;i++){vec2 b=max(uBlock[i].xz-vP,vP-uBlock[i].yw);b=max(b,0.);by=min(by,dot(b,b));}
if(by<16.){by=sqrt(by);float w=step(.4,z);col*=1.-.34*w*exp(-by*.9);float ne=1.-by*.95+(A.w-.5)*.7+.08*sin(SEC(${(TAU * 60).toFixed(4)})+x*.31+z*.23);foam=max(foam,w*smoothstep(.0,.5,ne)*smoothstep(.74-.14*ne,1.02-.14*ne,C.z)*(BY-.45*BY*uNight));}
#ifdef RINGS
if(uRain>.05&&D<30.){vec2 g=vP*1.3,i=floor(g),fr=fract(g)-.5;float h=fract(sin(dot(mod(i,97.),vec2(12.99,78.23)))*437.58),t=fract(SEC(floor(260.+180.*h))+h*7.);float r=length(fr-(vec2(h,fract(h*17.3))-.5)*.5),rr=(r-t*.40)*24.;col+=sky*exp(-rr*rr)*(1.-t)*uRain*.42*near*step(.0,z);}
#endif
#ifdef LAMPS
// ── after dark: the lamps along the pier stand on their heads in it ──
if(uNight>.05&&z>1.){vec3 R=reflect(V,normalize(vec3(n.x*.55,1.,n.y*.95)));float sd=R.x>0.?1.:-1.,lx=x<uLampA.x?uLampA.x:uLampA.y;float t=(lx-x)/(abs(R.x)>1e-3?R.x:1e-3);if(t>0.&&t<150.){float lz=z+R.z*t,ly=R.y*t-uLampB.y,c=(lz-uLampA.z)/uLampB.x;float dz=(fract(c+.5)-.5)*uLampB.x;
col+=vec3(1.,.66,.30)*uNight*1.5*exp(-dz*dz*1.1-ly*ly*.32)*step(-.5,c)*step(lz,uLampA.w+1.)*(.35+mirror*1.3);}}
#endif
foam*=1.-.6*smoothstep(.35,.85,-V.y)*smoothstep(6.,14.,z)*near;     // (straight down on it in deep water it would be a net)
col=mix(col,vec3(.93,.975,1.)*lit*1.02+sky*.06,foam*.94);a=a+(1.-a)*foam*.94;
// (exactly what the sky shows in that direction, also a little below the horizon, where one looks from high up: world.js › buildSky + features/atmos/sky.js. Straight to the screen the sky has no film curve
// and its glow is laid over it there, so it is added here in the same way)
float low_=smoothstep(-.034,-.001,V.y),haze=max(smoothstep(uSeen.x,uSeen.y,D),low_*low_*.88);     // (from low down hundreds of metres lie in two rows of dots: there it goes by the angle)
#ifdef USE_FOG
haze=max(smoothstep(fogNear,fogFar,D),haze);
#endif
#ifdef TONE_MAPPING
col=toneMapping(col);
#endif
gl_FragColor=linearToOutputTexel(vec4(col,a));
if(haze>.0){float cs=max(dot(V,uSun),0.);cs*=cs;cs*=cs;cs*=cs;vec3 hz=glow*smoothstep(-.07,.0,V.y)+uGlit*.21*cs*cs*cs*smoothstep(-.035,.015,V.y);gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(mix(uBot,uMid,smoothstep(-.02,.15,V.y)),1.)).rgb+linearToOutputTexel(vec4(hz,1.)).rgb,haze);}
gl_FragColor.rgb*=gl_FragColor.a;
}`;

export function makeSea({ x0 = -2000, x1 = 2000, shore = 0, y = 0, far = 1640, colors = ["#4FC0BE", "#1F78A8", "#1B5688"], blocks = [], lamps = null, low = false } = {}) {
    // near the sand narrow rows, wide ones outside (in pieces along the beach: one triangle kilometres long loses its depth where the lens cuts it)
    const back = low ? 3.4 : WET, rows = [-back, 0, 8, 30, 80, 170, 320, 520, 820, 1200, far], nx = 60, pos = [], idx = [];
    for (const z of rows) for (let i = 0; i <= nx; i++) pos.push(x0 + (x1 - x0) * i / nx, y, shore + z);
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < nx; i++) { const a = r * (nx + 1) + i, b = a + nx + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeBoundingSphere();
    const c = x => new THREE.Color(x), v = value => ({ value }), tex = picture(); tex.anisotropy = 1;
    const box = blocks.slice(0, 3).map(b => new THREE.Vector4(b[0], b[1], b[2] - shore, b[3] - shore)); if (!box.length) box.push(new THREE.Vector4(1e5, 1e5, 1e5, 1e5));
    const U = Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog]), {
        uT: v(0), uN: v(tex), uShore: v(shore), uAmb: v(c(0)), uKey: v(c(0)), uTop: v(c("#3f9be6")), uMid: v(c("#9fd4fa")), uBot: v(c("#dff3ff")), uGlow: v(c(0)), uGlit: v(c(0)), uShal: v(c(colors[0])), uDeep: v(c(colors[1])), uFar: v(c(colors[2])),
        uSun: v(new THREE.Vector3(0, 1, 0)), uSunH: v(new THREE.Vector2(0, 1)), uWay: v(1), uRun: v(1), uRain: v(0), uNight: v(0), uBlock: v(box), uSeen: v(new THREE.Vector2(700, 1500)),
        uLampA: v(new THREE.Vector4()), uLampB: v(new THREE.Vector2(26, 3.7)),
    });
    const defines = { BLOCKS: box.length, BACK: back.toFixed(1), BY: low ? "0.25" : "0.50", ROLL: low ? "6.5" : "1.0", NET: low ? "7.0" : "10.0", TAU_: TAU.toFixed(6) }; if (!low) Object.assign(defines, { FINE: 1, RINGS: 1 });
    if (lamps && !low) { defines.LAMPS = 1; U.uLampA.value.set(lamps.x[0], lamps.x[1], lamps.z0 - shore, lamps.z1 - shore); U.uLampB.value.set(lamps.step, lamps.y); }
    const m = new THREE.ShaderMaterial({ name: "Sea", uniforms: U, defines, vertexShader: VERT, fragmentShader: FRAG, lights: true, fog: true, transparent: true, premultipliedAlpha: true, depthWrite: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mesh = new THREE.Mesh(g, m); mesh.name = "Sea"; mesh.receiveShadow = !low; mesh.renderOrder = -0.5; mesh.matrixAutoUpdate = false;
    let t = 0, run = 1; const col = c(0);
    const W = {
        mesh, get t() { return t; },
        update(dt, calm = false) {
            t = (t + dt * (calm ? 0.55 : 1)) % LOOP; run += ((calm ? 0.45 : 1) - run) * Math.min(1, dt * 0.6); U.uT.value = t; U.uRun.value = run;
            const L = ctx.lights, S = ctx.world && ctx.world.sky && ctx.world.sky.material.uniforms, at = ctx.atmos, sh = at && at.shell, up = Math.max(0.1, L.sunOffset.y / (L.sunOffset.length() || 1));
            U.uAmb.value.copy(L.hemi.color).multiplyScalar(L.hemi.intensity / Math.PI); U.uKey.value.copy(L.sun.color).multiplyScalar(L.sun.intensity * up / Math.PI);
            if (S) { U.uTop.value.copy(S.top.value); U.uMid.value.copy(S.mid.value); U.uBot.value.copy(S.bottom.value); }
            const night = U.uNight.value = (at && at.night) || 0; U.uRain.value += ((at && at.weather === "rain" ? 1 : 0) - U.uRain.value) * Math.min(1, dt * 0.7);
            if (sh) {      // (the sun as one sees it, and after dark the moon)
                const day = sh.uSun.value, moon = sh.uMoon.value; if (day >= moon * 0.5) { U.uSun.value.copy(sh.uSunDir.value); U.uGlit.value.copy(sh.uSunCol.value).multiplyScalar(day * 1.25); } else { U.uSun.value.copy(sh.uMoonDir.value); U.uGlit.value.copy(col.setRGB(0.55, 0.64, 0.9)).multiplyScalar(moon * 0.62); }
                U.uGlow.value.copy(sh.uGlowCol.value).multiplyScalar(sh.uGlow.value);
            } else { U.uSun.value.copy(L.sunOffset).normalize(); U.uGlit.value.copy(L.sun.color).multiplyScalar((1 - night) * 0.8); }
            U.uWay.value = 1 - night * 0.8; U.uSunH.value.set(U.uSun.value.x, U.uSun.value.z).normalize();
        },
        edge: x => shore + edgeAt(x, t, run), rush: x => Math.max(0, Math.cos(beat(x, t))),
        dispose() { tex.dispose(); U.uN.value = null; },
    };
    W.update(0); return W;
}
