// features/useit — ✋ THE WORLD'S THINGS ARE FOR USING (ci/useit; the owner, 2026-11-29: "if there's any items or props
// that Lulu could use but aren't usable in any way — plz make them usable with animation as well").
//
// Out in the world (the highway's Main Street blocks, the towns, rest areas, the campus), a prop a person would plainly
// use gets a ✋ with a short animation and a small, harmless effect. ONE foot spot per kind of use: its pos() is the
// nearest such thing she's FACING within reach, so only one ✋ ever shows, quietly (foot's own choice + the doors rule —
// a door she's walking at still wins). Lines go through ctx.foot.say (the shared speech budget); nothing pays out.
//
//   ctx.useit.seats(fn)   another feature adds seats: fn() → [{ x, z, rot, kind, id, front?, seat?, label?, first?, firstText?,
//                         onSit?(b, lulu), cam?: { from, look }, y? (a raised seat's floor), floor? (she stands on something this high: a ship's deck) }] (world; rot = the way she faces sat; front = where she stands to sit (or stand: { x, z }), seat = how far in)
//   ctx.useit.sitting     she's on a seat right now ({ kind, x, z } | null)
//
// Seat ids (what other screens get with ctx.foot.pose 11 — 0–4095): Main Street 0–639 (lap chunk × 8 + j) · Midwood's mall
// 1000–1099 · the lawn chair 1100 · city hall's benches 1200/1201 · the dorm's 1210 · the Lookout 2000–2079 · in-season
// chunk seats 2100–3379 · the rides on Coney's sand 3400–3459 (features/works) · town seats in season 3500–3563 · the porch 3598 · the home sukkah 3599 · bus stops 3600+ · the bus 3700 ·
// the trains 3720+ · station benches 3730+ · swings 3800+ · see-saw ends 3810+.
// Batch 1: 🪑 benches (Main Street's, Midwood's Ocean Parkway mall).
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { input } from "../../input.js";
import { GESTURES, SIT_S } from "../../core/people.js";
import { PL, toWorld as townToWorld, wH as townWH } from "../town/plan.js";

export const TUNE = { REACH: 2.2, FRONT: 0.75, FACE: -0.2, WALK_IN: 0.7, STAND: 0.45, LEAN_AFTER: 3.2, STICK: 0.35, LET_GO: 8, HEELS: 0.36 };
const U = { providers: [], spots: [], lots: [], sitting: null, stats: { sits: 0 } };
const live = () => ctx.enabled("useit");
const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.foot.pos);

// ── seats: everything she can sit on, from every provider, near her ─────────
/** Main Street's benches (features/foot/street.js keeps each chunk's in chunk.useSeats) — world coords. */
const NCH = 80;           // (the lap's 200 m chunks: LAP / 200)
function streetSeats(out) {
    const w = ctx.world;
    if (!w || !w.chunks) return;
    // (each seat's id for other screens: the lap's chunk × 8 + its place in the chunk — the same bench on every lap)
    for (const c of w.chunks.values()) if (c.useSeats) for (const b of c.useSeats) { if (b.id == null) b.id = (((c.k % NCH) + NCH) % NCH) * 8 + Math.min(7, b.j || 0); out.push(b); }
}
/** The town she's in: its benches (town_mw_bench on Midwood's mall — town-local in T.benches). */
const _tw = {};
function townSeats(out) {
    const T = ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T;
    if (!T || !T.benches) return;
    T.benches.forEach((b, i) => { townToWorld(b.x, b.z, _tw); if (ctx.keepsakes && ctx.keepsakes.full(_tw)) return; out.push({ x: _tw.x, z: _tw.z, rot: townWH(b.rot), kind: "bench", id: 1000 + i }); });
}
const _list = [];
/** Every seat within `r` m of (x, z). */
function seatsNear(x, z, r) {
    _list.length = 0;
    streetSeats(_list); townSeats(_list);
    for (const fn of U.providers) { try { const l = fn(); if (l) for (const b of l) _list.push(b); } catch (e) { console.error("[useit] seats", e); } }
    return _list.filter(b => Math.abs(b.x - x) < r && Math.abs(b.z - z) < r);
}
/** 👯 Who else sits on this seat (friends and everyone, where this screen draws them) → [{ off (m along it), uid }]. A seat had ONE spot: two
 *  friends who sat down on one bench sat inside each other. */
