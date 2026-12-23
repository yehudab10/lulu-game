// features/jewels/bag.js — 📱 My stuff › My jewelry: what she owns, where each piece is right now, and the one thing worth doing on the street: take it all off and put it in her bag (a thief can't want what he can't see).
import { ctx, on, css } from "../../core/ctx.js";
import { S, on as live, owned, worn, wear, here } from "./store.js";
import { picture } from "./show.js";
import { NOTES } from "./box.js";
import { sfx } from "../interiors/fx.js";
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), GAP = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
css("jewels-bag", `.jw-list { display: grid; gap: 7px; } .jw-list > div { display: flex; align-items: center; gap: 10px; background: #fff; border-radius: 14px; padding: 6px 10px; } .jw-list img { width: 46px; height: 46px; object-fit: contain; flex: none; } .jw-list b { display: block; font-size: 14px; } .jw-list small { display: block; font-size: 12px; opacity: .75; line-height: 1.25; } .jw-bagbtn { width: 100%; min-height: 46px; border: 0; border-radius: 14px; margin: 0 0 9px; background: #0f3d33; color: #f0d070; font: 700 15px var(--font); cursor: pointer; }`);
function render(el) {
    const w = Object.values(worn()), l = owned().slice().sort((a, b) => (w.includes(b.id) - w.includes(a.id)) || b.price - a.price);
    el.innerHTML = (w.length ? `<button class="jw-bagbtn">Put it all in my bag</button>` : S.bag && Object.values(S.bag).some(here) ? `<button class="jw-bagbtn">Put it back on</button>` : "") + `<div class="jw-list">${l.map(p => `<div><img data-jwpic="${p.id}" alt="" src="${picture(p.id, u => { for (const i of document.querySelectorAll(`img[data-jwpic="${p.id}"]`)) i.src = u; }) || GAP}"><span><b>${esc(p.name)}</b><small>${w.includes(p.id) ? "On me." : here(p.id) ? "In the box." : ""} ${esc(NOTES.map(f => f(p.id)).filter(Boolean).join(" "))}</small></span></div>`).join("")}</div>`;
    const b = el.querySelector(".jw-bagbtn"); if (b) b.onclick = () => { sfx.clink(); if (Object.keys(worn()).length) { S.bag = worn(); wear({}, "bag"); } else { const o = S.bag; S.bag = null; wear(o, "bag"); } render(el); };
}
on("boot", () => { try { if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "owned", id: "jewels", order: 64, visible: () => live() && owned().length > 0, row: () => { const w = Object.values(worn()).length, gone = owned().filter(p => S.own[p.id].at === "gone").length; return { icon: "💎", color: "#0f3d33", title: "My jewelry", sub: gone ? "One of them is missing" : w ? `${w} on me now` : "All in the box" }; }, render }); } catch (e) { console.warn("[jewels] phone", e); } });
export const bagDebug = { render };
