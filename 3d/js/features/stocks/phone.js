// features/stocks/phone.js — 📱 💬 Messages › 📈 STOCKS (ONE pinned row: her holdings, today's change; no pop-ups, no
// nagging). Tap: the account she's in (practice / real), her holdings, every ticker with a drawn line (the last day),
// Buy 1 / Sell 1 — a FIRST press shows the price + the fee, the second does it — and "📞 Call Mendy" (the broker).
import { ctx, on, css } from "../../core/ctx.js";
import { LIST, BROKER, WHY, DEEP, BOOKS } from "./data.js";
import { ST, opinion } from "./broker.js";

css("stocks-phone", `
.sk-ph .sk-box { display:block; background:#FFFFFF; color:#263238; border-radius:14px; padding:8px 10px; margin-bottom:8px; box-shadow:0 1px 3px rgba(0,0,0,.14); font-size:13px; line-height:1.35; }
.sk-ph h4 { margin:0 0 4px; font-size:14px; }
.sk-row { display:flex; align-items:center; gap:6px; padding:4px 0; border-top:1px solid #ECEFF1; }
.sk-row:first-of-type { border-top:0; }
.sk-row .nm { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sk-row .px { font:700 13px ui-monospace,monospace; }
.sk-up { color:#2E7D32; } .sk-dn { color:#C62828; }
.sk-row > svg { flex:0 0 54px; }          /* (the chart only: the drawn star in front took its 54 px too, and the names stood in two columns) */
.sk-row > span:first-child { flex:0 0 22px; text-align:center; }
.sk-btns { display:flex; gap:6px; margin:9px 0 8px; }
.sk-btns .btn { flex:1; padding:6px 4px; font-size:12px; }
.sk-ph .sk-fine { display:block; font-size:11px; opacity:.7; }
.sk-say { font-style:italic; }
`);
const X = () => ctx.stocks;
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
const fmt = n => (Math.round(n * 100) / 100).toFixed(2);
const pct = c => `${c >= 0 ? "+" : "−"}${Math.abs(c * 100).toFixed(1)}%`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/** The pin's state: which ticker is open, a pending (first-pressed) order, Mendy's last line. */
export const PV = { open: null, pend: null, say: "" };

