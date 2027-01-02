// features/shops/card.js — THE BUY CARD every shop place uses (features/decor's picker, generalised): a compact strip
// of tiles at the bottom of the screen — the shelf / the car / the counter stays visible above it (the caller's camera
// frames it). Moving over a tile focuses it (onFocus: preview it in the world); a press on something free (yours, an
// action) does it; on something for sale the FIRST press asks "Buy · 120 💰?" and the SECOND buys — no accidental buys
// on a phone. Can't go below zero (the buy fails, the tile shakes, the line says how much more). One must-see toast per
// buy. ○ / B / Esc / Done closes it. Controller, keyboard, touch (portrait + landscape) and TV: decor's card styles
// (`decor-card` / `dp-*`) + a few of our own.
//
// openCard(spec): spec = {
//   title (html), head?() → html above the tiles (repainted on every focus / buy — the stats of a car),
//   tiles: [{ id, icon, name, desc?() | desc, price?, state?() → "placed" | "owned" | "buy" | "none",
//             tag?() → string (instead of the price / state chip), act?() (free press), buy?() → { ok, why } }],
//   filters?: [{ id, label }] + a tile's kinds: [filter ids]: a row of chips above the tiles (L1 / R1 too; on a phone seven at a time and "More ›"); the first is the one it opens with and shows every tile (ci/outfits)
//   focus: tile id, onFocus?(id), buttons?: [{ id, label() | label, visible?() , action() }], onClose?(), cls? (extra class on the card) }
import { parse as parseLine } from "../../core/showit.js";
import { ctx, css } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { canPay } from "../garage/buy.js";
import { glyph, rumble } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import * as S from "../garage/sound.js";
import { icon } from "../../core/icons.js";
import { thumbUrl } from "../../core/thumbs.js";

