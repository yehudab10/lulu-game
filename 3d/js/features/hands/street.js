// features/hands/street.js — 🙌 five more moments, one for each way of holding on: 🛋️ the couch up the ramp (carry) · 🙃 the car on its roof (count) · 🥮 the runaway kugel cart that only
// goes left (hold) · 🪩 the dance floor off the truck (a chain) · 🥒 the giant pickle that's getting away (pull). Each in the kerb's own frame: z along the street, −x the sidewalk.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Parts, mats } from "../jerusalem/geo.js";
import { nearCarObject, dropCarObject } from "../town/carshape.js";
import { cartOf } from "../gone/carts.js";
import { addMoment, talker } from "./moments.js";
import { KINDS } from "./rules.js";

const ss = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const built = f => { const P = new Parts(), g = new THREE.Group(); f(P); P.build(g, mats()); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const free = g => { g.removeFromParent(); g.traverse(o => { if (o.isMesh && !o.userData.keep) o.geometry.dispose(); }); };
/** A flatbed at the kerb, its tail at z0: the bed at 0.85 m, low sides, a cab. */
const flatbed = (P, z0, cab, side) => {
    P.box(1.9, 0.14, 4.2, 0, 0.78, z0 + 2.1, "#8D6E63"); P.box(1.94, 0.2, 4.2, 0, 0.62, z0 + 2.1, "#37474F"); for (const x of [-0.93, 0.93]) { P.box(0.06, 0.34, 4.1, x, 1.02, z0 + 2.12, side); for (const z of [0.4, 1.7, 3.0]) P.box(0.09, 0.42, 0.09, x, 1.03, z0 + z, "#37474F"); }
    P.box(1.86, 1.05, 1.5, 0, 1.0, z0 + 5.05, cab); P.box(1.7, 0.62, 1.0, 0, 1.8, z0 + 4.85, cab); P.box(1.56, 0.46, 1.04, 0, 1.8, z0 + 4.86, "#263238"); P.box(1.74, 0.08, 1.06, 0, 2.14, z0 + 4.85, cab); P.box(1.7, 0.2, 0.1, 0, 0.62, z0 + 5.82, "#CFD8DC"); for (const x of [-0.66, 0.66]) P.box(0.26, 0.16, 0.05, x, 0.95, z0 + 5.81, "#FFF3C4", { look: "glow" });
    for (const x of [-0.86, 0.86]) for (const z of [0.95, 4.95]) { P.cyl(0.38, 0.38, 0.24, x, 0.38, z0 + z, "#1B1B1E", 14, { rz: Math.PI / 2 }); P.cyl(0.18, 0.18, 0.26, x, 0.38, z0 + z, "#B0BEC5", 10, { rz: Math.PI / 2 }); }
};

// ── 🛋️ the couch ──
addMoment({
    id: "couch", room: 7.4,
    build(M) {
        const g = built(P => { flatbed(P, -0.6, "#C62828", "#EF9A9A"); P.box(1.7, 0.07, 2.5, 0, 0.43, -1.78, "#A1887F", { rx: -0.345 }); for (let i = 0; i < 5; i++) P.box(1.7, 0.03, 0.05, 0, 0.13 + i * 0.165, -2.66 + i * 0.45, "#6D4C41", { rx: -0.345 }); });
        const c = built(P => { const A = "#F06292", B = "#EC407A"; P.box(0.95, 0.3, 2.1, 0, 0.24, 0, B); for (const z of [-0.47, 0.47]) P.box(0.72, 0.16, 0.9, 0.08, 0.46, z, A); P.box(0.26, 0.62, 2.1, -0.36, 0.6, 0, B); for (const z of [-0.96, 0.96]) { P.box(0.9, 0.34, 0.2, 0, 0.5, z, B); P.cyl(0.12, 0.12, 0.9, 0, 0.67, z, A, 10, { rz: Math.PI / 2 }); } for (let i = 0; i < 8; i++) P.sphere(0.05, 0.445, 0.5 + (i % 2) * 0.05 - 0.3, -0.85 + i * 0.24, i % 2 ? "#FFF59D" : "#FFFFFF", { seg: 6 }); for (const x of [-0.38, 0.38]) for (const z of [-0.9, 0.9]) P.box(0.08, 0.1, 0.08, x, 0.05, z, "#5D4037"); });
        g.add(c); for (const z of [0.4, 2.2, 4.4]) M.solid(0, z, 0.95, "car"); const up = z => (z < -3 ? 0 : z < -0.6 ? 0.85 * (z + 3) / 2.4 : 0.85), ZA = -5.2, ZB = 0.95, who = talker(M, M.person("npcMan", -2.4, -1.2, 1.7, { Shirt: "#FFB300", Pants: "#37474F" }), "couch"); let lift = 0, tx = 0, tz = 0; const lz = (x, z) => (x - M.x) * Math.sin(M.h) + (z - M.z) * Math.cos(M.h), lx = (x, z) => (x - M.x) * Math.cos(M.h) - (z - M.z) * Math.sin(M.h), unfloor = ctx.foot && ctx.foot.addFloor ? ctx.foot.addFloor((x, z) => { const a = lz(x, z); return a > -3 && a < 3.6 && Math.abs(lx(x, z)) < 0.95 ? up(a) : 0; }) : null;       // (she can walk up the ramp, and doesn't sink into it when she lets go)
        const put = (p, s) => { const z = mix(ZA, ZB, ss(p)); lift += (((s && s.n && !s.over ? 0.42 : 0)) - lift) * 0.12; tx += ((s ? s.tip.x : 0) - tx) * 0.12; tz += ((s ? s.tip.z : 0) - tz) * 0.12; const slope = Math.atan2(up(z + 0.8) - up(z - 0.8), 1.6); c.position.set(0, up(z) + lift + (slope > 0.01 ? 0.05 : 0), z); c.rotation.set(-slope + tz * 0.3, 0, -tx * 0.34); };
        put(0);
        return {
            group: g, rest: () => put(1), drop: () => { if (unfloor) unfloor(); free(g); },
            open: { kind: "carry", need: 27, label: "🛋️ HELP WITH THE COUCH", look: -1.25, at: p => { const z = mix(ZA, ZB, ss(p)), q = M.at(0, z); return { x: q.x, z: q.z, h: M.h }; }, floor: (x, z) => up(lz(x, z)),
                grips: [{ x: -0.36, z: -1.38, h: 0 }, { x: 0.36, z: -1.38, h: 0 }, { x: -0.36, z: 1.38, h: Math.PI }, { x: 0.36, z: 1.38, h: Math.PI }, { x: -0.78, z: 0, h: Math.PI / 2 }, { x: 0.78, z: 0, h: -Math.PI / 2 }], draw: s => put(s.p, s) },
            done: r => who.done(r), tick: dt => { who.tick(dt); if (M.done) put(M.h$ ? M.h$.shown : 1); },
        };
    },
});

// ── 🙃 the car on its roof ──
addMoment({
    id: "flipped",
    build(M) {
        const g = new THREE.Group(), roll = new THREE.Group(), car = nearCarObject("sedan", ["#2E7D32", "#F9A825", "#6A1B9A"][M.seed % 3], true); car.position.y = -0.72; roll.add(car); g.add(roll); const bits = built(P => { for (let i = 0; i < 6; i++) P.cone(0.05 + (i % 2) * 0.03, 0.1, 1.6 + (i % 3) * 0.3, 0.06, -1.6 + i * 0.6, i % 2 ? "#ECEFF1" : "#90A4AE", 4); P.cyl(0.3, 0.3, 0.05, 1.5, 0.04, 2.6, "#CFD8DC", 14); P.cyl(0.13, 0.13, 0.06, 1.5, 0.05, 2.6, "#90A4AE", 10); }); g.add(bits);
        const cols = [1.2, 0, -1.2].map(z => M.solid(0, z, 0.92, "car")); void cols; const who = talker(M, M.person("npcMan", -3.5, 2.7, 2.3, { Shirt: "#5C6BC0", Pants: "#263238", Hat: "#212121" }), "flipped"); let rock = 0;
        const put = (p, beat = 0) => { rock += (beat - rock) * 0.3; const a = p < 0.85 ? Math.PI - ss(p / 0.85) * 1.5 - rock * 0.1 * (1 - p) : mix(Math.PI - 1.5, 0, Math.pow((p - 0.85) / 0.15, 2)); roll.rotation.z = a; roll.position.set(0, Math.abs(Math.cos(a)) * 0.72 + Math.abs(Math.sin(a)) * 0.9 - 0.02, 0); };
        put(0);
        return {
            group: g, rest: () => put(1), drop: () => { dropCarObject(car); free(g); },
            open: { kind: "count", need: 24, label: "🙃 HELP TURN THE CAR OVER", word: "NOW!", look: -0.9, grips: [{ x: -1.36, z: 0, h: Math.PI / 2, high: 0.8 }, { x: -1.36, z: 0.85, h: Math.PI / 2, high: 0.8 }, { x: -1.36, z: -0.85, h: Math.PI / 2, high: 0.8 }, { x: -1.36, z: 1.7, h: Math.PI / 2, high: 0.8 }, { x: -1.36, z: -1.7, h: Math.PI / 2, high: 0.8 }], draw: s => put(s.p, s.beat) },
            done: r => who.done(r), tick: dt => who.tick(dt),
        };
    },
});

// ── 🥮 the kugel cart whose brake broke ──
addMoment({
    id: "kugel",
    build(M) {
        const g = new THREE.Group(), cart = cartOf("kugel"), CX = -2.55, W = 1.15; g.add(cart); const who = talker(M, M.person("npcMan", -3.6, -2.6, 0.5, { Shirt: "#FFFFFF", Pants: "#5D4037" }), "kugel");
        /** Round and round on the shared clock, smaller and smaller as it's held; it stops at the same place on every screen. */ const go = p => { const k = ss((p - 0.88) / 0.12), a = wrap(ctx.hands.clock() * W % (Math.PI * 2)) * (1 - k), r = mix(1.0, 0.12, ss(p)); return { lx: CX + Math.sin(a) * r, lz: Math.cos(a) * r, a: a + Math.PI / 2 }; };
        const put = (p, s) => { const q = go(p); cart.position.set(q.lx, 0, q.lz); cart.rotation.set(0, q.a, (1 - p) * 0.09 * (1 + 0.4 * Math.sin(ctx.time * 9)) + (s ? s.beat * 0.03 : 0)); }; put(M.done ? 1 : 0);
        return {
            group: g, rest: () => put(1), drop: () => free(g),
            open: { kind: "hold", need: 24, label: "🥮 CATCH THE KUGEL CART", word: "HOLD", look: false, reach: 2.6, at: p => { const q = go(p), w = M.at(q.lx, q.lz); return { x: w.x, z: w.z, h: M.h + q.a }; }, grips: [{ x: -0.4, z: -0.86, h: 0, high: 0.95 }, { x: 0.4, z: -0.86, h: 0, high: 0.95 }, { x: 1.2, z: -0.1, h: -1.2, high: 0.95 }, { x: -1.2, z: -0.1, h: 1.2, high: 0.95 }], draw: s => put(s.p, s) },
            done: r => who.done(r), tick: dt => who.tick(dt),
        };
    },
});

// ── 🪩 the dance floor ──
const N = 15, SIZE = 0.86, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1);
addMoment({
    id: "floor", room: 8.6,
    build(M) {
        const g = built(P => { flatbed(P, -1.4, "#1565C0", "#90CAF9"); for (const x of [-1.05, -4.0]) { P.cyl(0.03, 0.03, 1.9, x, 0.95, 3.2, "#B0BEC5", 8); } P.box(2.95, 0.5, 0.04, -2.52, 1.62, 3.2, "#FFF8E1"); for (let i = 0; i < 7; i++) P.sphere(0.07, -3.8 + i * 0.43, 2.0 + Math.sin(i * 0.9) * 0.05, 3.2, ["#F06292", "#FFD54F", "#4DB6AC"][i % 3], { look: "glow", seg: 7 }); }), geo = new THREE.BoxGeometry(SIZE - 0.02, 0.05, SIZE - 0.02), mat = new THREE.MeshStandardMaterial({ roughness: 0.45 }), im = new THREE.InstancedMesh(geo, mat, N), col = new THREE.Color();
        for (let i = 0; i < N; i++) im.setColorAt(i, col.set(i % 2 ? "#E8C48A" : "#8D5A34")); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); for (const z of [-0.4, 1.4, 3.4]) M.solid(0, z, 0.95, "car");
        const who = talker(M, M.person("npcMan", -3.9, -2.0, 1.4, { Shirt: "#212121", Pants: "#212121", Hat: "#212121" }), "floor"), LX = -1.75, ZT = -1.9, ZS = -6.7, GZ = i => -2.75 - i * 0.82; let lay = 0;
        const set = (i, x, y, z, ry = 0, rx = 0) => { _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, 0)), _one); im.setMatrixAt(i, _m); };
        const put = (p, s, dt = 0) => {
            if (M.done) lay = Math.min(1, lay + dt / 2.2); const over = Math.min(N, Math.floor(p * N + 1e-6)), busy = s && !s.over && s.hands.some(h => h.q >= 1) && over < N, gr = busy ? s.hands.map(h => h.grip).sort((a, b) => a - b) : [];
            for (let i = 0; i < N; i++) {
                if (i < over || M.done) { const k = ss(lay * 1.8 - i * 0.05), c = i % 3, r = Math.floor(i / 3); set(i, mix(-2.4, -1.62 - c * SIZE, k), mix(0.05 + i * 0.055, 0.075, k) + Math.sin(k * Math.PI) * 0.8, mix(ZS, 1.7 - r * SIZE, k), 0, Math.sin(k * Math.PI) * 1.2); }
                else if (i === over && busy) { const n = Math.max(KINDS.chain.min, gr.length), per = KINDS.chain.period, u = (s.t / per % n + n) % n, w = u > n - 0.5 ? u - n : u, pts = [ZT, ...gr.map(GZ), ZS], a = Math.max(0, Math.min(pts.length - 1, w + 1)), j = Math.min(pts.length - 2, Math.floor(a)), f = a - j; set(i, LX - 0.42, 1.02 + Math.sin(f * Math.PI) * 0.22, mix(pts[j], pts[j + 1], ss(f)), f * 1.57, 0.25); }
                else set(i, 0, 0.88 + (N - 1 - i) * 0.055, -0.75);
            } im.instanceMatrix.needsUpdate = true;
        }; put(0); if (M.done) lay = 1;
        return {
            group: g, rest: () => { lay = 1; put(1); }, drop: () => { im.userData.keep = true; free(g); geo.dispose(); mat.dispose(); im.dispose(); },
            open: { kind: "chain", need: 26, label: "🪩 HELP WITH THE DANCE FLOOR", look: 1.0, reach: 1.5, grips: Array.from({ length: 5 }, (_, i) => ({ x: LX + 0.42, z: GZ(i), h: -Math.PI / 2, high: 1 })), draw: (s, dt) => put(s.p, s, dt) },
            done: r => who.done(r), tick: dt => who.tick(dt), dance: { x: -2.48, z: 0 },
        };
    },
});

