// features/broadway/lotto.js — 🎩 the hat (pure): which day's hat is open, who is picked. Nothing is staked and nothing can be sold: a ticket or nothing.
import { DAY_S, realFrac, clockFor } from "../../core/daytime.js";
import { LOTTO, PERFS } from "./data.js";
import { dice } from "./clock.js";

const DRAW = realFrac(clockFor(LOTTO.h)) * DAY_S;
/** The hat open at s (the house's clock): { d (its day), drawAt, n (the performance it's for) }. After the draw it's tomorrow's. */
export function hatAt(s) { let d = Math.floor(s / DAY_S); if (s >= d * DAY_S + DRAW) d++; return { d, drawAt: d * DAY_S + DRAW, n: d * PERFS.length + LOTTO.perf }; }
/** Is `me` (a number kept in her save) picked on day d? The same answer however often it's asked. */
export const picked = (d, me) => dice(d * 31 + (me | 0), "hat") < LOTTO.odds;
