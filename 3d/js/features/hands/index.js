// ─────────────────────────────────────────────────────────────────────────
//  features/hands — 🙌 MANY HANDS (roadmap 120, ci/manyhands): one thing in the world, and whoever is there can put her hands on it. Walk up, ✋ HELP: no invitation,
//  friends and strangers alike. Everybody sees who's on it, how far it is and how it ended; more hands are quicker, one pair is always enough.
//    rules.js pure (Node test `handsrules`) · net.js who else is on it · body.js the hands you see · hud.js the ring · data.js the words
//  ctx.hands = { on, open(o) → handle | null, get(id), wire(), let(), debug }         the contract, with examples: 3d/docs/next/ci-manyhands.md
//  events hands:on { id, kind } · hands:off { id } · hands:done { id, kind, mine, n, people: [{ name, me, w }], late }
//  0 messages while they work (≈ 30 bytes on the update she already sends), 1 when it's done. Nothing in Dina's mode. `?hands=0` off; tests &enable=…hands.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import { tone } from "../parking/sfx.js";
import * as R from "./rules.js";
import { ID, SWITCH, WORD, HOW, L } from "./data.js";
import { N, ME, listen, onIt, nameOf, sumOf, setMine, sayEnd, wireNow, OFF } from "./net.js";
import * as BODY from "./body.js";
import * as HUD from "./hud.js";

{ const q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get(ID); if (q === "0" || q === "off") SWITCH.on = false; }
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
const live = () => SWITCH.on && ctx.enabled(ID) && !dina();
const THINGS = new Map();               // id → the open thing
const V = { me: null, pilot: null, t: 0, told: {}, say: 0, linger: [] };
const pickOf = a => a[Math.floor(Math.random() * a.length)];
/** The clock everybody at it pulls to, in seconds: the world's, a group's, else her own. */
export const clock = () => { try { if (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on()) return ctx.worldClock.now() / 1000; if (ctx.party && ctx.party.active && ctx.party.synced) return ctx.party.clock() / 1000; } catch (e) { /* alone */ } return ctx.time || 0; };

/** Where the thing stands at p (0…1): { x, y, z, h }, the world's metres (a room's own in a room). */
function poseAt(o, p) {
    if (typeof o.at === "function") return o.at(p); if (!o.to) return o.at; const a = o.at, b = o.to, d = Math.atan2(Math.sin((b.h || 0) - (a.h || 0)), Math.cos((b.h || 0) - (a.h || 0)));
    return { x: a.x + (b.x - a.x) * p, y: (a.y || 0) + ((b.y || 0) - (a.y || 0)) * p, z: a.z + (b.z - a.z) * p, h: (a.h || 0) + d * p };
}
/** A grip in the world: where she stands and which way she looks. */
function gripAt(T, i) {
    const g = T.grips[i], q = T.pose, c = Math.cos(q.h || 0), s = Math.sin(q.h || 0), w = { x: q.x + g.x * c + g.z * s, y: 0, z: q.z - g.x * s + g.z * c, h: (q.h || 0) + g.h };
    w.y = T.o.floor ? T.o.floor(w.x, w.z) : g.y || 0; return w;
}
/** Round it, looking at it (the default when no grips are given). */
const ring = (n, r) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return { x: Math.sin(a) * r, z: Math.cos(a) * r, h: a + Math.PI }; });

/**
 * Something to put hands on. The same `id` on every screen. o:
 *   id · kind "push" | "count" | "hold" | "carry" | "chain" · need: how many seconds one good pair of hands takes · max (≤ 6)
 *   at: { x, y?, z, h } or p => ({ x, y, z, h }) · to: { … } where it ends (optional: it goes there in a straight line)
 *   grips: [{ x, z, h, high?, y? }] in the thing's own frame (x right, z ahead; h = which way she looks) · reach (1.6 m)
 *   floor(x, z): how high the ground is there (a ramp, stairs) · rt: the room it stands in (features/interiors): everything is then in the room's metres
 *   pace(): 0…1, how much everybody's work counts right now (somebody's looking: hold still). From clock(), so every screen stops at the same moment
 *   label: "HELP WITH THE COUCH" · word: what the ring says · can(): may she take hold now
 *   draw(s): every frame while open: s = { p, pose, n, hands: [{ grip, q, me, name }], tip: { x, z }, beat: 0…1, over } · hers to move her model by
 *   done(r): once, on every screen that has it open: { mine, n, people, late }
 */
