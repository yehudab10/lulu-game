// features/party — deterministic traffic: the SAME cars, in the same lanes, at
// the same places at the same PARTY time on every screen. No per-client AI,
// no randomness, no state: each lane is an endless conveyor of slots moving
// at that lane's speed, and slot k holds a car (or not) by a hash of the
// activity seed. A car's position is a pure function of the party clock:
//     s(t) = u_k + dir · v_lane · t
// so a late joiner, a reconnect or a slow phone all agree to the centimetre.
// Cars are immune: a bump bounces the PLAYER, never the traffic (a traffic car
// knocked into a spin on one screen only would split the worlds apart).
// In our direction no car exists on or behind the grid during the countdown
// (u_k ≥ U0), so nobody is ever rear-ended on the grid.
//
// 🛣️ ONE SHARED HIGHWAY (roadmap 47, ci/sharedhighway): online, the same conveyor runs on the WORLD clock for everyone
// (configureWorld — no group needed, zero messages). The lap repeats every LAP metres, so the conveyor does too: every
// lane's slot divides LAP and a car's identity is its slot ON THE LAP (key "lane:slot mod N") — two players on different
// laps at the same lap metre see the same car. Online there's no countdown grid; each screen lets a car HOLD BACK behind
// a slower player in its lane (her, or another player drawn there — PT.block) and slide back onto the clock after, so
// the shared traffic never rear-ends anyone (party races keep the plain conveyor).
import { ctx } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { kindSpec } from "../../traffic.js";
import { LAP } from "../../world.js";
import { clock } from "./net.js";

// (slot lengths divide LAP: the conveyor repeats every lap; p = a party race's density, pw = the world's — about a solo run's)
const LANES = [
    { d: 5.25, dir: 1, v: 16, slot: 64, p: 0.42, pw: 0.18 },     // our slow lane
    { d: 1.75, dir: 1, v: 21.5, slot: 64, p: 0.36, pw: 0.14 },   // our fast lane
    { d: -1.75, dir: -1, v: 21, slot: 80, p: 0.38, pw: 0.17 },   // oncoming
    { d: -5.25, dir: -1, v: 17.5, slot: 80, p: 0.34, pw: 0.15 },
];
const KINDS = [["sedan", 0.58], ["van", 0.28], ["truck", 0.14]];
const PAINTS = ["#42A5F5", "#FFFFFF", "#FFCA28", "#66BB6A", "#EF5350", "#8D6E63", "#26C6DA", "#263238", "#FF8A65", "#BA68C8"];
const BEHIND = 160, AHEAD = 720;
// (the shared highway's phone budget: ~8–9 cars in range on average; on the rare bunched stretch only the 14 nearest are drawn)
const WORLD_MAX = 14;
/** The special vehicles other features put into the SHARED traffic (rides' taxi / ambulance / ice-cream truck / bus,
 *  streets' sports coupe): { kind, w (share of all cars), on() → bool }. Registered at boot — the same list in the
 *  same order on every screen — and drawn by a hash of their own (r5), so the plain sedan / van / truck picks never
 *  move when one is added. on() must answer the same on every screen (a feature switch, never a dice roll). */
const EXTRA = [];
/**
 * opts (all optional, all the same on every screen): v — its own speed (m/s; a SLOW mover like a steamroller: the cars
 * behind merge round it — moverFunnels), dir — only in lanes going this way (1 / -1), weave — { amp (m), w (rad/s) }: it
 * drifts across its lane as a pure function of the clock (a drunk driver).
 */
export function addKind(kind, w, on = () => true, opts = {}) {
    if (!kind || EXTRA.some(e => e.kind === kind)) return false;
    EXTRA.push({ kind, w: Math.max(0, +w || 0), on, v: opts.v > 0 ? +opts.v : 0, dir: opts.dir || 0, weave: opts.weave || null });
    return true;
}
const SLOW = () => EXTRA.filter(e => e.v > 0);
export const extraKinds = () => EXTRA.map(e => e.kind);
/** Where a claimed car parks: the shoulder on its own side of the road (lawStop's 7.9). */
export const SHOULDER_D = 7.9;

function h32(a, b, c) {
    let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x632BE5AB, 0xC2B2AE35) ^ Math.imul(c + 0x27D4EB2F, 0x165667B1);
    h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}

