// features/hungry/table.js — 👯 ONE TABLE, UP TO FOUR FRIENDS: the doors → the soup (they see what she takes) → the spoon (a friend has a pocket too) → everybody points → one dessert, a fork each →
// the door, together. It's an evening of its own: her story (state.js › S.cur) isn't touched, nothing is paid, and whoever is excused gets an apron and keeps a finger. What everybody did comes through
// friends.js (rounds); what it means is rules.js, the same on every screen. The room, the people, the ways to vanish, the ladle, the pocket and the ring are the story's.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { closeDialog } from "../../core/dialog.js";
import { defineInterior } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { snd } from "../ruckus/sound.js";
import { Bag } from "../broadway/kit.js";
import { mateFigure } from "../together/rooms.js";
import { _m } from "../wallst/kit.js";
import { CAST, FT, L, SWAIN, byId } from "./data.js";
import * as R from "./rules.js";
import { RM, TB, RUG, seatOf, buildRoom, layTable } from "./room.js";
import { cast, alive, sitAt, toParlor } from "./people.js";
import { pot, cartAt, glug, ladle, share, verdict } from "./soup.js";
import { slip, vote, trayRound } from "./spoon.js";
import { cakeOn, pullPlate } from "./evening2.js";
import { HG, GONE, HOUSE_ROOM, hands, hots, excused, chute, leaveAsk, tableShot, glassShot, tick as houseTick, shut, sw, fail } from "./story.js";
import { S, note, live } from "./state.js";
import * as F from "./friends.js";

export const TROOM = "hungryTable";
const pick = (a, k = Math.random()) => a[Math.floor(Math.abs(k) * a.length) % a.length], fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)), names = l => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
const LATE = "hungry:late", isF = id => !!(F.FR.t && F.FR.t.all.includes(id)), LU = { emoji: "🍽️", color: "#E91E63" };
/** A person as a number, and back: the house's people 0–11, friends 12–15, the tray 99. */
const ix = id => (id === "tray" ? 99 : isF(id) ? 12 + F.FR.t.all.indexOf(id) : CAST.findIndex(c => c.id === id)), id_ = n => (n === 99 ? "tray" : n >= 12 ? F.FR.t.all[n - 12] : CAST[n] ? CAST[n].id : null);
const num = v => typeof v === "number" && Number.isFinite(v), pairs = v => Array.isArray(v) && v.length <= 16 && v.every(p => Array.isArray(p) && num(p[0]) && num(p[1]) && p[1] >= 0), list = v => Array.isArray(v) && v.length <= 16 && v.every(num);

function build(rt) {
    const t = F.FR.t; if (!t) return; t.in = true; const out = R.absent(t.all.length), B = rt.data.hg = { rt, step: "doors", phase: "", trash: [], sp: null, van: null, bibbed: false, friends: true, fall: {}, seat: t.all.slice(), apron: [], left: [], aprons: new Map(), figs: new Map(), get fast() { return HG.fast; }, get test() { return HG.test; } }; HG.rt = rt;
    const T = B.T = buildRoom(rt); cast(rt, B, out); B.absent = out; T.doors(1); hots(rt, B); const X = B.X = hands(rt, B, { S: { step: "doors", seed: t.seed, gone: [], trust: {}, sp: null }, on: () => !!F.FR.t }); layTable(T, alive(B), t.all);
    Object.assign(X, { me: F.FR.me, auto: true, short: id => (isF(id) ? F.nameOf(id) : byId(id).short), nameOf: id => (isF(id) ? F.nameOf(id) : byId(id).name), finish: h => over(X, h), keep() { }, step(s) { X.S.step = B.step = s; note("table", { s }); } }); rt.askLeave = () => leaveAsk(rt, B, X);
    for (const u of t.all) if (u !== X.me) pocketOf(rt, B, X, u); rt.hot({ id: "hgStartNow", x: 1.7, z: -12.4, who: "hg:swain", track: true, r: 1.7, pull: 0.4, label: "🍽️ " + FT.start, enabled: () => B.phase === "doors" && !!B.waiting, action: () => { if (B.waiting) B.waiting.finish(2); } });
    rt.lulu.obj.position.set((t.all.indexOf(X.me) - 1.5) * 0.7, 0, -11.9); rt.lulu.obj.rotation.y = 0; rt.hintFirst = false; rt.lock = true; rt.timers.push({ once: true, t: 0.2, gate: false, fn: () => run(X).catch(e => { if (e === LATE) return late(X).catch(() => null); if (e !== GONE) fail("table", e); }) });
}
async function run(X) { await doors(X); await soup(X); await spoon(X); await dessert(X); await goodbye(X); }

