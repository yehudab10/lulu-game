// features/oneinch/rules.js — 📏 how a house gets to a man, pure (node: scripts/tests3d/oneinchrules.js; the money: scripts/money-benchmark.mjs). Three glasses fill, slowly: he has
// had enough (he sells and is glad), he likes it (he never will), he KNOWS (he starts on her things). No timer, no cap: more in one night is simply easier to notice.
import { TUNE, DEAL, THINGS } from "./data.js";

export const h01 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
export const blank = () => ({ id: "", met: 0, heard: 0, night: 0, tonight: 0, moves: 0, at: {}, times: {}, worn: 0, fond: 0, wise: 0, end: "", over: 0, expert: 0, paid: 0, truce: 0, sugar: 0, said: {}, hers: 0 });
const num = (v, a, b) => (typeof v === "number" && isFinite(v) ? Math.max(a, Math.min(b, v)) : 0);
export function clean(S) {
    const b = blank(); for (const k in b) if (S[k] == null || typeof S[k] !== typeof b[k] || Array.isArray(S[k])) S[k] = b[k];
    for (const k of ["worn", "fond", "wise"]) S[k] = num(S[k], 0, TUNE.full); for (const k of ["night", "tonight", "moves"]) S[k] = Math.floor(num(S[k], 0, 1e6)); if (!["", "sells", "likes", "wise"].includes(S.end)) S.end = "";
    for (const k in S.at) if (!THINGS[k.split(":")[1]]) delete S.at[k]; else S.at[k] = num(S.at[k], -4, 4); for (const k in S.times) S.times[k] = num(S.times[k], 0, 99); return S;
}
/** Which way this thing would really look better (+1 / −1), and this house's own: the same for ever. */
export const nice = (S, key) => (h01(S.id + "|" + key) < 0.5 ? -1 : 1);
const end = S => { if (S.end) return S.end; if (S.wise >= TUNE.full) S.end = "wise"; else if (S.worn >= TUNE.full) S.end = "sells"; else if (S.fond >= TUNE.full) S.end = "likes"; return S.end; };
const add = (S, k, n) => { S[k] = Math.max(0, Math.min(TUNE.full, S[k] + n)); };
/** She pushed `key` by x inches (signed). o: { day } → { ok (an inch), over, nicer, end } */
export function move(S, key, x, o = {}) {
    if (S.end) return null; const err = Math.abs(Math.abs(x) - 1), ok = err <= TUNE.tidy, dir = Math.sign(x) || 1, n = S.times[key] || 0, worth = TUNE.move / (1 + TUNE.fade * n), nicer = dir === nice(S, key), was = Math.abs(S.at[key] || 0);
    S.at[key] = Math.max(-4, Math.min(4, (S.at[key] || 0) + x)); S.times[key] = n + 1; add(S, nicer ? "fond" : "worn", ok ? worth : worth * 0.6); if (ok) add(S, nicer ? "worn" : "fond", -2.5);
    add(S, "wise", (ok ? 0 : TUNE.sloppy) + TUNE.greedy[Math.min(3, S.tonight)] + (Math.abs(S.at[key]) > 3 && Math.abs(S.at[key]) > was ? TUNE.far : 0) + (o.day ? TUNE.day : 0)); S.tonight++; S.moves++;
    return { ok, over: Math.abs(x) > 1 + TUNE.tidy, nicer, end: end(S) };
}
/** Morning: he forgets a little, more if nothing happened. */
export function morning(S) { if (!S.end) { add(S, "wise", -(S.tonight ? S.tonight > 1 ? 0 : TUNE.night : TUNE.rest)); } S.night++; S.tonight = 0; return S.night; }
export function noticed(S, how) { if (!S.end) add(S, "wise", TUNE[how] || 0); return end(S); }
/** What the expert says: 0 the ocean · 1 comfortable · 2 somebody comes in at night. Once. → her fee | 0 */
export function expert(S, i) { if (S.expert || S.end) return 0; S.expert = 1; const E = TUNE.expert; add(S, ["worn", "fond", "wise"][i], [E.worn, E.fond, E.wise][i]); end(S); return E.fee; }
/** What he wants for it. */
export const saving = worth => Math.round(Math.min(DEAL.most, worth * DEAL.off));
export const price = worth => Math.round(worth) - saving(worth);
/** How the front of the house looks by day. */
export const mood = S => (S.end || (S.fond > 45 && S.fond > S.worn ? "fond" : S.moves < 1 ? "calm" : S.night >= 8 || S.worn > 74 ? "sit" : S.worn + S.fond > 55 ? "chalk" : S.worn + S.fond > 40 ? "sugar" : S.worn + S.fond > 28 ? "theory" : S.worn + S.fond > 16 ? "tape" : "odd"));
export const wantsExpert = S => !S.end && !S.expert && S.worn + S.fond > 34;
/** What stands in her way inside: he learns. */
export const guard = S => ({ chalk: S.moves >= 2, sugar: S.worn + S.fond > 40, up: S.night >= 5 && S.night % 2 === 1, sits: S.worn > 70 });