export function spark(t, w = 54, h = 18) {
    const pts = X().history(t, 36, 40 * 60000).map(p => p.price), lo = Math.min(...pts), hi = Math.max(...pts), k = hi - lo || 1;
    const d = pts.map((p, i) => `${(i / (pts.length - 1) * w).toFixed(1)},${(h - 1 - (p - lo) / k * (h - 2)).toFixed(1)}`).join(" ");
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline fill="none" stroke="${pts[pts.length - 1] >= pts[0] ? "#2E7D32" : "#C62828"}" stroke-width="1.6" points="${d}"/></svg>`;
}
function summary() {
    const a = X().accounts(), H = X().holdings(!a.real);
    if (!a.real && !a.practice) return null;
    const ch = H.cost ? H.value / H.cost - 1 : 0;
    return { n: H.rows.length, ch, practice: !a.real, H };
}
function render(el) {
    try { X().settle(); } catch (e) { /* */ }
    const S = X(), a = S.accounts(), op = S.open(), practice = a.real ? ST.practice && a.practice : true;
    let h = `<div class="sk-ph">`;
    h += `<div class="sk-box"><h4>${BROKER.emoji} ${esc(BROKER.name)}</h4><div class="sk-say">“${esc(PV.say || (op.open ? (a.real || a.practice ? opinion(LIST[new Date().getDate() % LIST.length].t) : BROKER.hello) : op.line))}”</div>
<div class="sk-btns"><button class="btn sk-call">📞 Call Mendy</button></div>
<span class="sk-fine">${op.open ? "🔔 The market is open" : "🔕 The market is closed"} · play money of made-up companies · ${esc(BROKER.notAdvice)}</span></div>`;
    if (a.real || a.practice) {
        const H = S.holdings(practice);
        h += `<div class="sk-box"><h4>${practice ? "📝 Practice account" : "🪙 My account"}${practice ? ` · ${fmt(H.cash)} practice coins` : ""}</h4>`;
        if (a.real && a.practice) h += `<div class="sk-btns"><button class="btn sk-sw">${practice ? "🪙 Show my real account" : "📝 Show my practice account"}</button></div>`;
        if (!H.rows.length) h += `<span class="sk-fine">Nothing yet. Tap a company below.</span>`;
        for (const r of H.rows) { const row = LIST.find(x => x.t === r.t), g = r.value - r.cost; h += `<div class="sk-row"><span>${row.mark}</span><span class="nm">${r.n} ${esc(row.short)}</span><span class="px ${g >= 0 ? "sk-up" : "sk-dn"}">${r.dead ? "💀 bust" : `${fmt(r.value)} (${g >= 0 ? "+" : "−"}${fmt(Math.abs(g))})`}</span></div>`; }
        h += `</div>`;
    }
    h += `<div class="sk-box"><h4>📊 Gelt Street · ${S.board().index.toFixed(0)}</h4>`;
    for (const r of LIST) {
        const q = S.quote(r.t);
        h += `<div class="sk-row sk-t" data-t="${r.t}"><span>${r.mark}</span><span class="nm"><b>${r.t}</b> ${esc(r.short)}</span>${spark(r.t)}<span class="px">${fmt(q.price)}</span><span class="px ${q.change >= 0 ? "sk-up" : "sk-dn"}">${pct(q.change)}</span></div>`;
        if (PV.open === r.t) {
            h += `<span class="sk-fine">${esc(r.what)} · Books: ${esc(BOOKS[r.books] || "")}${r.div ? ` · dividend ${(r.div * 100).toFixed(1)} % a year` : ""}${q.dead ? " · 💀 BANKRUPT — a new listing comes back later" : ""}</span>`;
            if (a.real || a.practice) {
                const lbl = (side, n) => { const p = PV.pend; if (p && p.t === r.t && p.side === side && p.n === n) return `✅ ${side === "buy" ? "Pay" : "Get"} ${p.paid}${p.practice ? " (practice)" : ""}?`; return `${side === "buy" ? "📈 Buy" : "📉 Sell"} ${n}`; };
                h += `<div class="sk-btns"><button class="btn sk-o" data-s="buy" data-n="1">${lbl("buy", 1)}</button><button class="btn sk-o" data-s="buy" data-n="10">${lbl("buy", 10)}</button><button class="btn sk-o" data-s="sell" data-n="1">${lbl("sell", 1)}</button></div>`;
            }
        }
    }
    h += `</div></div>`;
    el.innerHTML = h;
    el.querySelector(".sk-call").addEventListener("click", () => { try { ctx.phone.closePhone && ctx.phone.closePhone(); } catch (e) { /* */ } setTimeout(() => S.broker.phone(), 50); });
    const sw = el.querySelector(".sk-sw");
    if (sw) sw.addEventListener("click", () => { ST.practice = !practice; PV.pend = null; render(el); });
    for (const b of el.querySelectorAll(".sk-t")) b.addEventListener("click", () => { PV.open = PV.open === b.dataset.t ? null : b.dataset.t; PV.pend = null; render(el); });
    for (const b of el.querySelectorAll(".sk-o")) b.addEventListener("click", () => { press(PV.open, b.dataset.s, +b.dataset.n, practice); render(el); });
}
/** An order from the pin: the first press is a dry run (the price + the fee on the button), the second does it. */
export function press(t, side, n, practice) {
    const S = X(), fn = side === "buy" ? S.buy : S.sell, p = PV.pend;
    if (p && p.t === t && p.side === side && p.n === n) {
        PV.pend = null;
        const r = fn(t, n, { practice });
        PV.say = r.ok ? (side === "buy" ? `Done. ${n} ${t}. ${BROKER.notAdvice}` : `Sold. ${r.paid} back to you.`) : WHY[r.why] || WHY.closed;
        return r;
    }
    const d = fn(t, n, { practice, dry: true });
    if (!d.ok) { PV.pend = null; PV.say = WHY[d.why] || WHY.closed; return d; }
    PV.pend = { t, side, n, paid: d.paid, practice };
    const row = LIST.find(r => r.t === t);
    PV.say = (d.deep ? DEEP[side].replace(/\{s\}/g, row ? row.short : t) + " " : "") + `${side === "buy" ? "That's" : "You'd get"} ${d.paid}, my fee of ${d.fee} ${side === "buy" ? "included" : "taken"}. Press again if you're sure.`;
    return d;
}
const visible = () => !!(X() && X().on) && !dina();
on("phone:close", () => { PV.pend = null; PV.say = ""; });
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "stocks", order: 66, visible,
            row: () => {
                const s = summary();
                const sub = !s ? "" : s.n ? `${s.n} holding${s.n === 1 ? "" : "s"} · ${pct(s.ch)}${s.practice ? " · practice" : ""}` : `${s.practice ? "practice account" : "account open"} · nothing bought yet`;
                return { icon: "📈", color: "#1B5E20", title: s ? "Stocks" : "A piece of a company", sub: s ? sub : "Buy a share. Mendy Gelbart explains it.", badge: 0, none: !s };
            },
            render });
    } catch (e) { console.warn("[stocks] phone", e); }
});
export const phoneDebug = { PV, render, press };
