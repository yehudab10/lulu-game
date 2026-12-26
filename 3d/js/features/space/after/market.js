// features/space/after/market.js: 📈 Tushla on Gelt Street. Reb Zev's car company is a listing while SCHLEP-X flies: a launch that goes well lifts it a hair, one that falls over sinks it, "not today" leaves a dent.
// Each launch moves it from yesterday's opinion to today's (rules.js › LEVEL), never more in all than a trade costs: no coins for sitting by the fence. Through stocks' one door, move().
import { ctx, on } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { LIST, DEPTH, KEEP } from "../../stocks/data.js";
import { SWITCH } from "../data.js";
import { ROW, DEEP } from "./after-data.js";
import * as R from "./rules.js";
import { P } from "./people.js";

export const T = ROW.t;
if (SWITCH.on && !LIST.some(r => r.t === T)) { LIST.push(ROW); DEPTH[T] = DEEP; }
const day = () => { const d = new Date(P.now()); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, WHY = { go: "it went well", tip: "it fell over", scrub: "not today", me: "she came home" };
/** kind = go | tip | scrub (the first launch of a real day) · me (her own trip home, once a day) → how much, 0 = not now. */
export function news(kind) {
    const S = P.S; if (!S || P.quiet() || !ctx.stocks || !ctx.stocks.on) return 0; const k = kind === "me" ? "me" : "go"; if (S.day[k] === day()) return 0;
    const kept = S.tu.slice(), p = R.step(kept, kind, KEEP.events); if (!p) { S.day[k] = day(); saveSoon(); return 0; }      // (the town already thinks so)
    const r = ctx.stocks.move(T, p, p > 0 && kind === "scrub" ? "at least it's standing" : WHY[kind], Object.assign({ src: "space" }, kind === "me" ? { self: true, fade: R.ME.days } : {})); if (!r || !r.ok) return 0; S.tu = kept; S.day[k] = day(); saveSoon(); return r.pct;
}
let crewed = null;
export function wire() { on("space:zero", e => { crewed = e && e.crewed ? e.n : null; }); on("space:booster", e => { if (e && e.n >= 0 && e.n !== crewed) news(e.end === "tip" ? "tip" : "go"); }); on("space:scrub", e => { if (e && e.n >= 0) news("scrub"); }); }
