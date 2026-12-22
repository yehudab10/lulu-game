// features/works/books.js — what a ride costs and what it brings, pure (scripts/tests3d/worksrules.js plays years of it).
// Golden rule 5: coins come from customers who can go elsewhere, a RATE on what she put in, so much a BEAT (≈ 15 minutes of
// play: bigidea's own unit), and only while she plays. Golden rule 14: bigger / another one always brings more, a little less
// each. A new ride is news for a while; an old one wants paint; a cheap one gives fares back when it's stuck.
import { TUNE } from "./tune.js";
export { TUNE };
const COST = { slow: 900, spin: 1200, bump: 1400, wave: 1500, swing: 1600, whirl: 1800, float: 1800, carpet: 1900, drop: 2200, coaster: 2600, twister: 3000 };
const ten = x => Math.round(x / 10) * 10;
/** Coins to build it: how (0.92 … 1.5) for the people who do it (Fink's cousin …), added by whoever sells it. */
export const cost = (r, k = 1) => ten((COST[r.move] || 1500) * TUNE.size[r.size] * TUNE.speed[r.speed] * (1 + TUNE.safety[r.safety]) * k);
/** What the safety money alone comes to (a line on the plan). */
export const safetyCost = r => cost(r) - cost(Object.assign({}, r, { safety: 0 }));
/** Minutes from the hole to the ribbon. */
export const minutes = r => TUNE.minutes[r.size] * (r.safety === 2 ? 1.25 : r.safety === 0 ? 0.75 : 1);
/** How many come: 1 + the news of it, going down to 1 · wear: 1 → floor when nobody paints it. beats = since it opened / was painted. */
export const news = beats => 1 + TUNE.news * Math.pow(0.5, beats / TUNE.newsHalf);
export const wear = beats => beats <= TUNE.fine ? 1 : Math.max(TUNE.worn, 1 - (beats - TUNE.fine) / TUNE.wearOver * (1 - TUNE.worn));
/** Fares given back for the trips that got stuck. */
export const refunds = r => 1 - TUNE.stuck[r.safety];
/** Coins into the box in one beat, the running costs already out. n = how many other rides / shops of hers stand. */
export function perBeat(r, { beats = 0, painted = 0, n = 0, paid = cost(r), hold = 0 } = {}) { return paid / TUNE.payback * refunds(r) * news(beats) * wear(painted) * Math.pow(TUNE.more, n) * (1 + hold); }
/** A coat of paint. */
export const paint = r => Math.max(20, ten(cost(r) * TUNE.paint));
/** The box holds this much; after that the man locks the gate and waits for her. */
export const boxHolds = (r, paid = cost(r)) => Math.ceil(paid / TUNE.payback * TUNE.box);