css("shops-card", `
.card.decor-card.shops-card { width: min(820px, 100%); max-height: 66vh; overflow-y: auto; padding: 10px 14px 8px; }
.shops-card .dp-row { grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 6px; }
.shops-card .dp-opt { min-height: 74px; padding: 6px 4px 5px; }
.shops-card .dp-opt i { font-size: 24px; }
.shops-card .dp-desc { margin: 6px 2px 2px; }
.card.decor-card.shops-card .menu { flex-direction: row; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
/* (a shop's card: BUY IT across, the rest side by side under it; on its side, all in one row — three full-width buttons ran off the bottom) */
.card.decor-card.shops-card .menu:has([data-spbtn="lift"]) .btn { flex: 1 1 40%; min-width: 0; width: auto; max-width: none; margin: 0; }
.card.decor-card.shops-card .menu:has([data-spbtn="lift"]) .btn[data-spbtn="buy"] { flex-basis: 100%; }
@media (min-width: 561px) { .card.decor-card.shops-card .menu:has([data-spbtn="lift"]) { flex-wrap: nowrap; }
  .card.decor-card.shops-card .menu:has([data-spbtn="lift"]) .btn, .card.decor-card.shops-card .menu:has([data-spbtn="lift"]) .btn[data-spbtn="buy"] { flex: 1 1 0; } }
/* (a short phone upright: two buttons share a row at the card's foot; Done was off it) */
@media (max-height: 760px) and (max-width: 560px) { .card.decor-card.shops-card { max-height: 78vh; } .card.decor-card.shops-card .menu:not(:has([data-spbtn="lift"])) { flex-wrap: nowrap; position: sticky; bottom: -6px; z-index: 3; } .card.decor-card.shops-card .menu:not(:has([data-spbtn="lift"])) .btn { flex: 1 1 0; min-width: 0; width: auto; padding: 9px 8px; font-size: 14.5px; } .card.decor-card.shops-card .menu .btn[data-spbtn="test"] { flex-grow: 1.7 !important; } }
/* (a small phone on its side: "Test drive" and "Done" stood on two rows, over the last car) */
@media (max-height: 460px) and (min-width: 561px) { .card.decor-card.shops-card .menu:not(:has([data-spbtn="lift"])) { flex-wrap: nowrap; } .card.decor-card.shops-card .menu:not(:has([data-spbtn="lift"])) .btn { flex: 0 1 auto; min-width: 0; } }
.sp-head { margin: 0 2px 8px; color: #3b2140; font-size: 14px; }
.sp-head:empty { display: none; }
.sp-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px 10px; margin-top: 4px; }
.sp-carry { margin-top: 5px; font-size: 12px; opacity: .85; }
.sp-stat { font-size: 11px; font-weight: 700; letter-spacing: .04em; color: #6d5a70; }
.sp-bar { display: block; height: 7px; border-radius: 999px; background: #EDE4EF; overflow: hidden; margin-top: 2px; }
.sp-bar i { display: block; height: 100%; border-radius: 999px; }
.sp-chip { display: inline-block; font-size: 11px; font-weight: 700; padding: 1px 8px; border-radius: 999px; background: #3b2140; color: #fff; margin-left: 6px; vertical-align: 2px; }
.shops-card .dp-opt i.sp-dot { width: 30px; height: 30px; border-radius: 50%; display: block; box-shadow: inset 0 -4px 0 rgba(0,0,0,.18); }
.shops-card .dp-opt.na { opacity: .62; }
.shops-card .dp-opt { position: relative; }
.shops-card .dp-opt em s { opacity: .6; font-weight: 400; margin-right: 2px; }
.shops-card .dp-opt em.nowas s { display: none; }
.shops-card .dp-opt u.sp-ch { position: absolute; top: -5px; right: -3px; text-decoration: none; font-size: 9.5px; font-weight: 800; letter-spacing: .02em;
  padding: 1px 6px; border-radius: 999px; background: #E91E63; color: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25); white-space: nowrap; pointer-events: none; }
.shops-card .dp-opt u.sp-ch.sold { background: #546E7A; }
.shops-card .sp-has { color: #00796B; font-weight: 700; }
.shops-card .dp-desc small { color: #6d5a70; }
.sp-punch { font-size: 12px; letter-spacing: .08em; color: #3b2140; } .sp-punch b { color: #E91E63; letter-spacing: 0; } .sp-punch small { letter-spacing: 0; color: #6d5a70; }
body.tv .shops-card .dp-opt u.sp-ch { font-size: 14px; } body.tv .sp-punch { font-size: 18px; }
.sp-punch, .shops-card .dp-desc { position: relative; }
.shops-card .sp-eff { display: inline-block; padding: 1px 9px; border-radius: 999px; background: rgba(233,30,99,.1); color: #AD1457; font-weight: 700; margin: 0 4px; }
.shops-card .sp-has { display: inline-block; padding: 1px 9px; border-radius: 999px; background: rgba(43,27,46,.07); font-weight: 700; font-size: .9em; }      /* (its hidden words stay inside the card) */
.sp-stamps { display: inline-flex; gap: 3px; vertical-align: -2px; margin: 0 2px; }
.sp-stamps i { width: 11px; height: 11px; border-radius: 50%; border: 2px solid #E91E63; box-sizing: border-box; background: #fff; }
.sp-stamps i.on { background: #FF4F9A; box-shadow: inset 0 0 0 2px #fff; }
.sp-today { display: none; }    /* (the special is the TODAY badge on its tile — the head doesn't say it again; ci/artpass) */
@media (max-width: 560px) { .shops-card .dp-row { grid-template-columns: repeat(auto-fill, minmax(68px, 1fr)); gap: 5px; }
  .shops-card .dp-opt { padding: 4px 2px; } .shops-card .dp-opt b { font-size: 10.5px; } .shops-card .dp-opt em { font-size: 10px; padding: 0 5px; } }
@media (max-width: 560px) { .card.decor-card.shops-card { max-height: 72vh; } }
@media (max-width: 560px), (max-height: 460px) { .shops-card .dp-opt { min-height: 58px; } .shops-card .dp-opt i { font-size: 20px; } .sp-head { font-size: 12px; margin-bottom: 5px; } .sp-stats { gap: 2px 6px; } .shops-card .dp-opt i.sp-dot { width: 22px; height: 22px; } }
@media (max-height: 460px) { .card.decor-card.shops-card { max-height: 72vh; padding: 6px 10px 6px; } .shops-card .dp-head { margin-bottom: 4px; }
  .shops-card .dp-opt { min-height: 50px; padding: 3px 2px; } .shops-card .dp-opt i { font-size: 18px; line-height: 1; } .shops-card .dp-desc { margin: 3px 2px 0; font-size: 11.5px; }
  .card.decor-card.shops-card .menu .btn { padding: 5px 14px; font-size: 14px; } .shops-card .sp-head { margin-bottom: 3px; } }
/* (a thing with a long line — the cholent stays with you — made the card taller than a phone on its side: Buy and Done were under its edge. They keep to the bottom, the card scrolls behind them. Upright: decor/picker.js, every card of this kind) */
@media (max-height: 460px) { .card.decor-card.shops-card .menu { position: sticky; bottom: -6px; z-index: 3; margin-bottom: -6px; padding: 4px 0 6px; background: linear-gradient(rgba(255, 249, 240, 0), #FFF9F0 30%); } }
body.tv .shops-card .dp-row { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); } body.tv .shops-card .dp-opt { min-height: 110px; }
body.tv .sp-head { font-size: 20px; } body.tv .sp-stat { font-size: 15px; } body.tv .sp-bar { height: 11px; }
body.tv .shops-card .dp-opt i.sp-dot { width: 44px; height: 44px; }
`);