function open(o) {
    if (!live() || !o || !o.id || !o.at) return null; if (THINGS.has(o.id)) THINGS.get(o.id).handle.close();
    const kind = R.KINDS[o.kind] ? o.kind : "push", max = Math.max(1, Math.min(6, (o.grips && o.grips.length) || o.max || 4)), key = R.keyOf(o.id);
    const T = { o, id: String(o.id), key, kind, max, grips: (o.grips || ring(max, o.r || 1.1)).slice(0, max), tally: new R.Tally(Math.max(3, o.need || 30)), p: 0, pose: null, hands: [], over: false, names: new Map(), rm: null };
    T.pose = poseAt(o, 0); const S = sumOf(key); if (S) for (const [u, w] of S) T.tally.say(u, w); T.p = T.tally.p; T.pose = poseAt(o, T.p);
    T.handle = {
        id: T.id, get p() { return T.tally.p; }, get shown() { return T.p; }, get over() { return T.over; }, get n() { return T.hands.length; }, get mine() { return !!V.me && V.me.T === T; }, get pose() { return T.pose; },
        hands: () => T.hands.map(h => ({ name: h.name, me: h.me, grip: h.grip, q: h.q })), join: (i = null) => join(T, i), leave: () => { if (V.me && V.me.T === T) leave("asked"); }, close: () => shut(T), figures: () => BODY.drawn(key), _T: T,
    };
    THINGS.set(T.id, T); if (N.ends.has(key) || T.tally.done) setTimeout(() => { if (THINGS.get(T.id) === T) finish(T, true); }, 0);
    T.host = o.rt ? roomHost(o.rt) : STREET; T.rm = T.host.spot(T); return T.handle;
}
function shut(T) { if (V.me && V.me.T === T) leave("closed"); if (T.rm) T.rm(); T.rm = null; BODY.drop(T.key); if (THINGS.get(T.id) === T) THINGS.delete(T.id); }

// ── ✋ ──
/** The free grip nearest to her, within reach: its place, or null. */
function nearGrip(T, at) { let b = null, bd = T.o.reach || 1.7; for (let i = 0; i < T.max; i++) { if (T.hands.some(h => h.grip === i)) continue; const w = gripAt(T, i), d = Math.hypot(w.x - at.x, w.z - at.z); if (d < bd) { bd = d; b = { i, w }; } } return b; }
const spotOf = T => ({
    r: T.o.reach || 1.7, short: "HELP", get first() { return !!T.o.first; },
    pos() { if (!live() || T.over || V.me || !STREET.free() || (ctx.law && ctx.law.chasing) || (T.o.can && !T.o.can())) return null; const n = nearGrip(T, ctx.foot.pos); return n ? n.w : null; },
    label: () => T.o.label || "🙌 HELP", act: () => join(T),
});

