// features/ilbeach/rules.js — 🏖️ THE BEACH CHAIR BOSS, the arithmetic. PURE (Node: scripts/tests3d/ilbeachrules.js, scripts/money-benchmark.mjs).
// Money comes in only when SHE sells a chair, in her own words, to somebody standing in front of her. More chairs = more people come, and more eyes; the eyes bring
// the inspector; and the whole birthday has to be made on foot in twenty seconds, so the size of what she built is the size of what she has to hide.
import { TUNE, TYPES } from "./data.js";

/** What one of them would pay for a seat in row r (0 = by the water) of n rows, with / without shade. */
export function worth(type, r, n, shade) {
    const T = TYPES[type]; if (!T) return 0; const back = n > 1 ? r / (n - 1) : 0;
    let w = T.pay * (T.likes === "back" ? 0.8 + 0.3 * back : T.likes === "front" ? 1.15 - 0.4 * back : 1.05 - 0.15 * back); if (shade) w *= TUNE.shade; else if (T.likes === "shade") w *= 0.55; return w;
}
/** Her price, their answer: "yes" | "haggle" (they name one: `offer`) | "no". */
export function answer(type, price, w) { if (TYPES[type].free) return { how: price <= 0 ? "yes" : "no", offer: 0 }; if (price <= w + 0.01) return { how: "yes", offer: price }; if (price <= w * TUNE.stretch) return { how: "haggle", offer: Math.max(1, Math.floor(w)) }; return { how: "no", offer: 0 }; }
/** The three prices she can say out loud for a seat, from what a fair one would be there. */
export const prices = (r, n, shade) => { const base = TUNE.fair * (1.2 - 0.35 * (n > 1 ? r / (n - 1) : 0)) * (shade ? TUNE.shade : 1); return [Math.max(1, Math.round(base * 0.6)), Math.max(2, Math.round(base * 1.05)), Math.max(3, Math.round(base * 1.7))]; };
/** Seconds between two people who stop at her rope: chairs out, how many were already served today (gently fewer), the hour's crowd 0…1. */
export const every = (chairs, served = 0, crowd = 1) => Math.max(TUNE.come.min, (TUNE.come.base - TUNE.come.per * chairs) * (1 + served / TUNE.come.tired)) / Math.max(0.25, crowd);
/** Eyes a second: a rope is seen, forty chairs are seen from Cyprus. */
export const eyes = (chairs, taken = 0) => (chairs < 2 ? 0 : TUNE.eyes.base + TUNE.eyes.chair * chairs + TUNE.eyes.size * chairs * chairs + TUNE.eyes.sold * taken);
/** Do these papers cover it? (one real row) */
export const legal = (rows, chairs, paper) => paper === "real" && rows <= TUNE.paper.rows && chairs <= TUNE.paper.rows * TUNE.cols;
/** The inspector's arithmetic: what made him wonder → what he does. */
export const doubt = ({ rope, sign, bad = 0, name }) => (rope ? 1 : 0) + (sign ? 1 : 0) + bad + (name ? 0 : 1);
export const outcome = d => (d <= 0 ? "party" : d === 1 ? "fine" : "station");
export const smallFine = chairs => Math.round(TUNE.insp.fine + TUNE.insp.perChair * chairs);
export const bigFine = chairs => Math.round(TUNE.insp.big + TUNE.insp.bigPer * chairs);
/** How many of the chairs that are out go home on his truck. */
export const taken = chairs => Math.ceil(chairs * TUNE.insp.takes);
export const chairPrice = owned => Math.round(TUNE.chair.price + TUNE.chair.more * Math.max(0, owned - TUNE.chair.start));

// ── a long summer, four kinds of players (an hour of play at a time) ──
/** chairs: how many she puts out · read: how often she reads somebody right · slow: how much longer than a quick player she needs in the twenty seconds. */
export const PLAYERS = {
    careful: { chairs: 12, read: 0.85, slow: 1.1, drink: true, name: 0.92 }, careless: { chairs: 22, read: 0.6, slow: 1.2, drink: false, name: 0.8 }, greedy: { chairs: 40, read: 0.5, slow: 1.2, drink: false, name: 0.75 }, legal: { chairs: 8, read: 0.8, slow: 1.2, drink: false, name: 1, paper: "real" },
};
/** How much of the birthday she gets done in `secs`, by the clock of the real thing (scripts/tests3d/ilbeachrun.js runs it with the stick: a second and a half to understand, the rope,
 *  the sign, the first row reached at ~6.9 s, 5.9 s a row with her arms full of hats). slow: ×, somebody less quick than that. → { rope, sign, hats: share } */