const _ow = new THREE.Vector3();
function sitters(b) {
    const out = [], c = Math.cos(b.rot), s = Math.sin(b.rot);
    const add = (x, z, uid) => { const dx = x - b.x, dz = z - b.z, off = dx * c - dz * s; if (Math.abs(off) < 1 && Math.abs(dx * s + dz * c) < 0.8) out.push({ off, uid }); };
    try {
        const P = ctx.party, ps = new Set();
        if (P && P.active) for (const uid of P.members()) { const rc = uid !== P.uid && P.remoteCar(uid); if (rc && rc.shown && rc.foot && rc.anim === 11 && rc.walker) { rc.walker.obj.getWorldPosition(_ow); add(_ow.x, _ow.z, uid); ps.add(uid); } }
        if (!ps.size && ctx.mp && ctx.mp.drawnPeers) for (const q of ctx.mp.drawnPeers()) if (q.foot && Array.isArray(q.f) && q.f[0] === 11) add(q.x, q.z, "");
    } catch (e) { console.error("[useit] sitters", e); }
    return out;
}
/** Room beside them on a bench (1.8 m: three people) → m along it, or null: a chair for one is taken, a bench is full. `side`: where she stands. */
const wide = b => (b.kind || "bench") === "bench";
function freeSpot(b, L, side) {
    if (!L.length) return 0;
    if (!wide(b)) return null;
    for (const o of side < 0 ? [-0.62, 0.62, 0] : [0.62, -0.62, 0]) if (L.every(q => Math.abs(q.off - o) > 0.45)) return o;
    return null;
}
/** The seat she'd sit on: the nearest one within reach whose sitting spot (in front of it) she's facing / standing at. */
let nearSeat = null;
function pickSeat() {
    nearSeat = null;
    if (!live() || !onFoot() || U.sitting) return null;
    const P = ctx.foot.pos, fh = typeof ctx.foot.facing === "number" ? ctx.foot.facing : 0, fx = Math.sin(fh), fz = Math.cos(fh);
    let best = null, bd = TUNE.REACH;
    for (const b of seatsNear(P.x, P.z, TUNE.REACH + 4.5)) {      // (a seat with its own stand point — the porch, a sukkah — can be a few metres from it)
        const fr = b.front != null ? b.front : TUNE.FRONT, sx = b.stand ? b.stand.x : b.x + Math.sin(b.rot) * fr, sz = b.stand ? b.stand.z : b.z + Math.cos(b.rot) * fr;
        const dx = sx - P.x, dz = sz - P.z, d = Math.hypot(dx, dz);
        if (d > bd) continue;
        // (facing it: the seat is ahead of her, or she's right on its spot)
        if (d > 0.6 && (dx * fx + dz * fz) / d < TUNE.FACE) continue;
        if (freeSpot(b, sitters(b), 1) == null) continue;           // (somebody sits there)
        bd = d; best = Object.assign({}, b, { sx, sz });
    }
    nearSeat = best;
    return best;
}