// ── where she is: out on the street (foot's script), or in a room (its mode) ──
const STREET = {
    free: () => !!(ctx.foot && ctx.foot.pos && ctx.foot.phase === "walk"), pos: () => ctx.foot.pos, her: () => { const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; return F ? F.lulu : null; },
    spot: T => (ctx.foot && ctx.foot.addSpot ? ctx.foot.addSpot(spotOf(T)) : null), say: (p, t, s) => ctx.foot.say(p.obj, t, s),
    start: (M, word) => ctx.foot.script({ tap: true, hand: true, handWord: word, netAnim: 0, update: (dt, P, F) => step(M, dt, P, F), abort: () => { if (V.me === M) leave("abort", true); } }),
    look: (w, a) => { if (ctx.foot.faceClear) ctx.foot.faceClear({ x: w.x, y: 0, z: w.z }, w.h + a); },
    stand(M, dt, x, z, w, F) { F.pos.x = x; F.pos.z = z; F.vel.set(0, 0, 0); F.h = w.h; M.y = w.y; F.lulu.obj.position.set(x, w.y, z); }, after: (p, dt, v) => p.update(dt, { walk: v }),
};
const roomHost = rt => ({
    rt, free: () => !rt.disposed && rt.ready && !rt.mode && !rt.busy && !rt.lock && !rt.leaving && !ctx.dialogOpen, pos: () => rt.lulu.obj.position, her: () => (rt.disposed ? null : rt.lulu), say: (p, t, s) => { if (rt.bubbles) rt.bubbles.say(t, p.obj, s); },
    spot(T) { const h = rt.hot({ id: "hands:" + T.id, x: 0, z: 0, r: T.o.reach || 1.3, label: () => T.o.label || "HELP", enabled: () => { if (!live() || T.over || V.me || (T.o.can && !T.o.can())) return false; const n = nearGrip(T, rt.lulu.obj.position); if (!n) return false; h.x = n.w.x; h.z = n.w.z; return true; }, action: () => { T.want = 1; } }); return () => { const i = rt.hots.indexOf(h); if (i >= 0) rt.hots.splice(i, 1); }; },
    start(M) { rt.runMode({ up: "" /* (the ring's own "Let go") */, tap: true, prompt: "", update: (r, dt, P) => !step(M, dt, P, null), stop: () => { if (V.me === M) leave("abort", true); } }); return true; },
    look: () => { }, stand(M, dt, x, z, w) { rt.lulu.obj.position.x = x; rt.lulu.obj.position.z = z; rt.vel.set ? rt.vel.set(0, 0, 0) : (rt.vel.x = rt.vel.z = 0); }, after() { /* the room moves her itself */ },
});

