// features/computer/raidpage.js — 🧹 BEFORE THEY COME: the one page about the raid on her computer (its tile is there only while somebody is asking about her). What the
// computer remembers, as notes that fade; wipe it (something may hide); an old Latke or a babka box on the desk. Getzel and the lawyer are where they are: he on Kings Hwy, the lawyer at the door.
import { css } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { ui } from "../../core/uisfx.js";
import * as UI from "../apps/ui.js";
import { add } from "./programs.js";
import { CS } from "./screen.js";
import { RW } from "./raidwords.js";
import { P, E, live, redesk } from "./raid.js";
import { SV } from "./state.js";

const esc = UI.esc, S = { say: "", bad: false, n: 0 };
css("raidpage", `
.rd-notes { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; padding: 4px 2px 6px; }
.rd-note { position: relative; min-height: 74px; padding: 14px 12px 22px; box-sizing: border-box; border-radius: 3px 3px 14px 3px; background: linear-gradient(170deg, #FFF9C4, #FFEB8A); color: #4E342E; font-weight: 700; font-size: 14.5px; line-height: 1.22;
  box-shadow: 0 3px 0 rgba(120, 80, 0, .18), 0 6px 14px rgba(80, 50, 0, .12); transform: rotate(var(--r, -1deg)); animation: rdIn .32s cubic-bezier(.2, .9, .2, 1.3) both; animation-delay: calc(var(--i, 0) * 45ms); }
.rd-note.hid { background: linear-gradient(170deg, #FFCDD2, #EF9A9A); } .rd-note i { position: absolute; left: 12px; bottom: 9px; display: flex; gap: 3px; } .rd-note i b { width: 7px; height: 7px; border-radius: 50%; background: #C62828; }
@keyframes rdIn { from { opacity: 0; transform: rotate(var(--r, -1deg)) translateY(-10px) scale(1.06); } }
.rd-van { display: flex; align-items: center; gap: 14px; padding: 10px 14px; border-radius: 18px; background: #E8F0EA; color: #1B5E20; font-weight: 700; } .rd-van svg { flex: none; width: 92px; height: 56px; }
.rd-van.s3 { background: #FFF3E0; color: #8A3B00; }
.rd-say { margin: 2px 4px; font-weight: 700; font-size: 16px; line-height: 1.3; color: #2E7D32; animation: rdIn .3s both; } .rd-say.bad { color: #B71C1C; }
@media (prefers-reduced-motion: reduce) { .rd-note, .rd-say { animation: none; } }
`);
const VAN = `<svg viewBox="0 0 92 56" aria-hidden="true"><path d="M4 14q0-5 5-5h50q3 0 5 3l12 15q8 1 9 7v8q0 3-3 3H7q-3 0-3-3z" fill="#FBFAF6" stroke="#2b1b2e" stroke-width="2.4" stroke-linejoin="round"/><path d="M61 14l11 13H57V14z" fill="#9CCDE8" stroke="#2b1b2e" stroke-width="2"/><path d="M20 36V26m0 0q-6-1-6-8l3 3 3-4 3 4 3-3q0 7-6 8" fill="#E91E63" stroke="#2b1b2e" stroke-width="1.6"/><path d="M33 22h17M33 29h12" stroke="#1B5E20" stroke-width="3.4" stroke-linecap="round"/><circle cx="21" cy="46" r="7" fill="#37323F" stroke="#2b1b2e" stroke-width="2"/><circle cx="67" cy="46" r="7" fill="#37323F" stroke="#2b1b2e" stroke-width="2"/><circle cx="21" cy="46" r="2.6" fill="#D7D2DC"/><circle cx="67" cy="46" r="2.6" fill="#D7D2DC"/></svg>`;
const kindOf = () => (SV.desk !== "l14" ? "latke" : "babka");
/** Only at a computer of her own: her desk, her bag. */
export const show = () => live() && P.stage > 0 && !!CS.m;
export function wipe() { const r = E.wipe(P); saveSoon(); S.n++; S.bad = !r.ok; S.say = r.ok ? RW.wiped[S.n % RW.wiped.length] : RW.hid(r.what); ui(r.ok ? "open" : "back"); return r; }
export function decoy(on = true) { E.decoy(P, on ? kindOf() : ""); saveSoon(); S.say = ""; ui("pick"); return P.decoy; }
add({ id: "raid", show, title: () => RW.page, tile: () => ({ icon: "warn", color: "#C62828", title: RW.page, small: RW.tileSmall[P.stage] || "" }),
    stop() { S.say = ""; if (P.decoy !== S.was) setTimeout(redesk, 60); S.was = P.decoy; },
    render(el, api) {
        S.was = S.was == null ? "" : S.was; const L = P.items.map(i => ({ i, w: E.weigh(P, i) })).filter(x => x.w > 0.3).sort((a, b) => b.w - a.w), k = kindOf(), row = (what, ic, c, t, s) => `<button class="btn lp-row pa-row" data-wide="1" data-raid="${what}">${UI.tile(ic, c, what)}<span class="lp-tx"><b>${t}</b><small>${s}</small></span></button>`;
        el.innerHTML = `<div class="pa"><div class="rd-van s${P.stage}">${VAN}<span>${RW.tileSmall[P.stage]}</span></div>${S.say ? `<p class="rd-say${S.bad ? " bad" : ""}">${esc(S.say)}</p>` : ""}<p class="pa-sec">${RW.keeps}</p>` +
            (L.length ? `<div class="rd-notes">${L.map((x, n) => `<div class="rd-note${x.i.hid ? " hid" : ""}" style="--r:${(n * 37 % 5) - 2}deg;--i:${n}">${esc(x.i.what)}<i>${"<b></b>".repeat(Math.max(1, Math.min(8, Math.round(x.w))))}</i></div>`).join("")}</div>` : `<p class="lp-note">${RW.clean}</p>`) +
            (L.length ? row("wipe", "broom", "#2F7D4A", RW.wipe, RW.wipeSub[Math.min(P.wiped, RW.wipeSub.length - 1)]) : "") +
            (P.held ? "" : P.decoy ? row("undecoy", "swap", "#5C6BC0", RW.decoy.off, RW.decoy.on[P.decoy]) : row("decoy", "box", "#E8833A", RW.decoy[k][0], RW.decoy[k][1])) + `<p class="lp-note">${RW.getzel} ${RW.lawyer}</p></div>`;
        el.firstChild.addEventListener("click", e => { const b = e.target.closest("[data-raid]"); if (!b) return; const w = b.dataset.raid; if (w === "wipe") wipe(); else decoy(w === "decoy"); api.refresh(); api.focus(`[data-raid="${w === "decoy" ? "undecoy" : w === "undecoy" ? "decoy" : "wipe"}"]`); });
    } });
export { S as pageState };
