// features/hungry/story.js — 📖 THE FIRST EVENING, step by step: arrive → thirteen → soup → parlor → spoon → after. Each step is saved as it begins, so
// a reload, a phone call or a coat brings her back to the same chair. She can leave at any moment (the coat costs); being excused takes her down the
// napkin chute. The rounds are soup.js and spoon.js, how people vanish is vanish.js; this holds the order, the cameras, the leaving.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import { dissolve } from "../../core/transition.js";
import { tween } from "../../core/tween.js";
import { defineInterior } from "../interiors/engine.js";
import { Film } from "../interiors/filmcam.js";
import { tone, noise } from "../interiors/fx.js";
import { babble } from "../broadway/sound.js";
import { snd } from "../ruckus/sound.js";
import { ROOM, HOUSE, SWAIN, L, L2, N, KNOWN, CAST, CAST2, byId } from "./data.js";
import * as R from "./rules.js";
import { RM, NAP, BELL, CLOCK, HEAD, seatOf, buildRoom, roomTick, low, moveUp } from "./room.js";
import { cast, alive, sitAt, toParlor, send, peopleTick, bibs, lighter, unthin, SPOTS } from "./people.js";
import { vanish } from "./vanish.js";
import { soup } from "./soup.js";
import { spoon, slip, own, askedBy, label as spoonLabel } from "./spoon.js";
import * as E2 from "./evening2.js";
import { truth } from "./dessert.js";
import { guest, host } from "./guest.js";
import { S, note, settle } from "./state.js";

export const GONE = "hungry:gone"; const pick = a => a[Math.floor(Math.random() * a.length)], fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export const HG = { rt: null, err: null, fast: false, test: null };          // tests: fast = short waits · test = { take, give, hold, ring, hers }
export const fail = (w, e) => { if (e === GONE) return; if (!HG.err) HG.err = w + ": " + String((e && e.stack) || e).slice(0, 700); console.error("[hungry]", w, e); };
const HO = { emoji: HOUSE.emoji, color: HOUSE.color, noPerson: true };

/** Everything a scene needs, in one hand. */
export function hands(rt, B, o = { S: S.cur, on: () => !!S.cur }) {
    const X = {
        rt, B, S: o.S, film: new Film(rt, { ceil: 5.8, pad: 0.3 }),
        ok() { if (rt.disposed || !o.on()) throw GONE; }, me: R.LULU, auto: false, short: id => byId(id).short, nameOf: id => byId(id).name,
        async calm() { X.ok(); while (rt.asking) { await rt.wait(0.1); X.ok(); } },
        async wait(s) { await X.calm(); await rt.wait(B.fast ? Math.min(0.03, s) : s); await X.calm(); },
        later(s, fn) { rt.timers.push({ once: true, t: B.fast ? 0.02 : s, gate: false, fn: () => { if (!rt.disposed) { try { fn(); } catch (e) { fail("later", e); } } } }); },
        tw(o, to, s, ease = "out", fn = null) { return tween(o, to, { dur: B.fast ? s / 8 : s, ease, onUpdate: fn ? () => { if (!rt.disposed) fn(); } : null }); },
        async say(who, t, o = {}) { await X.calm(); if (X.auto) o = Object.assign({ auto: 0.9 + t.length / 34 }, o); const r = await rt.say(who, t, o); await X.calm(); return r; },
        async choose(who, t, opts, o = {}) { await X.calm(); const r = await rt.choose(who, t, opts, o); await X.calm(); return r; },
        /** The voice of the house: a small bell, then very polite. */
        async house(t) { await X.calm(); tone(1046, 0.9, "sine", 0.05, 1040); babble(t, { f: 128, size: 1.15 }, Math.min(3, t.length / 16)); return X.say(HOUSE.name, t, HO); },
        bub(id, t, s = 2.6) { const q = B.Q.get(id); if (q && t && q.p.obj.visible) { rt.bubble(t, q.p.obj, s, { hold: true }); if (q.c && !/^\*/.test(t)) { q.gab = s * 0.7; babble(t, { f: q.c.f, size: 1 }, s * 0.7); } } },
        lulu(t, s = 2.6) { if (t) rt.bubble(t, rt.lulu.obj, s, { hold: true }); },
        async mode(m) { await X.calm(); return rt.runMode(m); },
        async cut(fn) { await X.calm(); await new Promise(r => (B.fast ? (fn(), r()) : dissolve(() => { if (!rt.disposed) fn(); r(); }))); await X.calm(); },
        free(on) { rt.lock = !on; if (on) { X.film.cut(); rt.luluPose = null; } },
        trust(id, n) { X.S.trust[id] = Math.max(-4, Math.min(5, (X.S.trust[id] || 0) + n)); },
        keep() { saveSoon(); },
        step(s) { X.S.step = s; B.step = s; saveSoon(); note("step", { s }); emit("hungry:step", { step: s }); },
    };
    return X;
}

