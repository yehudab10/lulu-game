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
const h01 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
export const round = n => { const k = n >= 10000 ? 100 : n >= 1000 ? 50 : 5; return Math.max(1, Math.round(n / k) * k); };
/** The snob's offer for a piece worth `worth`, at this step. */
export const nuOffer = (worth, uid, stepNo) => Math.floor(worth * (TUNE.cut[0] + (TUNE.cut[1] - TUNE.cut[0]) * h01(`nu:${uid}:${stepNo}`)));
export const rivalOffer = (worth, uid, stepNo) => Math.floor(worth * (TUNE.rival[0] + (TUNE.rival[1] - TUNE.rival[0]) * Math.pow(h01(`plotz:${uid}:${stepNo}`), 1.5)));
export const eatV = (v, u) => clamp((v || 1) * (u < TUNE.eat.p ? TUNE.eat.up : TUNE.eat.down), TUNE.v);
/** Buy one piece for 1, live by `plan`, sell it → what comes back. plan(v, step, offer) → "nu" | "rival" | null (keep). offer: the rival's share now, or null (he isn't there). */
export function life(plan, R, { rivalEvery = 4, max = 400, artists = 13 } = {}) {
    let v = 1; const list = Array.from({ length: artists }, (_, i) => i), owns = new Set([0]); for (let s = 0; s < max; s++) { const off = s % rivalEvery === 0 ? TUNE.rival[0] + (TUNE.rival[1] - TUNE.rival[0]) * Math.pow(R(), 1.5) : null, a = plan(v, s, off); if (a === "nu") return v * (TUNE.cut[0] + (TUNE.cut[1] - TUNE.cut[0]) * R()); if (a === "rival" && off != null) return v * off; const n = step(list, owns, R); if (n && n.by === 0) v = newV(v, n.f); } return v * TUNE.cut[0];
}
