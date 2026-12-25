// features/space/after/market.js: 📈 Tushla on Gelt Street. Reb Zev's car company is a listing while SCHLEP-X flies: a launch that goes well lifts it a hair, one that falls over sinks it, "not today" leaves a dent.
// The launches happen by a clock nobody can read ahead, and three times how often = nothing on the whole (rules.js › MOVE): no coins for sitting by the fence. Through stocks' one door, move().
import { ctx, on } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { LIST, DEPTH } from "../../stocks/data.js";
import { SWITCH } from "../data.js";
import * as R from "./rules.js";
import { P } from "./people.js";

export const T = "TUSHLA";
export const ROW = {
    t: T, co: null, name: "Tushla Motors", short: "Tushla", mark: "⚡", color: "#455A64", sector: "cars", p0: 64, beta: 1.4, vol: 0.32, mu: 0.09, div: 0, bust: 0.05, boom: 0.16, crash: 0.18, books: "growth",
    what: "Cars that drive themselves. Somewhere. The owner has a hobby, and the price has feelings about it.",
};
if (SWITCH.on && !LIST.some(r => r.t === T)) { LIST.push(ROW); DEPTH[T] = 2500; }
const day = () => { const d = new Date(P.now()); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, WHY = { go: "it went well", tip: "it fell over", scrub: "not today", me: "she came home" };
/** kind = go | tip | scrub (the first launch of a real day) · me (her own trip home, once a day) → how much, 0 = not now. */
export function news(kind) {
    const S = P.S; if (!S || P.quiet() || !ctx.stocks || !ctx.stocks.on) return 0; const k = kind === "me" ? "me" : "go"; if (S.day[k] === day()) return 0; const r = ctx.stocks.move(T, R.MOVE[kind], WHY[kind], Object.assign({ src: "space" }, kind === "me" ? { self: true, fade: 3 } : {})); if (!r || !r.ok) return 0; S.day[k] = day(); saveSoon(); return r.pct;
}
let crewed = null;
export function wire() { on("space:zero", e => { crewed = e && e.crewed ? e.n : null; }); on("space:booster", e => { if (e && e.n >= 0 && e.n !== crewed) news(e.end === "tip" ? "tip" : "go"); }); on("space:scrub", e => { if (e && e.n >= 0) news("scrub"); }); }