// ── who's here ──
/** The figure of a friend on this screen (together draws it), or null. */
const figure = u => mateFigure(u);
/** After a round: whoever isn't there any more has no chair, and somebody says so. */
async function sync(X) {
    const { B } = X, T = B.T, here = F.here(); if (F.out()) throw LATE; for (const u of B.seat.concat(B.apron)) { if (here.includes(u)) continue; const sat = B.seat.includes(u); B.seat = B.seat.filter(q => q !== u); B.apron = B.apron.filter(q => q !== u); B.left.push(u); if (sat) { T.chair(u, { s: 0 }); T.place(u, false); T.candle(u, false, false); } note("friendGone", {}); if (B.step !== "doors") X.lulu(here.length > 1 ? fill(FT.gone, { who: X.short(u) }) : FT.alone, 3); }
}
/** A round, and everybody's inputs once it's closed; meanwhile() runs every frame. */
async function closed(X, C, meanwhile = null) { X.B.poll = meanwhile; while (!C.closed) await X.wait(0.03); X.B.poll = null; await sync(X); return C.closed; }
/** A friend's pocket: ✋ from behind, when the spoon is in hers. */
function pocketOf(rt, B, X, u) {
    const q = { cid: u, c: { id: u, short: X.short(u), name: X.nameOf(u), kind: 0 }, pose: {}, held: 0, friend: true, p: { get obj() { const f = figure(u); return f ? f.obj : B.nobody || (B.nobody = new THREE.Object3D()); }, act() { } } }; B.figs.set(u, q);
    const h = rt.hot({ id: "hgF" + u.slice(0, 8), x: 0, z: 0, r: 1.5, pull: 0.3, label: () => "🥄 " + fill(L.spoon.slip, { who: X.short(u) }), enabled() { const f = figure(u); if (!f || B.phase !== "spoon" || !B.sp || B.sp.where !== R.LULU || B.sp.owned || !B.seat.includes(u)) return false; h.x = f.obj.position.x; h.z = f.obj.position.z; const o = rt.lulu.obj.position; return R.behind({ x: h.x, z: h.z, ry: f.obj.rotation.y }, o.x, o.z); }, action: () => slip(X, q).catch(e => { if (e !== GONE) fail("slip", e); }) });
}
async function late(X) { const { rt } = X; X.film.drop(); closeDialog(); await rt.say(SWAIN.name, FT.late[0], sw(X.B)); await rt.say(SWAIN.name, FT.late[1], sw(X.B)); over(X, "late"); if (!rt.disposed) rt.leave(); }

// ── 🚪 the doors ──
async function doors(X) {
    const { rt, B } = X, T = B.T, t = F.FR.t; B.phase = "doors"; B.mill = true; toParlor(B); T.over(-8.6); X.film.shot((r, tall) => (tall ? { eye: [0.7, 1.9, -6.6], look: [0.2, 1.2, -12.6], fov: 64 } : { eye: [1.3, 1.8, -7.4], look: [0.3, 1.2, -12.4], fov: 50 }), { inS: 0.05, hard: true }); const C = F.round("a", { who: t.all, mine: 1, secs: F.WAIT.doors, none: () => 0, over: (I, s) => s > 1.2 && Object.values(I).some(v => v === 2) }); C.finish(1);
    B.swain.p.act("bow"); await X.say(SWAIN.name, FT.doors, sw(B)); X.free(true); const missing = () => t.all.filter(u => u !== X.me && !F.inputs()[u]); let bub = 2; B.waiting = C;
    await closed(X, C, dt => { const m = missing(); if (!m.length) B.waiting = null; else if ((bub -= dt) < 0) { bub = 9; rt.bubble(fill(pick(FT.wait), { who: names(m.map(X.short)) }), B.swain.p.obj, 3.4, { hold: true }); } }); B.waiting = null; await quiet(X); X.free(false); snd("knock", 1); const k = { v: 1 }; X.tw(k, { v: 0 }, 1.0, "in", () => T.doors(k.v)); tone(62, 1.2, "sine", 0.4, 38);
    X.film.shot(glassShot, { inS: 0.9, rate: 1.6 }); await X.wait(1.6); B.bibbed = true; rt.lulu.act("wear"); await X.say(SWAIN.name, FT.bibs, sw(B)); note("tableStart", { n: B.seat.length });
}
/** She's in the middle of a talk when a round closes: it's cut short. */
async function quiet(X) { const { rt } = X; for (let i = 0; i < 60 && (ctx.dialogOpen || rt.mode || (rt.busy && !rt.asking)); i++) { if (ctx.dialogOpen && !rt.asking) closeDialog(); await X.wait(0.05); } }
/** A chair at the side stands closer to the table than anybody may walk: while she sits there, the table lets her. */
function solid(X, on) { const { rt, B } = X; if (on) { if (B.tcol) rt.cols.push(B.tcol); B.tcol = null; } else if (!B.tcol) { const i = rt.cols.findIndex(c => c.id === "table"); if (i >= 0) B.tcol = rt.cols.splice(i, 1)[0]; } }
/** She may walk: the camera is behind her, looking where she looks. */
function walkOn(X) { X.free(true); try { if (X.rt.orbitOn && X.rt.orbitOn()) { ctx.cam.free.yaw = X.rt.lulu.obj.rotation.y; ctx.cam.free.release(); } } catch (e) { /* its own camera */ } }
function seatUs(X) {
    const { rt, B } = X, T = B.T, o = rt.lulu.obj; B.mill = false; T.length(layTable(T, alive(B), B.seat)); T.over(5.1); for (const id of alive(B)) sitAt(B, id); B.swain.p.obj.position.set(2.6, 0, 10.4); B.swain.p.obj.rotation.y = -2.4; rt.vel.set(0, 0, 0); rt.faceTo = null; rt.lock = true; solid(X, !B.seat.includes(X.me));
    if (B.seat.includes(X.me)) { const s = seatOf(X.me); o.position.set(s.x, 0.03, s.z); o.rotation.y = s.ry; rt.luluPose = { sit: true }; } else { rt.luluPose = null; const k = B.apron.indexOf(X.me); o.position.set(k % 2 ? -3.3 : 3.3, 0, 2.2 + k * 1.1); o.rotation.y = k % 2 ? Math.PI / 2 : -Math.PI / 2; } X.film.shot(tableShot, { inS: 0.01, hard: true, rate: 1.1 });
}

