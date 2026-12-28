// A STREET FULL OF PEOPLE: up to 250 figures of 400 to 650 triangles in ONE draw (one more for the dark under their feet). No skeleton: a row of numbers each, read by the vertex shader.
//   const c = await L.crowd({ max: 40 });  const w = c.add("wife", { x, z, ry, tints: { main: "#6b4a3a" } });  w.walk([[x, z], [x, z]], { speed: 1.1, loop: true });  w.stand({ face: ry });
// Kinds: wife cloak old man villager clerk girl maid. The same bodies and faces for everybody; `patch: true` (kind cloak) sews the red patch on. L.crowd({ file: "crowd_egypt" }): those who went out of Egypt: woman man oldwoman oldman boy girl. Made by 3d/blender/story/crowd.py.
import { need } from "../net.js";
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON, NETS, LIGHT } from "./glsl.js";
const TYPES = { int16: Int16Array, int8: Int8Array, uint16: Uint16Array, uint8: Uint8Array }, ROW = 8, TAU = Math.PI * 2;
/** what was cheap to dye: undyed, brown, gray, madder, weld, woad, moss, oak gall */
export const CLOTH = ["#9c8a6c", "#6e5a45", "#7c7468", "#7d4a38", "#8f5a3e", "#94793c", "#4f6272", "#5d6b7c", "#5e6645", "#453d38"], HAIR = ["#2e211a", "#3b281c", "#54402f", "#6b4a2e", "#8c8279"];
const MOVE = `uniform highp sampler2D uRows; attribute vec4 pos4, nrm4, col4, mov4; attribute float who; vec3 p, n; vec4 r0, r1, r5; float yaw;
vec4 row(int i) { return texelFetch(uRows, ivec2(i, int(who + .5)), 0); }
void bendX(inout vec3 q, inout vec3 m, float y0, float z0, float a, float w) { float c = cos(a), s = sin(a); vec3 d = q - vec3(0., y0, z0), e = vec3(d.x, d.y * c - d.z * s, d.y * s + d.z * c), k = vec3(m.x, m.y * c - m.z * s, m.y * s + m.z * c); q = mix(q, e + vec3(0., y0, z0), w); m = mix(m, k, w); }
void move() {
    r0 = row(0); r1 = row(1); r5 = row(5); vec4 j = row(7); p = pos4.xyz / 10000.; n = nrm4.xyz; float f = r1.y * 6.28318, A = r1.z, S = sin(f), C = cos(f), low = smoothstep(j.y + .06, j.y - .06, p.y); vec4 w = mov4;
    bendX(p, n, j.y, .0, 1.5 * A * max(C, 0.) * low, w.x * low); bendX(p, n, j.y, .0, 1.5 * A * max(-C, 0.) * low, w.y * low);          /* the knee gives as the leg comes forward */
    bendX(p, n, j.x, .0, -A * S, w.x); bendX(p, n, j.x, .0, A * S, w.y); bendX(p, n, j.z, -.01, A * .75 * S - r5.w, w.z); bendX(p, n, j.z, -.01, -A * .75 * S - r5.w, w.w);
    float up = smoothstep(.5, 1.3, p.y); float bow = clamp(r1.w - 2., 0., 1.); bendX(p, n, .9, 0., (r1.w > 1.99 ? 0. : r1.w) + bow * 1.72, up); /* (lean over 2: bowed down to the ground, 2 = not yet, 3 = quite: on their knees, the face to the floor) */ if (bow > 0.) { float leg = min(p.y, .9); p.y += leg * (mix(1., .46, bow) - 1.); p.z -= .40 * bow * (1. - smoothstep(.2, .9, leg)); } float br = sin(uTime * 1.3 + who * 2.1); p.x += (br * .006 * (1. - min(A * 5., 1.)) + S * A * .035) * up; p.y += -abs(S) * A * .10 + .015 * A; p *= r1.x;
    float c = cos(r0.w), s = sin(r0.w); p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c) + r0.xyz; n = normalize(vec3(n.x * c + n.z * s, n.y + 1e-5, -n.x * s + n.z * c)); /* (a thin stick may have corners that look nowhere) */
}`;
const VERT = `${LIGHT} ${MOVE} varying vec3 vW, vN, vA, vL, vK; varying float vD, vRim;
#ifdef FOLDS
varying vec4 vO;
#endif
uniform float uShod, uSkinRim, uSoak;
#ifdef FOLDS
uniform float uFaces;          /* (how light a face and a hand are out there) */
#endif
void main() {
    move(); int k = int(pos4.w + .5);
#ifdef FOLDS
    vO = vec4(pos4.xyz / 10000., (k == 1 || k == 2 || k == 3) ? 1. : 0.); vO.y += who * 1.7;
#endif
    vec4 r2 = row(2), r3 = row(3), r4 = row(4), air = row(6); if (k == 6 && r2.w < .5) p = r0.xyz - vec3(0., 9., 0.); vW = p; vN = n; vRim = k == 0 || k == 7 ? uSkinRim : 1.;
    vec3 t = k == 1 ? r2.rgb : k == 2 ? r3.rgb : k == 3 ? vec3(1.25, 1.17, 1.02) : k == 4 ? vec3(.16, .09, .055) * 1.7 : k == 5 ? r4.rgb : k == 0 ? r5.rgb : vec3(1.); /* (shod: bare in the file, sandals here) */ if (k == 0) t = mix(t, vec3(.07, .036, .018), uShod * (1. - smoothstep(520., 800., pos4.y))); 
#ifdef FOLDS
    if (k == 0) t *= uFaces;
#endif
    vA = col4.rgb * col4.rgb * (col4.rgb * .3 + .7) * t; /* (wet up to there, metres in the world: cloth goes dark) */ if (uSoak > 0. && k != 0) vA *= mix(1., .42, smoothstep(.10, -.10, p.y - uSoak)); float ao = mix(.35, 1., col4.a);
    vec3 L = (around(n) * air.x * 1.2 + (uLampC[0] * air.z + uLampC[1] * air.w) * .30 + uFill) * ao; for (int i = 0; i < 4; i++) { vec3 q = uLampP[i].xyz - p; float d = length(q), R = uLampP[i].w; if (d > R * 2.) continue; L += uLampC[i] * smoothstep(-.2, 1., dot(n, q / d)) / (1. + d * d * 1.6) * smoothstep(R * 2., R * .3, d) * (i < 2 ? min(1., (i == 0 ? air.z : air.w) * 3.) : 1.); } vL = L; vK = uKey * smoothstep(-.12, 1., dot(n, uKeyDir)) * smoothstep(0., .5, ao);
    vec4 mv = viewMatrix * vec4(p, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
const FRAG = `precision highp float; ${COMMON} varying vec3 vW, vN, vA, vL, vK; varying float vD, vRim;
${NETS}
#ifdef FOLDS
varying vec4 vO;
/* cloth: folds that fall from the shoulders and from the sash, no two alike */
float fold(vec3 o) { float a = atan(o.x, o.z), w = vnoise(vec2(a * 1.6 + 4., o.y * 1.3)) * 1.6; return vnoise(vec2(a * 4.2 + w, o.y * .9 + 3.)) * .66 + vnoise(vec2(a * 9. + w * 2., o.y * 1.9)) * .34; }
#endif
void main() { vec3 n = normalize(vN + vec3(0., 1e-5, 0.));
#ifdef FOLDS
    float shade = 1.; if (vO.w > .9 && vD < 14.) { float k = smoothstep(14., 7., vD), f = fold(vO.xyz); vec3 dx = dFdx(vW), dy = dFdy(vW), g0 = cross(dy, n), g1 = cross(n, dx); float det = dot(dx, g0); vec3 g = (g0 * dFdx(f) + g1 * dFdy(f)) * sign(det) / max(abs(det), 1e-7); g /= 1. + length(g) * .09; n = normalize(n - g * .055 * k); shade = mix(1., .74 + .46 * f, k); } if (!gl_FrontFacing) shade *= .55;
#endif
    vec3 L = vL
#ifdef FOLDS
        * shade
#endif
        + vK * keyShade(vW, n)
#ifdef FOLDS
        * (vO.w > .9 ? clamp(.5 + dot(n, uKeyDir) * .75, 0., 1.35) / max(.5 + dot(normalize(vN + vec3(0., 1e-5, 0.)), uKeyDir) * .75, .25) * shade : 1.)
#endif
        ; /* a low sun behind them finds every edge: hair, a shoulder, the rim of a sleeve */ { vec3 V = normalize(cameraPosition - vW); float s = max(dot(-V, uKeyDir), 0.), e = 1. - abs(dot(n, V)); if (s > .3) L += vRim * uKey * (e * e * e * 1.15 + .05) * smoothstep(.3, 1., s) * mix(.35, 1., keyShade(vW, n)); } float y = dot(L, vec3(.3, .55, .15)); L /= 1. + .16 * y; L += netsOn(vW, n); gl_FragColor = vec4(develop(max(haze(vA * L, vW, vD), 0.)), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain * (uMountRaw > .5 ? 0. : 1.); /* (light that isn't developed yet gets no grain: it would go below nothing) */ }`;
export async function loadCrowd(url, { max = 40, defines = {}, shadow = true, shod = false } = {}) {
    const b = await (await need(url)).arrayBuffer(), n = new DataView(b).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), arr = k => { const [o, len, ty] = meta.buf[k]; return new TYPES[ty](b, 8 + n + o, len); };
    const rows = new Float32Array(max * ROW * 4), tex = new THREE.DataTexture(rows, ROW, max, THREE.RGBAFormat, THREE.FloatType), rowsU = { value: tex }, all = [], g = new THREE.BufferGeometry(); tex.needsUpdate = true;
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, defines: { ...defines }, uniforms: { ...U, uRows: rowsU, uFaces: { value: 1.9 }, uSoak: { value: 0 }, uShod: { value: shod ? 1 : 0 }, /* (how much of the light from behind their skin takes: in an eye's hollow it looked like fire) */ uSkinRim: { value: meta.rim ?? 1 } } }), mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.visible = false; mesh.userData.noShadow = !shadow;
    if (shadow) mesh.userData.depth = new THREE.ShaderMaterial({ vertexShader: `uniform float uTime; ${MOVE} void main() { move(); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, fragmentShader: "void main() { gl_FragColor = vec4(1.); }", side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, uniforms: { uRows: rowsU, uTime: U.uTime } });
    // the dark under their feet: always there, or they float
    const q = new THREE.BufferGeometry(), Q = new Float32Array(max * 12), I = []; for (let i = 0; i < max; i++) { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z], j) => Q.set([x, i, z], (i * 4 + j) * 3)); I.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2); } q.setAttribute("position", new THREE.BufferAttribute(Q, 3)); q.setIndex(I);
    const dark = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: { uRows: rowsU }, vertexShader: `uniform highp sampler2D uRows; varying vec2 v; void main() { int i = int(position.y + .5); vec4 a = texelFetch(uRows, ivec2(0, i), 0), b = texelFetch(uRows, ivec2(1, i), 0); v = position.xz; gl_Position = projectionMatrix * viewMatrix * vec4(a.xyz + vec3(position.x, .012, position.z) * .52 * b.x, 1.); }`, fragmentShader: "precision highp float; varying vec2 v; void main() { float r = dot(v, v), k = .52 * exp(-r * 3.2) * smoothstep(1., .6, r); gl_FragColor = vec4(vec3(1. - k), 1.); }" })); dark.frustumCulled = false; dark.visible = false; dark.renderOrder = 2; dark.userData.noShadow = true;
    const col = (h, k = 1.7) => { const c = new THREE.Color(h), l = c.r * .3 + c.g * .59 + c.b * .11; return c.lerp(new THREE.Color(l, l, l), .12).multiplyScalar(k); };
    let dirty = false, turn = 0; const obj = new THREE.Group(); obj.add(mesh, dark);
    function build() {          // one shape for everybody who's here
        dirty = false; let nv = 0, nt = 0; for (const a of all) { nv += meta.kinds[a.kind].n; nt += meta.kinds[a.kind].t * 3; } const P = new Int16Array(nv * 4), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), M = new Uint8Array(nv * 4), W = new (all.length > 255 ? Uint16Array : Uint8Array)(nv), X = new (nv > 65535 ? Uint32Array : Uint16Array)(nt); let v = 0, t = 0;
        all.forEach((a, i) => { const k = a.kind, m = meta.kinds[k]; P.set(arr(k + "_p"), v * 4); N.set(arr(k + "_n"), v * 4); C.set(arr(k + "_c"), v * 4); M.set(arr(k + "_m"), v * 4); W.fill(i, v, v + m.n); const s = arr(k + "_i"); for (let j = 0; j < s.length; j++) X[t + j] = s[j] + v; v += m.n; t += s.length; a.i = i; a.air = false; });
        g.dispose(); for (const [k, A, s, no] of [["pos4", P, 4, false], ["nrm4", N, 4, true], ["col4", C, 4, true], ["mov4", M, 4, true], ["who", W, 1, false]]) g.setAttribute(k, new THREE.BufferAttribute(A, s, no)); g.setIndex(new THREE.BufferAttribute(X, 1)); g.attributes.position = g.attributes.pos4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3); mesh.visible = dark.visible = all.length > 0; q.setDrawRange(0, all.length * 6);
    }
    const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    class Figure {
        constructor(kind, o) { const s = this.s = o.seed ?? all.length * 3.7 + 1, m = meta.kinds[kind], pick = (a, k) => a[Math.floor(rnd(s + k) * a.length)], T = o.tints || {}; Object.assign(this, { kind, x: o.x || 0, y: o.y || 0, z: o.z || 0, ry: o.ry || 0, size: (o.size || 1) * (.95 + .09 * rnd(s + 5)), ph: rnd(s), amp: 0, sp: 0, lean: kind.startsWith("old") ? .10 : .02 * rnd(s + 6), hands: 0, wants: o.ry || 0, path: null, patch: !!o.patch, main: col(T.main || pick(m.main || meta.cloth || CLOTH, 1)), second: col(T.second || pick(m.second || meta.cloth || CLOTH, 2)), hair: col(T.hair || pick(meta.hair || HAIR, 3)), skin: col(T.skin || "#ffffff", 1).multiplyScalar(.84 + .24 * rnd(s + 4)) }); this.leg = m.hip * .01 * this.size; }
        /** along the points, on and on (loop: back to the first; there and back: loop "turn") */
        walk(path, { speed = 1.1, loop = false } = {}) { this.path = path; this.at = 0; this.speed = speed; this.loop = loop; return this; }
        stand({ face } = {}) { this.path = null; if (face !== undefined) this.wants = face; return this; }
        /** led: somebody else moves it (x, z, ry, sp); here only the legs go */
        step(dt) {
            if (this.led) { this.amp = Math.min(.44, .10 + this.sp * .27) * Math.min(1, this.sp * 5); if (this.amp > .01) this.ph = (this.ph + dt * this.sp / (4 * this.leg * Math.sin(this.amp))) % 1; return; }
            let want = 0; if (this.path) { const [tx, tz] = this.path[this.at], dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz); if (d < .25) { if (++this.at >= this.path.length) { if (this.loop === "turn") this.path = [...this.path].reverse(), this.at = 1; else if (this.loop) this.at = 0; else this.path = null; } } else { this.wants = Math.atan2(dx, dz); want = this.speed; } }
            let a = (this.wants - this.ry) % TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; this.ry += a * Math.min(1, dt * 4); if (Math.abs(a) > .9) want *= .35; this.sp += (want - this.sp) * Math.min(1, dt * 4); this.x += Math.sin(this.ry) * this.sp * dt; this.z += Math.cos(this.ry) * this.sp * dt;
            this.amp = Math.min(.44, .10 + this.sp * .27) * Math.min(1, this.sp * 5); if (this.amp > .01) this.ph = (this.ph + dt * this.sp / (4 * this.leg * Math.sin(this.amp))) % 1;
        }
        gone() { const i = all.indexOf(this); if (i >= 0) { all.splice(i, 1); dirty = true; } }
    }
    const _p = new THREE.Vector3();
    return { obj, all, mesh, kinds: Object.keys(meta.kinds), about: k => meta.kinds[k], /** how high somebody's shoulder is */ shoulder: k => meta.kinds[k].arm[1] * .01,
        /** where what somebody holds up is at this moment ([x, y, z] in his own measure): the same way his right arm goes in MOVE */
        held(a, [x, y, z], out) { const m = meta.kinds[a.kind], A = a.amp, S = Math.sin(a.ph * TAU), bend = (y0, z0, w) => { const c = Math.cos(w), s = Math.sin(w), d = y - y0, e = z - z0; y = d * c - e * s + y0; z = d * s + e * c + z0; }; bend(m.arm[1] * .01, -.01, -A * .75 * S - a.hands); bend(.9, 0, a.lean); x += S * A * .035; y += .015 * A - Math.abs(S) * A * .10; const c = Math.cos(a.ry), s = Math.sin(a.ry), k = a.size; return out.set(a.x + (x * c + z * s) * k, a.y + y * k, a.z + (z * c - x * s) * k); },
        clear() { all.length = 0; dirty = true; },
        add(kind, o = {}) { if (all.length >= max) return null; const f = new Figure(kind, o); all.push(f); dirty = true; return f; },
        /** here = the place whose air they stand in (its light) */
        update(dt, here) {
            if (dirty) build(); all.forEach((a, i) => { a.step(dt); const o = i * ROW * 4, m = meta.kinds[a.kind], R = rows; R.set([a.x, a.y, a.z, a.ry, a.size, a.ph, a.amp, a.lean, a.main.r, a.main.g, a.main.b, a.patch ? 1 : 0, a.second.r, a.second.g, a.second.b, 0, a.hair.r, a.hair.g, a.hair.b, 0, a.skin.r, a.skin.g, a.skin.b, a.hands], o); R[o + 28] = m.hip * .01; R[o + 29] = m.knee * .01; R[o + 30] = m.arm[1] * .01; if (!a.air) { a.air = [.85, .4, 0, 0]; if (here) this.breathe(a, here); } R.set(a.air, o + 24); });
            if (here && all.length) for (let k = 0; k < Math.min(4, all.length); k++) this.breathe(all[turn = (turn + 1) % all.length], here); if (all.length) tex.needsUpdate = true;
        },
        breathe(a, here) { _p.set(a.x, a.y + 1.1, a.z); const q = here.at(_p); a.air = [0, 0, 0, 0]; for (const e of q) { a.air[0] += e.x / 6; a.air[1] += e.y / 6; a.air[2] = Math.max(a.air[2], e.z); a.air[3] = Math.max(a.air[3], e.w); } },
        dispose() { g.dispose(); q.dispose(); mat.dispose(); dark.material.dispose(); mesh.userData.depth && mesh.userData.depth.dispose(); tex.dispose(); obj.removeFromParent(); } };
}