export const PT = { seed: 1, U0s: 0, t0: 0, on: false, cars: new Map(), t: 0, gone: new Set(),
    // 🛣️ world: the shared highway (configureWorld) — clockFn its clock (ms), aroundS the s claims are drawn near,
    // block: [{ s, d }] the players a car holds back behind on this screen (set by the driver every frame)
    world: false, clockFn: null, aroundS: 0, block: [], funnels: [], moverF: [], deadAt: new Map(), expT: 0,
    // 🔧 the world claims features/repairs ends (a tow truck / the driver pulling away — index.js): repaired = keys it owns,
    // towed = ended, waiting to rejoin the conveyor out of sight; onClaim(key, cl) = a new world claim
    repaired: new Set(), towed: new Set(), onClaim: null, onKill: null,
    // CLAIMED cars: pulled out of the conveyor, braking onto the shoulder and parked there — the same on every screen
    // (claimPose is a pure function of the claim + the clock). key → { T0 (party ms), L (stop distance, m), dS (the d it
    // parks at), by (uid), mine, hail }. ccars: this screen's car objects for them. dead: jacked / taken for good.
    claims: new Map(), ccars: new Map(), dead: new Set(), onCrash: null };
/** Cars only THIS screen has, which the party sync must leave alone: her parked car (foot), her own cops (law),
 *  a party car she's jacking (streets), anything a feature marks data.local. Everything else that isn't a
 *  party car is a stray random spawn and goes. */
export const localCar = c => !!(c.data && (c.data.local || c.data.partyLocal || c.data.partyClaim || c.data.footStub || c.data.law || c.data.streetsJack || c.data.streetsHold));

/** This conveyor's clock (ms): the party's, or the world's when it runs the shared highway. */
export const now = () => (PT.clockFn ? PT.clockFn() : clock());
/** Configure for an activity: seed, GO time (party ms) and the start line s (nothing of ours behind it at GO). */
export function configure(seed, t0ms, startS) {
    if (PT.world) releaseWorld();
    PT.seed = seed >>> 0; PT.t0 = t0ms / 1000; PT.startS = startS;
    PT.gone.clear(); PT.claims.clear(); PT.dead.clear();
    clearTraffic();
    if (ctx.traffic) ctx.traffic.config.enabled = false;   // before the first frame: the core spawner must never add a local-only car
}
/** 🛣️ The shared highway: the conveyor on `clockFn` (the world clock, ms), seeded `seed`, no grid. The core spawner stops
 *  (traffic.shared) without touching config.enabled (towns / scenes own that switch). */
export function configureWorld(seed, clockFn) {
    PT.world = true; PT.clockFn = clockFn;
    PT.seed = seed >>> 0; PT.t0 = 0; PT.startS = -Infinity;
    PT.gone.clear(); PT.claims.clear(); PT.dead.clear(); PT.deadAt.clear(); PT.block = [];
    clearTraffic();
    if (ctx.traffic) ctx.traffic.shared = true;
}
/** Back to each screen's own traffic (offline, in a town, a party activity): our cars go, the spawner comes back. */
export function releaseWorld() {
    clearTraffic();
    PT.world = false; PT.clockFn = null; PT.on = false; PT.block = [];
    PT.gone.clear(); PT.claims.clear(); PT.dead.clear(); PT.deadAt.clear();
    if (ctx.traffic) ctx.traffic.shared = false;
}
const laneP = L => (PT.world ? L.pw : L.p);
/** The same place on the lap of `near`: s moved by whole laps to within half a lap of `near`. */
export const lapNear = (s, near) => s + LAP * Math.round((near - s) / LAP);

/** The car in lane L slot k, or null. Pure. Slot k and k + LAP/slot are the same car a lap apart (key: its slot on the lap). */
function slotCar(Li, k) {
    const L = LANES[Li], N = LAP / L.slot, kk = ((k % N) + N) % N;
    const r = h32(PT.seed, Li * 7919 + 13, kk);
    if (r >= laneP(L)) return null;
    const r2 = h32(PT.seed ^ 0x51ED27, Li, kk), r3 = h32(PT.seed, Li + 101, kk * 3 + 1), r4 = h32(PT.seed + 77, Li, kk * 5 + 2);
    const u = k * L.slot + (r2 - 0.5) * (L.slot - 32);
    // nothing of ours on (or behind) the grid during the countdown: at GO − 8 s the
    // rearmost car is already 40 m past the front row, and it only pulls away from there
    if (L.dir > 0 && u + L.v * (PT.t0 - 8) < PT.startS + 40) return null;
    let kind = "sedan", acc = 0, extra = false;
    for (const [kk, w] of KINDS) { acc += w; if (r3 < acc) { kind = kk; break; } }
    if (EXTRA.length) {           // now and then a special vehicle instead (a hash of its own: the plain picks never move)
        let r5 = h32(PT.seed + 313, Li * 31 + 5, kk * 7 + 3);
        for (const e of EXTRA) { if (!e.w || !e.on() || (e.dir && e.dir !== L.dir)) continue; if (r5 < e.w) { kind = e.kind; extra = e; break; } r5 -= e.w; }
    }
    // one speed per lane (the conveyor never closes up) — but for a slow mover, its own (the others merge round it)
    const v = extra && extra.v ? extra.v : L.v, wv = extra && extra.weave;
    return { key: Li + ":" + kk, lane: Li, k, u, v, d: L.d, dir: L.dir, kind, extra: !!extra, slow: !!(extra && extra.v), weave: wv ? { amp: wv.amp, w: wv.w, ph: r4 * 6.283 } : null,
        paint: extra ? null : PAINTS[Math.floor(r4 * PAINTS.length)] };
}

