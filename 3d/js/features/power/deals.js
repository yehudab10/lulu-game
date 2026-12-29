// features/power/deals.js — 🎩 roadmap 58 LANDING 3a: CORRUPTION, a risk and not a button.
//
// Three envelopes, each a played choice that SAYS its odds before she decides (golden rule 13: the person asks what she
// needs; "Not now" is always there; nothing owed stands in front):
//   🧾 a fixed camera ticket — 📞 Captain Ostrow (rung 2+): an envelope of 40 % of what she owes → the ticket "falls behind a
//      filing cabinet" (ctx.cameras.lose). 1 in 4 it comes out.
//   🏗️ a variance for her building — 📞 the Mayor's office (rung 3+): 300 to the re-election fund → her open permit is
//      granted tonight, no windows (ctx.cityhall.permits.wave). 1 in 3.
//   🍩 the inspector's "donation" — cityhall's own choice at her front path (inspect.js asks ctx.power.risk for its label;
//      we hear `cityhall:corrupt`). 1 in 5.
// The fate is rolled WHEN she hands it over and stored (rules.js › fate) — a reload never re-rolls it. Found out (1–4 played
// days later): a row in 📱 Messages from the paper (no pop-up), the favour is undone (the ticket owes again / the permit is
// pulled / the finding goes on the ledger), the standing drops (the scandal part, fading over 10 played days), the street
// talks for 3 played days, and a charge goes on law's file — the court in 2B hears it. Nothing is refunded; nothing mints
// a coin: an envelope only ever saves her a cost or a wait (golden rule 5; powerrules.js proves it).
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { DEALS, DEAL_LINES as DL, STORY } from "./data.js";
import * as R from "./rules.js";
import { S, live, abroad, holy, herName, now, note } from "./index.js";

const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const DX = { force: null, log: [] };         // tests: force the next fate { r1, r2 }
const list = () => (Array.isArray(S.deals) ? S.deals : (S.deals = []));
const rungNow = () => (ctx.power && ctx.power.rung) || 0;

/** The words of a deal's risk, for any label that offers one ("" when power is off) — what THIS envelope's odds are now. */
export function risk(kind) {
    const D = DEALS[kind];
    return live() && !abroad() && D ? DL.odds(chanceNow(kind)) : "";
}
/** The chance an envelope of `kind` handed over NOW comes out (rules.js › odds: a Nobody, twice in a week, a crowd of them). */
export const chanceNow = kind => R.odds(kind, list(), now(), rungNow());
/** Why it's riskier than usual, in a few words ("" = the usual odds). */
function riskWhy(kind) {
    const D = DEALS[kind], X = DEALS.risk || {}, w = [];
    if (!D) return "";
    if (D.rung && rungNow() < D.rung && X.nobody) w.push(DL.whyRisk.nobody);
    if (list().some(d => d && d.kind === kind && now() - (Number(d.at) || 0) < DEALS.week) && X.again) w.push(DL.whyRisk.again);
    if (list().filter(d => d && !d.done).length >= DEALS.max && X.crowd) w.push(DL.whyRisk.crowd);
    return w.join(", ");
}

/** Record an envelope she handed over (its fate rolled now, stored). */
function record(kind, d = {}) {
    const r = DX.force || { r1: Math.random(), r2: Math.random() };
    DX.force = null;
    const f = R.fate(kind, S.played, r1(r), r2(r), chanceNow(kind));
    const rec = Object.assign({ kind, at: now(), day: S.played, out: f.out, outDay: f.outDay, done: false }, d);
    list().push(rec);
    if (list().length > 12) S.deals = list().filter(x => !x.done).concat(list().filter(x => x.done).slice(-4));
    saveSoon();
    note("deal", { kind, out: f.out, outDay: f.outDay });
    emit("power:deal", { kind, phase: "made" });
    return rec;
}
const r1 = r => (Number.isFinite(r.r1) ? r.r1 : Math.random());
const r2 = r => (Number.isFinite(r.r2) ? r.r2 : Math.random());