// ── ci/phoneui: the card in the game's card language — each thing a picture on a tinted disc, the price a gold coin chip,
//    the coins she has a pill with the drawn coin, a press squash, the shop's joke line only where there's room ──
css("shops-card-look", `
.sp-filters { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; margin: 0 0 7px; padding: 2px; -webkit-overflow-scrolling: touch; flex: none; } .sp-filters::-webkit-scrollbar { display: none; }
.sp-filters button { flex: none; border: 0; border-radius: 999px; padding: 6px 13px; min-height: 32px; font: inherit; font-size: 13px; font-weight: 700; color: #3b2140; background: rgba(43, 27, 46, .08); cursor: pointer; }
.sp-filters button.on { background: #3b2140; color: #fff; } .sp-filters button.focus { outline: 3px solid #FF4F9A; outline-offset: 1px; }
@media (max-width: 560px) { .sp-filters button { padding: 6px 11px; font-size: 12.5px; } } @media (max-height: 460px) { .sp-filters { margin-bottom: 4px; } .sp-filters button { padding: 3px 10px; min-height: 26px; font-size: 12px; } }
/* (a rack with chips is a long one: its buttons stay at the card's foot, the clothes scroll behind them) */
.card.decor-card.shops-card:has(.sp-filters):not(.closet-card) .menu { position: sticky; bottom: -8px; z-index: 3; margin: 4px -14px -8px; padding: 6px 14px 8px; background: #FFF9F0; box-shadow: 0 -6px 10px -8px rgba(43, 27, 46, .35); flex-wrap: nowrap; }
.card.decor-card.shops-card:has(.sp-filters) .menu .btn { flex: 1 1 0; min-width: 0; width: auto; max-width: none; margin: 0; padding: 9px 6px; font-size: 14.5px; }
@media (max-aspect-ratio: 1/1) { .card.decor-card.shops-card:has(.sp-filters):not(.closet-card) { max-height: 60vh; } }
@media (max-width: 560px) { .shops-card:has(.sp-filters) .menu .btn .ic { display: none; } .card.decor-card.shops-card:has(.sp-filters) .menu .btn { font-size: 13.5px; } }
@media (max-height: 460px) { .card.decor-card.shops-card:has(.sp-filters):not(.closet-card) .menu .btn { padding: 4px 8px; font-size: 13px; } .card.decor-card.shops-card:has(.sp-filters):not(.closet-card) .menu { bottom: -6px; margin: 4px -10px -6px; padding: 4px 10px 5px; } }
body.tv .card.decor-card.shops-card:has(.sp-filters) .menu .btn { font-size: 21px; padding: 14px 10px; }
.shops-card .dp-more { display: none; } @media (max-width: 560px), (max-height: 460px) { .shops-card .dp-opt.pg-off { display: none; } .shops-card .dp-more.on { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; border: 0; border-radius: 18px; min-height: 58px; padding: 4px 2px; font: inherit; color: #3b2140; background: rgba(43, 27, 46, .08); cursor: pointer; } .shops-card .dp-more b { font-size: 12.5px; } .shops-card .dp-more em { font-style: normal; font-size: 11px; opacity: .7; } .shops-card .dp-more.focus { outline: 3px solid #FF4F9A; } }
body.tv .sp-filters button { font-size: 19px; padding: 9px 20px; }
.shops-card .dp-opt { border-radius: 18px; box-shadow: 0 3px 0 rgba(43, 27, 46, .1); transition: transform .1s cubic-bezier(.2, .8, .2, 1); gap: 4px; }
.shops-card .dp-opt:active { transform: scale(.95); }
.shops-card .dp-opt > i:not(.sp-dot) { width: 48px; height: 48px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;
  background: radial-gradient(circle at 35% 30%, #fff, #FFE7F0 70%); box-shadow: inset 0 -3px 0 rgba(43, 27, 46, .08); }
.shops-card .dp-opt > i .ic { width: 32px; height: 32px; }
.shops-card .dp-opt i.sp-dot { width: 40px; height: 40px; box-shadow: inset 0 -5px 0 rgba(0, 0, 0, .2), inset 0 4px 0 rgba(255, 255, 255, .35), 0 2px 0 rgba(43, 27, 46, .2); }
/* (dotIcon: the thing drawn in its colour — a car in its paint — instead of a plain dot) */
.shops-card .dp-opt i.sp-dot.sp-pic { width: 56px; height: 44px; border-radius: 14px; box-shadow: none; display: inline-flex; align-items: center; justify-content: center;
  background: color-mix(in srgb, var(--dot) 18%, #fff); }
.shops-card .dp-opt i.sp-dot.sp-pic .ic { width: 42px; height: 42px; }
.shops-card .dp-opt em { display: inline-flex; align-items: center; gap: 3px; font-variant-numeric: tabular-nums; box-shadow: inset 0 -2px 0 rgba(122, 90, 0, .15); }
.shops-card .dp-opt em .ic, .shops-card .dp-coins .ic { width: 16px; height: 16px; }
.shops-card .dp-opt em { white-space: nowrap; }
.shops-card .dp-opt.confirm em { animation: spAsk .9s ease-in-out infinite; }
.shops-card .dp-opt em.tight { font-size: 10px; padding: 1px 4px; } .shops-card .dp-opt em.tight .ic { display: none; }
@keyframes spAsk { 50% { transform: scale(1.08); } }
.shops-card .dp-coins { display: inline-flex; align-items: center; gap: 5px; box-shadow: inset 0 -2px 0 rgba(122, 90, 0, .15); }
.shops-card .dp-coins .ic { width: 20px; height: 20px; }
.shops-card .dp-title .ic { width: 1.1em; height: 1.1em; }
.shops-card .sp-head .ic, .shops-card .dp-desc .ic { width: 1.1em; height: 1.1em; vertical-align: -.18em; }
.shops-card .dp-desc { font-size: 14px; line-height: 1.35; }
@media (max-width: 560px), (max-height: 460px) {
  .shops-card .dp-desc small { display: none; }            /* (the shop's joke: on bigger screens — a phone keeps what it does + what she has) */
  .shops-card .dp-opt > i:not(.sp-dot) { width: 38px; height: 38px; } .shops-card .dp-opt > i .ic { width: 26px; height: 26px; }
  .shops-card .dp-opt i.sp-dot { width: 30px; height: 30px; }
  .sp-stat { font-size: 9.5px; letter-spacing: 0; overflow-wrap: anywhere; }
  .shops-card .dp-opt i.sp-dot.sp-pic { width: 46px; height: 34px; border-radius: 11px; } .shops-card .dp-opt i.sp-dot.sp-pic .ic { width: 34px; height: 34px; }
}
@media (max-height: 460px) {          /* (a phone on its side: the card must fit without scrolling — small discs) */
  .shops-card .dp-opt > i:not(.sp-dot) { width: 24px; height: 24px; background: none; box-shadow: none; } .shops-card .dp-opt > i .ic { width: 20px; height: 20px; }
  .shops-card .dp-opt { gap: 1px; } .shops-card .dp-opt em .ic, .shops-card .dp-coins .ic { width: 12px; height: 12px; } .shops-card .dp-opt em { line-height: 1.2; }
  .shops-card .dp-title .ic { width: 1em; height: 1em; }
  .shops-card .dp-opt i.sp-dot.sp-pic { width: 36px; height: 26px; border-radius: 8px; } .shops-card .dp-opt i.sp-dot.sp-pic .ic { width: 26px; height: 26px; }
}
/* ── lookpass4: THE THING, BIG — the focused tile's picture beside its line (a product shot, not a 16 px glyph); tiles show
   their drawn / rendered picture larger; names ≥ 11 px ── */
.sp-main { display: grid; grid-template-columns: 132px minmax(0, 1fr); gap: 6px 12px; align-items: start; }
.sp-feat { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }
.sp-hero { width: 124px; height: 112px; border-radius: 22px; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden;
  background: radial-gradient(circle at 50% 38%, #fff 0, color-mix(in srgb, var(--hero, #FF8FBF) 22%, #fff) 62%, color-mix(in srgb, var(--hero, #FF8FBF) 34%, #fff) 100%);
  box-shadow: inset 0 -5px 0 rgba(43, 27, 46, .07), 0 2px 0 rgba(43, 27, 46, .08); }
.sp-hero::after { content: ""; position: absolute; left: 22%; right: 22%; bottom: 12%; height: 9%; border-radius: 50%; background: rgba(43, 27, 46, .13); filter: blur(3px); z-index: 0; }
.sp-hero > * { position: relative; z-index: 1; }
.sp-hero img { width: 112%; height: 112%; object-fit: contain; }
.sp-hero .ic, .sp-hero svg { width: 74px; height: 74px; }
.sp-hero .sp-hdot { width: 64px; height: 64px; border-radius: 50%; box-shadow: inset 0 -7px 0 rgba(0,0,0,.2), inset 0 5px 0 rgba(255,255,255,.35); }
.sp-hero .sp-hglyph { font-size: 60px; line-height: 1; }
.sp-hero.swap > * { animation: spHero .26s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes spHero { from { opacity: 0; transform: translateY(6px) scale(.9); } to { opacity: 1; transform: none; } }
.sp-feat .dp-desc { text-align: center; margin: 0; font-size: 12.5px; line-height: 1.3; }
.sp-feat .sp-eff, .sp-feat .sp-has { border-radius: 10px; }
.sp-main > .dp-row { grid-column: 2; grid-row: 1 / span 2; }
.shops-card .dp-opt i.sp-img { width: 56px; height: 50px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 40%, #fff, #FFE7F0 75%); overflow: hidden; }
.shops-card .dp-opt i.sp-img img { width: 118%; height: 118%; object-fit: contain; }
.shops-card .dp-opt > i.sp-tint { background: radial-gradient(circle at 50% 38%, #fff, color-mix(in srgb, var(--dot) 16%, #fff8fb) 75%); }
.shops-card .dp-opt > i .ic.ic-garment { width: 38px; height: 38px; }
.shops-card .dp-opt > i:not(.sp-img) > img { width: 115%; height: 115%; object-fit: contain; }
.shops-card .dp-opt > i:not(.sp-img):has(> img) { overflow: hidden; }
.shops-card .dp-opt > i .ic-garment, .sp-hero .ic-garment { filter: drop-shadow(0 2px 0 rgba(43, 27, 46, .12)); }
.shops-card .dp-opt b { font-size: 11.5px; line-height: 1.15; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
@media (max-width: 560px) {
  .sp-main { grid-template-columns: 1fr; }
  .sp-main > .dp-row { grid-column: 1; grid-row: auto; }
  .sp-feat { flex-direction: row; align-items: center; gap: 10px; }
  .sp-hero { width: 76px; height: 64px; flex: none; border-radius: 16px; }
  .sp-hero .ic, .sp-hero svg { width: 46px; height: 46px; } .sp-hero .sp-hdot { width: 40px; height: 40px; } .sp-hero .sp-hglyph { font-size: 38px; }
  .sp-feat .dp-desc { text-align: left; flex: 1; }
  .shops-card .dp-opt b { font-size: 11px; line-height: 1.1; -webkit-line-clamp: 3; }          /* (a narrow tile: "The Short Denim Jacket" is three lines; at two its last word was cut off) */
  .shops-card .dp-opt i.sp-img { width: 50px; height: 42px; }
}
@media (max-height: 460px) {
  .sp-main { grid-template-columns: 98px minmax(0, 1fr); gap: 4px 8px; }
  .sp-hero { width: 96px; height: 70px; border-radius: 14px; }
  .shops-card .sp-main > .dp-row { grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); }
  .sp-hero .ic, .sp-hero svg { width: 56px; height: 56px; } .sp-hero .sp-hdot { width: 46px; height: 46px; } .sp-hero .sp-hglyph { font-size: 44px; }
  .sp-feat .dp-desc { font-size: 11.5px; }
  .shops-card .dp-opt > i:not(.sp-dot):not(.sp-img) { width: 32px; height: 32px; } .shops-card .dp-opt > i:not(.sp-img) .ic { width: 28px; height: 28px; }
  .shops-card .dp-opt i.sp-img { width: 44px; height: 34px; border-radius: 10px; }
  .shops-card .dp-opt b { font-size: 11px; line-height: 1.1; -webkit-line-clamp: 3; }
}
/* a small phone on its side (≤ 400 px tall): every tile whole on screen — a slimmer picture column, slimmer tiles */
@media (max-height: 400px) {
  .sp-main { grid-template-columns: 86px minmax(0, 1fr); gap: 2px 8px; }
  .sp-hero { width: 84px; height: 58px; } .sp-hero .ic, .sp-hero svg { width: 44px; height: 44px; }
  .shops-card .sp-main > .dp-row { grid-template-columns: repeat(auto-fill, minmax(74px, 1fr)); gap: 4px; }
  .shops-card .dp-opt { min-height: 46px; padding: 2px 2px 3px; }
  .shops-card .dp-opt i.sp-img { width: 40px; height: 30px; } .shops-card .dp-opt > i:not(.sp-dot):not(.sp-img) { width: 28px; height: 28px; } .shops-card .dp-opt > i:not(.sp-img) .ic { width: 24px; height: 24px; }
  .shops-card .dp-opt > i .ic.ic-garment { width: 30px; height: 30px; }
  .sp-feat .dp-desc { font-size: 11px; line-height: 1.25; }
}
/* …with one row of tiles, what the thing DOES gets the whole width under them (it stood in an 85 px column beside half an empty card, its end cut off) */
@media (max-height: 460px) and (min-width: 561px) {
  .shops-card:not(.closet-card):not(.cc-card):not(.pst-card) .sp-main:not(:has(.dp-opt:nth-child(7))) > .sp-feat { display: contents; }
  .shops-card:not(.closet-card):not(.cc-card):not(.pst-card) .sp-main:not(:has(.dp-opt:nth-child(7))) > .dp-row { grid-row: 1; }
  .shops-card:not(.closet-card):not(.cc-card):not(.pst-card) .sp-main:not(:has(.dp-opt:nth-child(7))) > .sp-feat > .dp-desc { grid-column: 1 / -1; text-align: left; font-size: 13px; line-height: 1.45; padding: 2px 2px 4px; }
}
body.tv .sp-main { grid-template-columns: 220px minmax(0, 1fr); } body.tv .sp-hero { width: 210px; height: 180px; } body.tv .sp-hero .ic, body.tv .sp-hero svg { width: 120px; height: 120px; }
body.tv .shops-card .dp-opt i.sp-img { width: 84px; height: 72px; } body.tv .shops-card .dp-opt b { font-size: 16px; }
@media (prefers-reduced-motion: reduce) { .sp-hero.swap > * { animation: none; } }
body.tv .shops-card .dp-opt > i:not(.sp-dot) { width: 72px; height: 72px; } body.tv .shops-card .dp-opt > i .ic { width: 48px; height: 48px; }
body.tv .shops-card .dp-opt em .ic, body.tv .shops-card .dp-coins .ic { width: 24px; height: 24px; }
@media (prefers-reduced-motion: reduce) { .shops-card .dp-opt { transition: none; } .shops-card .dp-opt:active { transform: none; } .shops-card .dp-opt.confirm em { animation: none; } }
`);