/** Every party car with s in [s0, s1] at party time T (ms). Pure — the test compares screens with it. */
export function trafficAt(Tms, s0, s1) {
    const t = Tms / 1000, out = [];
    LANES.forEach((L, Li) => {
        // s = u + dir·v·t  →  u ∈ [s0 − dir·v·t, s1 − dir·v·t] (a little slack for trucks' slower v)
        const a = s0 - L.dir * L.v * t - 60, b = s1 - L.dir * L.v * t + 60;
        const push = c => {
            const s = c.u + c.dir * c.v * t;
            if (s >= s0 && s <= s1) out.push({ key: c.key, s, u: c.u, d: c.d, kind: c.kind, dir: c.dir, v: c.v, paint: c.paint, extra: c.extra, slow: c.slow, weave: c.weave });
        };
        for (let k = Math.floor(a / L.slot); k <= Math.ceil(b / L.slot); k++) {
            const c = slotCar(Li, k);
            if (c && !c.slow) push(c);
        }
        // the slow movers are somewhere else on their slots' clock: a second look at the slots their speed puts here
        for (const e of SLOW()) {
            if (!e.on() || (e.dir && e.dir !== L.dir)) continue;
            const a2 = s0 - L.dir * e.v * t - 20, b2 = s1 - L.dir * e.v * t + 20;
            for (let k = Math.floor(a2 / L.slot); k <= Math.ceil(b2 / L.slot); k++) {
                const c = slotCar(Li, k);
                if (c && c.slow && c.kind === e.kind) push(c);
            }
        }
    });
    return out;
}