// ── 🥒 the giant pickle ──
addMoment({
    id: "pickle",
    build(M) {
        const g = new THREE.Group(), body = built(P => { const cap = (r, x, y, z, hex, sy = 1) => P.sphere(r, x, y, z, hex, { sy, seg: 14 }); P.cyl(0.86, 0.86, 3.0, 0, 0, 0, "#7CB342", 16, { rx: Math.PI / 2 }); cap(0.86, 0, 0, 1.5, "#7CB342"); cap(0.86, 0, 0, -1.5, "#7CB342"); for (let i = 0; i < 26; i++) { const a = i * 2.4, z = -1.9 + i * 0.15, r = Math.abs(z) > 1.5 ? Math.sqrt(Math.max(0.05, 0.74 - (Math.abs(z) - 1.5) ** 2)) : 0.86; P.sphere(0.1, Math.sin(a) * r, Math.cos(a) * r, z, "#558B2F", { seg: 6 }); } for (const x of [-0.3, 0.3]) { P.sphere(0.19, x, 0.24, 2.18, "#FFFFFF", { seg: 10 }); P.sphere(0.09, x, 0.24, 2.35, "#1B1B1E", { seg: 8 }); } P.cyl(0.3, 0.3, 0.06, 0, -0.16, 2.3, "#33691E", 14, { rx: Math.PI / 2, arc: Math.PI }); P.cyl(0.1, 0.16, 0.3, 0, 0, -2.45, "#33691E", 8, { rx: Math.PI / 2 }); });
        g.add(body); const CX = -1.6, G = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * Math.PI * 2 + 0.3; return { x: Math.sin(a) * 1.35, z: Math.cos(a) * 1.5, h: a + Math.PI, high: 1.45 }; }), rg = new THREE.CylinderGeometry(0.022, 0.022, 1, 5), rm = new THREE.MeshStandardMaterial({ color: "#F5E6C8", roughness: 0.9 }), ropes = G.map(() => { const m = new THREE.Mesh(rg, rm); g.add(m); return m; });
        const who = talker(M, M.person("npcMan", -3.9, -2.7, 0.8, { Shirt: "#8BC34A", Pants: "#33691E" }), "pickle"), UP = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(); let tug = 0;
        const put = (p, s) => { const t = ctx.hands.clock() % 6283, on = s ? s.hands : []; tug += ((s ? s.beat : 0) - tug) * 0.3; body.position.set(CX + Math.sin(t * 0.7) * 0.5 * (1 - p), mix(6.4, 2.45, ss(p)) + Math.sin(t * 1.1) * 0.25 * (1 - p) - tug * 0.18, Math.sin(t * 0.5) * 0.6 * (1 - p)); body.rotation.set(Math.sin(t * 0.9) * 0.16 * (1 - p) - (1 - p) * 0.22, Math.sin(t * 0.33) * 0.35 * (1 - p), Math.sin(t * 0.8) * 0.12 * (1 - p));
            ropes.forEach((m, i) => { const h = on.some(x => x.grip === i), r = G[i], l = Math.hypot(r.x, r.z); a.set(r.x / l * 0.7, -0.6, r.z * 0.8).applyEuler(body.rotation).add(body.position); if (h || p > 0.98) b.set(CX + r.x * (h ? 0.64 : 1.1), h ? 1.16 : 0.05, r.z * (h ? 0.68 : 1.1)); else { b.copy(a); b.x += Math.sin(t * 1.3 + i) * 0.25; b.z += Math.cos(t * 1.1 + i) * 0.25; b.y = Math.max(1.25, a.y - 5.0); } d.subVectors(a, b); const len = d.length() || 1; m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(UP, d.divideScalar(len)); }); };
        put(0);
        return {
            group: g, rest: () => put(1), drop: () => { for (const m of ropes) m.userData.keep = true; free(g); rg.dispose(); rm.dispose(); },
            open: { kind: "push", need: 25, label: "🥒 GRAB A ROPE", word: "PULL", how: "Pull when the ring closes", look: -0.9, at: () => { const q = M.at(CX, 0); return { x: q.x, z: q.z, h: M.h }; }, grips: G, draw: s => put(s.p, s) },
            done: r => who.done(r), tick: dt => { who.tick(dt); if (M.done && !(M.h$ && M.t < 3)) put(1); },
        };
    },
});
