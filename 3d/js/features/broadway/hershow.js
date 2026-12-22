// features/broadway/hershow.js — 🎬 PUTTING ON HER OWN SHOW, the numbers (pure: Node's test `broadwayrules` opens thousands of them). A gamble: she pays for the play, the lead, the
// set and the noise about it; opening night decides most of the rest; then a run that fades. The town has only so much room for her: every opening of the last week makes
// the next one's house a fifth thinner, so nobody lives off this (golden rule 5). And the crooked side: every trick pays once and loses when it's a habit.
export const DAY_S = 1800, WEEK = 7 * 86400000;
export const LEADS = [
    { id: "me", name: "Me", cost: 0, say: "You. In your own show. So when it's bad, we'll know who to look at. I like it." },
    { id: "fraydel", name: "Fraydel Fink, the star", cost: 450, k: 0.78, say: "Fraydel! She'll want a dressing room, a lemon, and somebody to be angry at." },
    { id: "cousin", name: "My cousin Hershel", cost: 0, k: 0.36, say: "Hershel. He's free. There's a reason. You'll hear it in the first song." },
];
export const SETS = [
    { id: "bench", name: "A bench and good will", cost: 200, k: 0.3, seats: 470 },
    { id: "nice", name: "A real set, with a door", cost: 700, k: 0.62, seats: 1170 },
    { id: "huge", name: "Everything. A chandelier. A goat.", cost: 1800, k: 0.86, seats: 2160 },
];
export const NOISE = [
    { id: "none", name: "Tell nobody", cost: 0, k: 0 },
    { id: "flyers", name: "Flyers on every windshield", cost: 120, k: 0.12 },
    { id: "screen", name: "A screen on the square", cost: 420, k: 0.27 },
];
export const TASTE = ["big", "dry", "sweet"];
/** What the town is in the mood for this week (the same for everybody). */
export const mood = ms => { let h = Math.floor(ms / WEEK) * 2654435761 >>> 0; h ^= h >>> 13; h = Math.imul(h, 1597334677) >>> 0; h ^= h >>> 16; return TASTE[h % 3]; };
export const costOf = o => LEADS[o.lead].cost + SETS[o.set].cost + NOISE[o.noise].cost;
/** Opening night. o: { lead, set, noise (indices), taste, night (how the lead was, 0 … 1), fame, ms, before (openings in the last week), envelope (−1.5 … 1.2 stars) } ; r1, r2 two dice 0 … 1 → { stars, total, q } */
export function open(o, r1, r2) {
    const q0 = 0.2 + 0.3 * o.night + 0.18 * SETS[o.set].k + (o.taste === mood(o.ms) ? 0.06 : -0.03) + (r1 + r2 - 1) * 0.46, stars = Math.max(0, Math.min(5, Math.round((q0 * 5 + (o.envelope || 0)) * 2) / 2)), q = Math.max(0.02, Math.min(1, 0.75 * q0 + 0.25 * stars / 5));
    const reach = 0.55 + NOISE[o.noise].k + 0.12 * Math.min(100, o.fame) / 100, total = SETS[o.set].seats * reach * q * q * 2.35 * Math.pow(0.8, o.before | 0); return { stars, q, total: Math.round(total) };
}
/** The run: what the box has taken by the d-th game day (a fifth less every night); it closes when a night brings next to nothing. */
export const FADE = 0.82, RUN = 16;
export const taken = (total, d) => Math.round(total * (1 - Math.pow(FADE, Math.max(0, Math.min(RUN, d)))) / (1 - Math.pow(FADE, RUN)));
export const days = (from, ms) => Math.floor((ms - from) / 1000 / DAY_S);

/** 🎭 THE CROOKED SIDE (golden rule 14; the shape of careers' BENT): coins once, a risk that grows with every one still remembered (one is forgotten every `decay` real days); found out =
 *  everything counted taken back + the fine. */
export const TRICKS = {
    fakes: { coins: 90, risk: 0.22, grow: 0.2, cap: 0.85, decay: 5, fine: 170 },
    empty: { coins: 140, risk: 0.3, grow: 0.2, cap: 0.85, decay: 5, fine: 260 },
};
export function risk(T, b, day) { const n = Math.max(0, (b ? b.n : 0) - Math.floor(Math.max(0, day - (b ? b.day : day)) / T.decay)); return { n, risk: Math.min(T.cap, T.risk + T.grow * n) }; }
export const caughtCost = (T, n) => T.fine + T.coins * n;
export const ENVELOPE = { cost: 250, odds: 0.6, up: 1.2, down: -1.5 };
export const BOX = { cost: 180, seen: 0.15 };