// ── keeping ctx.traffic in step ──────────────────────────────────────────
const paintCache = new Map();
function paintCar(obj, kind, hex) {
    obj.traverse(o => {
        if (!o.isMesh || o.material.name !== "Paint") return;
        const key = kind + hex;
        let m = paintCache.get(key);
        if (!m) { m = o.material.clone(); m.name = "Paint"; m.color.set(hex); paintCache.set(key, m); }
        o.material = m;
    });
}
function ai(dt, c) {
    const D = c.data;
    const conv = D.u + c.dir * D.v * PT.t;
    if (!PT.world) c.d = c.dTarget = D.lane;
    // (the clock time since this car last moved — a slow page's frame step is capped well below it, and the shared car
    //  must keep up with the CLOCK, not the frame)
    const dtr = D.at != null && PT.tms >= D.at ? Math.min(2, (PT.tms - D.at) / 1000) : dt;
    D.at = PT.tms;
    if (!PT.world) { c.s = conv; c.speed = D.v; return; }
    dt = Math.max(dt, dtr);
    // 🛣️ the shared highway: on the clock, except behind a slower player in its lane — it holds ~9 m back on THIS screen
    // and then slides back onto the clock (≤ 6 m/s faster than its lane), so it never rear-ends anyone. Along its way:
    const a = c.dir * conv, prev = c.dir * c.s;
    // (spawned / a long pause: on the clock. Not a car held back by something still near it — it would snap straight
    //  through what held it (a stopped player, a train's gates): it passes or queues and slides back on, below)
    const far = Math.abs(a - prev) > 40, holding = (D.held || D.pass) && PT.block.some(b => Math.abs(c.dir * b.s - prev) < 200);
    if (!(dt > 0) || (far && !holding)) { c.s = conv; c.d = c.dTarget = D.lane; c.speed = D.v; D.held = false; D.pass = null; return; }
    let lim = Math.min(a, prev + (D.v + 6) * dt), wantD = D.lane;
    // where the lanes narrow (a toll's booths, a work zone): over to the nearest open lane, at the funnel's speed, behind
    // whoever's already in it; afterwards back to its own lane and onto the clock (each screen; roadevents' funnels)
    if (c.dir > 0 && !D.slow) for (const f of PT.funnels.length ? PT.funnels.concat(PT.moverF) : PT.moverF) {
        const g = f.s - c.s;
        if (g <= -6 || g >= f.len || !f.lanes.length) continue;
        wantD = f.lanes.reduce((x, l) => (Math.abs(l - D.lane) < Math.abs(x - D.lane) ? l : x), f.lanes[0]);
        lim = Math.min(lim, prev + f.speed * dt);
        for (const o of PT.cars.values()) {
            if (o === c || o.dir !== c.dir || Math.abs(o.d - wantD) > 1.8) continue;
            const ahead = c.dir * (o.s - c.s);
            if (ahead > 0 && ahead < 14) lim = Math.min(lim, c.dir * o.s - 8);
        }
        break;
    }
    // ci/polish1 — a PLAYER stopped (or slow) in its lane ahead, held behind her a moment: over to the other lane of its direction when that's clear —
    // no player, no stop, no car there round it — past her, then back into its own lane; when it isn't clear, it waits
    if (D.pass && (prev > D.pass.past || D.pass.t < PT.tms - 20000)) D.pass = null;
    if (!D.pass && D.held && (D.heldT || 0) > 1.5 && !D.slow) {      // (it slows behind her first, a moment, then pulls out)
        let bA = null;
        for (const b of PT.block) {
            if (b.d0 != null || Math.abs(b.d - D.lane) > 2.3) continue;
            const x = c.dir * b.s; if (x > prev - 3 && x - prev < 40 && (bA == null || x < bA)) bA = x;
        }
        const other = Math.sign(D.lane || c.dir) * (Math.abs(D.lane) < 3.5 ? 5.25 : 1.75);
        let clear = bA != null;
        if (clear) for (const b of PT.block) {
            const x = c.dir * b.s;
            if (b.d0 != null) { if ((!b.dir || b.dir === c.dir) && other >= b.d0 - 1.4 && other <= b.d1 + 1.4 && x > prev - 3 && x - prev < 70) { clear = false; break; } }
            else if (Math.abs(b.d - other) <= 2.3 && x > prev - 12 && x - prev < 70) { clear = false; break; }
        }
        if (clear) for (const o of PT.cars.values()) {
            if (o === c || o.dir !== c.dir || Math.abs(o.d - other) > 1.8) continue;
            if (Math.abs(c.dir * o.s - prev) < 16) { clear = false; break; }
        }
        if (clear) D.pass = { d: other, past: bA + 14, t: PT.tms };
    }
    if (D.pass && wantD === D.lane) wantD = D.pass.d;
    if (D.weave && wantD === D.lane) wantD = D.lane + D.weave.amp * Math.sin(PT.t * D.weave.w + D.weave.ph);   // (a drunk: the same drift on every screen)
    if (D.flinch) {          // a honk behind it: a startled sway inside its own lane (honkAt), then straight on
        const tau = (PT.tms - D.flinch.t0) / 1000;
        if (tau > FLINCH_S || tau < 0) D.flinch = null;
        else if (wantD === D.lane) wantD = D.lane + D.flinch.side * FLINCH_M * Math.sin(Math.PI * tau / FLINCH_S);
    }
    c.dTarget = wantD;
    // (pulling round a stopped player: a glide that goes with its speed, never a sideways crab from a standstill)
    const latV = D.pass ? Math.min(1.8, Math.max(0.6, (c.speed || 0) * 0.3)) : D.weave ? 2.6 : 1.8;
    c.d += Math.sign(wantD - c.d) * Math.min(Math.abs(wantD - c.d), latV * dt);
    for (const b of PT.block) {
        // a player: { s, d } (its lane); a road event's stop: { s, d0, d1, dir, gap } (lanes d0…d1, one direction or both)
        if (b.d0 != null) { if ((b.dir && b.dir !== c.dir) || c.d < b.d0 - 1.4 || c.d > b.d1 + 1.4) continue; }
        else if (Math.abs(b.d - c.d) > 2.3) continue;
        const bA = c.dir * b.s, gap = b.gap || 9;
        if (bA > prev - 3 && bA - prev < 45 + gap) lim = Math.min(lim, bA - gap);
    }
    // (a queue: one held car never drives into the held car ahead of it in its lane — they wait 8 m apart, never stacked)
    for (const o of PT.cars.values()) {
        if (o === c || o.dir !== c.dir || !o.data.held || Math.abs(o.d - c.d) > 1.8) continue;
        const x = c.dir * o.s; if (x > prev && x - prev < 14) lim = Math.min(lim, x - 8);
    }
    const nA = Math.max(Math.min(prev, a), lim);     // (never backwards; a player who reversed into it: it waits)
    D.held = nA < a - 0.05; D.heldT = D.held ? (D.heldT || 0) + dt : 0;
    c.speed = dt > 0 ? Math.max(0, (nA - prev) / dt) : D.v;
    c.s = c.dir * nA;
}

