// features/realestate/phone.js — 📱 My stuff › HER HOME(S) (ci/polish-connect part 9): near the top, one row for all of them: what is
// going on there (somebody at the door, coins in the mailbox, a payment that didn't go through), and inside a card a house with the way
// there. The Map keeps its own list (that one is about places); selling + finding a tenant stay at the realtor's.
import { ctx, on } from "../../core/ctx.js";
import { registry, S } from "./registry.js";
import * as RN from "./rent.js";
import * as MG from "./mortgage.js";
import * as GOTO from "./goto.js";
import { lookup, today } from "./market.js";
import { does } from "./data.js";

const fmt = n => Math.round(n).toLocaleString("en-US");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const TOWN = { midwood: "Midwood", lakewood: "Lakewood" };
const pileOf = id => (S.rent[id] && S.rent[id].pile) || 0;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const mornings = id => { const st = ctx.home && ctx.home.startAt; return !!(st && st.key === id); };

/** What's going on at home `h`, the most pressing first: [{ t, need? }] (need: it waits for her). Never empty. */
export function news(h) {
    if (h.seized || h.lost) return [{ t: "The Town Council has it. Win it back in court.", need: true }];
    const L = [], tn = RN.tenantOf(h.id), pile = Math.round(pileOf(h.id)), m = S.mortgage[h.id], r = S.rent[h.id];
    const o = ctx.landlady && ctx.landlady.on ? ctx.landlady.open : null;
    if (o && o.home === h.id) L.push({ t: o.kind === "rival" ? "Mrs. Luxenbaum has been by. Go and look." : `${cap(tn ? tn.name : "Your tenant")} ${tn ? does(tn, "needs", "need") : "needs"} you there.`, need: true });
    if (m && m.missed > 0) L.push({ t: `The bank is still waiting: ${fmt(Math.min(m.perDay, MG.owed(m)))} coins.`, need: true });
    if (pile < 0) L.push({ t: `A bill in the mailbox: ${fmt(-pile)} coins.`, need: true });
    if (pile > 0) L.push({ t: `${fmt(pile)} coins in the mailbox.` });
    if (tn) L.push({ t: r && r.since > today() ? `${cap(tn.name)} ${does(tn, "moves", "move")} in tomorrow.` : `${cap(tn.name)} ${does(tn, "lives", "live")} here.` });
    else L.push({ t: mornings(h.id) ? "Your days start here." : "Nobody lives here yet. Not even you." });
    const loan = m ? MG.owed(m) : ctx.bank && ctx.bank.payoffFor ? ctx.bank.payoffFor(h.id) : 0;
    if (loan > 0) L.push({ t: `Still owed to the bank: ${fmt(loan)} coins.` });
    return L;
}
/** Hers, the one she lives in first, then the ones that wait for her, then as she bought them. */
export const homes = () => registry.listFor(null).map((h, i) => { const n = news(h); return { h, n, k: (mornings(h.id) ? 0 : n.some(x => x.need) ? 1000 : 2000) + i }; }).sort((a, b) => a.k - b.k);

function row() {
    const L = homes(), need = L.filter(x => x.n.some(y => y.need)), top = need[0] || L[0], first = top.n.find(x => x.need) || top.n[0];
    const one = L.length === 1, coins = L.reduce((n, x) => n + Math.max(0, Math.round(pileOf(x.h.id))), 0);
    return { icon: "🏠", color: "#C2185B", title: one ? L[0].h.address || "My home" : `My homes (${L.length})`, badge: need.length || 0,
        sub: one ? first.t : need.length ? `${top.h.address}: ${first.t}` : coins ? `${fmt(coins)} coin${coins === 1 ? "" : "s"} in the mailboxes.` : `${top.h.address}: ${first.t}` };
}
function render(el, api) {
    el.innerHTML = homes().map(({ h, n }) => {
        const why = GOTO.goBlock(h.id), id = esc(h.id), rec = !why && ctx.home && ctx.home.setStartAt && !mornings(h.id) ? lookup(h.id) : null;
        return `<div class="re-card${n.some(x => x.need) ? " need" : ""}"><b>${esc(h.address || "My home")}</b><small>${esc([h.label, TOWN[h.town] && "in " + TOWN[h.town]].filter(Boolean).join(" "))}</small>
            <ul>${n.map(x => `<li${x.need ? ' class="need"' : ""}>${esc(x.t)}</li>`).join("")}</ul>
            <div class="re-acts">${why ? `<button class="btn lp-row lp-mini" data-way="${id}">Show me the way</button>` : `<button class="btn primary re-go" data-go="${id}">Go there now</button>`}
            ${rec ? `<button class="btn lp-row lp-mini" data-base="${id}">Start my days here</button>` : ""}</div></div>`;
    }).join("") + `<p class="lp-fine">Selling one, or finding a tenant? That's the realtor's desk.</p>`;
    const each = (q, fn) => el.querySelectorAll(q).forEach(b => b.addEventListener("click", () => fn(Object.values(b.dataset)[0])));
    each("[data-go]", id => { if (GOTO.goHome(id)) api.refresh(); });
    each("[data-way]", id => { if (ctx.pins && ctx.pins.ping("mine:" + id)) api.close(); });
    each("[data-base]", id => { const r = lookup(id); if (r) ctx.home.setStartAt(GOTO.startAtFor(r)); api.refresh(); });
}
on("boot", () => {
    try { if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "owned", id: "homes", order: 50, head: "My home", headIcon: "🏠", visible: () => registry.count() > 0, row, render }); } catch (e) { console.warn("[realestate] phone", e); }
});
const st = document.createElement("style");
st.textContent = `.re-card{background:#fff;border-radius:16px;padding:12px 14px;margin-bottom:10px;border-left:5px solid #C2185B;text-align:left;color:#2B1B2E}.re-card.need{border-left-color:#FF3B30}
.re-card>b{display:block;font-size:17px}.re-card>small{display:block;opacity:.65;font-weight:600}.re-card ul{margin:8px 0 10px;padding:0;list-style:none;font-size:14px;font-weight:600;line-height:1.45}.re-card ul{margin-bottom:14px}
.re-card li.need{color:#C62828}.re-acts{display:flex;gap:12px;flex-wrap:wrap}.re-acts .btn{flex:1 1 130px;margin:0;min-height:44px;font-size:15px}`;
document.head.appendChild(st);
