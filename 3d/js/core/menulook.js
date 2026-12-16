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

// ── lookpass4 (2026-12-16): SETTINGS never cut a value ("AUTO · ME…", "NORM…" on a small phone on its side): two columns
//    there, the value chip whole and the row's name wrapping instead; the section names readable. PAUSE: a dimmed world
//    behind it, a real title, every button a full thumb target (≥ 44 px), the tools with their drawn icon on a tile. ──
css("menulook-lp4", `
.btn.setting b:not(.set-sw) { max-width: none; flex: none; overflow: visible; text-overflow: clip; }
.btn.setting > span { min-width: 0; overflow-wrap: anywhere; }
.settings .set-h { opacity: .72; font-size: 12px; }
@media (max-height: 520px) and (min-aspect-ratio: 1/1) and (max-width: 760px) { .settings { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

.screen:has(> #screenCard.pause-card) { background: radial-gradient(ellipse at 50% 50%, rgba(43, 27, 46, .22), rgba(43, 27, 46, .58)); }
#screenCard.pause-card { animation: pmIn .22s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes pmIn { from { opacity: 0; transform: translateY(10px) scale(.96); } to { opacity: 1; transform: none; } }
#screenCard.pause-card .pause-menu h2 { font-size: 28px; margin: 0 0 12px; letter-spacing: .01em; display: flex; align-items: center; justify-content: center; gap: 10px; }
#screenCard.pause-card .pause-menu h2::before { content: ""; width: 26px; height: 26px; border-radius: 8px; flex: none;
  background: linear-gradient(90deg, transparent 6px, #fff 6px 10px, transparent 10px 16px, #fff 16px 20px, transparent 20px) center / 26px 14px no-repeat, var(--pink, #FF4F9A);
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, .15); }
#screenCard.pause-card .pm-main .btn { min-height: 54px; font-size: 19px; }
#screenCard.pause-card .pm-tools { gap: 10px; }
#screenCard.pause-card .pm-tools .btn { min-height: 52px; font-size: 15px; justify-content: flex-start; padding: 6px 10px; gap: 8px; text-align: left; line-height: 1.15; }
#screenCard.pause-card .pm-tools .btn .ie { flex: none; width: 34px; height: 34px; border-radius: 11px; display: inline-flex; align-items: center; justify-content: center; background: var(--pmc, #FFE1EE); box-shadow: inset 0 -2px 0 rgba(43, 27, 46, .1); }
#screenCard.pause-card .pm-tools .btn .ie .ic { width: 22px; height: 22px; }
#screenCard.pause-card .pm-tools .btn:nth-child(5n+2) { --pmc: #DCECFF; } #screenCard.pause-card .pm-tools .btn:nth-child(5n+3) { --pmc: #FFF1C7; }
#screenCard.pause-card .pm-tools .btn:nth-child(5n+4) { --pmc: #DCF5E2; } #screenCard.pause-card .pm-tools .btn:nth-child(5n) { --pmc: #ECE3FF; }
#screenCard.pause-card .pm-tools .btn:active, #screenCard.pause-card .pm-main .btn:active { transform: scale(.97); }
#screenCard.pause-card .pm-exit .btn { min-height: 46px; font-size: 15px; }
@media (max-height: 520px) and (min-aspect-ratio: 1/1) {
  #screenCard.pause-card .pause-menu h2 { font-size: 22px; margin: 0 0 8px; } #screenCard.pause-card .pause-menu h2::before { width: 22px; height: 22px; background-size: 22px 12px; }
  #screenCard.pause-card .pm-main .btn { min-height: 46px; font-size: 17px; }
  #screenCard.pause-card .pm-tools { gap: 6px; } #screenCard.pause-card .pm-tools .btn { min-height: 44px; font-size: 14px; padding: 4px 8px; }
  #screenCard.pause-card .pm-tools .btn .ie { width: 28px; height: 28px; border-radius: 9px; } #screenCard.pause-card .pm-tools .btn .ie .ic { width: 18px; height: 18px; }
  #screenCard.pause-card .pm-exit .btn { min-height: 44px; font-size: 14px; }
}
@media (prefers-reduced-motion: reduce) { #screenCard.pause-card { animation: none; } }
/* ‹ Back: a drawn chevron at the label's weight (the old ⬅ was swapped for a drawn one; "‹" read thin) */
.btn > .ic.ic-back:first-child { width: 1.2em; height: 1.2em; margin-right: -2px; flex: none; }
.btn > .ic.ic-back:first-child .n { stroke: currentColor; }
`);
