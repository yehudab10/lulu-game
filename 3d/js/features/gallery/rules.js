// features/gallery/rules.js — 📉 WHAT ART IS WORTH, pure (node plays it: scripts/tests3d/galleryrules.js). The art world moves in STEPS (a step = TUNE.stepMin minutes she
// PLAYS: nothing happens while she's away). At some steps there is news about one artist, and everything by that artist moves by it: what the gallery asks, and `v` = what a
// piece of hers is worth ÷ what she paid. The news is a coin that is not quite fair to her (its average is under 1) and doesn't look at where the price is, so no price is
// "low": there is nothing to time. Selling costs a cut on top. A lucky one may win; on average it loses (golden rule 5).
export const TUNE = {
    stepMin: 11, chance: 0.5, own: 3,          // how often there's news at a step · an artist she owns is this much likelier to be in it
    ask: [0.35, 3], v: [0.08, 6],
    cut: [0.42, 0.56],                          // what the snob gives: this share of what it's worth (seeded by the piece + the step: asking again doesn't change it)
    rival: [0.6, 1.0],                          // what the rival collector gives, when he wants it
    eat: { p: 0.42, up: 1.9, down: 0.25 },      // somebody eats the kugel at HER place: a collaboration, or a crime against lunch
    eaten: 1.5,                                  // …in the gallery, before she has it: the gallery's price
};
/** id, weight, factor, the critic's headline ({A} the artist, {T} a piece of theirs), what people say. */
export const NEWS = [
    { id: "rave", w: 14, f: 1.5, head: "BLECH ON {A}: \"I WEPT. I RARELY WEEP.\"", say: "Hortensia Blech wept. In print." },
    { id: "famous", w: 5, f: 1.9, head: "PIPPA PLUMM BUYS A {A}, HANGS IT IN POOL HOUSE", say: "Pippa Plumm bought one. From the show. With the pool." },
    { id: "museum", w: 5, f: 1.7, head: "MUSEUM IN OHIO TAKES A {A}. ON PURPOSE.", say: "A museum took one. In Ohio, but still." },
    { id: "quit", w: 6, f: 1.6, head: "{A} QUITS ART, OPENS A LAUNDROMAT", say: "No more will be made. That's when people want it." },
    { id: "unquit", w: 5, f: 0.7, head: "{A} IS BACK. NOBODY ASKED.", say: "The laundromat closed. There will be more. There will be a lot more." },
    { id: "prize", w: 8, f: 1.35, head: "{A} WINS THE GOLDEN SHRUG", say: "The Golden Shrug. It's the biggest one there is. They don't explain it." },
    { id: "pan", w: 16, f: 0.55, head: "BLECH ON {A}: \"I HAVE SEEN WALLS.\"", say: "Blech has seen walls. That was the whole review." },
    { id: "child", w: 14, f: 0.7, head: "CHILD IN QUEENS MAKES A {A}. HERS IS BETTER.", say: "A child in Queens did one. In nine minutes. With a snack." },
    { id: "out", w: 14, f: 0.65, head: "IS {A} OVER? THREE PEOPLE AT A PARTY SAY YES", say: "It's over for them. Three people said it at the same party." },
    { id: "lobby", w: 6, f: 0.5, head: "FORTY DENTISTS HANG THE SAME {A}", say: "Dentists found it. Once dentists find you, that's it." },
    { id: "joke", w: 4, f: 0.3, head: "{A}: \"IT WAS A JOKE. YOU ALL KNEW, RIGHT?\"", say: "He said it was a joke. On the radio. We're treating it as a phase." },
    { id: "hm", w: 9, f: 1, head: "{A} \"HAS A NEW HAT,\" SAYS EVERYONE", say: "Nothing happened. There's a hat." },
];
export const mean = () => NEWS.reduce((n, r) => n + r.w * r.f, 0) / NEWS.reduce((n, r) => n + r.w, 0);
const clamp = (v, [a, b]) => Math.max(a, Math.min(b, v));
const pickW = (list, u) => { let s = u * list.reduce((n, r) => n + r.w, 0); for (const r of list) if ((s -= r.w) < 0) return r; return list[list.length - 1]; };
/** One step of the art world: → { by, id, f } | null. artists: [ids], owns: a Set of the ones she has, R: () → 0…1. */
export function step(artists, owns, R) { if (R() >= TUNE.chance) return null; const by = pickW(artists.map(a => ({ a, w: owns.has(a) ? TUNE.own : 1 })), R()).a, n = pickW(NEWS, R()); return { by, id: n.id, f: n.f }; }
export const newAsk = (F, f) => clamp((F || 1) * f, TUNE.ask), newV = (v, f) => clamp((v || 1) * f, TUNE.v);
/** The crooked side. `cap`: nobody pays more than this for a thing without papers (a copy, a stolen one), whatever it would be worth: that is what keeps it pocket money. */
export const CROOK = {
    copy: { share: 0.06, min: 150 },
    // He looks closely with chance p0; + dp for every one passed that people still talk about (half forgotten in ~3 steps), + same for one by the SAME hand (~8 steps): spread them, lie low
    pass: { share: 0.49, cap: 1500, p0: 0.2, dp: 0.15, same: 0.16, tau: 4, tauSame: 12, max: 0.9, fine: 500, warm: 0.42 },
    swap: { hold: 3.4, hung: 0.12, hidden: 0.06, forget: 16 },
    envelope: { n: 1200, p: 0.4, up: 1.25, down: 0.6 },
    theft: { p: 0.035, gap: 25, least: 2000, back: [4, 12], ransom: 0.15 },
    // They pay the LOWER of what she paid and what it's worth today: a claim is never worth more than the piece, so a dear one isn't a better one. What pays is the piece she still has.
    ins: { share: 0.05, steps: 40, pays: 1, here: 0.5, away: 0.16, again: 0.12, tau: 4, fine: 0.1, fineMax: 400 },
};
export const copyPrice = price => Math.max(CROOK.copy.min, round(price * CROOK.copy.share));
export const noPapers = (price, u) => Math.floor(Math.min(price * CROOK.pass.share, CROOK.pass.cap) * (0.85 + 0.15 * u));
/** What people still remember of `m` after `steps`: it fades, it never stops at a wall. */
export const cooled = (m, steps, tau = CROOK.pass.tau) => { const v = (m || 0) * Math.exp(-Math.max(0, steps) / tau); return v < 0.02 ? 0 : v; };
/** The chance somebody looks closely now. lately: passed and still talked about · same: of those, by this very hand. */
export const passP = (lately, same) => Math.min(CROOK.pass.max, CROOK.pass.p0 + CROOK.pass.dp * lately + CROOK.pass.same * same);
/** The chance Mr. Fingerhut finds it. claims: earlier false ones, as far as the office remembers them. */
export const fraudP = (away, claims) => Math.min(0.95, (away ? CROOK.ins.away : CROOK.ins.here) + CROOK.ins.again * claims);
export const claimPays = (paid, worth) => Math.round(Math.min(paid, worth) * CROOK.ins.pays), fraudFine = paid => Math.min(CROOK.ins.fineMax, Math.round(paid * CROOK.ins.fine));
/** THE THREE PLAYERS (the owner, 2026-12-23: money jobs that lose on average "are too strict"). The careful one spreads the hands, waits till nobody talks about the last one, and keeps the "stolen" piece at
 *  another address; the careless one is a little too soon and a little too lazy; the greedy one does it again at once. wait: steps between two jobs · hands: how many artists in turn · home: how often the
 *  "stolen" piece is in the very room. HONEST: what the minutes of one job earn her in honest work; COURT: what the charge costs her on top. */
