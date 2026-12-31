// features/fivemin/acting.js — WHAT THE STORY'S PEOPLE CAN DO: one skeleton, a face, hands. Who they are and how each of them stands is people.js; how they're made is 3d/blender/fivemin/.
// Two draws a person: the face (its expressions are morph targets) and the rest (what somebody wears or holds is a choice of triangles in one mesh: wear()).
import * as THREE from "three";
import * as SK from "three/addons/utils/SkeletonUtils.js";
import { level } from "./voice.js";

const V = THREE.Vector3, Q = THREE.Quaternion, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = clamp(k), k * k * (3 - 2 * k)), rnd = (a, b) => a + Math.random() * (b - a);

// ───────────── what they're made of ─────────────
// One material for everybody. The vertex says what it is: hair, wool, a flowered housecoat, terry cloth, gold, patent leather, an eye, skin (kit.py: PLAIN …).
const mats = new Map();
/** Somebody who stands right before the lens is drawn in fewer and fewer dots, down to nothing (guard.js says who, and how much: 0 … 1). In a material of its own, on the same program. */
export const GONE = "uniform float uGone;\n", GO = "if(uGone>.004&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<uGone)discard;\n";
function material(style, mine) {
    const key = JSON.stringify(style || 0); if (!mine && mats.has(key)) return mats.get(key); const S = Object.assign({ petal: "#f3d6e6", petal2: "#f0b83c", lobe: 0.075, grid: 12.7324, hair: "", skin: "#ffffff", a: "#ffffff", b: "#ffffff", c: "#ffffff", d: "#ffffff", wet: 0, deep: 0, print: 0 }, style);
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }); m.name = "Folk"; const gone = m.userData.gone = { value: 0 }; m.userData.low = { value: 0 }; m.userData.flush = { value: 0 };          // (flush: red ears and red cheeks, 0 … 1)
    m.userData.style = style;
    m.onBeforeCompile = s => {
        s.uniforms.uGone = gone; s.uniforms.uLow = m.userData.low; s.uniforms.uFlush = m.userData.flush; s.uniforms.uLobe = { value: S.lobe }; s.uniforms.uP1 = { value: new THREE.Color(S.petal) }; s.uniforms.uP2 = { value: new THREE.Color(S.petal2) }; const hc = new THREE.Color(S.hair || "#ffffff"); s.uniforms.uHair = { value: S.hair ? hc.multiplyScalar(1.61) : hc }; s.uniforms.uC = { value: [S.a, S.b, S.c, S.d].map(q => new THREE.Color(q).multiplyScalar(1.61)) }; s.uniforms.uWet = { value: S.wet }; s.uniforms.uDeep = { value: S.deep }; s.uniforms.uPrint = { value: S.print };          // (nightclothes: 0 dots, 1 a check, 2 small flowers, `c` on `b`. Never stripes: on an old man in pajamas they look like a camp uniform)
        s.uniforms.uSkin = { value: new THREE.Color(...[].concat(S.skin)) };          // (hair that takes a colour is drawn in a grey of 0.62)
        s.vertexShader = "attribute vec2 stuff;varying vec2 vStuff;varying vec3 vRest;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvStuff=stuff;vRest=position;");
        s.fragmentShader = `${GONE}varying vec2 vStuff;varying vec3 vRest;uniform vec3 uP1,uP2,uHair,uSkin,uC[4];uniform float uWet,uDeep,uPrint,uLobe,uLow,uFlush;
float fh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}
` + s.fragmentShader.replace("#include <color_fragment>", `${GO}#include <color_fragment>
int kd=int(vStuff.y+.5);float gl=0.;bool own=vStuff.x>8.&&(kd==0||kd==10);if(kd==1||kd==11)diffuseColor.rgb*=uHair;else if(kd==10){diffuseColor.rgb*=uSkin;if(uFlush>.001&&vRest.y>1.36){vec2 c=vec2(abs(vRest.x)-.118,vRest.y-1.500);float r=.85*exp(-dot(c*vec2(.8,1.),c*vec2(.8,1.))*190.)*step(.05,vRest.z)+smoothstep(.170,.200,abs(vRest.x))*(1.-smoothstep(.02,.10,vRest.z));diffuseColor.rgb*=mix(vec3(1.),vec3(1.04,.36,.33),min(r,1.)*uFlush);}}
vec2 cl=vStuff.x>.5&&kd!=1?vec2(vRest.z,(vRest.y-abs(vRest.x))*.72):vec2(atan(vRest.x,vRest.z+.02)*.2,vRest.y);
if(kd==1){float w=fwidth(vStuff.x)*260.;float a=fn(vec2(vStuff.x*150.,3.)),b=fn(vec2(vStuff.x*430.,9.));diffuseColor.rgb*=1.+((a-.5)*${S.hair ? ".42" : ".75"}+(b-.5)*${S.hair ? ".30" : ".40"})*(1.-smoothstep(.6,2.6,w));${S.hair ? "float c=fn(vec2(vStuff.x*34.,5.));diffuseColor.rgb*=.80+.42*c;" : ""}}
else if(kd==2){float w=fwidth(cl.y)*420.;float t=sin((cl.x+cl.y)*760.+sin(cl.x*190.)*3.);diffuseColor.rgb*=1.+(t*.055+(fn(cl*330.)-.5)*.16)*(1.-smoothstep(.5,2.2,w))+(fn(cl*26.)-.5)*.07;}
else if(kd==3){vec2 g=cl*${S.grid.toFixed(4)};g.x+=mod(floor(g.y),2.)*.5;vec2 i=floor(g),f=fract(g)-.5;f-=(vec2(fh(i),fh(i+7.))-.5)*.34;float r=length(f),a=atan(f.y,f.x)+fh(i+3.)*6.;float p=.205+uLobe*cos(a*5.),e=fwidth(g.y)*.8;vec3 c=mix(uP1,uP1*vec3(1.,.72,.86),step(.5,fh(i+11.)));
 float sh=clamp(dot(diffuseColor.rgb,vec3(.4))*4.5,.25,1.);diffuseColor.rgb=mix(diffuseColor.rgb,c*sh,1.-smoothstep(p-e,p+e,r));diffuseColor.rgb=mix(diffuseColor.rgb,uP2*sh,1.-smoothstep(.075-e,.075+e,r));}
else if(kd==4){float w=fwidth(cl.y)*300.;diffuseColor.rgb*=1.+(fn(vRest.xy*300.+vRest.z*210.)-.5)*.42*(1.-smoothstep(.6,2.5,w));}
else if(kd==9){vec2 q=vRest.xz*34.+vRest.y*21.;float a=abs(fn(q)-.5)*2.,b=abs(fn(q*2.3+5.)-.5)*2.;diffuseColor.rgb*=.80+.34*smoothstep(0.,.5,a)*(.6+.4*b)+.22*pow(1.-b,6.);}
else if(kd==12){float w=fwidth(cl.y)*300.;diffuseColor.rgb*=uC[0]*(1.+(fn(vRest.xy*300.+vRest.z*210.)-.5)*.42*(1.-smoothstep(.6,2.5,w)));}
else if(kd==17){vec2 q=vec2(vRest.x*9.,vRest.z*70.),f=fract(q);float w=1.-smoothstep(.3,1.2,fwidth(q.y));diffuseColor.rgb*=1.-.45*mix(.42,step(.45,f.y)*step(.10,f.x)*step(.25,fh(floor(vec2(q.x*7.,q.y)))),w);}
else if(kd==13)diffuseColor.rgb*=uC[0];else if(kd==16)diffuseColor.rgb*=uC[3];
else if(kd==14){vec3 n=abs(cross(dFdx(vRest),dFdy(vRest)));vec2 q=vec2(n.z>max(n.x,n.y)*.9?vRest.x:vRest.z,vRest.y)*(uPrint>1.5?17.:uPrint>.5?14.:27.),w=fwidth(q);float e=max(w.x,w.y)*.8,far=smoothstep(.35,1.1,e),k;
 if(uPrint>.5&&uPrint<1.5){vec2 f=abs(fract(q)-.5),g=mix(1.-smoothstep(vec2(.25)-e,vec2(.25)+e,f),vec2(.5),far);k=(g.x+g.y)*.5;}
 else{q.x+=mod(floor(q.y),2.)*.5;vec2 f=fract(q)-.5;float r=length(f),p=uPrint>1.5?.235+.085*cos(atan(f.y,f.x)*5.):.19;k=mix(1.-smoothstep(p-e,p+e,r),uPrint>1.5?.19:.11,far);if(uPrint>1.5)k*=mix(smoothstep(.06-e,.09+e,r),1.,far);}
 diffuseColor.rgb*=mix(uC[1],uC[2],k);}
else if(kd==15){vec2 q=vec2(vStuff.x,(vStuff.y-15.)*2.6)*9.,e=fwidth(q)*.8,f=abs(fract(q)-.5),g=mix(1.-smoothstep(vec2(.25)-e,vec2(.25)+e,f),vec2(.5),smoothstep(.3,.9,e));diffuseColor.rgb*=mix(uC[1],uC[0],(g.x+g.y)*.5);}
else if(kd==18){vec2 q=cl*vec2(1.,1.)*92.;q.x+=mod(floor(q.y),2.)*.5;vec2 i=floor(q),f=fract(q)-.5;float w=1.-smoothstep(.5,1.6,fwidth(q.y)),h=fh(i+3.),g=pow(max(0.,sin(h*6.283+dot(normalize(vViewPosition),vec3(17.,11.,5.))*(1.+h))),42.);diffuseColor.rgb*=uC[0]*mix(1.,.72+.62*h-.55*smoothstep(.36,.52,length(f)),w);gl=g*mix(.06,.75,w);}
else if(kd==19){vec2 q=cl*vec2(86.,104.);float u=fract(q.x)-.5,v=fract(q.y+abs(u)*1.15),w=1.-smoothstep(.35,1.1,max(fwidth(q.x),fwidth(q.y)));diffuseColor.rgb*=1.+w*(.10-.30*smoothstep(.30,.50,abs(u))-.26*smoothstep(.62,.98,v)+(fn(cl*420.)-.5)*.16)+(fn(cl*24.)-.5)*.10;}
else if(kd==20){float q=vStuff.x*105.,u=abs(fract(q)-.5),w=1.-smoothstep(.35,1.1,fwidth(q));diffuseColor.rgb*=1.+w*(.12-.46*smoothstep(.20,.46,u))+(fn(vRest.xy*300.+vRest.z*210.)-.5)*.10*w;}
float wt=uWet;if(uLow>.001){float y=vRest.y+(fn(vRest.xz*vec2(46.,46.)+vRest.y*9.)-.5)*.05;wt=max(wt,1.-smoothstep(uLow-.012,uLow+.022,y));wt=max(wt,.42*(1.-smoothstep(uLow+.03,uLow+.10,y)));}
if(kd<5||kd>10)diffuseColor.rgb*=1.-(uLow>.001?.60:.30)*wt;if(kd==2)diffuseColor.rgb*=1.-uDeep*uWet;`)
            .replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replaceAll("&& receiveShadow", "&& receiveShadow && !own"))
            .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
