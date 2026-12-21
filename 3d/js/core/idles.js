// core/idles.js — 🎞️ THE IDLE LIBRARY (ci/alive; the owner: "Some places can be missing animation"). Nobody stands like
// a post: every core/people.js Person who is standing (or sitting) with nothing else asked of it plays a quiet loop —
// weight from foot to foot, a slow look around, breathing — and every few seconds one small idle clip picked by its
// seed + role, so two people side by side never move in step. Talking (pose.talk) gets hands that talk.
//
//   person.idleRole = "clerk"        pick the clips for a job (ROLES below; spawnPerson(key, { role }) does the same)
//   person.idleOn = false            this one stands still (a statue, a frozen cop in a cutscene, a puppet)
//   person.lookAt(x, z, secs)        turn the head + shoulders toward a point for a while (world space of its parent)
//   person.glance(x, z)              the same for ~1.5 s, only if it isn't busy
//   reactNear(kind, x, z, opts)      people near a point react to something Lulu did ("honk" · "roll" · "item" · "run")
//
// Cheap on phones: a handful of sin() per person, no allocation; past the graphics level's distance (IDLE.far) only
// the breathing runs, and every one of these is skipped while a gesture (act()), a pose or walking is asked for.
// Off: ?idle=0 (today's people exactly).
import { ctx } from "./ctx.js";

const lerp = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const bell = k => Math.sin(Math.max(0, Math.min(1, k)) * Math.PI);          // 0 → 1 → 0 over the clip
const hold = (k, a = 0.18) => ease(Math.min(k / a, (1 - k) / a, 1));      // in, hold, out

/** Idle clips — the same shape as people.js GESTURES (fn(k, t, g) writes armR / armL / armRz / armLz / lean / sway /
 *  turn). `seat: true` = fine while sitting (arms + upper body only). */
export const IDLES = {
    // looks at her wrist
    watch: { dur: 2.2, fn(k, t, g) { const u = hold(k); g.armL = -1.45 * u; g.armLz = -0.75 * u; g.armR = -0.35 * u; g.armRz = 0.35 * u; g.lean = 0.1 * u; g.turn = -0.12 * u; } },
    // looks one way, then the other
    look: { dur: 3.4, seat: true, fn(k, t, g) { g.turn = Math.sin(k * Math.PI * 2) * 0.42 * hold(k, 0.12); } },
    // scratches her head
    scratch: { dur: 1.6, fn(k, t, g) { const u = hold(k, 0.25); g.armR = -2.55 * u; g.armRz = 0.5 * u + Math.sin(t * 18) * 0.06 * u; g.lean = 0.05 * u; } },
    // arms folded for a while
    fold: { dur: 4.5, seat: true, fn(k, t, g) { const u = hold(k, 0.12); g.armR = g.armL = -1.15 * u; g.armRz = 0.85 * u; g.armLz = -0.85 * u; g.sway = Math.sin(t * 1.3) * 0.03; } },
    // hands on hips
    hips: { dur: 3.6, fn(k, t, g) { const u = hold(k, 0.14); g.armR = g.armL = -0.25 * u; g.armRz = -0.7 * u; g.armLz = 0.7 * u; g.sway = Math.sin(t * 1.1) * 0.05 * u; } },
    // a sip from a cup
    sip: { dur: 2.0, seat: true, fn(k, t, g) { const u = bell(k); g.armR = -2.15 * u; g.armRz = 0.6 * u; g.lean = -0.06 * Math.max(0, Math.sin(k * Math.PI * 2 - 1.2)); } },
    // a phone at her ear
    phone: { dur: 4.2, fn(k, t, g) { const u = hold(k, 0.1); g.armR = -2.2 * u; g.armRz = 0.72 * u; g.turn = Math.sin(t * 0.9) * 0.18 * u; g.armL = -0.5 * u + Math.sin(t * 2.7) * 0.25 * u; g.armLz = 0.25 * u; } },
    // a stretch, both arms up
    stretch: { dur: 1.8, fn(k, t, g) { const u = bell(k); g.armR = g.armL = -2.9 * u; g.armRz = -0.25 * u; g.armLz = 0.25 * u; g.lean = -0.14 * u; } },
    // a shrug
    shrug: { dur: 1.1, seat: true, fn(k, t, g) { const u = bell(k); g.armR = g.armL = -0.55 * u; g.armRz = -0.5 * u; g.armLz = 0.5 * u; g.lean = -0.04 * u; } },
    // nods along
    nod: { dur: 2.4, seat: true, fn(k, t, g) { g.lean = Math.max(0, Math.sin(k * Math.PI * 6)) * 0.09 * hold(k, 0.1); } },
    // types / works a till: both hands forward, fingers busy
    type: { dur: 3.6, seat: true, fn(k, t, g) { const u = hold(k, 0.1), j = Math.sin(t * 23) * 0.06; g.armR = (-1.05 + j) * u; g.armL = (-1.05 - j) * u; g.armRz = 0.25 * u; g.armLz = -0.25 * u; g.lean = 0.1 * u; } },
    // wipes the counter in circles
    wipe: { dur: 3.2, fn(k, t, g) { const u = hold(k, 0.12); g.armR = (-1.0 + Math.sin(t * 6) * 0.18) * u; g.armRz = (0.15 + Math.cos(t * 6) * 0.35) * u; g.lean = 0.2 * u; g.armL = -0.3 * u; } },
    // reads something held in both hands
    read: { dur: 4.4, seat: true, fn(k, t, g) { const u = hold(k, 0.1); g.armR = g.armL = -1.0 * u; g.armRz = 0.35 * u; g.armLz = -0.35 * u; g.lean = 0.12 * u; g.turn = Math.sin(t * 0.7) * 0.06 * u; } },
    // rocks a stroller / a pram: arms forward, a slow push-pull
    rock: { dur: 4.0, fn(k, t, g) { const u = hold(k, 0.1), r = Math.sin(t * 2.4); g.armR = g.armL = (-0.85 + r * 0.12) * u; g.armRz = 0.12 * u; g.armLz = -0.12 * u; g.lean = (0.12 + r * 0.05) * u; g.sway = r * 0.03 * u; } },
    // a small sigh, the shoulders drop
    sigh: { dur: 1.6, seat: true, fn(k, t, g) { const u = bell(k); g.lean = -0.08 * u + 0.1 * ease((k - 0.5) * 2) * (1 - k); g.armRz = -0.12 * u; g.armLz = 0.12 * u; } },
    // claps once or twice (a fan, a proud mother)
    clap: { dur: 1.2, fn(k, t, g) { const u = hold(k, 0.15), c = Math.abs(Math.sin(k * Math.PI * 4)); g.armR = g.armL = -1.25 * u; g.armRz = (0.1 + (1 - c) * 0.4) * u; g.armLz = -(0.1 + (1 - c) * 0.4) * u; } },
    // a little dance in place (music on)
    groove: { dur: 3.0, fn(k, t, g) { const u = hold(k, 0.12), d = Math.sin(t * 6.5); g.sway = d * 0.08 * u; g.armR = (-0.6 + d * 0.3) * u; g.armL = (-0.6 - d * 0.3) * u; g.armRz = -0.3 * u; g.armLz = 0.3 * u; } },
};

