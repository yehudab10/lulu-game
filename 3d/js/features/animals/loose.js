// features/animals/loose.js — 🐑🐄 THEY GOT OUT. Two kinds, both on the world clock (the same animals, the same street, for everybody):
//   THE HERD  in a town: three sheep standing in the road and three hens on the sidewalk, Zalmen's wagon at the kerb with its ramp down. They go away
//             from whoever comes at them (herding.js), so she walks them up the ramp, alone or with whoever is there.
//   THE COW   on the highway near the farm: Big Shprintza stands in a lane and the traffic behind her waits. She can't be pushed. Grass, though.
// WHO MOVES WHOM: each animal is moved by the screen of the player nearest to it and rides on that player's own update (`az`, ≤ 5 of them, 0 extra
// messages); everybody else's screen follows. Who is up in the wagon = one room note a change (≤ 7 a time out), so a latecomer sees it too.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { LAP, LANES_OURS } from "../../world.js";
import * as A from "../../audio.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { saveSoon } from "../../core/save.js";
import { makeAnimal } from "../pets/rig.js";
import { useAt } from "../useit/index.js";
import { isRest } from "../farm/live.js";
import { voice } from "../farm/voices.js";
import { floater } from "../foot/bubbles.js";
import { kerbAt } from "../places/out.js";
import { kerbClear } from "../careers/scene.js";
import { blockers, governTraffic } from "../roadevents/common.js";
import { HZ } from "./hazards.js";
import { wish, owns, bits, H } from "./herding.js";
import { makeWagon, GATE, place, BED } from "./wagon.js";
import { LOOSE, LL, STRAY } from "./data.js";
import * as PAPER from "./paper.js";
import { herSay } from "./mind.js";
import { clockS, h01 } from "./clock.js";

const pickOf = a => a[Math.floor(Math.random() * a.length)], TAU = Math.PI * 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const LS = { G: null, force: null, mask: new Map(), done: new Set(), grass: 0, log: [], store: null, wire: null, t: 0 };
const note = (ev, o = {}) => { LS.log.push(Object.assign({ ev }, o)); if (LS.log.length > 60) LS.log.shift(); };
const MEMBERS = { herd: [["sheep", "", "shayna"], ["sheep", "", "pupik"], ["sheep", "", "zissel"], ["chicken", "white", "lokshen"], ["chicken", "red", "rugelach"], ["chicken", "speck", "farfel"]], cow: [["cow", "", "shprintza"]] };
const VOICE = { sheep: "baa", chicken: "cluck", cow: "moo" }, SIZE = { sheep: 1.2, chicken: 1.5, cow: 1.1 }, RAD = { sheep: 0.55, chicken: 0.3, cow: 1.35 };

/** What is out right now (pure in the clock): { key, kind, seed } | null. town = her town's id, "" = the highway. */
export function outNow(T = clockS(), town = "") {
    const C = town ? LOOSE.herd : LOOSE.cow; if (town && !STRAY.towns.includes(town)) return null;
    const off = town ? town.length * 97 : 300, k = Math.floor((T + off) / C.every); if (T + off - k * C.every > C.live) return null;
    return { key: `${town || "hw"}:${k}`, kind: town ? "herd" : "cow", seed: k * 7 + town.length };
}
export const isOut = id => !!(LS.G && LS.G.mem.some(m => m.id === id));

