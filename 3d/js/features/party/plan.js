// features/party — the seeded ROAD PLAN: what happens WHERE on a party's highway.
//
// Roadside content in a party (roadevents' ice-cream stands, cameos' Avigail / Heshy /
// the salon, hustle's ringing payphones…) can't come from each screen's own dice and
// timers — two friends would drive past different worlds. Instead every 200 m chunk k
// of the highway gets at most ONE "big" thing, picked from the features that registered
// a weight here, by a pure hash of (the activity's seed, k). Every friend's screen asks
// the same question and gets the same answer, so the same event shows up at the same s
// for everyone (each screen builds its own copy as it gets near; what happens INSIDE it
// — a porch visit, a ride, a reward — is personal to whoever pulls in).
//
//   ctx.party.rng(key)           → () => 0..1  (mulberry32 from the activity seed + key)
//   ctx.party.seeded(key, fn)    → fn() with Math.random seeded the same way (sync code only)
//   ctx.party.h01(key, k)        → one stable float for (seed, key, k)
//   ctx.party.road.claim(id, kinds)   kinds: { kindName: weight | (A) => weight }   (call at import)
//   ctx.party.road.slot(k)       → { id, kind, k, s, side, key } | null — chunk k's big thing (cached)
//   ctx.party.road.span          → { s0, s1 }: where the plan may put things this activity
//
// Small stuff (roadevents' cones / puddles / animals…) hashes its own sub-slots with h01.
import { ctx, on } from "../../core/ctx.js";
import { LAP } from "../../world.js";
import { N, worldSeed } from "./net.js";

const CHUNK = 200;
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** The seed every friend agrees on: the activity's (a new one each game), else the party's. */
export function planSeed() { const A = N.A; return ((A && A.seed) || worldSeed()) >>> 0; }
export function rng(key) { return mulberry(hashStr(String(key)) ^ planSeed()); }
export function h01(key, k = 0) { return rng(key + "#" + k)(); }
/** Run fn with Math.random seeded from the party (only for SYNCHRONOUS code — an await escapes it). */
export function seeded(key, fn) {
    const orig = Math.random;
    Math.random = rng(key);
    try { return fn(); } finally { Math.random = orig; }
}

// ── the big-slot allocator ───────────────────────────────────────────────
const REG = [];                       // [{ id, kind, w: number | (A) => number }]
const cache = new Map();              // "seed:k" → slot | null
let cacheSeed = -1, cacheAct = -1;

function claim(id, kinds) {
    for (const [kind, w] of Object.entries(kinds || {})) REG.push({ id, kind, w });
    cache.clear();
}
const tripEnd = () => { try { if (ctx.journey && ctx.journey.stopS) return ctx.journey.stopS(0); } catch (e) { /* fall back */ } return 4800; };
/** Where the plan may put things: past the grid's first stretch, short of Bubbe's on a road trip. */
function span() {
    const A = N.A || {};
    // (🌍 Free Roam has no grid: the road goes on below metre 0 — ci/looproad — so does its plan)
    return { s0: A.k === "roam" ? -1e12 : 560, s1: A.k === "trip" ? tripEnd() - 650 : 1e9 };
}
/** Something fixed is already there (a pull-in place, a town exit's ramp, a seeded rest area — features/exits)? */
function busyAt(s0, s1, lap = false) {
    // (lap: the world plan — every screen knows these places on ITS lap only, so compare by lap metre: `at` moves each
    //  place to the copy nearest the chunk)
    const at = lap ? s => s + LAP * Math.round((s0 - s) / LAP) : s => s;
    if (ctx.town && ctx.town.exits) for (const e of ctx.town.exits) { const s = at(e.s); if (s > s0 - 520 && s < s1 + 260) return true; }
    if (ctx.exits && ctx.exits.rests) { try { for (const r of ctx.exits.rests) { const s = at(r.s); if (s + 500 > s0 && s - 260 < s1) return true; } } catch (e) { /* none */ } }
    if (ctx.landmarks && ctx.landmarks.busy && ctx.landmarks.busy(s0, s1)) return true;      // (no railroad crossing in the tunnel, no toll on the bridge; a fixed lap metre: the same answer everywhere)
    if (ctx.places && ctx.places.list) {
        for (const p of ctx.places.list()) for (const s0p of ctx.places.at(p.id)) { const s = at(s0p); if (s > s0 - 160 && s < s1 + 160) return true; }
    }
    return false;
}
const DENSITY = 0.42;                 // share of chunks with something big in them
function slot(k) {
    const A = N.A || {};
    const seed = planSeed();
    if (seed !== cacheSeed || A.id !== cacheAct) { cache.clear(); cacheSeed = seed; cacheAct = A.id; }
    const key = k | 0;
    if (cache.has(key)) return cache.get(key);
    const out = pick(key, rng("slot:" + key), A, span(), String(key));
    cache.set(key, out);
    return out;
}
/** Chunk `key`'s big thing from its own random stream (r), for activity A within span sp; `id` names the chunk in keys. */
function pick(key, r, A, sp, id) {
    let out = null;
    const s = key * CHUNK + 55 + r() * 90;
    if (r() < DENSITY && s > sp.s0 && s < sp.s1 && !busyAt(key * CHUNK, key * CHUNK + CHUNK, !!A.world)) {
        const ws = REG.map(e => { let w = 0; try { w = typeof e.w === "function" ? +e.w(A) || 0 : +e.w || 0; } catch (err) { w = 0; } return Math.max(0, w); });
        const tot = ws.reduce((a, b) => a + b, 0);
        if (tot > 0) {
            let x = r() * tot;
            for (let i = 0; i < REG.length; i++) {
                x -= ws[i];
                if (x < 0 || i === REG.length - 1) { out = { id: REG[i].id, kind: REG[i].kind, k: key, s, side: r() < 0.5 ? -1 : 1, key: `${REG[i].id}:${REG[i].kind}:${id}` }; break; }
            }
        }
    }
    return out;
}

