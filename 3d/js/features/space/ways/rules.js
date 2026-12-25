// features/space/ways/rules.js: 🎟️ the sums of the ways in, pure (node: scripts/tests3d/spacemoney.js; the table: scripts/money-benchmark.mjs). No ctx, no picture, no clock of its own.
import { UP, SEAT, OWN, CROOK, PARCEL, MINS, PAY, SCREW, HULLS, NOSES, NAMES } from "./ways-data.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, a, b, d = 0) => (typeof v === "number" && isFinite(v) ? clamp(v, a, b) : d);

// ── the drawer (S.ways: small numbers only) ──
export const blank = () => ({
    v: 1, floors: 0, ground: 0, ex: {}, tries: {}, flown: [], screw: "", screwAt: 0, seats: 0, bestSeat: 0, last: "",
    own: 0, hull: "schlep", nose: "kugel", name: "THE LONG SCHLEP", launches: 0, days: 0, day: 0, late: 0, fuel: 0, spent: 0,
    ribbon: 0, photo: 0, nephew: 0, minds: {}, heat: 0, heatAt: 0, caught: 0, open: 0, suit: 0, soup: 0, papers: 0, shelf: 0, shelfAt: 0, sewn: 0, up: 0, met: {}, rival: 0, called: 0, been: 0, bill: 0,
});
/** A save from disk, made safe: what is broken is new. */
export function clean(S) {
    const b = blank(); for (const k in b) if (S[k] == null || typeof S[k] !== typeof b[k] || Array.isArray(S[k]) !== Array.isArray(b[k])) S[k] = b[k];
    for (const k of ["floors", "ground", "seats", "launches", "days", "spent", "ribbon", "photo", "nephew", "caught", "suit", "soup", "papers", "sewn", "up", "rival", "called", "been", "bill"]) S[k] = Math.floor(num(S[k], 0, 1e6));
    S.heat = num(S.heat, 0, 12); S.shelf = num(S.shelf, 0, 400); S.own = S.own ? 1 : 0; S.late = S.late ? 1 : 0; S.fuel = S.fuel ? 1 : 0; if (!HULLS.some(h => h.id === S.hull)) S.hull = b.hull; if (!NOSES.some(n => n.id === S.nose)) S.nose = b.nose; if (!NAMES.includes(S.name)) S.name = b.name; S.flown = S.flown.filter(x => typeof x === "number" && x >= 0 && x <= 1).slice(-6);
    for (const k in S.ex) S.ex[k] = num(S.ex[k], 0, 1); if (!["", "found", "faivish", "kept", "sold"].includes(S.screw)) S.screw = ""; S.name = String(S.name).slice(0, 20); return S;
}

// ── the job ──
/** Has the person at the next door seen enough of her? rank → what's still missing, or null when they'd have her. */
export function next(S, rank) {
    if (rank === 1) { const n = S.floors + (S.screw === "faivish" ? UP.screw : 0); return n >= UP.floor ? null : { what: "floors", left: UP.floor - n }; }
    if (rank === 2) return S.ground >= UP.ground ? null : { what: "ground", left: UP.ground - S.ground };
    if (rank === 3) { const left = ["spin", "soup", "wall", "suit"].filter(k => (S.ex[k] || 0) < UP.pass); return left.length ? { what: "ex", left: left.length, which: left } : null; }
    if (rank === 4) { const g = S.flown.filter(x => x >= UP.flown).length; return g >= UP.flights ? null : { what: "flights", left: UP.flights - g }; }
    return { what: "top", left: 0 };
}
/** 0…1 → the word the engine pays by. */
export const word = g => (g >= 0.66 ? "well" : g >= 0.34 ? "okay" : "bad");
/** What a flight's own grade is worth between the band's two ends (a crew flight pays for skill). */
export const flightPay = (rank, g) => { const [a, b] = PAY[clamp(rank, 1, 5) - 1]; return Math.round(a + (b - a) * clamp(g, 0, 1)); };

// ── rich ──
/** What he asks after `glad` smiles (0…): he can see it on her. `flown` seats she has bought before. */
export function seatPrice(glad, flown = 0) {
    const k = flown > 0 ? SEAT.again : 1, p = glad <= 0 ? SEAT.open - SEAT.calm : SEAT.open - SEAT.calm + glad * SEAT.glad + (glad > 2 ? (glad - 2) * SEAT.glad * 0.5 : 0);
    return Math.round(clamp(p, SEAT.floor, SEAT.most) * k / 500) * 500;
}
/** A year of owning it (the bill never stops): `days` played days, `n` launches. */
export const ownCost = (days, n) => OWN.price + days * OWN.keep + n * OWN.fuel;

// ── crooked ──
/** Somebody has seen her face lately: `heat` faces, `ago` seconds since. */
export const cooled = (heat, ago) => heat * Math.pow(0.5, Math.max(0, ago) / CROOK.cool);
/** The odds that somebody looks twice, for a way done with quality q (0…1) and `heat`. */
export const seen = (way, q, heat = 0) => clamp((CROOK.base[way] || 0) + (CROOK.slope[way] || 0) * (1 - clamp(q, 0, 1)) + CROOK.heat * heat, 0, CROOK.most);
/** The odds that the suit rattles on the scale: n parcels sewn in with quality q. */
export const rattles = (n, q) => clamp(PARCEL.sew * n * n * (PARCEL.slack - clamp(q, 0, 1)), 0, CROOK.most);
/** What is left on Mutty's table of `shelf` things, `ago` seconds later. */
export const cleared = (shelf, ago) => Math.max(0, shelf - Math.max(0, ago) / PARCEL.clear);
/** What he pays for n things that have been up, with `shelf` of them on his table already. More is always more, a little less each. */
export function parcels(n, shelf = 0) { let c = 0; for (let i = 0; i < n; i++) c += PARCEL.pay * Math.pow(PARCEL.less, i) / (1 + PARCEL.shelf * (shelf + i)); return Math.round(c); }

// ── the three players (golden rule 5): a flight in somebody else's suit with things sewn in it. q: how good her hands are · n: how many · wait: seconds she lets pass first ──
export const PLAYERS = { careful: { q: 0.86, n: 3, wait: 1500 }, careless: { q: 0.55, n: 4, wait: 500 }, greedy: { q: 0.25, n: 7, wait: 0 } };
const dice = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export function simulate(p, { jobs = 20, runs = 500, seed = 7 } = {}) {
    const r = dice(seed), ways = ["suit", "soup"]; let net = 0, caught = 0;
    for (let k = 0; k < runs; k++) {
        let heat = 0, shelf = 0;
        for (let i = 0; i < jobs; i++) {
            const secs = MINS.crook * 60 + p.wait; if (i) { heat = cooled(heat, secs); shelf = cleared(shelf, secs); }
            const q = clamp(p.q + (r() - 0.5) * 0.24, 0, 1), hit = r() < 1 - (1 - seen(ways[i % 2], q, heat)) * (1 - rattles(p.n, q));
            if (hit) { net -= CROOK.fine; heat += 1.6; caught++; } else { net += parcels(p.n, shelf); shelf += p.n; heat += 0.5; }
        }
    }
    return { per: net / runs / jobs, caught: caught / runs / jobs };
}
export function three(o = {}) { const out = {}; for (const k in PLAYERS) out[k] = simulate(PLAYERS[k], o); out.once = simulate(PLAYERS.careful, { ...o, jobs: 1, runs: 8000 }).per; out.clean = parcels(PLAYERS.careful.n); return out; }
export { SCREW };