// ── her own hands ──
function join(T, want = null) {
    if (!live() || T.over || V.me || !T.host.free()) return false; const at = T.host.pos(), n = want != null ? { i: want } : nearGrip(T, at); if (!n) return false;
    const g = R.gripFor(ME, n.i, onIt(T.key), T.max); if (g < 0) return false;
    const M = V.me = { T, grip: g, w: T.tally.of(ME), q: 0, qT: 0, lvl: 0.72, last: null, from: { x: at.x, z: at.z }, k: 0, t: 0, back: false, px: at.x, pz: at.z, hits: 0, stick: 0 };
    if (!T.host.start(M, T.o.word || WORD[T.kind])) { V.me = null; return false; }
    HUD.show(T.kind, T.o.word || WORD[T.kind], () => { M.back = true; }); if (!V.told[T.kind]) { V.told[T.kind] = 1; M.how = 6; }
    const w = gripAt(T, g); if (T.o.look !== false) T.host.look(w, T.o.look || 0.75); publish(M); if (ctx.mp && ctx.mp.flush) ctx.mp.flush(1);
    say(pickOf(L.on), 2.4); emit("hands:on", { id: T.id, kind: T.kind }); return true;
}
function publish(M, off = false) { const T = M.T, on = onIt(T.key), here = new Set(on.map(h => h.uid)), rest = []; for (const [u, w] of T.tally.w) if (u !== ME && !here.has(u)) rest.push([u, w]); setMine({ key: T.key, uid: ME, grip: off ? OFF : M.grip, w: M.w, q: T.kind === "carry" ? Math.min(1, M.lvl) * 9 : M.q, rest }); }
function leave(why, quiet = false) {
    const M = V.me; if (!M) return; V.me = null; HUD.hide(); BODY.letGo(M.T.host.her()); if (M.y > 0.02 && !M.T.o.rt && ctx.foot.debug.F) { const F = ctx.foot.debug.F; F.y = F.ground = M.y; }          // (on a ramp: foot takes her off the ground's own height again)
    publish(M, true); if (ctx.mp && ctx.mp.flush) ctx.mp.flush(1); V.linger = [M.T.key, performance.now() + 3200];              // (her last number stays on her updates for a moment, hands off: nobody misses it, nobody sees her standing there)
    if (!quiet && why === "back") say(pickOf(L.off), 2.2, M.T); emit("hands:off", { id: M.T.id, why });
}
const say = (t, s, T = V.me && V.me.T) => { const p = T && T.host.her(); if (p && ctx.time - V.say > 3) { V.say = ctx.time; T.host.say(p, t, s); } };
const paceOf = T => { if (!T.o.pace) return 1; let v = 1; try { v = +T.o.pace(); } catch (e) { console.error("[hands] pace " + T.id, e); } return v >= 0 && v <= 1 ? v : 1; };
/** Tests + filming (debug.pilot(q)): she pulls by herself, 3 on the beat · 1 whenever · 0 only stands there. */
const pilot = (M, B) => (!V.pilot ? false : M.T.kind === "carry" ? M.lvl < 0.62 : M.last !== B.n && (V.pilot === 3 ? Math.abs(B.off) < 0.12 : Math.abs(B.off) > B.period * 0.38));
/** One frame with her hands on it (foot's script). → still on it */
function step(M, dt, P, F) {
    const T = M.T; if (V.me !== M) return false; if (T.over) { leave("done", true); return false; }
    if (M.back || (P && (P.back || P.jump) && M.t > 0.4)) { leave("back"); return false; }
    M.t += dt; M.k = Math.min(1, M.k + dt / 0.35); if (M.how > 0) M.how -= dt;
    // whoever came first keeps the corner
    const others = onIt(T.key), g = R.gripFor(ME, M.grip, others, T.max); if (g < 0) { leave("full"); return false; } if (g !== M.grip) { M.grip = g; M.k = 0; const q = T.host.pos(); M.from = { x: q.x, z: q.z }; }
    const C = clock(), order = [M.grip, ...others.map(o => o.grip)].sort((a, b) => a - b), B = T.kind === "carry" ? { off: 9, n: 0, period: 1 } : R.beat(T.kind, C, order.indexOf(M.grip), order.length);
    const alone = !others.some(o => o.q > 0), k = R.gain(others.map(o => o.q)) * paceOf(T), press = V.pilot != null ? pilot(M, B) : !!(P && (P.interact || P.confirm)); if (P) P.interact = P.confirm = false;
    if (T.kind === "carry") {
        if (press) { const was = M.lvl; M.lvl = R.lift(M.lvl); tone(200 + M.lvl * 160, 0.08, "triangle", 0.12, 260 + M.lvl * 160); rumble(0.2, 0.3, 70, true); if (was > 0.85) say(pickOf(L.bad), 1.8); }
        M.lvl = R.sink(M.lvl, dt, C, M.grip); M.q = 3; M.w += R.level(M.lvl) * dt * k * (alone ? R.SOLO.carry : 1);
    } else {
        if (M.t > 0.4 && (M.qT -= dt) <= 0) M.q = 0;
        if (press && M.last !== B.n && M.t > 0.25) {
            const q = R.judge(T.kind, B.off); M.last = B.n; M.q = q; M.qT = B.period * 1.6; M.w += R.pull(T.kind, q, B.period, alone) * k; if (q === 3) M.hits++;
            if (q > 1) { tone(q === 3 ? 170 : 140, 0.14, "square", 0.16, q === 3 ? 90 : 110); rumble(q === 3 ? 0.6 : 0.3, 0.3, 120, true); } else tone(110, 0.1, "sawtooth", 0.07, 80);
            if (q === 3 && M.hits % 4 === 1) say(T.o.cry || pickOf(L.good), 1.6); else if (q === 1 && Math.random() < 0.35) say(pickOf(L.bad), 1.8); emit("hands:pull", { id: T.id, q });
        }
        M.w += R.TUNE.lean * dt * k;
    }
    M.w = Math.min(T.tally.need, M.w); if (T.tally.say(ME, M.w) && T.tally.done) { publish(M); sayEnd(T.key); finish(T, false); return false; }
    publish(M);
    // where she stands
    const w = gripAt(T, M.grip), e = M.k * M.k * (3 - 2 * M.k), x = M.from.x + (w.x - M.from.x) * e, z = M.from.z + (w.z - M.from.z) * e, her = T.host.her(), ob = her.obj; T.host.stand(M, dt, x, z, w, F);
    const v = dt > 0 ? Math.min(3, Math.hypot(x - M.px, z - M.pz) / dt) : 0; M.px = x; M.pz = z; ob.rotation.y += Math.atan2(Math.sin(w.h - ob.rotation.y), Math.cos(w.h - ob.rotation.y)) * Math.min(1, dt * 10);
    if (M.k > 0.6) BODY.grip(her, bodyOf(T, M.grip, M.q, B.off, M.lvl)); T.host.after(her, dt, v);
    HUD.tick({ near: Math.max(0, 1 - Math.abs(B.off) / (B.period / 2)), q: M.qT > B.period * 0.6 ? M.q : 0, word: T.kind === "count" ? countWord(B, T) : T.o.word || WORD[T.kind], lvl: M.lvl, p: T.tally.p, who: M.how > 0 ? T.o.how || HOW[T.kind] : whoLine(T, others) });
    return true;
}
const countWord = (B, T) => { const s = B.off < 0 ? -B.off : B.period - B.off; return s > 3 || (B.off >= 0 && B.off < 0.45) ? (B.off >= 0 && B.off < 0.6 ? T.o.word || WORD.count : "…") : s < 0.12 ? T.o.word || WORD.count : String(Math.max(1, Math.ceil(s))); };
const whoLine = (T, others) => (others.length ? "With " + others.slice(0, 2).map(o => o.name).join(" and ") + (others.length > 2 ? ` and ${others.length - 2} more` : "") : "");
const bodyOf = (T, i, q, off, lvl) => { const h = T.H || (T.H = []), o = h[i] || (h[i] = {}); o.kind = T.kind; o.q = q; o.off = off; o.lvl = lvl; o.high = T.grips[i] && T.grips[i].high || 0.95; return o; };