roughnessFactor=kd==5?.26:kd==18?.30:kd==6?.34:kd==7?.95:kd==9?.30:kd==1?.62:kd==2||kd==4||kd==12||kd==19||kd==20?.96:kd==15?.50:kd==13||kd==16?.62:kd==10?.66:roughnessFactor;if(kd!=7&&kd!=8)roughnessFactor=max(roughnessFactor*(1.-.52*wt),min(roughnessFactor,.42));`)
            .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
if(kd==8)totalEmissiveRadiance+=vec3(.62);else if(kd==7)totalEmissiveRadiance+=diffuseColor.rgb*.13;else if(kd==18)totalEmissiveRadiance+=(diffuseColor.rgb*2.+.35)*gl;else if(kd==17)totalEmissiveRadiance+=diffuseColor.rgb*.10;else if(kd==5)totalEmissiveRadiance+=diffuseColor.rgb*.16;else if(kd==10)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.10,.045,.035);`);
    };
    m.customProgramCacheKey = () => "folk" + !!S.hair + S.grid;          // (the colours are numbers, not code: a street full of people is one program)
    if (!mine) mats.set(key, m); return m;
}

export { material as folkMaterial };          // (for things that belong to them)

// ───────────── faces ─────────────
/** A mood is a mix of small moves; the eyes and the lids do the most. head: [nod, turn, tilt] it brings along. stray: the eyes find no place to rest; where they should look they only touch. */
export const MOODS = {
    calm: {}, proud: { heavy: 0.42, browL: 0.45, browR: 0.25, press: 0.35, smirk: 0.25, head: [-0.12, 0, 0.03] }, smile: { smile: 0.8, squint: 0.45, browL: 0.25, browR: 0.25 }, warm: { smile: 0.55, squint: 0.35, sad: 0.35, head: [0.02, 0, 0.09] },
    laugh: { laugh: 1, squint: 0.6, blink: 0.30, browL: 0.5, browR: 0.5, head: [-0.16, 0, 0.05] }, angry: { mad: 1, squint: 0.45, frown: 0.7, press: 0.3, head: [0.07, 0, 0] }, polite: { smile: 0.42, press: 0.4, heavy: 0.3, browL: 0.75, browR: 0.75, mad: 0.18, head: [-0.08, 0, 0.05] },
    sad: { sad: 1, heavy: 0.45, frown: 0.55, head: [0.13, 0, 0.05] }, shut: { heavy: 0.32, press: 0.85, sad: 0.35, frown: 0.25, head: [0.09, 0.05, 0] }, surprised: { wide: 1, browL: 1, browR: 1, oo: 0.75, head: [-0.06, 0, 0] }, doubt: { browL: 1, heavy: 0.3, squint: 0.3, smirk: 0.55, mad: 0.2, head: [0, 0.03, 0.09] },
    awe: { wide: 0.7, browL: 0.7, browR: 0.7, sad: 0.35, open: 0.28, head: [-0.06, 0, 0] }, afraid: { wide: 0.9, sad: 1, ee: 0.35, head: [-0.02, 0, 0] }, asleep: { blink: 1, open: 0.12, sad: 0.12 }, tired: { heavy: 0.75, sad: 0.4, frown: 0.2 }, tender: { smile: 0.35, sad: 0.6, heavy: 0.2, squint: 0.25, head: [0.03, 0, 0.1] },
    strain: { mad: 0.75, squint: 0.95, blink: 0.22, ee: 0.95, sad: 0.25, head: [0.05, 0, 0.04] }, breath: { open: 0.55, sad: 0.55, heavy: 0.28, browL: 0.15, browR: 0.15, head: [-0.02, 0, 0] }, spent: { heavy: 0.66, sad: 0.62, frown: 0.30, open: 0.10, head: [0.10, 0, 0.05] }, scared: { wide: 1, sad: 0.95, browL: 0.35, browR: 0.35, ee: 0.30, open: 0.12, head: [-0.03, 0, 0] },
    knows: { wide: 0.50, browL: 0.30, browR: 0.30, sad: 0.42, press: 0.10, open: 0.05, head: [0.02, 0, 0.02] },
};
const SAYS = [{ open: 0.75 }, { ee: 0.75 }, { oo: 0.9 }, { open: 0.4, ee: 0.35 }, { press: 0.8 }, { open: 0.95 }, { oo: 0.45, open: 0.3 }, { ee: 0.45 }], MOUTH = ["smile", "laugh", "open", "oo", "ee", "press", "smirk", "frown", "half"];
/** What a mood can have besides its shapes: head · then: [secs, the next one] · eyes: [to her left, up], radians beside whatever she looks at, 0.4 is far · still: 1 (no blink, no wandering, nothing) · blinks: 1 (as it begins) · flutter: lids that are shut, and awake */
export const WAYS = new Set(["head", "then", "eyes", "still", "blinks", "stray", "flutter"]);
class Face {
    constructor(mesh, eager, moods) { this.m = mesh; this.own = moods || {}; this.D = mesh.morphTargetDictionary; this.W = mesh.morphTargetInfluences; this.w = {}; this.mood = {}; this.head = new V(); this.hd = new V(); this.t = rnd(0, 50); this.blinkT = rnd(0.8, 3); this.bl = 0; this.talk = 0; this.syl = 0; this.v = {}; this.vt = {}; this.eye = [0, 0]; this.eager = eager || 1; this.beat = 0; this.stress = 0; }
    feel(name, k = 1) { const M = typeof name === "string" ? this.own[name] || MOODS[name] || {} : name; this.name = name; this.next = M.then ? [M.then[0], M.then[1]] : null; this.mood = {}; for (const q in M) if (!WAYS.has(q) || q === "stray") this.mood[q] = M[q] * k; this.aside = M.eyes || null; this.still = !!M.still; this.fl = M.flutter || 0; if (M.blinks) this.blinkT = 0; const h = M.head || [0, 0, 0]; this.hd.set(h[0], h[1], h[2]).multiplyScalar(k); }
    update(dt, talk) {
        if (this.next && (this.next[0] -= dt) <= 0) this.feel(this.next[1]);          // (then: [secs, mood]: what a face does by itself after that)
        this.t += dt; const k = 1 - Math.exp(-dt * 8), W = {}; for (const q in this.D) { this.w[q] = lerp(this.w[q] || 0, this.mood[q] || 0, k); W[q] = this.w[q]; } this.head.lerp(this.hd, 1 - Math.exp(-dt * 5));
        // (words: a new shape every seventh of a second, a breath between phrases; no two alike)
        // (a line somebody says aloud: the mouth goes with the voice, and is shut when the voice is)
        const lv = talk ? level() : null, say = talk && (lv === null || lv > 0.12), wide = lv === null ? 1 : 0.45 + 0.65 * lv;
        this.talk = lerp(this.talk, talk ? 1 : 0, 1 - Math.exp(-dt * (talk ? 14 : 9))); if (say) { this.syl -= dt; if (this.syl <= 0) { this.beat++; const rest = this.beat > 7 && Math.random() < 0.22; if (rest) this.beat = 0; this.vt = rest ? { press: 0.15 } : SAYS[Math.floor(Math.random() * SAYS.length)]; this.syl = rest ? rnd(0.16, 0.3) : rnd(0.085, 0.165) / this.eager; if (Math.random() < 0.3) this.stress = 1; } } else this.vt = {}; this.stress *= Math.exp(-dt * 5);
        const kv = 1 - Math.exp(-dt * 24); for (const q of MOUTH) this.v[q] = lerp(this.v[q] || 0, this.vt[q] || 0, kv); const hush = 1 - 0.62 * this.talk; for (const q of MOUTH) if (q in W) W[q] = W[q] * (q === "smile" || q === "smirk" || q === "frown" || q === "half" ? 1 - 0.35 * this.talk : hush) + wide * this.v[q] * (q === "press" ? 1 : 1 - 0.55 * (this.w.laugh || 0)); if ("browL" in W) { W.browL += this.stress * 0.4 * this.talk; W.browR += this.stress * 0.4 * this.talk; }
        // blinking: when the eyes jump, else every few seconds, sometimes twice
        if (!this.still || this.blinkT <= 0) this.blinkT -= dt; if (this.blinkT <= 0) { this.bl = 0.17; this.blinkT = Math.random() < 0.16 ? 0.28 : rnd(2, 5.5); } if (this.bl > 0) { this.bl -= dt; W.blink = Math.max(W.blink || 0, Math.sin(clamp(1 - this.bl / 0.17) * Math.PI) ** 0.7); }
        if (this.fl) { const a = Math.max(0, Math.sin(this.t * 1.9)) ** 3; W.blink += this.fl * (0.35 + a) * (0.6 * Math.sin(this.t * 31) + 0.4 * Math.sin(this.t * 19.3 + 1)) - this.fl * 0.8 * a; }
        // the upper lid goes with the eye
        const [ex, ey] = this.eye; W.lookX = ex; W.lookY = ey; if (ey < 0) W.heavy = Math.max(W.heavy, -ey * 0.75); else W.wide = Math.max(W.wide, ey * 0.55); W.heavy *= 1 - clamp(W.blink); W.wide *= 1 - clamp(W.blink); if (W.ache) W.ache *= 1 - 0.7 * clamp(W.blink); W.squint = Math.min(W.squint + 0.3 * W.smile + 0.95 * W.laugh, 1 - 0.95 * clamp(W.blink), 1.35 - W.heavy); if (W.wink) W.wink *= Math.max(0, 1 - clamp(W.blink) - 0.34 * W.heavy + 0.26 * W.wide); if (W.glad) { const q = 1 - W.glad; W.blink = (W.blink || 0) * q; W.heavy *= q; W.wide *= q; W.squint *= q; }
        for (const q in this.D) this.W[this.D[q]] = W[q] || 0;
    }
}