// ── the three players (golden rule 5): coins a whole house, and how long it took. bar: an honest hour ──
export const PLAYERS = { careful: { per: [1, 1], err: 0.16, seen: 0.03, lie: 1 }, careless: { per: [1, 1], err: 0.36, seen: 0.09, lie: 0.25 }, reckless: { per: [3, 4], err: 0.55, seen: 0.3, lie: 0 } };
const KEYS = ["living:Couch", "living:CoffeeTable", "living:FloorLamp", "living:TV", "living:Bookcase", "living:Armchair", "living:Plant", "living:CoatRack", "kitchen:KitchenTable", "kitchen:Fridge"];
export const MINS = { night: 2.4, start: 5, end: 4 }, FINE = { seen: 170, hard: 340 };
export function play(kind, seed, worth = 9000) {
    let q = seed * 7919 + 13; const R = () => { q = (Math.imul(q ^ q >>> 15, q | 1) + 0x6D2B79F5) | 0; return ((q ^ q >>> 14) >>> 0) / 4294967296; }, P = PLAYERS[kind], S = blank(); S.id = "sim" + seed; let coins = 0, mins = MINS.start, nights = 0, fined = 0;
    while (!S.end && nights < 60) {
        if (P.lie && S.wise > 40 && R() < P.lie) { morning(S); nights++; continue; }          // (a careful one stays home; it costs her nothing)
        const n = P.per[0] + Math.floor(R() * (P.per[1] - P.per[0] + 1)); for (let i = 0; i < n && !S.end; i++) { const L = KEYS.slice().sort((a, b) => (S.times[a] || 0) - (S.times[b] || 0)), key = kind === "careful" ? L[0] : KEYS[Math.floor(R() * KEYS.length)], g = (R() + R() + R() - 1.5) * 2 * P.err; move(S, key, -nice(S, key) * (1 + g)); if (R() < P.seen) { noticed(S, "seen"); fined += R() < 0.5 ? FINE.seen : FINE.hard * (kind === "reckless" ? 1 : 0.5); break; } }
        mins += MINS.night + (n - 1) * 1.2; morning(S); nights++;
    }
    coins -= fined; if (S.end === "sells") coins += saving(worth); if (S.end === "wise") coins -= DEAL.truce; return { coins, mins: mins + MINS.end, nights, end: S.end };
}
export function three(runs = 400, worth = 9000) { const out = {}; for (const k in PLAYERS) { let c = 0, m = 0, n = 0; const e = {}; for (let i = 1; i <= runs; i++) { const r = play(k, i, worth); c += r.coins; m += r.mins; n += r.nights; e[r.end] = (e[r.end] || 0) + 1; } out[k] = { coins: Math.round(c / runs), mins: +(m / runs).toFixed(1), nights: +(n / runs).toFixed(1), ends: e }; } return out; }