// ── 🥣 the soup ──
async function soup(X) {
    const { rt, B } = X, T = B.T; X.step("soup"); await X.cut(() => seatUs(X)); B.phase = "table"; const w = B.waiters[0], wp = w.p.obj; let cur = "edna"; const P = B.pot = pot(rt, B), cart = { x: 3.2, z: 9.6 }, put = () => { P.g.position.set(cart.x, 0, cart.z); const s = Math.sign(cart.x) || 1; wp.position.set(cart.x + s * 0.05, 0, cart.z + 0.62); wp.rotation.y = Math.PI; }; for (const id of alive(B).concat(B.seat)) T.place(id, true); wp.visible = true; w.stunt = false; put();
    X.film.shot((r, tall) => { const s = seatOf(cur), d = Math.sign(s.x) || 1, me = cur === X.me; return s.foot ? { eye: tall ? [-0.35, 1.95, 3.15] : [-0.5, 1.6, 2.75], look: tall ? [0.32, 0.86, 0.6] : [0.36, 0.92, 0.5], fov: tall ? 56 : 46 } : me ? { eye: [-d * (tall ? 1.7 : 1.5), 1.95, s.z - 0.6], look: [d * 0.75, 0.92, s.z], fov: tall ? 58 : 48 } : { eye: tall ? [-d * 3.0, 2.9, s.z - 2.3] : [-d * 2.6, 2.35, s.z - 2.0], look: [d * 1.0, 0.95, s.z], fov: tall ? 62 : 48 }; }, { inS: 0.7, rate: 2.2 }); await X.house(FT.rule);
    const gone = B.absent.slice(), poured = {}, go = async id => { cur = id; const [x, z] = cartAt(id), s = Math.sign(x) !== Math.sign(cart.x) || seatOf(id).foot ? 0.75 : 0.5; B.cartWalk = 1; X.tw(cart, { x, z }, s, "inOut", put); await X.wait(s); B.cartWalk = 0; }, talk = new Set(["edna", "lazer", "malka", "perel"]); let left = R.POT;
    const fillUp = async (id, n) => { const q = B.Q.get(id), v = T.bowlPos(id), k = { v: 0 }; if (talk.has(id)) X.bub(id, q.c.grab, 2.2); if (n > 0.02) { const l0 = left; P.pourAt(v, true); X.tw(k, { v: 1 }, 0.3 + n * 0.3, "linear", () => { T.soup(id, n * k.v); P.level(l0 - n * k.v); glug(0.016); }); await X.wait(0.35 + n * 0.3); left = l0 - n; P.pourAt(v, null); T.soup(id, n); P.level(left); } if (talk.has(id)) await X.wait(0.5); };
    for (const id of R.order(gone, B.seat.slice())) {
        if (!isF(id)) { await go(id); await fillUp(id, Math.max(0, Math.min(left, byId(id).take))); continue; } if (!B.seat.includes(id)) continue; await go(id); const mine = id === X.me, C = F.round("p" + ix(id), { who: [id], mine: 0, secs: 24, none: () => 0, ok: num }), l0 = left, v = T.bowlPos(id);
        if (mine) { X.lulu(FT.mine, 2.6); const n = await ladle(X, P, l0, { live: m => C.set(Math.round(m * 100)), stop: () => !!C.closed }); C.finish(Math.round(n * 100)); await closed(X, C); } else { X.lulu(fill(FT.pot, { who: X.short(id) }), 2.6); let was = 0; await closed(X, C, () => { const n = Math.min(R.CAP, l0, (F.inputs()[id] | 0) / 100); P.pourAt(v, n > was); if (n > was) glug(0.016); was = n; T.soup(id, n); P.level(l0 - n); }); }
        const n = Math.max(0, Math.min(l0, R.CAP, (C.closed[id] | 0) / 100)); P.pourAt(v, null); if (!B.seat.includes(id)) continue; poured[id] = n; left = l0 - n; T.soup(id, n); P.level(left); if (!mine) X.lulu(n > 1.3 ? fill(pick(FT.took, n % 1), { who: X.short(id) }) : n < 0.8 ? fill(FT.left, { who: X.short(id) }) : "", 2.4); await X.wait(0.7);
    }
    B.cartWalk = 1; X.tw(cart, { x: -3.2, z: 11.0 }, 1.0, "in", put); await X.wait(1.0); B.cartWalk = 0; P.g.visible = false; wp.visible = false; wp.position.set(-8.6, 0, -11);
    // ── from bowl to bowl, all of them at once ──
    const pot0 = () => R.round(gone, poured, B.seat).bowls, un = v => Object.fromEntries((pairs(v) ? v : []).map(([i, n]) => [id_(i), n / 100])), b = pot0(), C = F.round("s", { who: B.seat.slice(), mine: [], secs: 45, none: () => [], ok: pairs }), thanked = new Set();
    const now = (mine = null) => { const I = F.inputs(), g = {}; for (const u of B.seat) g[u] = u === X.me && mine ? mine : un(I[u]); const r = R.shared(pot0(), g, B.seat); for (const id in r.b) if (Math.abs(r.b[id] - (T.level[id] || 0)) > 0.004) T.soup(id, r.b[id]); Object.assign(b, r.b); for (const u of B.seat) if (u !== X.me && r.gave[u][X.me] > 0.12 && !thanked.has(u)) { thanked.add(u); X.lulu(fill(FT.got, { who: X.short(u) }), 3); } return b; }, pack = g => Object.entries(g).filter(([, n]) => n > 0.01).map(([id, n]) => [ix(id), Math.round(n * 100)]);
    const over_ = (r, tall) => (tall ? { eye: [0, 5.7, -1.0], look: [0, 0.6, 4.35], fov: 74 } : { eye: [0, 4.5, -2.1], look: [0, 0.6, 4.3], fov: 56 });
    if (B.seat.includes(X.me)) { const g = await share(X, b, P, gone, { players: B.seat, stop: () => !!C.closed, live: m => { C.set(pack(m)); now(m); } }); C.finish(pack(g)); } else X.film.shot(over_, { rate: 2 }); if (!C.closed) X.lulu(FT.clearing, 2.4);
    await closed(X, C, () => now()); const gaves = Object.fromEntries(B.seat.map(u => [u, un(C.closed[u])])), r = R.shared(pot0(), gaves, B.seat); for (const id in r.b) T.soup(id, r.b[id]); const m = R.moved(r.b, r.gave); X.film.shot(over_, { rate: 2 }); for (const [f, to] of m) { X.bub(f, byId(f).no, 2.2); B.Q.get(f).p.act("give"); glug(1); T.soup(f, r.b[f]); T.soup(to, r.b[to]); await X.wait(0.8); } await X.wait(0.6);
    const e = await verdict(X, r.b); B.trust = {}; for (const u of B.seat.concat(B.apron)) B.trust[u] = R.soupTrust(gone, { took: poured[u] || 0, gave: r.gave[u] || {}, out: e.out === u ? R.LULU : e.out, why: e.why }); X.S.trust = Object.assign({}, B.trust[X.me]); note("tableSoup", { out: isF(e.out) ? "f" + ix(e.out) : e.out, why: e.why, b: Object.fromEntries(Object.entries(r.b).map(([k, v]) => [ix(k), +v.toFixed(2)])) }); await leaves(X, e.out, true);
    for (const id of alive(B).concat(B.seat)) { T.place(id, true, { bowl: false }); T.soup(id, 0); }
}
/** Somebody goes: one of the house's people in their own way, a friend through the floor. */
async function leaves(X, id, seated, o = {}) { if (isF(id)) return fall(X, id, seated); await excused(X, id, R.wayOf(id, X.S.gone.map(g => g.how)), Object.assign({ seated }, o)); }
async function fall(X, u, seated, quick = false) {
    const { rt, B, film } = X, T = B.T, name = X.short(u); note("fall", { u: ix(u), me: u === X.me }); B.seat = B.seat.filter(q => q !== u); B.apron.push(u);
    if (u === X.me) {
        await chute(X, true); await X.cut(() => { solid(X, true); T.place(u, false); T.candle(u, false, false); T.chair(u, { s: 0 }); B.bibbed = false; B.aproned = true; T.look = 0; rt.luluPose = null; const o = rt.lulu.obj; const lx = 5.2 - B.apron.length * 0.8, mx = lx - 0.7; o.position.set(lx, 0, -10.2); o.rotation.y = -0.8; B.swain.p.obj.position.set(lx - 1.4, 0, -10.6); B.swain.p.obj.rotation.y = 1.1;
            // (before the sofa, her face and the apron to us: she stood behind it with her back turned. The picture is on the two of them, wherever the next waiter stands; an upright phone from further back: it cut them both in half)
            film.shot((r, tall) => ({ eye: tall ? [mx - 0.5, 1.8, -5.5] : [mx - 0.7, 1.6, -7.2], look: [mx, 1.0, -10.4], fov: tall ? 58 : 48 }), { inS: 0.01, hard: true }); }); if (!quick) { await X.say(SWAIN.name, FT.apron[0], sw(B)); rt.lulu.act("wear"); await X.say(SWAIN.name, FT.apron[1], sw(B)); X.lulu(FT.apronLulu, 2.6); await X.wait(1.6); } return;
    }
    const f = figure(u), p = f ? f.obj.position.clone() : null, s = seated ? seatOf(u) : null, x = p ? p.x : s ? s.x : RUG.x, z = p ? p.z : s ? s.z : RUG.z; T.look = 1; film.shot((r, tall) => ({ eye: [x + (x > 0 ? -1 : 1) * 1.1, 1.8, z - (tall ? 3.2 : 2.8)], look: [x, 0.9, z], fov: tall ? 58 : 48 }), { rate: 4 }); await X.house(fill(FT.fall, { who: name })); await X.wait(0.3);
    const hole = new THREE.Mesh(T.own(new THREE.PlaneGeometry(1.2, 1.2)), T.own(new THREE.MeshBasicMaterial({ color: "#060308" }))); hole.rotation.x = -Math.PI / 2; hole.position.set(x, 0.013, z); rt.add(hole); snd("clang"); const k = B.fall[u] = { y: 0 }; X.tw(k, { y: -3.4 }, 0.6, "in", () => { if (seated) T.chair(u, { y: k.y }); }); snd("whistle", 1.2); await X.wait(1.0); hole.removeFromParent(); T.place(u, false); T.candle(u, false, false); T.chair(u, { s: 0 }); X.later(3, () => { delete B.fall[u]; }); X.lulu(fill(pick(FT.fell, x + 0.5), { who: name }), 2.8); T.look = 0; await X.wait(quick ? 1.0 : 2.0);
}

