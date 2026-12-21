// features/stocks/hooks.js — what happens in HER world moves her copy of the price, at once (ctx.stocks.move: capped,
// logged; a drop is permanent). Every number here is small on purpose (golden rule 5: an event is in the price before she
// can act — 60 % at once, the rest over two days; her own deeds are capped at CAP.self). Good news and bad are kept about even
// across what she usually does (a natural market: the world must not grind every ticker to the floor). Plus the bell: stocks:open / stocks:close when the hours turn.
import { ctx, on, emit } from "../../core/ctx.js";

const X = () => ctx.stocks;
const TICK = { aba: "STICKR", nebech: "NEBECH", shtark: "SHTARK", paving: "ASFALT", kumquat: "KUMQAT" };
const mv = (t, pct, why, o = {}) => { try { if (t && X() && X().on) return X().move(t, pct, why, Object.assign({ src: o.src || "world" }, o)); } catch (e) { console.error("[stocks] move", e); } return null; };

/** A padded bill found / books cooked / a kickback caught → the company drops (permanent). */
on("corp:caught", e => e && mv(TICK[e.co], -0.05, "caught: " + (e.play || "books"), { src: "corporate" }));
/** Her work at the company: a good / bad day at the top (her deed: capped, and a `know` mark for the regulator). */
on("corp:work", e => { if (!e || !TICK[e.co]) return; if (e.q === "well") mv(TICK[e.co], 0.015, "a good day at the office", { src: "corporate", self: true }); else if (e.q === "bad") mv(TICK[e.co], -0.01, "a bad day at the office", { src: "corporate" }); });
/** The mayor's road contract → Feldstein Paving (a crooked one is still a contract; if she is the mayor, it is her deed). */
on("careers:contract", e => { if (!e) return; mv("ASFALT", 0.03, e.crooked ? "a city contract (a friendly one)" : "a city contract", { src: "careers", self: e.by === "mayor" }); });
/** A till robbed at Midwood's pizza place → Slice of Sinai. */
on("rob:job", e => { if (e && /^pizza(@|$)/.test(String(e.place || "")) && e.town === "midwood") mv("SLICES", -0.02, "robbed", { src: "robbery" }); });

// ── the bell ──
let was = null;
setInterval(() => {
    try {
        const S = X();
        if (!S || !S.on) { was = null; return; }
        const o = S.open();
        if (was !== null && o.open !== was) emit(o.open ? "stocks:open" : "stocks:close", { at: Date.now(), why: o.why });
        was = o.open;
        if (++beat % 12 === 0) S.settle();          // (💵 dividends, once a minute)
    } catch (e) { /* */ }
}, 5000);
let beat = 0;
export const hooksDebug = { TICK };