// ── the end ──
function finish(T, late) {
    if (T.over) return; T.over = true; if (!late || N.ends.has(T.key)) T.p = Math.max(T.p, 0.85);
    const mine = T.tally.helped(ME), people = T.tally.helpers().map(u => ({ uid: u, me: u === ME, name: u === ME ? "" : nameOf(T.key, u) || T.names.get(u) || "Somebody", w: +T.tally.of(u).toFixed(1) })), r = { id: T.id, kind: T.kind, mine, n: Math.max(people.length, 1), people, late: !!late, figures: BODY.drawn(T.key) };
    if (V.me && V.me.T === T) leave("done", true); try { if (T.o.done) T.o.done(r); } catch (e) { console.error("[hands] done " + T.id, e); } emit("hands:done", r);
}
/** The room's note says it's done (moments.js) before the end itself got here: somebody who has her hands in it was there, not late. → was it still going, with her in it */
const endIf = id => { const T = THINGS.get(String(id)); if (!T || T.over || !T.tally.helped(ME)) return false; tellEnd(T); finish(T, false); return true; };
/** Nobody's own pull ended it here: one of those still at it says so (the lowest name), unless somebody has. */
const tellEnd = T => { if (!N.ends.has(T.key) && T.tally.helped(ME) && !onIt(T.key).some(h => h.uid < ME && T.tally.helped(h.uid))) sayEnd(T.key); };
N.onEnd = key => { for (const T of THINGS.values()) if (T.key === key && !T.over) finish(T, false); };