/** A few steps to (x, z): a walk that slows as she gets there → how fast she really goes (m/s, for her legs: no sliding feet). */
function stepTo(o, x, z, dt, max = 2.6) {
    const dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz);
    if (d < 0.004 || dt <= 0) return 0;
    const step = Math.min(d, Math.max(0.35, Math.min(max, d * 6)) * dt);
    o.position.x += dx / d * step; o.position.z += dz / d * step;
    return step / dt;
}
// ── sitting: walk in, turn, sit; lean back after a while; get up when she moves ─
function sit(b) {
    const F = ctx.foot.debug && ctx.foot.debug.F, L = F && F.lulu;
    if (!L) return false;
    let t = 0, up = -1, wait = 0, y0 = 0; const G0 = b.floor || 0;
    U.sitting = { kind: b.kind || "bench", x: b.x, z: b.z }; U.wantUp = false;
    U.stats.sits++;
    const sin = b.seat != null ? b.seat : 0.18;
    let seatX, seatZ, nearX, nearZ, off = 0, lookT = 0;
    // (where she stands to sit down: her heels where they'll be when she sits, so her feet stay put and only the hips go back)
    const hr = Math.sin(b.rot), hc = Math.cos(b.rot);
    const place = o => { off = o; seatX = b.x + hr * sin + hc * o; seatZ = b.z + hc * sin - hr * o; nearX = seatX + hr * TUNE.HEELS; nearZ = seatZ + hc * TUNE.HEELS; };
    const o0 = L.obj.position, side = (o0.x - b.x) * hc - (o0.z - b.z) * hr;
    place(freeSpot(b, sitters(b), side) || 0);
    /** Somebody sat down on the same spot in the same moment: the one whose name comes later moves over (a chair for one: gets up). */
    const clash = () => {
        const me = ctx.party && ctx.party.uid, S = sitters(b); if (!S.some(q => Math.abs(q.off - off) < 0.3 && q.uid && q.uid < me)) return;
        const o = freeSpot(b, S, side); if (o == null) { U.wantUp = true; return; }
        place(o); b.off = o; share(b);
    };
    const ok = ctx.foot.script({
        // (📱 the ✋ says how to get up: on a phone there was nothing at all on the glass, only a stick nobody told her about · ○ / Esc gets her up as in every room)
        get hand() { return t > TUNE.WALK_IN + 0.4 && up < 0; }, handWord: "GET UP",
        update(dt, P) {
            if (P && (P.interact || P.back) && !ctx.dialogOpen && up < 0 && t > TUNE.WALK_IN + 0.4) U.wantUp = true;
            const o = L.obj, far = Math.hypot(o.position.x - nearX, o.position.z - nearZ);
            // (a seat a few steps off: she walks there first, then sits — never a slide into it)
            if (up < 0 && t + dt >= TUNE.WALK_IN && t < TUNE.WALK_IN && far > 0.06 && wait < 2.4) wait += dt; else t += dt;
            // (something moved her far off the seat — a rescue, a JOIN, a teleport —: she isn't sitting any more. Without
            //  this the seat reeled her back across the town from wherever she'd been put.)
            if (Math.hypot(o.position.x - b.sx, o.position.z - b.sz) > TUNE.LET_GO) {
                o.position.y = G0; F.pos.set(o.position.x, 0, o.position.z);
                U.sitting = null; pose(0); emit("useit:stand", { kind: b.kind || "bench" });
                return false;
            }
            const mv = Math.hypot(input.moveX || 0, input.moveY || 0);
            if (up < 0 && t > TUNE.WALK_IN + 0.4 && (mv > TUNE.STICK || U.wantUp)) { up = t; U.wantUp = false; }      // (she moves the stick: up she gets)
            if (t < TUNE.WALK_IN) {
                // a few steps to the spot in front, the way she's going; the last one turns her round
                const sp = stepTo(o, nearX, nearZ, dt);
                if (b.y) { const k = G0 + (b.y - G0) * Math.max(0, 1 - far / 1.2); o.position.y += (k - o.position.y) * Math.min(1, dt * 8); }      // (a raised seat: the porch's deck)
                if (far > 0.55) L.face(nearX, nearZ, dt, 10); else L.face(o.position.x + hr * 2, o.position.z + hc * 2, dt, 10);
                L.update(dt, { walk: sp });
                y0 = o.position.y;
            } else if (up < 0 || t - up < TUNE.STAND) {
                // her hips go back into the seat exactly as she sits (SIT_S), and come out of it as she stands
                if (up < 0 && t > TUNE.WALK_IN + SIT_S && (lookT += dt) > 0.4) { lookT = 0; clash(); }
                const s = up < 0 ? _e((t - TUNE.WALK_IN) / SIT_S) : 1 - _e((t - up) / SIT_S), k = up < 0 && (s < 1 || off) ? Math.min(1, dt * 14) : 1;
                o.position.x += (nearX + (seatX - nearX) * s - o.position.x) * k; o.position.z += (nearZ + (seatZ - nearZ) * s - o.position.z) * k;
                if (b.y) o.position.y = y0 + (b.y - y0) * s;
                L.face(o.position.x + Math.sin(b.rot) * 2, o.position.z + Math.cos(b.rot) * 2, dt, 14);          // (the last of the turn, never a snap)
                L.update(dt, { sit: up < 0, talk: up < 0 && t > TUNE.LEAN_AFTER && Math.sin(t * 0.7) > 0.85 });
                if (up < 0 && t - dt < TUNE.WALK_IN + 0.05) { b.off = off; seated(b); }
            } else if (Math.hypot(o.position.x - b.sx, o.position.z - b.sz) > 0.05 && t - up < TUNE.STAND + 2.4) {
                // …and a step clear of it (off the porch: the way she came)
                const sp = stepTo(o, b.sx, b.sz, dt, 3.2);
                if (b.y) o.position.y += (G0 - o.position.y) * Math.min(1, dt * 8);
                if (sp > 0) L.face(b.sx, b.sz, dt, 8);
                L.update(dt, { walk: Math.max(1, sp) });
            } else {
                o.position.y = G0;
                F.pos.set(o.position.x, 0, o.position.z);
                U.sitting = null;
                pose(0);
                emit("useit:stand", { kind: b.kind || "bench" });
                return false;
            }
            F.pos.set(o.position.x, 0, o.position.z);
            return true;
        },
        abort() { U.sitting = null; pose(0); if (b.y) L.obj.position.y = G0; },
        // (a seat inside something — a sukkah — brings its own shot: from outside, looking in)
        camera(dt) {
            if (!b.cam || !ctx.cam || !ctx.cam.cinematic || t < TUNE.WALK_IN * 0.6 || (up >= 0 && t - up > 0.1)) return false;
            _cf.set(b.cam.from.x, b.cam.from.y, b.cam.from.z); _cl.set(b.cam.look.x, b.cam.look.y, b.cam.look.z);
            ctx.cam.cinematic(_cf, _cl, dt, 2.2, 50);
            return true;
        },
    });
    if (!ok) U.sitting = null;
    return ok;
}
const _cf = new THREE.Vector3(), _cl = new THREE.Vector3();
const LINES = ["Ahh.", "Just a minute. Just one.", "My feet thank me.", "People-watching. It's research.", "This bench has seen things."];
/** 🌍 multiplayer (ci/partyclock): others see her pose — 11 sit on prop `i` · 12 reach · 13 toss · 14 lean · 15 down to stroke something · 0 clear. */
export function pose(code, opts) { try { if (ctx.foot && ctx.foot.pose) ctx.foot.pose(code, opts); } catch (e) { /* no pose sync yet */ } }
/** Where seat `id` is on THIS screen (another player sat on it): world { x, y, z, h } | null. */
const SEAT_FAR = 40, _sw = new THREE.Vector3();
function sitSpot(id, who = null) {
    // (seat numbers are used twice: Coney's trees have the coach stop's. A friend under a tree was drawn at the coach stop, 280 m off: a seat counts only
    //  near where she is, `who`: the group she's drawn in. reach: a seat that rides away from where she got on — the coaster — counts that many m out)
    const W = who && who.getWorldPosition ? who.getWorldPosition(_sw) : null, near = r => !W || Math.hypot(r.x - W.x, r.z - W.z) < (r.reach || SEAT_FAR);
    for (const fn of U.spots) { try { const r = fn(id, who); if (r && near(r)) return r; } catch (e) { /* its own problem */ } }
    const H = W || ctx.foot && ctx.foot.pos || (ctx.car && ctx.car.pos) || { x: 0, z: 0 };
    if (id >= 1000 && id < 1100) {          // (Midwood's mall benches: T.benches[id − 1000])
        const T = ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T, b = T && T.benches && T.benches[id - 1000];
        if (!b) return null;
        townToWorld(b.x, b.z, _tw); if (!near(_tw)) return null;
        const h = townWH(b.rot);
        return { x: _tw.x + Math.sin(h) * 0.18, y: 0, z: _tw.z + Math.cos(h) * 0.18, h };
    }
    // (Main Street + every other provider's seats: the bench with that id near her — the copy on her lap)
    let best = null, bd = Infinity;
    const l = []; streetSeats(l);
    for (const fn of U.providers) { try { const m = fn(); if (m) l.push(...m); } catch (e) { /* a provider's own problem */ } }
    for (const b of l) if (b.id === id) { const d = Math.hypot(b.x - H.x, b.z - H.z); if (d < bd) { bd = d; best = b; } }
    if (best && bd > SEAT_FAR && W) return null;
    const sn = best && best.seat != null ? best.seat : 0.18;
    return best ? { x: best.x + Math.sin(best.rot) * sn, y: best.y || 0, z: best.z + Math.cos(best.rot) * sn, h: best.rot } : null;
}
// ctx.mp.sitSpot is ONE slot two engines fill: the houses' rooms (homes/usables-house.js assigns its seats when a room
// attaches) and these outdoor seats. Their prop numbers overlap, so it's a dispatcher: an assignment keeps the room's
// resolver, which answers while THIS screen is inside a room (a friend sitting there is in the same room); outdoors ours
// answers first, then the assigned one (null clears it).
let roomSeat = null;
function seatDispatch(id, who = null) {
    const room = () => { if (!roomSeat) return null; try { return roomSeat(id) || null; } catch (e) { return null; } };
    if (ctx.state === "interior") return room();
    return sitSpot(id, who) || room();          // (outdoors: ours, then whatever else was assigned)
}
function installSitSpot() {
    if (!ctx.mp) return;
    const cur = Object.getOwnPropertyDescriptor(ctx.mp, "sitSpot");
    if (cur && cur.get === getSeat) return;
    if (cur && typeof cur.value === "function" && cur.value !== sitSpot) roomSeat = cur.value;
    Object.defineProperty(ctx.mp, "sitSpot", { get: getSeat, set: fn => { if (fn === seatDispatch) return; roomSeat = typeof fn === "function" ? fn : null; }, configurable: true, enumerable: true });
}
function getSeat() { return seatDispatch; }
installSitSpot(); on("boot", installSitSpot);
/** Others see her sit: snapped to the seat's own spot (its number), or, beside somebody, just where she is. */
function share(b) { if (b.id != null) pose(11, b.off ? {} : { prop: b.id }); }
function seated(b) {
    share(b);
    cue("creak");
    emit("useit:sit", { kind: b.kind || "bench", x: b.x, z: b.z });
    emit("stat", { id: "useitSits", n: 1 });
    if (ctx.earn && ctx.earn.first) ctx.earn.first(b.first || "bench", b.firstText || "Your first sit on a bench");      // (ci/earn: pays once for good, capped a day)
    // a rest: her feet are better (foot's sore feet, if she had them)
    const F = ctx.foot.debug && ctx.foot.debug.F;
    if (F && F.bx && F.bx.sore) { F.bx.sore = false; F.bx.aim = Math.max(0, (F.bx.aim || 0) - 30); }
    if (b.onSit) { try { b.onSit(b, F && F.lulu); } catch (e) { console.error("[useit] onSit", e); } }
    else if (Math.random() < 0.4 && ctx.foot.say && F && F.lulu) ctx.foot.say(F.lulu.obj, LINES[U.stats.sits % LINES.length], 2.2);
}