// ── the room ──
function build(rt) {
    if (!S.cur) return; const B = rt.data.hg = { rt, step: S.cur.step, phase: "", trash: [], sp: null, van: null, bibbed: S.cur.step !== "arrive", get fast() { return HG.fast; }, get test() { return HG.test; } }; HG.rt = rt;
    const T = B.T = buildRoom(rt), gone = S.cur.gone.map(g => g.id); cast(rt, B, gone, S.cur.side ? CAST2 : undefined); const rowOf = id => (S.cur.side && CAST2.find(c => c.id === id)) || byId(id);
    if (S.cur.side) for (const c of CAST) if (!CAST2.some(x => x.id === c.id)) { T.chair(c.id, { s: 0 }); T.candle(c.id, false, false); T.place(c.id, false); }
    for (const g of S.cur.gone) { const c = rowOf(g.id); T.behind(c); T.candle(g.id, false, false); T.place(g.id, false); T.chair(g.id, { s: 0 }); if (g.how === "carpet") { T.rugGone = true; T.rug.visible = false; } }
    T.doors(0); hots(rt, B); const X = B.X = hands(rt, B); rt.askLeave = () => leaveAsk(rt, B, X); try { A.setMusicMuffle(0.72); } catch (e) { /* no sound */ }
    if (B.step === "arrive") { rt.lulu.obj.position.set(0, 0, -13.0); T.doors(1); } else { rt.lulu.obj.position.set(0, 0, -9.8); }
    rt.hintFirst = false; rt.lock = true; rt.timers.push({ once: true, t: HG.fast ? 0.05 : 0.35, gate: false, fn: () => run(X).catch(e => fail("story", e)) });
}
async function run(X) {
    const F = { arrive, thirteen, soup: soupStep, parlor, spoon: spoonStep, after, second: Y => E2.second(Y, K), carry: Y => E2.carry(Y, K), forks: Y => E2.forks(Y, K), toast: Y => E2.toast(Y, K), last: Y => E2.last(Y, K), truth: Y => truth(Y, K), guest: Y => guest(Y, K), host: Y => host(Y, K) }; for (;;) { X.ok(); const s = S.cur.step, f = F[s]; if (!f) return; const next = await f(X); if (!next) return; X.step(next); }
}