// 🛣️ a HONK on the shared highway (shared everything step C): the shared cars just ahead of the honker in her lane flinch —
// a sway of ≤ FLINCH_M inside their OWN lane (never out of it, never slower), to the side their key picks (the same on every
// screen). Her own honk + every honk the room already hears (multiplayer's "honk" event, ≤ 1 per 0.5 s a player — 0 extra
// messages), so everyone near sees the same flinch, give or take the event's trip. It can't push a car into anyone.
const FLINCH_S = 1.4, FLINCH_M = 0.55;
export function honkAt(s, d) {
    if (!PT.world || !Number.isFinite(s) || !Number.isFinite(d)) return 0;
    const dir = d >= 0 ? 1 : -1;
    let n = 0;
    for (const c of PT.cars.values()) {
        if (c.dir !== dir || c.data.slow) continue;
        const ahead = dir * (c.s - s);
        if (ahead < 4 || ahead > 30 || Math.abs(c.d - d) > 2.2) continue;
        const [Li, kk] = String(c.data.party).split(":").map(Number);
        c.data.flinch = { t0: PT.tms, side: h32(PT.seed + 919, Li, kk) < 0.5 ? -1 : 1 };
        n++;
    }
    return n;
}

/**
 * Per frame while the party drives: add the cars that should be within
 * [s − 160, s + 720] of `aroundS`, drop the ones that left. Call before
 * ctx.traffic.update (we drive from hooks.update, so the newcomers are
 * placed right away by traffic.add and updated next frame).
 */
export function syncTraffic(aroundS) {
    const tr = ctx.traffic;
    if (!tr || !models.sedan) return;
    PT.on = true;
    if (PT.world) tr.shared = true; else tr.config.enabled = false;
    PT.tms = now(); PT.t = PT.tms / 1000; PT.aroundS = aroundS;
    // (heading DOWN the lap on the far carriageway — ci/twoway: the road ahead of her is lower s)
    const back = tr.dir === -1;
    let want = trafficAt(PT.tms, aroundS - (back ? AHEAD : BEHIND), aroundS + (back ? BEHIND : AHEAD));
    if (PT.world && want.length > WORLD_MAX) want = want.sort((a, b) => Math.abs(a.s - aroundS) - Math.abs(b.s - aroundS)).slice(0, WORLD_MAX);
    const keep = new Set();
    for (const w of want) {
        keep.add(w.key);
        if (PT.cars.has(w.key) || PT.gone.has(w.key)) continue;
        if (w.extra && !modelFor(w.kind)) continue;          // (its model is still loading: it joins a moment late, still on the clock)
        const c = tr.add(w.kind, w.s, w.d, w.dir, w.v, {
            ai, keep: true, immune: true,
            data: { party: w.key, u: w.u, v: w.v, lane: w.d, at: PT.tms, slow: !!w.slow, weave: w.weave || null },
            onRemove: car => { if (PT.cars.get(car.data.party) === car) PT.cars.delete(car.data.party); },
        });
        if (w.paint) paintCar(c.obj, w.kind, w.paint);
        // a bump never costs a heart in a party (index.js may claim a car she rams: PT.onCrash); on the shared highway the
        // solo rules stand (a crash she causes costs what it costs alone) — the car itself never spins (it's everyone's)
        c.onCrash = e => { try { if (PT.onCrash) PT.onCrash(c, e); } catch (err) { console.error("[party] crash", err); } return PT.world ? undefined : false; };
        PT.cars.set(w.key, c);
    }
    for (const [key, c] of PT.cars) if (!keep.has(key)) { PT.cars.delete(key); tr.remove(c); }
    // a slow mover (a steamroller): the cars coming up behind it in its lane merge over to the next lane and round it
    PT.moverF.length = 0;
    if (PT.world) for (const c of PT.cars.values()) {
        if (!c.data.slow || c.dir < 0) continue;
        const other = LANES.filter(L => L.dir === c.dir && Math.abs(L.d - c.data.lane) > 1).map(L => L.d);
        if (other.length) PT.moverF.push({ s: c.s + 9, len: 75, lanes: other, speed: 30 });
    }
    syncClaims(aroundS);
    // 🛣️ on the shared highway only the core spawner's random cars go (they'd be on ONE screen); every feature's own car
    // (a cop, a road event, a job's car…) stays that screen's own for now — ARCHITECTURE › One shared highway
    if (PT.world) { for (let i = tr.cars.length - 1; i >= 0; i--) { const c = tr.cars[i]; if (c.data && c.data.spawned) tr.remove(c); } return; }
    // anything that isn't ours (a stray random spawn) would exist on ONE screen only — except a car a feature
    // marked PERSONAL (data.partyLocal: my cab job's "follow that car", the Chaverim coming for MY flat; localCar():
    // my parked car, my own cops, a car I'm jacking): it's mine alone, friends never see it, and party cars are
    // immune to it, so it can't split the shared traffic
    for (let i = tr.cars.length - 1; i >= 0; i--) { const c = tr.cars[i]; if ((!c.data || !c.data.party) && !localCar(c)) tr.remove(c); }
}