// ── the ✋: one foot spot per kind of use ────────────────────────────────
/** Another use: { id, short, r, find() → the thing she'd use now ({ x, z } where the ✋ sits + its own fields) | null,
 *  label(c), act(c) }. Only while she's free on foot (not sitting, not in another script). */
const USES = [];
export function addUse(def) {
    USES.push(def);
    if (ctx.foot && ctx.foot.addSpot && booted) spotFor(def);
    return def;
}
let booted = false;
function spotFor(def) {
    let cur = null;
    def.rm = ctx.foot.addSpot({
        r: def.r || TUNE.REACH, short: def.short,
        pos() { cur = null; if (!live() || !onFoot() || U.sitting || U.busy || (ctx.foot.phase && ctx.foot.phase !== "walk")) return null; try { cur = def.find(); } catch (e) { console.error("[useit] find", def.id, e); } return cur ? { x: cur.x, z: cur.z } : null; },
        label() { return cur ? (typeof def.label === "function" ? def.label(cur) : def.label) : null; },
        act() { const c = cur || def.find(); if (c) { try { def.act(c); } catch (e) { console.error("[useit] act", def.id, e); } } },
    });
}
/** Facing (x, z) from her spot: true when it's ahead of her (or she's right on it). */
export function facing(x, z, min = TUNE.FACE) {
    const P = ctx.foot.pos, fh = typeof ctx.foot.facing === "number" ? ctx.foot.facing : 0;
    const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz);
    return d < 0.6 || (dx * Math.sin(fh) + dz * Math.cos(fh)) / d >= min;
}
export const footF = () => ctx.foot.debug && ctx.foot.debug.F;
export { U };
/** A short use: she steps to c's spot (c.x, c.z), turns to the thing (c.px, c.pz), plays gesture `g` at `at` s (others see a
 *  pose: 13 toss · 14 lean · else 12 reach), holds `dur` s. `beat(t, obj)` every frame, `end(obj)` once (obj null = cut short). */