// ── 🚪 she comes in ──
async function arrive(X) {
    const { rt, B, film } = X, T = B.T, o = rt.lulu.obj; B.mill = true; toParlor(B); T.over(-8.6); X.film.shot((r, tall) => (tall ? { eye: [0.7, 1.7, -6.9], look: [0.55, 1.75, -13.9], fov: 62 } : { eye: [1.3, 1.6, -7.8], look: [0.3, 1.85, -13.9], fov: 46 }), { inS: 0.05, hard: true, rate: 1.5 });
    await X.wait(0.3); const k = { v: 1 }; X.tw(k, { v: 0 }, 1.3, "in", () => T.doors(k.v)); X.lulu("Hello? I'm here for the—", 1.5); await rt.walkTo(0, -11.6, 1.6); X.ok(); await X.wait(0.2); tone(62, 1.2, "sine", 0.4, 38); noise(0.35, 0.4, 260); snd("knock", 1);
    o.rotation.y = 0; await X.wait(0.9); B.swain.p.act("bow"); await X.say(SWAIN.name, L.doors, sw(B)); film.shot(glassShot, { inS: 0.9, rate: 1.3 }); await X.wait(2.4); X.lulu(L.look.glass, 3.2); await X.wait(3.0); film.shot((r, tall) => ({ eye: [1.4, 1.5, -8.9], look: [0.2, 1.05, -11.8], fov: tall ? 60 : 48 }), { rate: 3 });
    B.bibbed = true; for (const q of B.Q.values()) q.noBib = false; tone(900, 0.1, "triangle", 0.08, 1200); rt.lulu.act("wear"); await X.say(SWAIN.name, L.bibs, sw(B)); X.lulu(L.bibLulu, 2.2); await X.wait(0.6); X.free(true); B.phase = "look"; X.later(1.4, () => B.phase === "look" && X.lulu(L.find, 3)); H.objective && 0;
    await new Promise(r => { B.sit = r; if (B.test && B.test.sit) X.later(0.2, r); }); X.ok(); B.sit = null; return "thirteen";
}
export const sw = B => ({ emoji: SWAIN.emoji, color: SWAIN.color, person: B.swain });
export const glassShot = (r, tall) => (tall ? { eye: [0, 2.3, 2.6], look: [0, 3.75, 11.6], fov: 66 } : { eye: [0, 2.0, 1.0], look: [0, 3.35, 11.6], fov: 48 });
/** Everybody at the table, her too. */
function seatAll(X, hard = true) {
    const { rt, B } = X; B.mill = false; B.T.over(5.1); for (const id of alive(B)) sitAt(B, id); const s = seatOf("lulu"), o = rt.lulu.obj; o.position.set(s.x, 0.03, s.z); o.rotation.y = 0; rt.vel.set(0, 0, 0); rt.faceTo = null; rt.luluPose = { sit: true }; rt.lock = true; B.swain.p.obj.position.set(2.6, 0, 10.4); B.swain.p.obj.rotation.y = -2.4; if (hard) X.film.shot(tableShot, { inS: 0.01, hard: true, rate: 1.1 });
}
export const tableShot = (r, tall) => (tall ? { eye: [-1.75, 3.1, -2.7], look: [0.25, 1.35, 5.0], fov: 66 } : { eye: [-1.5, 2.3, -2.7], look: [0.2, 1.55, 6.2], fov: 52 });
/** Somebody has gone: the candle, the plate, what's said, where it's kept. */
export async function excused(X, id, how, o = {}) {
    const { rt, B, film } = X, T = B.T, q = B.Q.get(id), c = byId(id); T.look = 1; try { A.setMusic(""); } catch (e) { /* quiet already */ } film.shot(o.see || seeThem(B, q), { rate: 3 }); for (const p of B.Q.values()) if (p !== q) p.p.lookAt(q.p.obj.position.x, q.p.obj.position.z, 12);
    await X.house(fill(L.thanks, { who: c.name })); await vanish(rt, B, q, how, { film, wait: s => X.wait(s), seated: !!o.seated, line: c.out, fast: B.fast }); X.ok();
    X.S.gone.push({ id, how, at: B.step }); X.S.trust[id] = 0; note("gone", { id, how }); saveSoon(); T.behind(c); emit("hungry:gone", { id, how, name: c.name });
    // their place is cleared, all of it (docs/next/DARK.md, the lines: nothing is kept for somebody who's gone)
    if (o.seated) { film.shot((r, tall) => { const p = T.bowlPos(id), s = Math.sign(p.x); return { eye: [p.x - s * (tall ? 1.5 : 1.7), 1.75, p.z - 1.3], look: [p.x + s * 0.4, 0.8, p.z], fov: tall ? 58 : 46 }; }, { rate: 3 }); await X.wait(1.0); T.place(id, false); T.candle(id, false, false); tone(1250, 0.2, "triangle", 0.06, 1200); await X.wait(0.7); } else { T.candle(id, false, false); T.place(id, false); }
    const near = alive(B).filter(i => i !== "nochum").sort((a, b) => dz(B, a, q) - dz(B, b, q)), a = near[X.S.gone.length % 3], b = near[3] || near[near.length - 1]; film.shot(o.after || tableShot, { rate: 1.6 }); X.bub(a, (c.key === "npcWoman" ? L.hushHer : L.hush)[X.S.gone.length % 4], 2.6); await X.wait(2.3); if (b) X.bub(b, byId(b).miss || "…", 3.0); await X.wait(2.6); T.look = 0; try { A.setMusic("../story-relax.mp3"); } catch (e) { /* */ }
}
const dz = (B, id, q) => Math.abs(seatOf(id).z - seatOf(q.cid).z) + (Math.sign(seatOf(id).x) === Math.sign(seatOf(q.cid).x) ? 0 : 0.5);
const seeThem = (B, q) => (r, tall) => { const p = q.p.obj.position, sit = !!q.pose.sit, s = sit ? Math.sign(p.x) || 1 : 0; return sit ? { eye: [p.x - s * (tall ? 2.7 : 2.5), 1.6, p.z - 1.0], look: [p.x, 1.08, p.z], fov: tall ? 54 : 44 } : { eye: [p.x + 0.7, 1.65, p.z - (tall ? 3.4 : 2.9)], look: [p.x, 1.2, p.z], fov: tall ? 56 : 46 }; };