// ───────────── the body ─────────────
const A = 40 * Math.PI / 180, SIDE = { L: 1, R: -1 }, AD = { L: new V(Math.sin(A), -Math.cos(A), 0), R: new V(-Math.sin(A), -Math.cos(A), 0) }, PN = { L: new V(-Math.cos(A), -Math.sin(A), 0), R: new V(Math.cos(A), -Math.sin(A), 0) }, UPV = new V(0, 1, 0);
const _m = new THREE.Matrix4(), _x = new V(), _y = new V(), _z = new V(), _a = new V(), _b = new V(), _c = new V(), _d = new V(), _e = new V(), _q = new Q(), _r = new Q(), _E = new THREE.Euler();
/** the turn that takes direction a0 (with b0 across it) to a1 (with b1 across it) */
function turn(out, a0, b0, a1, b1) { const B = (a, b, q) => { _x.copy(a).normalize(); _z.crossVectors(_x, b).normalize(); _y.crossVectors(_z, _x); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }; B(a0, b0, _r).invert(); return B(a1, b1, out).multiply(_r); }
const eul = (o, a) => o.setFromEuler(_E.set(a[0], a[1], a[2], "YXZ"));
/** where the bone of a hand is, and how it's turned, that is asked to go to a = { h, f, p } (in her own metres): a matrix */
export function gripOf(s, a) { turn(_q, AD[s], PN[s], new V(...a.f), new V(...a.p)); return new THREE.Matrix4().compose(new V(...a.h), _q, new V(1, 1, 1)); }
const ARM = { L: { h: [0.2, 0.62, 0.02], e: [0.5, -0.1, -1], g: 0.25 }, R: { h: [-0.2, 0.62, 0.02], e: [-0.5, -0.1, -1], g: 0.25 } };

