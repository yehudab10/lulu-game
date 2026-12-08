// features/tamper/rules.js — the pure rules of tampering (no browser, no three.js): Node tests import this
// (scripts/tests3d/tamperrules.js). Times are world-clock ms; a "day" is the device's real day key ("2026-12-6").
//
//   state  { day, n, cool: { siteId: untilMs }, seen: { kind: true } }   (the save; sane() repairs a bad one)
//   flag   { kind, id (the flag's: dark | flood | jam | blind), site, town, lx, lz, r, a, b, mine, seen, billed }
//
// THE COIN RULE: nothing here touches coins. A flag is a world change with an end (b), never a reward.
import { THINGS, TUNE } from "./data.js";

export const blank = () => ({ v: 1, day: "", n: 0, cool: {}, seen: {}, streets: {}, calls: 0 });
/** A save from disk / an old version → a good one (never throws). */
export function sane(s) {
    const o = s && typeof s === "object" ? s : {};
    const b = blank();
    b.day = typeof o.day === "string" ? o.day : "";
    b.n = Number.isFinite(o.n) && o.n > 0 ? Math.floor(o.n) : 0;
    if (o.cool && typeof o.cool === "object") for (const [k, v] of Object.entries(o.cool)) if (Number.isFinite(v)) b.cool[k] = v;
    if (o.seen && typeof o.seen === "object") for (const k of Object.keys(o.seen)) if (THINGS[k]) b.seen[k] = true;
    if (o.streets && typeof o.streets === "object") for (const [k, v] of Object.entries(o.streets)) if (Number.isFinite(v) && v > 0 && k.length < 64) b.streets[k] = Math.floor(v);
    b.calls = Number.isFinite(o.calls) && o.calls > 0 ? Math.floor(o.calls) : 0;
    return b;
}
/** A new real day: the count starts again (the cooldowns are on the world clock and stay). */
export function roll(state, day) { if (state.day !== day) { state.day = day; state.n = 0; state.streets = {}; state.calls = 0; } if (!state.streets) state.streets = {}; if (!Number.isFinite(state.calls)) state.calls = 0; return state; }
/** Old cooldowns go (the save stays small). */
export function prune(state, now) { for (const [k, v] of Object.entries(state.cool)) if (!(v > now)) delete state.cool[k]; return state; }

/**
 * Can she do `kind` at `site` now? → "" (yes) | "edge" (3 today: the city's guarding them) | "cool" (this one was just done
 * and fixed) | "live" (it's still messed with — nothing to do) | "need" (she lacks the thing it needs) | "?" (unknown)
 */
export function check(state, kind, site, now, day, flags = [], has = () => true) {
    const T = THINGS[kind];
    if (!T || !site) return "?";
    roll(state, day);
    if (flags.some(f => f.site === site && f.b > now)) return "live";
    if (state.cool[site] > now) return "cool";
    if (state.n >= TUNE.dayCap) return "edge";
    if (T.need && !has(T.need)) return "need";
    return "";
}

/** She did it: the flag (a, b on the world clock) + the count + the site's cooldown. → flag (check() first). */
export function raise(state, kind, site, now, day, at = {}) {
    const T = THINGS[kind];
    roll(state, day);
    const a = Math.round(now), b = a + T.flag.min * 60000;
    state.n++;
    state.cool[site] = b + T.cool * 60000;
    state.seen[kind] = true;
    return mkFlag(kind, site, a, b, at, true);
}
/** The 📡 Remote (features/phonestore) was traced at a site: one of the day's count + the site's cooldown, no flag.
 *  (check() first.) → state */
export function traced(state, site, kind, now, day) {
    const T = THINGS[kind];
    roll(state, day);
    state.n++;
    state.cool[site] = Math.round(now) + (T ? T.cool : 25) * 60000;
    return state;
}
/** A flag (hers, or a friend's off the relay). */
export function mkFlag(kind, site, a, b, at = {}, mine = false) {
    const T = THINGS[kind];
    return { kind, id: T.flag.id, site, town: at.town || "", lx: +at.lx || 0, lz: +at.lz || 0, r: T.flag.r, a, b, mine, seen: false, billed: false, wrong: !!at.wrong };
}
/** Someone else's flag off the relay: sane, or null (a bad note never makes a flag). */
export function fromNote(d, now) {
    if (!d || typeof d !== "object" || !THINGS[d.k] || typeof d.s !== "string" || d.s.length > 64) return null;
    const a = +d.a, b = +d.b, T = THINGS[d.k];
    if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a || b - a > T.flag.min * 60000 + 1000 || !(b > now)) return null;
    if (!Number.isFinite(+d.x) || !Number.isFinite(+d.z)) return null;
    return mkFlag(d.k, d.s, a, b, { town: String(d.t || ""), lx: +d.x, lz: +d.z }, false);
}
/** The relay note for a flag (≤ 256 B). */
export const toNote = f => ({ tp: 1, k: f.kind, s: f.site, t: f.town, x: Math.round(f.lx * 10) / 10, z: Math.round(f.lz * 10) / 10, a: f.a, b: f.b });

/** A car alarm on this street (a block's key) today: the 1st works; from the 2nd the neighbours stop looking ("that car
 *  again"). Counts it. → true (they look) | false */
export function alarmWorks(state, street, day) { roll(state, day); const n = (state.streets[street] || 0) + 1; state.streets[street] = n; return n < 2; }
/** A noise complaint today: the first `believe` send the patrol off; the next brings a cop to HER; after that nobody
 *  answers. Counts it. → "go" | "cop" | "deaf" */
export function callOutcome(state, day) { roll(state, day); state.calls++; const k = THINGS.noise.react.believe; return state.calls <= k ? "go" : state.calls === k + 1 ? "cop" : "deaf"; }

/** The flags still live (b > now): the list is cut in place. → the list. */
export function expire(flags, now, onEnd = null) {
    for (let i = flags.length - 1; i >= 0; i--) if (!(flags[i].b > now)) { const f = flags.splice(i, 1)[0]; if (onEnd) onEnd(f); }
    return flags;
}
/** The live flag of id `id` (dark | flood | jam | blind) covering town-local (lx, lz) in `town` → flag | null. */
export function flagAt(flags, id, town, lx, lz, now) {
    for (const f of flags) {
        if (f.id !== id || f.town !== town || !(f.b > now) || !(f.a <= now)) continue;
        const dx = lx - f.lx, dz = lz - f.lz;
        if (dx * dx + dz * dz <= f.r * f.r) return f;
    }
    return null;
}
/** A flag's 0…1 through its life. */
export const life = (f, now) => Math.max(0, Math.min(1, (now - f.a) / Math.max(1, f.b - f.a)));
/** Does it go wrong this time? (roll: 0…1 from the caller's dice — tests pass their own) */
export const goesWrong = (kind, roll) => !!THINGS[kind] && roll < THINGS[kind].wrong;
/** The kids at a flood by season (month 0–11 of her date): summer 4, spring / fall 2, winter (Dec–Feb) the ice. */
export function season(month) { return month === 11 || month <= 1 ? "winter" : month >= 5 && month <= 7 ? "summer" : "mild"; }
