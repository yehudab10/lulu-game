// features/law — DOM overlay for the law scenes: the pulsing "UNDER ARREST"
// header, big captions, a progress bar, world-anchored speech bubbles, the
// jury-mood meter, the lockpick bar, fades, scene toasts — plus the driving
// HUD bits (wanted stars, the SPOTTED / BUSTED / EVADING meters).
// Everything here is display only; input goes through showScreen / say / choose.
import { stage, fill, parse } from "../../core/showit.js";
import * as THREE from "three";
import { css, ctx } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { icon, iconize } from "../../core/icons.js";

css("law", `
#lawUI { position: fixed; inset: 0; pointer-events: none; z-index: 30; font-family: var(--font); }
#lawUI .law-head { position: absolute; top: max(12px, env(safe-area-inset-top)); left: 50%; transform: translateX(-50%);
  background: rgba(150,20,20,.92); color: #fff; border: 2px solid #FFD250; border-radius: 12px; padding: 6px 22px; text-align: center;
  font-weight: 700; font-size: 20px; letter-spacing: .06em; box-shadow: 0 4px 0 rgba(60,0,0,.45), 0 6px 18px rgba(0,0,0,.3);
  white-space: nowrap; max-width: calc(100vw - 260px); overflow: hidden; text-overflow: ellipsis;
  animation: lawHeadIn .18s cubic-bezier(.2,.8,.2,1), lawPulse 0.9s ease-in-out .2s infinite alternate; }
#lawUI .law-head small { display: block; font-size: 13px; letter-spacing: .02em; color: #FFCDD2; font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
#lawUI .law-head .ic { width: 1.05em; height: 1.05em; vertical-align: -0.16em; }
@keyframes lawHeadIn { from { transform: translate(-50%, -10px) scale(.92); opacity: 0; } }
/* (ci/artpass2) the caption is ONE framed plaque — an icon, a line, a small sub-line — not big outlined words on the picture;
   it eases in, and settles out after a few seconds unless a bar under it is still counting */
#lawUI .law-cap { position: absolute; left: 50%; top: 17%; transform: translateX(-50%); width: max-content; max-width: min(92vw, 560px); text-align: center;
  color: #FFD54F; font-weight: 700; font-size: 22px; line-height: 1.2; background: rgba(29,21,48,.86); border: 2px solid #E0B23A; border-radius: 18px;
  padding: 8px 20px 9px; box-shadow: 0 4px 0 rgba(0,0,0,.35), 0 10px 26px rgba(0,0,0,.3); transition: opacity .3s ease-in, transform .3s ease-in; }
#lawUI .law-cap .ic { width: 1.1em; height: 1.1em; vertical-align: -0.18em; }
#lawUI .law-cap small { display: block; color: #fff; font-size: 14px; font-weight: 600; margin-top: 3px; opacity: .92; }
#lawUI .law-cap small .ic { width: 1.15em; height: 1.15em; }
#lawUI .law-cap.pop { animation: lawCapIn .2s cubic-bezier(.2,.8,.2,1); }
#lawUI .law-cap.gone { opacity: 0; transform: translate(-50%, -6px); }
@keyframes lawCapIn { from { transform: translate(-50%, 8px) scale(.92); opacity: 0; } }
#lawUI .law-bar { position: absolute; left: 50%; top: calc(17% + 84px); transform: translateX(-50%); width: min(70vw, 420px); text-align: center; }
#lawUI .law-bar .track { height: 12px; border-radius: 6px; background: rgba(0,0,0,.5); overflow: hidden; border: 2px solid rgba(255,255,255,.4); }
#lawUI .law-bar .fill { height: 100%; width: 0%; background: linear-gradient(90deg, #FF5252, #FFB300); }
#lawUI .law-bar .lbl { color: #fff; font-weight: 700; font-size: 14px; margin-top: 4px; text-shadow: 0 2px 0 #000; }
/* (a phone held sideways: the plaque, its bar and her own words stood one under the other over the middle of the cell, nobody was seen doing the time. In the corner) */
@media (min-aspect-ratio: 1/1) and (max-height: 480px) {
  #lawUI:has(.law-bar:not(.hidden)) .law-cap { left: max(14px, env(safe-area-inset-left)); top: 14px; transform: none; width: 292px; max-width: 292px; box-sizing: border-box; font-size: 17px; padding: 7px 10px 8px; animation: none; }
  #lawUI:has(.law-bar:not(.hidden)) .law-cap small { font-size: 13px; }
  #lawUI .law-bar { left: max(14px, env(safe-area-inset-left)); top: 110px; transform: none; width: 292px; }
  #lawUI .law-bar .lbl { font-size: 13px; } }
#lawUI .law-bubble { position: absolute; transform: translate(-50%, -100%); background: #fff; color: var(--ink); border-radius: 16px;
  padding: 8px 14px; font-weight: 700; font-size: 16px; max-width: 280px; text-align: center; box-shadow: 0 4px 0 rgba(0,0,0,.2);
  white-space: normal; animation: lawPop .3s cubic-bezier(.2,1.6,.4,1); }
#lawUI .law-bubble::after { content: ""; position: absolute; left: calc(50% + var(--tx, 0px)); bottom: -9px; transform: translateX(-50%);
  border: 10px solid transparent; border-top-color: #fff; border-bottom: 0; }
#lawUI .law-bubble.under::after { bottom: auto; top: -9px; border-top: 0; border-bottom: 10px solid #fff; }
#lawUI .law-bubble b { display: block; font-size: 11px; letter-spacing: .1em; opacity: .6; }
#lawUI .law-toasts { position: absolute; left: 50%; top: 32%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 6px; }
#lawUI .law-toast { font-weight: 700; font-size: 24px; color: #fff; text-shadow: 0 3px 0 rgba(0,0,0,.6); animation: toast 1.9s ease-out forwards; white-space: nowrap; }
#lawUI .law-toast.gold { color: #FFE082; } #lawUI .law-toast.red { color: #FF8A80; } #lawUI .law-toast.green { color: #B9F6CA; } #lawUI .law-toast.pink { color: #FFC1E0; }
#lawUI .law-meter { position: absolute; left: max(14px, env(safe-area-inset-left)); top: max(14px, env(safe-area-inset-top));
  background: rgba(16,10,30,.78); border-radius: 12px; padding: 8px 12px; width: 210px; color: #fff; }
#lawUI .law-meter .t { font-size: 11px; letter-spacing: .14em; font-weight: 700; color: #B39DDB; }
#lawUI .law-meter .g { position: relative; height: 10px; border-radius: 5px; margin: 6px 0; background: linear-gradient(90deg, #E53935, #FFB300 50%, #66BB6A); }
#lawUI .law-meter .n { position: absolute; top: 50%; width: 14px; height: 14px; border-radius: 50%; background: #fff; border: 2px solid #1A1230;
  transform: translate(-50%, -50%); transition: left .5s cubic-bezier(.2,1.4,.4,1); }
#lawUI .law-meter .f { font-size: 12px; font-weight: 700; line-height: 1.35; }
#lawUI .law-meter .f.p { color: #A5D6A7; } #lawUI .law-meter .f.m { color: #EF9A9A; }
#lawUI .law-meter.blip { animation: lawPop .4s; }
#lawUI .law-pick { position: absolute; left: 50%; bottom: 26%; transform: translateX(-50%); width: min(92vw, 520px);
  background: rgba(0,0,0,.82); border: 3px solid #FFD54F; border-radius: 18px; padding: 14px 20px; text-align: center; color: #fff; }
#lawUI .law-pick.missed { border-color: #FF1744; animation: shake .3s; }
#lawUI .law-pick h3 { margin: 0; color: #FFD54F; font-size: 22px; }
#lawUI .law-pick .hint { font-size: 14px; opacity: .85; margin: 2px 0 10px; }
#lawUI .law-pick .track { position: relative; height: 30px; border-radius: 8px; background: #263238; overflow: hidden; }
#lawUI .law-pick .zone { position: absolute; top: 0; bottom: 0; background: #66BB6A; border-radius: 4px; }
#lawUI .law-pick .needle { position: absolute; top: -4px; bottom: -4px; width: 5px; margin-left: -2px; background: #FFEB3B; box-shadow: 0 0 8px #FFEB3B; }
#lawUI .law-pick .row { display: flex; justify-content: center; gap: 10px; margin-top: 10px; font-size: 22px; }
#lawUI .law-pick .row span { opacity: .35; } #lawUI .law-pick .row span.on { opacity: 1; }
#lawUI .law-pick { background: rgba(29,21,48,.9); padding-top: 34px; animation: lawPickIn .2s cubic-bezier(.2,.8,.2,1); }
@keyframes lawPickIn { from { transform: translate(-50%, 10px) scale(.94); opacity: 0; } }
#lawUI .law-pick .pk-lock { position: absolute; left: 50%; top: -30px; transform: translateX(-50%); width: 60px; height: 60px; border-radius: 50%;
  background: #2b1b2e; border: 3px solid #FFD54F; display: flex; align-items: center; justify-content: center; --ic-line: #fff; }
#lawUI .law-pick .pk-lock[data-st="win"] { border-color: #69F0AE; animation: pkPop .4s cubic-bezier(.2,1.6,.4,1); }
@keyframes pkPop { from { transform: translateX(-50%) scale(.6); } }
#lawUI .law-pick .pk-lock[data-st="lose"] { border-color: #FF1744; animation: pkPop .3s; }
#lawUI .law-pick .pk-pin { position: relative; width: 16px; height: 26px; opacity: 1 !important; }
#lawUI .law-pick .pk-pin i { position: absolute; left: 3px; bottom: 0; width: 10px; height: 16px; border-radius: 5px 5px 2px 2px; background: #8D6E63;
  box-shadow: inset -2px 0 0 rgba(0,0,0,.25); transition: transform .18s cubic-bezier(.2,1.6,.4,1), background .18s; }
#lawUI .law-pick .pk-pin.on i { transform: translateY(-9px); background: #FFD54F; }
#lawUI .law-pick .pk-x { color: #fff; } #lawUI .law-pick .pk-x.on { color: #FF5252; opacity: 1; }
#lawUI .law-pick .sr, #lawUI .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
#lawFade { position: fixed; inset: 0; background: #08061a; opacity: 0; pointer-events: none; z-index: 35; transition: opacity .6s; }
#lawFade.on { opacity: 1; }
#lawFade.flash { background: #fff; transition: none; }
.law-wanted { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.law-wanted .stars { display: flex; gap: 2px; font-size: 26px; line-height: 1; }
.law-wanted .stars b { font-weight: 400; color: #FFD54F; -webkit-text-stroke: 1px rgba(46,22,0,.9); text-shadow: 0 2px 0 rgba(0,0,0,.55), 0 0 10px rgba(0,0,0,.35); transition: color .2s; }
.law-wanted .stars b.off { color: rgba(255,255,255,.14); -webkit-text-stroke: 1px rgba(0,0,0,.3); text-shadow: none; }
.law-wanted .stars.hot b.on { color: #FF5252; }
.law-wanted .stars.search b.on { animation: lawStarFlash .6s steps(2, jump-none) infinite; }
.law-wanted .stars b.new { animation: lawStarPop .45s cubic-bezier(.2,1.8,.4,1); }
@keyframes lawStarFlash { from { color: #FFF3C4; opacity: 1; } to { color: #90A4AE; opacity: .5; } }
@keyframes lawStarPop { from { transform: scale(1.9); } to { transform: none; } }
.law-wanted .tag.search { background: rgba(38,50,56,.88); }
.law-wanted .tag { background: rgba(150,20,20,.88); color: #fff; border-radius: 999px; padding: 3px 12px; font-weight: 700; font-size: 13px; letter-spacing: .06em; }
.law-wanted .tag.fug { background: #E65100; }
.law-wanted .tag.warn { background: rgba(230,145,0,.92); color: #2b1600; }
.law-wanted .tag.lost { background: rgba(27,120,60,.9); }
.law-wanted .hint { max-width: 190px; font-size: 11px; font-weight: 700; color: #fff; text-align: right; line-height: 1.25;
  text-shadow: 0 1px 0 #000, 0 0 6px rgba(0,0,0,.6); opacity: .92; }
body.tv .law-wanted .hint { font-size: 17px; max-width: 300px; }
@media (max-height: 520px) { .law-wanted .hint { display: none; } }
.law-wanted .crew { background: rgba(106,27,154,.9); color: #fff; border-radius: 999px; padding: 3px 12px; font-weight: 700; font-size: 12px; letter-spacing: .04em; max-width: 260px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
body.tv .law-wanted .crew { font-size: 18px; max-width: 420px; }
.law-wanted .tag.blink { animation: lawPulse .5s ease-in-out infinite alternate; }
.law-wanted .mtr { width: 150px; }
.law-wanted .mtr .track { height: 8px; border-radius: 4px; background: rgba(0,0,0,.45); overflow: hidden; }
.law-wanted .mtr .fill { height: 100%; width: 0%; }
.law-wanted .mtr .lbl { font-size: 11px; font-weight: 700; color: #fff; text-shadow: 0 1px 0 #000; text-align: right; letter-spacing: .08em; }
body.tv #lawUI .law-head { font-size: 30px; } body.tv #lawUI .law-cap { font-size: 46px; } body.tv #lawUI .law-cap small { font-size: 26px; }
body.tv #lawUI .law-bubble { font-size: 24px; max-width: 420px; } body.tv #lawUI .law-toast { font-size: 36px; }
body.tv #lawUI .law-meter { width: 320px; } body.tv #lawUI .law-meter .f { font-size: 18px; }
body.tv .law-wanted .stars { font-size: 40px; } body.tv .law-wanted .tag { font-size: 20px; }
@media (max-aspect-ratio: 1/1) { #lawUI .law-cap { font-size: 18px; top: var(--under-meter, calc(max(12px, env(safe-area-inset-top)) + 60px)); padding: 7px 14px 8px; }
  #lawUI .law-cap small { font-size: 13px; } #lawUI .law-bar { top: calc(max(12px, env(safe-area-inset-top)) + 136px); }
  #lawUI .law-head { left: max(10px, env(safe-area-inset-left)); transform: none; max-width: calc(100vw - 172px); font-size: 15px; padding: 5px 12px; text-align: left; white-space: normal;
    animation: lawPulse 0.9s ease-in-out infinite alternate; }
  #lawUI .law-head small { font-size: 11px; white-space: normal; overflow: visible; line-height: 1.25; }
  #lawUI .law-meter { width: 170px; } #lawUI .law-bubble { font-size: 14px; max-width: 200px; } }
@keyframes lawPulse { from { filter: brightness(1); } to { filter: brightness(1.35); } }
@keyframes lawPop { from { transform: translate(-50%, -100%) scale(.7); opacity: 0; } to { opacity: 1; } }
/* law scenes: the menu card sits off to the side so the 3D set stays visible */
body.law-scene #screen { background: linear-gradient(90deg, rgba(10,6,20,0) 40%, rgba(10,6,20,.55)); justify-content: flex-end; align-items: center; padding-right: max(3vw, 14px, env(safe-area-inset-right)); }
body.law-scene #screenCard { width: min(430px, 100%); }
/* (ci/artpass2) on a phone held sideways the cell card docks narrow on the right — the cell, the bars and Lulu stay in view */
@media (max-height: 480px) and (min-aspect-ratio: 1/1) {
  body.law-scene #screenCard { width: min(330px, 40vw); padding: 10px 12px; max-height: calc(100vh - 20px); overflow: auto; }
  body.law-scene #screenCard h2 { font-size: 19px; margin: 0 0 2px; }
  body.law-scene .sheet { font-size: 11px; padding: 4px 8px; margin: 4px 0; }
  body.law-scene .law-grid { gap: 6px; margin-top: 6px; } body.law-scene .law-grid .btn { min-height: 48px; font-size: 14px; padding: 6px 8px; }
  body.law-scene #screenCard .btn small { font-size: 10.5px; } body.law-scene .fine2 { font-size: 11px; margin: 2px 0; }
}
body.law-scene #screenCard h2 { font-size: 24px; }
body.law-scene #screenCard .btn { width: 100%; font-size: 17px; padding: 11px 14px; }
body.law-scene #screenCard .btn small { display: block; font-size: 12px; opacity: .85; font-weight: 600; }
body.law-scene #screenCard .btn .lbl { display: flex; flex-direction: column; align-items: center; }
body.law-scene .law-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }
body.law-scene .law-grid .btn { min-height: 64px; }
body.law-scene .law-emotes { display: flex; justify-content: center; gap: 8px; margin-top: 6px; }
body.law-scene .law-emotes .btn { min-height: 0; min-width: 0; padding: 6px 12px; font-size: 22px; flex: 0 0 auto; }
/* (…and on its side with a friend in the cell the waves to her were under the card's edge) */
@media (max-height: 480px) and (min-aspect-ratio: 1/1) {
  body.law-scene #screenCard .law-grid .btn { font-size: 14.5px; padding: 6px 7px; } body.law-scene #screenCard .law-grid .btn .lbl { flex-flow: row wrap; justify-content: center; gap: 0 5px; } body.law-scene #screenCard .law-grid .btn small { flex-basis: 100%; }
  body.law-scene #screenCard h2 { font-size: 19px; margin: 0; } body.law-scene #screenCard .fine2 { font-size: 11.5px; margin: 2px 0; } body.law-scene #screenCard .sheet { font-size: 11px; padding: 4px 8px; margin: 4px 0; } body.law-scene #screenCard .law-grid { gap: 6px; margin-top: 6px; } body.law-scene #screenCard .law-grid .btn { min-height: 46px; }
  body.law-scene .law-emotes { margin-top: 3px; } body.law-scene #screenCard .law-emotes .btn { width: auto; font-size: 17px; padding: 3px 10px; }
  body.law-scene #lawHelp { padding: 5px 8px !important; font-size: 14.5px !important; }
}
body.law-scene .btn.locked { background: #757575; }
body.law-scene .btn.gold { background: #F9A825; } body.law-scene .btn.teal { background: #00897B; } body.law-scene .btn.blue { background: #1E88E5; }
body.law-scene .sheet { background: #F3EBD3; border: 2px solid #9E8A5A; border-radius: 8px; padding: 8px 12px; font: 700 13px "Courier New", monospace;
  color: #3E2723; text-align: left; margin: 6px 0; }
body.law-scene .sheet b { display: block; text-align: center; color: #7A1F1A; letter-spacing: .1em; margin-bottom: 2px; }
body.law-scene .fine2 { font-size: 13px; opacity: .7; margin: 4px 0; }
@media (max-aspect-ratio: 1/1) {
  body.law-scene #screen { justify-content: center; align-items: flex-end; padding: 0 10px max(10px, env(safe-area-inset-bottom)); background: linear-gradient(180deg, rgba(10,6,20,0) 45%, rgba(10,6,20,.6)); }
  body.law-scene #screenCard { max-height: 50vh; padding: 12px 14px; overflow: auto; }
  body.law-scene .sheet { font-size: 11.5px; padding: 5px 9px; }
  body.law-scene .law-grid .btn { min-height: 54px; font-size: 15px; }
}
@media (max-aspect-ratio: 1/1) and (max-height: 760px) { body.law-scene #screenCard { max-height: 60vh; padding: 9px 12px; } body.law-scene #screenCard h2 { margin: 0 0 2px; font-size: 21px; } body.law-scene .fine2 { margin: 2px 0; } }          /* (a short phone: Court and the clock under it were cut off) */
body.tv.law-scene #screenCard { width: min(640px, 100%); } body.tv.law-scene #screenCard .btn { font-size: 24px; }
/* ci/cardui2: the lawyers as rows — a face on a disc, the name + pitch, the fee a coin chip */
.law-lawyers h2 { display: flex; align-items: center; justify-content: center; gap: 8px; }
.law-lawyers .lw-h { display: inline-flex; width: 40px; height: 40px; border-radius: 50%; align-items: center; justify-content: center; background: radial-gradient(circle at 35% 30%, #fff, #E3EEFF 70%); }
.law-lawyers .lw-h .ic { width: 28px; height: 28px; }
.law-lawyers .lw-have { display: flex; align-items: center; justify-content: center; gap: 2px; opacity: 1; }
.law-lawyers .lw-coins { display: inline-flex; align-items: center; gap: 4px; padding: 2px 10px; border-radius: 999px; background: #FFF3C4; color: #5C4300; font-size: 14px; }
.law-lawyers .lw-coins .ic { width: 16px; height: 16px; } .law-lawyers .lw-note { opacity: .7; }
body.law-scene .law-lawyers .btn.lw-btn { padding: 8px 12px 8px 8px; min-height: 58px; }
.law-lawyers .lw { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; }
.law-lawyers .lw-ic { flex: none; width: 42px; height: 42px; border-radius: 50%; background: rgba(255, 255, 255, .92); display: inline-flex; align-items: center; justify-content: center; }
.law-lawyers .lw-ic .ic { width: 30px; height: 30px; }
.law-lawyers .lw-t { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.15; } .law-lawyers .lw-t small { opacity: .85; font-size: 12.5px; }
.law-lawyers .lw-fee { flex: none; display: inline-flex; align-items: center; gap: 4px; padding: 3px 11px 3px 6px; border-radius: 999px; background: #FFF3C4; color: #5C4300; font-variant-numeric: tabular-nums; box-shadow: inset 0 -2px 0 rgba(122, 90, 0, .18); }
.law-lawyers .lw-fee .ic { width: 18px; height: 18px; } .law-lawyers .lw-fee.free { background: #FFE1EE; color: #AD1457; }
body.law-scene .law-lawyers .btn.locked .lw-fee { background: #E0E0E0; color: #616161; }
@media (max-aspect-ratio: 1/1) and (max-width: 560px) { body.law-scene #screenCard.law-lawyers .btn.lw-btn { min-height: 50px; padding: 4px 12px 4px 8px; } }          /* (with Abba they are five rows: Back was under the edge) */
@media (max-height: 460px) { .law-lawyers .lw-note { display: none; } body.law-scene #screenCard.law-lawyers .btn.lw-btn { min-height: 46px; padding: 5px 10px 5px 6px; } .law-lawyers .lw-ic { width: 34px; height: 34px; } .law-lawyers .lw-ic .ic { width: 24px; height: 24px; } }
`);

