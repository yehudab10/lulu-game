// features/insure/stop.js — 🪪 "AND YOUR INSURANCE CARD, PLEASE": a small scene inside law's own (law/bust.js calls it before he decides anything). She hands it over herself, out of
// the window (law/window.js). No card = a ticket, sometimes the tow. Berel's card is a thing to hand over at the right moment: while he's writing. → null | { mul } | { tow } | { arrest }
import { ctx, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { L, CHARGE } from "./data.js";
import * as R from "./rules.js";
import { S, FORCE, live, card, roll, holy, pick, note } from "./index.js";

/** api: { line(who, text), ask(text, rows) → i, moment(id, show, opts) → "good" | "bad" | "kept" } */
export async function stop(api) {
    if (!live() || holy() || (ctx.G && ctx.G.borrowed) || (ctx.foot && ctx.foot.vehicle)) return null;
    const c = card(), T = L.stop; if (S.asked > 0 && !FORCE.ask) { S.asked = 0; saveSoon(); return null; }          // (never twice running: he saw it last time)
    if (!(roll("ask") < R.N.ask[c === "dealer" ? "ima" : c])) return null; S.asked = 1; saveSoon(); await api.line("cop", pick(T.ask)); const done = (how, r = null) => { note("stop", { c, how }); emit("insure:card", { what: c, how }); return r; };
    if (c === "hers") { await api.moment("insHers", true); await api.line(...pick(T.hers)); return done("ok", { mul: 1.25 }); }
    if (c === "ima") { await api.moment("insIma", true); await api.line(...T.ima(Math.max(0, (S.ima == null ? R.N.ima.days : S.ima) - S.days))); return done("ok"); }
    if (c === "dealer") { await api.moment("insDealer", true); await api.line(...T.dealer); return done("ok"); }
    const rows = [T.none, T.library].concat(c === "fake" ? [T.berel] : []), i = await api.ask(T.how, rows);
    if (i === 2) {
        const how = await api.moment("insBerel", false, { flip: true });
        if (how !== "kept") {
            if (roll("see") < R.seesFake(S.fake.used, how)) { for (const l of T.fakeNo) await api.line(...l); S.fake = null; saveSoon(); return done("caught", { arrest: [CHARGE.name] }); }
            S.fake.used++; saveSoon(); await api.line(...pick(T.fakeYes)); return done("passed");
        }
    } else if (i === 1) { const how = await api.moment("insLibrary", false); if (how !== "kept") { if (roll("see") < (how === "good" ? 0.35 : 0.08)) { await api.line(...T.libYes); return done("library"); } await api.line(...T.libNo); } }
    else await api.line(...pick(T.noneSay));
    // no card
    const n = R.ticket(S.tickets | 0, wallet.coins); if (!n) { await api.line(...T.poor); return done("poor"); }
    if ((S.tickets | 0) === 0) await api.line(...T.first); await api.line(...T.ticket(n)); const took = wallet.spend(n) ? n : 0; S.tickets = (S.tickets | 0) + 1; saveSoon(); if (took) H.toast(T.toast(took), "red"); emit("insure:ticket", { n: took });
    if (S.tickets >= R.N.tow.from && ctx.cars && ctx.cars.impounded && roll("tow") < R.N.tow.p) { await api.line(...T.tow); return done("tow", { tow: true, title: T.towTitle, sub: T.towSub }); }
    return done("ticket");
}
