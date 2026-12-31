// features/athome/tablefolk.js — EVERYBODY WHO HAS A NAME, ROUND ONE TABLE (chapter 7, 7.8 C "Is anybody using this?", docs/next/home/cold.md): twenty-two of them with their own faces, in ONE draw.
//     await needTablefolk();  const F = await tableFolk({ low, on })      (in small steps: `on()` is asked between two of them; false: nobody wants it any more, then it's null)
//     F.mesh: hangs in the room · F.put(who, x, z, ry, y = 0) · F.is(who, a, b = a, k = 0): between two of their pictures · F.goes(who, a, secs = 0.45): over to it, from wherever they are · F.hides(who, on) · F.meal(on): they eat, tell and laugh, each in their own time (whoever's been sent somewhere by goes() stays with that until F.lets(who)) · F.update(dt) · F.head(who, v) · F.palm(who, v): between their two hands · F.dispose()
//     pictures everybody has: eats · bite · tells · laughs · looks (their hands in peace, their head up) · dish (a plate in both hands before their chest) · left, right (the same, turned to whoever sits there); and what only some have: MORE
// How it's done: rooffolk.js. Each figure is read off once in its own poses (outfolk.js › reading) and the graphics card mixes two of the pictures. Here the room's own lamp falls on them, so they keep their normals. What's under the tablecloth isn't there at all, and on a weak phone the finest points fall together (thin).
// NOBODY STRETCHES AN ARM UP OR FORWARD: elbows bent, hands before their own chest or by their plate.
import * as THREE from "three";
import { CAST_, needUpstairs, hand, REST, SPOON, SIDE, forkG } from "../fivemin/upstairs.js";
import * as PP from "../fivemin/people.js";
import { Bag } from "../fivemin/guests.js";
import { marisol, readyMarisol } from "../fivemin/marisol.js";
import { couple, readyCouple } from "../fivemin/couple.js";
import { clockman, readyClockman } from "../fivemin/clockman.js";
import { HOW, TOP, stood, sat, DOWN } from "./fullroom.js";
import { reading } from "./outfolk.js";
const { sin, cos, PI, floor, min, max } = Math, cl = (x, a = 0, b = 1) => min(b, max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), SEAT = 0.46;
/** a small one sits on two cushions */
export const KID = 0.18;
export const needTablefolk = () => Promise.all([needUpstairs("bubbe", "zaidy", "adler", "kaminer", "nurse", "dina", "six", "bathrobe"), readyMarisol(), readyCouple(), readyClockman()]);
const passes = (i, style, wear) => { const p = PP.passer(i); p.def = { ...p.def, style: { ...p.def.style, ...style } }; if (p.soaked) p.soaked(false); return p.wear({ apron: false, laced: false, pumps: false, ...wear }); };
let two = null; const pair = who => { two = two || couple(); const f = two[who]; two[who] = null; if (!two.her && !two.him) two = null; f.obj.removeFromParent(); f.obj.position.set(0, 0, 0); f.obj.rotation.set(0, 0, 0); f.bend = null; return f; };
/** who they are, in what they have on this evening. (lineman: the first of the eight in 6.5, linefolk.js › EIGHT: he has all the time in the world) */
export const WHO7 = {
    marisol: () => marisol().guest(true), bubbe: () => PP.bubbe(), adler: () => PP.adler(), zaidy: () => PP.zaidy(), kaminer: () => PP.kaminer(), wife: () => pair("her"), husband: () => pair("him").wear({ cap: false, capoff: false }),
    fein: () => { const p = PP.guest(5, { a: "#00897B", hair: "#212121" }).wear({ collar: true, pearls: true }); p.looks(2); return p; }, nurse: () => PP.nurse().wear({ mask: false, bag: false }), clockman: () => { const m = clockman(); m.holds(null); return m; },
    lineman: () => passes(1, { a: "#7f9a76", d: "#6d6152", hair: "#9a8f84", skin: "#fbe2cf" }, { fedora: false }), dina: () => PP.dina().wear({ phone: false, dish: false, empty: false }),
    gus: () => CAST_.gus().wear({ duster: false }), tuba: () => passes(5, { a: "#8c2f3c", d: "#33415c", hair: "#3a2a20" }, { fedora: false }), winston: () => CAST_.winston().wear({ hat: false }), connie: () => CAST_.connie(), b1: () => passes(2, { d: "#4a5568", hair: "#6b3f24" }, { apron: false, beard: false }), peg: () => CAST_.peg(), b2: () => PP.guest(4, { a: "#3f8f7f", d: "#d8a04a", hair: "#8a7d72", skin: "#c9a084" }).wear({ pearls: false }),
    six: () => { const p = PP.six(); p.wear({ kippah: false }); p.takes(false); return p; }, robe: () => PP.bathrobe().wear({ kippah: false }),
};
const glad = { smile: 0.7, squint: 0.15, browL: 0.45, browR: 0.45 }, chews = { press: 0.4, smile: 0.45, squint: 0.55, browL: 0.3, browR: 0.3 }, laughs = { laugh: 0.9, smile: 0.5, squint: 0.4, browL: 0.6, browR: 0.6 }, tells = { open: 0.5, smile: 0.5, browL: 0.75, browR: 0.65 }, soft = { smile: 0.4, browL: 0.35, browR: 0.35 };
const dish = (k, y = 0.99) => ({ L: SIDE(k, 1, 0.125, y, 0.29), R: SIDE(k, -1, 0.125, y, 0.29) });
/** k: how tall, p: the figure */
const POSES = {
    eats: [k => ({ ...HOW.eats(k), spine: [0.09, 0, 0], head: [0.10, 0, 0.02] }), glad, 1],
    bite: [(k, p) => { const H = p.at0.head, y = H.y + (SEAT + 0.085) / k - p.at0.hips.y; return { spine: [0.10, 0, 0], head: [0.14, 0, 0], L: REST(k, 1), R: { ...SPOON(k, -1), h: [-0.085, y - 0.055, H.z + 0.235] } }; }, chews, 1],
    tells: [k => ({ chest: [0.06, 0.12, 0], head: [-0.03, 0.16, -0.04], R: REST(k, -1), L: hand(k, 1, [0.19, 0.99, 0.25], [1, -0.8, -0.3], [-0.25, 0.70, 0.55], [-0.55, 0.45, 0.6], { g: 0.35, ix: 0.2 }) }), tells, 1],
    laughs: [k => ({ spine: [-0.08, 0, 0], chest: [-0.08, 0, 0], head: [-0.12, -0.10, 0.06], L: REST(k, 1), R: REST(k, -1, 0.16) }), laughs, 1],
    looks: [k => ({ head: [-0.06, 0, 0], L: REST(k, 1), R: REST(k, -1, 0.16) }), soft, 0],
    dish: [k => ({ head: [0.04, 0, 0], ...dish(k) }), glad, 0],
    left: [k => ({ spine: [0.02, 0.16, 0], chest: [0.02, 0.34, 0], head: [-0.02, 0.30, 0.03], ...dish(k, 1.06) }), glad, 0],
    right: [k => ({ spine: [0.02, -0.16, 0], chest: [0.02, -0.34, 0], head: [-0.02, -0.30, -0.03], ...dish(k, 1.06) }), glad, 0],
};
/** hers only: her cheek on her arms, on the tablecloth */
const SLEEPS = [k => ({ hips: null, spine: [0.44, 0, 0], chest: [0.42, 0.06, 0], neck: [0.10, 0.18, 0], head: [0.16, 0.62, 0.42], L: hand(k, 1, [-0.05, TOP + 0.045 - KID, 0.32], [1, 0.1, 0.1], [-0.96, 0, 0.22], [0, -1, 0], { g: 0.25 }), R: hand(k, -1, [-0.04, TOP + 0.040 - KID, 0.40], [1, 0.1, 0.1], [-0.96, 0, 0.16], [0, -1, 0], { g: 0.25 }) }), { blink: 1, smile: 0.25, open: 0.10 }, 0];
/** he stands, and waits: a plate in his left hand; his right hand flat on the cloth · he looks at it · he takes the salad */
const LINE = {
    waits: [k => ({ L: SIDE(k, 1, 0.10, 0.96, 0.27), R: DOWN(k, -1), head: [-0.02, 0.05, 0.02] }), soft, 0], flat: [k => ({ spine: [0.10, 0, 0], chest: [0.06, 0, 0], head: [0.05, 0.05, 0], L: SIDE(k, 1, 0.10, 0.98, 0.27), R: hand(k, -1, [0.17, TOP + 0.045, 0.34], [1, -0.2, -0.5], [-0.20, -0.06, 0.95], [0, -1, 0], { g: 0.04 }) }), soft, 0],
    palm: [k => ({ spine: [0.03, 0, 0], head: [0.26, -0.14, 0.03], L: SIDE(k, 1, 0.10, 0.96, 0.27), R: hand(k, -1, [0.10, 1.10, 0.27], [1, -0.8, -0.2], [-0.45, 0.80, 0.25], [0.1, 0.25, -0.95], { g: 0.06 }) }), { wide: 0.35, browL: 0.85, browR: 0.6, press: 0.2 }, 0], takes: [k => ({ spine: [0.03, 0, 0], head: [0.02, 0, 0], L: SIDE(k, 1, 0.15, 0.98, 0.29), R: SIDE(k, -1, 0.15, 0.98, 0.29) }), { smile: 0.65, squint: 0.2, browL: 0.5, browR: 0.5 }, 0],
};
/** in the door, behind Ima: standing, each with something in both hands */
const COMES = [k => ({ ...stood, head: [-0.05, 0, 0.02], ...dish(k, 1.02) }), glad, 0, true], OWN = { dina: { sleeps: SLEEPS }, lineman: LINE, ...Object.fromEntries(["marisol", "fein", "gus", "connie", "winston", "peg", "husband"].map(n => [n, { comes: COMES }])) }, STANDS = new Set(["lineman"]);
/** the finest points fall together: one for each little box, color and side. body: so many of the points are the body, the rest is the face */
function thin(G, normal, frames, look, { body, cell, face, cut }) {
    const n = G.attributes.position.count, P = look, C = G.attributes.color, ix = G.index.array, rep = new Int32Array(n), at = new Map(), mid = [], q = x => floor(x * 7.99);
    for (let i = 0; i < n; i++) { const c = i < body ? cell : face; if (!c) { rep[i] = i; continue; } const s = i * 3, key = `${i < body}|${floor(P[s] / c)}|${floor(P[s + 1] / c)}|${floor(P[s + 2] / c)}|${q(min(1, C.getX(i)))}${q(min(1, C.getY(i)))}${q(min(1, C.getZ(i)))}|${normal[s] > 0 ? 1 : 0}${normal[s + 1] > 0 ? 1 : 0}${normal[s + 2] > 0 ? 1 : 0}`; let g = at.get(key); if (g === undefined) { g = mid.length; at.set(key, g); mid.push({ n: 0, x: 0, y: 0, z: 0, best: -1, d: 9 }); } rep[i] = -1 - g; const m = mid[g]; m.n++; m.x += P[s]; m.y += P[s + 1]; m.z += P[s + 2]; }
    for (let i = 0; i < n; i++) if (rep[i] < 0) { const m = mid[-1 - rep[i]], s = i * 3, d = Math.hypot(P[s] - m.x / m.n, P[s + 1] - m.y / m.n, P[s + 2] - m.z / m.n); if (d < m.d) { m.d = d; m.best = i; } } for (let i = 0; i < n; i++) if (rep[i] < 0) rep[i] = mid[-1 - rep[i]].best;
    const to = new Map(), out = [], seen = new Set(); for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [rep[ix[i]], rep[ix[i + 1]], rep[ix[i + 2]]]; if (a === b || b === c || a === c || max(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1]) < cut) continue; const lo = min(a, b, c), key = lo === a ? a * n * n + b * n + c : lo === b ? b * n * n + c * n + a : c * n * n + a * n + b; if (seen.has(key)) continue; seen.add(key); for (const v of [a, b, c]) { if (!to.has(v)) to.set(v, to.size); out.push(to.get(v)); } }
    const ids = [...to.keys()], pick = A => { const r = new Float32Array(ids.length * 3); ids.forEach((v, i) => { r[i * 3] = A[v * 3]; r[i * 3 + 1] = A[v * 3 + 1]; r[i * 3 + 2] = A[v * 3 + 2]; }); return r; }; return { n: ids.length, index: out, color: pick(C.array), normal: pick(normal), frames: frames.map(pick) };
}
const breath = () => new Promise(r => setTimeout(r, 0));
export async function tableFolk({ low = false, on = () => true, who = Object.keys(WHO7) } = {}) {
    const list = [], parts = []; let points = 0, texels = 0, tris = 0, last = performance.now(); const rest = async () => { if (performance.now() - last > 12) { await breath(); last = performance.now(); } return on(); }, fork = (() => { const b = new Bag(); forkG(b); return b.done("Fork"); })();
    for (const name of who) {
        const p = WHO7[name](), k = p.obj.scale.y, own = OWN[name] || {}, stands = STANDS.has(name), base = { spine: [0.05, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [-0.03, 0, 0], ...(stands ? stood : sat(k, p, SEAT)) }, looks = {}, poses = {}, forks = new Set(), some = name === "dina" ? own : stands ? own : { ...POSES, ...own };
        p.wear({}); for (const [n, [how, mood, f, up]] of Object.entries(some)) { const h = how(k, p); if (h.hips === null) delete h.hips; const P = poses["t_" + n] = { ...base, ...h }; if (up) { delete P.sit; delete P.hips; } looks[n] = { pose: "t_" + n, sit: !stands && !up, feel: mood }; if (f) forks.add(n); }
        p.def = { ...p.def, poses: { ...p.def.poses, ...poses } }; const H = p.B.propR, F = new THREE.Mesh(fork.geometry.clone(), fork.material); H.add(F); F.scale.setScalar(1 / k); F.rotation.set(-0.35, 0, 0); p.obj.updateMatrixWorld(true);
        const seen = m => new Set(m.geometry.index.array).size, body = seen(p.bodyMesh); let normal = null; const g = reading(p, G => { normal = G.attributes.normal.array.slice(); }, { name, along: F, yaw: 0, size: 1, mood: "calm", looks }); let r; do { r = g.next(); if (!await rest()) return null; } while (!r.done); r = r.value; F.geometry.dispose();
        /* (whoever has both hands full has no fork: it shrinks into their palm) */ const N = r.mesh.geometry.attributes.position.count, tip = N - fork.geometry.attributes.position.count, names = {}, frames = Object.entries(r.pics).map(([n, a], i) => { names[n] = i; if (!forks.has(n)) for (let j = tip; j < N; j++) for (let c = 0; c < 3; c++) a[j * 3 + c] = a[tip * 3 + c]; return a; });
        const T = thin(r.mesh.geometry, normal, frames, frames[0], { body, cell: low ? 0.024 : 0, face: low ? 0.0085 : 0, cut: stands ? -1 : 0.40 }); r.dispose(); const i = list.length; list.push({ name, k, n: T.n, base: texels, names, stands, x: 0, y: 0, z: 0, h: 0, off: false, a: 0, b: 0, m: 1, s: 0.45, then: null, held: false, beat: 2.6 + (i * 7 % 5) * 0.5, tris: T.index.length / 3 }); parts.push(T); points += T.n; texels += T.n * T.frames.length; tris += T.index.length / 3; if (!await rest()) return null;
    } fork.geometry.dispose();
    const W = 1024, H = Math.ceil(texels / W), data = new Uint16Array(W * H * 4), half = THREE.DataUtils.toHalfFloat, pos = new Float32Array(points * 3), col = new Float32Array(points * 3), nor = new Float32Array(points * 3), wh = new Float32Array(points * 3), index = []; { let o = 0, v = 0; parts.forEach((T, i) => { for (const a of T.frames) for (let j = 0; j < a.length; j += 3, o += 4) { data[o] = half(a[j]); data[o + 1] = half(a[j + 1]); data[o + 2] = half(a[j + 2]); } pos.set(T.frames[0], v * 3); col.set(T.color, v * 3); nor.set(T.normal, v * 3); for (let j = 0; j < T.n; j++) { wh[(v + j) * 3] = i; wh[(v + j) * 3 + 1] = j; wh[(v + j) * 3 + 2] = T.n; } for (const q of T.index) index.push(q + v); v += T.n; }); }
    const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType); tex.needsUpdate = true; const g = new THREE.BufferGeometry(); for (const [k, a] of [["position", pos], ["color", col], ["normal", nor], ["aWho", wh]]) g.setAttribute(k, new THREE.BufferAttribute(a, 3)); g.setIndex(index); parts.length = 0;
    const N = list.length, uAt = { value: list.map(() => new THREE.Matrix4().makeScale(0, 0, 0)) }, uMix = { value: list.map(() => new THREE.Vector4()) }, HEAD = `attribute vec3 aWho; uniform mat4 uAt[${N}]; uniform vec4 uMix[${N}]; uniform highp sampler2D uPics; vec3 pic(float f) { int i = int(f + 0.5); return texelFetch(uPics, ivec2(i % ${W}, i / ${W}), 0).xyz; }\n`, MOVE = "int who_ = int(aWho.x + 0.5); vec4 m_ = uMix[who_]; vec3 transformed = mix(pic(m_.w + m_.x * aWho.z + aWho.y), pic(m_.w + m_.y * aWho.z + aWho.y), m_.z); transformed = (uAt[who_] * vec4(transformed, 1.0)).xyz;", patch = s => { Object.assign(s.uniforms, { uAt, uMix, uPics: { value: tex } }); s.vertexShader = HEAD + s.vertexShader.replace("#include <beginnormal_vertex>", "vec3 objectNormal = mat3(uAt[int(aWho.x + 0.5)]) * normal;").replace("#include <begin_vertex>", MOVE); };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }), dark = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); mat.onBeforeCompile = dark.onBeforeCompile = patch; mat.customProgramCacheKey = dark.customProgramCacheKey = () => "tablefolk" + N; const mesh = new THREE.Mesh(g, mat); mesh.name = "TableFolk"; mesh.frustumCulled = false; mesh.customDepthMaterial = dark; mesh.castShadow = !low; mesh.receiveShadow = true;
    const by = Object.fromEntries(list.map(o => [o.name, o])), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), UPV = new THREE.Vector3(0, 1, 0), hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5; return s - floor(s); }; let t = 0, eats = false;
    const F = { mesh, list, by, points, tris, get(n) { const o = by[n]; if (!o) console.error("[story] nobody at this table is called", n); return o; },
        put(n, x, z, h, y = 0) { Object.assign(F.get(n), { x, z, h, y }); return F; }, hides(n, on_) { F.get(n).off = on_; return F; }, has: (n, a) => by[n] && by[n].names[a] !== undefined,
        is(n, a, b = a, k = 0) { const o = F.get(n); Object.assign(o, { a: o.names[a] ?? 0, b: o.names[b] ?? 0, m: k, s: 0, then: null }); return F; },
        goes(n, a, secs = 0.45, held = true) { const o = F.get(n), i = o.names[a]; if (i === undefined) { console.error("[story] no such picture:", n, a); return F; } o.held = held; if (o.m < 1 && o.s) { if (o.b === i) o.then = null; else o.then = [i, secs]; return F; } if (o.b === i && o.m >= 1) return F; if (o.m >= 1) o.a = o.b; o.b = i; o.m = 0; o.s = secs || 1e-3; return F; },
        lets(n) { F.get(n).held = false; return F; }, meal(on_) { eats = on_; return F; }, get eating() { return eats; },
        head: (n, v) => { const o = F.get(n); return v.set(o.x, o.y + (o.stands ? 1.52 : 1.24) * (o.name === "dina" ? 0.7 : 1), o.z); }, palm: (n, v, f = 0.29, y = 0.99) => { const o = F.get(n); return v.set(o.x + sin(o.h) * f, o.y + y, o.z + cos(o.h) * f); },
        update(dt) {
            t += dt; list.forEach((o, i) => { const M = uMix.value[i]; if (o.s) { o.m += dt / o.s; if (o.m >= 1) { o.m = 1; o.s = 0; if (o.then) { const [b, s] = o.then; o.then = null; o.a = o.b; o.b = b; o.m = 0; o.s = s; } } }
                if (eats && !o.held && !o.s && !o.stands && o.name !== "dina") { const n = floor((t + i * 1.7) / o.beat); if (n !== o.n_) { o.n_ = n; const h = hash(i * 7.3 + n), L = o.b === o.names.bite ? ["eats"] : ["bite", "eats", "bite", "tells", "laughs", "looks"]; F.goes(o.name, L[floor(h * L.length)], 0.5, false); } }
                M.set(o.a, o.b, ease(o.m), o.base); if (o.off) uAt.value[i].makeScale(0, 0, 0); else uAt.value[i].compose(P.set(o.x, o.y, o.z), Q.setFromAxisAngle(UPV, o.h), S); }); return F; },
        dispose() { mesh.removeFromParent(); g.dispose(); mat.dispose(); dark.dispose(); tex.dispose(); } }; return F.update(0);
}