const root = document.createElement("div");
root.id = "lawUI";
root.innerHTML = `<div class="law-head hidden"></div><div class="law-cap hidden"></div>
    <div class="law-bar hidden"><div class="track"><div class="fill"></div></div><div class="lbl"></div></div>
    <div class="law-toasts"></div><div class="law-meter hidden"></div><div class="law-pick hidden"></div><div class="law-bubbles"></div>`;
document.body.appendChild(root);
const fade = document.createElement("div");
fade.id = "lawFade";
document.body.appendChild(fade);
const $ = s => root.querySelector(s);
const head = $(".law-head"), cap = $(".law-cap"), bar = $(".law-bar"), toasts = $(".law-toasts"), meter = $(".law-meter"), pickEl = $(".law-pick"), bubbles = $(".law-bubbles");

export function header(html) { if (!html) head.classList.add("hidden"); else { head.innerHTML = iconize(html); head.classList.remove("hidden"); } }
/** The precinct she's taken to, by name (features/places: Lakewood's "Precinct 18½", Midwood's "70½th Precinct", Trooper
 *  Post 7…) — it used to say PRECINCT 18½ wherever she was hauled. Upper case, no leading "the". */
export function precinctName() {
    try { const n = ctx.civic && ctx.civic.names && ctx.civic.names(); const s = n && n.precinct && n.precinct.name; if (s) return s.replace(/^the /i, "").toUpperCase(); } catch (e) { /* no places */ }
    return "PRECINCT 18½";
}
/** Words for the plaque: a *direction* is played (core/showit — a burst / a sound), never printed; emoji → drawn icons. */
const plaqueText = t => { if (!t) return ""; t = String(t); if (!/</.test(t)) t = stage(t, null, { quiet: true }).text.replace(/^\s*(\p{Extended_Pictographic}\uFE0F?\s*)?[—–-]\s*/u, "$1").trim(); return iconize(t); };
let capT = 0;
const CAP_SECS = 3.4;            // (golden rule 12 d: one title, gone after a few seconds — unless its bar is still counting)
export function caption(html, sub = "") {
    clearTimeout(capT);
    if (!html) { cap.classList.add("hidden"); cap.classList.remove("gone"); cap.dataset.k = ""; return; }
    const k = html + "|" + sub;
    if (cap.dataset.k === k) return;
    cap.dataset.k = k;
    const t1 = plaqueText(html), t2 = plaqueText(sub);
    cap.innerHTML = (t1 || t2) + (t1 && t2 ? `<small>${t2}</small>` : "");
    cap.classList.remove("hidden", "pop", "gone"); void cap.offsetWidth; cap.classList.add("pop");
    const settle = () => { if (cap.dataset.k !== k) return; if (!bar.classList.contains("hidden")) { capT = setTimeout(settle, 1000); return; } cap.classList.add("gone"); };
    capT = setTimeout(settle, CAP_SECS * 1000);
}
export function progress(frac, label) {
    if (frac == null) { bar.classList.add("hidden"); return; }
    bar.classList.remove("hidden");
    bar.querySelector(".fill").style.width = (Math.max(0, Math.min(1, frac)) * 100).toFixed(1) + "%";
    const l = bar.querySelector(".lbl");
    if (l.innerHTML !== label) l.innerHTML = label || "";
}
export function toast(text, cls = "") {
    const t = document.createElement("div");
    t.className = "law-toast " + cls;
    t.textContent = stage(text, null, { el: t }).text;                   // (🎬 never a *direction* on screen)
    toasts.appendChild(t);
    while (toasts.children.length > 3) toasts.firstChild.remove();
    setTimeout(() => t.remove(), 1900);
}
/** Toast that shows whether or not the driving HUD is up. */
export function say(text, cls = "") { if (document.getElementById("hud").classList.contains("hidden")) toast(text, cls); else H.toast(text, cls); }

