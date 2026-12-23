// features/evil/rules.js — the arithmetic, PURE (tests in Node: scripts/tests3d/evilrules.js; the benchmark: scripts/money-benchmark.mjs).
// A scheme is a gamble with a rising risk: every beat brings coins into the TILL (not the wallet: whoever comes for her comes for the till too), a line in
// somebody's file and a little less patience. Nothing caps it; it ends because the world has had enough of her.
import { TUNE as T } from "./data.js";

const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export function h01(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }

export const blank = (id, seed, day = 0) => ({ id, seed, day, greed: 2, stock: 0, till: 0, taken: 0, gross: 0, heat: 0, anger: 0, served: 0, beats: 0, turn: 0, gifts: 0, visit: null, seenVisits: 0, offered: 0 });
/** How many still walk in: 1 at first, thinner with everybody who has already been had; never under the floor. */
export const crowd = served => T.floor + (1 - T.floor) * Math.exp(-served / T.crowd);
/** What the next customer leaves in the till. */
export const takeNow = (r, name = 0) => T.take / (1 + T.name.shy * name) * T.greed[r.greed].take * crowd(r.served) * (r.turn ? T.turn.take : 1);
const chance = (v, c) => (v >= 100 ? 1 : v <= c.from ? 0 : c.p * Math.pow((v - c.from) / (100 - c.from), c.pow));
export const pRaid = r => chance(r.heat, T.raid);
export const pMob = r => chance(r.anger, T.mob);
export const offerOf = (r, name = 0) => Math.round(cl(r.gross * T.offer.share, T.offer.min, T.offer.max) / (1 + T.name.offer * name) / 10) * 10;

/** One beat. name = how well known she is for this already. Changes r. → { took, end: "" | "raid" | "mob", offer, visit } */
export function beat(r, name = 0) {
    const G = T.greed[r.greed], out = { took: 0, end: "", offer: 0, visit: false }, roll = k => h01(`${r.seed}|${r.beats}|${k}`);
    r.beats++;
    if (r.stock > 0) {
        r.stock--;
        const n = 1 + (roll("n") < 0.5 ? 1 : 0);
        out.took = Math.max(1, Math.round(takeNow(r, name) * (0.7 + 0.6 * roll("t"))));
        r.till += out.took; r.gross += out.took; r.served += n;
        r.heat += G.heat * (r.turn ? T.turn.heat : 1) * (1 + T.name.heat * name) + (r.anger > 60 ? 0.4 : 0);
        r.anger += G.anger * (r.turn ? T.turn.anger : 1);
        if (r.seenVisits < Math.floor(r.beats / T.visit.every)) { r.seenVisits++; out.visit = !r.visit; }
    } else { r.heat -= T.cool.heat; r.anger -= T.cool.anger; }
    r.heat = cl(r.heat, 0, 100); r.anger = cl(r.anger, 0, 100);
    if (roll("raid") < pRaid(r)) out.end = "raid";
    else if (roll("mob") < pMob(r)) out.end = "mob";
    else if (!r.offered && r.served >= T.offer.from && r.heat < T.offer.heat && roll("offer") < T.offer.p) { r.offered = r.beats; out.offer = offerOf(r, name); }
    return out;
}
/** An answer to somebody who came back: "refund" | "sorry" (free, soft words) | "blame" | "sell" (sells them another one). → coins it costs her (negative: brings) */
export function answer(r, how) {
    const V = T.visit;
    r.visit = null;
    if (how === "refund") { r.anger = cl(r.anger - V.calm, 0, 100); return V.refund; }
    if (how === "blame") { r.anger = cl(r.anger + V.blame, 0, 100); return 0; }
    if (how === "sell") { r.anger = cl(r.anger + V.blame + 2, 0, 100); r.heat = cl(r.heat + 2, 0, 100); return -Math.round(V.refund * 0.7); }
    r.anger = cl(r.anger - 2, 0, 100); return 0;
}
/** A basket for the investigator. → { cost, ok } */
export const giftCost = r => Math.round(T.gift.cost * Math.pow(T.gift.grow, r.gifts) / 5) * 5;
export const giftRisk = r => cl(T.gift.p + T.gift.pGrow * r.gifts, 0, 0.95);
export function gift(r, roll) {
    const bad = roll < giftRisk(r); r.gifts++;
    r.heat = cl(r.heat + (bad ? 15 : -T.gift.off), 0, 100);
    return !bad;
}
/** What the court takes back on the spot when it ends in a raid (the till is gone besides). */
export const backOf = r => Math.round(r.taken * T.raidBack);
/** Giving it all back: the till first, then her own pocket. → coins out of her wallet */
export const sorryCost = r => Math.max(0, Math.round(r.gross * T.sorry) - r.till);
export const nameAfter = (name, how) => cl(name + (T.name[{ raid: "caught", mob: "mob", closed: "closed", sold: "sold", sorry: "sorry" }[how]] || 0), 0, T.name.max);
/** How it looks from the street, 0…4: worked out from the file, said by people, never shown as a number. */
export const stage = v => (v < 12 ? 0 : v < 30 ? 1 : v < 52 ? 2 : v < 76 ? 3 : 4);

/** THE LONG RUN: `runs` schemes one after the other, `gap` played days between them, by a policy.
 *  o: { greed, beats (closes after…; 0 = never), refund (share of visitors paid back), sells (takes the offer), turn, truth, gap, runs, careers, kind } → { mean, per, best, ends } */
export function simulate(o = {}) {
    const P = Object.assign({ greed: 2, beats: 60, refund: 0.5, sells: true, turn: false, gap: 0.5, runs: 1, careers: 400, kind: "cure", truth: true }, o);
    let total = 0, best = -1e9; const ends = {}, per = new Array(P.runs).fill(0);
    for (let c = 0; c < P.careers; c++) {
        let name = 0;
        for (let k = 0; k < P.runs; k++) {
            const r = blank(P.kind, `sim|${c}|${k}|${P.greed}`); r.greed = P.greed;
            let net = -T.start[P.kind], how = "";
            for (let b = 0; b < 4000 && !how; b++) {
                if (!r.stock) r.stock = T.batch;
                if (P.turn && !r.turn && r.served >= T.turn.from) { r.turn = 1; net -= T.turn.cost; }
                const e = beat(r, name);
                if (P.truth && !r.told1 && stage(r.heat) >= 2) { r.told1 = 1; r.heat += T.truth.first; }      // (she tells the one with the notebook the truth: it works once)
                if (e.visit) net -= answer(r, h01(`v|${c}|${k}|${b}`) < P.refund ? "refund" : "sorry");
                if (b % 10 === 9) { r.taken += r.till; net += r.till; r.till = 0; }
                if (e.end) how = e.end;
                else if (e.offer && P.sells) { how = "sold"; net += e.offer + r.till; }
                else if (P.beats && b + 1 >= P.beats) { how = "closed"; net += r.till; }
            }
            if (how === "raid") net -= backOf(r) + T.fine * (1 + T.name.fine * name);
            name = nameAfter(name, how); name = Math.max(0, name - P.gap / T.name.fade);
            ends[how] = (ends[how] || 0) + 1; per[k] += net; total += net; best = Math.max(best, net);
        }
    }
    return { mean: total / P.careers, per: per.map(x => x / P.careers), best, ends };
}