// ── what each person can offer right now: [{ kind, label, sub, ok, why, price }] ──
export function offers(who) {
    const out = [];
    if (!live() || abroad()) return out;
    // (roadmap 67: an official in the paper takes no envelopes — his people say so: ctx.scandal.under)
    const uf = id => { try { return (ctx.scandal && ctx.scandal.under && ctx.scandal.under(id)) || ""; } catch (e) { return ""; } };
    const twn = (ctx.town && ctx.town.active && ctx.town.id) || "midwood";
    const blocked = holy() ? DL.shabbos : who === "captain" ? uf("ostrow") : who === "mayor" ? uf("mayor:" + twn) : "";
    const riskSub = kind => { const w = riskWhy(kind); return `${risk(kind)}${w ? ` (${w})` : ""}`; };
    if (who === "captain") {
        const tk = (() => { try { return R.loseable(ctx.cameras ? ctx.cameras.tickets() : [], DEALS.ticket.maxOwed); } catch (e) { return null; } })();
        const env = tk ? R.envelope("ticket", tk.owed) : 0;
        const why = blocked || whyNot("ticket", env, !tk && DL.ticketNone);
        out.push({ kind: "ticket", label: DEALS.ticket.row, sub: tk ? `a bribe of ${env}, your ticket costs ${tk.owed} · ${riskSub("ticket")}` : "", ok: !why, why, price: env, ask: tk ? DL.ticketAsk(tk.owed, env) : "" });
    }
    if (who === "mayor") {
        const perm = (() => { try { return (ctx.cityhall && ctx.cityhall.permits && ctx.cityhall.permits.open()) || []; } catch (e) { return []; } })();
        const env = R.envelope("variance");
        const why = blocked || whyNot("variance", env, !perm.length && DL.varianceNone);
        out.push({ kind: "variance", label: DEALS.variance.row, sub: `a bribe of ${env} for the mayor's campaign · ${riskSub("variance")}`, ok: !why, why, price: env, ask: DL.varianceAsk(env) });
    }
    return out;
}
function whyNot(kind, env, none) {
    // (ci/freedom: "not again this week" / "too many envelopes" are no longer a lock — they're the odds on the row)
    if (none) return none;
    if (wallet.coins < env) return DL.broke(env);
    return "";
}

/** Hand the envelope over → the line said back ("" = nothing happened). The coins leave FIRST. */
export function deal(kind) {
    const o = offers(kind === "ticket" ? "captain" : "mayor").find(x => x.kind === kind);
    if (!o) return "";
    if (!o.ok) return o.why;
    if (kind === "ticket") {
        const tk = R.loseable(ctx.cameras.tickets(), DEALS.ticket.maxOwed);
        if (!tk || !wallet.spend(o.price)) return DL.broke(o.price);
        const n = ctx.cameras.lose(tk.id, DEALS.ticket.maxOwed);
        if (!n) return DL.ticketNone;          // (can't happen: checked above — and the envelope is still gone, like life)
        record("ticket", { ref: tk.id, owed: n, paid: o.price });
        return DL.ticketDone(o.price);
    }
    if (kind === "variance") {
        if (!wallet.spend(o.price)) return DL.broke(o.price);
        const g = ctx.cityhall.permits.wave();
        if (!g) return DL.varianceNone;
        record("variance", { ref: g.kind, home: g.home == null ? null : g.home, paid: o.price });
        return DL.varianceDone(g.form || "permit");
    }
    return "";
}

// the inspector's own "donation" (cityhall/inspect.js) — hers, so it carries the same risk
on("cityhall:corrupt", e => { if (e && e.who === "pinchas" && e.act === "donation" && live() && !abroad()) record("inspector", { paid: e.n | 0 }); });