// ── 🍞 thirteen at the table ──
async function thirteen(X) {
    const { rt, B, film } = X, T = B.T; await X.cut(() => seatAll(X)); B.phase = "table"; const z = B.Q.get("zelnik"); await X.wait(0.8); await X.house(L.thirteen[0]); film.shot(glassShot, { rate: 1.4 }); await X.house(L.thirteen[1]);
    if (z) {
        film.shot(tableShot, { rate: 2 }); const n = new THREE.Mesh(T.own(new THREE.SphereGeometry(0.075, 14, 9)), T.own(new THREE.MeshStandardMaterial({ color: "#C98A4B", roughness: 0.7 }))); n.scale.set(1.3, 0.75, 1); const bp = T.bowlPos("zelnik"); n.position.set(bp.x + 0.35, bp.y, bp.z + 0.1); rt.add(n); B.trash.push(n);
        await X.house(L.thirteen[2]); film.shot(seeThem(B, z), { rate: 3 }); await X.wait(0.7); X.bub("zelnik", z.c.hi, 3.0); await X.wait(1.6); z.p.act("take"); await X.wait(0.45); (z.p.limbs.Arm_R || z.p.obj).add(n); n.position.set(0, -0.5, 0.06); await X.wait(1.0); T.look = 1; tone(110, 1.6, "sine", 0.16, 100); await X.wait(0.5); await X.house(L.bread); await excused(X, "zelnik", "dome", { seated: true });
        await X.house(L.twelve[0]);
    }
    return "soup";
}
// ── 🥣 ──
async function soupStep(X) {
    const { B, film } = X, T = B.T; if (B.phase !== "table") { await X.cut(() => seatAll(X)); B.phase = "table"; } film.shot(tableShot, { rate: 2 }); await X.house(L.twelve[1]); const r = await soup(X); note("soup", { out: r.out, why: r.why, took: +r.took.toFixed(2), gave: r.gave });
    const m = R.soupTrust(S.cur.gone.map(g => g.id), r); for (const k in m) X.trust(k, m[k]); S.cur.soup = { out: r.out, why: r.why, took: +r.took.toFixed(2), gave: Object.keys(r.gave).filter(k => r.gave[k] > 0.12) }; saveSoon(); emit("hungry:soup", S.cur.soup);
    if (r.out === R.LULU) { await chute(X); return null; } const how = R.wayOf(r.out, S.cur.gone.map(g => g.how)); await excused(X, r.out, how, { seated: true }); for (const id of alive(B).concat(["lulu"])) { T.place(id, true, { bowl: false }); T.soup(id, 0); } return "parlor";
}
// ── the parlor between ──
async function parlor(X) {
    const { rt, B } = X; await X.cut(() => { toParlor(B); B.T.over(-6.4); B.mill = true; rt.luluPose = null; rt.lulu.obj.position.set(0.4, 0, -2.4); rt.lulu.obj.rotation.y = Math.PI; B.swain.p.obj.position.set(1.7, 0, -12.4); B.swain.p.obj.rotation.y = 0; B.phase = "parlor"; X.film.shot((r, tall) => (tall ? { eye: [0.6, 3.0, 0.2], look: [0, 1.2, -8], fov: 68 } : { eye: [0.8, 2.6, -0.1], look: [0, 1.2, -8], fov: 58 }), { inS: 0.01, hard: true }); });
    await X.house(L.parlor.say); X.free(true); X.lulu(L.parlor.first[S.cur.gone.length % 2], 3.2); await X.wait(B.fast ? 0.05 : 9); while (rt.busy || ctx.dialogOpen) await X.wait(0.3); return "spoon";
}
// ── 🥄 ──
async function spoonStep(X) {
    const { rt, B } = X; if (B.phase !== "parlor") { rt.lulu.obj.position.set(0.4, 0, -2.4); rt.lulu.obj.rotation.y = Math.PI; } const r = await spoon(X); S.cur.vote = { out: r.out, hers: r.hers, n: r.n[r.out], spoon: r.spoon }; saveSoon(); note("vote", S.cur.vote); emit("hungry:vote", S.cur.vote);
    if (r.out === R.LULU) { await chute(X); return null; } const ring = (q, tall) => (tall ? { eye: [0.4, 4.6, -12.2], look: [0, 0.8, -7], fov: 66 } : { eye: [3.0, 3.6, -11.8], look: [0, 0.8, -7], fov: 54 }); await excused(X, r.out, R.wayOf(r.out, S.cur.gone.map(g => g.how)), { after: ring }); return "after";
}
// ── ✉️ the first evening is over ──
async function after(X) {
    const { rt, B, film } = X, T = B.T; if (B.phase !== "vote") { toParlor(B); rt.lulu.obj.position.set(0, 0, -9.8); } rt.lock = true; T.mood(1); T.over(-7.2); await X.house(L.after.end[0]); await X.house(L.after.end[1]); film.shot(glassShot, { rate: 1.4 }); await X.wait(1.6); const c = byId(S.cur.gone[0].id), last = byId(S.cur.gone[S.cur.gone.length - 1].id); void c; X.lulu(last.key === "npcWoman" ? L.after.behindHer : L.after.behind, 4.4); await X.wait(4.0);
    await X.cut(() => { toParlor(B); B.mill = true; B.phase = "end"; T.look = 0; rt.luluPose = null; const o = rt.lulu.obj; o.position.set(0.1, 0, -11.4); o.rotation.y = Math.PI * 0.75; B.swain.p.obj.position.set(1.3, 0, -12.3); B.swain.p.obj.rotation.y = -0.9; film.shot((r, tall) => ({ eye: tall ? [-1.6, 1.8, -8.3] : [-1.9, 1.6, -9.0], look: [0.7, 1.15, -12.2], fov: tall ? 58 : 48 }), { inS: 0.01, hard: true }); });
    const n = R.envelope(S.paid); B.swain.p.act("give"); await X.say(SWAIN.name, n ? L.after.swain : L.after.again, sw(B)); if (n) { S.paid = 1; wallet.add(n); H.toast(`+${n} 💰`, "gold"); rt.burst(new THREE.Vector3(0.6, 1.3, -11.9)); saveSoon(); } rt.lulu.act("take"); const k = { v: 0 }; X.tw(k, { v: 1 }, 1.4, "inOut", () => T.doors(k.v)); tone(120, 1.2, "sawtooth", 0.03, 170); film.shot((r, tall) => ({ eye: [0.9, 1.7, -8.6], look: [0, 1.9, -13.9], fov: tall ? 66 : 52 }), { rate: 2 }); await X.wait(1.6);
    finish("interval"); send(B, B.swain, [[2.6, -12.6]], 1.2); try { await Promise.race([rt.walkTo(0, -13.7, 2.4), rt.wait(2.5)]); } catch (e) { /* out */ } if (!rt.disposed) rt.leave(); return null;
}
/** 🧺 It's her. The floor, the chute, a mountain of napkins. */
export async function chute(X, other = false) {
    const { rt, B, film } = X, T = B.T, o = rt.lulu.obj; B.T.look = 1; try { A.setMusic(""); } catch (e) { /* */ } film.shot((r, tall) => ({ eye: [o.position.x + 0.8, 1.7, o.position.z + (tall ? 3.2 : 2.8)], look: [o.position.x, 1.0, o.position.z], fov: tall ? 58 : 48 }), { rate: 3 }); await X.house(L.chute.say); X.lulu(L.chute.her, 2.2); await X.wait(1.6);
    const sit = !!(rt.luluPose && rt.luluPose.sit), x = o.position.x, z = o.position.z, hole = new THREE.Mesh(T.own(new THREE.PlaneGeometry(1.2, 1.2)), T.own(new THREE.MeshBasicMaterial({ color: "#060308" }))); hole.rotation.x = -Math.PI / 2; hole.position.set(x, 0.013, z); rt.add(hole); snd("clang"); const k = { y: 0 }; rt.def.luluPost = r => { if (k.y < 0) r.lulu.obj.position.y = k.y; }; X.tw(k, { y: -3.4 }, 0.6, "in", () => { if (sit) T.chair(X.me, { y: k.y }); }); snd("whistle", 1.2); await X.wait(0.75);
    note("chute", { other }); if (other) { hole.removeFromParent(); rt.def.luluPost = null; return; } await X.cut(() => { hole.removeFromParent(); T.nap.visible = true; T.mood(1); rt.set.hemi.intensity = T.light0.hemi; rt.luluPose = { sit: true }; rt.cols.length = 0; Object.assign(rt.bounds, { x0: NAP.x - 3.7, x1: NAP.x + 3.7, z0: NAP.z - 6, z1: NAP.z + 3.4 }); o.position.set(NAP.x, 2.6, NAP.z + 2.6); o.rotation.y = Math.PI; T.main.position.set(NAP.x, 3.6, NAP.z - 0.5); T.main.color.set("#FFF4E0"); const w = B.lady = rt.person("hg:napkins", "npcWoman", { x: NAP.x - 1.25, z: NAP.z + 0.3, ry: 0.75 }, { name: L.chute.who, colors: { Top: "#B0BEC5", Bottom: "#546E7A", Hair: "#EDEAE4" }, faceLulu: false }); void w; film.shot((r, tall) => (tall ? { eye: [NAP.x + 0.3, 1.8, NAP.z - 3.7], look: [NAP.x - 0.55, 1.35, NAP.z + 1.4], fov: 60 } : { eye: [NAP.x + 0.9, 1.8, NAP.z - 3.4], look: [NAP.x - 0.6, 1.2, NAP.z + 1.8], fov: 54 }), { inS: 0.01, hard: true }); k.y = 0; rt.def.luluPost = null; const f = { y: 2.6, z: NAP.z + 3.1 }; rt.def.luluPost = r => { if (!r.disposed && B.nap) r.lulu.obj.position.set(NAP.x, f.y, f.z); }; B.nap = true; X.tw(f, { y: 0.72, z: NAP.z + 1.8 }, 0.7, "in"); });
    await X.wait(0.75); snd("fwump"); rt.burst(new THREE.Vector3(NAP.x, 1.1, NAP.z + 1.7), ["#FFFFFF", "#FFF8EA", "#F8DCE4"], 22, 2.6, 0.08); const po = { emoji: "🧺", color: "#546E7A", person: B.lady }; B.lady.p.act("panic"); await X.wait(0.8); await X.say(L.chute.who, L.chute.land[0], po); await X.say(L.chute.who, L.chute.land[1], po); await X.say("Lulu", L.chute.lulu, { emoji: "🧺", color: "#E91E63" }); await X.say(L.chute.who, L.chute.no, po); B.lady.p.act("give"); await X.say(L.chute.who, L.chute.land[2], po); finish("excused"); rt.leave();
}
/** The second evening's table: shorter, everybody next to somebody. first: who sits beside her. */
function seatUp(X, first = null) {
    const { B } = X, T = B.T, ids = alive(B); T.length(moveUp(ids, first)); for (const id of ids) { T.chair(id); T.place(id, true, { bowl: false }); T.soup(id, 0); T.candle(id, true); } seatAll(X);
}
/** Excused on the second evening: the floor, and the OTHER chute. It ends at a table. */
async function excusedHer(X) { await chute(X, true); return "truth"; }
/** What evening two needs of this file. */
const K = { excused, excusedHer, seatAll, seatUp, seeThem, tableShot, glassShot, toParlor, finish, used: () => S.cur.gone.map(g => g.how) };
/** It's over for tonight: what stays (state.js). */
function finish(how) { settle(how); }