// ── 🥄 the spoon ──
async function spoon(X) {
    const { rt, B } = X, T = B.T, all = () => B.seat.concat(B.apron), order = F.FR.t.all, first = B.seat.length ? order.filter(u => B.seat.includes(u))[Math.floor(R.dice(X.S.seed * 3 + 1)() * B.seat.length)] : "perel"; X.step("spoon"); const st = { n: 0, w: first, owned: false }, blame = []; B.sp = { where: first === X.me ? R.LULU : first, seen: [], told: [], asked: {}, blamed: {}, owned: false }; X.S.sp = B.sp; const Sp = B.sp;
    await X.cut(() => { solid(X, true); toParlor(B); T.over(-6.4); B.mill = true; rt.luluPose = null; const o = rt.lulu.obj, j = order.indexOf(X.me); o.position.set((j - 1.5) * 0.9, 0, -2.4 + (j % 2) * 0.5); o.rotation.y = Math.PI; B.swain.p.obj.position.set(1.7, 0, -12.4); B.swain.p.obj.rotation.y = 0; X.film.shot((r, tall) => (tall ? { eye: [0.6, 3.0, 0.2], look: [0, 1.2, -8], fov: 68 } : { eye: [0.8, 2.6, -0.1], look: [0, 1.2, -8], fov: 58 }), { inS: 0.01, hard: true }); });
    for (const l of FT.spoon) await X.house(l); const away = trayRound(X); let rang = 0, bellT = -1, sent = ""; const row = () => [st.n, ix(st.w), st.owned ? 1 : 0, rang, Sp.seen.map(ix), blame.map(ix)], ok = v => Array.isArray(v) && v.length === 6 && v.slice(0, 4).every(num) && list(v[4]) && list(v[5]), un = v => (ok(v) ? { n: v[0], w: id_(v[1]), owned: !!v[2], rang: !!v[3], seen: v[4].map(id_), blame: v[5].map(id_) } : null);
    const C = F.round("k", { who: all(), mine: row(), secs: 100, none: () => 0, over: (I, s) => { const r = Object.entries(I).map(([u, v]) => [u, un(v)]).filter(a => a[1]), at = r.filter(a => B.seat.includes(a[0])); if (!at.length && s > 8) return true; if (!r.some(a => a[1].rang)) return false; if (bellT < 0) bellT = s; return at.every(a => a[1].rang) || s - bellT > 10; } }); C.ready = false; X.cutOff = () => !!C.closed;
    const mineNow = () => { Sp.where = st.w === X.me ? R.LULU : st.w; Sp.owned = st.owned; }; if (first === X.me) { rt.lulu.act("rummage"); X.lulu(FT.find, 4.2); tone(1500, 0.3, "triangle", 0.1, 1480); }
    B.gossip = q => gossip(X, q, blame); if (B.seat.includes(X.me)) B.ring = () => { rang = 1; B.ring = null; snd("bell"); }; walkOn(X); B.phase = "spoon"; let heard = false;
    await closed(X, C, () => {
        // (she has just moved it / held it up)
        if (st.w === X.me && Sp.where !== R.LULU) { st.n++; st.w = Sp.where; st.owned = false; } else if (st.w === X.me && Sp.owned && !st.owned) { st.n++; st.owned = true; }
        const I = F.inputs(), rows = {}; for (const u in I) if (u !== X.me) { const r = un(I[u]); if (r) { rows[u] = r; if (r.rang && !heard && !rang) { heard = true; snd("bell"); rt.bubble(FT.bell, B.swain.p.obj, 4, { hold: true }); X.lulu(FT.bell, 3); } } }
        rows[X.me] = { n: st.n, w: st.w, owned: st.owned }; const p = R.pocket(rows, first); if (p.n > st.n) { Object.assign(st, p); mineNow(); if (st.w === X.me) { rt.lulu.act("rummage"); X.lulu(FT.cold, 4); tone(1500, 0.3, "triangle", 0.1, 1480); note("cold", {}); } }
        const r = row(), k = JSON.stringify(r); if (k !== sent) { sent = k; C.set(r); }
    });
    B.ring = null; B.gossip = null; await quiet(X); X.cutOff = null; X.free(false); away(); snd("bell"); await X.wait(0.6);
    // ── what everybody did, the same on every screen ──
    const rows = {}, seenBy = {}, blamed = {}; for (const u of all()) { const r = un(C.closed[u]); if (!r) continue; rows[u] = r; seenBy[u] = r.seen; for (const b of r.blame) blamed[b] = (blamed[b] || 0) + 1; } let pk = R.pocket(rows, first); if (pk.w !== "tray" && !B.seat.includes(pk.w) && !B.Q.has(pk.w)) pk = { n: 0, w: "tray", owned: false }; const saw = all().filter(u => seenBy[u] && seenBy[u].length)[0], seed = X.S.seed + 77; note("pocket", { w: ix(pk.w), n: pk.n });
    let V = null; const G = { players: B.seat.slice(), holder: pk.w, saw: saw && pk.n && pk.w !== saw ? [seenBy[saw][0], saw] : null, sawSay: FT.saw, start() { V = F.round("v", { who: all(), mine: -1, secs: 26, none: () => -1, ok: num }); }, stop: () => !!V.closed, async decide(hers) { V.finish(hers == null ? -1 : ix(hers)); const I = await closed(X, V), picks = {}; for (const u of all()) { const t = I[u] >= 0 ? id_(I[u]) : null; if (t && t !== u && t !== "tray" && (B.seat.includes(t) || (B.Q.has(t) && !byId(t).host))) picks[u] = t; }
        const actor = pk.w !== "tray" && isF(pk.w) ? pk.w : saw || first, v = R.votes({ alive: alive(B), players: B.seat.slice(), aprons: B.apron, picks, trusts: B.trust, spoon: pk.w, owned: pk.owned, actor, told: [], blamed, seenBy, seed }); note("tableVote", { out: ix(v.out), n: v.n[v.out], picks: Object.keys(picks).length, h: Object.entries(v.by).map(a => ix(a[0]) + ">" + ix(a[1])).sort().join() }); return v; } };
    const v = await vote(X, G), ring = (q, tall) => (tall ? { eye: [0.4, 4.6, -12.2], look: [0, 0.8, -7], fov: 66 } : { eye: [3.0, 3.6, -11.8], look: [0, 0.8, -7], fov: 54 }); B.phase = "voted"; await leaves(X, v.out, false, { after: ring });
}
/** "Who has it?" Once each: it may be a friend's name she says. */
async function gossip(X, q, blame) {
    const { B } = X, c = q.c, o = { emoji: "🥄", color: "#4A2C5E", person: q, auto: 0 }; await X.say(c.name, c.spoon, o); if (B.sp.asked[c.id] || c.asleep || c.host || !B.seat.includes(X.me)) return; B.sp.asked[c.id] = 1; const who = B.seat.filter(u => u !== X.me).concat([c.id === "edna" ? "perel" : "edna"].filter(i => B.Q.has(i))), i = await X.choose(c.name, fill(FT.who, { who: c.short }), who.map(u => fill(FT.say, { b: X.short(u) })).concat([FT.none]), o);
    if (i < 0 || i >= who.length || X.cutOff && X.cutOff()) return; if ((X.S.trust[c.id] || 0) >= 0) blame.push(who[i]); q.p.act("whisper"); await X.say(c.name, fill(isF(who[i]) ? FT.told[0] : FT.told[1], { b: X.short(who[i]) }), o);
}