/** Which clips a job picks (weights by repetition). Unknown role → "any". */
export const ROLES = {
    any: ["look", "look", "watch", "scratch", "fold", "hips", "shrug", "stretch", "phone", "sigh"],
    clerk: ["wipe", "wipe", "type", "look", "look", "nod", "hips", "fold"],            // behind a counter / a desk / a till
    guard: ["fold", "fold", "hips", "look", "look", "watch"],                           // a cop, a bouncer, a guard
    wait: ["watch", "watch", "phone", "look", "sigh", "sigh", "fold", "scratch"],      // a queue, a waiting room, a kerb
    seat: ["read", "sip", "nod", "look", "look", "type", "sigh", "shrug"],             // sitting
    listen: ["nod", "nod", "look", "fold", "shrug"],                                    // a crowd that's listening
    study: ["read", "read", "nod", "nod", "look", "scratch"],                           // the beis medrash, a library
    parent: ["rock", "rock", "look", "watch", "sigh"],                                  // with a stroller / a kid
    fan: ["clap", "groove", "look", "nod", "stretch"],                                  // music, a game, a party
    dealer: ["look", "look", "nod", "shrug", "hips"],                                   // a card table, a craps table
    sleep: [],                                                                           // asleep: no clips
};

/** 🎞️ ROLE LOOPS (ci/idlelife) — what a job does ALL THE TIME between its clips, so a clerk is never a post between
 *  two clips: fn(t, ph, g, sit) writes the same g as a clip (arm targets, + lean / sway / turn); a clip blends over it,
 *  talking replaces the arms. t = the person's clock, ph = its seeded phase (two clerks never type in step).
 *  Roles not listed (any, wait, listen, study, parent, fan) get the shared base layer only. */
