// features/shops/guide.js — 🛍️ WHERE TO SHOP: the Garage drawer's old 🛒 Shop button is now directions, not a store.
// A card lists every place and what it sells; "📍 Show me" marks it — the same quiet destination the day list and the
// friend finder use (a soft light column + one small HUD line, no pop-up): in the town that has it, over its door; on the
// highway (or leaving home), over the next exit into a town that has it; at home, over her garage door. It clears when
// she gets there. Kept across runs until she arrives or picks another.
import { ctx, on, css, setState } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { startRun } from "../../core/driving.js";
import { glyph } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { shopTabs } from "../garage/shop.js";
import { PLACES } from "./data.js";
import { icon } from "../../core/icons.js";

const GS = store("shops", { dest: null, marks: 0 });

css("shops-guide", `
.sg { text-align: left; }
.sg h2 { margin: 0 0 4px !important; display: flex; align-items: center; gap: 8px; }
.sg h2 .ic { width: 1.05em; height: 1.05em; }
.sg-sub { font-size: 14px; opacity: .75; margin: 0 0 10px; }
/* lookpass4: a calm list, not a wall of pink — each place a white row: its drawn picture on a tinted tile, its name, ONE
   short line (where it is); what it sells + the street show on the row in focus only; the marked one wears a small pill */
.card.sg-card .menu { display: grid; gap: 8px; }
.card.sg-card .menu .btn.sg-row { width: 100%; min-height: 62px; justify-content: flex-start; text-align: left; gap: 12px; padding: 8px 14px 8px 8px; border-radius: 18px;
  background: #fff; color: var(--ink); font-size: 16px; box-shadow: 0 3px 0 rgba(43, 27, 46, .12), inset 0 0 0 1.5px rgba(43, 27, 46, .06);
  animation: sgIn .2s cubic-bezier(.2, .8, .2, 1) both; transition: transform .1s cubic-bezier(.2, .8, .2, 1); }
.card.sg-card .menu .btn.sg-row:nth-child(2) { animation-delay: 25ms; } .card.sg-card .menu .btn.sg-row:nth-child(3) { animation-delay: 50ms; }
.card.sg-card .menu .btn.sg-row:nth-child(n+4) { animation-delay: 75ms; }
@keyframes sgIn { from { opacity: 0; transform: translateY(8px) scale(.97); } to { opacity: 1; transform: none; } }
.card.sg-card .menu .btn.sg-row:active { transform: scale(.97); }
.card.sg-card .menu .btn.sg-row.focus { box-shadow: var(--ring), 0 3px 0 rgba(43, 27, 46, .12); transform: none; }
.sg-ic { flex: none; width: 46px; height: 46px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; background: var(--sgc, #FFE1EE);
  box-shadow: inset 0 -3px 0 rgba(43, 27, 46, .1); }
.sg-ic .ic { width: 30px; height: 30px; }
.sg-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.sg-tx b { font-size: 16px; line-height: 1.15; }
.sg-tx small { font-weight: 600; font-size: 12.5px; color: #6d5a70; line-height: 1.3; }
.sg-more { display: none; } .btn.sg-row.focus .sg-more { display: block; } .btn.sg-row.focus .sg-short { display: none; }
.sg-pin { flex: none; display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px 3px 6px; border-radius: 999px; background: var(--pink, #FF4F9A); color: #fff; font-size: 12px; font-weight: 800; }
.sg-pin .ic { width: 16px; height: 16px; }
.card.sg-card .menu .btn.sg-row.sg-on { box-shadow: 0 3px 0 rgba(43, 27, 46, .12), inset 0 0 0 2px var(--pink, #FF4F9A); }
.card.sg-card .menu .btn.sg-row.sg-on.focus { box-shadow: var(--ring), 0 3px 0 rgba(43, 27, 46, .12); }
.card.sg-card .menu .btn.sg-play { width: 100%; }
body.title-mode .card.sg-card { width: min(760px, 100%); }
body.title-mode.title-mode .screen:has(> .card.sg-card) { justify-content: center; padding-left: max(16px, env(safe-area-inset-left)); }
@media (max-height: 520px) { .card.sg-card .menu { grid-template-columns: 1fr 1fr; }
  /* PLAY + Done side by side, pinned to the card's foot (never below the fold): the last row of the grid, sticky */
  .card.sg-card .menu .btn:not(.sg-row) { grid-column: auto; width: 100%; min-height: 46px; position: sticky; bottom: 0; z-index: 2; box-shadow: 0 -8px 12px var(--cream), 0 4px 0 rgba(43, 27, 46, .12); }
  .card.sg-card .menu .btn:not(.sg-row):only-of-type, .card.sg-card .menu .btn:not(.sg-row):last-child:nth-child(odd) { grid-column: 1 / -1; }
  .sg-more { display: none !important; } .btn.sg-row.focus .sg-short { display: block; }
  .card.sg-card .menu .btn.sg-row { min-height: 54px; } .sg-ic { width: 40px; height: 40px; } .sg-ic .ic { width: 26px; height: 26px; } .sg-sub { margin-bottom: 6px; font-size: 13px; } }
/* (a short phone upright: nothing said there was a way out further down) */
@media (max-height: 760px) and (max-width: 600px) { .card.sg-card .menu .btn:not(.sg-row):not(.sg-play) { position: sticky; bottom: 0; z-index: 2; min-height: 46px; box-shadow: 0 4px 0 #D9D0CC, 0 26px 0 10px var(--cream), 0 -12px 12px 6px var(--cream); }
  .btn.sg-row:has(.sg-pin) { flex-wrap: wrap; } .btn.sg-row .sg-tx { flex-basis: 60%; } .btn.sg-row .sg-pin { margin-left: 58px; } }
@media (prefers-reduced-motion: reduce) { .card.sg-card .menu .btn.sg-row { animation: none; transition: none; } }
body.tv .card.sg-card .menu .btn.sg-row { font-size: 24px; padding: 14px 22px 14px 14px; } body.tv .sg-tx b { font-size: 24px; } body.tv .sg-tx small { font-size: 18px; }
body.tv .sg-ic { width: 66px; height: 66px; } body.tv .sg-ic .ic { width: 44px; height: 44px; }
/* (a phone on its side: the left HUD stack is short on room — the 🛍️ line drops its second line) */
@media (max-height: 460px) { .day-chip.shops-dest small { display: none; } .day-chip.shops-dest { padding: 4px 10px; font-size: 13px; } }
`);

