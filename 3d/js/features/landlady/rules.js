// features/landlady/rules.js — the arithmetic, PURE (tests in node: scripts/tests3d/landladyrules.js).
// One thing a played day at most, and never two waiting at once: ten houses are ten stories, not ten chores.

export const TUNE = {
    first: 1,            // played days after a tenant moves in → their first chapter
    gap: 2,              // …between two chapters of the same tenant
    wait: 3,             // played days something waits for her; then they manage without her (mood −1)
    again: 720,          // s of play after she settled one thing before a second may come the same day
    moodMax: 4, mood0: 2,
    leaveAt: 0,          // this unhappy → they move out
    rivalFrom: 2,        // things she owns (homes + shops + machines + a company) → Mrs. Luxenbaum has heard of her
    rivalFirst: 3, rivalGap: 3,      // played days: from then to the first visit · between two visits
    rivalOver: 3,        // auctions Mrs. Luxenbaum may lose (or overpay) before she's had enough
    rivalWarm: 5,        // …or this many kind answers
    // the auction on the lawn (× today's value of the house). Never under `from`: buying there and selling to the realtor (−10 %) loses
    from: 0.97, step: 0.05, jump: 0.15, limit: [1.0, 1.35], over: 1.08, pearls: 0.92,
    body: 0.34,          // m: half a person's width in the picture (their arms too)
    camSide: 0.6,        // rad: how far behind Lulu the lens stands while they talk (0 = straight from the side)
    offerShare: 0.95,    // what she pays for one of Lulu's houses (× value; the realtor's way is 0.90)
};
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export function h01(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }

export const blankHome = (who, day) => ({ who, ch: 0, mood: TUNE.mood0, next: day + TUNE.first, paint: "" });
/** After an answer: the mood moves, the next chapter is set. → "left" | "settled" | "" */
export function settle(home, chapters, dMood, day) {
    home.mood = cl(home.mood + dMood, 0, TUNE.moodMax);
    home.ch++;
    home.next = day + TUNE.gap;
    if (home.mood <= TUNE.leaveAt) return "left";
    return home.ch >= chapters ? "settled" : "";
}
/** What waits for her next: { kind: "tenant", home } | { kind: "rival" } | null.
 *  o: { day, homes: { id: home }, chapters(who) → n, rival: { on, next }, last } */
export function pickNext(o) {
    const due = Object.entries(o.homes).filter(([, h]) => h.ch < o.chapters(h.who) && o.day >= h.next).sort((a, b) => a[1].next - b[1].next || (a[0] < b[0] ? -1 : 1));
    const R = o.rival && o.rival.on && o.day >= o.rival.next;
    if (R && (o.last !== "rival" || !due.length)) return { kind: "rival" };
    return due.length ? { kind: "tenant", home: due[0][0] } : null;
}

// ── Mrs. Luxenbaum ──
/** Which visit it is. L: { n, last, over, warm, lost } · can: { poach, sign, auction, rumor, offer } */
export function rivalMove(L, can, seed = "") {
    if (!L.n) return "tape";
    if (L.lost >= TUNE.rivalOver || L.warm >= TUNE.rivalWarm) return "peace";
    if (can.auction && L.n % 3 === 1) return "auction";
    const P = ["poach", "sign", "rumor", "offer"].filter(k => can[k] && k !== L.last);
    return P.length ? P[Math.floor(h01(`${seed}|${L.n}`) * P.length)] : can.auction ? "auction" : "";
}
/** How far she goes for a house worth `value`. */
export const rivalLimit = (value, seed) => Math.round(value * (TUNE.limit[0] + (TUNE.limit[1] - TUNE.limit[0]) * h01(seed + "|limit")) / 10) * 10;
/** Her answer to `bid`: → { bid, pearls } | null (she's out). */
export function rivalBid(bid, value, limit) {
    const n = Math.round((bid + value * TUNE.step) / 10) * 10;
    return n > limit ? null : { bid: n, pearls: n >= limit * TUNE.pearls };
}
export const overpaid = (bid, value) => bid >= value * TUNE.over;