const C = { open: false, spec: null, focusId: null, confirm: null, card: null, msg: "" };
const fmt = n => Math.round(n).toLocaleString("en-US");
const call = (f, d = "") => (typeof f === "function" ? f() : f != null ? f : d);
/** A tile's price now (a number, or a function: today's price — features/shops/kit.js) | null */
const pr = t => { const p = typeof t.price === "function" ? t.price() : t.price; return p == null ? null : p; };

export const cardOpen = () => C.open;
export const cardFocus = () => (C.open ? C.focusId : null);
export const cardSpec = () => (C.open ? C.spec : null);

function tileOf(id) { return C.spec && C.spec.tiles.find(t => t.id === id); }
function stateOf(t) { return t.state ? t.state() : pr(t) != null ? "buy" : "none"; }
function tagOf(t) {
    if (t.tag) { const s = t.tag(); if (s) return s; }
    const st = stateOf(t);
    if (st === "placed") return "✓ Yours";
    if (st === "owned") return "Yours";
    const p = pr(t);
    if (p == null) return "";
    if (C.confirm === t.id) return `Buy · ${fmt(p)} 💰?`;
    const was = t.was ? call(t.was, null) : null;
    return (was != null && was > p ? `<s>${fmt(was)}</s> ` : "") + (p ? `${fmt(p)} 💰` : "Free");
}
// (ci/artpass: a reward that lands while the card is open — Ima's errand paid as she walked in — moved the HUD's coins but not
//  the card's: 68 on the HUD, 43 on the card. The card's wallet chip follows the wallet live)
setInterval(() => {
    if (!C.open || !C.card) return;
    askFit();          // (the phone was turned)
    const n = Math.floor(wallet.coins);
    if (n === C.coinsShown) return;
    C.coinsShown = n;
    const coins = C.card.querySelector(".dp-coins");
    if (coins) coins.innerHTML = `💰 <b>${fmt(wallet.coins)}</b>`;
}, 300);
// (the phone turned: at once. For up to a third of a second the price stuck out of its tile)
window.addEventListener("resize", () => { if (C.open && C.card) askFit(); });
/** "Buy · 5 💰?" is wider than a small tile on a phone: it broke in two lines over the thing's name. Too wide → without the coin. */
function askFit() {
    for (const em of C.card.querySelectorAll(".dp-opt em.tight")) em.classList.remove("tight");
    for (const em of C.card.querySelectorAll(".dp-opt em.nowas")) em.classList.remove("nowas");
    // (…and "✓ Driving it" / "✓ Driveway" ran out of theirs; a price keeps its coin, but for a sale's two prices: they lay over the next card)
    for (const em of C.card.querySelectorAll(".dp-opt.confirm em, .dp-opt.owned em, .dp-opt.placed em, .dp-opt em:has(s)")) if (em.offsetWidth > em.parentElement.clientWidth - 6) em.classList.add("tight");
    // (both prices still wider than the tile: today's alone — the line under the tiles says what came off)
    for (const x of C.card.querySelectorAll(".dp-opt em.tight s")) { const em = x.parentElement; if (em.offsetWidth > em.parentElement.clientWidth - 4) em.classList.add("nowas"); }
}
function paint() {
    const card = C.card;
    if (!card || !C.open) return;
    const coins = card.querySelector(".dp-coins");
    if (coins) coins.innerHTML = `💰 <b>${fmt(wallet.coins)}</b>`;
    const head = card.querySelector(".sp-head");
    if (head && C.spec.head) head.innerHTML = C.spec.head(C.focusId) || "";
    for (const b of card.querySelectorAll(".dp-opt")) {
        const t = tileOf(b.dataset.opt);
        if (!t) continue;
        const st = stateOf(t);
        b.classList.toggle("placed", st === "placed");
        b.classList.toggle("owned", st === "owned");
        b.classList.toggle("na", st === "na");
        const p = pr(t);
        b.classList.toggle("poor", st === "buy" && p != null && !canPay(p, t.kind || "buy") && C.confirm !== t.id);
        b.classList.toggle("confirm", C.confirm === t.id);
        const em = b.querySelector("em");
        const tg = tagOf(t);
        if (em.dataset.tg !== tg) { em.dataset.tg = tg; em.innerHTML = tg; }
        em.style.display = tg ? "" : "none";
        // (ci/shops3: today's chip on the tile — TODAY −25% · ★ RARE · SOLD OUT · 🎟️ FREE)
        const u = b.querySelector("u.sp-ch"), ch = t.chip ? call(t.chip, "") : "";
        if (u) { u.textContent = ch; u.style.display = ch ? "" : "none"; u.classList.toggle("sold", /SOLD/.test(ch)); }
    }
    askFit();
    const f = tileOf(C.focusId), d = card.querySelector(".dp-desc");
    hero(card, f);
    if (d) d.innerHTML = C.msg ? parseLine(C.msg).text : (f ? descOf(f) : "");      // (🎬 never a *direction* — core/showit.js)
    for (const bt of C.spec.buttons || []) {
        const el = card.querySelector(`[data-spbtn="${bt.id}"]`);
        if (!el) continue;
        const vis = bt.visible ? !!bt.visible(C.focusId) : true;
        el.style.display = vis ? "" : "none";
        const lab = typeof bt.label === "function" ? bt.label(C.focusId) : bt.label;
        if (el.dataset.lab !== lab) { el.dataset.lab = lab; el.innerHTML = lab; }
    }
}

