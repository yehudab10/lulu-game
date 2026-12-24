// features/heist/playrules.js — 👁️ the played bank job, pure (no ctx, no DOM): who notices how fast, how the chase starts, what she can carry.
// The money stays in rules.js + data.js: the bags she takes ARE the old plans (1 = quiet, 2 = classic, 3 = loud), the stars come from here.

/** How fast each pair of eyes fills the room's one eye (a second, at full mischief). */
export const EYES = { teller: 0.045, camera: 0.03, line: 0.016, guard: 0.06, guest: 0.02 };
/** What she's doing: 0 = like anybody in a bank. bags: carried in the open. */
export const ACT = { none: 0, snoop: 0.5, dial: 1, pull: 1.1, bags: [0, 0.25, 0.45, 1] };
export const DRAIN = 0.022;                       // the eye closes again while there is nothing to see (a second)
export const LOOKS = { "": 1, cleaner: 0.35, inspector: 0.5 };      // who she seems to be: how much of it people notice
/** Seconds somebody is taken care of. */
export const BUSY = { question: 65, again: 25, note: 20, ahead: 60, film: 32, form: 30, ima: 55, hum: 40, wheel: 14, sandwich: 26, bagel: 48, robber: 30 };
/** The policeman: s after the button. hot: the banks are waiting for her. early: gone before this = nobody had time to call for more. */
export const COP = { s: 44, hot: 30, robber: 34, early: 20, look: 13 };
export const VAULT = { numbers: 40, near: 7, hold: 0.3, spin: 13, pull: 4.4, snore: [3.8, 2.1], wake: 0.42 };
export const SPEED = [1, 0.84, 0.66, 0.5];        // how fast she walks with 0 … 3 bags
export const RUN_V = 3.9;                         // m/s: faster than this looks like running
export const CALM_S = 2.5;                        // s without running before the door = she walked out
/** Outside with nobody the wiser: s until they count the drawer, m from the bank that is far enough. */
export const QUIET = { count: 38, near: 110, far: 150 };
export const CUT = 0.15;                          // Shmulik's
export const PLAN_OF = [null, "quiet", "classic", "loud"];

/** How fast the eye opens now. who: [{ id, kind, busy }] · look: "" | "cleaner" | "inspector" · bags in her hands. */
export function noticing(act, who, look = "", bags = 0) {
    const a = Math.max(ACT[act] || 0, ACT.bags[Math.min(3, bags)]);
    if (!a) return -DRAIN;
    let s = 0; for (const w of who) if (!w.busy) s += EYES[w.kind] || 0;
    return s > 0 ? s * a * (LOOKS[look] == null ? 1 : LOOKS[look]) : -DRAIN;
}
/** The stars the chase starts with, 0 = nobody knows yet. o: { pressed, since (s after the button), cop (he's in the room), bags, eye, calm, exit: "front" | "back" | "crowd" | "escort", hot, blamed } */
export function starsOf(o) {
    if (o.exit === "escort") return 0;
    let n;
    if (!o.pressed) n = o.eye < 0.7 && o.calm && o.bags < 3 ? 0 : 1;
    else n = 2 + (o.since > COP.early ? 1 : 0) + (o.cop ? 1 : 0) - (o.blamed ? 2 : 0);
    if (o.bags >= 3) n++;
    if (n > 0 && (o.exit === "back" || o.exit === "crowd")) n--;
    if (o.pressed && !o.blamed) n = Math.max(1, n);
    if (n > 0 && o.hot) n++;
    return Math.max(0, Math.min(5, n));
}
/** How full the vault is: every job of the last days left less in it (rules.js › heatOf 0 … 3). Never empty. */
export const fullOf = heat => (heat < 0.3 ? 1 : Math.max(0.35, 1 / (1 + 0.5 * heat)));
/** How far apart two numbers are on the dial. */
export const apart = (a, b, n = VAULT.numbers) => { const d = Math.abs(((a - b) % n + n) % n); return Math.min(d, n - d); };
/** Are these shoes a cleaner's / an inspector's? Quiet colors are; pink, red and gold are not. */
export function quietShoes(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return false;
    const v = parseInt(m[1], 16), r = v >> 16, g = v >> 8 & 255, b = v & 255, hi = Math.max(r, g, b), lo = Math.min(r, g, b);
    return hi < 90 || (hi - lo) / Math.max(1, hi) < 0.32;
}

