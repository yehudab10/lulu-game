// features/careers/crows.js — 🐦‍⬛ CROWS ON HER BEDS (plan §6.10; the rule is farming.js › CROWS / crowBeds / crowsGo).
// While she's at Kugel Acres, a growing bed the crows picked today gets three of them: they flap down onto it, hop and
// peck. She walks up (within CROWS.scare m) → they scatter, cawing, up and away over the barn — nothing lost. She lets
// them be for CROWS.peckAfter s → they fly off with a beakful: one unit off that bed's harvest (at most two a planting,
// never the whole bed, never a dead crop). One flock at a time; the day's record is in her farm save, so a reload never
// brings the same visit back. Drawn here (body, head, beak, two wings that flap) as children of the farmer's group in
// the farm's live copy (farm metres), gone with it.
// Other players: not sent (her beds are hers; the crows are a moment of hers) — 0 messages.
import * as THREE from "three";
import { ctx, hook, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as FM from "./farming.js";
import { farmDebug } from "./farmwork.js";
import { now, live } from "./engine.js";

export const CW = { flock: null, mats: null, geo: null, t: 0, stats: { came: 0, scared: 0, pecked: 0 }, force: {} };
const W = farmDebug.W;
const sound = n => { try { if (ctx.usables && ctx.usables.sound) ctx.usables.sound(n); } catch (e) { /* */ } };

function parts() {
    if (CW.geo) return;
    CW.mats = { body: new THREE.MeshStandardMaterial({ color: "#1b1d24", roughness: 0.6 }), beak: new THREE.MeshStandardMaterial({ color: "#e0a030", roughness: 0.5 }), eye: new THREE.MeshBasicMaterial({ color: "#ffffff" }) };
    CW.geo = { body: new THREE.SphereGeometry(1, 10, 8), head: new THREE.SphereGeometry(1, 8, 6), beak: new THREE.ConeGeometry(0.035, 0.11, 6), wing: new THREE.BoxGeometry(0.2, 0.02, 0.13), tail: new THREE.BoxGeometry(0.09, 0.02, 0.14), eye: new THREE.SphereGeometry(0.014, 6, 4) };
    CW.geo.beak.rotateX(Math.PI / 2);
}
function crow() {
    parts();
    const g = new THREE.Group(); g.name = "Crow";
    const M = CW.mats, G = CW.geo;
    const body = new THREE.Mesh(G.body, M.body); body.scale.set(0.11, 0.1, 0.17); body.position.y = 0.13; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(G.head, M.body); head.scale.setScalar(0.07); head.position.set(0, 0.23, 0.14); g.add(head);
    const beak = new THREE.Mesh(G.beak, M.beak); beak.position.set(0, 0.22, 0.24); g.add(beak);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(G.eye, M.eye); e.position.set(s * 0.04, 0.245, 0.19); g.add(e); }
    const tail = new THREE.Mesh(G.tail, M.body); tail.position.set(0, 0.15, -0.2); tail.rotation.x = 0.3; g.add(tail);
    const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * 0.09, 0.17, 0); const m = new THREE.Mesh(G.wing, M.body); m.position.x = s * 0.1; w.add(m); g.add(w); return w; });
    g.scale.setScalar(1.8);          // (cartoon-big: a crow you can read from the path, over the leaves)
    g.userData = { wings, ph: Math.random() * 6 };
    return g;
}