// ── building the scene ──
/** Where the wagon stands + where they got to: { x, z, h (wagon), home, at: [[x, z, h]…] } | null. */
function layHerd(o) {
    const ps = PAPER.posters(); if (!ps.length || !ctx.world.road) return null; const p = ps[Math.floor(h01(o.seed, 3) * ps.length)], rd = ctx.world.road;
    for (const along of [0, 4, -4, 8, -8, 12, -12, 16, -16, 20, -20, 24, -24]) {
        const k = kerbAt({ x: p.x, z: p.z }, along); if (!kerbClear(k, k.h) || !kerbClear({ x: k.x - Math.sin(k.h) * 3.4, z: k.z - Math.cos(k.h) * 3.4 }, k.h)) continue;
        const sd = Math.sign(k.d) || 1, back = sd > 0 ? -1 : 1, at = [], q = {};      // (they're behind the wagon: the ramp is on their side)
        const spot = (a, d, i) => { rd.point(k.s + back * a, d, q); at.push([q.x, q.z, h01(o.seed, 20 + i) * TAU]); };
        for (let i = 0; i < 3; i++) spot(11 + h01(o.seed, 5 + i) * 2 + i * 1.5, sd * (1.5 + (i % 2) * 1.6), i);
        for (let i = 3; i < 6; i++) spot(9 + (i - 3) * 1.4 + h01(o.seed, 5 + i), sd * (Math.abs(k.d) + 3 + (i % 2) * 0.8), i);
        return { x: k.x, z: k.z, h: k.h, at };
    }
    return null;
}
function layCow(o, her) {
    const m = LOOSE.cow.lap[Math.floor(h01(o.seed, 1) * LOOSE.cow.lap.length)], n = Math.round((her - m) / LAP), s = n * LAP + m, rd = ctx.world.highway || ctx.world.road, a = {}, b = {}; if (s < 60) return null;
    const lane = LANES_OURS[h01(o.seed, 2) < 0.5 ? 0 : 1]; rd.point(s, lane, a); rd.point(s + 13, 10.4, b);
    return { x: b.x, z: b.z, h: b.h, at: [[a.x, a.z, a.h + 1.45]], s, lane, tuft: [-5, -1.5, 3].map((u, i) => { const q = rd.point(s + u, 9.6 + (i % 2) * 1.1, {}); return { x: q.x, z: q.z, h: 1 }; }) };
}
export const layFor = o => (o.kind === "herd" ? layHerd(o) : layCow(o, ctx.car.s));
function build(o, L) {
    const G = LS.G = Object.assign({ key: o.key, kind: o.kind, mask: LS.mask.get(o.key) | 0, mem: [], t: 0, live: false, sayT: 0, greeted: false, bounce: 0 }, L);
    G.fx = Math.sin(L.h); G.fz = Math.cos(L.h); G.gate = local(G, GATE.x, GATE.z); G.home = { x: L.at[0][0], z: L.at[0][1] };
    G.wagon = makeWagon(); G.wagon.group.position.set(L.x, 0, L.z); G.wagon.group.rotation.y = L.h; ctx.scene.add(G.wagon.group);
    const low = ctx.gfx && ctx.gfx.tier === "low";
    MEMBERS[o.kind].forEach(([sp, look, id], i) => {
        const m = { i, sp, id, x: L.at[i][0], z: L.at[i][1], h: L.at[i][2], y: 0, v: 0, up: !!(G.mask & (1 << i)), ramp: 0, clip: "", clipT: 0, have: false, r: RAD[sp], vT: 4 + i * 2 };
        m.a = makeAnimal(sp, { look, scale: SIZE[sp], tier: sp === "chicken" || low ? "low" : undefined }); m.a.group.name = "Loose_" + id; ctx.scene.add(m.a.group);
        if (m.up) seat(G, m); G.mem.push(m);
    });
    if (G.kind === "cow") { G.block = { s: L.s, d0: L.lane, d1: L.lane, dir: 1, reach: 60, active: () => !G.mem[0].up }; blockers.add(G.block); G.tufts = tufts(L.tuft); }
    note("out", { key: G.key }); emit("animals:out", { kind: G.kind });
}
const local = (G, x, z) => ({ x: G.x + x * Math.cos(G.h) + z * G.fx, z: G.z - x * Math.sin(G.h) + z * G.fz });
function seat(G, m) { const p = G.kind === "cow" ? { x: 0, z: -0.1 } : place(m.i), w = local(G, p.x, p.z); m.x = w.x; m.z = w.z; m.y = BED.y; m.h = G.h + (G.kind === "cow" ? 0 : m.i % 2 ? -0.7 : 0.7); }
let TG = null, TM = null;
function tufts(list) {
    if (!TG) { const v = []; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.05 + (i % 5) * 0.045, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.4 + (i % 4) * 0.1, w = 0.035; v.push(x - w, 0, z, x + w, 0, z, x * 2.1, h, z * 2.1, x, 0, z + w, x, 0, z - w, x * 2.1, h, z * 2.1); } TG = new THREE.BufferGeometry(); TG.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); TG.computeVertexNormals(); TM = new THREE.MeshLambertMaterial({ color: 0x7CC142, emissive: 0x3E7A1E, emissiveIntensity: 0.5, side: THREE.DoubleSide }); }
    const g = new THREE.Group(); g.name = "CowGrass"; for (const t of list) { const m = new THREE.Mesh(TG, TM); m.position.set(t.x, 0, t.z); m.scale.setScalar(1.5); g.add(m); } ctx.scene.add(g); return g;
}
export function drop() {
    const G = LS.G; if (!G) return; LS.G = null; LS.wire = null; setGrass(false);
    for (const m of G.mem) m.a.dispose(); G.wagon.dispose(); if (G.block) blockers.delete(G.block); if (G.tufts) G.tufts.removeFromParent();
    if (G.man) G.man.obj.removeFromParent(); note("gone", { key: G.key });
}
on("run:start", drop); on("title", drop);

