// features/evil/links.js — 🔗 the rest of her world: one row under 🔑 My stuff, the court's lines, the federal tag, whoever has heard.
import { ctx, on } from "../../core/ctx.js";
import { COURT, CHARGE } from "./data.js";
import * as R from "./rules.js";
import "./engine.js";
import { SCHEMES, S, live, running, save, fmt, log, roll } from "./state.js";

const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/** How a shop is doing, the way whoever runs it would say it. */
export function word(id) {
    const r = S.runs[id], X = SCHEMES[id]; if (!r) return "";
    if (r.visit === "offer") return "A man with a briefcase is waiting outside";
    if (r.asks) return `${X.detective.name} has a question for you`;
    if (r.visit != null) return "A customer is waiting outside. Not to buy";
    if (X.word) return X.word(r);
    if (!r.stock) return "Nothing left to sell";
    if (R.stage(r.heat) >= 3) return "Somebody is measuring the door";
    return ["Quiet. Suspiciously quiet", "People come in", "People come in and tell their friends", "There's a line", "There's a line, and it's angry"][r.greed - 1];
}
on("boot", () => {
    try {
        if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "owned", id: "evil", order: 59, head: "My terrible ideas", headIcon: "😈", visible: () => live() && running().length > 0,
            row: () => { const L = running(), w = L.find(id => S.runs[id].visit != null || S.runs[id].asks); return { icon: L.length === 1 ? SCHEMES[L[0]].emoji : "😈", color: "#4A148C", title: L.length === 1 ? SCHEMES[L[0]].name : `${L.length} terrible ideas`, sub: word(w || L[0]), badge: w ? 1 : 0 }; },
            render(el) {
                el.innerHTML = running().map(id => { const r = S.runs[id], X = SCHEMES[id]; return `<div class="ph-note"><b>${X.emoji} ${esc(X.name)}</b><div>${esc(word(id))}.</div><div>${r.till > 0 ? `${fmt(r.till)} coin${r.till === 1 ? "" : "s"} in the till` : "The till is empty"}</div><button class="ph-btn" data-ev="${id}">Put it on my Map</button></div>`; }).join("");
                el.onclick = e => { const b = e.target.closest && e.target.closest("[data-ev]"); if (b) try { ctx.pins.ping("midwood:evil_" + b.dataset.ev, { from: "phone" }); } catch (x) { /* no map */ } };
            } });
    } catch (e) { console.warn("[evil] phone", e); }
    // the court: these charges get their own lines, like robbery's
    import("../law/data.js").then(L => {
        const add = (list, rec) => { if (Array.isArray(list) && !list.some(d => d.key === rec.key)) list.splice(list.findIndex(d => d.key === "BANK HEIST") + 1, 0, rec); };
        for (const c of COURT) { add(L.CHARGE_DIALOGUE, { key: c.key, cop: c.cop, lulu: c.lulu }); add(L.CHARGE_DEFENSE, { key: c.key, arg: c.arg }); add(L.CHARGE_COURT, { key: c.key, prosecutor: c.prosecutor, judge: c.judge }); if (L.CHARGE_WEIGHT && L.CHARGE_WEIGHT[c.key] == null) L.CHARGE_WEIGHT[c.key] = c.weight; }
    }).catch(() => { /* no law */ });
});
/** A secretary who talks (features/secretary: leaky) says at the wrong desk what the boss does on Tuesdays: the file gets thicker, once a scheme. */
on("evil:dial", e => {
    const r = S.runs[e.id]; if (!r || r.leak || e.greed < 4) return; let m = null; try { m = ctx.secretary && ctx.secretary.on ? ctx.secretary.mine() : null; } catch (x) { /* nobody */ }
    if (!m || !(m.leak > 0.5) || roll() > 0.6) return;
    r.leak = 1; r.heat = Math.min(100, r.heat + 10); save(); log("leak", { id: e.id });
    try { ctx.phone.text({ from: `🗂️ ${m.name || "Your secretary"}`, emoji: "🗂️", color: "#6A4C93", thread: "evil:secretary", title: m.name || "Your secretary", need: true, msg: `Somebody very nice from ${SCHEMES[e.id].detective.of} called. We had a lovely talk! She asked what you do all day. I told her!` }); } catch (x) { /* */ }
});
/** 💻 What stays in her computer when she got away with it (features/computer › the small door to the raid; does nothing without it): sold or shut in time, once a scheme.
 *  Everybody got their money back = nothing to find. A court that has dealt with it = answered. */
const NOTE = { cure: "The real recipe: pickle juice", holes: "A map of the holes, with dates", loans: "Page nine, unglued", aunts: "The chart. It's a triangle", geese: "A list of the geese. One goose", cells: "A law, handwritten, still wet", balloons: "Two order books, one hedge", potatoes: "4,209 potatoes, by name", retreat: "31 sets of keys, in a list", faces: "Before and after. Mostly after" };
on("evil:end", e => {
    if (e.how !== "sold" && e.how !== "closed") return;
    const n = e.gross | 0; if (n < 150) return;
    try { ctx.computer?.evidence?.add({ what: NOTE[e.id], weight: n > 900 ? 3 : n > 400 ? 2 : 1, by: "evil", fed: /^WIRE FRAUD/.test(CHARGE[e.id]) }); } catch (x) { console.warn("[evil] evidence", x); }
});
on("law:verdict", e => { const L = Object.values(CHARGE); if (e && (e.fine > 0 || /jail|guilty|fine/i.test(e.verdict)) && !/not|innocent|dismiss/i.test(e.verdict) && (e.charges || []).some(c => L.includes(c))) try { ctx.computer?.evidence?.answered("evil"); } catch (x) { /* no computer */ } });
export { CHARGE };
