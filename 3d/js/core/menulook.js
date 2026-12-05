// core/menulook.js — THE BIG MENUS AS A GAME UI (ci/phoneui step 2, 2026-12-05; golden rule 12). Presentation only, on top of
// style3d.css: the title's drawers (🚗 Garage · 📒 Scrapbook · ⚙️ More) are picture cards, not plain rows — each item a
// tinted icon tile + its name + one short line (one column: the D-pad order is unchanged); a press squashes,
// the cards ease in one after another (≤ 200 ms, off under prefers-reduced-motion). Same buttons, same order, same focus.
import { css } from "./ctx.js";

css("menulook", `
/* (one column, as before — the D-pad order stays exactly the same; a phone on its side keeps its two across) */
.tsub-list { gap: 10px; }
.tsub-list > .btn.row { gap: 12px; min-height: 70px; padding: 10px 14px 10px 10px; border-radius: 20px;
  animation: mlIn .2s cubic-bezier(.2, .8, .2, 1) both; transition: transform .1s cubic-bezier(.2, .8, .2, 1); }
.tsub-list > .btn.row:nth-child(2) { animation-delay: 25ms; } .tsub-list > .btn.row:nth-child(3) { animation-delay: 50ms; }
.tsub-list > .btn.row:nth-child(4) { animation-delay: 75ms; } .tsub-list > .btn.row:nth-child(n+5) { animation-delay: 100ms; }
@keyframes mlIn { from { opacity: 0; transform: translateY(8px) scale(.96); } to { opacity: 1; transform: none; } }
.tsub-list > .btn.row:active { transform: scale(.97); }
.tsub-list > .btn.row .t-ic { flex: none; width: 50px; height: 50px; border-radius: 16px; display: inline-flex; align-items: center; justify-content: center; font-size: 28px;
  background: var(--ml, #ffe1ee); box-shadow: inset 0 -3px 0 rgba(43, 27, 46, .1); }
.tsub-list > .btn.row .t-ic .ic { width: 32px; height: 32px; }
.tsub-list > .btn.row:nth-child(5n+1) { --ml: #ffe1ee; } .tsub-list > .btn.row:nth-child(5n+2) { --ml: #dcecff; }
.tsub-list > .btn.row:nth-child(5n+3) { --ml: #fff1c7; } .tsub-list > .btn.row:nth-child(5n+4) { --ml: #dcf5e2; } .tsub-list > .btn.row:nth-child(5n) { --ml: #ece3ff; }
.tsub-list > .btn.row .t-l { font-size: 17px; line-height: 1.15; }
.tsub-list > .btn.row .t-s { font-size: 12.5px; line-height: 1.25; }
.tsub-tab { min-height: 44px; }
@media (max-height: 520px) {
  .tsub-list > .btn.row { min-height: 54px; padding: 6px 10px 6px 6px; gap: 8px; border-radius: 16px; }
  .tsub-list > .btn.row .t-ic { width: 40px; height: 40px; border-radius: 12px; font-size: 22px; } .tsub-list > .btn.row .t-ic .ic { width: 26px; height: 26px; }
  .tsub-list > .btn.row .t-l { font-size: 15px; } .tsub-list > .btn.row .t-s { font-size: 11px; }
}
body.tv .tsub-list { gap: 14px; } body.tv .tsub-list > .btn.row { min-height: 96px; }
body.tv .tsub-list > .btn.row .t-ic { width: 66px; height: 66px; border-radius: 20px; } body.tv .tsub-list > .btn.row .t-ic .ic { width: 44px; height: 44px; }
/* 🚗 her car on its card: the drawn car in her paint on a tile of its light colour */
.tsub-list > .btn.row .t-ic.t-pic { background: color-mix(in srgb, var(--p, #ffe1ee) 45%, #fff); }
.t-car { display: inline-flex; animation: mlCar 2.6s ease-in-out infinite; } .tsub-list > .btn.row .t-car .ic { width: 40px; height: 40px; }
@keyframes mlCar { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2px) rotate(-2deg); } }
/* 🛍️ the next car: the coins as a chip over a proper bar */
.tsub-list .gx-next { align-items: stretch; gap: 5px; margin-top: 2px; }
.tsub-list .gx-nbar { height: 12px; box-shadow: inset 0 2px 3px rgba(43, 27, 46, .18); }
.tsub-list .gx-nbar i { box-shadow: inset 0 -3px 0 rgba(0, 0, 0, .15), inset 0 2px 0 rgba(255, 255, 255, .35); }
/* ⚙️ Settings: an ON / OFF value is a switch (the word is still there, hidden) */
.btn.setting b.set-sw { flex: none; max-width: none; min-width: 46px; width: 46px; height: 28px; padding: 0; border-radius: 999px; background: #d9cfd8; position: relative; font-size: 0 !important; color: transparent;
  overflow: hidden; box-shadow: inset 0 2px 3px rgba(43, 27, 46, .18); transition: background .14s; }
.btn.setting b.set-sw::after { content: ""; position: absolute; top: 4px; left: 4px; width: 20px; height: 20px; border-radius: 50%; background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .3); transition: transform .14s cubic-bezier(.2, .8, .2, 1); }
.btn.setting b.set-sw.on { background: #43c463; } .btn.setting b.set-sw.on::after { transform: translateX(18px); }
.btn.setting { transition: transform .1s; } .btn.setting:active { transform: scale(.97); }
body.tv .btn.setting b.set-sw { min-width: 60px; width: 60px; height: 34px; } body.tv .btn.setting b.set-sw::after { width: 26px; height: 26px; } body.tv .btn.setting b.set-sw.on::after { transform: translateX(26px); }
@media (prefers-reduced-motion: reduce) { .btn.setting b.set-sw, .btn.setting b.set-sw::after, .btn.setting { transition: none; } .btn.setting:active { transform: none; } }
@media (prefers-reduced-motion: reduce) { .t-car { animation: none; } }
@media (prefers-reduced-motion: reduce) { .tsub-list > .btn.row { animation: none; transition: none; } .tsub-list > .btn.row:active { transform: none; } }
`);
