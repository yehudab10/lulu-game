// features/drlulu/rules.js — the money, PURE (tests: drlulurules; the benchmark: scripts/money-benchmark.mjs › drlulu). It stands on features/evil's front (the till, the
// file, the patience, the five ends), but here nothing comes in by itself: a minute brings somebody who sits down and waits, and only a face she made with her own hands pays.
// Good hands: a good living. So-so hands: the clay and the complaints eat it. Greed (more eyebrows than anybody asked for, clay that comes down in the sun): the Board.
import * as R from "../evil/rules.js";
import { TUNE as E } from "../evil/data.js";
import { sag } from "./clay.js";

export const T = {
    fee: 32,                                         // what a face like the picture is worth, at 2 on the dial
    greed: [null,                                    // the dial: the price (×), a bucket of clay a face, rows of eyebrows, what the file and the patience think of it, how fast the clay comes down (a day)
        { fee: 0.8, clay: 12, rows: 1, heat: -0.5, anger: -0.6, droop: 0 },
        { fee: 1.0, clay: 9, rows: 1, heat: 0.05, anger: 0, droop: 0 },
        { fee: 1.1, clay: 7, rows: 2, heat: 0.75, anger: 0.7, droop: 0.02 },
        { fee: 1.4, clay: 4, rows: 3, heat: 3.4, anger: 3.6, droop: 0.09 },
        { fee: 2.1, clay: 2, rows: 4, heat: 8, anger: 8, droop: 0.2 }],
    wait: 3, come: 0.92,                             // chairs along the wall · the chance a minute that somebody new sits down (thinner with everybody who has a face already: evil/rules › crowd)
    good: 0.8, ok: 0.55, bad: 0.35,                  // how close: a good one, a face, and a face that wants its money back
    grew: { good: -0.9, bad: 3, awful: 6, file: 0.9 },      // …what it does to people's patience, and to the file
    cool: { heat: 0.12, anger: 0.2 },
    pay: [0.65, 0.8],                                 // the share of the price a poor face and a so-so one still bring in
    weeks: 24, keep: 28,                             // days a face lasts out there · how many are remembered
    fine: 260,
};
/** What they pay for a face this close to the picture (0: they want it back the way it was, and don't pay). */
export function curve(q) { const [b, o] = T.pay; return q < T.bad ? 0 : q < T.ok ? b + (q - T.bad) / (T.ok - T.bad) * (o - b) : q < T.good ? o + (q - T.ok) / (T.good - T.ok) * (1 - o) : 1 + Math.min(1, (q - T.good) / 0.15) * 0.25; }
export const fee = (q, greed) => Math.round(T.fee * T.greed[greed].fee * curve(q));
export const verdict = q => (q >= 0.93 ? "wow" : q >= T.good ? "good" : q >= T.ok ? "ok" : q >= T.bad ? "bad" : "awful");
/** She let go of a face: into the till, out of the bucket, into the file and the town's patience. Changes r. → { pay, clay, v } */
export function done(r, q) {
    const G = T.greed[r.greed], v = verdict(q), pay = fee(q, r.greed), cl = n => Math.max(0, Math.min(100, n));
    r.till += pay - G.clay; r.gross += pay; r.served++; r.faces = (r.faces || 0) + 1; if (q >= T.good) r.fine = (r.fine || 0) + 1;
    r.heat = cl(r.heat + G.heat + (q < T.ok ? T.grew.file * (q < T.bad ? 1.6 : 1) : 0));
    r.anger = cl(r.anger + G.anger + (q >= T.good ? T.grew.good : q >= T.ok ? 0 : q >= T.bad ? T.grew.bad : T.grew.awful));
    if (r.till < 0) { r.owe = (r.owe || 0) - r.till; r.till = 0; }      // (nothing in the till: the clay goes on the slate, and comes off the next good one)
    else if (r.owe) { const n = Math.min(r.owe, r.till); r.till -= n; r.owe -= n; }
    return { pay, clay: G.clay, v };
}
/** One minute (evil's engine calls it instead of its own beat): somebody comes in; whoever has a bad face may come back; the Board; the town. */
export function beat(r, name = 0) {
    const out = { took: 0, end: "", offer: 0, visit: false }, roll = k => R.h01(`${r.seed}|${r.beats}|${k}`), W = r.wait || (r.wait = []);
    r.beats++;
    if (W.length < T.wait && roll("come") < T.come * R.crowd(r.served) / (1 + E.name.shy * name)) W.push(Math.floor(roll("who") * 1e6));
    r.stock = W.length;
    r.heat = Math.max(0, r.heat - T.cool.heat + (r.heat > 5 ? 0.1 * name : 0)); r.anger = Math.max(0, r.anger - T.cool.anger);
    if (r.back && r.back.length && r.visit == null && roll("back") < 0.4) out.visit = true;
    if (roll("raid") < R.pRaid(r)) out.end = "raid"; else if (roll("mob") < R.pMob(r)) out.end = "mob";
    else if (!r.offered && r.served >= E.offer.from && r.heat < E.offer.heat && roll("offer") < E.offer.p) { r.offered = r.beats; out.offer = R.offerOf(r, name); }
    return out;
}
/** A face as it looks `days` later: cheap clay comes down, and in the last days everybody's own one comes back. */
export function worn(f, days, greed) {
    const g = f.slice(), d = T.greed[greed] ? T.greed[greed].droop : 0; if (d) sag(g, Math.min(1.1, d * days)); const back = Math.max(0, days - (T.weeks - 5)) / 5;
    return back > 0 ? g.map(v => v * (1 - Math.min(1, back))) : g;
}