/** from g.from to g.l. Which way round is settled once: a shoulder with half a turn to go would otherwise change its mind on the way, and the arm jumps. */
function between(o, g, k) {
    const a = g.from, b = g.l; let d = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w; if (!g.way || Math.abs(d) > 0.5) g.way = d < 0 ? -1 : 1; const s = g.way; d = clamp(d * s, -1, 1); if (d > 0.9995) return o.copy(a).slerp(b, k); const t = Math.acos(d), q = Math.sin(t); if (q < 0.02) return o.copy(k < 0.5 ? a : b); const m = Math.sin((1 - k) * t) / q, n = Math.sin(k * t) / q * s; return o.set(a.x * m + b.x * n, a.y * m + b.y * n, a.z * m + b.z * n, a.w * m + b.w * n).normalize();
}

/** What the card keeps of everybody's bones goes when a scene is over (whoever plays on gets it back with the next picture): it stayed behind, three a visit. */
const SEEN = new Set();
/** (their own shapes too, and what they had on them: a veil, a plate. What all copies of somebody share stays: userData.kept) */
/** Everybody who has moved in this scene. */
export const everybody = () => SEEN;
/** The scene is over: everybody lets go of their things, and of whatever they were in the middle of (a walk, getting up: Mirel is the same one in the next scene, and there she'd have gone on with it). Nobody hears any more that it's done. */
export function letGo() { for (const f of SEEN) { f.go = f.after_ = null; f.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); if (o.geometry && !o.geometry.userData.kept) o.geometry.dispose(); }); if (f.own) f.own.dispose(); } SEEN.clear(); }
export class Folk {
    /** g: the loaded .glb's scene; def: { poses, still, walk, moods, eager, style, step } (people.js) */
    constructor(g, def) {
        const src = g.getObjectByProperty("type", "SkinnedMesh"), root = SK.clone(g); let top = root; root.traverse(o => { if (o.userData && o.userData.parts) top = o; }); this.def = def; this.info = top.userData; this.obj = new THREE.Group(); this.obj.name = def.name; this.obj.add(root); this.t = rnd(0, 20); this.B = {}; this.G = {}; this.names = [];
        const mat = material(def.style); this.faces = []; root.traverse(o => { if (o.isBone) { this.B[o.name] = o; } if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.material = mat; const q = o.geometry; q.userData.kept = true; if (!q.attributes.stuff) { q.setAttribute("stuff", q.attributes.uv); q.deleteAttribute("uv"); } if (o.morphTargetInfluences) { this.faces.push(o.geometry); if (this.faceMesh) return; this.faceMesh = o; o.morphTargetInfluences.fill(0); } else this.bodyMesh = o; });
        for (const o of [...this.faceMesh.parent.children]) if (o.isMesh && o.morphTargetInfluences && o !== this.faceMesh) o.removeFromParent();          // (several faces for one head: she shows one, .faces[n])
        // (one geometry for all copies; which triangles this one shows is its own)
        const b = this.bodyMesh, q = b.geometry; this.full = q.index; const own = new THREE.BufferGeometry(); for (const k in q.attributes) own.setAttribute(k, q.attributes[k]); own.boundingSphere = new THREE.Sphere(new V(0, 0.8, 0), 1.6); b.geometry = own; this.own = own;
        for (const n in this.B) { const o = this.B[n]; this.G[n] = { q: new Q(), p: new V(), l: new Q(), from: new Q(), rest: o.position.clone(), up: o.parent && o.parent.isBone ? o.parent.name : null }; this.names.push(n); } this.names = []; const go = o => { this.names.push(o.name); for (const c of o.children) if (c.isBone) go(c); }; go(this.B.root);
        this.at0 = {}; { const w = n => { const G = this.G[n]; return G.up ? w(G.up).clone().add(G.rest) : G.rest.clone(); }; for (const n of this.names) this.at0[n] = w(n); } this.len = { up: this.at0.armL.distanceTo(this.at0.foreL), fo: this.at0.foreL.distanceTo(this.at0.handL), th: this.at0.thighL.distanceTo(this.at0.shinL), sh: this.at0.shinL.distanceTo(this.at0.footL) };
        this.face_ = new Face(this.faceMesh, def.eager, def.moods); this.u = 1; this.secs = 0.5; this.hip = new V(); this.hip0 = new V(); this.bag = { p: new V(), q: new Q(), p0: new V(), q0: new Q(), sw: new V(), v: new V(), was: new V() }; this.ph = 0; this.spd = 0; this.w = 0; this.gy = 0; this.gp = 0; this.target = null; this.jump = 0; this.dart = [0, 0]; this.hairQ = [0, 0, 0, 0]; this.lastP = new V(); this.acc = new V(); this.lastV = new V(); this.sway = [0, 0]; this.vel = new V(); this.cur = null; this.act_ = null; this.sock = {};
        this.wear(this.info.wear); this.pose(def.still, 0); this.feel(def.mood || "calm"); this.update(0, {});
    }
    /** { coat: true, apron: false, bag: … }: what she has on and holds. What isn't named stays as it was. */
    wear(o) { this.on = Object.assign({}, this.on, o); const P = this.info.parts, a = this.full.array, r = []; for (const k in P) if (k === "all" || this.on[k]) r.push(P[k]); const n = r.reduce((s, q) => s + q[1], 0), ix = new Uint16Array(n); let i = 0; for (const [s, c] of r) { ix.set(a.subarray(s, s + c), i); i += c; } this.own.setIndex(new THREE.BufferAttribute(ix, 1)); return this; }
    /** one of her things by itself (a part of the mesh), with its own points and no others: a Mesh, where it is on her */
    loose(part) {
        const g = this.bodyMesh.geometry, [s, c] = this.info.parts[part], ix = this.full.array.subarray(s, s + c), at = new Map(), own = new Uint16Array(c); ix.forEach((q, i) => { if (!at.has(q)) at.set(q, at.size); own[i] = at.get(q); }); const o = new THREE.BufferGeometry(), old = [...at.keys()];
        for (const k of ["position", "normal", "color", "stuff"]) { const a = g.attributes[k], n = a.itemSize, r = new Float32Array(old.length * n); old.forEach((q, i) => { for (let j = 0; j < n; j++) r[i * n + j] = a.getComponent(q, j); }); o.setAttribute(k, new THREE.BufferAttribute(r, n)); }
        o.setIndex(new THREE.BufferAttribute(own, 1)); const m = new THREE.Mesh(o, this.bodyMesh.material); m.castShadow = m.receiveShadow = true; return m;
    }
    /** wet through: darker, and it shines. deep: how much darker still what's knitted gets (0 … 1) */
    soaked(on = true, deep = 0) { const m = material(Object.assign({}, this.def.style, { wet: +on, deep: on ? deep : 0 })); this.faceMesh.material = this.bodyMesh.material = m; return this; }
    /** Wet from below, up to h metres (0: dry): hems, trouser legs, slippers. A material of its own, so it can change with every picture. */
    wetTo(h) { if (!this.lowM) { if (this.gone) this.fade(0); const was = this.goneW || this.bodyMesh.material, m = this.lowM = material(was.userData.style, true); this.own.addEventListener("dispose", () => m.dispose()); if (this.goneM) { this.goneM.dispose(); this.goneM = null; this.gone = 0; } this.goneW = m; this.faceMesh.material = this.bodyMesh.material = m; } this.lowM.userData.low.value = h; return this; }
    /** Into a pose (people.js › poses) in `secs`. It stays until the next one. */
    pose(name, secs = 0.45) { if (this.cur && this.cur.name === name) return this; const p = this.def.poses[name]; if (!p) { console.error("[story] no pose", this.def.name, name); return this; } this.snap(secs); this.cur = p; this.cur.name = name; this.pt = 0; return this; }
    /** Something short that comes back by itself: act("laugh"). */
    act(name, secs) { const A = this.def.acts || {}, a = this.sitting && A[name + "Sit"] || A[name]; if (!a) return this; this.act_ = { back: this.act_ ? this.act_.back : this.cur.name, mood: this.act_ ? this.act_.mood : this.face_.name, t: secs || a.secs }; this.pose(a.pose, a.in || 0.3); if (a.face) this.feel(a.face); return this; }
    snap(secs) { this.feet0 = this.feet && { L: this.feet.L.slice(), R: this.feet.R.slice(), sit: this.sitting }; for (const n of this.names) { this.G[n].from.copy(this.B[n].quaternion); this.G[n].way = 0; } this.hip0.copy(this.hip); this.bag.p0.copy(this.bag.p); this.bag.q0.copy(this.bag.q); this.u = secs > 0 ? 0 : 1; this.secs = secs || 1; }
    feel(name, k) { this.face_.feel(name, k); return this; }
    /** Where the eyes go: a point in the world, an Object3D, or null (straight on). The eyes jump, the head comes after. */
    look(at) { this.target = at; return this; }
    /** A place on her to put something: "handL", "handR", "head", "bag" … (an Object3D that moves along) */
    socket(n) { return this.B[n]; }
    /** k: 0 she's there … 1 she isn't drawn (what she holds goes at the half). Her shadow stays. */
    fade(k) {
        k = k < 0.01 ? 0 : k > 0.99 ? 1 : k; const was = this.gone || 0; if (k === was) return; this.gone = k; const now = this.bodyMesh.material; if (!this.goneM || now !== this.goneM && now !== this.goneW) { if (this.goneM) this.goneM.dispose(); const m = this.goneM = material(now.userData.style, true); m.userData.low = now.userData.low; this.goneW = now; this.own.addEventListener("dispose", () => m.dispose()); }
        this.goneM.userData.gone.value = k; const mat = k ? this.goneM : this.goneW; for (const o of [this.bodyMesh, this.faceMesh]) if (o.material === this.goneM || o.material === this.goneW) o.material = mat;
        if (k > 0.5 !== was > 0.5) this.obj.traverse(o => { if ((o.isMesh || o.isSprite) && o !== this.bodyMesh && o !== this.faceMesh && !(o.material.userData && o.material.userData.gone)) { if (k > 0.5) o.layers.disable(0); else o.layers.enable(0); } });
    }
    /** what the game's other people answer to, too (core/people.js): turn toward a point on the ground; sit or stand at once; the head */
    face(x, z, dt = 1, rate = 6) { const o = this.obj; let d = Math.atan2(x - o.position.x, z - o.position.z) - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * rate); }
    pose5(sit) { this.act_ = null; this.pose(sit ? this.def.seat : this.def.still, 0); this.update(0, { sit }); }
    get limbs() { return { Head: this.B.head, Body: this.B.chest }; }
    get bones() { const B = this.B; return { Hips: B.hips, Spine: B.spine, Chest: B.chest, Neck: B.neck, Head: B.head, HandL: B.handL, HandR: B.handR, FootL: B.footL, FootR: B.footR }; }
    get sitting() { return !!(this.cur && this.cur.sit); }
    /** H: { x, y, z: a point of the world, w: how much (0 … 1), left } — the palm goes there (hand, hand2: as the game's other Lulu has it, features/lulu/person.js) */
    reached(S, H) { const s = H.left ? "L" : "R", a = S[s], v = _a.set(H.x, H.y, H.z); this.obj.updateWorldMatrix(true, false); this.obj.worldToLocal(v); if (a.in) { delete a.in; } const c = this.at0["arm" + s], d = _b.set(v.x - c.x, v.y - c.y, v.z - c.z).normalize(), p = 0.055 * this.info.hs; for (let i = 0; i < 3; i++) a.h[i] = lerp(a.h[i], [v.x, v.y, v.z][i] - [d.x, d.y, d.z][i] * p, H.w); if (H.w > 0.4 && a.rope) { const k = a.rope[0] * this.info.hs; for (let i = 0; i < 3; i++) a.h[i] = [v.x, v.y, v.z][i] - a.f[i] * k - a.p[i] * a.rope[1]; } else if (H.w > 0.4) { a.e = [H.left ? 0.8 : -0.8, -1, -0.3]; delete a.f; delete a.p; } if (H.g !== undefined) a.g = H.g; }
    /** Where a foot stands: from one pose to the next it's lifted across, the left one first (getting up and sitting down: both at once). Legs always follow their feet, also halfway. */
    stands(s, f, P) {
        const o = this.feet || (this.feet = { L: [], R: [] }), a = this.feet0 && this.feet0[s]; let q = [f[0], f[1], f[2], f[3] || 0, f[4] || 0]; if (this.u < 1 && a && a.length) { const sits = P.sit || this.feet0.sit, k = sits ? ease(this.u) : ease(this.u * 2 - (s === "R" ? 1 : 0)), d = Math.hypot(q[0] - a[0], q[2] - a[2]); q = q.map((x, i) => lerp(a[i], x, k)); if (!sits) q[1] += Math.sin(Math.PI * k) * Math.min(0.03, d * 0.5); }
        return (o[s] = q);
    }
    fk(n) { const g = this.G[n], u = g.up && this.G[g.up]; if (!u) { g.q.copy(g.l); g.p.copy(g.rest); } else { g.p.copy(g.rest).applyQuaternion(u.q).add(u.p); g.q.copy(u.q).multiply(g.l); } return g; }
    /** local turn of n so that its turn in her own space is q */
    toward(n, q) { const g = this.G[n], u = this.G[g.up]; g.l.copy(u.q).invert().multiply(q); this.fk(n); }
    limb(a, b, c, at, hint, L1, L2, d1, d2, h0) {          // (two bones that reach for a point: a = the first joint)
        const s = this.fk(a).p, l = _a.copy(at).sub(s), d = clamp(l.length(), Math.abs(L1 - L2) + 0.004, (L1 + L2) * 0.9985); l.normalize(); const e = _b.copy(hint); e.addScaledVector(l, -e.dot(l)).normalize(); const ca = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca), u = _c.copy(l).multiplyScalar(ca).addScaledVector(e, sa), f = _d.copy(l).multiplyScalar(d).addScaledVector(u, -L1).normalize(), h = _e.crossVectors(e, l).normalize();
        const h1 = h.clone(), f1 = f.clone(); this.toward(a, turn(_q, d1, h0, u, h1)); this.fk(b); this.toward(b, turn(_q, d2, h0, f1, h1)); this.fk(c); return f1;
    }
    update(dt, o = {}) { SEEN.add(this);
        dt = Math.min(dt, 0.1); this.t += dt; this.pt += dt; const G = this.G, D = this.def, t = this.t, F = this.face_; if (this.act_ && (this.act_.t -= dt) <= 0) { const a = this.act_; this.act_ = null; this.pose(a.back, 0.4); F.feel(a.mood || "calm"); } if (o.talk && !this.talked) this.talkT = 0; this.talked = o.talk; this.talkT = (this.talkT || 0) + dt;
        const walk = o.walk || 0, now = this.cur.name; if (!this.act_) {          // (standing, walking, sitting, waving follow from what's asked; any other pose stays until somebody says so)
            const own = now === D.still || now === D.seat || now === "walk" || now === "wave"; if (o.sit !== undefined && !!o.sit !== this.sitting) this.pose(o.sit ? D.seat : D.still, 0.5); else if (own && !this.sitting) { const to = o.wave && D.poses.wave ? "wave" : walk > 0.15 && D.poses.walk ? "walk" : D.still; if (to !== now) this.pose(to, 0.4); } }
         this.spd = lerp(this.spd, walk, 1 - Math.exp(-dt * 10)); const w = this.w = this.sitting ? 0 : ease(this.spd / 0.35), run = D.step && D.step.norun ? 0 : ease((this.spd - 1.9) / 1.2); if (this.u < 1) this.u = Math.min(1, this.u + dt / this.secs);
        const P = this.cur, br = P.lie ? 0 : Math.sin(t * 1.75), S = { hips: [0, 0, 0], turn: [0, 0, 0], spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], L: Object.assign({}, ARM.L), R: Object.assign({}, ARM.R), fL: null, fR: null }; for (const k of ["hips", "turn", "spine", "chest", "neck", "head", "fL", "fR"]) if (P[k]) S[k] = P[k].slice(); if (P.L) { S.L = Object.assign({}, P.L); S.L.h = P.L.h.slice(); } if (P.R) { S.R = Object.assign({}, P.R); S.R.h = P.R.h.slice(); } S.bag = P.bag; S.bagOn = P.bagOn; if (P.live) P.live(S, this.pt, this); if (this.bend) this.bend(S);
        if (this.hand && this.hand.w > 0) this.reached(S, this.hand); if (this.hand2 && this.hand2.w > 0) this.reached(S, this.hand2);
        // breathing, weight that goes from foot to foot, a talker's nods
        S.chest[0] -= br * 0.012; S.L.h[1] += br * 0.002; S.R.h[1] += br * 0.002; const st = F.talk; S.head[0] += (Math.sin(t * 5.1) * 0.02 + F.stress * 0.07) * st; S.head[2] += Math.sin(t * 2.3) * 0.028 * st; S.head[1] += Math.sin(t * 1.7) * 0.035 * st; if (!this.sitting && !P.stiff) { const q = Math.sin(t * 0.55); S.hips[0] += q * 0.006 * (1 - w); S.turn[2] += q * 0.012 * (1 - w); S.chest[2] -= q * 0.014 * (1 - w); }
        S.head[0] += F.head.x; S.head[1] += F.head.y; S.head[2] += F.head.z;
        // the eyes, then the head
        let ty = 0, tp = 0; if (this.target) { const v = _a; if (this.target.isObject3D) this.target.getWorldPosition(v); else v.copy(this.target); this.obj.updateWorldMatrix(true, false); this.obj.worldToLocal(v); const hc = this.info.headc; v.x -= G.head.p.x; v.y -= G.head.p.y + (hc[1] - this.at0.head.y); v.z -= G.head.p.z; const by = S.turn[1] + S.spine[1] + S.chest[1]; ty = clamp(Math.atan2(v.x, v.z) - by, -1.45, 1.45); if (v.z < 0 && Math.abs(v.x) < 0.3) ty = 0; tp = clamp(Math.atan2(v.y, Math.hypot(v.x, v.z)), -0.9, 1.0); }
        if (F.still) { this.dart = [0, 0]; this.jump = 0.6; } if (!this.glance) this.glance = [0, 0]; { const o = F.aside || [0, 0], k = dt ? 1 - Math.exp(-dt * 11) : 1; for (const i of [0, 1]) this.glance[i] = lerp(this.glance[i], o[i], k); } this.jump -= dt; if (this.jump <= 0 && F.mood.stray) { this.met = !this.met && Math.random() < 0.3; this.jump = this.met ? rnd(0.2, 0.4) : rnd(0.45, 1.3); this.dart = this.met ? [0, 0] : [(Math.random() < 0.5 ? -1 : 1) * rnd(0.14, 0.27), rnd(-0.26, -0.10)]; } else if (this.jump <= 0) { this.jump = rnd(0.7, 2.6); this.dart = Math.random() < 0.6 ? [0, 0] : [rnd(-0.13, 0.13), rnd(-0.06, 0.05)]; } const eo = 1 - 0.85 * (this.only || 0), hy = clamp(ty * 0.72 * eo, -0.95, 0.95), hp = clamp(tp * 0.75 * eo, -0.6, 0.75), kh = 1 - Math.exp(-dt * 5.5); if (dt === 0) { this.gy = hy; this.gp = hp; } this.gy = lerp(this.gy, hy, kh); this.gp = lerp(this.gp, hp, kh); S.head[1] += this.gy * 0.7; S.neck[1] += this.gy * 0.3; S.head[0] -= this.gp * 0.75; S.neck[0] -= this.gp * 0.25; const q = 1 - Math.exp(-dt * 30), ex = clamp((ty - this.gy + this.dart[0] + this.glance[0]) / 0.42, -1, 1), ey = clamp((tp - this.gp + this.dart[1] + this.glance[1] + (this.gaze || 0)) / 0.36, -1, 1); F.eye[0] = dt ? lerp(F.eye[0], ex, q) : ex; F.eye[1] = dt ? lerp(F.eye[1], ey, q) : ey;
        // walking: the foot on the ground stays where it is
        const stp = P.step || D.step || { stride: 0.62, lift: 0.05, bob: 0.012, sway: 0.02, roll: 0.03 }, stride = stp.stride * (0.72 + 0.28 * clamp(this.spd)) * (1 + run * 0.55) * (1 + (stp.long || 0) * Math.max(0, this.spd - 0.8)), stay = Math.min(lerp(stp.water ? 0.60 : 0.62, 0.4, run), 1.05 * (this.len.th + this.len.sh) / stride); const G2 = this.gait || (this.gait = { L: 0, R: 0, on: false, st: stride, turn: 0, tp: 0, yaw: this.obj.rotation.y }), on = walk > 0.05 && !this.sitting;
        // (setting off: one foot stands, the other is already in the air. On the way the foot goes back exactly as fast as she goes forward. Stopping: the foot that's in the air comes down where it belongs, then the other one takes its last small step)
        if (on) { if (!G2.on && G2.L + G2.R < 0.2) this.ph = stay + (1 - stay) * 0.22 + (G2.other = !G2.other ? 0.5 : 0); G2.st = stride; this.ph = (this.ph + dt * walk / stride) % 1; for (const s of "LR") G2[s] = Math.min(1, G2[s] + dt / 0.12); }
        else { if (G2.on) { const k = this.ph, q = (k + 0.5) % 1; G2.first = k >= stay ? "L" : q >= stay ? "R" : Math.abs(k - stay / 2) > Math.abs(q - stay / 2) ? "L" : "R"; } const a = G2.first || "L", b = a === "L" ? "R" : "L"; if (G2[a] > 0) G2[a] = Math.max(0, G2[a] - dt / 0.22); else G2[b] = Math.max(0, G2[b] - dt / 0.24); if (dt === 0 || this.sitting) G2.L = G2.R = 0; }
        G2.on = on; { let d = this.obj.rotation.y - G2.yaw; G2.yaw = this.obj.rotation.y; d = dt > 0 ? Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) / dt : 0; const u = on || this.sitting || P.stiff || d > 12 ? 0 : clamp((d - 0.35) / 0.8); G2.turn = lerp(G2.turn, u, 1 - Math.exp(-dt * (u > G2.turn ? 16 : 6))); G2.tp = G2.turn > 0.02 ? G2.tp + dt * 2.4 : 0; }          // (turning on the spot: small steps, not a turntable)
        const foot = {}; for (const s of "LR") { const g = SIDE[s], k = (this.ph + (s === "L" ? 0 : 0.5)) % 1, fw = ease(G2[s]), a = G2.st * stay / 2, r = this.at0["foot" + s]; let z, y = 0, pt = 0; if (k < stay) { const q = k / stay; z = a - 2 * a * q; pt = q < 0.15 ? -(1 - q / 0.15) * 0.22 : q > 0.68 ? ((q - 0.68) / 0.32) ** 1.5 * 0.55 : 0; } else { const q = (k - stay) / (1 - stay); z = -a + 2 * a * ease(q); y = Math.sin(q * Math.PI) * stp.lift * (1 + run * 1.6); pt = lerp(0.55, -0.22, ease(q * 1.1)) * (1 + run * 0.3); if (stp.water) { const v = 2 * a * (1 - stay) / stay; z = -a - v * Math.min(q, 0.10) + (2 * a + v * 0.26) * ease(clamp((q - 0.10) / 0.74)) - v * Math.max(0, q - 0.84); y = (this.lift || stp.lift) * ease(q / 0.36) * (1 - ease((q - 0.58) / 0.42)); pt = 0.42 * (1 - ease(q / 0.5)) - 0.10 * Math.sin(Math.PI * clamp((q - 0.45) / 0.5)); } } if (stp.water) { if (k < stay) pt = k > stay * 0.80 ? 0.42 * ease((k / stay - 0.80) / 0.20) : 0; if (this.splash && w > 0.5) { const inn = k < stay; if (this.under && this.under[s] !== undefined && this.under[s] !== inn) { const e = this.obj.localToWorld(_a.set(g * stp.wide, 0, z + 0.03)); this.splash(s, e.x, e.z, !inn); } (this.under || (this.under = {}))[s] = inn; } } if (pt > 0) y += Math.sin(pt) * 0.085; else y += Math.sin(-pt) * 0.02;
            const f = this.stands(s, S["f" + s] || [g * 0.07, 0, 0, g * 0.12, 0], P); const hop = on ? 0 : Math.sin(Math.PI * G2[s]) * Math.min(1, Math.abs(z - f[2]) / 0.08) * (0.016 + stp.lift * 0.5), tn = Math.max(0, Math.sin(Math.PI * 2 * G2.tp + (s === "L" ? 0 : Math.PI))) * G2.turn * (0.012 + stp.lift * 0.5); foot[s] = [lerp(f[0], g * (stp.wide || 0.052), fw), r.y + lerp(f[1], y, on ? Math.min(1, fw * 2.5) : fw) + hop + tn, r.z + lerp(f[2], z, fw), lerp(f[3] || 0, g * (stp.out || 0.10), fw), lerp(f[4] || 0, pt, fw) + tn * 3]; }
        if (w > 0) { const c = this.ph * Math.PI * 2; S.hips[1] += (Math.cos(c * 2 - 0.5) * stp.bob - (stride * stay) ** 2 / 4 / 1.3 + (stp.up || 0)) * w; S.hips[0] += Math.cos(c - 0.6) * (stp.sway || 0) * w; S.turn[2] -= Math.cos(c - 0.6) * stp.roll * w; S.turn[1] += -Math.sin(c + 0.8) * 0.09 * w; S.chest[1] += Math.sin(c + 0.8) * 0.13 * w; S.spine[0] += (0.03 + run * 0.13) * w; S.head[0] -= (0.02 + run * 0.1) * w; S.chest[2] += Math.cos(c - 0.6) * stp.roll * 0.8 * w; if (stp.press) S.hips[0] += Math.cos(c - 0.6) * stp.press * w; if (stp.push) S.hips[2] += Math.sin(c * 2 + 0.9) * stp.push * w; for (const s of "LR") if (S[s].free) { const a = Math.sin(c + 0.9) * (s === "L" ? -1 : 1); S[s].h[2] += a * (0.085 + run * 0.12) * w; S[s].h[1] += (Math.abs(a) * 0.02 + run * 0.16) * w; S[s].h[0] -= SIDE[s] * run * 0.03 * w; } }
        // the trunk
        const set = (n, a) => { eul(G[n].l, a); this.fk(n); }; G.root.l.identity(); this.fk("root"); const hip = _b.copy(this.at0.hips).add(_c.set(...S.hips)); if (this.u < 1) hip.lerpVectors(this.hip0, hip, ease(this.u)); this.hip.copy(hip); eul(G.hips.l, S.turn); if (this.u < 1) G.hips.l.copy(between(new Q(), G.hips, ease(this.u))); G.hips.p.copy(hip); G.hips.q.copy(G.hips.l); this.B.hips.position.copy(hip); set("spine", S.spine); set("chest", S.chest); set("neck", S.neck); set("head", S.head);
        // hair that comes a moment later
        const hq = this.hairQ, tq = [S.head[0] + S.chest[0], S.head[2]]; for (let i = 0; i < 2; i++) { const a = (tq[i] - hq[i]) * 160 - hq[i + 2] * 13; if (dt) { hq[i + 2] += a * dt; hq[i] += hq[i + 2] * dt; } else { hq[i] = tq[i]; hq[i + 2] = 0; } } set("hair", [clamp((hq[0] - tq[0]) * 0.9, -0.1, 0.1), 0, clamp((hq[1] - tq[1]) * 0.9, -0.1, 0.1)]);
        for (const s of "LR") {
            const g = SIDE[s], a = S[s], at = _x.set(...a.h).clone(), sp = a.in && G[a.in]; const wf = a.f && new V(...a.f), wp = a.p && new V(...a.p); if (sp) { at.sub(this.at0[a.in]).applyQuaternion(sp.q).add(sp.p); if (wf) wf.applyQuaternion(sp.q); if (wp) wp.applyQuaternion(sp.q); }
            const h0 = _y.crossVectors(AD[s], _z.set(0, 0, 1)).clone(), f = this.limb("arm" + s, "fore" + s, "hand" + s, at, new V(...a.e), this.len.up, this.len.fo, AD[s], AD[s], h0);
            if (wf && wp) this.toward("hand" + s, turn(_q, AD[s], PN[s], wf, wp)); else { eul(G["hand" + s].l, [0, 0, 0]); this.fk("hand" + s); } void f;
            // fingers: g = the whole hand closes (0 … 1), ix = the first finger for itself, th = the thumb
            const gr = a.g === undefined ? 0.2 : a.g, ix = a.ix === undefined ? gr : a.ix, th = a.th === undefined ? gr * 0.6 : a.th, cu = (n, k) => { _q.setFromAxisAngle(_z.set(0, 0, 1), -g * k); G[n].l.copy(_q); this.fk(n); }; cu("fg" + s + "1", gr * 1.45); cu("fg" + s + "2", gr * 1.5); cu("ix" + s + "1", ix * 1.45); cu("ix" + s + "2", ix * 1.5); cu("th" + s + "1", th * 0.9); cu("th" + s + "2", th * 0.7); this.fk("prop" + s);
        }
        const knee = {}; for (const s of "LR") { const g = SIDE[s], f = foot[s], d1 = _x.copy(this.at0["shin" + s]).sub(this.at0["thigh" + s]).normalize().clone(), d2 = _x.copy(this.at0["foot" + s]).sub(this.at0["shin" + s]).normalize().clone(); const at = new V(f[0], f[1], f[2]); if (f[4] > 0 && w) at.z += f[4] * 0.02; const sh = this.limb("thigh" + s, "shin" + s, "foot" + s, at, P.knee ? new V(...P.knee) : P.aside ? new V(Math.sin(f[3]), 0.05, Math.cos(f[3])) : new V(g * 0.10 + Math.sin(f[3]) * 0.7, 0.05, 1), this.len.th, this.len.sh, d1, d2, new V(1, 0, 0)); if (P.toes) { _z.set(...P.toes[0]).normalize(); _x.set(...P.toes[1]).cross(_z).normalize(); _q.setFromRotationMatrix(_m.makeBasis(_x, _y.crossVectors(_z, _x), _z)); } else _q.setFromEuler(_E.set(f[4], f[3], 0, "YXZ")); this.toward("foot" + s, _q); const th = _x.copy(G["shin" + s].p).sub(G["thigh" + s].p); if (P.lie || P.aside) { _r.copy(G.hips.q).invert(); th.applyQuaternion(_r); sh.applyQuaternion(_r); } knee[s] = [Math.atan2(th.z, -th.y), Math.atan2(sh.z, -sh.y), Math.atan2(th.x, -th.y)]; }
        // what hangs from the waist: in front the leg that's ahead pushes it, behind the other one; sitting, it goes along altogether
        const sit = P.sit ? ease(this.u) : P.sit === undefined && this.wasSit ? 1 - ease(this.u) : 0; if (this.u >= 1) this.wasSit = !!P.sit; const mx = Math.max(knee.L[0], knee.R[0]), mn = Math.min(knee.L[0], knee.R[0]), me = (knee.L[0] + knee.R[0]) / 2, sm = (knee.L[1] + knee.R[1]) / 2, ht = P.lie || P.aside ? 0 : S.turn[0]; const sw = this.sway; { const kn = stp.hem || (stp.water ? 0.95 : 0.72), T = [Math.max(0, mx * kn), Math.min(0, mn * 0.72)]; for (let i = 0; i < 2; i++) sw[i] = dt ? lerp(sw[i], T[i], 1 - Math.exp(-dt * 16)) : T[i]; }
        const f1 = lerp(sw[0], me * 0.98, sit), b1 = lerp(sw[1], me * 0.93, sit), f2 = lerp(sw[0] * 0.72 - w * 0.02, sm + 0.02, sit), b2 = lerp(sw[1] * 0.75, sm + (me - sm) * 0.28, sit); const lo = knee.L[2] - 0.13, hi = knee.R[2] + 0.13, si = !P.aside ? 0 : lo > hi ? lerp(hi, lo, 0.75) : clamp(0, lo, hi); set("skF1", [-f1 - ht, 0, si]); set("skF2", [f1 - f2, 0, 0]); set("skB1", [-b1 - ht, 0, si]); set("skB2", [b1 - b2, 0, 0]);
        // (the turns as they are, eased from the pose before)
        const k = ease(this.u); for (const n of this.names) { const b = this.B[n]; if (n === "bag" || n === "root") continue; if (this.u < 1 && !/^(hips|thigh|shin|foot)/.test(n)) between(b.quaternion, G[n], k); else b.quaternion.copy(G[n].l); }
        this.hang(dt, S, k); if (this.after) this.after(dt, o, w, run); F.update(dt, o.talk && this.talkT > 0.12);
    }
    /** where the bones really are now (on the way from one pose to the next, too), in her own metres: this.W[name] = { p, q } */
    world() { const W = this.W || (this.W = {}); for (const n of this.names) { const b = this.B[n], g = W[n] || (W[n] = { p: new V(), q: new Q() }), u = this.G[n].up && W[this.G[n].up]; if (!u) { g.p.copy(b.position); g.q.copy(b.quaternion); } else { g.p.copy(b.position).applyQuaternion(u.q).add(u.p); g.q.copy(u.q).multiply(b.quaternion); } } return W; }
    /** The bag: over the forearm, in the hand, on the lap; it swings. */
    hang(dt, S, k) {
        const b = this.bag, a = S.bag || "armL", G = this.G; if (!this.B.bag) return; const p = _a, q = _q, s = a[a.length - 1]; let free = true;
        if (Array.isArray(a)) { p.set(a[0], a[1], a[2]); q.setFromEuler(_E.set(a[3] || 0, a[4] || 0, a[5] || 0, "YXZ")); if (S.bagOn) { const h = G[S.bagOn]; p.sub(this.at0[S.bagOn]).applyQuaternion(h.q).add(h.p); q.premultiply(h.q); } free = false; }
        else if (a.startsWith("arm")) { const f = G["fore" + s], h = G["hand" + s]; p.copy(f.p).lerp(h.p, 0.52); _b.copy(h.p).sub(f.p); p.y += 0.050; q.setFromAxisAngle(UPV, Math.atan2(_b.x, _b.z)); }
        else { const h = G["hand" + s]; p.copy(AD[s]).multiplyScalar(0.075 * this.info.hs).addScaledVector(PN[s], 0.020).applyQuaternion(h.q).add(h.p); _b.set(0, 0, 1).applyQuaternion(h.q); q.setFromAxisAngle(UPV, Math.atan2(-_b.z, _b.x)); }
        if (free) { this.obj.updateWorldMatrix(true, false); _c.copy(p).applyMatrix4(this.obj.matrixWorld); if (dt > 0) { _d.copy(_c).sub(b.was).divideScalar(dt); if (_d.lengthSq() > 200) _d.set(0, 0, 0); _e.copy(_d).sub(b.vel || (b.vel = _d.clone())); b.vel.copy(_d); _e.applyQuaternion(_r.copy(this.obj.getWorldQuaternion(_r)).invert()); b.v.x += -_e.x * 2.6 - b.sw.x * 46 * dt - b.v.x * 3.2 * dt; b.v.z += -_e.z * 2.6 - b.sw.z * 46 * dt - b.v.z * 3.2 * dt; b.sw.x = clamp(b.sw.x + b.v.x * dt, -0.7, 0.7); b.sw.z = clamp(b.sw.z + b.v.z * dt, -0.7, 0.7); } b.was.copy(_c); _r.setFromEuler(_E.set(-b.sw.z, 0, b.sw.x, "XYZ")); q.premultiply(_r); }
        if (this.u < 1) { p.lerpVectors(b.p0, _b.copy(p), k); q.slerpQuaternions(b.q0, _r.copy(q), k); } b.p.copy(p); b.q.copy(q); this.B.bag.position.copy(p); this.B.bag.quaternion.copy(q);
    }
}
