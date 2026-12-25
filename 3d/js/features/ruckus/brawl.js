// features/ruckus — 🌪️ THE BAR BRAWL (the Thirsty Scholar, interiors/bar.js). It starts without her: two regulars, one round, whose turn it is.
// They go into a CLOUD — dust, stars, an arm, a shoe, a chicken — that rolls about the room and pulls the next one off his stool. She can
// PULL SOMEBODY OUT (✋), jump in (the item button: in she goes, out she flies), or stand by the wall with everybody's drinks. Then Big Schlomo
// has had enough: he picks the whole thing up and shakes it. Everybody sits down again. Nobody's hurt, no hearts; if she jumped in, Sol wants
// his glasses paid for. Nothing in here pays her. In a public room it starts on the room's shared beat: the same brawl on every screen near her.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input } from "../../input.js";
import { wallet } from "../../core/save.js";
import { RigBody } from "./body.js";
import { Tumble } from "./moves.js";
import { BRAWL, WEAPONS } from "./data.js";
import { bake } from "./food.js";
import { quietDay } from "./people.js";
import { soft } from "./engine.js";
import { snd } from "./sound.js";

const pick = l => l[Math.floor(Math.random() * l.length)], PALE = ["#E8DCC8", "#CFC2AC", "#FFF3D6"], STAR = ["#FFEE58", "#FFC107", "#FFFFFF"];
export const BR = { live: () => false, tell: () => { }, last: -1e9, n: 0 };
const NP = 22, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const G = {};
/** What sticks out of a cloud: a fist, a shoe, half a bar stool, and the chicken. */
function bits() {
    if (G.bits) return G.bits;
    const Cy = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), Sp = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const SKIN = [0.93, 0.74, 0.6], arm = c => bake([[Cy(0.07, 0.08, 0.5), c, 0, 0.25, 0], [Cy(0.075, 0.075, 0.05), [1, 1, 1], 0, 0.5, 0], [Sp(0.1), SKIN, 0, 0.6, 0, 1, 1, 0.9], [Sp(0.035, 6, 5), SKIN, 0.08, 0.57, 0.04]]);
    G.bits = [arm([1, 0.54, 0.4]), bake([[Cy(0.08, 0.09, 0.45), [0.2, 0.25, 0.3], 0, 0.22, 0], [Cy(0.07, 0.07, 0.07), [0.95, 0.3, 0.3], 0, 0.47, 0], [B(0.13, 0.12, 0.3), [0.12, 0.09, 0.08], 0, 0.55, 0.07], [B(0.14, 0.03, 0.31), [0.35, 0.2, 0.12], 0, 0.62, 0.07]]),
        bake([[Sp(0.17, 9, 7), [1, 0.85, 0.3], 0, 0.4, 0, 0.85, 1.3, 0.8], [Cy(0.05, 0.08, 0.3), [1, 0.85, 0.3], 0, 0.7, 0], [Sp(0.09), [1, 0.88, 0.36], 0, 0.88, 0], [new THREE.ConeGeometry(0.04, 0.12, 6), [1, 0.5, 0.1], 0, 0.88, 0.12, 1, 1, 1, 1.57], [Sp(0.05, 6, 5), [0.9, 0.12, 0.15], 0, 0.99, 0, 0.5, 1, 1.4], [Sp(0.018, 5, 4), [0.05, 0.05, 0.05], 0.05, 0.91, 0.07], [Sp(0.018, 5, 4), [0.05, 0.05, 0.05], -0.05, 0.91, 0.07]]),
        arm([0.3, 0.71, 0.67]), bake([[Cy(0.2, 0.2, 0.06, 12), [0.6, 0.15, 0.17], 0, 0.75, 0], [Cy(0.025, 0.025, 0.7, 6), [0.8, 0.8, 0.82], 0.11, 0.38, 0.08, 1, 1, 1, 0.1, 0, 0.12], [Cy(0.025, 0.025, 0.7, 6), [0.8, 0.8, 0.82], -0.11, 0.38, 0.08, 1, 1, 1, 0.1, 0, -0.12], [Cy(0.025, 0.025, 0.7, 6), [0.8, 0.8, 0.82], 0, 0.38, -0.12, 1, 1, 1, -0.15]])];
    return G.bits;
}
export function cloud(rt) {
    const g = new THREE.Group(); g.name = "ruckusCloud";
    const puffs = new THREE.InstancedMesh(rt.own(new THREE.IcosahedronGeometry(0.42, 2)), rt.own(new THREE.MeshLambertMaterial({ color: "#EADFCB", emissive: "#6b5d4a", emissiveIntensity: 0.55 })), NP); puffs.frustumCulled = false; g.add(puffs);
    const mat = rt.own(new THREE.MeshLambertMaterial({ vertexColors: true })), out = bits().map((geo, i) => { const m = new THREE.Mesh(geo, mat); m.userData = { t: -i * 0.23, a: i * 1.3, up: 0.5 }; g.add(m); return m; });
    rt.add(g); return { g, puffs, out, k: 0 };
}
const _c = new THREE.Vector3();
/** (a puff right in front of the lens makes way: she can be thrown out past the camera) */
const clear = (D, p) => { const c = ctx.camera.getWorldPosition(_c), d = Math.hypot(c.x - D.x - p.x, c.y - p.y, c.z - D.z - p.z); return Math.max(0.001, Math.min(1, (d - 0.9) / 1.1)); };
export function drawCloud(D, dt) {
    const c = D.c, t = D.t, R = 0.62 + 0.13 * D.inside.length; c.k += ((D.ph === "cloud" ? 1 : 0) - c.k) * Math.min(1, dt * 7);
    for (let i = 0; i < NP; i++) { const a = i * 2.399 + t * 2.1, u = (i + 0.5) / NP, r = Math.sqrt(1 - (1 - 1.5 * u) ** 2) || 0.2, j = 1 + 0.16 * Math.sin(t * 13 + i * 2.1); c.puffs.setMatrixAt(i, _m.compose(_p.set(Math.cos(a) * r * R, 0.3 + u * 1.35 * (0.8 + R * 0.25) + Math.sin(t * 9 + i) * 0.05, Math.sin(a) * r * R), _q.identity(), _s.setScalar(j * c.k * (0.8 + R * 0.35) * clear(D, _p)))); }
    c.puffs.instanceMatrix.needsUpdate = true; c.g.position.set(D.x, 0, D.z);
    for (const m of c.out) { const U = m.userData; U.t += dt * 1.9; if (U.t > 1) { U.t = -Math.random() * 0.25; U.a = Math.random() * 6.283; U.up = 0.35 + Math.random() * 1.0; } const k = U.t < 0 ? 0 : Math.sin(U.t * Math.PI), d = R * 0.55 + k * 0.62; m.position.set(Math.cos(U.a) * d, U.up + k * 0.1, Math.sin(U.a) * d); m.visible = k > 0.05 && c.k > 0.6 && clear(D, m.position) > 0.5; m.rotation.set(0, -U.a, -1.1 + Math.sin(t * 24 + U.a) * 0.3, "YXZ"); m.scale.setScalar(1.15); }
}
// ── people of a room, on loan ────────────────────────────────────────────
const inside = (rt, x, z, m = 0.35) => { const B = rt.bounds; return x > B.x0 + m && x < B.x1 - m && z > B.z0 + m && z < B.z1 - m; };
const hits = (rt, x, z, y) => !inside(rt, x, z) || (y < 0.9 && rt.cols.some(c => c.on && x > c.x0 - 0.15 && x < c.x1 + 0.15 && z > c.z0 - 0.15 && z < c.z1 + 0.15));
/** In they go: hidden (their arms are what sticks out). */
export function into(D, q) { D.inside.push(q); q.rkWas = { x: q.p.obj.position.x, y: q.p.obj.position.y, z: q.p.obj.position.z, ry: q.p.obj.rotation.y, collide: q.collide, sit: q.pose.sit }; q.stunt = true; q.collide = false; q.p.obj.visible = false; }
/** Out, over the tables, and back to their own stool on their own feet. */
export function fling(rt, D, q, hard = 0.7) {
    D.inside = D.inside.filter(o => o !== q); let best = 0, bs = -1; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + D.t; let f = 0; while (f < 3.6 && !hits(rt, D.x + Math.sin(a) * (f + 0.4), D.z + Math.cos(a) * (f + 0.4), 1)) f += 0.4; f += Math.random() * 0.5; if (f > bs) { bs = f; best = a; } }
    const o = q.p.obj; o.visible = true; o.position.set(D.x, 0, D.z); o.rotation.set(0, best + Math.PI, 0); launch(rt, D, q, q.p, Math.sin(best), Math.cos(best), hard);
}
export function launch(rt, D, q, person, dx, dz, power) {
    const b = new RigBody(person, null, 0), S = b.S; S.y = 0.4;
    b.say = t => rt.bubble(t, person.obj, 2.4);
    const tum = new Tumble(b, { dx, dz, power, W: WEAPONS.hands, calm: soft(), solid: (x, z, y) => hits(rt, x, z, y), on: ev => {
        const at = _p.set(S.x, Math.max(0.2, S.y + 0.4), S.z).clone();
        if (ev === "fly") snd("whistle", 0.6); else if (ev === "land" || ev === "splat") { snd(ev === "splat" ? "splat" : "land", power); rt.burst(at, PALE, 14, 1.8, 0.09); if (rt.data) rt.data.beatPulse = 1; } else if (ev === "bounce") snd("boing"); else if (ev === "down") { rt.burst(at.setY(0.9), STAR, 8, 0.8, 0.06); snd("tweet", 0); } else if (ev === "up") snd("pop");
    } });
    D.fly.push({ q, b, tum, back: 0 });
}
export function tickFlying(rt, D, dt) {
    for (let i = D.fly.length - 1; i >= 0; i--) {
        const f = D.fly[i], S = f.b.S, on = f.tum.update(dt) && f.tum.ph !== "done";
        if (on) { f.b.apply(dt); continue; }
        f.b.free(); D.fly.splice(i, 1);
        if (f.q) { f.q.home2 = { t: 0, x: S.x, z: S.z }; D.home.push(f.q); if (Math.random() < 0.7 && quiet(rt)) rt.bubble(pick(BRAWL.after), f.q.p.obj, 2.4); } else { D.her = null; rt.lock = false; rt.lulu.obj.position.y = 0; rt.bubble(pick(BRAWL.lulu), rt.lulu.obj, 2.6); }
    }
    for (let i = D.home.length - 1; i >= 0; i--) {          // (back to the stool, limping with dignity)
        const q = D.home[i], w = q.rkWas, H = q.home2, o = q.p.obj, dx = w.x - H.x, dz = w.z - H.z, d = Math.hypot(dx, dz); H.t += dt;
        if (d < 0.2 || H.t > 5) { restore(q); D.home.splice(i, 1); continue; }
        const s = Math.min(d, 1.9 * dt) / d; H.x += dx * s; H.z += dz * s; o.position.set(H.x, 0, H.z); q.p.face(w.x, w.z, dt, 9); q.p.update(dt, { walk: 1.9 });
    }
}
export function restore(q) { const w = q.rkWas, o = q.p.obj; if (!w) return; o.visible = true; o.position.set(w.x, w.y, w.z); o.rotation.set(0, w.ry, 0); o.scale.y = o.scale.x; q.collide = w.collide; q.stunt = false; q.rkWas = null; q.home2 = null; }
/** The end of it whatever happens (she leaves, the room goes). */
export function endBrawl(rt) { const D = rt.data.brawl; if (!D) return; for (const f of D.fly) { f.b.free(); if (!f.q) rt.lulu.obj.position.y = 0; } for (const q of [...D.inside, ...D.home, ...D.fly.map(f => f.q).filter(Boolean)]) restore(q); if (D.her) rt.lulu.obj.visible = true; rt.lock = false; rt.remove ? rt.remove(D.c.g) : D.c.g.parent && D.c.g.parent.remove(D.c.g); if (D.hot) rt.hots = rt.hots.filter(h => h !== D.hot); rt.data.brawl = null; BR.near = false; BR.tell("brawl", { what: "over", hers: D.hers, out: D.pulled }); }