function modelFor(kind) {
    const sp = kindSpec(kind), m = (sp && sp.model) || kind;
    if (models[m]) return true;
    ensureModels([m]).catch(() => { });
    return false;
}

// ── claimed cars: out of the conveyor, pulling over — the same way on every screen ──
const smooth = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
/** Where claimed car `key` is at party time T (ms): it brakes evenly from its lane speed to a stop L metres on,
 *  easing over to its shoulder (dS) on the way. Pure: every screen puts it on the same centimetre. */
export function claimPose(key, Tms, out = {}) {
    const cl = PT.claims.get(key);
    if (!cl) return null;
    const [Li, k] = String(key).split(":").map(Number);
    const c = slotCar(Li, k);
    if (!c) return null;
    const v = c.v, L = Math.max(4, cl.L), Ts = 2 * L / v, tau = Math.max(0, (Tms - cl.T0) / 1000);
    const s0 = c.u + c.dir * v * cl.T0 / 1000;
    const tt = Math.min(tau, Ts);
    out.s = s0 + c.dir * (v * tt - v * v * tt * tt / (4 * L));
    out.s = lapNear(out.s, PT.aroundS);              // (the slot's copy on HER lap — the lap repeats, so does the conveyor)
    out.speed = tau >= Ts ? 0 : v - v * v * tau / (2 * L);
    out.d = c.d + (cl.dS - c.d) * smooth(tau / Ts);
    out.dir = c.dir; out.kind = c.kind; out.paint = c.paint; out.extra = c.extra; out.stopped = tau >= Ts;
    return out;
}
const _cp = {};
function claimAi(dt, c) {
    const D = c.data;
    if (!D.partyClaim || !claimPose(D.partyClaim, PT.tms != null ? PT.tms : now(), _cp)) return;
    c.s = _cp.s; c.d = c.dTarget = _cp.d; c.speed = _cp.speed;
    D.at = PT.tms;
}
export const isClaimAi = c => !!c && c.ai === claimAi;
/** Make / refit this screen's car for a claim (the claimer's own copy is hers to jack: streetsHold). */
function claimCar(key, cl, existing) {
    const tr = ctx.traffic;
    const p = claimPose(key, PT.tms, {});
    if (!p || !tr) return null;
    let c = existing;
    if (!c) {
        if (p.extra && !modelFor(p.kind)) return null;
        c = tr.add(p.kind, p.s, p.d, p.dir, p.speed, { keep: true, immune: true, data: {} });
        if (p.paint) paintCar(c.obj, p.kind, p.paint);
    }
    c.ai = claimAi; c.keep = true; c.immune = true; c.noNearMiss = true;
    c.onRemove = car => { if (PT.ccars.get(key) === car) PT.ccars.delete(key); };
    c.onCrash = () => false;
    Object.assign(c.data, { party: null, partyClaim: key, wasParty: key, partyClaimBy: cl.by, local: !!cl.mine, streetsHold: !!cl.mine, at: PT.tms });
    claimAi(0, c);
    tr.place(c, 0);
    PT.ccars.set(key, c);
    return c;
}
/**
 * Claim shared car `key`: from party time T0 it brakes to a stop L metres on, parked at d = dS. `by` = who claimed it.
 * false when someone got there first (the earlier T0 wins; a tie goes to the smaller uid). This screen's car object
 * turns into the claimed car right where it is (no jump: at T0 the claim's pose IS the conveyor's).
 */