// ── 🍰 one dessert, a fork each ──
async function dessert(X) {
    const { rt, B } = X, T = B.T; X.step("cake"); await X.cut(() => { B.phase = "cake"; seatUs(X); T.mood(0.6); T.look = 0; }); if (!B.seat.length) { await X.house(FT.cakeNone); return; }
    const solo = B.seat.length === 1 ? B.seat[0] : null, other = solo ? R.partner(alive(B), B.trust[solo]) : null; for (const l of solo ? FT.cakeOne : FT.cake) await X.house(fill(l, { who: other ? byId(other).short : "" })); const { g } = cakeOn(T), mid = [0, 1.75]; g.position.set(mid[0], TB.y + 0.012, mid[1]); rt.add(g); B.trash.push(g); const me = B.seat.includes(X.me), at = u => { const s = seatOf(u); return s.foot ? [0.05, 1.32] : [Math.sign(s.x) * 0.5, s.z]; };
    X.film.shot((r, tall) => (tall ? { eye: [0.2, 3.1, -1.1], look: [0, 0.7, 1.9], fov: 60 } : { eye: [0.3, 2.9, -1.9], look: [0, 0.7, 2.0], fov: 52 }), { rate: 3 }); await X.house(FT.lift);
    const C = F.round("f", { who: B.seat.concat(B.apron), mine: 0, secs: 30, none: () => 0, ok: num }), said = new Set(); B.poll = () => { if (C.closed && ctx.dialogOpen && !rt.asking) closeDialog(); const I = F.inputs(); for (const u of B.apron) if (I[u] > 2 && !said.has(u)) { said.add(u); const f = figure(u), t = FT.heard[I[u] - 3]; if (u === X.me) X.lulu(t, 4); else if (f && t) rt.bubble(t, f.obj, 4, { hold: true }); snd("knock", 1); } };
    if (me) { const p = await pullPlate(X, g, mid, at(X.me), { up: FT.leave, back: () => true, stop: () => !!C.closed }); C.finish(p === "take" ? 2 : 1); X.tw(g.position, { x: mid[0], z: mid[1] }, 0.3); X.lulu(FT.waiting, 3); } else { const i = await X.choose("Lulu", FT.whisper, FT.whispers, LU); C.finish(i === 0 || i === 1 ? 3 + i : 1); }
    await closed(X, C, B.poll); await quiet(X); const picks = {}; for (const u of B.seat) picks[u] = C.closed[u] === 2 ? "take" : "share"; if (!B.seat.length) return;
    let r; if (B.seat.length === 1) { const u = B.seat[0], w = R.partner(alive(B), B.trust[u]), she = picks[u] === "share", they = R.shares(w, B.trust[u], X.S.seed), out = R.forks(alive(B), w, she, they, B.trust[u]).map(i => (i === R.LULU ? u : i)); r = { out, how: she && they ? "all" : she || they ? "one" : "forks", taker: she && !they ? w : they && !she ? u : null }; } else r = R.dessertOf(B.seat, picks, alive(B)); note("tableCake", { how: r.how, out: r.out.map(ix), taker: r.taker ? ix(r.taker) : -1 }); B.taker = r.taker; await X.wait(0.6);
    if (r.how === "all") { tone(900, 0.4, "triangle", 0.08, 1200); await X.house(FT.all); } else if (r.how === "one") { const p = isF(r.taker) ? at(r.taker) : [Math.sign(seatOf(r.taker).x) * 0.5, seatOf(r.taker).z]; X.tw(g.position, { x: p[0], z: p[1] }, 0.25, "in"); snd("slip"); await X.wait(0.5); await X.house(r.taker === X.me ? FT.oneHer : fill(FT.one, { who: X.short(r.taker) })); X.lulu(r.taker === X.me ? FT.takeSay : r.out.includes(X.me) ? FT.oneSay : "", 2.6); await X.wait(1.4); } else { X.tw(g.position, { y: 0.02, x: 1.3, z: 0.2 }, 0.5, "in"); snd("smash"); await X.wait(0.6); await X.house(FT.forks); }
    for (const id of r.out.filter(isF).concat(r.out.filter(i => !isF(i)))) { if (isF(id)) await fall(X, id, true, r.out.length > 1); else await leaves(X, id, true); } g.visible = false;
}