// ── 🛣️ the WORLD's road plan (ci/sharedhighway, stage C) ──────────────────
// Online on the shared highway (ctx.party.worldRoad()), what happens WHERE is the same for everyone on that stretch: one world
// seed + the chunk's place on the LAP (the lap repeats: chunk k and k + LAP/CHUNK are the same place) + a time block, so a
// chunk's events still change over the day (each chunk re-rolls every WBLOCK, on its own staggered beat — never the whole
// road at once). Nothing is sent: every screen asks the same question of the world clock. Its own seed and its own keys —
// the party's plan (and what exits / streets seed from it) is untouched.
const WSEED = 0x7A11C0DE, WBLOCK = 10 * 60000, NCH = LAP / CHUNK;
const wnow = () => (ctx.worldClock && ctx.worldClock.synced ? ctx.worldClock.now() : Date.now());
/** The world name of chunk k: its place on the lap + its current time block ("37@4790821"). */
export function worldChunk(k) {
    const kl = ((Math.floor(k) % NCH) + NCH) % NCH;
    const phase = ((kl * 0.6180339887) % 1) * WBLOCK;
    return kl + "@" + Math.floor((wnow() + phase) / WBLOCK);
}
const wrng = key => mulberry(hashStr(String(key)) ^ WSEED);
const wcache = new Map();
const WORLD_A = { k: "roam", world: true };
function wslot(k) {
    const key = k | 0, id = worldChunk(key), ck = key + "|" + id;
    if (wcache.has(ck)) return wcache.get(ck);
    if (wcache.size > 400) wcache.clear();
    const out = pick(key, wrng("slot:" + id), WORLD_A, { s0: -1e12, s1: 1e12 }, id);
    wcache.set(ck, out);
    return out;
}
export const worldPlan = {
    world: true,
    chunk: worldChunk,
    rng: wrng,
    h01: (key, k = 0) => wrng(key + "#" + k)(),
    seeded(key, fn) { const orig = Math.random; Math.random = wrng(key); try { return fn(); } finally { Math.random = orig; } },
    activity: WORLD_A,
    road: {
        slot: wslot,
        get span() { return { s0: -1e12, s1: 1e12 }; },
        list(s0, s1) { const out = []; for (let k = Math.floor(s0 / CHUNK); k <= Math.floor(s1 / CHUNK); k++) { const sl = wslot(k); if (sl && sl.s >= s0 && sl.s <= s1) out.push(sl); } return out; },
        CHUNK,
    },
};

// a new run re-plans the exits (town) the slots steer clear of: ask again
on("run:start", () => { cache.clear(); wcache.clear(); });

/** Install on the party service (index.js calls this once). */
export function install(svc) {
    svc.worldPlan = worldPlan;
    svc.rng = rng;
    svc.seeded = seeded;
    svc.h01 = h01;
    // the plan that says what happens WHERE right now: the party's (a 🎉 party driving), the world's (online on the shared
    // highway), or null (solo: each feature's own dice). The same shape either way: { chunk, rng, h01, seeded, road, activity, world? }
    const PARTY_PLAN = { chunk: k => String(k), rng, h01, seeded, get road() { return svc.road; }, get activity() { return svc.activity || {}; } };
    svc.planNow = () => (svc.active && ctx.G && ctx.G.mode === "party" ? PARTY_PLAN : svc.worldRoad && svc.worldRoad() ? worldPlan : null);
    svc.road = {
        claim, slot,
        get span() { return span(); },
        /** Who registered what ("id:kind" in registration order — the same on every screen). */
        get kinds() { return REG.map(e => e.id + ":" + e.kind); },
        /** Every planned slot whose s is in [s0, s1] (tests compare screens with it). */
        list(s0, s1) { const out = []; for (let k = Math.floor(s0 / CHUNK); k <= Math.floor(s1 / CHUNK); k++) { const sl = slot(k); if (sl && sl.s >= s0 && sl.s <= s1) out.push(sl); } return out; },
        CHUNK,
    };
}