export const RUN = { rope: 3.4, sign: 4.2, first: 6.9, row: 5.9 };
export function birthday(chairs, seated, slow, secs) { const rows = Math.max(1, Math.ceil(chairs / TUNE.cols)); return { rope: secs < RUN.rope * slow, sign: secs < RUN.sign * slow, hats: seated ? Math.max(0, Math.min(1, (secs - RUN.first * slow) / (RUN.row * slow * rows))) : 1 }; }
export function simulate(who, hours = 200, rnd = Math.random) {
    const P = typeof who === "string" ? PLAYERS[who] : who, ids = Object.keys(TYPES), bag = ids.flatMap(k => Array(TYPES[k].w).fill(k)); let coins = 0, sold = 0, visits = 0, station = 0, bought = 0, own = TUNE.chair.start;
    const buy = () => { while (own < P.chairs) { coins -= chairPrice(own); own++; bought++; } }; buy();
    for (let h = 0; h < hours; h++) {
        let t = 0, eye = 0, served = 0, next = 8, out = Math.min(own, P.chairs); const seats = []; t += out * TUNE.sim.place; const rows = () => Math.max(1, Math.ceil(out / TUNE.cols));
        while (t < 3600) {
            t += next; for (let i = seats.length - 1; i >= 0; i--) if (seats[i] < t) seats.splice(i, 1);
            const ok = legal(rows(), out, P.paper); eye += ok ? 0 : eyes(out, seats.length) * next; if (P.drink && eye > 60 && rnd() < 0.05) { coins -= TUNE.drink; eye -= TUNE.eyes.drink; }
            if (eye >= 100) {      // twenty seconds
                visits++; eye = TUNE.eyes.after; const secs = TUNE.insp.secs + (P.drink ? TUNE.insp.warn : 0), B = birthday(out, seats.length, P.slow * (0.9 + rnd() * 0.25), secs); let bad = 0; for (let i = 0; i < Math.min(TUNE.insp.asks, seats.length); i++) if (rnd() > B.hats) bad++;
                const o = outcome(doubt({ rope: B.rope, sign: B.sign, bad, name: rnd() < P.name })); t += secs + 22; if (o === "fine") { coins -= smallFine(out); eye = 30; } if (o === "station") { station++; coins -= bigFine(out); own -= taken(out); t += TUNE.sim.station; seats.length = 0; buy(); out = Math.min(own, P.chairs); t += out * TUNE.sim.place; continue; }
            }
            const type = bag[Math.floor(rnd() * bag.length)], T = TYPES[type], n = T.n[0] + Math.floor(rnd() * (T.n[1] - T.n[0] + 1)), free = out - seats.length; served++; next = Math.max(TUNE.sim.talk, every(out, served)); if (free < n) continue;
            const good = rnd() < P.read, r = good && T.likes === "front" ? 0 : good && T.likes === "back" ? rows() - 1 : Math.floor(rnd() * rows()), w = worth(type, r, rows(), false), three = prices(r, rows(), false);
            let price = good ? (T.free ? 0 : three.filter(p => p <= w * 1.02).pop() || Math.floor(w)) : three[Math.floor(rnd() * 3)]; const a = answer(type, price, w); if (a.how === "no") { eye += T.loud || 0; continue; } if (a.how === "haggle") { if (rnd() < 0.25) continue; price = a.offer; }
            if (T.trap) { if (price > 0) eye += TUNE.eyes.trap; continue; } if (price <= 0 && !T.free) continue; coins += price * n; sold += n; for (let i = 0; i < n; i++) seats.push(t + TUNE.stay[0] + rnd() * (TUNE.stay[1] - TUNE.stay[0])); if (T.free) eye -= TUNE.eyes.kind;
        }
    }
    return { per: Math.round(coins / hours), sold: Math.round(sold / hours), visits: +(visits / hours).toFixed(1), station: +(station / hours).toFixed(2), bought };
}
