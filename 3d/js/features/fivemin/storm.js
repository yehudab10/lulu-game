// features/fivemin/storm.js — THE NIGHT AT THE LIGHTHOUSE as one stage of its own (metres; the tower's foot is 0,0,0; the sea is at −z, the road at +z, Midwood far off at −x):
// a real sea in hills, wind and rain that lean, lightning, the tower, her car and Mirel down by the road, the town as a dark strip that lights up piece by piece. tower.js plays on it.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { ctx } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
import { cloneWithColors, models } from "../../models.js";
import { SKINS } from "../../car.js";
import * as X from "./sound.js";
import * as P from "./props.js";

const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k;
export const DIM = { gallery: 24.6, pivot: 26.5, px: 5.1, sea: -1.7, car: [14, 27.6], her: [11.9, 25.4], out: [-23, 33.6], segs: 26, townA: Math.PI, townW: 0.44 };
/** The road round the bay, on a low bank in the water: how far out, from which angle to which (it goes on into Midwood), where the tree lies and where the minivan stands in front of it. */
export const BAY = { r: 74, from: -1.94, to: -3.2, tree: -2.34, van: -2.485, hill: [-2.02, 63, 13, 10] };
/** How thick the tower is at height y. */
export const wallR = y => 3.3 - Math.max(0, Math.min(8, (y - 1.2) / 2.85)) * 0.16;
export const END = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
export const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
// one light for all of them: where the beam points, how strong
const BEAM = `uniform vec2 uDir;uniform float uBeam;float beamAt(vec2 q){float r=length(q);if(uBeam<.001||r<3.)return 0.;float c=dot(q/r,uDir);float a=acos(clamp(c,-1.,1.));return uBeam*exp(-a*a/.016)*smoothstep(3.,16.,r);}
`;