// ── every frame: who's at it, how far it is, everybody at her corner ──
const _hands = [];
function tick(dt) {
    if (V.linger && V.linger.length && !V.me && performance.now() > V.linger[1]) { V.linger = []; setMine(null); }
    if (!THINGS.size) return; if ((V.t -= dt) <= 0) { V.t = 0.12; try { listen(); } catch (e) { console.error("[hands] listen", e); } }
    const C = clock();
    for (const T of [...THINGS.values()]) {
        if (T.o.rt && T.o.rt.disposed) { T.rm = null; shut(T); continue; }
        if (T.want > 0) { T.want -= dt; if (join(T)) T.want = 0; }          // (a room is busy until its ✋ is over: she takes hold right after)
        const on = onIt(T.key), S = sumOf(T.key); if (S && !T.over) for (const [u, w] of S) T.tally.say(u, w); for (const h of on) T.names.set(h.uid, h.name); if (!T.over && T.tally.done) { tellEnd(T); finish(T, false); }          // (the last pull came over the wire)
        const goal = T.over ? 1 : T.tally.p; T.p += (goal - T.p) * Math.min(1, dt * (T.over ? 3.5 : 2.2)); if (goal - T.p < 0.0005) T.p = goal; T.pose = poseAt(T.o, T.p);
        _hands.length = 0; const me = V.me && V.me.T === T ? V.me : null; if (me) _hands.push({ uid: ME, me: true, name: "", grip: me.grip, q: T.kind === "carry" ? Math.min(1, me.lvl) * 9 : me.q });
        if (!T.over) for (const h of on) { if (h.grip >= T.max) continue; const g = _hands.some(x => x.grip === h.grip) || on.some(x => x !== h && x.grip === h.grip && x.uid < h.uid) ? R.gripFor(h.uid, h.grip, on.filter(x => x !== h).concat(me ? [{ uid: ME, grip: me.grip }] : []), T.max) : h.grip; if (g >= 0) _hands.push({ uid: h.uid, me: false, name: h.name, grip: g, q: h.q, mp: h.mp, pt: h.pt, rid: h.rid }); }
        T.hands = _hands.slice(); const order = T.hands.map(h => h.grip).sort((a, b) => a - b), beatOf = i => (T.kind === "carry" ? 9 : R.beat(T.kind, C, Math.max(0, order.indexOf(i)), order.length || 1).off);
        const rows = T.hands.filter(h => !h.me).map(h => ({ uid: h.uid, mp: h.mp, pt: h.pt, rid: h.rid, w: gripAt(T, h.grip), H: bodyOf(T, h.grip, h.q, beatOf(h.grip), h.q / 9) })); T.drawn = rows.length || BODY.drawn(T.key).length ? BODY.others(T.key, rows, T.o.rt || null) : 0;
        if (T.o.draw) { const pulls = T.hands.filter(h => T.kind === "carry" || h.q >= 2), off = Math.abs(beatOf(pulls[0] ? pulls[0].grip : 0)); try { T.o.draw({ p: T.p, pose: T.pose, n: T.hands.length, hands: T.hands, tip: T.kind === "carry" ? R.tip(T.grips, T.hands) : { x: 0, z: 0 }, beat: pulls.length && T.kind !== "carry" ? Math.max(0, 1 - off / 0.34) : 0, over: T.over, t: C }, dt); } catch (e) { console.error("[hands] draw " + T.id, e); } }
    }
}
hook("tick", dt => { if (!live() || ctx.paused) return; tick(dt || 1 / 60); }, -20);
on("title", () => { for (const T of [...THINGS.values()]) shut(T); });

ctx.hands = {
    get on() { return live(); }, open, get: id => { const T = THINGS.get(String(id)); return T ? T.handle : null; }, wire: () => (live() ? wireNow() : null), clock, endIf,
    /** She lets go of whatever it is. */ let: () => leave("asked", true), get busy() { return V.me ? V.me.T.id : null; },
    debug: { pilot: q => { V.pilot = q; return true; }, V, N, ME, R, THINGS, HUD: HUD.debug, SWITCH, join: (id, i) => { const T = THINGS.get(id); return T ? join(T, i) : false; } },
};
