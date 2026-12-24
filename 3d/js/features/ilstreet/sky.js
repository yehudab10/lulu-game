// features/ilstreet/sky.js — ☀️ ISRAEL'S OWN WEATHER, pure (no page): what the sky over each city does at a moment of the shared
// clock — the same for everybody there, no message sent. Not one drop from May to October; winter rain in Tel Aviv, rain and morning
// fog in Jerusalem. And about one real day in eight of a Jerusalem winter it SNOWS there: on such a day the whole thing — the hush, ONE
// flake, the snow, the white city, the melting — runs every thirty-five minutes, so anybody who's in town that day for half an hour sees it.
export const FLAKE = {
    from: [12, 8], to: [3, 6], odds: 1 / 8,            // (month, day: a Jerusalem winter; the chance a day in it is a snow day)
    slot: 2100, start: 200,                             // every 35 min of a snow day, 3 min in…
    phases: [["still", 32], ["flake", 34], ["snow", 520], ["white", 280], ["melt", 200]],
};
const h01 = n => { let x = Math.imul((n | 0) ^ 0x5bd1e995, 0x27d4eb2d); x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const IL_H = 2;            // (winter time: UTC + 2)
/** The day in Israel at `ms`: { n: its number, m, d }. */
export function ilDay(ms) { const t = ms + IL_H * 3600e3, D = new Date(t); return { n: Math.floor(t / 864e5), m: D.getUTCMonth() + 1, d: D.getUTCDate() }; }
const winter = q => { const v = q.m * 100 + q.d, a = FLAKE.from[0] * 100 + FLAKE.from[1], b = FLAKE.to[0] * 100 + FLAKE.to[1]; return v >= a || v <= b; };
export const snowDay = ms => { const q = ilDay(ms); return winter(q) && h01(q.n * 7 + 5) < FLAKE.odds; };
/** Where a snow day's story is at `ms`: { phase, t (s into it), k (0…1 of it), n (which one) } | null. */
export function flakeAt(ms, force = null) {
    if (force == null && !snowDay(ms)) return null; const s = ms / 1000, n = Math.floor(s / FLAKE.slot); let t = force != null ? s - force : s - n * FLAKE.slot - FLAKE.start; if (t < 0) return null;
    for (const [phase, len] of FLAKE.phases) { if (t < len) return { phase, t, k: t / len, n }; t -= len; } return null;
}
/** The sky over a city at `ms`: { kind: clear | rain | fog | snow, strength, fair (the clouds on a clear sky), grey (overcast, nothing falling), cover (snow lying, Jerusalem) }. */
export function skyAt(ms, city = "jerusalem", force = null) {
    const f = flakeAt(ms, force), q = ilDay(ms), jlm = city === "jerusalem";
    if (f && jlm) {
        if (f.phase === "still" || f.phase === "flake") return { kind: "clear", strength: 1, fair: 0.97, grey: 0.78, cover: 0 };
        if (f.phase === "snow") return { kind: "snow", strength: 0.3 + 0.6 * Math.min(1, f.k * 3), fair: 0.97, grey: 0.72, cover: Math.min(1, 0.06 + f.k * 1.7) };
        if (f.phase === "white") return { kind: "clear", strength: 1, fair: 0.35, grey: 0.12, cover: 1 }; return { kind: "clear", strength: 1, fair: 0.2, cover: Math.max(0, 1 - f.k * 1.05) };
    }
    if (f) return { kind: "rain", strength: 0.6, fair: 0.9, cover: 0 };
    const wet = q.m >= 11 || q.m <= 3, slot = Math.floor(ms / 6e5), r = h01(slot * 3 + (jlm ? 1 : 2)); if (!wet) return { kind: "clear", strength: 1, fair: q.m >= 6 && q.m <= 9 ? 0.08 : 0.22, cover: 0 };
    if (r < 0.2) return { kind: "rain", strength: r < 0.05 ? 0.9 : 0.6, fair: 0.6, cover: 0 }; if (jlm && r > 0.93) return { kind: "fog", strength: 0.7, fair: 0.5, cover: 0 }; return { kind: "clear", strength: 1, fair: 0.18 + r * 0.35, cover: 0 };
}
/** The snow days of a winter that starts in December of `year` (the notes, the rules test). */
export function snowDays(year) { const o = []; for (let i = 0; i < 100; i++) { const ms = Date.UTC(year, 11, 1, 12) + i * 864e5; if (snowDay(ms)) o.push(new Date(ms).toISOString().slice(0, 10)); } return o; }