// ── lookpass4: pictures. A tile's picture, in order: `pic` (a model drawn once — core/thumbs.js), `icon` (a drawn
//    picture / an icons.js glyph), `dot` (+ `dotIcon`: the thing in its colour). The hero is the focused one, big. ──
const picUrl = (t, onReady) => (t.pic ? thumbUrl(t.pic.key, t.pic.build, t.pic.opts || {}, onReady) : "");
function tilePic(t) {
    if (t.pic) {
        const u = picUrl(t, url => { const b = C.open && C.card && C.card.querySelector(`.dp-opt[data-opt="${t.id}"] i.sp-img`); if (b) b.innerHTML = `<img alt="" src="${url}">`; if (C.open && C.focusId === t.id) { C.heroId = null; paint(); } });
        if (u) return `<i class="sp-img"><img alt="" src="${u}"></i>`;
        // (still being drawn: its colour + kind for the frame or two until it lands)
        return `<i class="sp-img">${t.dotIcon ? icon(t.dotIcon, { a: t.dot || "#FF4F9A" }) : t.icon || ""}</i>`;
    }
    if (t.dot && !t.icon) return t.dotIcon ? `<i class="sp-dot sp-pic" style="--dot:${t.dot}">${icon(t.dotIcon, { a: t.dot })}</i>` : `<i class="sp-dot" style="background:${t.dot}"></i>`;
    return `<i${t.dot ? ` class="sp-tint" style="--dot:${t.dot}"` : ""}>${t.icon || ""}</i>`;
}
function hero(card, t) {
    const h = card.querySelector(".sp-hero");
    if (!h) return;
    const key = t ? t.id + "|" + (t.pic ? picUrl(t) ? "p" : "q" : "") : "";
    if (C.heroId === key) return;
    C.heroId = key;
    if (!t) { h.innerHTML = ""; return; }
    let inner;
    const u = picUrl(t);
    if (u) inner = `<img alt="" src="${u}">`;
    else if (t.icon) inner = /^\s*</.test(t.icon) ? t.icon : `<span class="sp-hglyph">${t.icon}</span>`;
    else if (t.dot) inner = t.dotIcon ? icon(t.dotIcon, { a: t.dot }) : `<i class="sp-hdot" style="background:${t.dot}"></i>`;
    else inner = "";
    h.style.setProperty("--hero", t.dot || "#FF8FBF");
    h.dataset.hero = t.id;          // (a thing that paints its own pack puts it here as on its tile: purpose/goods.js)
    h.innerHTML = inner;
    h.classList.remove("swap"); void h.offsetWidth; h.classList.add("swap");
}