// ── the grass in her hand ──
let sprig = null;
function setGrass(v) {
    LS.grass = v ? 26 : 0; if (sprig) { sprig.removeFromParent(); sprig = null; }
    if (v && ctx.foot && ctx.foot.obj) { const arm = ctx.foot.obj.getObjectByName("Arm_R"); if (arm) { sprig = new THREE.Mesh(TG, TM); sprig.scale.setScalar(0.9); sprig.position.set(0, -0.5, 0.12); arm.add(sprig); } }
}

// (nothing grows or gets built where the wagon and her grass are: the same three spots on every lap)
on("boot", () => { const w = ctx.world; if (!(ctx.animals && ctx.animals.debug.SWITCH.on) || !w || !w.reserve) return; for (let n = 0; n * LAP < 200000; n++) for (const m of LOOSE.cow.lap) w.reserve(n * LAP + m - 9, n * LAP + m + 19, 1, 7.5, 14.5); });

// ── every frame ──
const PL = [];
function players() {
    PL.length = 0; const F = ctx.foot, foot = ctx.state === "footRun" && F.pos;
    const me = foot ? { x: F.pos.x, z: F.pos.z, speed: F.vel ? Math.hypot(F.vel.x, F.vel.z) : 0, car: false, grass: LS.grass > 0, me: true } : ctx.state === "playing" && ctx.car ? { x: ctx.car.pos.x, z: ctx.car.pos.z, speed: Math.abs(ctx.car.vF || 0), car: true, me: true } : null;
    if (me) PL.push(me);
    const ps = ctx.mp && ctx.mp._debug && ctx.mp._debug.peers; if (ps) for (const k in ps) { const p = ps[k]; if (p && p.onScreen && Number.isFinite(p.drawnX)) PL.push({ x: p.drawnX, z: p.drawnZ, speed: p.drawnMps || 0, car: p.m === 0, az: p.az || null }); }
    return me;
}
/** What the other players say: animal i → the nearest of them who is moving it: { x, z, d } | null. */
function theirs(G, i) {
    let best = null; for (const p of PL) { const a = p.az; if (p.me || !a || a[0] !== gid(G)) continue; for (let k = 1; k + 2 < a.length + 0; k += 3) if (a[k] === i) { const x = G.x + a[k + 1] / 10, z = G.z + a[k + 2] / 10, d = Math.hypot(p.x - x, p.z - z); if (!best || d < best.d) best = { x, z, d }; } }
    return best;
}
const gid = G => { let h = 0; for (const c of G.key) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
/** …and hers for the wire (multiplayer/index.js asks): [group, i, dx×10, dz×10, …] | null. */
export const wire = () => LS.wire;
const push = (m, dt) => { const T = ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T; if (!T || !T.near) return; for (const k of T.near(m.x, m.z)) { if (k.off) continue; const dx = m.x - k.x, dz = m.z - k.z, d = Math.hypot(dx, dz), r = (k.r || 0.5) + m.r * 0.8; if (d < r && d > 1e-4) { m.x = k.x + dx / d * r; m.z = k.z + dz / d * r; } } };
const clip = (m, name, o) => { if (m.a.clip !== name || (o && o.restart)) m.a.set(name, o); };
export function looseTick(dt) {
    LS.t += dt; const me = players(), inTown = ctx.town && ctx.town.active ? ctx.town.id : "";
    const roaming = me && !(ctx.G && ctx.G.mode === "journey") && !(ctx.abroad && ctx.abroad.active) && !(ctx.region && ctx.region.id === "il");
    let o = roaming && (!isRest() || LS.force) ? LS.force || outNow(clockS(), inTown) : null; if (o && !!inTown !== (o.kind === "herd")) o = null;
    let G = LS.G;
    if (G && (!me ? ctx.state !== "interior" : (Math.hypot(me.x - G.x, me.z - G.z) > LOOSE.drop || !roaming))) { drop(); G = null; }
    if (G && (!o || o.key !== G.key) && !(G.doneT < 14) && Math.hypot(me ? me.x - G.x : 0, me ? me.z - G.z : 0) > 34) { drop(); G = null; }      // (never under her eyes)
    if (!G && o && me && (LS.look = (LS.look || 0) - dt) <= 0) {
        LS.look = 0.6; const L = o.kind === "herd" ? layHerd(o) : layCow(o, ctx.car.s);
        if (L && Math.hypot(L.x - me.x, L.z - me.z) < LOOSE.near && !((LS.mask.get(o.key) | 0) === (1 << MEMBERS[o.kind].length) - 1)) { build(o, L); G = LS.G; }
    }
    if (!G || !me) { LS.wire = null; return; }
    G.t += dt; if (LS.grass > 0 && (LS.grass -= dt) <= 0) setGrass(false);
    if (G.kind === "cow" && ctx.state === "footRun" && !(ctx.party && ctx.party.worldRoad && ctx.party.worldRoad())) governTraffic();      // (the queue behind her holds while she's out of the car too)
    const w = [gid(G)], sheep = G.mem.filter(q => q.sp === "sheep" && !q.up && !q.ramp);
    for (const m of G.mem) step(G, m, dt, me, sheep, w);
    LS.wire = w.length > 1 ? w : null;
    if (G.bounce > 0) { G.bounce = Math.max(0, G.bounce - dt * 1.9); G.wagon.group.rotation.z = Math.sin(G.bounce * 17) * 0.035 * G.bounce; G.wagon.group.position.y = -Math.abs(Math.sin(G.bounce * 14)) * 0.05 * G.bounce; }
    if (G.owe && LS.t - G.shareAt >= 12) share(G);
    zalmen(G, dt, me);
}
function step(G, m, dt, me, sheep, w) {
    const A0 = m.a, x0 = m.x, z0 = m.z; let why = "up";
    if (m.up) { seat(G, m); }
    else if (m.ramp > 0) {                                                       // up the ramp, a hop at the top
        m.ramp += dt / (m.sp === "cow" ? 3.4 : 1.5); const k = Math.min(1, m.ramp - 0.0001), a = m.from, t = (() => { const q = { up: 0, i: m.i }; Object.assign(q, { x: 0, z: 0 }); seat(G, q); return q; })();
        m.x = a.x + (t.x - a.x) * k; m.z = a.z + (t.z - a.z) * k; const along = (m.x - G.x) * G.fx + (m.z - G.z) * G.fz; m.y = BED.y * Math.max(0, Math.min(1, (along + BED.len / 2 + BED.ramp) / BED.ramp)); m.h += wrap(G.h - m.h) * Math.min(1, dt * 8); why = "ramp";
        if (k >= 0.999) { m.up = true; m.ramp = 0; aboard(G, m); }
    } else {
        const mine = Math.hypot(me.x - m.x, me.z - m.z), th = theirs(G, m.i);
        m.have = owns(mine, th && th.d, m.have);
        if (m.have || !th) {
            const q = m.have || G.kind === "herd" ? wish(m, m.have ? PL : [], G, sheep.filter(s => s !== m)) : { v: 0, vx: 0, vz: 0, why: "stand" }; why = q.why;
            m.v += (q.v - m.v) * Math.min(1, dt * (q.v > m.v ? 6 : 4));
            if (q.v > 0) { const turn = Math.atan2(q.vx, q.vz) + (m.veerT > 0 ? m.veer * 1.35 : 0); m.h += wrap(turn - m.h) * Math.min(1, dt * (m.sp === "chicken" ? 11 : 6)); }
            if (m.veerT > 0) m.veerT -= dt;
            if (m.v > 0.03) {
                const px = m.x, pz = m.z; m.x += Math.sin(m.h) * m.v * dt; m.z += Math.cos(m.h) * m.v * dt; push(m, dt);
                // (running on the spot: a parked car, a tree, a bench in the way: round it, the other way if that was no better)
                m.stuckT = m.v > 0.8 && Math.hypot(m.x - px, m.z - pz) < m.v * dt * 0.45 ? (m.stuckT || 0) + dt : Math.max(0, (m.stuckT || 0) - dt * 2);
                if (m.stuckT > 0.35) { m.stuckT = 0; m.veer = m.veer && LS.t - m.veerAt < 6 ? -m.veer : m.veer || (m.i % 2 ? 1 : -1); m.veerAt = LS.t; m.veerT = 1.1; note("round", { i: m.i }); }
            }
            if (q.eats && q.eats.me && (m.biteT = (m.biteT || 0) + dt) > 0.5) { m.biteT = 0; setGrass(false); m.eatT = 3.4; voice("moo", A0.group); herSay(pickOf(LL.bite)); note("bite"); }
            if (why === "gate" && Math.hypot(G.gate.x - m.x, G.gate.z - m.z) < H.gate) { m.ramp = 0.001; m.from = { x: m.x, z: m.z }; A.sfxFoley("thud"); }
            if (m.have) w.push(m.i, Math.round((m.x - G.x) * 10), Math.round((m.z - G.z) * 10));
        } else { const d = Math.hypot(th.x - m.x, th.z - m.z); if (d > 0.08) { const v = Math.min(d * 4, 6); m.h += wrap(Math.atan2(th.x - m.x, th.z - m.z) - m.h) * Math.min(1, dt * 7); m.x += (th.x - m.x) / d * Math.min(d, v * dt); m.z += (th.z - m.z) / d * Math.min(d, v * dt); } why = d > 0.3 ? "flee" : "graze"; }
        HZ.list.push({ x: m.x, z: m.z, r: m.r, what: m.sp, m });
    }
    // how it looks doing it
    const v = dt > 0 ? Math.hypot(m.x - x0, m.z - z0) / dt : 0, g = A0.group; g.position.set(m.x, m.y, m.z); g.rotation.y = m.h; if (A0.blob) A0.blob.visible = !m.up && !m.ramp;
    m.clipT -= dt;
    if (why === "flee" && m.sp === "chicken" && v > 2.4 && m.clipT <= 0) { m.clipT = 1.5 + Math.random(); clip(m, "flap", { restart: true, once: true, then: "walk" }); if (Math.random() < 0.6) voice("cluck", g); }
    if (v > 0.12) { if (!(A0.clip === "flap" && A0.once)) A0.move(v); }
    else if (m.eatT > 0) { m.eatT -= dt; clip(m, "chew"); }
    else if (m.clipT <= 0) { m.clipT = 2.5 + Math.random() * 4; clip(m, m.up ? "idle" : m.sp === "chicken" ? (Math.random() < 0.6 ? "peck" : "idle") : m.sp === "cow" ? (Math.random() < 0.5 ? "chew" : "idle") : Math.random() < 0.55 ? "eat" : "idle"); }
    const near = Math.hypot(me.x - m.x, me.z - m.z); A0.lookAt(near < 7 && v < 0.2 ? LOOK.set(me.x, 1.3, me.z) : null); A0.wag(0);
    if ((m.vT -= dt) <= 0) { m.vT = 7 + Math.random() * 12; if (near < 32) { voice(VOICE[m.sp], g); if (m.sp !== "chicken") clip(m, "speak", { once: true, then: "idle" }); if (near < 14) floater(g, pickOf(LL.voice[m.sp]), "#FFF3D6", 1.3, m.sp === "cow" ? 2.3 : 1.4); } }
    A0.update(dt);
}
const LOOK = new THREE.Vector3();
/** One more is up in the wagon: Zalmen counts, the wagon rocks, everybody's screen hears it. */
function aboard(G, m) {
    G.mask |= 1 << m.i; LS.mask.set(G.key, G.mask); G.bounce = m.sp === "cow" ? 1.6 : 0.8; if (G.kind === "cow") setGrass(false);
    note("aboard", { i: m.i, mine: m.have }); voice(VOICE[m.sp], m.a.group);
    if (m.have) { G.helped = (G.helped || 0) + 1; share(G); }
    const left = G.mem.length - bits(G.mask); if (left > 0) return manSay(G, pickOf(LL.more).replace("{n}", left), 2.2);
    if (!(G.doneT >= 0)) finish(G);
}
/** (the relay takes 6 notes a minute from one player: the mask is the whole story, so the ones in between can wait their turn; the last goes at once) */
function share(G) { const all = bits(G.mask) === G.mem.length; if (!all && LS.t - (G.shareAt == null ? -99 : G.shareAt) < 12) { G.owe = true; return; } G.shareAt = LS.t; G.owe = false; try { const k = ctx.mp && ctx.mp.memKey && ctx.mp.memKey("loose", G.key); if (k && ctx.mp.note) ctx.mp.note(k, { lo: G.key, m: G.mask }, 15 * 60000); } catch (e) { /* only here */ } }
on("mp:note", e => {
    const d = e && e.d; if (!d || typeof d.lo !== "string" || !Number.isInteger(d.m) || d.m < 0 || d.m > 63) return;
    LS.mask.set(d.lo, (LS.mask.get(d.lo) | 0) | d.m); const G = LS.G; if (!G || G.key !== d.lo) return;
    for (const m of G.mem) if (!m.up && !m.ramp && (d.m & (1 << m.i))) { m.have = false; if (Math.hypot(m.x - G.gate.x, m.z - G.gate.z) < 5) { m.ramp = 0.001; m.from = { x: m.x, z: m.z }; } else { m.up = true; aboard(G, m); } }
});
function finish(G) {
    G.doneT = 0; A.sfxFanfare(); note("done", { helped: G.helped | 0 });
    manSay(G, pickOf(G.kind === "cow" ? LL.doneCow : LL.done), 4.2); try { ctx.homes.stare(18, 5, LL.crowd, LL.crowdKid); } catch (e) { /* the highway */ }
    if (!G.helped) return;
    const S = LS.store; if (S) { S.thanks = (S.thanks | 0) + 1; S.news = { day: dayNo(), kind: G.kind }; saveSoon(); }
    emit("stat", { id: "animalsHome", n: G.helped }); emit("animals:home-safe", { kind: G.kind });
    if (ctx.perks && ctx.perks.give) try { ctx.perks.give("fed", { from: "Zalmen's egg sandwich" }); } catch (e) { /* perks are off */ }
    if (ctx.earn && ctx.earn.first) try { ctx.earn.first("animals.herd", "You brought them all home"); } catch (e) { /* earn's own rules */ }
    if (ctx.react && ctx.react.did) try { ctx.react.did("animalsHome", { generous: 1, trusted: 1 }, [], "block"); } catch (e) { /* react is off */ }
}
export const dayNo = () => { const d = ctx.worldDate ? ctx.worldDate() : new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

// ── Zalmen, Yankel's nephew, who left the gate open ──
function manSay(G, text, secs) { if (G.man && ctx.foot && ctx.foot.say && ctx.state === "footRun") try { ctx.foot.say(G.man.obj, text, secs, { y: 2.25, own: true }); G.sayT = 0; } catch (e) { /* no bubbles */ } }
function zalmen(G, dt, me) {
    if (!G.man) { if (!models.npcMan) { ensureModels(["npcMan"]).catch(() => {}); return; } G.man = spawnPerson("npcMan", { colors: { Shirt: "#5B8C5A", Pants: "#4A5A7A", Hat: "#C9A35A" } }); G.man.obj.name = "Zalmen"; const p = local(G, G.kind === "cow" ? 2.2 : (G.kerbSide || 1.9), -1.6); G.man.obj.position.set(p.x, 0, p.z); ctx.scene.add(G.man.obj); }
    const d = Math.hypot(me.x - G.man.obj.position.x, me.z - G.man.obj.position.z); G.sayT += dt; if (G.doneT >= 0) G.doneT += dt;
    G.man.face(me.x, me.z, dt, 4); G.man.update(dt, { talk: G.sayT < 2.4, wave: !G.greeted && d < 26 && Math.sin(LS.t * 0.9) > 0.2 });
    if (me.car || G.doneT >= 0) return;
    if (!G.greeted && d < 17) { G.greeted = true; manSay(G, pickOf(G.kind === "cow" ? LL.helloCow : LL.hello), 4.4); }
    else if (G.greeted && G.sayT > 9 && d < 22) { if (G.kind === "herd" && me.speed > 4.4) manSay(G, pickOf(LL.run), 2.6); else if (G.sayT > 15) manSay(G, pickOf(G.kind === "cow" ? (LS.grass > 0 ? LL.withGrass : LL.hintCow) : LL.hint), 3.2); }
}
/** The lines the Shmooze runs the day it happened. */
export const news = () => LS.store && LS.store.news;

// ── ✋ : a tuft of grass · push the cow (go on, try) ──
const spots = [{
    r: 1.9, short: "GRASS", pos() { const G = LS.G; if (!G || G.kind !== "cow" || G.mem[0].up || LS.grass > 0 || ctx.state !== "footRun") return null; const p = ctx.foot.pos; let b = null, bd = 9; for (const t of G.tuft) { const d = Math.hypot(t.x - p.x, t.z - p.z); if (d < bd) { bd = d; b = t; } } return b; }, label: () => "🌿 PICK SOME GRASS",
    act() { const p = this.pos(); if (!p) return; const q = ctx.foot.pos; try { useAt({ x: q.x, z: q.z, px: p.x, pz: p.z }, { g: "stroke", at: 0.1, dur: 0.9, low: 1, free: true }); } catch (e) { /* her hands are full */ } setTimeout(() => { if (LS.G) { setGrass(true); A.sfxFoley("whoosh"); note("grass"); herSay(pickOf(LL.grass)); } }, 500); },
}, {
    r: 2.6, short: "PUSH", pos() { const G = LS.G; if (!G || G.kind !== "cow" || G.mem[0].up || G.mem[0].ramp || LS.grass > 0 || ctx.state !== "footRun") return null; return G.mem[0]; }, label: () => "🐄 PUSH",
    act() { const m = LS.G.mem[0], q = ctx.foot.pos; try { useAt({ x: q.x, z: q.z, px: m.x, pz: m.z }, { g: "rub", at: 0.2, dur: 1.4, free: true }); } catch (e) { /* */ } setTimeout(() => { if (LS.G) { voice("moo", m.a.group); clip(m, "speak", { restart: true, once: true }); herSay(pickOf(LL.push)); note("push"); } }, 900); },
}];
const add = () => spots.forEach(s => ctx.foot.addSpot(s)); if (ctx.foot && ctx.foot.addSpot) add(); else on("boot", add);
