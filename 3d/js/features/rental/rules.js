// features/rental/rules.js — 🚗 pure numbers of the worst rental car (roadmap 110 part 15): the rent, the desk, THE MILK RUN. No imports: the sim test and
// scripts/money-benchmark.mjs read it as it is.
export const RENT = { price: 15, deposit: 40, insurance: 8, hit: 6, scratch42: 12, photo: 7, late: 4 };
export const GAS = { tank: 5200, start: 0.62, liter: 6, can: 5, reserve: 260 };          // (metres a full tank goes · how full he gives it · a fill-up · the tractor man's can · metres past "empty")
/** The Milk run: bags a crate, what a crate costs her, how many go in (the 5th and 6th ride on the roof), seconds it stays cold, what warmth does. */
export const MILK = { bag: 12, crate: 16, inside: 4, max: 6, cold: 230, warm: 0.0035, base: 3.7, thirst: 4.1, q: 105, half: 15 * 60 };
/** What the next bag is worth when `q` bags were drunk lately; the thirst comes back with time played (half of it in `half` seconds). */
export const bagPrice = q => MILK.base + MILK.thirst * Math.exp(-Math.max(0, q) / MILK.q);
export const thirst = (q, dt) => q * Math.pow(0.5, Math.max(0, dt) / MILK.half);
/** What `n` whole bags bring, handed over after `secs` on the road. → { coins, q (after) } */
export function sell(n, secs, q) { let c = 0; const w = 1 - Math.min(0.5, Math.max(0, secs - MILK.cold) * MILK.warm); for (let i = 0; i < n; i++) c += bagPrice(q + i) * w; return { coins: Math.round(c), q: q + n }; }
/** Bags a knock costs: v = how hard (m/s), n crates aboard. A bend or a stop taken too hard loses some too (`jerk`: how far past what milk likes, 0…1+). */
export const burstHit = (v, n) => (v < 1.2 ? 0 : Math.round((1 + v * 0.55) * (0.7 + n * 0.16) * (n > MILK.inside ? 1.6 : 1)));
export const burstJerk = (jerk, n, dt) => Math.max(0, jerk) * dt * (0.5 + n * 0.22) * (n > MILK.inside ? 2.1 : 1);
/** Driving: how hard she pulls (m/s²) before the milk minds: less with a tower of it. */
export const calm = n => 8.2 - n * 0.5;

/** One player's hour(s) of milk runs, for the sim. → coins per hour, hour by hour */
export const PLAYERS = {
    lazy: { crates: 1, secs: 400, hits: 0.3, v: 3, jerk: 0.4 }, decent: { crates: 3, secs: 360, hits: 0.35, v: 3, jerk: 0.45 }, excellent: { crates: 4, secs: 312, hits: 0.08, v: 2, jerk: 0.18 }, greedy: { crates: 6, secs: 330, hits: 0.8, v: 5, jerk: 0.95 },
};
export function hours(who, h = 4) {
    const p = PLAYERS[who], out = []; let q = 0, left = 0;
    for (let i = 0; i < h; i++) {
        let c = -RENT.price; left += 3600;
        while (left >= p.secs) {
            left -= p.secs; q = thirst(q, p.secs); const lost = p.hits * burstHit(p.v, p.crates) + burstJerk(p.jerk, p.crates, 22), n = Math.max(0, p.crates * MILK.bag - Math.round(lost));
            const s = sell(n, p.secs * 0.45, q); q = s.q; c += s.coins - p.crates * MILK.crate - GAS.liter - p.hits * RENT.hit;
        }
        out.push(Math.round(c));
    }
    return out;
}