export function addClaim(key, T0, L, dS, by, mine = false, hail = false) {
    if (typeof key !== "string" || key.length > 40 || PT.dead.has(key)) return false;
    const old = PT.claims.get(key);
    if (old && (old.T0 < T0 || (old.T0 === T0 && String(old.by) <= String(by)))) return false;
    const cl = { T0: Math.round(T0), L: Math.max(4, Math.min(120, +L || 30)), dS: Math.max(-9, Math.min(9, +dS || 0)), by, mine: !!mine, hail: !!hail };
    PT.claims.set(key, cl);
    PT.gone.add(key);
    if (PT.world && PT.onClaim) { try { PT.onClaim(key, cl); } catch (e) { console.error("[party] onClaim", e); } }
    PT.tms = now(); PT.t = PT.tms / 1000;
    const conv = PT.cars.get(key) || null;
    if (conv) PT.cars.delete(key);
    const cur = PT.ccars.get(key) || conv;
    if (ctx.traffic && cur && ctx.traffic.cars.includes(cur)) claimCar(key, cl, cur);
    return true;
}
/** A claimed car is gone for good (jacked / driven off): forget its car on this screen. Returns that car (or null). */
export function killClaim(key) {
    PT.dead.add(key); PT.gone.add(key);
    if (PT.repaired.delete(key) && PT.onKill) { try { PT.onKill(key); } catch (e) { console.error("[party] onKill", e); } }   // (driven off: no tow truck for an empty spot)
    if (PT.world) PT.deadAt.set(key, now());
    const c = PT.ccars.get(key) || null;
    PT.ccars.delete(key);
    return c;
}
// 🛣️ on the shared highway a claim / a jacked car isn't forever (or the lap would slowly empty): after WORLD_LIFE the slot
// comes back to the conveyor — only once neither its parked car nor its place on the conveyor is anywhere near her, so
// nothing pops in or out in view (each screen decides that for itself; it's out of sight on all of them)
export const WORLD_LIFE = 180000;
const _ex = {};
function slotNear(key, aroundS, r) {
    const [Li, kk] = String(key).split(":").map(Number), c = slotCar(Li, kk);
    if (!c) return false;
    return Math.abs(lapNear(c.u + c.dir * c.v * PT.t, aroundS) - aroundS) < r;
}
function expireWorld(aroundS) {
    // (a towed / driven-off car — repairs' recipe ended its claim: its slot rejoins the conveyor once it's out of sight)
    for (const key of PT.towed) if (!slotNear(key, aroundS, 1100)) { PT.towed.delete(key); PT.gone.delete(key); }
    for (const [key, cl] of PT.claims) {
        if (PT.tms - cl.T0 < WORLD_LIFE || PT.dead.has(key) || PT.repaired.has(key)) continue;   // (repairs ends it — towed / drives off)
        const c = PT.ccars.get(key);
        if (c && (c.data.streetsJack || c.data.claimHeld || c.data.local)) continue;
        const p = claimPose(key, PT.tms, _ex);
        if ((p && Math.abs(p.s - aroundS) < 1100) || slotNear(key, aroundS, 1100)) continue;
        if (c) { PT.ccars.delete(key); ctx.traffic.remove(c); }
        PT.claims.delete(key); PT.gone.delete(key);
    }
    for (const [key, at] of PT.deadAt) {
        if (PT.tms - at < WORLD_LIFE || slotNear(key, aroundS, 1100)) continue;
        PT.deadAt.delete(key); PT.dead.delete(key); PT.gone.delete(key); PT.claims.delete(key);
    }
}
/** repairs' recipe: the claimed car at `key` is gone now (hooked + towed, or it drove off) — the claim ends; the slot
 *  rejoins the conveyor once it's out of sight. `leave`: the car drives off down its lane instead of vanishing. */