/** The shared table (features/usables › KINDS): a kind's pose code + its sound cue, indoors and out the same. */
export const kindOf = k => (k && ctx.usables && ctx.usables.KINDS && ctx.usables.KINDS[k]) || null;
export function cue(name) { try { if (name && ctx.usables && ctx.usables.sound) ctx.usables.sound(name); } catch (e) { /* no audio */ } }
/*  `free`: pushing the stick ends it early (a pat, not a machine). `low` 0…1: how far down the thing is (a gesture that crouches). */
export function useAt(c, { g, at = 0.35, dur = 1.6, talk = false, cheer = 0, code = null, kind = null, free = false, low = null, beat, end }) {
    const F = footF(), P = F && F.lulu;
    if (!P) return false;
    U.busy = true;
    let t = 0, played = false, wait = 0;
    const face = Math.atan2(c.px - c.x, c.pz - c.z);
    const ok = ctx.foot.script({
        update(dt) {
            const o = P.obj;
            // (her clock starts when she's there: no reaching for a thing two steps away)
            if (t === 0 && wait < 1.4 && Math.hypot(c.x - o.position.x, c.z - o.position.z) > 0.25) wait += dt; else t += dt;
            const sp = stepTo(o, c.x, c.z, dt);
            let dy = face - o.rotation.y; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
            o.rotation.y += dy * Math.min(1, dt * 9);
            if (!played && t >= at && g) { played = true; if (P.act) P.act(g, 0, low); const K = kindOf(kind); pose(code != null ? code : K && K.pose ? K.pose : g === "toss" ? 13 : g === "stroke" && low > 0.4 ? 15 : 12); if (K) cue(K.sound); }
            P.update(dt, { walk: sp, talk: talk && t > at, cheer: cheer && t > cheer });
            if (beat) beat(t, o, dt);
            F.pos.set(o.position.x, 0, o.position.z);
            if (t < dur && !(free && t > at + 0.35 && Math.hypot(input.moveX || 0, input.moveY || 0) > TUNE.STICK)) return true;
            U.busy = false;
            pose(0);
            if (end) end(o);
            return false;
        },
        abort() { U.busy = false; pose(0); if (end) end(null, true); },
    });
    if (!ok) U.busy = false;
    return ok;
}
// a few gestures of her own for the world's things (on top of core/people.js's: the skinned Lulu reads the same g fields)
const _e = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
Object.assign(GESTURES, {
    // a hand on it, rubbing round (a statue's lucky spot)
    rub: { dur: 1.3, beat: 0.2, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.95) * Math.PI); g.armR = -1.35 * Math.min(1, u * 2.5) + Math.sin(t * 13) * 0.08 * u; g.armRz = 0.12 + Math.cos(t * 13) * 0.1 * u; g.lean = 0.2 * u; } },
    // down to something small — a dog, a chick, a lamb: she bends her knees (`crouch`: lulu/person.js) and strokes it
    stroke: { dur: 1.55, beat: 0.3, fn(k, t, g, low = 1) { const u = k < 0.24 ? _e(k / 0.24) : k > 0.78 ? 1 - _e((k - 0.78) / 0.22) : 1, r = Math.sin(t * 7.5) * u;
        g.crouch = u * low; g.lean = (0.3 + 0.3 * low) * u; g.armR = (-1.25 + r * 0.16) * u; g.armRz = (0.02 + r * 0.05) * u; g.armL = -0.45 * u * low; g.armLz = -0.1 * u; } },
    // a crisp salute: hand to the brow, held, down
    salute: { dur: 1.2, beat: 0.25, fn(k, t, g) { const u = k < 0.2 ? _e(k / 0.2) : k > 0.82 ? 1 - _e((k - 0.82) / 0.18) : 1; g.armR = -2.45 * u; g.armRz = 0.95 * u; g.lean = -0.05 * u; } },
    // (asked for all over the game and never there, so nobody moved: arms up after a win, a rap on wood, a shove at something heavy, a look at a phone)
    cheer: { dur: 1.3, beat: 0.2, fn(k, t, g) { const u = k < 0.18 ? _e(k / 0.18) : k > 0.8 ? 1 - _e((k - 0.8) / 0.2) : 1, b = Math.sin(t * 13) * 0.16 * u; g.armR = -2.75 * u + b; g.armL = -2.75 * u - b; g.armRz = 0.28 * u; g.armLz = -0.28 * u; g.lean = -0.06 * u; } },
    knock: { dur: 0.9, beat: 0.25, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.95) * Math.PI); g.armR = -1.45 * Math.min(1, u * 2.4) + Math.sin(t * 21) * 0.12 * u; g.armRz = 0.1 * u; g.lean = 0.08 * u; } },
    push: { dur: 0.7, beat: 0.2, fn(k, t, g) { const u = Math.sin(k * Math.PI); g.armR = g.armL = -1.4 * Math.min(1, u * 1.8); g.lean = 0.26 * u; } },
    phone: { dur: 2.6, beat: 0.3, fn(k, t, g) { const u = k < 0.15 ? _e(k / 0.15) : k > 0.85 ? 1 - _e((k - 0.85) / 0.15) : 1; g.armR = (-1.3 + Math.sin(t * 6) * 0.02) * u; g.armRz = -0.25 * u; g.lean = 0.1 * u; } },
    // a finger on a screen, tap tap tap
    tap: { dur: 1.1, beat: 0.2, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.95) * Math.PI); g.armR = (-1.45 + Math.max(0, Math.sin(k * Math.PI * 8)) * 0.12) * Math.min(1, u * 3); g.armRz = 0.1; g.lean = 0.08 * u; } },
    // two hands up, a set shot
    shoot: { dur: 0.9, beat: 0.5, fn(k, t, g) {
        if (k < 0.45) { const u = _e(k / 0.45); g.armR = g.armL = -1.2 - 1.2 * u; g.armRz = 0.25; g.armLz = -0.25; g.lean = -0.08 * u; }
        else { const u = _e((k - 0.45) / 0.2), w = 1 - _e((k - 0.7) / 0.3); g.armR = (-2.4 - 0.6 * u) * w; g.armL = -2.4 * (1 - u) * w; g.armRz = 0.2 * w; g.armLz = -0.25 * w; g.lean = -0.08 * w; }
    } },
});
addUse({ id: "bench", short: "SIT", label: c => (typeof c.label === "function" ? c.label() : c.label) || "🪑 SIT", find: () => { const b = pickSeat(); return b ? Object.assign(b, { x: b.sx, z: b.sz, bx: b.x, bz: b.z }) : null; }, act: c => sit(Object.assign({}, c, { x: c.bx, z: c.bz })) });
on("boot", () => { booted = true; if (ctx.foot && ctx.foot.addSpot) for (const d of USES) spotFor(d); });
on("run:start", () => { U.sitting = null; });