/** THE LONG RUN: `hours` of her hands, face after face. p: { q, spread, greed, face (minutes a face takes), refund (share she pays back), wary (closes when the notebook is this close: stage) } → { per (an hour), ends, faces } */
export function simulate(p, { hours = 3, careers = 200 } = {}) {
    let total = 0, faces = 0, mins = 0, bust = 0, busts = 0; const ends = {};
    for (let c = 0; c < careers; c++) {
        const N = { name: 0, kinds: {} }; let left = hours * 60, k = 0;
        while (left > 0) {
            const r = R.blank("faces", `clay|${c}|${k++}|${p.greed}`), name = R.known(N, "faces"); r.greed = p.greed; let net = -E.start.faces, how = "", hand = 0;
            for (; left > 0 && !how; left--) {
                mins++; const e = beat(r, name), u = s => R.h01(`${r.seed}|${r.beats}|${s}`);
                if (e.end) { how = e.end; break; }
                if (e.visit) { r.back.shift(); net -= R.answer(r, u("pay") < p.refund ? "refund" : "blame"); }
                if (R.stage(r.heat) >= 2 && !r.told) { r.told = 1; r.heat = Math.max(0, r.heat + E.truth.first); }
                hand = Math.min(p.face + 1, hand + 1); while (hand >= p.face && r.wait.length) { hand -= p.face; r.wait.shift(); const q = Math.max(0, Math.min(1, p.q + (u("q1") + u("q2") - 1) * p.spread)); done(r, q); faces++; if (q < T.ok) (r.back = r.back || []).push(1); }
                if (r.beats % 10 === 0) { r.taken += r.till; net += r.till; r.till = 0; }
                if (R.stage(r.heat) >= p.wary || R.stage(r.anger) >= p.wary) how = "closed";
            }
            if (how === "raid") { const x = R.backOf(r) + T.fine; net -= x; bust += x; busts++; } else if (how !== "mob") net += r.till;
            R.nameAfter(N, "faces", how || "closed", R.paidShare(r)); R.lieLow(N, 0.5); ends[how || "open"] = (ends[how || "open"] || 0) + 1; total += net;
        }
    }
    return { per: total / (mins / 60), faces: faces / (mins / 60), ends, bust: busts ? bust / busts : 0 };
}
export const PLAYERS = {
    careful: { q: 0.86, spread: 0.18, greed: 2, face: 0.75, refund: 1, wary: 3 },
    careless: { q: 0.52, spread: 0.4, greed: 3, face: 0.75, refund: 0.4, wary: 9 },
    greedy: { q: 0.6, spread: 0.4, greed: 5, face: 0.75, refund: 0, wary: 9 },
};