export function endClaim(key, leave = false) {
    const c = PT.ccars.get(key);
    PT.claims.delete(key); PT.repaired.delete(key); PT.ccars.delete(key);
    PT.towed.add(key); PT.gone.add(key);
    if (!c || !ctx.traffic || !ctx.traffic.cars.includes(c) || c.data.streetsJack || c.data.local) return;
    if (!leave) { ctx.traffic.remove(c); return; }
    // the driver finishes his call and pulls away: up to his lane's speed, back into his lane, gone round the bend
    const v = Math.max(14, c.data.v || 20), lane = c.data.lane != null ? c.data.lane : (c.dir > 0 ? 5.25 : -5.25);
    c.ai = (dt, car) => {
        car.speed = Math.min(v, car.speed + 3.2 * dt);
        car.s += car.dir * car.speed * dt;
        car.d += Math.sign(lane - car.d) * Math.min(Math.abs(lane - car.d), 1.2 * dt);
        car.dTarget = car.d;
        if (Math.abs(car.s - PT.aroundS) > 700) ctx.traffic.remove(car);
    };
}
/** The claimed car's object on this screen (repairs: the tow truck's hook lifts its nose). */
export const claimObj = key => PT.ccars.get(key) || null;
function syncClaims(aroundS) {
    if (PT.world && (PT.expT -= 1) <= 0) { PT.expT = 60; expireWorld(aroundS); }
    if (!PT.claims.size) return;
    const tr = ctx.traffic;
    for (const [key, cl] of PT.claims) {
        if (PT.dead.has(key)) continue;
        const p = claimPose(key, PT.tms, _cp);
        const near = !!p && p.s > aroundS - BEHIND && p.s < aroundS + AHEAD;
        let c = PT.ccars.get(key);
        if (c && !tr.cars.includes(c)) { PT.ccars.delete(key); c = null; }
        if (near && !c) claimCar(key, cl, null);
        else if (c && !near && !c.data.streetsJack) { PT.ccars.delete(key); tr.remove(c); }
        else if (c && c.ai !== claimAi && !c.data.streetsJack && !c.data.claimHeld) { c.ai = claimAi; c.keep = true; }   // (a scene let go of it: back on the plan)
    }
}

/** Not driving (spectating / podium): still place our cars where the clock says. */
export function placeOnly(aroundS, dt) {
    syncTraffic(aroundS);
    for (const c of PT.cars.values()) { ai(dt, c); ctx.traffic.place(c, dt); }
}

export function clearTraffic() {
    const tr = ctx.traffic;
    for (const c of PT.cars.values()) { if (tr) tr.remove(c); }
    for (const c of PT.ccars.values()) { if (tr) tr.remove(c); }
    PT.cars.clear(); PT.ccars.clear();
}

/** Back to normal random traffic (the party is over). */
export function releaseTraffic() {
    clearTraffic();
    PT.on = false;
    roadTrafficOn();
}
/** (in a town it waits until she leaves: in a group the highway's cars drove through Midwood, each screen its own, and over the beach of Tel Aviv, where there are none) */
export function roadTrafficOn() { if (ctx.town && ctx.town.roadTraffic) ctx.town.roadTraffic(true); else if (ctx.traffic) ctx.traffic.config.enabled = true; }

/**
 * A party car leaves the shared traffic for good (it was carjacked): every screen drops key `key`
 * (the jacker's own screen keeps the car object — it's hers now, a local car). Returns that car or null.
 */
export function goneCar(key, keepIt = false) {
    if (typeof key !== "string" || key.length > 40) return null;
    PT.gone.add(key); PT.dead.add(key);
    if (PT.world) PT.deadAt.set(key, now());
    const c = PT.cars.get(key) || PT.ccars.get(key) || null;
    if (!c) return null;
    PT.cars.delete(key); PT.ccars.delete(key);
    if (keepIt) { c.data.party = null; c.data.partyClaim = null; c.data.local = true; c.data.wasParty = key; c.onRemove = null; return c; }
    ctx.traffic.remove(c);
    return c;
}

/** Live cars as the screen shows them: [{key, s, d, at (party ms of that position)}]. */
export function trafficLive() {
    return [...PT.cars.values()].map(c => ({ key: c.data.party, s: c.s, d: c.d, at: c.data.at }));
}
/** Live CLAIMED cars as this screen shows them: [{key, s, d, at, mine, kind}] (tests compare them with claimPose(key, at)). */
export function claimsLive() {
    return [...PT.ccars.values()].filter(c => ctx.traffic.cars.includes(c) && c.ai === claimAi)
        .map(c => ({ key: c.data.partyClaim, s: c.s, d: c.d, at: c.data.at, mine: !!c.data.local, kind: c.kind, speed: c.speed }));
}

/** Is lane d near s clear of party traffic at party time T (for slotting a late joiner in)? */
export function laneClear(s, d, Tms, gap = 22) {
    for (const c of trafficAt(Tms, s - gap, s + gap)) if (Math.abs(c.d - d) < 2) return false;
    return true;
}