// ── from the spark to the last stool ─────────────────────────────────────
const IDS = ["drunkA", "drunkB", "patron2", "patron3"];
export function startBrawl(rt, hers = false) {
    if (rt.data.brawl || !BR.live() || quietDay() || !rt.byId.drunkA || rt.mode || rt.busy) return false;
    const a = rt.byId.drunkA.p.obj.position, b = rt.byId.drunkB.p.obj.position, f = rt.spots.dancefloor || { x: 0, z: 0 };
    const D = rt.data.brawl = { t: 0, ph: "spark", inside: [], fly: [], home: [], x: f.x, z: f.z, hers, pulled: 0, next: 3.2, a, b, c: cloud(rt), snd: 0, wasDown: !!input.itemHeld };
    D.hot = rt.hot({ id: "brawl", x: f.x, z: f.z, r: 1.9, label: "🫴 PULL SOMEBODY OUT", action: r => pull(r) }); D.hot.enabled = () => rt.data.brawl === D && D.ph === "cloud" && D.inside.length > 0 && !D.her;
    BR.last = ctx.time; BR.n++; rt.bubble(BRAWL.spark[0], rt.byId.drunkA.p.obj, 1.6); BR.tell("brawl", { what: "start", hers }); return true;
}
/** Nobody's words are up: a line that is only color waits its turn (one at a time in a brawl; the shove itself doesn't wait). */
export const quiet = rt => !(rt.bubbles && rt.bubbles.list.some(b => b.t > 0.4));
/** ✋ An ankle, a good heave: one of them's out of it. */
function pull(rt) { const D = rt.data.brawl; if (!D || !D.inside.length || D.her) return; try { rt.lulu.act("give"); } catch (e) { /* */ } D.pulled++; const q = D.inside[Math.floor(Math.random() * D.inside.length)]; rt.bubble(pick(BRAWL.pull), rt.lulu.obj, 2); fling(rt, D, q, 0.55); if (D.inside.length < 2) D.end = Math.min(D.end, D.t + 1.2); }
/** 🥊 In she goes. */
function jumpIn(rt) { const D = rt.data.brawl, o = rt.lulu.obj; if (!D || D.her || D.ph !== "cloud") return; D.her = { t: 0 }; D.hers = true; rt.lock = true; o.visible = false; snd("sock", 0.9); rt.burst(_p.set(D.x, 1.2, D.z).clone(), STAR, 18, 2.6, 0.09); rt.bubble(pick(BRAWL.jump), D.c.g, 1.6); BR.tell("brawl", { what: "in" }); }
export function brawlTick(rt, dt) {
    const D = rt.data.brawl; if (!D) return; D.t += dt; const L = rt.lulu.obj, near = Math.hypot(L.position.x - D.x, L.position.z - D.z);
    if (D.ph === "spark") {
        const A = rt.byId.drunkA, B = rt.byId.drunkB;
        if (!D.s2 && D.t > 1.3) { D.s2 = true; rt.bubble(BRAWL.spark[1], B.p.obj, 1.5); } if (!D.s3 && D.t > 2.3) { D.s3 = true; snd("slap"); try { A.p.act("swat"); } catch (e) { /* */ } }
        A.p.face(D.b.x, D.b.z, dt, 8); B.p.face(D.a.x, D.a.z, dt, 8);
        if (D.t > 2.7) { into(D, A); into(D, B); D.ph = "cloud"; D.end = D.t + BRAWL.secs; D.next = D.t + 2.4; snd("crash"); rt.burst(_p.set(D.x, 1, D.z).clone(), PALE, 26, 3, 0.12); rt.bubble("KA-ZETZ!", D.c.g, 1.4, { yOff: 2.1, color: "#4A1512", bg: "#FFEE58" }); }
        D.c.g.visible = D.ph === "cloud"; return;
    }
    D.c.g.visible = D.c.k > 0.03 || D.ph === "cloud"; drawCloud(D, dt); tickFlying(rt, D, dt);
    if (D.ph !== "cloud") BR.near = false;
    if (D.ph === "cloud") {
        if ((D.snd -= dt) <= 0) { D.snd = 0.22 + Math.random() * 0.25; snd(pick(["sock", "slap", "knock", "boing", "squeak", "clang", "thud"]), 0.4); if (Math.random() < 0.6) rt.burst(_p.set(D.x + (Math.random() - 0.5), 1 + Math.random() * 0.6, D.z + (Math.random() - 0.5)).clone(), STAR, 4, 2.4, 0.08); }
        // it wanders about the floor, never over a table, never out of the room
        const a = Math.sin(D.t * 0.7) * 3 + D.t * 0.5, nx = D.x + Math.sin(a) * 0.75 * dt, nz = D.z + Math.cos(a) * 0.75 * dt; if (inside(rt, nx, nz, 1.3) && !rt.cols.some(c => c.on && nx > c.x0 - 0.9 && nx < c.x1 + 0.9 && nz > c.z0 - 0.9 && nz < c.z1 + 0.9)) { D.x = nx; D.z = nz; }
        D.hot.x = D.x; D.hot.z = D.z;
        if (D.t > D.next && D.t < D.end - 3) { D.next = D.t + 2.6; const q = IDS.map(i => rt.byId[i]).find(q => q && !q.stunt && !D.home.includes(q)); if (q) { if (quiet(rt)) rt.bubble(pick(BRAWL.join), q.p.obj.parent ? D.c.g : q.p.obj, 1.8, { yOff: 1.9 }); into(D, q); snd("whoosh", 0.8); } }
        // her: the item button (near it) = in · walking into it only bumps her off
        BR.near = near < 2.6 && !D.her; const P = input.itemHeld; if (P && !D.wasDown && near < 2.3 && !D.her && !rt.busy && !ctx.dialogOpen) jumpIn(rt); D.wasDown = !!P;
        if (!D.her && near < 1.15 && near > 0.01) { L.position.x += (L.position.x - D.x) / near * (1.15 - near); L.position.z += (L.position.z - D.z) / near * (1.15 - near); }
        if (D.her) { D.her.t += dt; L.position.x = D.x; L.position.z = D.z; if (D.her.t > 1.7 && !D.her.out) { D.her.out = true; L.visible = true; const B = rt.bounds, cx = (B.x0 + B.x1) / 2 - D.x, cz = (B.z0 + B.z1) / 2 - D.z, l = Math.hypot(cx, cz) || 1; launch(rt, D, null, rt.lulu, l > 0.3 ? cx / l : 0, l > 0.3 ? cz / l : 1, 0.62); } }
        // enough
        if (D.t > D.end && !D.s4 && !(D.her && !D.her.out)) { D.s4 = D.t; rt.bubble(BRAWL.schlomo[0], rt.byId.bouncer.p.obj, 2.2); snd("whistleFor"); }
        if (D.s4 && D.t > D.s4 + 1.5) { D.ph = "out"; D.s5 = D.t; const n = D.inside.slice(); n.forEach((q, i) => fling(rt, D, q, 0.6 + 0.1 * (i % 3))); rt.burst(_p.set(D.x, 1.2, D.z).clone(), PALE, 34, 3.6, 0.13); snd("smash"); rt.bubble(BRAWL.schlomo[1], rt.byId.bouncer.p.obj, 3); }
        return;
    }
    if (!D.fly.length && !D.home.length && D.t > D.s5 + 2.5) {
        const sol = rt.byId.bartender;
        if (D.hers) { const n = Math.min(BRAWL.bill, wallet.coins); if (n > 0) wallet.spend(n); rt.bubble(n > 0 ? pick(BRAWL.pay).replace("{n}", n) : BRAWL.broke, sol.p.obj, 3.4); }
        else if (D.pulled > 1) { rt.bubble(BRAWL.thanks, sol.p.obj, 3.4); try { if (ctx.react && ctx.react.did) ctx.react.did("ruckus:peace", { trusted: 1 }, [], "bar"); } catch (e) { /* */ } } else rt.bubble(BRAWL.again, rt.byId.drunkA.p.obj, 3);
        endBrawl(rt);
    }
}
/** bar.js: once, when the room is made. */
export function brawlRoom(rt) {
    for (const h of rt.hots) if (h.who && IDS.includes(h.who)) h.enabled = () => !rt.byId[h.who].stunt;          // (nobody to talk to: he's busy)
    rt.every(BRAWL.every[0], BRAWL.every[1], r => { if (Math.random() < BRAWL.odds) startBrawl(r); }, { first: 14 + Math.random() * 25 });
}