/** The description row: a tile's own desc(), or (ci/shops3) what it DOES · what she HAS · the shop's joke. */
function descOf(t) {
    if (!t.does) return call(t.desc, "");
    const has = t.has ? call(t.has, "") : "", joke = t.joke ? call(t.joke, "") : "";
    // (ci/artpass: ONE short line — the name, what it gives as a chip, what she has; the rest of the sentence stays as hidden
    //  text: "Pepper Spray — 🌶️ +1 pepper spray — zaps an animal (or a person) off the road · you have 0" read as a paragraph)
    const does = String(call(t.does, "")), cut = does.indexOf(" — "), eff = cut > 0 ? does.slice(0, cut) : does, rest = cut > 0 ? does.slice(cut) : "";
    return `<b>${t.name}</b> <span class="sp-eff">${eff}</span>${rest ? `<span class="ic-vh"> ${rest}</span>` : ""}${has ? ` <span class="sp-has">${has}</span>` : ""}${joke ? `<br><small>${joke}</small>` : ""}`;
}

/** Open the card (closes any other first). → the card element */
export function openCard(spec) {
    if (C.open) closeCard(true);
    Object.assign(C, { open: true, spec, focusId: null, confirm: null, msg: "", bought: 0 });
    // (a tile she can TRY first — a horn, a snack's boost…: one 🎧 Try button, shown while such a tile is focused)
    if (spec.tiles.some(t => t.try) && !(spec.buttons || []).some(b => b.id === "try")) {
        spec.buttons = [{ id: "try", label: id => (tileOf(id) && tileOf(id).tryLabel) || "🎧 Try it", visible: id => !!(tileOf(id) && tileOf(id).try), action: id => { const t = tileOf(id); if (t && t.try) t.try(); } }, ...(spec.buttons || [])];
    }
    // (ci/polish-connect: where 🤏 Pocket it is on the card it was the ONE big button, and buying was a tap on the small picture: a new
    //  player's first slice was a theft. BUY IT is the big one there)
    if ((spec.buttons || []).some(b => b.id === "lift") && !spec.buttons.some(b => b.id === "buy")) {
        const buys = id => { const t = tileOf(id); return !!(t && t.buy && stateOf(t) === "buy"); };
        spec.buttons = [{ id: "buy", cls: "pink", visible: buys, label: id => (buys(id) ? `Buy it · ${pr(tileOf(id)) ? fmt(pr(tileOf(id))) + " 💰" : "free"}` : "Buy it"), action: id => { if (C.just && C.just.id === id && performance.now() - C.just.at < 450) return; if (buys(id)) C.confirm = id; press(id); } }, ...spec.buttons];
    }
    const tiles = spec.tiles.map(t => `<button class="dp-opt" data-opt="${t.id}">${tilePic(t)}<b>${t.name}</b><em></em>${t.chip ? `<u class="sp-ch"></u>` : ""}</button>`).join("");
    const F = spec.filters && spec.filters.length > 2 ? spec.filters : [];
    const html = `<div class="dp sp"><div class="dp-head"><span class="dp-title">${spec.title}</span><span class="dp-coins"></span></div>
      <div class="sp-head"></div>${F.length ? `<div class="sp-filters">${F.map(f => `<button data-spf="${f.id}">${f.label}</button>`).join("")}</div>` : ""}<div class="sp-main"><div class="sp-feat"><div class="sp-hero"></div><div class="dp-desc"></div></div><div class="dp-row">${tiles}${F.length ? `<button class="dp-more"></button>` : ""}</div></div></div>`;
    C.heroId = null;
    const cur = Math.max(0, spec.tiles.findIndex(t => t.id === spec.focus));
    const buttons = (spec.buttons || []).map(b => ({ label: typeof b.label === "function" ? b.label(spec.tiles[cur].id) : b.label, cls: b.cls || "", action: () => { if (C.open) { b.action(C.focusId); paint(); } } }));
    buttons.push({ label: `Done ${glyph("back")}`, cls: "alt", action: () => closeCard() });      // (one primary per card: Done is the white one — ci/phoneui)
    document.body.classList.add("decor-picking");
    C.card = H.showScreen(html, buttons, { onBack: () => closeCard(), focus: cur + F.length, onTab: F.length ? d => filterBy(F[(F.findIndex(f => f.id === C.filter) + d + F.length) % F.length].id) : null, cls: "decor-card shops-card icons" + (spec.cls ? " " + spec.cls : "") });      // ("icons": the drawn set swaps the card's emoji — ci/phoneui)
    const btnEls = C.card.querySelectorAll(".menu .btn");
    (spec.buttons || []).forEach((b, i) => { if (btnEls[i]) btnEls[i].dataset.spbtn = b.id; });
    for (const b of C.card.querySelectorAll(".dp-opt")) b.addEventListener("click", () => press(b.dataset.opt, b));
    for (const b of C.card.querySelectorAll("[data-spf]")) b.addEventListener("click", () => { A.sfxMove(); filterBy(b.dataset.spf); });
    C.page = Math.floor(cur / PAGE); if (F.length) { C.card.querySelector(".dp-more").addEventListener("click", () => { A.sfxMove(); C.page++; pages(true); }); pages(); }
    C.filter = F.length ? F[0].id : null; if (F.length) C.card.querySelector("[data-spf]").classList.add("on");
    C.focusId = spec.tiles[cur].id;
    if (spec.onFocus) { try { spec.onFocus(C.focusId); } catch (e) { console.error("[shops] focus", e); } }
    paint();
    return C.card;
}