// ── 🧥 leaving: always, at a price ──
export async function leaveAsk(rt, B, X) {
    if (rt.asking || rt.leaving || rt.disposed || B.phase === "end" || B.nap) return; rt.asking = true; const was = rt.busy; rt.busy = true; let i = 1;
    try { const n = String(N.coat); i = await rt.choose(SWAIN.name, fill(L.leave.ask, { n }), L.leave.opts.map(t => fill(t, { n })), sw(B)); if (i === 0 && !rt.disposed) { const t = Math.min(wallet.coins, N.coat); if (t > 0) { wallet.spend(t); H.toast(`−${t} 💰`, "red"); } await rt.say("Lulu", L.leave.noCoat, { emoji: "🧥", color: "#E91E63" }); if (t < N.coat && !rt.disposed) await rt.say(SWAIN.name, L.leave.short, sw(B)); if (!rt.disposed) { (X.finish || finish)("left"); X.film.drop(); rt.leave(); } } }
    finally { rt.asking = false; if (!rt.disposed) rt.busy = was && !!rt.active; }
}

const sleepy = B => { const c = byId(R.sleeper(alive(B))); return c ? c.short : ""; };
// ── what there is to press ──
export function hots(rt, B) {
    const walk = () => /look|parlor|spoon/.test(B.phase), see = (id, x, z, line, r = 1.6) => rt.hot({ id, x, z, r, label: "👀 Look", enabled: () => /look|parlor/.test(B.phase), action: () => rt.say("Lulu", line, { emoji: "👀", color: "#E91E63" }) });
    rt.hot({ id: "hgSit", x: 0, z: -0.4, r: 1.5, pull: 0.5, label: "🪑 " + L.sit, enabled: () => B.phase === "look" && !!B.sit, action: () => { const f = B.sit; if (f) f(); } });
    for (const id of alive(B)) { const q = B.Q.get(id); rt.hot({ id: "hg:" + id, x: 0, z: 0, who: "hg:" + id, track: true, r: 1.55, label: () => spoonLabel(B, q) || `💬 ${q.c.short}`, enabled: () => walk() && B.Q.has(id), action: () => talk(B.X, q) }); }
    rt.hot({ id: "hgLift", x: -1.5, z: -11.9, r: 1.5, label: () => "🫂 " + fill(L2.carry.pick, { who: sleepy(B) }), enabled: () => B.phase === "carry" && !!B.lift, action: () => { const f = B.lift; if (f) f(); } }); rt.hot({ id: "hgStart", x: 1.1, z: -11.6, r: 1.3, label: () => "👣 " + fill(L2.carry.go, { who: sleepy(B) }), enabled: () => B.phase === "carry" && !!B.start, action: () => { const f = B.start; if (f) f(); } });
    rt.hot({ id: "hgSwain", x: 1.7, z: -12.4, who: "hg:swain", track: true, r: 1.6, label: `💬 ${SWAIN.name}`, enabled: walk, action: async () => { await rt.say(SWAIN.name, pick(["The house is happy to have you, madam. The house is happy to have anybody.", "I have been here nineteen years, madam. I was a guest for one of them.", "Excused, madam. It means excused."]), sw(B)); } });
    rt.hot({ id: "hgBell", x: BELL.x, z: BELL.z, r: 1.45, pull: 0.2, label: "🔔 " + L.spoon.bell, enabled: () => B.phase === "spoon" && !!B.ring, action: async () => { const i = await rt.choose("Lulu", L.spoon.bellSure, L.spoon.bellOpts, { emoji: "🔔", color: "#E91E63" }); if (i === 0 && B.ring) B.ring(); } });
    rt.hot({ id: "hgTray", x: 0, z: 0, r: 1.5, pull: 0.5, label: "🥄 " + L.spoon.tray, enabled: () => { if (!(B.phase === "spoon" && B.tray && B.sp && B.sp.where === R.LULU && !B.sp.owned)) return false; const p = B.tray.pos(), h = rt.hots.find(h => h.id === "hgTray"); h.x = p.x; h.z = p.z; return true; }, action: async () => { const f = B.X; B.trayHold = true; try { await slip(f, null, () => B.tray ? B.tray.pos() : rt.lulu.obj.position); } catch (e) { fail("tray", e); } } });
    rt.hot({ id: "hgOwn", x: 0, z: -2.7, r: 1.2, label: "🥄 " + L.spoon.own, enabled: () => B.phase === "spoon" && !!B.ring && B.sp && B.sp.where === R.LULU && !B.sp.owned, action: () => own(B.X).catch(e => fail("own", e)) });
    see("hgClock", CLOCK.x + 0.9, CLOCK.z, L.look.clock, 1.3); see("hgGlass", 3.2, 10.2, L.look.glass, 2); rt.hot({ id: "hgHead", x: HEAD.x - 1.0, z: HEAD.z - 0.3, r: 1.5, label: "👀 Look", enabled: () => /look|parlor/.test(B.phase), action: async () => { B.T.look = 1; tone(110, 1.2, "sine", 0.12, 104); await rt.say("Lulu", L.look.trolley, { emoji: "👀", color: "#E91E63" }); if (!rt.disposed) B.T.look = 0; } });
    rt.hot({ id: "hgDoor", x: 0, z: RM.D / -2 + 0.9, r: 1.4, label: "🚪 Try the door", enabled: walk, action: async () => { snd("rattle"); await rt.say("Lulu", L.look.door, { emoji: "🚪", color: "#E91E63" }); rt.busy = false; rt.askLeave(); } });
}
const rung = () => { try { return ctx.power && ctx.power.on ? ctx.power.rung : 0; } catch (e) { return 0; } };
async function talk(X, q) {
    const { B } = X, c = q.c, o = { emoji: "🍽️", color: "#4A2C5E", person: q }; q.held = 3; q.ry = Math.atan2(X.rt.lulu.obj.position.x - q.p.obj.position.x, X.rt.lulu.obj.position.z - q.p.obj.position.z);
    try { if (B.phase === "spoon") { if (B.gossip && !spoonLabel(B, q)) return void await B.gossip(q); if (spoonLabel(B, q)) { q.ry = q.p.obj.rotation.y; return void await slip(X, q); } return void await askedBy(X, q); } B.told = B.told || {}; const k = B.told[c.id] = (B.told[c.id] | 0) + 1; await X.say(c.name, B.phase === "parlor" && k === 1 ? c.miss : k % 2 ? (c.id === "perel" && rung() >= 2 ? KNOWN : c.hi) : c.why, o); if (B.phase === "look" && k === 1) await X.say(c.name, c.why, o); } catch (e) { fail("talk", e); }
}

