// features/wrecks/rules.js — the arithmetic, PURE (scripts/tests3d/wrecksrules.js, scripts/money-benchmark.mjs).
// A house at a price that never moves can't be flipped (realestate/data.js). What a wreck gains is her work, what she put into it, and how well it
// suits the ONE person she did it for. Nothing caps it: the next one has to fall apart first, and the town gets tired of her.
import { TUNE as T, COST, JOBS, ALWAYS, START, KINDS, COLORS, ROOMS, THINGS, SLOTS, JUNK, JUNK_N, KEEP_OK } from "./data.js";
import { BUYERS } from "./people.js";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function h01(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
/** n different ones out of L, the same every time for a seed. */
export const draw = (L, n, seed) => L.map(x => [h01(`${seed}|${x}`), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);

/** A house that has just fallen apart. hot = how tired the market is of her. */
export function blank(id, seed, hot = 0) {
    const kind = Math.floor(h01(seed + "|kind") * KINDS.length), K = KINDS[kind], ask = T.ask[0] + (T.ask[1] - T.ask[0]) * h01(seed + "|ask");
    const r = { id, seed, kind, ask: Math.round(ask * (1 + T.hot.ask * hot) / T.round) * T.round, spent: 0, ways: {}, marks: {}, junk: draw(Object.keys(JUNK), JUNK_N, seed + "|junk"), out: [], kept: [],
        paint: {}, put: {}, buyers: draw(Object.keys(BUYERS), 3, seed + "|buyers"), heard: {}, seen: 0, good: h01(seed + "|wall") < 0.5 ? 0 : 1, layers: 2 + Math.floor(h01(seed + "|layers") * 2) };
    for (const j of K.jobs) if (START[j]) r.ways[j] = START[j];
    return r;
}
export const jobsOf = r => KINDS[r.kind].jobs;
/** Which of the two walls may come down is r.good. How each job stands, in words: a set of facts the buyers look for. */
export function facts(r) {
    const F = {}, add = (k, n = 1) => { F[k] = (F[k] || 0) + n; };
    for (const j in r.ways) add(r.ways[j]);
    if (r.ways.tub && r.ways.tub !== "tubout" && !r.pond) add("carp");
    for (const k of r.kept) { add("k:" + k); if (JUNK[k].tag) add(JUNK[k].tag, 0.5); }
    for (const m of ROOMS) if (r.paint[m]) add(COLORS[r.paint[m][0]].tag);
    for (const s of SLOTS) if (r.put[s]) for (const t of THINGS[s].o[r.put[s]].tags) add(t);
    return F;
}
/** How good one job is (0…1): b = somebody it may suit better than it looks · real = what is behind the paint. */
export function jobQ(r, j, b = null, real = false) {
    if (j === "junk") { const left = r.junk.length - r.out.length - r.kept.length; return cl(1 - left / r.junk.length - Math.max(0, r.kept.length - KEEP_OK) * 0.2); }
    if (j === "paint") return ROOMS.reduce((n, m) => n + (r.paint[m] ? r.paint[m][1] : 0), 0) / ROOMS.length;
    if (j === "things") return SLOTS.reduce((n, s) => n + (r.put[s] ? 1 : 0), 0) / SLOTS.length;
    const J = JOBS[j], w = r.ways[j], fine = b && BUYERS[b].fine || {};
    if (fine[w] != null) return fine[w];
    const q = !real && J.hide && J.hide[w] != null && !(r.found && r.found[j]) ? J.hide[w] : J.ways[w];
    return cl(q * (r.marks[j] != null ? r.marks[j] : 1));
}
export function quality(r, b = null, real = false) {
    let a = 0, n = 0; for (const j of jobsOf(r).concat(Object.keys(ALWAYS))) { const w = (JOBS[j] || ALWAYS[j]).w; a += w * jobQ(r, j, b, real); n += w; }
    return a / n;
}
/** The most this house could please b (each place filled with what b likes best): what taste is measured against. */
export function bestTaste(r, b) {
    const L = BUYERS[b].likes, v = k => Math.max(0, L[k] || 0); let n = 0;
    for (const j in r.ways) n += Math.max(...Object.keys(JOBS[j].ways).map(v), j === "tub" ? v("carp") + Math.max(v("tubin"), v("board")) : 0);
    n += r.junk.map(k => v("k:" + k) + (JUNK[k].tag ? v(JUNK[k].tag) * 0.5 : 0)).sort((x, y) => y - x).slice(0, KEEP_OK).reduce((x, y) => x + y, 0);
    n += ROOMS.length * Math.max(...Object.values(COLORS).map(c => v(c.tag)));
    for (const s of SLOTS) n += Math.max(...Object.values(THINGS[s].o).map(o => o.tags.reduce((x, t) => x + v(t), 0)));
    return n;
}
export function taste(r, b) {
    const F = facts(r), B = BUYERS[b]; let n = 0;
    for (const k in F) n += F[k] * ((B.likes[k] || 0) - ((B.hates || {})[k] || 0));
    return cl(n / (0.82 * bestTaste(r, b)));
}
export const tired = hot => Math.max(T.hot.floor, 1 - T.hot.offer * hot);
const to10 = n => Math.max(10, Math.round(n / 10) * 10);
/** What b offers. o: { hot, haggle: "good" | "plain" | "bad", again (she showed it to them before) } */
export function offer(r, b, o = {}) {
    const q = quality(r, b), n = (T.base * r.ask + T.quality * q * q + T.taste * taste(r, b)) * tired(o.hot || 0) * (T.haggle[o.haggle] || 1) * (o.again ? T.again : 1) * (1 + T.noise * (h01(`${r.seed}|${b}|n`) * 2 - 1));
    return to10(n);
}
/** Cousin Fishel, who doesn't look. */
export const getzel = (r, hot = 0) => { const q = quality(r); return to10((T.base * r.ask + T.quality * q * q) * T.getzel / T.base * 0.9 * tired(hot)); };
/** Kept: { worth (the realtor's book), good (× an ordinary rent) } */
export function kept(r) { const q = quality(r, null, true); return { worth: Math.round((T.keep.base * r.ask + T.keep.quality * q * q + T.keep.plus * q) / 50) * 50, good: +(1 + T.keep.rent * q).toFixed(2) }; }
/** What is hidden behind paint: [job…] */
export const covers = r => Object.keys(r.ways).filter(j => JOBS[j].hide && JOBS[j].hide[r.ways[j]] != null);
export const pBack = n => T.cover.p[Math.min(n, T.cover.p.length - 1)];
/** What making it right costs when the buyer stands there: a share of what they paid. */
export const backPay = price => to10(price * T.cover.pay);
/** How long until the next house falls apart (s of play). */
export const waitFor = hot => T.next * (1 + T.hot.wait * hot);

/** What b would like best in each place, bought by somebody who listened. */
export function bestFor(r, b) {
    const L = BUYERS[b].likes, H = BUYERS[b].hates || {}, v = k => (L[k] || 0) - (H[k] || 0), top = (keys, f) => keys.map(k => [f(k), k]).sort((x, y) => y[0] - x[0])[0];
    const out = { ways: {}, kept: r.junk.map(k => [v("k:" + k) + (JUNK[k].tag ? 0.5 * v(JUNK[k].tag) : 0), k]).filter(x => x[0] > 0).sort((x, y) => y[0] - x[0]).slice(0, KEEP_OK).map(x => x[1]), put: {}, color: "" };
    for (const j in r.ways) out.ways[j] = top(Object.keys(JOBS[j].ways).filter(w => !(JOBS[j].hide && JOBS[j].hide[w] != null) && w !== "hole" && w !== "beam"), w => (BUYERS[b].fine && BUYERS[b].fine[w] != null ? BUYERS[b].fine[w] : JOBS[j].ways[w]) * JOBS[j].w * 0.6 + v(w) * 0.5 + (j === "tub" && w !== "tubout" ? v("carp") * 0.5 : 0))[1];
    for (const s of SLOTS) out.put[s] = top(Object.keys(THINGS[s].o), k => THINGS[s].o[k].tags.reduce((n, t) => n + v(t), 0) - THINGS[s].o[k].n / 1000)[1];
    out.color = top(Object.keys(COLORS), k => v(COLORS[k].tag))[1];
    return out;
}
const WAYCOST = { wood: COST.polish, beam: COST.beam, broom: COST.broom, dry: COST.plaster, painted: COST.cover, steady: COST.wire, board: COST.board, box: COST.box };
/** What a way of doing a job costs in things. */
export const wayCost = w => WAYCOST[w] || 0;

// ── THE LONG RUN ──
/** careful: listens, does every job the way the ONE person wants it, paints to the corners, bargains in their language, one wreck when it comes.
 *  careless: half the jobs, whatever is nearest, sells to whoever says something first.
 *  greedy: paint over it, a broomstick, no furniture to speak of, back to back (doesn't wait: pays more for a house nobody is selling yet).
 *  mins: careful's were played, first word to coins, on the game's clock (scripts/tests3d/ownclock.js: 10–11 min by somebody who knows the house; a first one takes longer); the others' in proportion. */
export const PLAYERS = {
    careful: { does: 0.97, coat: [0.88, 1], listens: 1, cover: 0, haggle: ["good", "good", "plain"], rush: 0, mins: 11, thumb: 0.06 },
    careless: { does: 0.74, coat: [0.55, 0.9], listens: 0.4, cover: 0.2, haggle: ["plain", "bad", "good"], rush: 0, mins: 8, thumb: 0.3 },
    greedy: { does: 0.45, coat: [0.3, 0.6], listens: 0.1, cover: 1, haggle: ["plain", "bad"], rush: 1, mins: 5, thumb: 0.4 },
};
/** One wreck by a policy: → { net, price, spent, back } */
export function play(P, seed, hot, u) {
    const r = blank("sim", seed, hot), any = L => L[Math.floor(u() * L.length)], b = any(r.buyers), W = bestFor(r, b); let spent = COST.dumpster;
    const wood = P.listens >= 1 ? W : null;
    for (const j in r.ways) {
        const w = P.listens > u() ? W.ways[j] : Object.keys(JOBS[j].ways).filter(k => !(JOBS[j].hide || {})[k]).sort((x, y) => JOBS[j].ways[y] - JOBS[j].ways[x])[0], hid = JOBS[j].hide && Object.keys(JOBS[j].hide)[0];
        if (hid && u() < P.cover) { r.ways[j] = hid; spent += wayCost(hid); if (j === "wall") r.marks.wall = 1; continue; }
        if (u() > P.does) continue;
        if (j === "wall" && w === "open" && u() < P.thumb) { r.ways.wall = "beam"; spent += COST.beam; continue; }      // (she didn't listen to the wall)
        r.ways[j] = w; spent += wayCost(w); if (JOBS[j].ways[w] === 1) r.marks[j] = 1 - P.thumb * u();
    }
    for (const k of r.junk) { if (wood && W.kept.includes(k)) r.kept.push(k); else if (u() < P.does) r.out.push(k); }
    for (const m of ROOMS) if (u() < P.does + 0.2) { r.paint[m] = [P.listens > u() ? W.color : any(Object.keys(COLORS)), P.coat[0] + (P.coat[1] - P.coat[0]) * u()]; spent += COST.paint; }
    for (const s of SLOTS) if (u() < P.does + 0.1) { const k = P.listens > u() ? W.put[s] : any(Object.keys(THINGS[s].o)); r.put[s] = k; spent += THINGS[s].o[k].n; }
    for (const j of covers(r)) if (r.buyers.some(() => u() < T.cover.find)) (r.found || (r.found = {}))[j] = 1;
    const offers = r.buyers.map(x => offer(r, x, { hot, haggle: any(P.haggle) })), price = Math.max(getzel(r, hot), P.listens >= 1 ? Math.max(...offers) : any(offers));
    const hidden = covers(r).filter(j => !(r.found || {})[j]).length, back = u() < pBack(hidden) ? backPay(price) + (P.rush ? T.cover.court : 0) : 0;
    return { net: price - r.ask - spent - back, price, spent, back, ask: r.ask, r };
}
/** n wrecks, one after the other, by a player → { per, first, last, best, hot, mins, days }. hours: how long she plays a day. */
export function simulate(o = {}) {
    const P = Object.assign({}, PLAYERS[o.who || "careful"], o), N = o.runs || 12, C = o.careers || 200, hours = o.hours || 1; let tot = 0, best = -1e9, first = 0, last = 0, hots = 0;
    let s = (o.seed || 77) >>> 0; const u = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    for (let c = 0; c < C; c++) {
        let hot = 0;
        for (let k = 0; k < N; k++) {
            const x = play(P, `sim${o.seed || 0}|${c}|${k}`, hot + (P.rush ? 1 : 0), u); tot += x.net; best = Math.max(best, x.net); if (!k) first += x.net; if (k === N - 1) last += x.net;
            hots += hot; hot++;
            // (…and the hours until the next one: she waits for it, or — rush — knocks on doors that are only half falling down)
            const secs = P.rush ? P.mins * 60 + 600 : Math.max(P.mins * 60, waitFor(hot) * 0.75), days = secs / 3600 / hours;
            hot = Math.max(0, hot - secs / T.hot.fade - days * T.hot.fadeDay);
        }
    }
    return { per: tot / N / C, first: first / C, last: last / C, best, hot: hots / N / C, mins: P.mins };
}
