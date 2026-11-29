// features/town/shared.js — 🌍 ONE STREET FOR EVERYONE ONLINE (ci/sharedtowns; the owner, 2026-11-29: "make more things
// shared. As much as possible."). Two strangers on the same Midwood / Lakewood street see the same street: the same
// townsfolk, geese, e-bikes and ambient minivans in the same places — worked out from the WORLD CLOCK + the WORLD SEED +
// the place, 0 relay messages (the pattern of openworld's world town loops, towntraffic.js).
//
// (the helpers are the friends agent's: the world seed = ctx.party.worldPlan, the clock = ctx.worldClock while
//  ctx.mp.worldSky.on(); a town's own date-bound things two players must agree on use ctx.worldDate())
//   shared()        online (the relay's clock measured — multiplayer's worldSky), no group: the town's life runs on the
//                   world clock. Offline / an old relay / a party / Dina: false — exactly the game as it was.
//   clock()         the world clock, seconds (a double: ~1.8e9 — fine for sin / cos at the speeds used here)
//   seeded(key, fn) run fn (synchronous) with Math.random seeded from the world seed + key (every screen builds the same)
//   rng(key)        a seeded generator · h01(key, k) one seeded number in [0, 1)
//
// What a person DOES to the street stays her own (a goose charging HER car, a bike swerving round her, a heckle): local
// reactions on top, and every one of them settles back onto the shared pose. No actor is added by sharing.
import { ctx } from "../../core/ctx.js";

export const SEED = 0x51A7E;          // (openworld's WORLD_SEED: the same world)

function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** Online with the world clock, not in a group (a party keeps its own seeded town — features/openworld). */
export function shared() {
    if (ctx.party && ctx.party.active) return false;
    if (ctx.G && ctx.G.mode && ctx.G.mode !== "cruise") return false;      // (Story / Shabbos / Dina runs: their own game)
    const WS = ctx.mp && ctx.mp.worldSky;
    return !!(WS && WS.on() && ctx.worldClock);
}
/** The world clock in seconds. */
export const clock = () => ctx.worldClock.now() / 1000;
/** The world seed — the friends agent's ONE world plan (ctx.party.worldPlan) when it's there; the same fallback otherwise. */
export function rng(key) {
    const WP = ctx.party && ctx.party.worldPlan;
    if (WP && WP.rng) return WP.rng("town:" + key);
    return mulberry(hashStr(String(key)) ^ SEED);
}
export function h01(key, k = 0) { return rng(key + "#" + k)(); }
/** Run fn with Math.random seeded from the world (only SYNCHRONOUS code — an await escapes it). */
export function seeded(key, fn) {
    const orig = Math.random;
    Math.random = rng("town:" + key);
    try { return fn(); } finally { Math.random = orig; }
}
/** Hermite smoothstep on [0, 1]. */
export const smooth = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
/** A triangle wave: x → 0…1…0 with period 2 (ping-pong along a stretch). */
export const tri = x => { const f = ((x % 2) + 2) % 2; return f < 1 ? f : 2 - f; };