// ── every frame ──
let clinkT = 0;
export function tick(rt, dt) {
    const B = rt.data.hg; if (!B) return; roomTick(rt, B.T, dt, rt.t); peopleTick(rt, B, dt, B.fast); lighter(rt, B);
    // (whoever the free camera had made see-through is solid in a filmed picture)
    { const f = !!(B.X && B.X.film.on && B.X.film.w > 0.98); if (f && !B.solid) { try { rt.clearFades(); rt.fadePeople(0, true); } catch (e) { /* nobody faded */ } } B.solid = f; }
    const V = B.van; for (const q of B.Q.values()) { if (q.stunt && !B.move.some(m => m.q === q) && q.p.obj.visible) q.p.update(dt, q.pose); if (q.gab > 0) { q.gab -= dt; q.p.over = Object.assign({}, q.pose, { talk: true }); } }
    for (const w of B.waiters) if (w.p.obj.visible && w.stunt && !(B.tray && B.tray.w === w) && !B.move.some(m => m.q === w)) w.p.update(dt, Object.assign({ walk: V && V.walk ? 1.7 : 0 }, w.arms ? { stop: true } : null));
    if (B.cartWalk) B.waiters[0].p.over = { walk: 1.6 }; if (B.tray) B.tray.tick(ctx.dialogOpen ? 0 : dt); bibs(rt, B);
    // (what is heard of them through the glass: forks. When they stop, that is heard too)
    if (!B.T.look && (clinkT -= dt) < 0) { clinkT = 0.5 + Math.random() * 1.6; tone(1900 + Math.random() * 1300, 0.05, "triangle", 0.012, 1700); }
}
export function shut(rt, def) { const B = rt.data.hg; HG.rt = null; def.luluPost = null; try { A.setMusicMuffle(0); } catch (e) { /* */ } if (!B) return; try { if (B.X) B.X.film.drop(); unthin(rt); B.T.dispose(); } catch (e) { /* gone */ } rt.data.hg = null; }
/** What every room of theirs is made of (the friends' table is one more: table.js). */
export const HOUSE_ROOM = { short: "the house", emoji: "🍽️", title: "🍽️ SECONDS", privateHome: true, noWalkOut: true, model: "hungry_kit", models: ["npcMan", "npcWoman", "luluPerson"], music: "../story-relax.mp3", light: "indoor", sky: "#120A14", ceil: RM.H - 0.3, cam: { dist: 5.0, height: 2.6 } };
defineInterior(Object.assign({}, HOUSE_ROOM, {
    id: ROOM, name: "Seconds", tagline: "nobody leaves hungry", needs: () => !!S.cur,
    build(rt) { try { build(rt); } catch (e) { fail("build", e); } }, tick(rt, dt) { try { tick(rt, dt); } catch (e) { fail("tick", e); } },
    dispose(rt) { shut(rt, this); },
}));
export const storyDebug = { HG, SPOTS, low };
