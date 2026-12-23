// features/computer/style.js — 💻 the look of the wide screen: a Dreidel laptop seen from her chair. Everything inside the screen is the Apps folder's own
// pages (features/apps draws them; `.lphone` round them gives them the phone's pieces), so a card here and a card there are the same card.
import { css } from "../../core/ctx.js";
import { BRAND } from "./data.js";

css("computer", `
body.computer-open .hs-radio { visibility: hidden; }
body.computer-open #screen { padding: max(6px, env(safe-area-inset-top)) max(6px, env(safe-area-inset-right)) max(6px, env(safe-area-inset-bottom)) max(6px, env(safe-area-inset-left)); justify-content: center; align-items: center;
  background: radial-gradient(90% 80% at 50% 45%, rgba(43, 27, 46, .35), rgba(20, 8, 26, .78)); }
body .card.lcomp { width: min(1120px, 100%); height: min(720px, 100%); max-height: none; max-width: none; padding: 0; border-radius: 24px; background: none; box-shadow: none; overflow: visible; text-align: left; display: flex; flex-direction: column; animation: lcIn .26s cubic-bezier(.2, .9, .3, 1); }
@keyframes lcIn { from { transform: scale(.72) translateY(6%); opacity: 0; } to { transform: none; opacity: 1; } }
.lc-lid { flex: 1; min-height: 0; padding: 10px; border-radius: 24px 24px 6px 6px; background: linear-gradient(160deg, color-mix(in srgb, ${BRAND.body} 82%, #fff), ${BRAND.body} 40%, ${BRAND.dark}); box-shadow: inset 0 2px 0 rgba(255, 255, 255, .35), 0 18px 50px rgba(0, 0, 0, .45); }
.lc-scr { position: relative; height: 100%; border-radius: 15px; overflow: hidden; display: flex; flex-direction: column; color: var(--ink); background: #FFF8EE; }
/* the bar on top of the screen */
.lc-bar { flex: none; display: flex; align-items: center; gap: 10px; height: 44px; padding: 0 8px 0 12px; color: #fff; background: linear-gradient(90deg, #2F3670, #4B4694); font-size: 15px; font-weight: 700; }
.lc-bar > .lc-top { flex: none; width: 22px; height: 22px; } .lc-bar > b { flex: 1; min-width: 0; font-size: 16px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lc-bar .lc-time { font-size: 14px; font-weight: 700; opacity: .85; }
.lc-b { border: none; cursor: pointer; flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 34px; min-width: 44px; padding: 3px 14px; border-radius: 12px; font: 700 14px var(--font); color: #fff; background: rgba(255, 255, 255, .16); }
.lc-b .glyph { height: 19px; min-width: 19px; font-size: 10px; background: #fff; color: var(--ink); } body.dev-touch .lc-b .glyph { display: none; }
body.dev-touch .lc-b { min-height: 40px; }
/* what is under it */
.lc-body { flex: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; position: relative; display: flex; flex-direction: column; gap: 8px; padding: 14px 16px 16px; }
.lc-body.lc-fill { padding: 0; overflow: hidden; }
.lc-body > .pa:not(.lc-make):not(.lc-home) { width: 100%; max-width: 620px; margin: 0 auto; box-sizing: border-box; }
/* the desktop */
.lc-body.lc-wall { color: #fff; background: radial-gradient(circle at 74% 71%, #FFE7B0 0 6.5%, rgba(255, 231, 176, .28) 6.8% 11%, transparent 11.4%), linear-gradient(180deg, #39408F 0%, #8A4F9E 38%, #C65B9B 62%, #FFB26B 100%); }
.lc-hills { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 42%; pointer-events: none; }
.pa.lc-home { position: relative; z-index: 1; gap: 14px; width: 100%; max-width: 980px; margin: 0 auto; }
.lc-gos { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; flex: none; }
.lphone .btn.lc-go { position: relative; width: 100%; min-height: 78px; justify-content: flex-start; text-align: left; gap: 12px; padding: 10px 14px; border-radius: 20px; background: rgba(255, 255, 255, .94); color: var(--ink); box-shadow: 0 4px 0 rgba(43, 20, 60, .28); }
.lphone .btn.lc-go.focus { transform: none; box-shadow: 0 0 0 4px ${BRAND.gold}, 0 4px 0 rgba(43, 20, 60, .28); }
.lc-go .pa-tile { width: 50px; height: 50px; border-radius: 15px; } .lc-go .pa-tile .ic { width: 32px; height: 32px; }
.lc-go > span:not(.pa-tile) { min-width: 0; flex: 1; } .lc-go b { display: block; font-size: 17px; line-height: 1.15; } .lc-go small { display: block; margin-top: 2px; font-size: 13px; font-weight: 600; line-height: 1.2; opacity: .68; }
.lc-home .pa-sec { opacity: .95; text-shadow: 0 1px 4px rgba(43, 20, 60, .5); margin-top: 0; } .lc-home .lp-note { color: #fff; text-align: left; margin: 0 4px; text-shadow: 0 1px 4px rgba(43, 20, 60, .5); }
.pa-grid.lc-grid { grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 10px 6px; }
.lphone .lc-home .btn.pa-app { color: #fff; } .lphone .lc-home .btn.pa-app.focus { background: rgba(255, 255, 255, .22); box-shadow: 0 0 0 3px ${BRAND.gold}; }
.lc-home .pa-app small { font-size: 13px; overflow-wrap: anywhere; text-shadow: 0 1px 4px rgba(43, 20, 60, .65); } .lc-home .pa-app .pa-tile { width: 58px; height: 58px; border-radius: 17px; } .lc-home .pa-app .pa-tile .ic { width: 37px; height: 37px; } .lc-home .pw-bang, .lc-home .pw-new, .lc-home .pg-mark { right: 14%; }
/* the strip under the screen */
.lc-deck { flex: none; display: flex; align-items: center; gap: 10px; height: 26px; margin: 0 -8px; padding: 0 20px; border-radius: 4px 4px 18px 18px; background: linear-gradient(180deg, ${BRAND.dark}, ${BRAND.body} 30%, ${BRAND.dark}); color: rgba(255, 255, 255, .8); font-size: 12px; font-weight: 700; letter-spacing: .08em; box-shadow: 0 10px 24px rgba(0, 0, 0, .4); }
.lc-deck > span { flex: 1; text-align: center; } .lc-deck .lc-b { display: none; }
.lc-toast { position: absolute; left: 50%; top: 4px; transform: translate(-50%, -8px); max-width: 86%; padding: 8px 18px; border-radius: 999px; background: rgba(26, 16, 32, .93); color: #fff; font-weight: 700; font-size: 14.5px; text-align: center; opacity: 0; pointer-events: none; transition: opacity .15s, transform .15s; z-index: 5; }
.lc-toast.on { opacity: 1; transform: translate(-50%, 0); }
/* the lid has just opened: the top spins once, then it's gone (it never waits for anything) */
.lc-spin { position: absolute; inset: 0; z-index: 6; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; color: #fff; background: #2F3670; pointer-events: none; animation: lcGone .75s ease forwards; font-weight: 800; letter-spacing: .1em; }
.lc-spin svg { width: 86px; height: 86px; animation: lcSpin .7s cubic-bezier(.3, 0, .3, 1); } @keyframes lcSpin { 0% { transform: scaleX(1) rotate(-14deg); } 20% { transform: scaleX(.12) rotate(-6deg); } 40% { transform: scaleX(1) rotate(3deg); } 60% { transform: scaleX(.12) rotate(6deg); } 80% { transform: scaleX(1) rotate(-3deg); } 100% { transform: none; } }
@keyframes lcGone { 0%, 62% { opacity: 1; } 100% { opacity: 0; visibility: hidden; } }
@media (prefers-reduced-motion: reduce) { .lc-spin svg { animation: none; } body .card.lcomp { animation: none; } }
/* pages with a list: two columns where there is room */
.lphone .lc-body .pa-row .lp-tx small { font-size: 13px; }
/* an upright phone: the laptop from edge to edge; Back and Close are under the screen, where her thumb is */
@media (max-aspect-ratio: 1/1) {
  body .card.lcomp { height: 100%; } .lc-lid { padding: 6px 6px 4px; border-radius: 20px 20px 4px 4px; } .lc-scr { border-radius: 15px 15px 8px 8px; }
  .lc-bar { height: 38px; } .lc-bar .lc-b { display: none; } .lc-body { padding: 12px 12px 14px; }
  .lc-deck { height: 54px; margin: 0; padding: 0 10px; } body .lc-deck .lc-b { display: inline-flex; min-height: 44px; min-width: 92px; font-size: 15px; background: rgba(255, 255, 255, .2); }
  .lc-gos { grid-template-columns: 1fr 1fr; gap: 10px; } .lphone .btn.lc-go { flex-direction: column; align-items: flex-start; gap: 8px; min-height: 124px; padding: 12px; }
  .lc-go > span:not(.pa-tile) { width: 100%; } .pa-grid.lc-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
/* a phone held sideways: every pixel of height is for the screen */
@media (max-height: 520px) and (min-aspect-ratio: 1/1) {
  body .card.lcomp { width: 100%; height: 100%; } .lc-lid { padding: 5px; border-radius: 16px; } .lc-scr { border-radius: 12px; } .lc-deck { display: none; }
  .lc-bar { height: 34px; padding: 0 5px 0 10px; } body.dev-touch .lc-b, .lc-b { min-height: 30px; padding: 2px 14px; } .lc-body { padding: 9px 12px 10px; }
  .lc-gos { grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 8px; } .lphone .btn.lc-go { min-height: 62px; padding: 7px 11px; gap: 9px; border-radius: 16px; } .lc-go .pa-tile { width: 40px; height: 40px; border-radius: 12px; } .lc-go .pa-tile .ic { width: 26px; height: 26px; } .lc-go b { font-size: 15.5px; }
  .pa.lc-home { gap: 9px; }
}
body.tv .card.lcomp { width: min(1720px, 100%); height: min(960px, 92vh); } body.tv .lc-bar { height: 60px; font-size: 20px; } body.tv .lc-bar > b { font-size: 24px; } body.tv .lc-bar .lc-time { font-size: 20px; } body.tv .lc-b { font-size: 19px; min-height: 46px; } body.tv .lc-b .glyph { height: 26px; min-width: 26px; font-size: 14px; }
body.tv .lc-go b { font-size: 24px; } body.tv .lc-go small { font-size: 18px; } body.tv .lphone .btn.lc-go { min-height: 112px; } body.tv .lc-body > .pa:not(.lc-make):not(.lc-home) { max-width: 960px; } body.tv .pa.lc-home { max-width: 1500px; } body.tv .lc-home .pa-app small { font-size: 18px; } body.tv .lc-toast { font-size: 20px; top: 8px; } body.tv .pa-grid.lc-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); }
`);
