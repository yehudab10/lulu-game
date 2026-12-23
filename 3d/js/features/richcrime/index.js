// ─────────────────────────────────────────────────────────────────────────
//  features/richcrime — 🐐 RICH PEOPLE'S CRIMES (roadmap 94, ci/richcrime; the owner, 2026-12-23: "I like the rich people crimes- do the whole
//  list with all our rules [and] connecting it to the game"). Each is a story with a person in it, several endings and a way it goes wrong.
//    data.js every word + number · rules.js the maths (pure) · state.js her save, the played day · vest.js the orange vest (a clothes piece)
//    site.js 🦺 COMMUNITY SERVICE: the judge offers it instead of a fine (law/court.js › FINE_HOOKS), Mrs. Wasserman's table, litter picked up
//    lola.js 👯 LOLA, who looks almost like her, does it for coins; people can count to two
//    office.js 🤫 MR. FEIFER behind his mailboxes (Avenue M): he arranges things · island.js 🐐 the island: a mailbox and Kalman the goat
//    hidden.js the money out there: out of reach of fines and bills, never one coin more than she sent, and what may bring it out
//    run.js ✉️ other people's envelopes to the island, for pay: the one job here (careful does well, greedy loses)
//    ziffer.js 💼 Agent Ziffer follows her, politely, till she answers · TAX EVASION is a federal charge
//    cousin.js 🎓 cousin Dudi (23) and the Kollege: study with him, or a stand-in, a bedsheet river (studio.js) and a building · the dean's table
//  ctx.richcrime = { on, service (a copy | null), give(fine, charges), lola, hidden (coins on the island), island, debug } · events richcrime:service / richcrime:lola { phase, … }
//  Nothing but run.js pays coins. Nothing in Dina's mode, on Shabbos / Yom Tov, abroad. `?richcrime=0` off. ARCHITECTURE › Rich people's crimes.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on } from "../../core/ctx.js";
import { FINE_HOOKS } from "../law/court.js";
import { isFederal } from "../fedprison/rules.js";
import { S, LOG, FORCE, live, holy, roll, convictions, wallet, dayTick, saveSoon } from "./state.js";
import { SWITCH, CHARGES, VEST, VEST_L as L, ISLE_L, TAX } from "./data.js";
import * as R from "./rules.js";
import { W, VEST_SVG, give, payOut, siteDebug, grab, addBit, nearestBit, onDuty, offDuty } from "./site.js";
import { lolaDebug } from "./lola.js";
import * as M from "./hidden.js";
import { STORE, ROOM, enter, street } from "./office.js";
import { islandDebug, fly } from "./island.js";
import { zifferDebug } from "./ziffer.js";
import { cousinDebug } from "./cousin.js";
import "./evidence.js";
import * as J from "./run.js";
import { drawPhoto, G as studioG } from "./studio.js";

// ── ⚖️ the judge: a fine, or hours in a vest. He doesn't offer it to somebody who skipped it, or on a federal sheet. ──
FINE_HOOKS.push((court, { fine, solo }) => {
    if (!live() || !SWITCH.vest || !solo || S.svc || fine < 10) return null;
    if (court.charges.some(c => /COMMUNITY SERVICE|STUNT DOUBLE/.test(c)) || court.charges.some(isFederal)) return null;
    if (wallet.coins >= fine && roll() > 0.7) return null;
    const h = R.hoursFor(fine, convictions());
    return { q: L.judge(fine, h), opts: L.judgeOpts(fine, h), says: L.judgeYes(h), caption: L.caption(h), take: () => give(fine, court.charges) };
});