export function fadeTo(on, ms = 600) {
    fade.classList.remove("flash");
    fade.style.transitionDuration = ms + "ms";
    fade.classList.toggle("on", !!on);
}
export function flashWhite() {
    fade.classList.add("flash"); fade.classList.add("on");
    fade.style.opacity = "0.85";
    requestAnimationFrame(() => { fade.classList.remove("flash"); fade.style.transitionDuration = "380ms"; fade.style.opacity = ""; fade.classList.remove("on"); });
}

// ── world-anchored speech bubbles ────────────────────────────────────────
const _v = new THREE.Vector3();
let said = 0;
const live = new Map();   // key → { el, obj, y, until }
/** Show `text` over a 3D object (or Vector3) for `sec` seconds. */
export function bubble(key, obj, text, { who = "", y = 2.1, sec = 3 } = {}) {
    let b = live.get(key);
    if (!b) { const el = document.createElement("div"); el.className = "law-bubble"; bubbles.appendChild(el); b = { el }; live.set(key, b); }
    b.obj = obj; b.y = y; b.until = performance.now() + sec * 1000; b.n = ++said; b.look = 0;
    const sp = stage(text, obj, { el: b.el });                            // 🎬 core/showit.js
    fill(b.el, sp, { html: (who ? `<b>${who}</b>` : "") + sp.text });
    b.el.style.display = "";
}
export function clearBubbles() { for (const b of live.values()) b.el.remove(); live.clear(); }
const keepClear = () => {
    const out = [];
    for (const e of [head, cap, bar]) if (!e.classList.contains("hidden") && !e.classList.contains("gone")) { const r = e.getBoundingClientRect(); if (r.width > 0) out.push(r); }
    return out;
};
/** Call every frame from the scene that owns the bubbles. */
export function updateBubbles(camera) {
    const now = performance.now(), W = window.innerWidth, Hh = window.innerHeight;
    const clear = live.size ? keepClear() : [];          // (once, before anything is moved: asked for each bubble, the page was laid out anew for each)
    const placed = [];          // (the newest first: two in the cell talk at once and the one's words lay across the other's)
    for (const [k, b] of [...live].sort((p, q) => q[1].n - p[1].n)) {
        if (now > b.until) { b.el.remove(); live.delete(k); continue; }
        if (b.obj.isObject3D) { b.obj.getWorldPosition(_v); _v.y += b.y; } else _v.set(b.obj.x, b.obj.y + b.y, b.obj.z);
        _v.project(camera);
        if (_v.z > 1 || _v.z < -1) { b.el.style.display = "none"; continue; }
        b.el.style.display = "";
        // (ci/polish5: kept on screen by its OWN half-width — a fixed 90 px shoved a small "❓" well in from a corner, its
        //  tail pointing at nobody)
        if (!b.bw || now > (b.look || 0)) { b.bw = b.el.offsetWidth || 0; b.bh = b.el.offsetHeight || 0; b.look = now + 400; }          // (its size: when its words are new, and now and then — foot/bubbles.js does the same)
        const bw = b.bw, bh = b.bh, sx = (_v.x + 1) / 2 * W, sy = (1 - _v.y) / 2 * Hh, m = bw ? Math.min(bw / 2 + 8, W / 2) : 90;
        const x = Math.max(m, Math.min(W - m, sx));
        let y = Math.max(60, Math.min(Hh - 20, sy));
        // (ci/artpass2: a bubble never sits on the plaque / its bar / the header — it slides down under them)
        for (const r of clear) if (x + bw / 2 > r.left && x - bw / 2 < r.right && y > r.top && y - bh < r.bottom) y = Math.max(y, r.bottom + bh + 12);
        // (ci/polish1: + the one safe area every world bubble keeps to — hud.js › bubbleSpot)
        const sp = bw ? H.bubbleSpot(x, Math.min(Hh - 20, y), bw, bh, 9) : { x, y: Math.min(Hh - 20, y) };
        // (an older line goes above the newer one; no room up there, it waits unseen till that is gone)
        let lost = false;
        if (bw) {
            const on = yy => placed.find(o => Math.abs(o.x - sp.x) < (o.w + bw) / 2 + 4 && yy > o.y - o.h - 4 && yy - bh < o.y + 12), o = on(sp.y);
            if (o) { const up = o.y - o.h - 12; if (!on(up) && up - bh > 8 && Math.abs(H.bubbleSpot(sp.x, up, bw, bh, 9).y - up) < 2) sp.y = up; else lost = true; }
            if (!lost) placed.push({ x: sp.x, y: sp.y, w: bw, h: bh });
        }
        if (lost !== !!b.lost) { b.lost = lost; b.el.style.visibility = lost ? "hidden" : ""; }
        // (the tail points AT the speaker: it slides along the edge toward them; pushed below them, it points up — foot/bubbles.js)
        const under = !!bw && sp.y - bh > sy - 2, tx = H.tailShift(sx - sp.x, bw / 2);
        if (under !== !!b.under) { b.under = under; b.el.classList.toggle("under", under); }
        if (tx !== b.tx) { b.tx = tx; b.el.style.setProperty("--tx", tx + "px"); }
        b.el.style.left = sp.x + "px";
        b.el.style.top = (sp.y + (under ? 10 : 0)) + "px";
    }
}