// ── 👯 with a crew (crewroom.js) ──
/** The same eyes, a slower eye: nobody in a crew can deal with everybody, and it has to be played, not survived. */
export const CREW = { slow: 0.42, pressed: 24, line: 26, penny: 4.4, spill: 9, beat: 0.95, good: 0.22, ask: 7, drawer: 0.4 };
/** Everybody's word about who is taken care of, put together: the latest "until" wins (s on the crew's clock). maps: [{ id: until }] → { id: until } */
export const mergeBusy = maps => { const o = {}; for (const m of maps) for (const k in m || {}) if (Number.isFinite(m[k]) && m[k] > (o[k] || 0)) o[k] = m[k]; return o; };
const KEYS = { teller: "t", line0: "a", line1: "b", line2: "c", guard: "g", camera: "m", door: "d" }, NAMES = Object.fromEntries(Object.entries(KEYS).map(([a, b]) => [b, a]));
/** → "t2f.a31": who, until when (whole seconds, base 36). Only what is still going on. */
export const packBusy = (m, t) => Object.keys(m).filter(k => KEYS[k] && m[k] > t).map(k => KEYS[k] + Math.min(46655, Math.round(m[k])).toString(36)).join(".");
export function unpackBusy(s, t, most = 90) { const o = {}; if (typeof s !== "string" || s.length > 60) return o; for (const x of s.split(".")) { const m = /^([tabcgmd])([0-9a-z]{1,3})$/.exec(x); if (m) o[NAMES[m[1]]] = Math.min(t + most, parseInt(m[2], 36)); } return o; }
// the door and the wheel (slice b): who comes when is a pure function of the job's id and the crew's clock, so every screen sees the same people
/** come: somebody wants in every so often (s) · turn: how long after they step in it's decided · stay: how long they look round when nobody stopped them · hold: what one good word at the door keeps shut (s) ·
 *  cop: one visit, when and how long he looks · copEye: how much more the vault is worth to him · maid: Malka at the kerb: first, every, how long she gives · back / away: m from the bank's door */
export const DOORS = { first: 9, come: 15, turn: 2.6, stay: 26, hold: 5.2, cop: [30, 14], look: 9, short: 2.4, copEye: 0.11, maid: { first: 12, every: 30, wait: 9, away: 45, fine: 10 } };
const d01 = (id, n) => { let h = Math.imul((id | 0) ^ 0x2545F491, 0x9E3779B1) ^ Math.imul(n + 0x6C8E9CF5, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0xC2B2AE3D); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
/** The n-th customer steps in at (s). */ export const comesAt = (id, n) => DOORS.first + n * DOORS.come + d01(id, n) * 5;
/** The policeman puts his head in at (s). */ export const copAt = id => DOORS.cop[0] + d01(id, 77) * DOORS.cop[1];
/** Malka's n-th round (s). */ export const maidAt = (id, n) => DOORS.maid.first + n * DOORS.maid.every + d01(id, 40 + n) * 6;
// the bags (slice c): the vault's open, everybody inside hands them along to the door, then the alarm. need: s for one good pair of hands · most: the alarm doesn't wait longer · it changes nothing about the take
export const BAGS = { n: 3, need: 9, most: 15 };
/** Where the hands stand, from the vault to the door. */ export const CHAIN = [[2.3, -1.1], [-0.2, 1.25], [-2.6, 2.3], [-5.1, 2.8]];
/** Bag k (0…n-1) at progress p: { x, z, hop } along the chain. */
export function bagAt(k, p) { const u = Math.max(0, Math.min(1, p * (1 + (BAGS.n - 1) * 0.25) - k * 0.25)) * (CHAIN.length - 1), i = Math.min(CHAIN.length - 2, Math.floor(u)), f = u - i, a = CHAIN[i], b = CHAIN[i + 1]; return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, hop: Math.sin(f * Math.PI) }; }