on("boot", () => {
    try { if (ctx.law && ctx.law.addCharge) for (const c of CHARGES) ctx.law.addCharge(c); } catch (e) { console.warn("[richcrime] charges", e); }
    try { if (ctx.fedprison && ctx.fedprison.tag) { ctx.fedprison.tag(TAX.charge); ctx.fedprison.tag(TAX.bribe); } } catch (e) { /* town jail then */ }
    try { if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "owned", id: "richcrimeIsle", order: 46, visible: () => live() && !!S.isle, head: ISLE_L.row, headIcon: "🐐",
        row: () => { const I = S.isle || {}; return { icon: "🐐", color: "#2BA7BF", title: ISLE_L.row, sub: I.found ? ISLE_L.rowFound : I.frozen ? ISLE_L.rowFrozen : I.paper === "gone" ? ISLE_L.rowEaten : ISLE_L.rowSub(I.n ? M.fmt(I.n) : 0), badge: I.found ? 1 : 0 }; }, render: isleRender }); } catch (e) { console.warn("[richcrime] phone", e); }
    try { if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "notice", id: "richcrimeVest", order: 12, visible: () => live() && !!S.svc,
        row: () => { const s = S.svc || { done: 0, hours: 0 }; return { icon: "🦺", color: "#FF6D00", title: L.row, sub: S.lola.job ? "Somebody is seeing to it." : L.rowSub(s.done, s.hours) }; }, render }); } catch (e) { console.warn("[richcrime] phone", e); }
});
function render(el, said = "") {
    const s = S.svc; if (!s) { el.innerHTML = `<p class="lp-empty">Nothing to bend for.</p>`; return; }
    const n = R.buyOut(s.fine, s.hours, s.done), town = ctx.town && ctx.town.active;
    el.innerHTML = `<div class="lp-note" style="display:flex;gap:10px;align-items:center"><span style="flex:none;width:44px;height:44px">${VEST_SVG}</span><span>${holy() ? L.shabbos : L.page} ${holy() ? "" : L.noTown}</span></div>
<div class="btn lp-row nonav" style="pointer-events:none"><span class="lp-tx"><b>${s.done} of ${s.hours} hours</b><small>${S.lola.job ? "She's out there now. Stay away from the table." : s.done ? "The rest is waiting for you." : "Mrs. Wasserman has the vest ready."}</small></span></div>
<button class="btn lp-row" data-rc="show"><span class="lp-tx"><b>${L.show}</b></span></button>${s.forLola || S.lola.job ? "" : `<button class="btn lp-row" data-rc="pay"><span class="lp-tx"><b>${L.pay(n)}</b></span></button>`}<p class="lp-fine" id="rcSaid">${said}</p>`;
    const q = k => el.querySelector(`[data-rc=${k}]`), tell = t => { const p = el.querySelector("#rcSaid"); if (p) p.textContent = t; };
    if (q("show")) q("show").addEventListener("click", () => tell(pin() ? L.pinned : L.noTown));
    if (q("pay")) q("pay").addEventListener("click", () => { const t = payOut(); if (S.svc) tell(t); else el.innerHTML = `<div class="lp-note">${t}</div>`; });
}
const ISLE_SVG = `<svg viewBox="0 0 64 40" aria-hidden="true"><rect width="64" height="40" rx="8" fill="#8ED3FF"/><rect y="24" width="64" height="16" fill="#2BA7BF"/><ellipse cx="32" cy="27" rx="21" ry="7" fill="#F3DDA6"/><path d="M20 26c1-7 1-10 3-14" stroke="#8E6A40" stroke-width="2.6" fill="none"/><path d="M23 12c-6-3-9 0-10 4M23 12c5-4 9-2 11 2M23 12c-1-4-6-6-9-4M23 12c3-5 7-6 10-4" stroke="#348F48" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M40 26V17a5 5 0 0110 0v9z" fill="#1F5FA8"/><path d="M42.5 18h5" stroke="#0E2F55" stroke-width="1.6"/><path d="M50 16v-5h3" stroke="#D32F2F" stroke-width="2" fill="none"/></svg>`;
function isleRender(el) {
    const I = S.isle; if (!I) { el.innerHTML = `<p class="lp-empty">No island. Few people have one.</p>`; return; } const f = I.found, st = f ? ISLE_L.rowFound : I.frozen ? ISLE_L.rowFrozen : I.paper === "gone" ? ISLE_L.rowEaten : I.paper === "goat" ? "The paper is in the goat." : I.paper === "hand" ? "The paper is still in your bag." : "The paper is in the mailbox.";
    el.innerHTML = `<div class="lp-note" style="display:flex;gap:10px;align-items:center"><span style="flex:none;width:72px;height:45px">${ISLE_SVG}</span><span><b>${I.name}</b><br>${st}</span></div>
<div class="btn lp-row nonav" style="pointer-events:none"><span class="lp-tx"><b>${M.fmt(I.n)} coins</b><small>${I.n ? `There for ${ISLE_L.days(Math.max(1, S.played - I.since))}` : "Nothing but goat"}</small></span></div><p class="lp-fine">${ISLE_L.page}</p>
<button class="btn lp-row" data-rc="feifer"><span class="lp-tx"><b>Show me Mr. Feifer's</b><small>${ISLE_L.office}</small></span></button><p class="lp-fine" id="rcSaid"></p>`;
    el.querySelector("[data-rc=feifer]").addEventListener("click", () => { let ok = false; try { ok = !!(ctx.pins && ctx.pins.ping && ctx.pins.ping("richcrime:feifer", { from: "richcrime" })); } catch (e) { /* */ } el.querySelector("#rcSaid").textContent = ok ? L.pinned : "He's in Midwood. Go there first."; });
}
/** The courthouse on her Map. */
function pin() {
    const P = ctx.pins; if (!P || !P.list) return false; const t = ctx.town && ctx.town.active ? ctx.town.id : "midwood";
    const c = P.list().filter(p => /court/i.test(p.id + " " + p.name)), p = c.find(q => q.town === t) || c[0]; return p ? (P.ping(p.id, { from: "richcrime" }), true) : false;
}

ctx.richcrime = {
    get on() { return live(); },
    get service() { return S.svc ? JSON.parse(JSON.stringify(S.svc)) : null; },
    give(fine, charges = []) { return live() && !S.svc ? !!give(fine, charges) : false; },
    get lola() { return { n: S.lola.n | 0, working: !!S.lola.job, around: S.played <= (S.lola.around | 0) }; },
    /** Coins out of reach (0 = none) · a copy of the island. */
    get hidden() { return live() ? M.amount() : 0; },
    get island() { return S.isle ? JSON.parse(JSON.stringify(S.isle)) : null; },
    get cousin() { return S.cousin ? JSON.parse(JSON.stringify(S.cousin)) : null; },
    debug: { J, cousin: cousinDebug, studio: { drawPhoto, G: studioG }, M, office: { STORE, ROOM, enter, street }, island: islandDebug, fly, ziffer: zifferDebug, S, LOG, FORCE, SWITCH, R, W, VEST, site: siteDebug, lola: lolaDebug, give, grab, addBit, nearestBit, onDuty, offDuty, pin, payOut,
        days(n = 1) { for (let i = 0; i < n; i++) dayTick(); return S.played; },
        reset() { offDuty(true); siteDebug.drop(); zifferDebug.drop(); Object.assign(S, { isle: null, run: null, warm: 0, runWait: 0, cousin: null, svc: null, played: 0, sheet: { done: 0, skipped: 0 }, wore: null }); Object.assign(S.lola, { n: 0, turns: 0, free: 0, around: -1, met: 0, job: null, blown: 0, crown: 0, owed: null }); LOG.length = 0; saveSoon(); } },
};