const cyc = (t, per, ph) => { const u = (t + ph * per) / per; return u - Math.floor(u); };     // 0..1 sawtooth
export const ROLE_LOOPS = {
    // behind a counter / a desk / a till: hands on the counter, busy for a while (typing / a stamp), then a breather
    clerk(t, ph, g) {
        const c = cyc(t, 7.3, ph), busy = c < 0.62 ? hold(c / 0.62, 0.12) : 0, stamp = ph > 3.1;
        g.armR = -0.62; g.armL = -0.58; g.armRz = 0.18; g.armLz = -0.18; g.lean = 0.06 + 0.04 * busy;
        if (busy) {
            if (stamp) { const s = Math.max(0, Math.sin(t * 5.2 + ph)); g.armR = -0.62 - 0.55 * s * busy; g.lean += 0.03 * s * busy; }
            else { const j = Math.sin(t * 21 + ph) * 0.06 * busy; g.armR -= 0.18 * busy + j; g.armL -= 0.18 * busy - j; }
            g.turn = -0.06 * busy;
        } else g.turn = Math.sin(t * 0.8 + ph) * 0.12;
    },
    // a cop / a bouncer / a guard: hands clasped in front, rocks on his heels, scans the room
    guard(t, ph, g) {
        g.armR = g.armL = -0.32; g.armRz = 0.5; g.armLz = -0.5;
        g.lean = Math.sin(t * 1.5 + ph) * 0.04; g.turn = Math.sin(t * 0.42 + ph) * 0.32 + Math.sin(t * 1.1 + ph * 2) * 0.05;
    },
    // a dealer at a table: hands over the felt, a deal / a sweep every few seconds
    dealer(t, ph, g) {
        const c = cyc(t, 3.4, ph), d = c < 0.45 ? Math.sin(c / 0.45 * Math.PI) : 0;
        g.armR = -0.95 - 0.2 * d; g.armL = -0.85; g.armRz = 0.22 - 0.55 * d; g.armLz = -0.24; g.lean = 0.12 + 0.05 * d; g.turn = -0.1 * d + Math.sin(t * 0.5 + ph) * 0.08;
    },
    // in a queue / a waiting room: the weight goes from foot to foot more, now and then up on the toes to see the front
    wait(t, ph, g) {
        const c = cyc(t, 9.1, ph), peek = c < 0.14 ? Math.sin(c / 0.14 * Math.PI) : 0;
        g.sway = Math.sin(t * 0.7 + ph) * 0.03; g.lean = -0.05 * peek + Math.sin(t * 3.1 + ph) * 0.045;     // (a little rock on the heels: never a second like a post)
        g.turn = 0.18 * peek * (ph > 3.1 ? 1 : -1);
    },
    // sitting: settles back and forward, the hands on the lap shift
    seat(t, ph, g, sit) {
        if (!sit) return;
        g.lean = 0.05 + Math.sin(t * 0.63 + ph) * 0.06; g.armR = -0.58 + Math.sin(t * 0.81 + ph) * 0.11; g.armL = -0.56 + Math.sin(t * 0.69 + ph * 2) * 0.1;
        g.armRz = 0.12; g.armLz = -0.12;
        const f = Math.sin(t * 3.1 + ph); g.armR += f * 0.06; g.lean += f * 0.03;       // (…and a hand taps the knee: some moments the slow waves nearly stood still)
    },
    // asleep (sitting or slumped): head down, slow deep breaths, arms limp
    sleep(t, ph, g) {
        const b = Math.sin(t * 1.15 + ph);
        g.lean = 0.2 + b * 0.04; g.armR = g.armL = -0.25; g.armRz = 0.05; g.armLz = -0.05; g.sway = 0.06 + Math.sin(t * 0.2 + ph) * 0.02; g.turn = 0.12;
    },
};

/** Per graphics level: idle clips + glances within `far` m of the camera; past it only the breathing. */
export const IDLE = { far: { low: 14, medium: 32, high: 60 }, on: !(typeof location !== "undefined" && /[?&]idle=0\b/.test(location.search)), stats: { clips: 0, reacts: 0 } };

/** A small stable hash of a string → 0..1 */
export function h01(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 100000) / 100000;
}

