// features/phone — THE PHONE AS A GAME UI (ci/phoneui, 2026-12-05; the owner: "polished as if it's a real game going to game
// people who are gonna judge this harshly"). Loaded after style.js and layered on it — presentation only:
//   · the world behind the handset steps back (a dim over the whole screen, the HUD under it)
//   · a drawn wallpaper (dusk sky, sun, hills, a skyline, the road) instead of a flat gradient; a legible status bar
//   · app tiles that pop in one after another, a press squash; an app opens with a quick scale-in, the status bar takes
//     its colour; the header is the app's tile + its name
//   · rows are cards: a rounded-square picture tile, a bold name, numbers as chips; people are drawn faces (faces.js)
//   · section labels, a lock banner for "not now", a pin button
// Every motion ≤ 200 ms and off under prefers-reduced-motion. Style page: 3d/docs/ui-style.md.
import { css } from "../../core/ctx.js";

const WALL = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 600" preserveAspectRatio="xMidYMax slice">
<circle cx="226" cy="392" r="50" fill="#ffb59a" opacity=".55"/><circle cx="226" cy="392" r="36" fill="#ffc9a3"/>
<path fill="#e46a9a" d="M0 404l46-26 40 18 52-34 46 30 50-22 66 30v200H0z"/>
<path fill="#b83f7f" d="M0 440h18v-22h16v-16h14v26h12v-40h20v38h10v-18h18v22h14v-30h10v-10h8v40h16v-24h22v20h12v-36h18v28h12v-14h16v26h14v-20h22v26h10v-18h18V600H0z"/>
<path fill="#e8679a" opacity=".55" d="M24 424h4v4h-4zm16-10h4v4h-4zm42-2h4v4h-4zm0 10h4v4h-4zm60-6h4v4h-4zm56-12h4v4h-4zm0 10h4v4h-4zm52 4h4v4h-4z"/>
<path fill="#8d2a6c" d="M0 470l60-14 70 10 80-16 90 12v138H0z"/>
<path fill="#5e1b4f" d="M0 506l300-12v106H0z"/>
<path fill="#3d1238" d="M128 498l44-2 70 104H58z"/>
<path fill="none" stroke="#ffd36e" stroke-width="3" stroke-dasharray="10 12" d="M151 500l1 100"/>
</svg>`);

css("phone-look", `
/* ── the world behind steps back ── */
body.phone-open #screen { background: radial-gradient(120% 90% at 70% 60%, rgba(30, 14, 38, .38), rgba(18, 8, 24, .72)); }
@media (max-aspect-ratio: 1/1) { body.phone-open #screen { background: linear-gradient(180deg, rgba(18, 8, 24, .62), rgba(30, 14, 38, .5) 40%, rgba(18, 8, 24, .72)); } }
body .card.lphone { background: linear-gradient(150deg, #5a4062, #241629 55%, #140b18); box-shadow: inset 0 0 0 2px #7d6683, inset 0 0 0 5px #1a1020, 0 22px 60px rgba(0, 0, 0, .55); }

/* the HUD steps out while the phone is up (it sat half under the handset on a phone on its side) */
#hud { transition: opacity .14s ease-out; }
body.phone-open #hud { opacity: 0; pointer-events: none; }

/* ── wallpaper + status bar ── */
.lp-scr { background: url("${WALL}") center bottom / cover no-repeat, linear-gradient(180deg, #4b2a7b 0%, #a94a9c 34%, #ff8fa8 62%, #ffc59a 100%); }
.lp-status { position: relative; z-index: 2; text-shadow: 0 1px 2px rgba(40, 10, 40, .55); }
.lp-status .lp-time { font-size: 14px; font-variant-numeric: tabular-nums; }
.lp-scr.in-app .lp-status { background: var(--sa); text-shadow: none; transition: background .16s; }
.lp-scr.in-app .lp-notch { background: #140b18; }
.lp-big { font-variant-numeric: tabular-nums; letter-spacing: -1px; text-shadow: 0 3px 0 rgba(60, 10, 60, .25), 0 6px 18px rgba(40, 8, 50, .35); }
.lp-hello { align-self: center; max-width: 92%; padding: 3px 12px; border-radius: 999px; background: rgba(30, 12, 40, .28); }
.lp-hello:empty { visibility: hidden; }

/* ── app tiles ── */
.lp-ic { box-shadow: inset 0 -4px 0 rgba(0, 0, 0, .18), inset 0 2px 0 rgba(255, 255, 255, .35), 0 6px 12px rgba(40, 8, 40, .35); }
.lp-ic::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: linear-gradient(170deg, rgba(255, 255, 255, .28), rgba(255, 255, 255, 0) 46%); }
.lp-ic .ic { width: 1.45em; height: 1.45em; --ic-line: #2b1b2e; }
.lp-nm { font-weight: 600; letter-spacing: .01em; text-shadow: 0 1px 0 rgba(40, 8, 40, .6), 0 2px 6px rgba(40, 8, 40, .5); }
.lp-app { transition: transform .12s cubic-bezier(.2, .8, .2, 1); }
.lp-app:active { transform: scale(.92); }
.lp-app.focus { background: rgba(255, 255, 255, .16); }
.lp-grid .lp-app { animation: lpTile .2s cubic-bezier(.2, .8, .2, 1) both; animation-delay: calc(var(--i, 0) * 18ms); }
@keyframes lpTile { from { opacity: 0; transform: translateY(10px) scale(.86); } to { opacity: 1; transform: none; } }
.lp-badge { animation: lpBadge .24s cubic-bezier(.3, 1.6, .5, 1) both; animation-delay: .12s; }
@keyframes lpBadge { from { transform: scale(0); } to { transform: none; } }

/* the notification cards: frosted glass, the person's face, one line */
.lp-notif { background: rgba(255, 255, 255, .9); border-radius: 18px; padding: 8px 12px 8px 8px; min-height: 52px;
  box-shadow: 0 4px 0 rgba(40, 8, 40, .12), 0 6px 16px rgba(40, 8, 40, .22); animation: lpNote .2s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes lpNote { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }
.lp-notif .lp-av { width: 38px; height: 38px; border-radius: 12px; }
.lp-cnt { font-style: normal; display: inline-block; min-width: 18px; padding: 0 5px; margin-left: 4px; border-radius: 999px; background: #ff3b30; color: #fff;
  font-size: 11px; line-height: 18px; text-align: center; vertical-align: 2px; }
.lp-one { -webkit-line-clamp: 1 !important; }

/* ── the bottom bar ── */
.lp-fb { background: rgba(20, 8, 26, .42); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .14); transition: transform .1s; }
.lp-fb:active { transform: scale(.94); }
.lp-scr.in-app .lp-foot { background: #FFF8EE; }
.lp-scr.in-app .lp-fb { background: rgba(43, 27, 46, .08); color: var(--ink); box-shadow: none; }
.lp-scr.in-app .lp-hb { background: rgba(43, 27, 46, .35); }

/* ── an app: a quick scale-in, its tile + name as the header ── */
.lp-appv { background: #FFF8EE; animation: lpApp .18s cubic-bezier(.2, .8, .2, 1) both; transform-origin: 50% 70%; }
@keyframes lpApp { from { opacity: 0; transform: scale(.93); } to { opacity: 1; transform: none; } }
.lp-head { gap: 10px; padding: 8px 14px 12px; font-size: 20px; letter-spacing: .01em; box-shadow: none; position: relative;
  background: linear-gradient(120deg, var(--a), var(--b)); }
.lp-head b { text-shadow: 0 2px 0 rgba(0, 0, 0, .16); }
.lp-hic { flex: none; width: 36px; height: 36px; border-radius: 11px; display: inline-flex; align-items: center; justify-content: center; font-size: 22px;
  background: rgba(255, 255, 255, .92); box-shadow: inset 0 -3px 0 rgba(0, 0, 0, .1), 0 2px 0 rgba(0, 0, 0, .15); }
.lp-hic .ic { width: 26px; height: 26px; }
.lp-appbody { background: #FFF8EE; border-radius: 20px 20px 0 0; margin-top: -10px; position: relative; padding-top: 12px; }

/* rows → cards */
.lphone .btn.lp-row { border-radius: 18px; min-height: 58px; padding: 8px 12px 8px 8px; gap: 12px; background: #fff;
  box-shadow: 0 3px 0 rgba(43, 27, 46, .09), 0 2px 10px rgba(43, 27, 46, .06); transition: transform .1s cubic-bezier(.2, .8, .2, 1); }
.lphone .btn.lp-row:active { transform: scale(.97); }
.lphone .btn.lp-row.lp-mini { min-height: 44px; border-radius: 14px; box-shadow: none; background: rgba(43, 27, 46, .07); }
.lp-av { width: 42px; height: 42px; border-radius: 13px; font-size: 22px; background: color-mix(in srgb, var(--c, #F48FB1) 22%, #fff);
  box-shadow: inset 0 -3px 0 rgba(43, 27, 46, .08); }
.lp-av .ic, .lphone .btn.lp-row .lp-av .ic { width: 28px; height: 28px; }
.lp-av.lp-fav { overflow: hidden; align-items: flex-end; background: color-mix(in srgb, var(--c, #F48FB1) 30%, #fff); }
.lp-av.lp-fav .lp-face { width: 112%; height: 112%; margin-bottom: -2px; }
.lp-chat-h .lp-av.lp-fav, .lp-card .lp-av.lp-fav { width: 46px; height: 46px; }
.lp-initial { font: 700 20px var(--font); color: #fff; text-shadow: 0 2px 0 rgba(0, 0, 0, .2); }
.lp-tx b { font-size: 15.5px; } .lp-tx small { font-size: 12.5px; opacity: .66; }
.lp-meta { font-size: 11.5px; }
.lp-go { padding: 6px 12px; font-size: 13px; font-weight: 700; box-shadow: inset 0 -2px 0 rgba(0, 0, 0, .18); }
.lp-goic { width: 40px; height: 40px; padding: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 13px; font-size: 20px; }
.lp-goic .ic, .lphone .btn.lp-row .lp-goic .ic { width: 24px; height: 24px; --ic-line: #2b1b2e; }
.lp-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 3px; }
.lp-chip { font-style: normal; display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px 2px 6px; border-radius: 999px; font-size: 12px; font-weight: 700;
  font-variant-numeric: tabular-nums; background: color-mix(in srgb, var(--a, #E91E63) 14%, #fff); color: #4a2a44; }
.lp-chip .ic, .lphone .btn.lp-row .lp-chip .ic { width: 16px; height: 16px; }
.lp-chip.lp-live { background: #dff6e4; color: #1d6b31; } .lp-chip.lp-live::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: #43c463; }
/* a setting that's on / off: a switch, not a word */
.lp-sw { flex: none; width: 40px; height: 24px; border-radius: 999px; background: #d9cfd8; position: relative; display: block; transition: background .14s; }
.lp-sw::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, .3); transition: transform .14s cubic-bezier(.2, .8, .2, 1); }
.lp-sw.on { background: #43c463; } .lp-sw.on::after { transform: translateX(16px); }
.ow-sec { font-weight: 700; letter-spacing: .06em; color: #9a6f8e; }
.lp-card { border-left: none; border-radius: 18px; box-shadow: 0 3px 0 rgba(43, 27, 46, .08); background: #fff; }
.lp-card.lp-on { background: color-mix(in srgb, var(--a, #E91E63) 16%, #fff); box-shadow: inset 0 0 0 2px var(--a, #E91E63); }
.lp-hero { flex-direction: column; text-align: center; padding: 16px 12px 14px; }
.lp-hero .lp-av { width: 64px; height: 64px; border-radius: 20px; font-size: 34px; } .lphone .lp-hero .lp-av .ic { width: 42px; height: 42px; }
.lp-hero .lp-chips { justify-content: center; }
.lp-hero .lp-tx { align-items: center; } .lp-hero .lp-tx b { font-size: 19px; }

/* section labels, where-am-I, the "not now" lock, small print */
.lp-sec { margin: 6px 4px 0; font-size: 11px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: #9a6f8e; display: flex; align-items: center; gap: 6px; }
.lp-sec .ic { width: 16px; height: 16px; }
.lp-where { align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px 4px 8px; border-radius: 999px; font-size: 13px;
  background: color-mix(in srgb, var(--a, #E91E63) 13%, #fff); color: #4a2a44; }
.lp-where .ic { width: 18px; height: 18px; }
.lp-note { color: #7b3f68; }
.lp-lock { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 12px; border-radius: 16px; margin: 0; flex: none;
  background: #2b1b2e; color: #fff; font-size: 14px; } .lp-lock .ic { width: 22px; height: 22px; --ic-line: #fff; }
.lp-fine { font-size: 11.5px; opacity: .5; }
.lp-tip .ic { width: 18px; height: 18px; vertical-align: -4px; }
.lp-empty { padding: 18px 8px; }

/* 💼 jobs waiting: the jobs as a strip of pictures + a count */
.lp-jobswait { flex-direction: column; align-items: center; gap: 8px; padding: 14px 10px; }
.lp-strip { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }
.lp-jobswait .lp-chip { --a: #FFA000; }
.lp-strip i { font-style: normal; width: 40px; height: 40px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center;
  background: color-mix(in srgb, var(--a, #FFA000) 16%, #fff); font-size: 22px; } .lp-strip .ic { width: 28px; height: 28px; }

/* 💬 Messages' shelf (lookpass6 F): her status rows as small tiles under the chats — 3 across upright, more on a wide phone */
.lp-sec { flex: none; margin: 8px 4px 0; font-size: 12px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: #8a6f8f; }
.lp-tiles.lp-shelf { grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 6px; }
/* (lookpass7 E: upright, "Your stuff" is ONE row of four — smaller tiles, names on two short lines) */
@media (max-aspect-ratio: 1/1) {
  .lp-tiles.lp-shelf { grid-template-columns: repeat(auto-fill, minmax(68px, 1fr)); gap: 5px; }
  .lphone .btn.lp-row.lp-tile.lp-stile { min-height: 76px; padding: 7px 2px 5px; gap: 3px; }
  .lp-stile .lp-av { width: 38px; height: 38px; border-radius: 12px; } .lphone .btn.lp-row.lp-tile.lp-stile .lp-av .ic { width: 25px; height: 25px; }
  .lp-stile .lp-tx b { font-size: 11.5px; line-height: 1.1; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: break-word; }
}
.lphone .btn.lp-row.lp-tile.lp-stile { min-height: 84px; padding: 8px 4px 6px; gap: 4px; }
.lp-stile .lp-av { width: 42px; height: 42px; border-radius: 13px; font-size: 22px; } .lphone .btn.lp-row.lp-tile.lp-stile .lp-av .ic { width: 28px; height: 28px; }
.lp-stile .lp-tx b { font-size: 12.5px; line-height: 1.1; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.lp-stile .lp-meta { top: 4px; right: 5px; }
/* 📞 contacts: a grid of tiles (a picture + a name) */
.lp-tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; flex: none; }
.lphone .btn.lp-row.lp-tile { flex-direction: column; justify-content: center; align-items: center; text-align: center; gap: 6px; min-height: 104px; padding: 10px 6px 8px; position: relative; }
.lp-tile .lp-av { width: 52px; height: 52px; border-radius: 16px; font-size: 28px; } .lphone .btn.lp-row.lp-tile .lp-av .ic { width: 34px; height: 34px; }
.lp-tile .lp-tx { align-items: center; flex: none; } .lp-tile .lp-tx b { font-size: 14px; line-height: 1.15; }
.lp-tile .lp-tx small { display: none; }
.lp-tile .lp-meta { position: absolute; top: 6px; right: 8px; font-size: 13px; color: #ff3b30; opacity: 1; font-weight: 700; }
.lp-tile .lp-meta .ic { width: 20px; height: 20px; }

/* 💬 a thread: each message beside the sender's face; bubbles like a chat app */
.lp-msg { display: flex; align-items: flex-end; gap: 6px; align-self: flex-start; max-width: 92%; animation: lpNote .18s cubic-bezier(.2, .8, .2, 1) both; }
.lp-msg .lp-bub { max-width: none; border-left: none; border-radius: 18px 18px 18px 6px; box-shadow: 0 2px 0 rgba(43, 27, 46, .08); }
.lp-mface { flex: none; width: 30px; height: 30px; border-radius: 50%; overflow: hidden; display: inline-flex; align-items: flex-end; justify-content: center;
  background: color-mix(in srgb, var(--c, #F48FB1) 30%, #fff); }
.lp-mface .lp-face { width: 112%; height: 112%; margin-bottom: -2px; } .lp-mface .lp-initial { font-size: 14px; align-self: center; }
/* 📝 Ima's list: a checklist — drawn boxes, a tick when done, the next one lit */
.lp-prog { flex: none; height: 10px; border-radius: 999px; background: rgba(43, 27, 46, .1); overflow: hidden; margin: 0 2px; }
.lp-prog i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #ff4f9a, #ffb02e); transition: width .3s; }
.lp-check .lp-bub.lp-ci { align-self: stretch; max-width: none; display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-left: none; border-radius: 16px;
  font-size: 15px; box-shadow: 0 2px 0 rgba(43, 27, 46, .08); }
.lp-box { flex: none; width: 24px; height: 24px; border-radius: 8px; border: 2.5px solid #2b1b2e; background: #fff; display: inline-flex; align-items: center; justify-content: center; font-style: normal; box-sizing: border-box; }
.lp-ci.done .lp-box { background: #43c463; border-color: #2b1b2e; color: #fff; animation: lpTick .25s cubic-bezier(.3, 1.6, .5, 1) both; }
@keyframes lpTick { from { transform: scale(.4); } to { transform: none; } }
.lp-ci.done .lp-ci-tx { text-decoration: line-through; text-decoration-thickness: 2px; opacity: .55; }
.lp-ci.next { box-shadow: inset 0 0 0 2.5px #ff4f9a, 0 2px 0 rgba(43, 27, 46, .08); background: #fff4f8; }
.lp-ci.next .lp-box { border-color: #ff4f9a; animation: lpNext 1.2s ease-in-out infinite; }
@keyframes lpNext { 50% { transform: scale(1.1); } }
.lp-ci-ic { flex: none; display: inline-flex; } .lp-ci-tx { flex: 1; min-width: 0; }
.lp-check .lp-sign { align-self: center; border-left: none; text-align: center; background: #FFE1EE; }
@media (prefers-reduced-motion: reduce) { .lp-msg, .lp-ci.done .lp-box, .lp-ci.next .lp-box { animation: none; } }

/* 📻 the radio: a little player */
.lp-card.lp-now { flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 16px 12px 14px; color: #fff;
  background: radial-gradient(120% 90% at 50% 0%, #9b6bff, #4527A0); box-shadow: 0 3px 0 rgba(43, 27, 46, .2); }
.lp-now .lp-tx { align-items: center; } .lp-now .lp-tx b { font-size: 18px; } .lp-now .lp-tx small { opacity: .85; -webkit-line-clamp: 2; }
.lp-vinyl { width: 92px; height: 92px; border-radius: 50%; display: flex; align-items: center; justify-content: center; position: relative;
  background: repeating-radial-gradient(circle, #1d1424 0 3px, #2c2034 3px 5px); box-shadow: 0 6px 14px rgba(0, 0, 0, .35), inset 0 0 0 3px #120c16; }
.lp-vinyl::after { content: ""; position: absolute; inset: 8px; border-radius: 50%; background: linear-gradient(135deg, rgba(255, 255, 255, .22), transparent 40%); pointer-events: none; }
.lp-lbl { width: 42px; height: 42px; border-radius: 50%; background: #ffc62b; display: inline-flex; align-items: center; justify-content: center; font-size: 22px; box-shadow: 0 0 0 3px #ff4f9a; }
.lp-lbl .ic { width: 28px; height: 28px; }
.lp-now.on .lp-vinyl { animation: lpSpin 3s linear infinite; }
@keyframes lpSpin { to { transform: rotate(360deg); } }
.lp-now .lp-eq { width: 70px; height: 30px; } .lp-now .lp-eq i { width: 8px; background: #ffc62b; border-radius: 3px; }
.lp-now .lp-eq i:nth-child(5) { animation-delay: -.15s; }
@media (prefers-reduced-motion: reduce) { .lp-now.on .lp-vinyl, .lp-now .lp-eq i { animation: none; } .lp-now .lp-eq i { height: 14px; } }

/* 🗺️ the map: a soft pulse over "you are here" */
.lp-here { position: absolute; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; pointer-events: none;
  box-shadow: 0 0 0 3px rgba(233, 30, 99, .55); animation: lpHere 1.6s ease-out infinite; }
@keyframes lpHere { from { transform: scale(.55); opacity: 1; } to { transform: scale(1.5); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .lp-here { animation: none; opacity: .6; } }

/* sideways phone: tighter */
@media (max-height: 520px) {
  .lp-head { padding: 4px 12px 10px; font-size: 17px; } .lp-hic { width: 30px; height: 30px; border-radius: 9px; } .lp-hic .ic { width: 22px; height: 22px; }
  .lphone .btn.lp-row { min-height: 50px; } .lp-av { width: 38px; height: 38px; border-radius: 12px; }
  .lp-tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .lphone .btn.lp-row.lp-tile { min-height: 84px; padding: 6px 4px; }
  .lp-jobswait { flex-direction: row; flex-wrap: wrap; justify-content: center; padding: 8px; gap: 6px; } .lp-strip i { width: 32px; height: 32px; border-radius: 10px; } .lp-strip .ic { width: 22px; height: 22px; } .lp-tile .lp-av { width: 42px; height: 42px; border-radius: 13px; }
}
body.tv .lp-hic { width: 50px; height: 50px; border-radius: 15px; } body.tv .lp-hic .ic { width: 36px; height: 36px; }
body.tv .lp-av { width: 56px; height: 56px; border-radius: 17px; } body.tv .lp-chip { font-size: 15px; } body.tv .lp-sec { font-size: 15px; }
body.tv .lp-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } body.tv .lphone .btn.lp-row.lp-tile { min-height: 130px; }

@media (prefers-reduced-motion: reduce) {
  .lp-grid .lp-app, .lp-appv, .lp-notif, .lp-badge { animation: none; }
  .lp-app, .lp-fb, .lphone .btn.lp-row { transition: none; }
  .lp-app:active, .lp-fb:active, .lphone .btn.lp-row:active { transform: none; }
}
`);