// ── the jury-mood meter ──────────────────────────────────────────────────
export function juryMeter(court) {
    if (!court || !court.factors.length) { meter.classList.add("hidden"); root.style.removeProperty("--under-meter"); return; }
    const lp = Math.max(0.04, Math.min(0.96, 0.5 + (court.lean || 0) * 0.22));
    meter.innerHTML = `<div class="t">⚖️ JURY MOOD</div><div class="g"><div class="n" style="left:${(lp * 100).toFixed(1)}%"></div></div>` +
        court.factors.slice(-3).map(f => `<div class="f ${f.a >= 0 ? "p" : "m"}">${f.a >= 0 ? "▲" : "▼"} ${f.t}</div>`).join("");
    meter.classList.remove("hidden", "blip"); void meter.offsetWidth; meter.classList.add("blip");
    root.style.setProperty("--under-meter", `${meter.offsetTop + meter.offsetHeight + 8}px`);      // (upright the verdict goes under it: the card lay across "GUILTY")
}

// ── the lockpick bar ─────────────────────────────────────────────────────
export function lockpick(lk, hintHtml) {
    if (!lk) { pickEl.classList.add("hidden"); return; }
    // (ci/artpass2) drawn, not typed: a big padlock that springs open on a win, the pins as little brass pins that pop up
    //  when set, the strikes as drawn ✕ marks that light red — the words "STRIKES" + emoji circles are hidden text
    if (pickEl.classList.contains("hidden") || !pickEl.querySelector(".track")) {
        pickEl.innerHTML = `<div class="pk-lock">${icon("lock", { size: 44 })}</div><h3>PICK THE LOCK</h3><div class="hint"></div><div class="track"><div class="zone"></div><div class="needle"></div></div>
            <div class="row pins"></div><div class="row strikes"></div>`;
        pickEl.classList.remove("hidden");
    }
    const lock = pickEl.querySelector(".pk-lock"), st = lk.result === "win" ? "win" : lk.result === "lose" ? "lose" : "";
    if (lock.dataset.st !== st) { lock.dataset.st = st; lock.innerHTML = icon(st === "win" ? "unlock" : "lock", { size: 44 }); }
    pickEl.querySelector(".hint").innerHTML = iconize(lk.result === "win" ? "🔓 CLICK! You're out!" : lk.result === "lose" ? "🚨 CAUGHT! Back to your cell." : hintHtml);
    const z = pickEl.querySelector(".zone");
    z.style.left = ((lk.zoneC - lk.zoneW / 2) * 100).toFixed(2) + "%";
    z.style.width = (lk.zoneW * 100).toFixed(2) + "%";
    pickEl.querySelector(".needle").style.left = (lk.pos * 100).toFixed(2) + "%";
    const pk = pickEl.querySelector(".pins"), pins = Array.from({ length: lk.pins }, (_, i) => `<span class="pk-pin${i < lk.done ? " on" : ""}"><i></i></span>`).join("");
    if (pk.dataset.v !== pins) { pk.dataset.v = pins; pk.innerHTML = pins; }
    const sk = pickEl.querySelector(".strikes"), strikes = `<span class="sr">STRIKES </span>` + Array.from({ length: lk.maxMiss }, (_, i) => `<span class="pk-x${i < lk.misses ? " on" : ""}">${icon("close", { size: 20 })}</span>`).join("");
    if (sk.dataset.v !== strikes) { sk.dataset.v = strikes; sk.innerHTML = strikes; }
    pickEl.classList.toggle("missed", (lk.missFx || 0) > 0);
}