/** A numeric hash of two numbers → 0..1 (no strings: per-frame safe). */
export function hn(a, b) {
    let h = Math.imul((a | 0) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul((b | 0) + 0x27D4EB2F, 0xC2B2AE35);
    h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12;
    return (h >>> 0) / 4294967296;
}
const STAND_LIST = ["watch", "scratch", "fold", "hips", "shrug", "stretch", "phone", "sigh", "nod", "watch"].map(n => IDLES[n]);
const SEAT_LIST = ["read", "sip", "nod", "sigh", "shrug", "fold"].map(n => IDLES[n]);
const _cg = { armR: null, armL: null, armRz: null, armLz: null, lean: 0, sway: 0, turn: 0 };
/** The idle layer WITHOUT state, for poses rebuilt from scratch every frame (homes' instanced crowds): `seed` a number
 *  per person, `t` its clock. Reads + writes the pose in `a` ({ armL, armR, armLz, armRz, legL, legR, sway, lean }):
 *  the weight shift, then one clip every ~6–12 s at a seeded offset. */
export function idleAt(a, seed, t, sit) {
    if (!IDLE.on) return a;
    const ph = seed * 6.283;
    const wsh = Math.sin(t * 0.83 + ph);
    a.sway += wsh * (sit ? 0.012 : 0.03);
    if (!sit) { a.legL += wsh * 0.035; a.legR -= wsh * 0.035; }
    a.armR += Math.sin(t * 1.07 + ph) * 0.04; a.armL += Math.sin(t * 0.93 + ph * 3) * 0.04;
    const per = 6 + seed * 6, u = t + seed * 97, n = Math.floor(u / per), at = u - n * per;
    const list = sit ? SEAT_LIST : STAND_LIST, I = list[Math.floor(hn(seed * 1e5, n) * list.length)];
    if (at < I.dur) {
        const k = at / I.dur, w = Math.min(1, k / 0.12, (1 - k) / 0.16), g = _cg;
        g.armR = g.armL = g.armRz = g.armLz = null; g.lean = g.sway = g.turn = 0;
        I.fn(k, t, g);
        if (g.armR != null) a.armR += (g.armR - a.armR) * w;
        if (g.armL != null) a.armL += (g.armL - a.armL) * w;
        if (g.armRz != null) a.armRz += (g.armRz - a.armRz) * w;
        if (g.armLz != null) a.armLz += (g.armLz - a.armLz) * w;
        a.lean += g.lean * w; a.sway += g.sway * w;
    }
    return a;
}

/** The next idle clip for this person: seeded by its own seed + how many it has played, from its role's list. */
export function nextIdle(p, sitting) {
    let list = ROLES[p.idleRole] || ROLES.any;
    if (sitting && !(p.idleRole in { seat: 1, study: 1, listen: 1 })) list = ROLES.seat;
    const n = (p.idleN = (p.idleN || 0) + 1);
    for (let tries = 0; tries < 4; tries++) {
        const name = list[Math.floor(h01(p.idleSeed + ":" + n + ":" + tries) * list.length)];
        const I = IDLES[name];
        if (I && (!sitting || I.seat) && name !== p.idleLast) { p.idleLast = name; return name; }
    }
    return sitting ? "look" : "look";
}

/** The graphics level's idle distance (m). */
export const idleFar = () => IDLE.far[ctx.gfx && ctx.gfx.tier] || IDLE.far.medium;

// ── who's out there: every Person updated in the last ~2 s (people.js adds them) — for reactNear ─────────────
export const LIVE = { list: [] };
const REACT = {
    // kind: [range m, close m (a flinch), seconds looking]
    honk: [16, 5, 2.4],
    roll: [7, 2.2, 1.8],
    run: [4, 0, 1.2],
    item: [8, 1.6, 2.0],
    jump: [5, 0, 1.4],
};
/** People near a world point (x, z) react to something Lulu did: the close ones flinch / step back, the rest turn to
 *  look (and some clap a roll). Skips people busy with a gesture, sitting people only look. → how many reacted. */
export function reactNear(kind, x, z, { range = 0, close = -1, secs = 0, skip = null } = {}) {
    if (!IDLE.on) return 0;
    const R = REACT[kind] || REACT.item;
    const rng = range || R[0], cl = close >= 0 ? close : R[1], sec = secs || R[2];
    const now = performance.now(), out = LIVE.list;
    let n = 0;
    for (let i = out.length - 1; i >= 0; i--) {
        const p = out[i];
        if (now - p.seenAt > 2000) { out.splice(i, 1); p.inLive = false; continue; }
        if (p === skip || p.idleOn === false || !p.obj.parent || p.action) continue;
        const w = p.worldXZ();
        const d = Math.hypot(w.x - x, w.z - z);
        if (d > rng) continue;
        p.lookAt(x, z, sec * (0.8 + h01(p.idleSeed + kind) * 0.5), true);
        if (!p.idleSit) {
            if (d < cl) p.act("flinch", 0.6);
            else if (kind === "roll" && Math.random() < 0.3) p.idleClip("clap");
            else if (kind === "honk" && Math.random() < 0.35) p.idleClip("shrug");
        }
        n++;
    }
    IDLE.stats.reacts += n;
    return n;
}