ctx.useit = {
    seats(fn) { U.providers.push(fn); return () => { const i = U.providers.indexOf(fn); if (i >= 0) U.providers.splice(i, 1); }; },
    get sitting() { return U.sitting; },
    /** Up she gets (the coach she sat waiting for is here). */
    getUp() { if (U.sitting) U.wantUp = true; },
    /** A moving seat's place on this screen (the bus): fn(id, who) — who: the group that player is drawn in (features/chopper: a seat that goes where she goes) → world { x, y, z, h, reach? } | null — ctx.mp.sitSpot asks these first (reach: how many m from where she got on it may be; 40). */
    spot(fn) { U.spots.push(fn); },
    /** Open ground of ours inside a town block (Lakewood's half-court): fn(x, z) → true there. ctx.useit.onLot(x, z) is
     *  what features/unstuck, the free camera's walls (foot/jump.js) and the QA watchdog ask — "not inside the block". */
    lots(fn) { U.lots.push(fn); },
    onLot(x, z) { for (const f of U.lots) if (f(x, z)) return true; return false; },
    tune: TUNE,
    /** A paid parking meter within a few metres of (x, z)? (meters.js fills it in; crime's Malka asks) */
    meterPaid: () => false,
    debug: { U, pickSeat, seatsNear, sit, standUp: () => { U.wantUp = true; return !!U.sitting; } },
};