// ── 🚪 the door, all of them ──
async function goodbye(X) {
    const { rt, B } = X, T = B.T, order = F.FR.t.all; X.step("door"); const C = F.round("z", { who: F.here(), mine: 1, secs: 25, none: () => 1 }); C.finish(1); await closed(X, C); const stay = order.filter(u => B.seat.includes(u)), mine = stay.includes(X.me), with_ = F.here().filter(u => u !== X.me).map(X.short);
    await X.cut(() => { solid(X, true); toParlor(B); T.mood(1); T.over(-9.5); T.look = 0; B.mill = true; rt.luluPose = null; const o = rt.lulu.obj, j = order.indexOf(X.me); o.position.set((j - 1.5) * 0.8, 0, -12.0); o.rotation.y = Math.PI; B.swain.p.obj.position.set(2.7, 0, -12.6); B.swain.p.obj.rotation.y = -0.9; X.film.shot((r, tall) => (tall ? { eye: [0.5, 2.5, -6.4], look: [0, 1.3, -13.4], fov: 64 } : { eye: [0.7, 2.2, -7.0], look: [0, 1.4, -13.4], fov: 52 }), { inS: 0.01, hard: true }); }); await X.house(stay.length ? fill(FT.end, { who: names(stay.map(X.short)) }) : FT.endNone);
    await X.say(SWAIN.name, FT.door, sw(B)); walkOn(X); B.phase = "door"; let done = false, h = null; try { h = ctx.hands && ctx.hands.open && ctx.hands.open({ id: `hungry:door:${F.FR.t.key}`, rt, kind: "count", need: 9, at: { x: 0, z: RM.D / -2 + 0.5, h: 0 }, grips: [-0.45, 0.45, -1.2, 1.2].map(x => ({ x, z: 0.62, h: Math.PI, high: 1.05 })), label: "🚪 " + FT.pull, word: FT.word, draw(s) { T.doors(Math.max(0, s.tip ? s.p * 0.12 : 0)); }, done(r) { done = true; note("doorHands", { mine: !!(r && r.mine), n: r ? r.n : 0 }); } }); } catch (e) { h = null; }
    if (!h) { let go = null; const p = new Promise(r => { go = r; }); rt.hot({ id: "hgPull", x: 0, z: RM.D / -2 + 1.1, r: 1.9, pull: 0.5, label: "🚪 " + FT.pull, enabled: () => !done && B.phase === "door", action: async () => { for (let i = 0; i < 3; i++) { snd("rattle"); rt.lulu.act("push"); await rt.wait(0.45); } go(); } }); p.then(() => { done = true; }); }
    for (let t = 0; !done && t < 50; t += 0.1) { if (B.test && B.test.door) { done = true; break; } await X.wait(0.1); } if (h) h.close(); B.phase = "bye"; X.free(false); await quiet(X); if (B.fast) await X.wait(0.1); B.swain.p.act("bow"); const k = { v: 0.1 }; X.tw(k, { v: 1 }, 1.0, "inOut", () => T.doors(k.v)); await X.say(SWAIN.name, FT.push, sw(B)); X.lulu(with_.length ? pick(FT.bye) : FT.hug, 3); await X.wait(2.2); over(X, mine ? (B.taker === X.me ? "took" : "stayed") : "excused", with_); if (!rt.disposed) rt.leave();
}
/** It's over for her: what stays is what people say. Nothing is paid, nothing of her own evening is touched. */
function over(X, how, with_ = null) {
    if (X.done) return; X.done = true; const w = with_ || F.here().filter(u => u !== X.me).map(X.short); S.tables = (S.tables | 0) + (how === "late" ? 0 : 1); saveSoon(); note("tableDone", { how }); F.close(how); if (how === "late") return; emit("stat", { id: "hungryEvenings", n: 1 }); emit("hungry:table", { how, with: w.length ? names(w) : "nobody", n: w.length });
    try { if (ctx.react && ctx.react.did && how !== "left") ctx.react.did("hungry:table", { stayed: { trusted: 1, kind: 1 }, took: { feared: 1, trusted: -1 }, excused: { wild: 1 } }[how] || {}, ["gold"], "hungry"); } catch (e) { /* no react */ }
}