// ── a new played day: the paper has the ones that came out; the rest go quiet for good ──
export function dayTick() {
    if (!live()) return;
    const { due, safe } = R.dealsDue(list(), S.played);
    for (const d of safe) { d.done = true; note("dealSafe", { kind: d.kind }); }
    for (const d of due) expose(d);
    if (due.length || safe.length) saveSoon();
}
function expose(d) {
    d.done = true; d.found = true;
    const D = DEALS[d.kind];
    // 1. the favour is undone
    let undone = false;
    try {
        if (d.kind === "ticket") undone = !!(ctx.cameras && ctx.cameras.unlose && ctx.cameras.unlose(d.ref));
        else if (d.kind === "variance") undone = !!(ctx.cityhall && ctx.cityhall.permits && ctx.cityhall.permits.revoke && ctx.cityhall.permits.revoke(d.ref, d.home));
        else if (d.kind === "inspector") undone = !!(ctx.cityhall && ctx.cityhall.fees && ctx.cityhall.fees.charge && (ctx.cityhall.fees.charge("inspection"), true));
    } catch (e) { console.warn("[power] undo", e); }
    // 2. the standing drops (the scandal part, fading)
    if (ctx.power && ctx.power.scandal) ctx.power.scandal();
    // 3. the story: a row in 📱 Messages from the paper (no pop-up)
    const name = herName();
    const msg = `${STORY.head[d.kind](name)} · ${STORY.undone[d.kind]} ${STORY.court}`;
    try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from: STORY.paper, emoji: "🗞️", color: "#37474F", msg, thread: STORY.paper, need: true }); } catch (e) { /* no phone */ }
    // 4. court can hear it: a charge on law's file
    try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant(D.charge); } catch (e) { console.warn("[power] warrant", e); }
    S.story = { kind: d.kind, day: S.played, at: now() };
    note("exposed", { kind: d.kind, undone });
    DX.log.push({ kind: d.kind, undone, msg });
    emit("power:deal", { kind: d.kind, phase: "exposed", undone });
}
/** The street is talking about her (the paper had her within STORY.gossipDays played days). */
export const gossiping = () => !!(live() && S.story && S.played - S.story.day < STORY.gossipDays);

// ── the rows (the Mayor's office card + the Captain's) — a person asks, she picks, "Not now" ──
export function rowsHtml(who) {
    return offers(who).map(o => `<button class="btn lp-row${o.ok ? "" : " pw-dim"}" data-deal="${o.kind}"><span class="lp-tx"><b>${esc(o.label)}</b><small>${esc(o.ok ? o.sub : o.why)}</small></span></button>`).join("");
}
/** Wire the rows in `el`: the first tap shows the ask (the price + the odds, in his words), the second hands it over. */
export function bind(el, rerender, said) {
    el.querySelectorAll("[data-deal]").forEach(b => b.addEventListener("click", () => {
        const kind = b.dataset.deal;
        const o = offers(kind === "ticket" ? "captain" : "mayor").find(x => x.kind === kind);
        if (!o) return;
        if (!o.ok) { said(o.why); return; }
        if (b.dataset.armed !== "1") {
            b.dataset.armed = "1";
            const sm = b.querySelector("small");
            if (sm) sm.textContent = `Tap again to hand it over · ${o.price} coins · ${risk(kind)}`;
            said(o.ask);
            return;
        }
        const line = deal(kind);
        rerender();
        said(line);
    }));
}
/** 📞 Captain Ostrow (a contact from rung 2): what do you need? */
export function captainRender(el) {
    const rows = rowsHtml("captain");
    const hi = rungNow() >= DEALS.ticket.rung ? `"Lulu. What do you need?"` : `"${DL.captainNobody}"`;
    el.innerHTML = `<div class="lp-note">🚓 <b>Captain Ostrow</b> — ${esc(hi)}</div>${rows || `<p class="lp-fine">${esc(DL.ticketNone)}</p>`}<p class="lp-fine" id="pwDealSaid"></p><p class="lp-fine">If you get caught, it's in the paper, the ticket comes back and you go to court.</p>`;
    bind(el, () => captainRender(el), line => { const p = el.querySelector("#pwDealSaid"); if (p && line) p.textContent = line; });
}
on("boot", () => {
    try {
        if (ctx.community && ctx.community.addContact) ctx.community.addContact({ id: "captain", icon: "🚓", name: "Captain Ostrow", tag: "the precinct captain", color: "#1A3A6B", render: captainRender,
            when: () => live() && !abroad() });          // (ci/freedom: anyone can call the precinct — a Nobody gets worse odds)
    } catch (e) { console.warn("[power] captain contact", e); }
});

export const api = { risk, offers, deal, dayTick, gossiping, list: () => list().map(d => Object.assign({}, d)), DX };
