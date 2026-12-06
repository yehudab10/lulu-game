// features/lottery/claim.js — 🏛️ A BIG WIN IS CLAIMED AT CITY HALL: a prize of TUNE.big or more (a scratch-off or a
// Kvetch 5 ticket) waits in her bag until she brings it to the TAXES window (Mrs. Penny Katz) in either town's city hall —
// a reason to go there. The city keeps a "processing fee" (TUNE.fee — a sink, and a joke). Hooked on through city hall's
// public window hooks (ctx.cityhall.windows — features/cityhall/lobby.js › addWindowHook: each hook passes an OFFER — the window
// asks what she came for when two or more have business; ours offers only while she has a big win waiting).
import { ctx, on } from "../../core/ctx.js";
import { sfxCoin } from "../../audio.js";
import { LINES } from "./data.js";
import { bigWaiting, claimBig } from "./purse.js";

const fmt = n => Math.round(n).toLocaleString("en-US");
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");

/** The window's business: → true when it handled her (she had a big win to claim). */
export async function claimAtWindow(rt, who, name) {
    if (!ctx.adult || dina()) return false;
    const b = bigWaiting();
    if (!b.n) return false;
    const o = { emoji: "💰", person: who };
    const i = await rt.choose(name, LINES.claimAsk(fmt(b.sum)), LINES.claimOpts(fmt(b.sum), fmt(b.fee)), o);
    if (rt.disposed) return true;
    if (i === 0) {
        const r = claimBig();
        if (r) { sfxCoin(4); await rt.say(name, LINES.claimDone(fmt(r.net), fmt(r.fee)), o); }
    } else await rt.say(name, LINES.claimLater, o);
    return true;
}
on("boot", () => {
    const W = ctx.cityhall && ctx.cityhall.windows;
    if (!W) return;
    const l = W.taxes || (W.taxes = []);
    if (l.some(h => h.fn === claimAtWindow)) return;
    l.push({ fn: claimAtWindow, prio: 20, offer: () => (ctx.adult && !dina() && bigWaiting().n ? "🎟️ Claim a lottery win" : null) });
    l.sort((a, b) => b.prio - a.prio);
});