/** The places, as rows (what's built today + the old counter for whatever hasn't moved into the world yet). */
export function places() {
    const rows = PLACES.map(p => ({ id: p.id, icon: p.icon, name: p.name, sells: p.sells,
        where: p.home ? "at home — ✋ by the garage door" : Object.entries(p.towns || {}).map(([t, w]) => `${t === "lakewood" ? "Lakewood" : "Midwood"}: ${w}`).join(" · "),
        short: p.home ? "At home" : Object.keys(p.towns || {}).map(t => (t === "lakewood" ? "Lakewood" : "Midwood")).sort().reverse().join(" · ") }));
    const left = shopTabs();
    // (the old counter is a menu screen of its own: only from the title — opening it mid-run would end the run)
    if (left.length && ctx.state === "title") rows.push({ id: "counter", icon: "🛒", name: "The old shop counter", counter: true,
        sells: left.map(t => (t === "items" ? "🚀 items (missiles, pepper spray, shields, Distracted Mode)" : t === "bling" ? "✨ bling (horns + car decorations)" : "🚗 cars")).join(" · "),
        where: "moving into town soon — still open from here" });
    return rows;
}

const ICON = { dealer: "car", makolet: "cart", black: "rocket", bling: "sparkle", clothes: "dress", garage: "garage", counter: "store" };
const TINT = ["#FFE1EE", "#DCECFF", "#FFF1C7", "#DCF5E2", "#ECE3FF"];
/** Open the 🛍️ Where to shop card (from the title's Garage drawer, the pause menu, the phone). back() when it closes. */
export function openGuide(back = null) {
    const rows = places();
    const close = () => { H.hideScreen(); if (back) back(); };
    const buttons = rows.map((r, k) => ({
        label: `<span class="sg-ic" style="--sgc:${TINT[k % TINT.length]}">${icon(ICON[r.id] || "store")}</span><span class="sg-tx"><b>${r.name}</b>`
            + `<small class="sg-short">${r.short || r.where}</small><small class="sg-more">${r.sells}<br>${r.where}</small></span>`
            + (GS.dest === r.id ? `<span class="sg-pin">${icon("pin")}Marked</span>` : ""),
        cls: "sg-row" + (GS.dest === r.id ? " sg-on" : ""),
        action: () => {
            if (r.counter) { setState("shop", { tab: shopTabs()[0] }); return; }
            setDest(r.id);
            A.sfxMove && A.sfxMove();
            openGuide(back);
        },
    }));
    if (ctx.state === "title") buttons.push({ label: `▶ <b>PLAY</b>`, cls: "sg-play", action: () => { H.hideScreen(); startRun({ mode: "cruise" }); } });
    buttons.push({ label: `Done ${glyph("back")}`, cls: "alt", action: close });
    const html = `<div class="sg"><h2>${icon("bag")} Where to shop</h2><p class="sg-sub">${glyph("confirm")} a place to mark it. Follow the light.</p></div>`;
    H.showScreen(html, buttons, { onBack: close, cls: "sg-card", focus: Math.max(0, rows.findIndex(r => r.id === GS.dest)) });
    return true;
}

const nameOf = id => (PLACES.find(p => p.id === id) || {}).name || id;
/** Mark a place (id from PLACES) — or null to clear. (ci/hud, 2026-11-27: the mark IS features/pins' 📍 ping now — one
 *  destination system: the beam, one edge pointer, the objective line's lowest slot; it picks this town's shop of that
 *  kind, else the next town's along the road.) */
export function setDest(id) {
    const P = ctx.pins;
    GS.dest = id && PLACES.some(p => p.id === id) ? id : null;
    if (GS.dest) { GS.marks++; if (!P || !P.pingKind(GS.dest, { from: "shops" })) GS.dest = null; }
    else if (P && P.from === "shops") P.clear();
    saveSoon();
    return GS.dest;
}
export const dest = () => GS.dest;
/** Where the marked place is from here (features/pins › target): { kind, x, z, d, label } | null. */
export function target() { return GS.dest && ctx.pins ? ctx.pins.target() : null; }
// (the mark lives as long as its ping: arrived, cleared or replaced by another ping → done)
on("pins:clear", () => { if (GS.dest) { GS.dest = null; saveSoon(); } });
on("pins:ping", e => { if (GS.dest && e && e.from !== "shops") { GS.dest = null; saveSoon(); } });

export const guideDebug = { GS, target, places, setDest };
