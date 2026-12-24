// features/hands/moments.js — 🙌 MOMENTS FOR WHOEVER IS THERE: now and then something in town needs hands. Which, where and when is the world clock and a seed: everybody
// near sees the same one, 0 messages. Done = everybody hears it (net.js), and the room keeps one note, so whoever comes later finds it done. It stays the way it was left until the
// next one. Each kind lives in its own file and registers itself: addMoment({ id, w, town(id), room (m each way without a parked car), build(M) → { group, open: {…ctx.hands.open's o}, tick?(dt, M), done?(r, M) } }).
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { PL, streetPoint, headingOf, toLocal, toWorld, wH } from "../town/plan.js";
import { bubble } from "../foot/bubbles.js";
import { drop } from "../jerusalem/geo.js";
import { LINES } from "./words.js";

/** every: a new one each so many seconds of the world clock · live: how long it's there · per: at once in one town · near / far: built / gone (m). */
export const TUNE = { every: 600, live: 560, per: 2, near: 75, far: 100, towns: ["midwood", "lakewood"] };
export const KINDS = [];
export const addMoment = m => { KINDS.push(m); KINDS.sort((a, b) => (a.id < b.id ? -1 : 1)); return m; };
export const MO = { up: new Map(), t: 0, force: null, list: null, listOf: null, log: [] };
const S = store("hands", { done: [], n: 0 });          // done: the last ones she saw finished (a reload doesn't bring them back) · n: how many she helped with
const h01 = (a, b) => { let h = Math.imul((a | 0) ^ 0x2545F491, 0x9E3779B1) ^ Math.imul((b | 0) + 0x6C8E9CF5, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0xC2B2AE3D); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const clockS = () => { try { if (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on()) return ctx.worldClock.now() / 1000; if (ctx.party && ctx.party.active && ctx.party.synced) return ctx.party.clock() / 1000; } catch (e) { /* alone */ } return Date.now() / 1000; };
const rest = () => { if (MO.force && MO.force.rest != null) return MO.force.rest; try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };

/** Free kerb, the same list on every screen (the parked cars are the town's own, from its seed): [{ x, z, h, st, u, side }] in the town's metres. */
export function kerbs() {
    const D = ctx.town && ctx.town.debug && ctx.town.debug.S, T = D && D.T; if (!T || !ctx.town.active) return []; if (MO.listOf === T) return MO.list;
    const out = [], home = ctx.town.spot && ctx.town.spot("luluHome"), hq = home && toLocal(home.x, home.z, {});
    for (const st of PL.STREETS) { if (!st.parkLane) continue; for (let k = 0; k < st.cross.length - 1; k++) for (let u = st.cross[k].a + 24; u <= st.cross[k + 1].a - 24; u += 4) for (const side of [-1, 1]) {
        if ((D.def.clearParking || []).some(c => c.street === st.name && u > c.from - 6 && u < c.to + 6)) continue; const p = streetPoint(st, u, side * st.park, {}), hx = Math.sin(st.h), hz = Math.cos(st.h);
        if (hq && Math.hypot(hq.x - p.x, hq.z - p.z) < 26) continue; if (T.parked.some(b => { const dx = b.x - p.x, dz = b.z - p.z; return Math.abs(dx * hx + dz * hz) < 6.6 && Math.abs(-dx * hz + dz * hx) < 3; })) continue;
        let free = 99; for (const b of T.parked) { const dx = b.x - p.x, dz = b.z - p.z; if (Math.abs(-dx * hz + dz * hx) < 3) free = Math.min(free, Math.abs(dx * hx + dz * hz)); }
        out.push({ x: p.x, z: p.z, h: headingOf(st, side), st, u, side, free }); } }
    MO.listOf = T; return (MO.list = out);
}
/** What's on in this town now: [{ key, kind, at, seed }] (pure in the clock and the town). */
export function now(T = clockS(), town = ctx.town && ctx.town.id) {
    if (!ctx.hands.on || !TUNE.towns.includes(town) || !KINDS.length) return []; const L = kerbs(); if (!L.length) return []; if (MO.force && MO.force.at) { const m = KINDS.find(x => x.id === MO.force.kind), Q = m && m.room ? L.filter(o => o.free >= m.room) : L, at = MO.force.at === true ? Q[Math.min(Q.length - 1, MO.force.i | 0)] : MO.force.at; return m ? [{ key: `${town}:f:${MO.force.n | 0}`, m, at, seed: 5 }].filter(o => o.at) : []; }
    if (rest()) return []; const k = Math.floor(T / TUNE.every), tn = town.length * 31 + town.charCodeAt(0), out = []; if (T - k * TUNE.every > TUNE.live) return [];
    const fit = KINDS.filter(m => !m.town || m.town(town)), W = fit.reduce((a, m) => a + (m.w || 1), 0);
    for (let j = 0; j < TUNE.per; j++) { let r = h01(k, tn + j * 17) * W, m = fit[0]; for (const x of fit) { r -= x.w || 1; if (r <= 0) { m = x; break; } } if (out.some(o => o.m === m)) m = fit[(fit.indexOf(m) + 1) % fit.length];
        const Q = m.room ? L.filter(o => o.free >= m.room) : L; if (!Q.length) continue; const half = Q.length / TUNE.per, i = Math.floor(j * half + h01(k, tn + j * 17 + 5) * half); if (!out.some(o => o.m === m || Math.hypot(o.at.x - Q[i].x, o.at.z - Q[i].z) < 60)) out.push({ key: `${town}:${k}:${j}`, m, at: Q[i], seed: Math.floor(h01(k, tn + j * 17 + 9) * 1e6) }); }
    return out;
}
const her = () => (ctx.state === "footRun" && ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.state === "playing" && ctx.car && ctx.car.pos) || null;
const mark = key => { if (!S.done.includes(key)) { S.done.push(key); while (S.done.length > 16) S.done.shift(); saveSoon(); } };

function build(o) {
    const w = toWorld(o.at.x, o.at.z, {}), M = { key: o.key, id: "moment:" + o.key, m: o.m, seed: o.seed, side: o.at.side || 1, x: w.x, z: w.z, h: wH(o.at.h), done: S.done.includes(o.key), t: 0, cols: [], folk: [], sayT: 1.5, rnd: i => h01(o.seed, i) };
    /** A spot in the thing's own frame (x right, z ahead) → the world. */ M.at = (x, z, out = {}) => { const c = Math.cos(M.h), s = Math.sin(M.h); out.x = M.x + x * c + z * s; out.z = M.z - x * s + z * c; return out; };
    M.solid = (x, z, r, kind = "table") => { const q = M.at(x, z); try { const c = ctx.town.addCollider({ x: q.x, z: q.z, r, kind }); if (c) { c.r0 = r; M.cols.push(c); } return c; } catch (e) { return null; } };
    /** Somebody who belongs to it, standing at (x, z), looking along h (its own frame). */
    M.person = (key, x, z, h, colors) => { const f = { p: null, x, z, h, say: (t, s = 2.6) => { if (f.p) bubble(f.p.obj, t, s); } }; M.folk.push(f); const put = () => { if (MO.up.get(o.key) !== M || !models[key]) return; f.p = spawnPerson(key, { colors }); const q = M.at(x, z); f.p.obj.position.set(q.x, 0.05, q.z); f.p.obj.rotation.y = M.h + h; ctx.scene.add(f.p.obj); }; ensureModels([key]).then(put, () => {}); return f; };
    MO.up.set(o.key, M); let B = null; try { B = o.m.build(M); } catch (e) { console.error("[hands] build " + o.m.id, e); } if (!B) { MO.up.delete(o.key); return; } M.B = B; if (B.group) { B.group.position.set(M.x, 0, M.z); B.group.rotation.y = M.h; ctx.scene.add(B.group); }
    if (M.done) { if (B.rest) B.rest(M); } else M.h$ = ctx.hands.open(Object.assign({ at: { x: M.x, z: M.z, h: M.h } }, B.open, MO.force && MO.force.need ? { need: MO.force.need } : {}, { id: M.id, done: r => over(M, r) })); MO.log.push({ ev: "up", key: o.key, kind: o.m.id });
}
function over(M, r) {
    if (M.done) return; M.done = true; M.doneT = 0; mark(M.key); if (r.mine) { S.n++; saveSoon(); }
    if (r.mine && !r.late && ctx.mp && ctx.mp.note && !(r.people[0] && !r.people[0].me)) try { ctx.mp.note(ctx.mp.memKey("hands", M.key), { hd: M.key }, TUNE.every * 1000); } catch (e) { /* only here */ }
    try { if (M.B.done) M.B.done(r, M); } catch (e) { console.error("[hands] done " + M.m.id, e); } emit("hands:moment", Object.assign({ moment: M.m.id, key: M.key, x: M.x, z: M.z }, r)); MO.log.push({ ev: "done", key: M.key, n: r.n, mine: r.mine });
}
function clear(key) { const M = MO.up.get(key); if (!M) return; MO.up.delete(key); if (M.h$) M.h$.close(); for (const f of M.folk) if (f.p) f.p.obj.removeFromParent(); for (const c of M.cols) c.r = 0.001; if (M.B && M.B.drop) M.B.drop(M); else if (M.B && M.B.group) drop(M.B.group); }
on("mp:note", e => { const k = e && e.d && e.d.hd; if (typeof k !== "string" || k.length > 40) return; mark(k); const M = MO.up.get(k); if (M && !M.done && !ctx.hands.endIf(M.id)) over(M, { id: M.id, mine: false, n: 1, people: [], late: true, figures: [] }); });

function tick(dt) {
    for (const M of MO.up.values()) { M.t += dt; if (M.done) M.doneT = (M.doneT || 0) + dt; for (const f of M.folk) if (f.p) { if (ctx.foot && ctx.foot.active && ctx.foot.pos && Math.hypot(ctx.foot.pos.x - M.x, ctx.foot.pos.z - M.z) < 7) f.p.glance(ctx.foot.pos.x, ctx.foot.pos.z, 1.2); f.p.update(dt, f.pose || {}); } if (M.B && M.B.tick) try { M.B.tick(dt, M); } catch (e) { console.error("[hands] tick " + M.m.id, e); } }
    if ((MO.t -= dt) > 0) return; MO.t = 0.5; const p = ctx.town && ctx.town.active ? her() : null; if (!p) { if (MO.up.size && ctx.state !== "interior") for (const k of [...MO.up.keys()]) clear(k); return; }
    const L = now(); for (const [k, M] of MO.up) if (Math.hypot(M.x - p.x, M.z - p.z) > TUNE.far || (!L.some(o => o.key === k) && !(M.h$ && M.h$.n))) clear(k);
    for (const o of L) { if (MO.up.has(o.key)) continue; const w = toWorld(o.at.x, o.at.z, {}); if (Math.hypot(w.x - p.x, w.z - p.z) < TUNE.near) build(o); }
}
hook("tick", dt => { if (ctx.paused || !ctx.hands || !ctx.hands.on) return; tick(dt || 1 / 60); }, -10);
on("town:leave", () => { for (const k of [...MO.up.keys()]) clear(k); MO.listOf = null; }); on("title", () => { for (const k of [...MO.up.keys()]) clear(k); });
/** "Kugel Kid and Pink 47" (not hers: the person talking looks at her). */
export const names = r => { const n = r.people.filter(p => !p.me).map(p => p.name); return n.length < 2 ? n[0] || "" : n.slice(0, -1).join(", ") + " and " + n[n.length - 1]; };
/** Whoever stands beside it and talks: their lines (words.js), glad when it's done. f: M.person's · id: the words. */
export function talker(M, f, id) {
    const L = LINES[id], pick = a => a[Math.floor(Math.random() * a.length)];
    return {
        done(r) { f.pose = { cheer: true }; f.cheerT = 2.6; if (r.late) return; const n = names(r); M.sayT = 9; if (r.mine) f.say(n ? pick(L.more).replace("{n}", n) : pick(L.one), 4.5); },
        tick(dt) { if (f.cheerT > 0 && (f.cheerT -= dt) <= 0) f.pose = {}; if ((M.sayT -= dt) > 0) return; const p = ctx.foot && ctx.foot.active && ctx.foot.pos; M.sayT = 7 + Math.random() * 5; if (!p || Math.hypot(p.x - M.x, p.z - M.z) > 14 || ctx.dialogOpen) return; f.say(pick(M.done ? L.rest : M.h$ && M.h$.n ? L.go : L.wait), 3); },
    };
}
Object.assign(ctx.hands.debug, { MO, S, KINDS, TUNE, kerbs, now, clear });