// ── what this stage and the road at night (nightroad.js) have in common ──
export function skyOf(add, shader) {
    const sky = add(new THREE.Mesh(new THREE.SphereGeometry(460, 32, 20), shader({ side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 vP;uniform float uT,uFlash;uniform vec3 uAt;
${NOISE}
void main(){vec3 d=normalize(vP);float up=max(d.y,0.);vec2 q=d.xz/(up+.22);float c=fbm(q*1.5+vec2(uT*.03,uT*.045)),c2=fbm(q*3.4-vec2(uT*.02,0.)+c*1.7);float cl=smoothstep(.25,.85,c*.65+c2*.45);
vec3 col=mix(vec3(.006,.011,.027),vec3(.026,.038,.068),cl);col+=vec3(.022,.032,.05)*exp(-up*7.);float k=max(0.,dot(d,normalize(uAt)));col+=uFlash*(vec3(.32,.42,.78)*(.12+cl*.9)*(.16+pow(k,5.)*1.35)+vec3(.9,.95,1.2)*pow(k,60.)*.7);
gl_FragColor=vec4(col,1.);${END}}` })));
    sky.renderOrder = -5; sky.frustumCulled = false; return sky;
}
/** (A drop that falls straight away from the lens is no streak but a point, and in the beam, light on light, a white star with a halo: the shorter it looks, the fainter it is.)
    Rain that leans with the wind; `light`: GLSL, float lightAt(vec3 p), what lights the drops. */
export function rainOf(add, shader, low, light) {
    const RNN = low ? 700 : 1700, rp = new Float32Array(RNN * 6), re = new Float32Array(RNN * 2); for (let i = 0; i < RNN; i++) { const x = Math.random() * 40, y = Math.random() * 40, z = Math.random() * 40; rp.set([x, y, z, x, y, z], i * 6); re[i * 2 + 1] = 1; }
    const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3)); rg.setAttribute("e", new THREE.BufferAttribute(re, 1));
    const rain = add(new THREE.LineSegments(rg, shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "attribute float e;uniform vec3 uCam,uWind,uFall;varying float a;varying vec3 vW;void main(){mat4 M=projectionMatrix*viewMatrix;vec3 q=mod(position+uFall-uCam,40.)-20.+uCam,p=q-uWind*e*.034;vW=p;vec4 A=M*vec4(q,1.),B=M*vec4(q-uWind*.034,1.);a=(1.-e*.8)*smoothstep(1.2,3.5,length(p-uCam))*smoothstep(.01,.05,length(A.xy/max(A.w,.1)-B.xy/max(B.w,.1)));gl_Position=M*vec4(p,1.);}", fragmentShader: `varying float a;varying vec3 vW;uniform float uFlash;
${light}
void main(){float b=min(lightAt(vW),.6);gl_FragColor=vec4((vec3(.10,.13,.19)+uFlash*vec3(.3,.36,.5)+b*vec3(1.1,1.05,.9))*a,1.);${END}}` })));
    rain.frustumCulled = false; rain.renderOrder = 4; return rain;
}
/** THE LIGHTNING ITSELF: a crooked thread with branches, as wide on the screen near as far off, a white core in a blue glow. There at once, gone in a tenth of a second, and what stays is its afterglow. */
export function boltOf(set) {
    const M = set.own(new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, g: { value: 0 } }, vertexShader: "attribute vec2 e;varying vec2 q;void main(){q=e;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 q;uniform float k,g;void main(){float d=q.x*q.x;vec3 c=vec3(1.,1.05,1.2)*(5.*exp(-d*30.)*k)+vec3(.30,.42,1.)*(exp(-d*5.)-.0067)*(k*.55+g*.42);gl_FragColor=vec4(c*q.y,1.);${END}}` })); let bolt = null;
    const rr = () => Math.random() - 0.5, any = () => V3(rr(), rr() * 0.5, rr()).normalize();
    return { get mesh() { return bolt; }, dispose() { if (bolt) bolt.geometry.dispose(); },
        /** How much of it one sees, out of flick(): the thread and the afterglow. */
        show(S) { const f = S.flT, on = S.f0 ? 1 : 0; M.uniforms.k.value = on * (f < 0.1 ? 1 : Math.exp(-(f - 0.1) / 0.05)) * (soft() ? 0.4 : 1); M.uniforms.g.value = on * Math.exp(-f / 0.3); if (bolt) bolt.visible = !!on && f < 1.4; },
        /** a, b: from where to where; into: b is near the lens (then the thread gets finer kinks the closer it comes). */
        make(a, b, into) {
            if (bolt) { set.scene.remove(bolt); bolt.geometry.dispose(); } const pt = [], e = [], id = [], eye = set.camera.position, _s = V3(0, 0, 0), _t = V3(0, 0, 0);
            const strand = (A, B, n, fat, ratio, kids) => {
                const ps = []; let wander = any(), next = any(); for (let i = 0; i <= n; i++) { const u = ratio > 1 ? 1 - (Math.pow(ratio, n - i) - 1) / (Math.pow(ratio, n) - 1) : i / n; ps.push(A.clone().lerp(B, u)); }
                const way = A.distanceTo(B); for (let i = 1; i < n; i++) { if (i % 5 === 0) { wander = next; next = any(); } const p = ps[i], step = p.distanceTo(ps[i + 1]), free = Math.min(p.distanceTo(B), way * 0.4), h = (i % 5) / 5; p.addScaledVector(wander, free * 0.13 * (1 - h)).addScaledVector(next, free * 0.13 * h).addScaledVector(any(), step * 0.42); }
                ps.forEach((p, i) => { const q = ps[Math.min(n, i + 1)], o = ps[Math.max(0, i - 1)], side = _s.copy(q).sub(o).cross(_t.copy(eye).sub(p)).normalize(), w = p.distanceTo(eye) * 0.011 * fat, l = kids ? 1 : 1 - i / n * 0.85, k = pt.length / 3; pt.push(p.x + side.x * w, p.y + side.y * w, p.z + side.z * w, p.x - side.x * w, p.y - side.y * w, p.z - side.z * w); e.push(1, l * Math.min(1, fat), -1, l * Math.min(1, fat)); if (i) id.push(k - 2, k - 1, k, k, k - 1, k + 1); });
                if (kids) for (let j = 0; j < kids; j++) { const i = Math.min(n - 2, Math.floor(n * (0.16 + 0.72 * (j + Math.random() * 0.6) / kids))), p = ps[i], d = _t.copy(B).sub(A).normalize().clone(), len = p.distanceTo(eye) * (0.16 + Math.random() * 0.2); d.addScaledVector(any(), 0.95).normalize(); const end = p.clone().addScaledVector(d, len); strand(p, end, 9, 0.62, 1, 0); if (j % 2) { const m = p.clone().lerp(end, 0.45); strand(m, m.clone().addScaledVector(d.addScaledVector(any(), 0.9).normalize(), len * 0.45), 5, 0.4, 1, 0); } }
            };
            strand(a, b, into ? 34 : 24, into ? 1.9 : 1.1, into ? 1.13 : 1, 6);
            const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pt, 3)); g.setAttribute("e", new THREE.Float32BufferAttribute(e, 2)); g.setIndex(id); bolt = new THREE.Mesh(g, M); bolt.frustumCulled = false; bolt.renderOrder = 2; set.scene.add(bolt);
        } };
}
/** A cone of light. far 1: thinner where it passes close over whoever looks (the lighthouse's: from right below it was a white plank). */
export const cone = (len, r0, r1, op, col, far = 0) => { const g = new THREE.CylinderGeometry(r1, r0, len, far ? 40 : 22, far ? 12 : 1, true); g.translate(0, len / 2, 0); g.rotateX(Math.PI / 2); return new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { k: { value: op }, c: { value: new THREE.Color(col) }, l: { value: len }, f: { value: far } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying float z;varying float e;varying float o;uniform float l,f;void main(){z=position.z/l;vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);e=abs(dot(n,normalize(-m.xyz)));o=mix(1.,.22+.78*smoothstep(22.,80.,length(m.xyz)),f);gl_Position=projectionMatrix*m;}", fragmentShader: `varying float z;varying float e;varying float o;uniform float k,f;uniform vec3 c;void main(){float ff=f;float a=k*o*pow(max(0.,1.-z),2.4)*smoothstep(0.,mix(.75,1.,ff),e)*(1.+ff*(e-1.)*.6);gl_FragColor=vec4(c*a,1.);${END}}` })); };
/** ⚙️ "calm", or the phone's own wish for less movement: the sky brightens instead of flashing. */
export const soft = () => { try { return !!(save3d.settings && save3d.settings.calm) || matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
/** How bright the lightning makes the world: ONE flash each time (no flicker: that's bad for some eyes), half of it stays for S.fl seconds, then it dies down. */
export function flick(S, dt) {
    if (S.fl > 0) { S.f0 = S.fl; S.fl = 0; S.flT = 0; } if (!S.f0) return S.flash = 0; const f = S.flT += dt, s = soft();
    S.flash = Math.min(1, f / (s ? 0.3 : 0.04)) * (0.5 + 0.55 * Math.exp(-f / 0.13)) * (f < S.f0 ? 1 : Math.exp(-(f - S.f0) / 0.3)) * (s ? 0.35 : 1); if (f > S.f0 + 2) { S.f0 = 0; S.flash = 0; } return S.flash;
}
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function makeStorm() {
    const low = gfx.tier === "low", set = makeSet({ light: "night", sky: "#050a16", fov: 60, shadows: !low });
    const U = { uT: { value: 0 }, uFlash: { value: 0 }, uAt: { value: new THREE.Vector3(120, 60, -260) }, uDir: { value: new THREE.Vector2(0, -1) }, uBeam: { value: 0 }, uCam: { value: new THREE.Vector3() }, uWind: { value: new THREE.Vector3(-4, -26, 3) }, uFall: { value: new THREE.Vector3() }, uSeg: { value: new Float32Array(DIM.segs) }, uGlow: { value: new THREE.Vector4(0, 0, 0, 0) }, uFront: { value: -40 } };
    const OCT = { OCT: low ? 3 : 5 }, shader = o => new THREE.ShaderMaterial(Object.assign({ uniforms: U, defines: Object.assign({}, OCT), fog: false }, o));
    const add = (m, p = set.scene) => { m.traverse(o => { if (o.isMesh || o.isLineSegments) set.own(o.geometry, ...(Array.isArray(o.material) ? o.material : [o.material])); }); p.add(m); return m; };
    set.scene.userData.vignette = false; set.keyLevel = 0; set.hemi.color.set("#6f8cc8"); set.hemi.groundColor.set("#141a2c"); set.sun.color.set("#a9c0ff"); set.sun.position.set(26, 40, -34);
    if (set.sun.castShadow) Object.assign(set.sun.shadow.camera, { left: -16, right: 16, top: 30, bottom: -14, near: 1, far: 110 });

    // ── sky ──
    skyOf(add, shader);

    // ── the sea: hills that come in ──
    const N = low ? 72 : 120, RN = low ? 46 : 78, pos = [], ix = [];
    for (let i = 0; i <= RN; i++) { const r = 5 * Math.pow(84, i / RN); for (let k = 0; k <= N; k++) { const a = k / N * TAU; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
    for (let i = 0; i < RN; i++) for (let k = 0; k < N; k++) { const a = i * (N + 1) + k, b = a + N + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); sg.setIndex(ix);
    const sea = add(new THREE.Mesh(sg, shader({ side: THREE.DoubleSide, vertexShader: `uniform float uT;varying vec3 vW,vN;varying float vH;
vec3 wv(vec2 p,vec2 d,float l,float a,float s){float k=6.2832/l,f=k*(dot(d,p)-s*uT),S=sin(f),e=exp(S-1.);return vec3(e*a*2.,a*2.*e*cos(f)*k*d);}
void main(){vec2 p=position.xz;float deep=smoothstep(6.,75.,-p.y);float rr=length(p),aa=atan(p.y,p.x);float amp=mix(.09,1.,deep)*(1.-smoothstep(300.,420.,rr)*.75);amp*=1.-.9*(1.-smoothstep(12.,44.,abs(rr-${BAY.r.toFixed(1)})))*smoothstep(${(BAY.to-.25).toFixed(2)},${BAY.to.toFixed(2)},aa)*(1.-smoothstep(${BAY.from.toFixed(2)},${(BAY.from+.22).toFixed(2)},aa));
vec3 w=wv(p,normalize(vec2(.22,1.)),78.,3.7,9.5)+wv(p,normalize(vec2(-.35,1.)),47.,2.1,8.)+wv(p,normalize(vec2(.6,1.)),27.,1.1,6.4)+wv(p,normalize(vec2(-.1,1.)),13.,.42,4.6);
w*=amp;vH=w.x/max(amp,.2);vN=normalize(vec3(-w.y,1.,-w.z));vW=vec3(p.x,${DIM.sea.toFixed(2)}+w.x-amp*2.6,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: `varying vec3 vW,vN;varying float vH;uniform float uT,uFlash;uniform vec3 uAt,uCam;uniform vec4 uGlow;
${NOISE}${BEAM}
void main(){vec3 V=normalize(uCam-vW);vec2 q=vW.xz;float d=length(uCam-vW);float r1=fbm(q*.33+vec2(uT*.5,-uT*1.1)),r2=vn(q*1.3-vec2(0.,uT*2.2));vec3 n=normalize(vN+vec3(r1-.5,0.,r2-.5)*.55*exp(-d*.006));
float fr=pow(1.-max(0.,dot(n,V)),4.);vec3 col=mix(vec3(.004,.016,.026),vec3(.035,.055,.095),fr*.8+.08);
vec3 L=normalize(uAt-vW);float df=max(0.,dot(n,L)),sp=pow(max(0.,dot(n,normalize(L+V))),26.);col+=uFlash*(vec3(.05,.17,.24)*(.35+df*1.5)+vec3(.6,.75,1.1)*sp*.9);
float foam=smoothstep(8.6,12.4,vH+r1*5.)*(.35+.65*r2);float shore=smoothstep(-16.,-5.,q.y)*(1.-smoothstep(9.,26.,abs(length(q)-6.)));foam=max(foam,smoothstep(.45,.8,fbm(q*.55+vec2(0.,-uT*.9)))*shore);
col=mix(col,vec3(.17,.21,.28)*(1.+uFlash*4.),foam*.75);
float b=beamAt(q)/(1.+length(q)*.006);col+=b*(vec3(.12,.62,.55)*(.35+smoothstep(2.,11.,vH)*1.1)+vec3(1.,.95,.8)*(foam*1.7+pow(max(0.,n.y),18.)*.3+r2*r2*.4));
vec3 gd=uGlow.xyz-vW;float g=uGlow.w/(1.+dot(gd,gd)*.02);col+=g*vec3(1.,.82,.5)*(.10+max(0.,dot(n,normalize(gd)))*.5+foam*.5);
col=mix(col,vec3(.03,.045,.075)+uFlash*vec3(.14,.19,.36),smoothstep(140.,410.,d)*.85);gl_FragColor=vec4(col,1.);${END}}` })));
    sea.frustumCulled = false;

    // ── land: a tongue of grass and rock, the wet road ──
    const land = new THREE.PlaneGeometry(460, 190, 92, 38); land.rotateX(-Math.PI / 2); land.translate(0, 0, 88);
    // (flat wherever somebody walks: from the tower to the car, and out to the road)
    { const p = land.attributes.position, c = new Float32Array(p.count * 3), A = new THREE.Color(), G1 = new THREE.Color("#2f4030"), G2 = new THREE.Color("#4e5340"), SA = new THREE.Color("#6d6654");
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), n = Math.sin(x * 0.31 + z * 0.17) * Math.sin(x * 0.11 - z * 0.23), shore = z < 6 ? Math.sin(x * 0.07) * 2 + Math.sin(x * 0.23) * 0.9 : 0; if (z < 6) p.setZ(i, z + shore + (Math.abs(x) < 26 ? 0 : 5));
            p.setY(i, z < -4 ? -4 : z > 30 && z < 50 ? 0 : z > 52 ? Math.max(0, n) * (z - 50) * 0.04 : n * 0.12 * Math.min(1, Math.max(0, (Math.abs(x) - 34) / 14))); A.copy(G1).lerp(z < 4 ? SA : G2, z < 4 ? 0.8 : 0.5 + n * 0.5).toArray(c, i * 3); }
        land.setAttribute("color", new THREE.BufferAttribute(c, 3)); land.computeVertexNormals(); }
    add(new THREE.Mesh(land, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }))).receiveShadow = true;
    { const flat = (m, x, z, l, wd, y) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(l, wd), m); q.rotation.x = -Math.PI / 2; q.position.set(x, y, z); q.receiveShadow = true; add(q); }, w = P.M("#c9ccd2", { roughness: 0.5 }), y = P.M("#c79a2e", { roughness: 0.5 });
        flat(new THREE.MeshStandardMaterial({ color: "#23262d", roughness: 0.34, metalness: 0.1 }), 0, 40, 460, 15.6, 0.05); flat(w, 0, 32.7, 460, 0.16, 0.07); flat(w, 0, 47.3, 460, 0.16, 0.07); flat(y, 0, 39.85, 460, 0.12, 0.07); flat(y, 0, 40.15, 460, 0.12, 0.07); for (let i = -7; i < 8; i++) { flat(w, i * 12, 36.3, 3, 0.14, 0.07); flat(w, i * 12, 43.7, 3, 0.14, 0.07); } }
    const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), P.M("#565b66", { roughness: 0.45, flatShading: true }), 90);
    // (none where somebody walks from the tower to whoever waits down there)
    const clear = (x, z) => [DIM.her, DIM.out].some(([a, b]) => { const n = Math.hypot(a, b), u = (x * a + z * b) / n; return u > 0 && Math.abs(x * b - z * a) / n < 3.2; });
    { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let n = 0; for (let i = 0; i < 90; i++) { const near = i < 34, a = i * 2.4, r = 4.6 + (i * 37 % 11) * 0.42, x = near ? Math.cos(a) * r : (i - 62) * 3.3 + (i * 17 % 5), z = near ? Math.sin(a) * r - 1.4 : -3.6 + (i * 13 % 7) * 0.5 + (Math.abs(x) < 26 ? 0 : 5), s = near ? 0.7 + (i * 29 % 10) * 0.12 : 1.1 + (i * 31 % 10) * 0.17; if (near && (Math.hypot(x, z) < 4.2 || clear(x, z))) continue; m.compose(new THREE.Vector3(x, -0.35, z), q.setFromEuler(e.set(i, i * 2, i * 3)), new THREE.Vector3(s * 1.2, s * (near ? 0.75 : 1), s)); rocks.setMatrixAt(n++, m); } rocks.count = n; }
    rocks.castShadow = rocks.receiveShadow = true; rocks.frustumCulled = false; add(rocks);

    // ── the road round the bay: a bank of stones, the tree across it, a minivan that has been standing in the dark ──
    const van = new THREE.Group(); { const arc = (r0, r1, y, col, o) => { const g = new THREE.RingGeometry(r0, r1, 56, 1, -BAY.from, BAY.from - BAY.to); g.rotateX(-Math.PI / 2); const m = add(new THREE.Mesh(g, P.M(col, Object.assign({ roughness: 0.6 }, o)))); m.position.y = y; m.receiveShadow = true; }, R = BAY.r, st = new THREE.InstancedMesh(rocks.geometry, rocks.material, 132), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
        arc(R - 7, R + 7, 0.7, "#565b52"); arc(R - 4.2, R + 4.2, 0.78, "#4b4f59", { roughness: 0.34 }); arc(R - 0.1, R + 0.1, 0.84, "#c79a2e"); for (const s of [-3.9, 3.9]) arc(R + s - 0.08, R + s + 0.08, 0.84, "#c9ccd2");
        for (let i = 0; i < 132; i++) { const a = lerp(BAY.from, BAY.to, (i >> 1) / 65), r = R + (i & 1 ? 7.4 : -7.4) + (i * 7 % 5) * 0.3, s = 1.3 + (i * 13 % 9) * 0.13; m.compose(V3(Math.cos(a) * r, 0, Math.sin(a) * r), q.setFromEuler(e.set(i, i * 2, i * 3)), V3(s * 1.4, s, s)); st.setMatrixAt(i, m); } st.frustumCulled = false; set.scene.add(st); set.own(st);
        { const [a, r, w, h] = BAY.hill, g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + Math.sin(x * 5.1 + z * 3.3) * 0.07 + Math.sin(z * 9.7 - y * 6.1) * 0.05; p.setXYZ(i, x * w * n, Math.max(-0.35, y) * h * n, z * w * 1.35 * n); } g.computeVertexNormals(); const hill = add(new THREE.Mesh(g, P.M("#46524a", { roughness: 1, flatShading: true }))); hill.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); hill.rotation.y = -a; hill.scale.y = 1;      // (the road goes on behind it: from up here nobody sees where to)
            const fir = new THREE.ConeGeometry(1, 1, 6), wood = set.own(P.M("#38453d", { roughness: 1, flatShading: true })), N = 46, tr = new THREE.InstancedMesh(fir.translate(0, 0.5, 0), wood, N), B = V3(), sc = V3(); for (let i = 0; i < N; i++) { const q = i * 2.4, k = Math.sqrt((i + 0.5) / N) * 0.86, x = Math.cos(q) * k, z = Math.sin(q) * k, s = 3.4 + (i * 7 % 5) * 0.7; B.set(x * w, Math.sqrt(1 - k * k) * h * 0.92 - 0.5, z * w * 1.35).applyAxisAngle(V3(0, 1, 0), -a).add(hill.position); m.compose(B, new THREE.Quaternion(), sc.set(s * 0.36, s, s * 0.36)); tr.setMatrixAt(i, m); } tr.frustumCulled = false; set.own(fir, tr); set.scene.add(tr); }
        const tr = P.fallen(); tr.position.set(Math.cos(BAY.tree) * R, 0.8, Math.sin(BAY.tree) * R); tr.rotation.y = -BAY.tree; add(tr);
        const src = models.town_minivan, body = src ? src.clone(true) : P.box(1.9, 1.6, 4.6, "#6d7a86", 0, 1, 0); van.add(body); set.scene.add(van); }

    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 1024;
    { const x = cv.getContext("2d"); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#e9e5da" : "#a92f27"; x.fillRect(0, 1024 - (i + 1) * 128, 512, 129); }
        for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${i % 3 ? "20,18,22" : "255,250,240"},${0.025 + (i % 5) * 0.012})`; x.fillRect((i * 7919) % 512, (i * 6271) % 1024, 1 + i % 4, 20 + (i * 31) % 120); }
        for (let y = 0; y < 1024; y += 32) { x.fillStyle = "rgba(10,8,12,.16)"; x.fillRect(0, y, 512, 1.6); for (let k = 0; k < 11; k++) x.fillRect(k * 46.5 + (y / 32 % 2) * 23, y, 1.6, 32); }
        for (let i = 0; i < 26; i++) { const y = (i * 157) % 900, g = x.createLinearGradient(0, y, 0, y + 170); g.addColorStop(0, "rgba(96,50,24,.34)"); g.addColorStop(1, "rgba(96,50,24,0)"); x.fillStyle = g; x.fillRect((i * 97) % 512, y, 5 + i % 6, 170); } }
    const tex = set.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 8; const skin = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1.2, roughness: 0.42 });
    // (the wall leaves out the window: she looks into a room there)
    const WIN = { y: 12.4, a: 0.7, w: 1.25, h: 1.5 }, R = wallR(WIN.y), half = WIN.w / 2 / R, th = Math.PI / 2 - WIN.a;
    const bend = (y0, y1, t0, tl, seg) => { const g = new THREE.CylinderGeometry(wallR(y1), wallR(y0), y1 - y0, seg, 1, true, t0, tl), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, (t0 + (i % (seg + 1)) / seg * tl) / TAU * 2, (p.getY(i) + (y0 + y1) / 2 - 1.2) / 22.8); const m = add(new THREE.Mesh(g, skin)); m.position.y = (y0 + y1) / 2; m.castShadow = m.receiveShadow = true; };
    bend(1.2, WIN.y - WIN.h / 2, 0, TAU, 48); bend(WIN.y + WIN.h / 2, 24, 0, TAU, 48); bend(WIN.y - WIN.h / 2, WIN.y + WIN.h / 2, th + half, TAU - 2 * half, 44);
    const cage = new THREE.Group(); set.scene.add(cage); const iron = P.M("#2b2f37", { roughness: 0.4, metalness: 0.5 }), ring = (r, y, t, p) => { const q = new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, 48), iron); q.rotation.x = Math.PI / 2; q.position.y = y; return add(q, p); };
    add(P.cyl(3.5, 4.6, 1.3, "#8f8a80", 0, 0.6, 0, 32)); add(P.cyl(3.15, 2.0, 0.5, iron, 0, 24.2, 0, 40)); add(P.cyl(3.15, 3.15, 0.16, iron, 0, 24.52, 0, 40)); for (const y of [25.05, 25.55]) ring(3.05, y, 0.035, cage); for (let k = 0; k < 18; k++) { const q = k / 18 * TAU; add(P.box(0.05, 1.0, 0.05, iron, Math.cos(q) * 3.05, 25.05, Math.sin(q) * 3.05), cage); }
    let glass = null; const top = [], lantern = new THREE.Group(); lantern.position.y = DIM.gallery; cage.add(lantern);
    for (let k = 0; k < 8; k++) { const q = (k + 0.5) / 8 * TAU, p = P.box(0.09, 3.3, 0.09, iron, Math.cos(q) * 2.45, 1.65, Math.sin(q) * 2.45); p.rotation.y = -q; add(p, lantern); } for (const y of [0.06, 0.55, 3.25]) ring(2.45, y, 0.06, lantern);
    { const lo = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.5, 40, 1, true), P.M("#7c241d", { side: THREE.DoubleSide, roughness: 0.4 })); lo.position.y = 0.3; add(lo, lantern); const roof = top[0] = new THREE.Mesh(new THREE.ConeGeometry(2.75, 1.9, 24, 1, true), P.M("#a92f27", { side: THREE.DoubleSide, roughness: 0.4 })); roof.position.y = 4.25; add(roof, lantern); top[1] = add(P.cyl(0.09, 0.14, 0.7, iron, 0, 5.4, 0, 8), lantern);
        const gl = new THREE.Mesh(new THREE.CylinderGeometry(2.44, 2.44, 2.7, 40, 1, true), new THREE.MeshStandardMaterial({ color: "#a9c4e6", transparent: true, opacity: 0.07, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false })); gl.position.y = 1.9; add(gl, lantern); glass = gl; }
    // the arm the rope hangs from
    top.push(add(P.box(5.6, 0.16, 0.16, iron, DIM.px - 2.6, DIM.pivot, 0))); const br = P.box(3.4, 0.09, 0.09, iron, 3.6, DIM.pivot - 0.75, 0); br.rotation.z = 0.48; top.push(add(br)); const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 8, 22), P.M("#b98d3e", { metalness: 0.5, roughness: 0.4 })); wheel.position.set(DIM.px, DIM.pivot - 0.28, 0); top.push(add(wheel));

    // ── the window, and the room behind it: tea, an iron, a hook, a made bed, a crate like hers ── (+z of the room runs inward; the sill is 0.72 over its floor)
    const room = new THREE.Group(); room.position.set(Math.cos(WIN.a) * (R - 0.02), WIN.y - WIN.h / 2 - 0.72, Math.sin(WIN.a) * (R - 0.02)); room.rotation.y = -Math.PI / 2 - WIN.a; set.scene.add(room);
    const mb = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }), rb = (w, h, d, c, x, y, z, r = 0) => { const o = P.box(w, h, d, mb(c), x, y, z); o.castShadow = false; o.rotation.y = r; return add(o, room); };
    for (const [y, c] of [[-0.04, "#8a6242"], [2.5, "#cbb58f"]]) { rb(3.6, 0.08, 2.1, c, 0, y, 2.0); rb(2.0, 0.08, 0.85, c, 0, y, 0.6); } for (const s of [-1, 1]) rb(0.08, 2.6, 2.1, "#d8bf92", s * 1.8, 1.2, 2.0);      // (inside the round wall: narrow by the window)
     rb(3.6, 2.6, 0.08, "#dcc598", 0, 1.2, 3.0);
    rb(0.8, 0.45, 1.8, "#7a5636", 1.35, 0.22, 2.0); rb(0.82, 0.16, 1.8, "#7fa39a", 1.35, 0.52, 2.0); rb(0.6, 0.13, 0.36, "#f6efe0", 1.35, 0.66, 2.65); rb(0.8, 0.05, 0.55, "#8a5a34", 0.18, 0.86, 0.95); for (const x of [-0.18, 0.54]) rb(0.05, 0.86, 0.05, "#6b4426", x, 0.43, 0.95);
    add(P.cyl(0.085, 0.07, 0.22, new THREE.MeshStandardMaterial({ color: "#c8631f", emissive: "#a3430d", emissiveIntensity: 0.6, roughness: 0.15, transparent: true, opacity: 0.92 }), 0.1, 1.01, 0.85, 14), room); add(P.cyl(0.14, 0.14, 0.015, "#f6efe0", 0.1, 0.895, 0.85, 18), room);
    const steam = []; for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: "#fff6e6", transparent: true, opacity: 0.2, depthWrite: false })); s.userData.k = i / 5; add(s, room); steam.push(s); }
    rb(0.36, 0.05, 1.3, "#dfe6ea", -0.75, 0.95, 1.75, 0.35); for (const s of [-1, 1]) rb(0.04, 1.1, 0.04, "#8a8f96", -0.75, 0.46, 1.75).rotation.x = s * 0.6; rb(0.15, 0.1, 0.26, "#30343b", -0.72, 1.03, 1.45, 0.4); rb(0.05, 0.06, 0.2, "#c23b30", -0.72, 1.12, 1.45, 0.4);
    rb(0.95, 1.0, 0.75, "#b08a55", -1.15, 0.5, 2.5); for (const y of [0.12, 0.5, 0.9]) rb(0.98, 0.07, 0.78, "#7d5e36", -1.15, y, 2.5); rb(0.4, 0.2, 0.02, "#f1e6c8", -1.0, 0.7, 2.1); rb(0.5, 0.06, 0.04, "#6b4426", 0.2, 1.95, 2.94); rb(0.03, 0.1, 0.1, "#d9b45a", 0.2, 1.88, 2.88);
    add(P.cyl(0.13, 0.2, 0.22, new THREE.MeshBasicMaterial({ color: "#ffd993" }), 0.45, 1.25, 1.0, 14), room); add(P.cyl(0.02, 0.02, 0.3, "#c9a24a", 0.45, 1.02, 1.0, 8), room); const roomL = new THREE.PointLight("#ffb45e", 13, 8, 1.3); roomL.position.set(0.2, 1.75, 0.9); room.add(roomL);
    { const f = P.M("#efe7d6", { roughness: 0.5 }), fr = (w, h, x, y) => add(P.box(w, h, 0.12, f, x, y, -0.02), room), y0 = 0.72; fr(WIN.w + 0.2, 0.12, 0, y0); fr(WIN.w + 0.2, 0.12, 0, y0 + WIN.h); fr(0.12, WIN.h, -WIN.w / 2, y0 + WIN.h / 2); fr(0.12, WIN.h, WIN.w / 2, y0 + WIN.h / 2); fr(0.045, WIN.h, 0, y0 + WIN.h / 2); fr(WIN.w, 0.045, 0, y0 + WIN.h * 0.62); fr(WIN.w + 0.4, 0.08, 0, y0 - 0.08); }
    const halo = add(new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 v;void main(){float d=length(v)*2.;gl_FragColor=vec4(vec3(1.,.62,.25)*pow(max(0.,1.-d),2.6)*.42,1.);${END}}` })));
    halo.position.set(Math.cos(WIN.a) * (R + 0.35), WIN.y, Math.sin(WIN.a) * (R + 0.35)); halo.rotation.y = Math.PI / 2 - WIN.a;

    // ── the keeper's little house, her car, Mirel ──
    { const h = new THREE.Group(); h.position.set(-11, 0, 1.5); h.add(P.box(7, 3, 5.4, "#cfc9ba", 0, 1.5, 0)); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 3.6, 2.3, 4, 1), P.M("#8b2a23", { roughness: 0.5 })); r.rotation.y = Math.PI / 4; r.scale.set(1.45, 1, 1.12); r.position.y = 4.1; h.add(r, P.box(1.4, 1.1, 0.1, new THREE.MeshBasicMaterial({ color: "#ffd38a" }), 1.2, 1.6, 2.72)); for (const x of [-3.5, 3.5]) { h.add(P.box(0.08, 3, 0.16, "#a8a294", x, 1.5, -2.62), P.box(0.08, 3, 0.16, "#a8a294", x, 1.5, 2.62), P.box(0.1, 0.5, 5.4, "#7f7a70", x, 0.25, 0), P.box(0.12, 1.24, 1.14, "#8b2a23", x, 1.72, 0.7), P.box(0.16, 1.0, 0.9, "#1c2331", x, 1.72, 0.7), P.box(0.18, 1.0, 0.06, "#8b2a23", x, 1.72, 0.7), P.box(0.18, 0.06, 0.9, "#8b2a23", x, 1.72, 0.7)); } add(h); }
    const sk = SKINS[ctx.car.skinKey] || SKINS.pink, car = cloneWithColors(models.lulu, { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark }); car.position.set(DIM.car[0], 0.02, DIM.car[1]); car.rotation.y = Math.PI / 2; set.scene.add(car); const mirel = P.mirel(); set.scene.add(mirel.obj); let slot = null; car.traverse(o => { if (/^(Driver|Hair_)/.test(o.name || "")) o.visible = false; if (/^Anchor_passenger/.test(o.name || "")) slot = o; });
    const vanLamp = new THREE.Group(); for (const s of [-0.68, 0.68]) { const h = add(cone(24, 0.14, 3.4, 0.34, "#ffeec4"), vanLamp), d = add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.6, 2.6) })), vanLamp); h.position.set(s, 0.8, 2.3); h.rotation.x = 0.03; d.position.set(s, 0.8, 2.25); } vanLamp.visible = false; van.add(vanLamp); van.scale.setScalar(1.45); const haz = new THREE.Group(); for (const x of [-0.86, 0.86]) for (const [y, z] of [[0.86, 2.2], [0.92, -2.2]]) { const q = add(new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.9, 0.15) })), haz); q.position.set(x, y, z); } haz.visible = false; van.add(haz);
    const heads = new THREE.Group(); for (const s of [-0.62, 0.62]) { const h = add(cone(17, 0.12, 2.6, low ? 0.075 : 0.12, "#ffe9b8", 0.55), heads); h.position.set(s, 0.72, 2.0); h.rotation.x = 0.045; } car.add(heads);
    const hl = new THREE.SpotLight("#ffe7b5", 260, 44, 0.42, 1, 1.4); hl.position.set(DIM.car[0] + 2, 0.9, DIM.car[1]); hl.target.position.set(DIM.car[0] + 20, 1.9, DIM.car[1]); set.scene.add(hl, hl.target);

    // ── the wave that comes over the road, green where the headlights are in it ──
    const wg = new THREE.PlaneGeometry(74, 60, 74, 60); wg.rotateX(-Math.PI / 2); wg.translate(22, 0, 20);
    const wave = add(new THREE.Mesh(wg, shader({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `uniform float uT,uFront;varying vec3 vW;varying float vB;
${NOISE}
void main(){vec3 p=position;float f=uFront+(vn(vec2(p.x*.16,uT*.35))-.5)*7.-pow(abs(p.x-20.)*.045,2.)*2.;float b=f-p.z;vB=b;float up=smoothstep(-.6,.5,b);float lip=exp(-(b-1.1)*(b-1.1)/1.32);p.y=.06+up*(.13+.42*lip+.05*sin(p.z*1.2-uT*4.+p.x*.4));if(b<-.6)p.y=-.6;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec3 vW;varying float vB;uniform float uT,uFlash;
${NOISE}${BEAM}
void main(){if(vB<-.35)discard;float n=fbm(vW.xz*.9+vec2(0.,-uT*1.3)),n2=vn(vW.xz*3.1+uT*.7);float lip=exp(-(vB-.7)*(vB-.7)/1.21);float foam=clamp(lip*(.55+n)+smoothstep(.52,.74,n)*.75*exp(-max(0.,vB)*.07),0.,1.);
vec3 col=mix(vec3(.012,.04,.055),vec3(.30,.36,.42),foam*.8)*(1.+uFlash*4.);
vec2 h=vW.xz-vec2(16.,27.6);float hx=max(h.x,0.),w=1.+hx*.17,cone=step(0.,h.x)*exp(-h.y*h.y/(w*w))*exp(-hx*.045);float body=.5+.9*lip+.35*n2;col+=cone*vec3(1.,.86,.55)*(.10+.30*body*body+foam*1.1);col+=beamAt(vW.xz)*vec3(.6,.75,.68)*(.25+foam);
float a=clamp(.62+foam*.4+cone*.3,0.,1.)*smoothstep(-.35,.25,vB)*smoothstep(-11.,-4.,vW.z)*(1.-smoothstep(24.,36.,abs(vW.x-22.)));gl_FragColor=vec4(col,a);${END}}` })));
    wave.frustumCulled = false; wave.visible = false; wave.renderOrder = 2;

    // ── Midwood: a dark strip, 26 pieces that come on ──
    { const q = [], uv = [], sgm = [], idx = [], quad = (a, d, y, w, h, kind, seg) => { const n = q.length / 3, x = Math.cos(a) * d, z = Math.sin(a) * d, tx = -Math.sin(a), tz = Math.cos(a); for (const [i, j] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { q.push(x + tx * i * w / 2, y + j * h, z + tz * i * w / 2); uv.push(i, j); sgm.push(seg, kind); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
        let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, K = DIM.segs;
        for (let i = 0; i < K; i++) for (let b = 0; b < 4; b++) { const a = DIM.townA + (((i + (b + 0.5) / 4) / K) - 0.5) * 2 * DIM.townW, d = 335 + rnd() * 26, w = 9 + rnd() * 5, h = 9 + rnd() * rnd() * 30; quad(a, d, 0, w, h, 0, i); const cols = Math.floor(w / 3), rows = Math.floor(h / 4.2); for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) if (rnd() < 0.72) quad(a + ((c + 0.5) / cols - 0.5) * w / d * 0.86, d - 1.5, 1.6 + r * 4.2, 1.7, 2.3, 1 + rnd() * 0.9, i); quad(a, d - 26, -2 - h * 0.9, w * 0.55, h * 0.9 + 1, 3, i); }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(q, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("s", new THREE.Float32BufferAttribute(sgm, 2)); g.setIndex(idx);
        add(new THREE.Mesh(g, shader({ side: THREE.DoubleSide, transparent: true, defines: { SEGS: DIM.segs }, vertexShader: "attribute vec2 s;uniform float uSeg[SEGS];varying float on;varying float kd;varying vec2 v;varying vec3 vW;void main(){on=uSeg[int(s.x+.5)];kd=s.y;v=uv;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}", fragmentShader: `varying float on;varying float kd;varying vec2 v;varying vec3 vW;uniform float uFlash,uT;
${BEAM}
void main(){vec3 c;float a=1.;if(kd<.5){c=vec3(.012,.018,.032)+uFlash*vec3(.04,.06,.12)+on*vec3(.12,.065,.02)*(1.-v.y*.5)+beamAt(vW.xz)*vec3(.1,.09,.07);}else if(kd<2.5){float w=on*fract(kd*7.31)*.5+on*.75;c=mix(vec3(.02,.03,.05),mix(vec3(2.1,1.2,.42),vec3(2.2,1.65,.85),fract(kd*3.7)),w);}else{c=vec3(1.4,.75,.24)*on*(.3+.2*sin(v.y*26.+uT*3.));a=on*.42*v.y*(1.-abs(v.x));}gl_FragColor=vec4(c,a);${END}}` }))).frustumCulled = false; }

    // ── rain that leans with the wind; lightning ──
    rainOf(add, shader, low, BEAM + "float lightAt(vec3 p){return beamAt(p.xz)*step(20.,p.y);}");
    const bolt = boltOf(set);

    // ── the beam ──
    let sheet; const beam = new THREE.Group(); beam.position.y = 26.2; set.scene.add(beam); for (const c of [cone(330, 0.55, 21, low ? 0.17 : 0.3, "#fff3d2", 1), cone(230, 0.35, 8, low ? 0.15 : 0.3, "#fffaf0", 1)]) add(c, beam).frustumCulled = false; beam.visible = false;
    { const g = new THREE.BufferGeometry(), L = 330; g.setAttribute("position", new THREE.Float32BufferAttribute([-0.7, 0, 0.6, 0.7, 0, 0.6, 24, 0, L, -24, 0, L], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([-1, 0, 1, 0, 1, 1, -1, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);      // (…and from behind, where one looks along it: a sheet of light)
        const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", uniforms: { k: { value: 1 } }, fragmentShader: `varying vec3 p;uniform float k;void main(){float kk=k;float w=.7+(p.z-.6)*.0707,q=p.x/w,f=1.-p.z/330.;float a=kk*(exp(-q*q*5.)*.42+exp(-q*q*40.)*.26)*pow(max(0.,f),1.5)*(1.-smoothstep(.8,1.,abs(q)));gl_FragColor=vec4(vec3(1.,.95,.8)*a,1.);${END}}` }); sheet = add(new THREE.Mesh(g, m), beam); sheet.frustumCulled = false; }
    const spot = new THREE.SpotLight("#fff2d0", 0, 0, 0.15, 0.55, 0.9); spot.position.set(0, 26.2, 0); set.scene.add(spot, spot.target);

    // (while she pushes the light round, the lens stands outside: whatever of the railing and the frame is on its side isn't drawn, or she'd be behind bars)
    const cut = { value: new THREE.Vector3() }, open = m => { m.onBeforeCompile = s => { s.uniforms.uCut = cut; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCut;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCut=position;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vCut;uniform vec3 uCut;").replace("void main() {", "void main() {\nif(uCut.z>.5&&dot(vCut.xz,uCut.xy)>-.55)discard;"); }; };
    P.weld(set, [cage], top, open); P.weld(set, [set.scene], [...top, car, mirel.obj, beam, wave, rocks, cage, van]);
    const S = {
        set, U, WIN, top, room, car, heads, mirel, beam, spot, lantern, wave, wind: 0, windZ: 0, fl: 0, flT: 0, flash: 0, t: 0, calm: 1, next: 6, dip: 0, dark: 0, her: DIM.her, sound: X.storm("yard"),
        /** Lightning from (x, z)'s side; it stays light for `hold` seconds; `to`: into something. */
        strike(x = 90 + Math.random() * 160, z = -170 - Math.random() * 90, hold = 0.35, to = null) { U.uAt.value.set(x, 90, z); if (to) bolt.make(V3(lerp(to.x, x, 0.42), to.y + 105, lerp(to.z, z, 0.42)), to, true); else bolt.make(V3(x, 190, z), V3(x + (Math.random() - 0.5) * 60, 0, z)); S.fl = hold; S.flT = 0; S.into = !!to; S.next = (to ? 16 : 5) + Math.random() * 6; set.sun.position.set(x * 0.25, 46, z * 0.25); S.sound.thunder(to ? 1 : 0.35 + Math.random() * 0.4, 0, to ? 0 : Math.hypot(x, z)); },
        update(dt) {
            S.t += dt; U.uT.value = S.t; U.uCam.value.copy(set.camera.position); if ((S.next -= dt) < 0) S.strike();
            U.uFlash.value = flick(S, dt) * (S.into ? 0.6 : 1); bolt.show(S);
            set.sun.intensity = (0.42 + S.flash * (S.into ? 1.6 : 6)) * (1 - S.dark * 0.8); set.hemi.intensity = (0.5 + S.flash * 1.6) * (1 - S.dark * 0.7); const w = U.uWind.value, fl = U.uFall.value; w.set(-3 - S.wind * 15, -25, 2 - S.windZ * 15); fl.addScaledVector(w, dt); fl.set(fl.x % 40, fl.y % 40, fl.z % 40);
            steam.forEach(s => { const k = (S.t * 0.3 + s.userData.k) % 1; s.position.set(0.1 + Math.sin(k * 6 + s.userData.k * 9) * 0.05, 1.14 + k * 0.5, 0.85); s.material.opacity = 0.32 * Math.sin(k * Math.PI); s.scale.setScalar(0.6 + k * 1.6); }); roomL.intensity = 13 + Math.sin(S.t * 9) * 0.4;
            S.sound.update(S);
        },
        /** Mirel: dry in the car, or standing beside it with her face up. */
        seat(on) { const o = mirel.obj, [x, z] = DIM.car; S.sits = !!(on && slot); mirel.pose5(S.sits); P.foot(o, !S.sits); if (S.sits) { slot.add(o); o.position.set(0, -0.33, 0.02); o.rotation.set(0, 0, 0); } else { set.scene.add(o); if (S.far) o.position.set(DIM.out[0], 0.004, DIM.out[1]); else o.position.set(x - 2.5, 0.004, z - 2.6); o.rotation.set(0, Math.atan2(-o.position.x, -o.position.z), 0); } },
        /** The light points along angle a (0 = +x, −π/2 = out to sea), k = how bright; it dips to the ground by the car. */
        aim(a, k) {
            const [hx, hz] = S.her, near = Math.cos(a - Math.atan2(hz, hx)), q = Math.max(0, (near - 0.93) / 0.07), dn = q * q * (3 - 2 * q), c = Math.cos(a), s = Math.sin(a), mid = (BAY.tree + BAY.van) / 2, w = Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(a - mid), Math.cos(a - mid))) / 0.42), by = Math.min(1, w * w * (3 - 2 * w) * 1.35), r = lerp(lerp(230, BAY.r, by), Math.hypot(hx, hz), dn), y = lerp(lerp(20, 1, by), 1.2, dn); S.bay = by;
            U.uDir.value.set(c, s); U.uBeam.value = k; beam.visible = k > 0; beam.lookAt(c * r, y, s * r); spot.target.position.set(c * r, dn > 0 ? 1.2 * dn : 0, s * r); spot.intensity = k * (190 - dn * 95); S.dip = dn;
        },
        /** Which side of the railing is open: toward (x, z), or null for whole. */
        open(x, z) { if (glass) glass.visible = x == null; if (x == null) cut.value.z = 0; else cut.value.set(x, z, 1); },
        /** The minivan at angle a on the bay's road, its nose toward the tree; `on`: its lights. */
        van(a, on) { van.position.set(Math.cos(a) * BAY.r, 0.8, Math.sin(a) * BAY.r); van.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a)); vanLamp.visible = on; haz.visible = on && S.t % 0.9 < 0.45; },
        /** That sheet only from the gallery: from below one sees its edge, a hard white line across the sky. */
        sheet(on) { sheet.visible = on; },
        /** The beam thinner than usual (0…1): the lens stands in it. */
        thin(v) { beam.children.forEach(c => { const u = c.material.uniforms.k; if (c.userData.k == null) c.userData.k = u.value; u.value = c.userData.k * v; }); },
        dispose() { S.sound.stop(); bolt.dispose(); set.dispose(); },
    };
    S.van(BAY.van, false); return S;
}