export function hideAll() {
    header(""); caption(""); progress(null); juryMeter(null); lockpick(null); clearBubbles();
}

// ── driving HUD: wanted stars + meters ───────────────────────────────────
let hudEl = null;
export function wantedHud(info) {
    if (!info) { if (hudEl) { hudEl.remove(); hudEl = null; } return; }
    if (!hudEl || !hudEl.isConnected) {
        hudEl = document.createElement("div");
        hudEl.className = "law-wanted";
        H.hudSlot("right").appendChild(hudEl);
        H.objective(hudEl, { prio: H.OBJ.chase, id: "chase", icon: "🚨" });      // (ci/hud: the play HUD's objective line)
    }
    // a clean GTA-style star row: lit stars, dim slots; the lit ones FLASH while the cops search for her
    const prev = +(hudEl.dataset.stars || 0);
    const stars = Array.from({ length: 5 }, (_, i) => `<b class="${i < info.stars ? "on" : "off"}${i < info.stars && i >= prev && prev > 0 ? " new" : ""}">★</b>`).join("");
    const m = (frac, label, color) => frac > 0.02 ? `<div class="mtr"><div class="track"><div class="fill" style="width:${(frac * 100).toFixed(0)}%;background:${color}"></div></div><div class="lbl">${label}</div></div>` : "";
    const crew = info.crew ? `<div class="crew">${info.crew.tag}</div>` : "";
    if (info.crew && info.crew.hint) info.hint = info.crew.hint;
    const html = `${crew}${info.tag ? `<div class="tag ${info.fug ? "fug" : ""} ${info.cls || ""} ${info.search ? "search" : info.blink ? "blink" : ""}">${info.tag}</div>` : ""}
        ${info.stars ? `<div class="stars ${info.stars >= 4 ? "hot" : ""} ${info.search ? "search" : ""}">${stars}</div>` : ""}
        ${m(info.bust || 0, "BUSTED", "#FF1744")}${m(info.evade || 0, info.evadeLabel || "LOSING THEM…", "#69F0AE")}${m(info.spot || 0, "👀 SPOTTED", "#FF8A80")}${m(info.radar || 0, "📡 RADAR", "#FFD740")}
        ${(info.meters || []).map(([f, l, c]) => m(Math.max(0.03, f), l, c)).join("")}${info.hint ? `<div class="hint hud-secondary">${info.hint}</div>` : ""}`;
    if (hudEl.dataset.h !== html) {
        hudEl.dataset.h = html; hudEl.innerHTML = html;
        // the "new star" pop plays once
        if (info.stars !== prev) requestAnimationFrame(() => hudEl && hudEl.querySelectorAll(".stars b.new").forEach(b => b.addEventListener("animationend", () => b.classList.remove("new"), { once: true })));
    }
    hudEl.dataset.stars = info.stars;
}

