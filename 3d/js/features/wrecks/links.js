// features/wrecks/links.js — 🔗 the rest of her world: one row under 🔑 My stuff while she has a wreck. (Who has heard of it: connect/tales.js, connect/leads.js.)
import { ctx, on } from "../../core/ctx.js";
import { S, live, fmt } from "./state.js";
import * as R from "./rules.js";
import { left } from "./engine.js";
import { JOBS, ALWAYS } from "./data.js";

const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const word = r => { const L = left(r); return L.length ? `Still to do: ${L.slice(0, 2).map(j => (JOBS[j] || ALWAYS[j]).name.toLowerCase()).join(", ")}${L.length > 2 ? "…" : ""}` : "Ready for an open house"; };
on("boot", () => {
    try {
        if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "owned", id: "wrecks", order: 21, visible: () => live() && Object.keys(S.mine).length > 0,
            row: () => { const L = Object.values(S.mine); return { icon: "🏚️", color: "#6D4C41", title: L.length > 1 ? `${L.length} houses, mostly` : L[0].address, sub: word(L[0]) }; },
            render(el) {
                el.innerHTML = Object.values(S.mine).map(r => `<div class="ph-note"><b>🏚️ ${esc(r.address)}</b><div>${esc(word(r))}.</div><div>${fmt(r.ask)} for the house, ${fmt(r.spent)} into it so far</div><button class="ph-btn" data-wr="${esc(r.id)}">Put it on my Map</button></div>`).join("");
                el.onclick = e => { const b = e.target.closest && e.target.closest("[data-wr]"); if (!b) return; const L = Object.values(S.mine), t = S.mine[b.dataset.wr].town, i = L.filter(w => w.town === t).findIndex(w => w.id === b.dataset.wr); try { ctx.pins.ping(`${t}:mywreck${i || ""}`, { from: "phone" }); } catch (x) { /* no map */ } };
            } });
    } catch (e) { console.warn("[wrecks] phone", e); }
});
/** Somebody told her where it is (connect/leads.js): it's on her Map now. */
on("talk:lead", e => { if (e && e.id === "wreck") try { ctx.wrecks.hear(false); } catch (x) { /* */ } });
void R;