/** On a phone a rack with chips shows a page at a time (so she is seen above the card, trying things on): seven and "More ›". On a bigger screen: all of them (the CSS). */
const PAGE = 7;
function pages(move) {
    const L = [...C.card.querySelectorAll(".dp-opt")].filter(b => b.style.display !== "none"), n = L.length <= PAGE + 1 ? 1 : Math.ceil(L.length / PAGE); C.page %= n; L.forEach((b, i) => b.classList.toggle("pg-off", n > 1 && Math.floor(i / PAGE) !== C.page));
    const m = C.card.querySelector(".dp-more"); m.classList.toggle("on", n > 1); m.innerHTML = `<b>More ›</b><em>${C.page + 1} / ${n}</em>`; if (move) { H.setFocus(L[C.page * PAGE]); paint(); }
}

/** Only the tiles of one kind (a chip, or L1 / R1): the first of them is the one she's on. */
export function filterBy(id) {
    if (!C.open || !C.spec.filters) return; const all = id === C.spec.filters[0].id; C.filter = id; C.confirm = null; let first = null;
    for (const b of C.card.querySelectorAll("[data-spf]")) { const on = b.dataset.spf === id; b.classList.toggle("on", on); if (on) b.scrollIntoView({ block: "nearest", inline: "nearest" }); }
    for (const b of C.card.querySelectorAll(".dp-opt")) { const t = tileOf(b.dataset.opt), show = all || (t.kinds || []).includes(id); b.style.display = show ? "" : "none"; if (show && !first) first = b; }
    const row = C.card.querySelector(".dp-row"); if (row) row.scrollTop = 0; C.page = 0; pages(); if (first) H.setFocus(first); paint();
}

