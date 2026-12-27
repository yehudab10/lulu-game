// features/coney/gulls.js — 🕊️ the gulls (ci/coney): two instanced meshes (body + wings), a flock that stands on the rail, the
// sand and the pier, hops, turns its heads, lifts off when she runs at it — and works in teams: with food in her hand
// (stand.js › FOOD) one of them comes for it. Out of its line, a jump as it dives, or the stand's awning beats it.
// Its places + timing are seeded by the world clock, so a friend beside her sees the same birds; the dive is hers alone.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit } from "../../core/ctx.js";
import * as SFX from "../town/sfx.js";
import { tone } from "../interiors/fx.js";
import { WALK, PIER, plotOf, onSandLot } from "./layout.js";
import { addPiece, tier, herLocal } from "./index.js";
import { GULLS } from "./data.js";
import { FOOD, lose } from "./stand.js";
import { seeded } from "./kit.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
export const G = { list: [], body: null, wing: null, dive: null, next: 6, stole: 0, missed: 0, t: 0 };
const tint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute("uv"); const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
function shapes() {
    const p = [], add = (g, hex) => p.push(tint(g, hex));
    const b = new THREE.SphereGeometry(0.13, 9, 7); b.scale(0.85, 0.85, 1.75); b.translate(0, 0.27, 0); add(b, "#FAFAFA");
    const bk = new THREE.SphereGeometry(0.12, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2); bk.scale(0.88, 0.75, 1.75); bk.translate(0, 0.285, -0.03); add(bk, "#9FA9B0");
    const h = new THREE.SphereGeometry(0.082, 8, 6); h.translate(0, 0.43, 0.2); add(h, "#FFFFFF");
    const bl = new THREE.ConeGeometry(0.026, 0.13, 5); bl.rotateX(Math.PI / 2); bl.translate(0, 0.42, 0.33); add(bl, "#F9A825");
    for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(0.014, 5, 4); e.translate(s * 0.06, 0.45, 0.255); add(e, "#111111"); const l = new THREE.CylinderGeometry(0.01, 0.01, 0.17, 4); l.translate(s * 0.05, 0.085, 0); add(l, "#F9A825"); const f = new THREE.BoxGeometry(0.05, 0.012, 0.08); f.translate(s * 0.05, 0.006, 0.02); add(f, "#F9A825"); }
    const tl = new THREE.BoxGeometry(0.1, 0.02, 0.16); tl.translate(0, 0.28, -0.28); add(tl, "#37474F");
    const body = mergeGeometries(p); p.forEach(g => g.dispose());
    const w = []; const a = new THREE.BoxGeometry(0.34, 0.016, 0.17); a.translate(0.17, 0, 0); w.push(tint(a, "#A7B1B8")); const c = new THREE.BoxGeometry(0.22, 0.014, 0.12); c.translate(0.45, 0, -0.02); w.push(tint(c, "#ECEFF1")); const d = new THREE.BoxGeometry(0.1, 0.014, 0.08); d.translate(0.6, 0, -0.03); w.push(tint(d, "#263238"));
    const wing = mergeGeometries(w); w.forEach(g => g.dispose());
    return { body, wing };
}
/** Where bird i stands during its spell k (seeded). */
function perch(i, k) {
    const R = seeded(i * 7919 + k * 104729 + 13); R(); R();
    const u = R(), v = R(), r = R(), rot = R() * 6.28;
    if (r < 0.3) { let x = WALK.x0 + 20 + u * 260; if (WALK.steps.some(([a, b]) => x > a - 1.4 && x < b + 1.4)) x += 14; return { x, y: 1.1, z: WALK.rail, h: v < 0.5 ? 0 : Math.PI }; }
    if (r < 0.42) return { x: v < 0.5 ? PIER.x0 : PIER.x1, y: 1.12, z: 120 + u * 90, h: v < 0.25 ? 1.57 : -1.57 };
    if (r < 0.8) { const x = -110 + u * 190, z = 102 + v * 44; return { x, y: 0.05, z: onSandLot(x, z) ? 142.5 + v * 5 : z, h: rot }; }
    return { x: -70 + u * 130, y: 0.08, z: 80 + v * 13, h: rot };
}
const _o = new THREE.Object3D(), _m = new THREE.Matrix4(), _w = new THREE.Object3D();
function build(root) {
    const s = shapes(), n = GULLS.n[tier()] || 12, mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
    G.body = new THREE.InstancedMesh(s.body, mat, n); G.wing = new THREE.InstancedMesh(s.wing, mat, n * 2);
    for (const m of [G.body, G.wing]) { m.frustumCulled = false; m.name = "Coney_gulls"; root.add(m); } G.body.castShadow = tier() !== "low";
    G.list = Array.from({ length: n }, (_, i) => ({ i, k: -1, x: 0, y: 0, z: 0, h: 0, fly: 0, u: 1, sc: 0.95 + (i % 4) * 0.09, scare: 0, circ: i % 5 === 4 }));
    G.dive = null; G.next = 6;
}
const clockS = () => (ctx.worldClock && ctx.worldClock.now ? ctx.worldClock.now() : Date.now()) / 1000;      // (seconds: the world clock is in ms)
function tick(dt, t, p) {
    const now = clockS(), F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
    G.t = t;
    for (const b of G.list) {
        let flap = 0, tilt = 0;
        if (G.dive && G.dive.b === b) { flap = dive(b, dt, p, F); }
        else if (b.circ) {
            // (the ones that never come down: wide slow circles over the water's edge)
            const a = now * (0.16 + (b.i % 3) * 0.03) + b.i * 1.7, r = 16 + (b.i % 4) * 7, cx = -40 + (b.i % 6) * 26;
            b.x = cx + Math.cos(a) * r; b.z = 134 + Math.sin(a) * r * 0.7; b.y = 9 + (b.i % 3) * 3 + Math.sin(now * 0.5 + b.i) * 1.2; b.h = Math.atan2(-Math.sin(a), Math.cos(a) * 0.7); tilt = 0.35;
            flap = 0.1 + Math.max(0, Math.sin(now * 0.7 + b.i * 2)) * 0.75 * Math.sin(t * 11 + b.i);
        } else {
            const spell = 34 + (b.i % 7) * 6, k = Math.floor(now / spell + b.i * 0.37);
            if (k !== b.k) { b.from = b.k < 0 ? null : { x: b.x, y: b.y, z: b.z }; b.k = k; b.to = perch(b.i, k); b.u = b.from ? 0 : 1; if (!b.from) Object.assign(b, b.to); }
            const d = p ? Math.hypot(p.x - b.x, p.z - b.z) : 99;
            if (b.u >= 1 && d < GULLS.shy && F && F.vel && Math.hypot(F.vel.x, F.vel.z) > 1.2) { b.from = { x: b.x, y: b.y, z: b.z }; const an = Math.atan2(b.x - p.x, b.z - p.z) + (b.i % 3 - 1) * 0.6, r = 9 + b.i % 5; b.to = { x: Math.max(WALK.x0, Math.min(WALK.x1, b.x + Math.sin(an) * r)), y: 0.05, z: Math.max(99, Math.min(146, b.z + Math.abs(Math.cos(an)) * r + 4)), h: an }; b.u = 0; if (t > (G.cawT || 0)) { G.cawT = t + 1.5; caw(d); } }
            if (b.u < 1) {
                const L = Math.max(3, Math.hypot(b.to.x - b.from.x, b.to.z - b.from.z)); b.u = Math.min(1, b.u + dt * 7 / L);
                const e = b.u * b.u * (3 - 2 * b.u), up = Math.sin(b.u * Math.PI) * Math.min(6, L * 0.25 + 0.6);
                b.x = b.from.x + (b.to.x - b.from.x) * e; b.z = b.from.z + (b.to.z - b.from.z) * e; b.y = b.from.y + (b.to.y - b.from.y) * e + up;
                b.h = b.u < 0.92 ? Math.atan2(b.to.x - b.from.x, b.to.z - b.from.z) : b.to.h; flap = Math.sin(t * 17 + b.i) * 0.95; tilt = 0.02;
            } else { const q = Math.sin(now * 1.3 + b.i * 9); b.h = b.to.h + Math.sin(now * 0.4 + b.i * 5) * 0.5; b.y = b.to.y + (q > 0.985 ? 0.09 : 0); flap = null; tilt = Math.sin(now * 0.9 + b.i * 3) > 0.8 ? -0.35 : 0; }
        }
        _o.position.set(b.x, b.y, b.z); _o.rotation.set(tilt < 0 ? 0.55 : 0, b.h, tilt > 0.1 ? tilt : 0, "YXZ"); _o.scale.setScalar(b.sc * 1.25); _o.updateMatrix(); G.body.setMatrixAt(b.i, _o.matrix);
        for (const s of [0, 1]) {
            _w.position.set((s ? -1 : 1) * 0.07, 0.32, 0.02); _w.rotation.set(0, s ? Math.PI : 0, 0);
            // (folded along the body when it stands; beating when it flies)
            if (flap === null) { _w.scale.set(0.5, 1, 0.9); _w.rotation.y = s ? Math.PI / 2 + 0.12 : Math.PI / 2 - 0.12; _w.position.set((s ? -1 : 1) * 0.105, 0.3, 0.08); }
            else { _w.scale.set(1, 1, s ? -1 : 1); _w.scale.z = 1; _w.rotation.z = flap; }
            _w.updateMatrix(); _m.multiplyMatrices(_o.matrix, _w.matrix); G.wing.setMatrixAt(b.i * 2 + s, _m);
        }
    }
    G.body.instanceMatrix.needsUpdate = G.wing.instanceMatrix.needsUpdate = true;
    // food in her hand: after a while, one of them goes for it
    if (!G.dive && p && FOOD.gull && FOOD.kind && ctx.state === "footRun") {
        G.next -= dt;
        const H = plotOf("hotdogs"), safe = Math.abs(p.x - H.x) < H.w / 2 + 1 && p.z < H.z + H.d / 2 + 2.6;          // (under the awning)
        if (G.next <= 0 && !safe) { const b = G.list.filter(q => !q.circ).sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z))[1] || G.list[0]; G.dive = { b, t: 0, from: { x: b.x, y: b.y, z: b.z }, phase: "up", hit: false }; caw(4); }
    } else if (!FOOD.kind) G.next = GULLS.swoop[0] + Math.random() * (GULLS.swoop[1] - GULLS.swoop[0]);
}
function caw(d) { const v = Math.max(0, 0.06 * (1 - d / 40)); if (!v) return; tone(1150, 0.16, "sawtooth", v, 760); setTimeout(() => tone(1220, 0.2, "sawtooth", v * 0.9, 700), 190); }
/** One dive: up AHEAD of her, in the player's view, a beat (a cry: the warning), down at her hand, away. */
function dive(b, dt, p, F) {
    const D = G.dive; D.t += dt;
    if (!p || !F) { G.dive = null; b.k = -1; return 0; }
    const fly = Math.sin(G.t * 18) * 0.9;
    if (D.phase === "up") {
        const u = Math.min(1, D.t / 1.5), yw = F.camYaw || 0, tx = p.x + Math.sin(yw + 0.3) * 7, tz = p.z + Math.cos(yw + 0.3) * 7; b.x = D.from.x + (tx - D.from.x) * u; b.z = D.from.z + (tz - D.from.z) * u; b.y = D.from.y + (4.6 - D.from.y) * Math.sin(u * Math.PI / 2); b.h = Math.atan2(p.x - b.x, p.z - b.z);
        if (u >= 1) { D.phase = "down"; D.t = 0; D.from = { x: b.x, y: b.y, z: b.z }; D.aim = { x: p.x + (F.vel ? F.vel.x * 0.35 : 0), z: p.z + (F.vel ? F.vel.z * 0.35 : 0) }; caw(2); }
        return fly;
    }
    if (D.phase === "down") {
        const u = Math.min(1, D.t / 0.85), e = u * u; b.x = D.from.x + (D.aim.x - D.from.x) * e; b.z = D.from.z + (D.aim.z - D.from.z) * e; b.y = D.from.y + (0.85 - D.from.y) * e; b.h = Math.atan2(D.aim.x - D.from.x, D.aim.z - D.from.z);
        if (u >= 1) {
            const got = Math.hypot(p.x - b.x, p.z - b.z) < GULLS.win + 0.35 && !F.air && FOOD.kind;
            const L = F.lulu && F.lulu.obj;
            if (got) { G.stole++; D.has = lose("gull"); if (L) ctx.foot.say(L, pick(GULLS.stole), 2.6); emit("coney:gull", { got: true }); }
            else { G.missed++; if (L && FOOD.kind) ctx.foot.say(L, pick(GULLS.missed), 2.2); emit("coney:gull", { got: false }); G.next = GULLS.swoop[1] * 1.6; }
            D.phase = "off"; D.t = 0; D.from = { x: b.x, y: b.y, z: b.z }; D.to = { x: b.x - 14, y: 9, z: Math.max(120, b.z + 22) }; caw(3);
        }
        return 0.5;
    }
    const u = Math.min(1, D.t / 2.6); b.x = D.from.x + (D.to.x - D.from.x) * u; b.z = D.from.z + (D.to.z - D.from.z) * u; b.y = D.from.y + (D.to.y - D.from.y) * u; b.h = Math.atan2(D.to.x - D.from.x, D.to.z - D.from.z);
    if (D.has) D.has.position.set(b.x, b.y + 0.05, b.z);
    if (u >= 1) { if (D.has) { D.has.removeFromParent(); D.has = null; } G.dive = null; b.k = -2; b.from = null; b.to = perch(b.i, 0); b.u = 0; b.from = { x: b.x, y: b.y, z: b.z }; b.k = Math.floor(clockS() / (34 + (b.i % 7) * 6) + b.i * 0.37); }
    return fly;
}
addPiece("gulls", root => { build(root); return { tick, dispose() { G.list = []; G.body = G.wing = null; G.dive = null; } }; });
ctx.coney.debug.gulls = G;
