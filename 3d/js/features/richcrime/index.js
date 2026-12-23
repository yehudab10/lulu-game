// ─────────────────────────────────────────────────────────────────────────
//  features/richcrime — 🐐 RICH PEOPLE'S CRIMES (roadmap 94, ci/richcrime; the owner, 2026-12-23: "I like the rich people crimes- do the whole
//  list with all our rules [and] connecting it to the game"). Each is a story with a person in it, several endings and a way it goes wrong.
//    data.js every word + number · rules.js the maths (pure) · state.js her save, the played day · vest.js the orange vest (a clothes piece)
//    site.js 🦺 COMMUNITY SERVICE: the judge offers it instead of a fine (law/court.js › FINE_HOOKS), Mrs. Wasserman's table, litter picked up
//    lola.js 👯 LOLA, who looks almost like her, does it for coins; people can count to two
//  ctx.richcrime = { on, service (a copy | null), give(fine, charges), lola, debug } · events richcrime:service / richcrime:lola { phase, … }
//  Nothing pays coins. Nothing in Dina's mode, on Shabbos / Yom Tov, abroad. `?richcrime=0` off. ARCHITECTURE › Rich people's crimes.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on } from "../../core/ctx.js";
import { FINE_HOOKS } from "../law/court.js";
import { isFederal } from "../fedprison/rules.js";
import { S, LOG, FORCE, live, holy, roll, convictions, wallet, dayTick, saveSoon } from "./state.js";
import { SWITCH, CHARGES, VEST, VEST_L as L } from "./data.js";
import * as R from "./rules.js";
import { W, VEST_SVG, give, payOut, siteDebug, grab, addBit, nearestBit, onDuty, offDuty } from "./site.js";
import { lolaDebug } from "./lola.js";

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
    debug: { S, LOG, FORCE, SWITCH, R, W, VEST, site: siteDebug, lola: lolaDebug, give, grab, addBit, nearestBit, onDuty, offDuty, pin, payOut,
        days(n = 1) { for (let i = 0; i < n; i++) dayTick(); return S.played; },
        reset() { offDuty(true); siteDebug.drop(); Object.assign(S, { svc: null, played: 0, sheet: { done: 0, skipped: 0 }, wore: null }); Object.assign(S.lola, { n: 0, turns: 0, free: 0, around: -1, met: 0, job: null, blown: 0, crown: 0, owed: null }); LOG.length = 0; saveSoon(); } },
};