/** A tile was pressed (✕ / A / Enter / a tap). */
export function press(id, btn = null) {
    if (!C.open) return;
    const t = tileOf(id);
    if (!t) return;
    C.msg = "";
    if (C.focusId !== id) { C.focusId = id; if (C.spec.onFocus) C.spec.onFocus(id); }
    btn = btn || (C.card && C.card.querySelector(`.dp-opt[data-opt="${id}"]`));
    // (a tap / click on a tile that isn't the menu's focus yet: move the focus there, so the next frame's focus check
    //  doesn't snap back to the old tile)
    if (btn && !btn.classList.contains("focus")) H.setFocus(btn);
    const st = stateOf(t);
    if (st !== "buy" || !t.buy) {
        C.confirm = null;
        if (t.act) t.act(); else shake(btn);
        paint();
        return;
    }
    const price = pr(t);
    if (!canPay(price, t.kind || "buy")) {
        C.confirm = null;
        S.sfxDeny(); shake(btn);
        C.msg = `Need <b>${fmt(price - wallet.coins)}</b> more coins.`;
        if (C.spec.onPoor) { try { C.spec.onPoor(id); } catch (e) { console.error("[shops] poor", e); } }
        paint();
        return;
    }
    if (C.confirm !== id) { C.confirm = id; A.sfxMove(); paint(); return; }
    C.confirm = null;
    const r = t.buy() || { ok: false };
    if (r.ok) { S.sfxBuy(); rumble(0.3, 0.6, 200, true); C.bought++; C.just = { id, at: performance.now() }; }          // (just: a double tap on Buy it bought two)
    else { S.sfxDeny(); shake(btn); }
    paint();
}
function shake(b) { if (!b) return; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }

/** A line in the card's description row (cleared by the next press / focus). */
export function cardSay(html) { C.msg = html; paint(); }
export function repaint() { paint(); }

/** Put it away. */
export function closeCard(silent = false) {
    if (!C.open) return;
    const spec = C.spec;
    C.open = false; C.card = null; C.confirm = null; C.msg = "";
    document.body.classList.remove("decor-picking");
    if (H.screenOpen() && H.screenCard().querySelector(".sp")) H.hideScreen();
    // (the caller's camera framed the shelf / the car: glide back to her, never a swoop — the watchdog's > 5 m a frame)
    if (ctx.state === "footRun" && ctx.cam && ctx.cam.blend) ctx.cam.blend(0.8);
    if (!silent && spec && spec.onClose) { try { spec.onClose(C.bought | 0); } catch (e) { console.error("[shops] close", e); } }
}

/** Every frame while it's open (the host's update): menu input + focus changes. → still open? */
export function cardTick(P) {
    if (!C.open) return false;
    if (!H.screenOpen() || !H.screenCard().querySelector(".sp")) { closeCard(); return false; }
    H.menuInput(P);
    if (!C.open) return false;
    const f = H.screenCard().querySelector(".dp-opt.focus");
    const id = f ? f.dataset.opt : null;
    if (id && id !== C.focusId) {
        C.focusId = id; C.msg = "";
        if (C.confirm && C.confirm !== id) C.confirm = null;
        if (C.spec.onFocus) { try { C.spec.onFocus(id); } catch (e) { console.error("[shops] focus", e); } }
        paint();
    }
    return true;
}