export const PLAYERS = { careful: { wait: 6, hands: 6, home: 0 }, careless: { wait: 2, hands: 3, home: 0.2 }, greedy: { wait: 0.5, hands: 1, home: 1 } }, HONEST = 130, COURT = 120;
/** `n` copies made and passed, played like `P` → coins a job, her minutes already taken off. */
export function forge(n, P, R, price = 3100) {
    let c = 0, late = 0; const by = {}; for (let i = 0; i < n; i++) { const a = i % P.hands; c -= copyPrice(price) + HONEST; if (R() < passP(late, by[a] || 0)) c -= CROOK.pass.fine + COURT; else c += noPapers(price, R()); late++; by[a] = (by[a] || 0) + 1; late = cooled(late, P.wait); for (const k in by) by[k] = cooled(by[k], P.wait, CROOK.pass.tauSame); } return c / n;
}
/** `n` claims: a piece bought, insured, hung somewhere, "stolen"; paid, she sells the real one without papers a while later and buys the next. Found out, she still has it: she insures it again and waits.
 *  What she's left with at the end she sells honestly. → coins a claim, her minutes already taken off. */
export function claimRun(n, P, R, price = 3100) {
    let c = 0, claims = 0, late = 0, has = false; const by = {}, wait = () => { late = cooled(late, P.wait); claims = cooled(claims, P.wait, CROOK.ins.tau); for (const k in by) by[k] = cooled(by[k], P.wait, CROOK.pass.tauSame); };
    for (let i = 0; i < n; i++) {
        const a = i % P.hands; if (!has) { c -= price; has = true; } c -= price * CROOK.ins.share + HONEST * 1.2; const caught = R() < fraudP(R() >= P.home, claims); claims++; if (caught) c -= fraudFine(price) + COURT;
        else { c += claimPays(price, price); has = false; wait(); if (R() < passP(late, by[a] || 0)) c -= CROOK.pass.fine + COURT; else c += noPapers(price, R()); late++; by[a] = (by[a] || 0) + 1; } wait();
    } if (has) c += price * 0.76; return c / n;
}
const h01 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
export const round = n => { const k = n >= 10000 ? 100 : n >= 1000 ? 50 : 5; return Math.max(1, Math.round(n / k) * k); };
/** The snob's offer for a piece worth `worth`, at this step. */
export const chance = h01;
export const nuOffer = (worth, uid, stepNo) => Math.floor(worth * (TUNE.cut[0] + (TUNE.cut[1] - TUNE.cut[0]) * h01(`nu:${uid}:${stepNo}`)));
export const rivalOffer = (worth, uid, stepNo) => Math.floor(worth * (TUNE.rival[0] + (TUNE.rival[1] - TUNE.rival[0]) * Math.pow(h01(`plotz:${uid}:${stepNo}`), 1.5)));
export const eatV = (v, u) => clamp((v || 1) * (u < TUNE.eat.p ? TUNE.eat.up : TUNE.eat.down), TUNE.v);
/** Buy one piece for 1, live by `plan`, sell it → what comes back. plan(v, step, offer) → "nu" | "rival" | null (keep). offer: the rival's share now, or null (he isn't there). */
export function life(plan, R, { rivalEvery = 4, max = 400, artists = 13 } = {}) {
    let v = 1; const list = Array.from({ length: artists }, (_, i) => i), owns = new Set([0]); for (let s = 0; s < max; s++) { const off = s % rivalEvery === 0 ? TUNE.rival[0] + (TUNE.rival[1] - TUNE.rival[0]) * Math.pow(R(), 1.5) : null, a = plan(v, s, off); if (a === "nu") return v * (TUNE.cut[0] + (TUNE.cut[1] - TUNE.cut[0]) * R()); if (a === "rival" && off != null) return v * off; const n = step(list, owns, R); if (n && n.by === 0) v = newV(v, n.f); } return v * TUNE.cut[0];
}