// ── every frame ──
const AP = 64;
/** An apron over whoever is excused, hers and her friends'. */
function apronOn(B, key, person) { let m = B.aprons.get(key); const b = person.limbs && person.limbs.Body; if (!m) { const g = new Bag(); g.slab("#FFFFFF", 0, 0.88, 0.235, 0.36, 0.52, 0.014, -0.04).slab("#F1EDE4", 0, 0.8, 0.25, 0.2, 0.14, 0.012, -0.04).cyl("#FFFFFF", 0, 1.12, 0.01, 0.2, 0.03, { seg: 14 }); m = g.mesh(B.T.own); m.name = "HgApron"; m.castShadow = false; m.matrixAutoUpdate = false; B.rt.add(m); B.aprons.set(key, m); } const s = b || person.obj; s.updateWorldMatrix(true, false); m.matrix.copy(s.matrixWorld); m.matrixWorldNeedsUpdate = true; m.visible = person.obj.visible; m.userData.worn = 0; }
function tick(rt, dt) {
    const B = rt.data.hg; if (!B || !F.FR.t) return; F.tick(dt); if (B.poll) { try { B.poll(dt); } catch (e) { B.poll = null; fail("poll", e); } } houseTick(rt, dt); for (const m of B.aprons.values()) if (++m.userData.worn > 3) m.visible = false;          // (nobody in it any more: a friend walked out and her apron stayed, in the air)
    if (B.aproned) apronOn(B, "me", rt.lulu); const I = B.T.I.bib; let i = I.count; if (I.count === 1 && !B.Q.size) i = 0;
    for (const u of B.seat) { if (u === B.X.me) continue; const f = figure(u); if (!f || !B.bibbed && !B.aproned || i >= 13) continue; const b = (f.limbs && f.limbs.Body) || f.obj; b.updateWorldMatrix(true, false); I.setMatrixAt(i++, _m.copy(b.matrixWorld)); } if (i > I.count) { I.count = i; I.instanceMatrix.needsUpdate = true; }
}
defineInterior(Object.assign({}, HOUSE_ROOM, {
    id: TROOM, name: "Seconds, a table for friends", tagline: "nobody leaves hungry", needs: () => !!F.FR.t && live(),
    build(rt) { try { build(rt); } catch (e) { fail("build table", e); } }, tick(rt, dt) { try { tick(rt, dt); } catch (e) { fail("tick table", e); } },
    shareBits: rt => { const B = rt.data.hg; return B && B.aproned ? AP : 0; },
    mate(rt, person, bits, dt, who) { const B = rt.data.hg; if (!B) return; const k = B.fall[who && who.uid]; if (k) person.obj.position.y = k.y; if (bits & AP) apronOn(B, who.uid, person); },
    dispose(rt) { const B = rt.data.hg; if (B && B.X && !B.X.done) over(B.X, "left"); shut(rt, this); },
}));
F.wire(TROOM);