/** Start a flock on bed i (farm metres: the bed's rectangle). */
function land(i) {
    const b = ctx.farm.plots()[i];
    if (!b || !W.G) return;
    const G = new THREE.Group(); G.name = "Crows";
    const birds = [];
    for (let k = 0; k < 3; k++) {
        const c = crow();
        const x = b.x0 + (b.x1 - b.x0) * (0.25 + 0.25 * k), z = b.z0 + (b.z1 - b.z0) * (0.3 + 0.4 * ((k * 7) % 3) / 2);
        c.userData.home = new THREE.Vector3(x, 0.05, z);
        c.userData.from = new THREE.Vector3(x + 6 - k * 3, 7 + k, z - 8);
        c.position.copy(c.userData.from);
        c.rotation.y = Math.atan2(x - c.userData.from.x, z - c.userData.from.z);
        G.add(c); birds.push(c);
    }
    W.G.add(G);
    CW.flock = { i, G, birds, phase: "in", t: 0, wait: 0, day: FM.dayNo(now()) };
    CW.stats.came++;
    sound("caw");
}
function leave(scared) {
    const f = CW.flock;
    if (!f || f.phase === "out") return;
    const k = FM.crowsGo(farmDebug.F(), f.i, f.day, scared);
    saveSoon();
    if (scared) CW.stats.scared++; else CW.stats.pecked++;
    emit("careers:farm", { a: scared ? "crows" : "pecked", bed: f.i, k });
    f.phase = "out"; f.t = 0;
    for (const c of f.birds) c.userData.to = new THREE.Vector3(c.position.x - 10 + Math.random() * 4, 9 + Math.random() * 3, c.position.z - 14);
    sound("caw");
}
function clear() { if (CW.flock) { CW.flock.G.removeFromParent(); CW.flock = null; } }

const ease = k => k * k * (3 - 2 * k);
hook("hud", dt => {
    CW.t += dt;
    const f = CW.flock;
    // (gone with the farm's copy, or she's no farmer here any more)
    if (f && (!W.G || f.G.parent !== W.G)) { CW.flock = null; }
    if (!W.G || !ctx.farm || !ctx.farm.plots || !live("farmx")) { if (CW.flock) clear(); return; }
    const n = farmDebug.myBeds();
    const me = ctx.foot && ctx.foot.active && ctx.foot.pos, at = ctx.farm.at(200);
    if (!CW.flock) {
        if (!n || !me || !at || ctx.state !== "footRun" || W.job || (CW.t | 0) % 3 !== 0) return;
        const due = CW.force.bed != null ? [CW.force.bed] : FM.crowBeds(farmDebug.F(), FM.dayNo(now()), n, farmDebug.rest);
        if (due.length) land(due[0]);
        return;
    }
    f.t += dt;
    const local = me && at ? at.toLocal(me.x, me.z) : null;
    for (const c of f.birds) {
        const u = c.userData, w = u.wings;
        if (f.phase === "in") {
            const k = ease(Math.min(1, f.t / 1.6));
            c.position.lerpVectors(u.from, u.home, k);
            const fl = Math.sin((CW.t + u.ph) * 22) * 0.9; w[0].rotation.z = fl; w[1].rotation.z = -fl;
        } else if (f.phase === "peck") {
            // hop, peck, look about
            const s = Math.sin((CW.t + u.ph) * 3);
            c.position.y = u.home.y + Math.max(0, Math.sin((CW.t + u.ph) * 5)) * 0.05;
            c.children[0].rotation.x = s > 0.6 ? 0.5 : 0;
            c.rotation.y += Math.sin((CW.t + u.ph) * 0.7) * dt;
            w[0].rotation.z = 0.15; w[1].rotation.z = -0.15;
        } else {
            const k = ease(Math.min(1, f.t / 1.8));
            if (!u.out0) u.out0 = c.position.clone();
            c.position.lerpVectors(u.out0, u.to, k);
            c.rotation.y = Math.atan2(u.to.x - u.out0.x, u.to.z - u.out0.z);
            const fl = Math.sin((CW.t + u.ph) * 26) * 1.0; w[0].rotation.z = fl; w[1].rotation.z = -fl;
        }
    }
    if (f.phase === "in" && f.t >= 1.6) { f.phase = "peck"; f.t = 0; }
    if (f.phase === "peck") {
        const b = ctx.farm.plots()[f.i];
        const cx = b ? (b.x0 + b.x1) / 2 : 0, cz = b ? (b.z0 + b.z1) / 2 : 0;
        const near = local && b ? Math.hypot(Math.max(b.x0, Math.min(b.x1, local.x)) - local.x, Math.max(b.z0, Math.min(b.z1, local.z)) - local.z) + 0 : 99;
        const close = local ? Math.min(near, Math.hypot(local.x - cx, local.z - cz)) : 99;
        if (close < FM.CROWS.scare) leave(true);
        else if (f.t >= FM.CROWS.peckAfter) leave(false);
    }
    if (f.phase === "out" && f.t >= 1.9) clear();
});

export const crowsDebug = { CW, land, leave, clear };
