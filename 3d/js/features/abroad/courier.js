// features/abroad/courier.js — 📦 THE ONLY LUGGAGE: "can you take something to my cousin?" (data.js › COURIER).
// A text right after she buys a ticket (one favour a ticket, rotating) → TKA's check-in asks "anything to carry?" →
// Ben Gurion's passport control asks what's in the box → the greeters' rail: the person with the sign takes it → a hug,
// a snack (a ctx.perks boost) and a line. Never coins; nothing in Dina's mode (the ticket never exists there).
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { COURIER } from "./data.js";
import { S } from "./region.js";

const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
/** The favour she's carrying (data row) or null. */
export const box = () => (S.box ? COURIER.ASKS.find(a => a.id === S.box.id) || null : null);

on("abroad:ticket", e => {
    if (!e || e.phase !== "bought" || S.box) return;
    const a = COURIER.ASKS[(S.boxN | 0) % COURIER.ASKS.length];
    S.box = { id: a.id, declared: false };
    saveSoon();
    setTimeout(() => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: a.from, emoji: a.emoji, msg: a.ask, dur: 5 }); } catch (err) { /* */ } }, 2500);
});

/** TKA check-in: "Did anyone give you anything to carry?" (either answer — she's declared it; Shira saw the box). */
export async function declare(rt, sp) {
    const a = box();
    if (!a || S.box.declared || rt.disposed) return;
    const k = await rt.choose(sp.who, COURIER.checkinQ, [fill(COURIER.declare, { to: a.to, from: a.from[0] + a.from.slice(1).toLowerCase() }), COURIER.nothing], sp);
    if (rt.disposed) return;
    S.box.declared = true; saveSoon();
    await rt.say(sp.who, k === 0 ? fill(COURIER.checkin, { to: a.to }) : `Nothing? …The box under your arm says "${a.to.toUpperCase()}". I'll write "${a.what}".`, sp);
}
/** Ben Gurion's passport control: what's in the box? */
export async function customs(rt, sp) {
    const a = box();
    if (!a || rt.disposed) return;
    await rt.say(sp.who, COURIER.customsQ, sp);
    if (!rt.disposed) await rt.say("Lulu", a.customs, { emoji: "📦" });
}
/** The greeters' rail: hand it over → a hug, a snack (a boost), a line. */
export async function deliver(rt) {
    const a = box();
    if (!a || rt.disposed) return false;
    await rt.say(a.to, a.thanks, { emoji: "🤗", color: "#AD1457" });
    S.box = null; S.boxN = (S.boxN | 0) + 1; saveSoon();
    try { if (ctx.perks && ctx.perks.give) ctx.perks.give(COURIER.thanks, { from: a.to }); } catch (e) { /* */ }
    H.toast(fill(COURIER.toast, { to: a.to }), "", { key: "abroad:courier" });
    emit("abroad:courier", { id: a.id });
    emit("stat", { id: "abroadCouriers", n: 1 });
    return true;
}
/** The trip's over (home again / deported / reset): an undelivered box goes back to whoever sent it. */
export function drop() { if (S.box) { S.box = null; saveSoon(); } }
