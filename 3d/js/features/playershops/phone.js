// features/playershops/phone.js — 📱 My stuff › HER SHOP(S) (ci/polish-connect part 9): how full the shelves are, what is in the back, the
// rent, and the way there. She could own a shop for a week and find it nowhere on her phone but as a pin.
import { ctx, on } from "../../core/ctx.js";
import { S, mine, leaseDay } from "./index.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const n1 = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const boxes = n => `${n} box${n === 1 ? "" : "es"}`;
/** What's going on in shop `s`, the most pressing first: [{ t, need? }]. Never empty. */
export function news(s) {
    const L = [], shelf = (s.shelf || []).filter(Boolean).length, all = (s.shelf || []).length, back = (s.stock || []).length;
    if (s.how === "lease" && s.missed > 0) L.push({ t: `Mr. Gelbfish is waiting for the rent: ${leaseDay(s.town + ":" + s.town).n} coins.`, need: true });
    L.push(shelf ? { t: `${shelf} of ${all} spots on the shelves are full.` } : { t: back ? "The shelves are empty. There's stock in the back." : "The shelves are empty.", need: true });
    if (back) L.push({ t: `${boxes(back)} in the back room.` });
    if (S.car.length) L.push({ t: `${boxes(S.car.length)} still in your car.` });
    if (s.thumbs) L.push({ t: `${n1(s.thumbs, "neighbor")} liked it.` });
    return L;
}
function row() {
    const L = mine().map(s => ({ s, n: news(s) })), need = L.filter(x => x.n[0].need), top = need[0] || L[0];
    return { icon: "🏪", color: "#EF6C00", title: L.length === 1 ? top.s.name || "My shop" : `My shops (${L.length})`, badge: need.length || 0, sub: L.length === 1 ? top.n[0].t : `${top.s.name}: ${top.n[0].t}` };
}
function render(el, api) {
    el.innerHTML = mine().map(s => { const n = news(s); return `<div class="re-card${n.some(x => x.need) ? " need" : ""}"><b>${esc(s.name || "My shop")}</b><small>${esc(s.address || "")}${s.how === "lease" ? " (rented)" : ""}</small>
        <ul>${n.map(x => `<li${x.need ? ' class="need"' : ""}>${esc(x.t)}</li>`).join("")}</ul><div class="re-acts"><button class="btn primary" data-way="${esc(s.id)}">Show me the way</button></div></div>`; }).join("")
        + `<p class="lp-fine">Stock comes from the Wholesale Depot at a rest area. Orders are in Jobs.</p>`;
    el.querySelectorAll("[data-way]").forEach(b => b.addEventListener("click", () => { if (ctx.pins && ctx.pins.ping("pshop:" + b.dataset.way)) api.close(); }));
}
on("boot", () => {
    try { if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "owned", id: "myshops", order: 51, head: "My shop", headIcon: "🏪", visible: () => mine().some(s => !s.pending), row, render }); } catch (e) { console.warn("[playershops] phone", e); }
});
