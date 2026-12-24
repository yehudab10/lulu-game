// features/computer/kumquat.js — 🍊 WHAT IS ON A KUMQUAT'S SCREEN (roadmap 118). The same apps, the same drafts, the same programs as on a Dreidel, and nothing of a Dreidel about it:
// a white page, the thing she was doing in the middle of it, everything else in a bowl of round fruit, and ONE button. In a page it goes back; on the first page it puts the computer away.
// screen.js opens, draws and closes; this file only gives it a frame, a first page and a look. Nothing here runs by itself.
import { ctx, css } from "../../core/ctx.js";
import { glyph } from "../../input.js";
import * as UI from "../apps/ui.js";

const FRUIT = (c = "kq-fruit") => `<svg class="${c}" viewBox="0 0 40 48" aria-hidden="true"><path d="M21 9q9-10 17-4-6 8-17 4z" fill="#43A047"/><path d="M20 12l2-6" stroke="#2E7D32" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="19" cy="28" rx="14" ry="18" fill="#FF8A3D"/><path d="M29 16a14 18 0 0 1-7 29.6 14 18 0 0 0 7-29.6" fill="#E8590C" opacity=".55"/><ellipse cx="13" cy="21" rx="3" ry="6" fill="#fff" opacity=".6" transform="rotate(-18 13 21)"/></svg>`;
export const KL = {
    hi: h => (h < 5 ? "It's late, Lulu." : h < 12 ? "Good morning, Lulu." : h < 18 ? "Hello, Lulu." : "Good evening, Lulu."), go: "Go on with", first: "Start with", none: "There is nothing to set up.", back: "Back", away: "Put it away", phone: n => `${n} is right here.`,
};
/** The frame: o = { time, ink } (screen.js puts the page in #lcApp, the open apps in #lcTabs, the name in #lcTitle). */
export const frame = o => `<div class="lc-lid"><div class="lc-scr lphone"><div class="kq-top"><b id="lcTitle"></b><div class="lc-tabs" id="lcTabs"></div><span class="lc-time">${o.time}</span></div><div class="lc-body" id="lcApp"></div><div class="lc-toast" id="lcToast" role="status"></div>` +
    `<div class="kq-foot"><button class="kq-one nonav" data-lc="back" id="kqOne"><i>${FRUIT()}</i><span id="kqSay">${KL.back}</span>${glyph("back")}</button></div><div class="lc-spin kq-hello">${FRUIT("kq-grow")}</div></div></div>`;

/** The first page: what the Apps folder drew for a desktop, taken apart and laid out again (the same buttons, so what they do is the same). last: the draft she had open. */
export function home(el, last, hour) {
    const was = el.querySelector(".lc-home"); if (!was) return; const go = [...was.querySelectorAll(".lc-go")], mine = [...was.querySelectorAll(".lc-grid .pa-app")], notes = [...was.querySelectorAll(".lp-note")];
    const h = document.createElement("div"), pickOf = mine.find(b => b.dataset.draft === last) || mine.find(b => b.dataset.draft && b.dataset.draft !== "say") || null, start = pickOf || go.find(b => b.dataset.draft === "new") || go[0]; h.className = "pa lc-home kq-home";
    h.innerHTML = `<p class="kq-hi">${KL.hi(hour)}</p><div class="kq-mid"></div><div class="kq-bowl"><div class="kq-in"></div></div>`; const mid = h.querySelector(".kq-mid"), bowl = h.querySelector(".kq-in");
    if (start) { const t = start.querySelector(".pa-tile"), n = start.querySelector(pickOf ? "small" : "b"), b = document.createElement("button"); b.className = "btn kq-hero"; for (const [k, v] of Object.entries(start.dataset)) b.dataset[k] = v; b.innerHTML = `${t ? t.outerHTML : ""}<span><small>${pickOf ? KL.go : KL.first}</small><b>${UI.esc(n ? n.textContent : "")}</b></span>`; mid.append(b); if (!pickOf) start.remove(); }
    for (const b of go) if (b.isConnected || b !== start) { b.classList.add("kq-round"); bowl.append(b); }
    for (const b of mine) if (b !== pickOf) {          // (that one is in the middle)
        b.classList.add("kq-round"); bowl.append(b); } if (notes.length) for (const n of notes) mid.append(n); else if (!mine.length) mid.insertAdjacentHTML("beforeend", `<p class="lp-note">${KL.none}</p>`);
    was.replaceChildren(...h.childNodes); was.classList.add("kq-home");          // (the page itself stays: the Apps folder listens on it)
}
/** What the one button will do now. */
export function button(atHome) { const s = document.getElementById("kqSay"); if (s) s.textContent = atHome ? KL.away : KL.back; }
/** Her own Kumquat phone is the phone an app runs in beside its code: its frame. */
export function phone(card) { try { const m = ctx.phonestore && ctx.phonestore.live && ctx.phonestore.model(); if (!m || !m.finish) return; card.style.setProperty("--kq-ph", ctx.phonestore.caseHex && ctx.phonestore.caseHex() || m.finish[0]); card.style.setProperty("--kq-ph2", m.finish[1]); } catch (e) { /* no phone store */ } }

const K = "body .card.lcomp.sys-kumquat";
css("kumquat", `
.lcomp.sys-dreidel { --sy-a: #4553A8; --sy-ink: #2b1b2e; } .lcomp.sys-kumquat { --sy-a: #E8590C; --sy-ink: #4A3428; }
${K} .lc-lid { padding: 12px; border-radius: 46px; background: var(--lcb); box-shadow: 0 0 0 5px #FF8A3D, 0 18px 50px rgba(0, 0, 0, .42); }
${K} .lc-scr { background: #fff; border-radius: 35px; color: var(--sy-ink); }
.kq-top { flex: none; display: flex; align-items: center; gap: 12px; height: 46px; padding: 0 24px; font-size: 15px; } .kq-top > b { flex: 1; min-width: 0; font-size: 18px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .kq-top > b.gone { display: none; } .kq-top > b.gone + .lc-tabs { flex: 1; } .kq-top .lc-time { opacity: .55; font-weight: 600; }
${K} .btn.lc-tab { background: #F7F1E8; color: var(--sy-ink); border-radius: 999px; padding: 2px 10px 2px 4px; } ${K} .btn.lc-tab.on { background: #FFE6D2; } ${K} .btn.lc-tab .pa-tile, .kq-home .btn .pa-tile { border-radius: 50%; } ${K} .btn.lc-tab.focus { box-shadow: 0 0 0 3px var(--sy-a); }
${K} .lc-body { padding: 6px 24px 14px; } ${K} .lc-body.lc-fill { padding: 0; } ${K} .lc-body.lc-wall { background: #fff; color: var(--sy-ink); padding: 0; }
/* the one button */
.kq-foot { flex: none; display: flex; justify-content: center; align-items: center; height: 62px; } .kq-one { position: relative; display: inline-flex; align-items: center; gap: 9px; border: 0; background: none; cursor: pointer; font: 600 15px var(--font); color: var(--sy-ink); min-height: 54px; padding: 0 18px 0 8px; }
.kq-one i { width: 46px; height: 46px; border-radius: 50%; background: #FFF0E3; display: grid; place-items: center; box-shadow: inset 0 0 0 3px #FF8A3D; transition: transform .1s; } .kq-one:active i { transform: scale(.9); } .kq-fruit { width: 21px; height: 26px; } .kq-one .glyph { height: 20px; min-width: 20px; font-size: 11px; } body.dev-touch .kq-one .glyph { display: none; }
/* the first page */
${K} .pa.lc-home.kq-home { max-width: none; height: 100%; min-height: 100%; gap: 0; display: grid; grid-template-rows: auto minmax(min-content, 1fr) auto; box-sizing: border-box; }
.kq-hi { margin: 10px 24px 0; text-align: center; font-size: clamp(22px, 4.2vmin, 38px); font-weight: 500; letter-spacing: -.01em; } .kq-mid { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 8px 20px; }
.lphone .kq-home .btn.kq-hero { display: flex; flex-direction: column; align-items: center; gap: 12px; width: auto; min-width: 230px; background: none; box-shadow: none; color: var(--sy-ink); padding: 10px 20px 12px; border-radius: 34px; }
.kq-hero .pa-tile { width: clamp(92px, 19vmin, 168px); height: clamp(92px, 19vmin, 168px); box-shadow: 0 10px 26px rgba(232, 89, 12, .2); transition: transform .14s; } .kq-hero .pa-tile .ic { width: 52%; height: 52%; } .kq-hero:hover .pa-tile, .kq-hero.focus .pa-tile { transform: scale(1.05); } .kq-hero small { display: block; font-size: 14px; font-weight: 600; opacity: .6; } .kq-hero b { font-size: clamp(20px, 3.4vmin, 30px); font-weight: 600; } .kq-hero > span { text-align: center; }
.lphone .kq-home .btn.kq-hero.focus { transform: none; box-shadow: inset 0 0 0 3px #FF8A3D; } ${K} .kq-home .lp-note { color: var(--sy-ink); text-shadow: none; opacity: .65; text-align: center; margin: 0; }
.kq-bowl { background: #FBF1E4; border-radius: 50% 50% 0 0 / 34px 34px 0 0; padding: 20px 18px 14px; } .kq-in { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 6px; max-width: 900px; margin: 0 auto; max-height: 232px; overflow: auto; overscroll-behavior: contain; padding: 4px; }
.lphone .kq-in .btn.kq-round { position: relative; flex: 0 0 94px; width: 94px; min-height: 90px; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 5px; padding: 5px 3px; background: none; box-shadow: none; color: var(--sy-ink); border-radius: 24px; text-align: center; }
.lphone .kq-in .btn.kq-round.focus { transform: none; background: #fff; box-shadow: 0 0 0 3px #FF8A3D; } ${K} .kq-in .kq-round .pa-tile { width: 54px; height: 54px; border-radius: 50%; box-shadow: 0 3px 8px rgba(74, 52, 40, .16); } .kq-in .kq-round .pa-tile .ic { width: 32px; height: 32px; }
.lphone .kq-in .btn.lc-go.kq-round small { display: none; } .lphone .kq-in .btn.kq-round b, .lphone .kq-in .btn.pa-app.kq-round > small { display: block; font-size: 13px; font-weight: 600; line-height: 1.15; color: var(--sy-ink); text-shadow: none; opacity: 1; } .kq-in .kq-round > span:not(.pa-tile) { width: 100%; flex: none; } .kq-in .lp-badge { position: absolute; top: 2px; right: 16px; }
${K} .lc-home .pw-bang, ${K} .lc-home .pw-new, ${K} .lc-home .pg-mark { right: 14px; }
/* every page: round and quiet */
${K} .lc-body .btn.pa-btn, ${K} .lc-body .btn.lp-row { border-radius: 26px; } ${K} .lc-ph { background: linear-gradient(150deg, var(--kq-ph, #5a4062), var(--kq-ph2, #241629) 65%); }
.kq-hello { background: #fff !important; } .kq-hello .kq-grow { width: 92px; height: 110px; animation: kqGrow .62s cubic-bezier(.2, .9, .3, 1.3) both; } @keyframes kqGrow { from { transform: scale(.05); } } @media (prefers-reduced-motion: reduce) { .kq-hello .kq-grow { animation: none; } }
@media (max-aspect-ratio: 1/1) { ${K} .lc-lid { padding: 8px; border-radius: 38px; margin: 5px; } ${K} .lc-scr { border-radius: 31px; } .kq-top { height: 42px; padding: 0 20px; } ${K} .lc-body { padding: 4px 14px 12px; } .kq-foot { height: 70px; } .kq-in { max-height: 292px; } .lphone .kq-in .btn.kq-round { flex-basis: 76px; width: 76px; } .kq-bowl { padding: 20px 6px 10px; } }
@media (max-height: 520px) and (min-aspect-ratio: 1/1) { ${K} .lc-lid { padding: 6px; border-radius: 26px; margin: 5px; } ${K} .lc-scr { border-radius: 21px; } .kq-top { height: 32px; } .kq-top { padding-right: 176px; } .kq-top .lc-time { display: none; } .kq-foot { position: absolute; right: 8px; top: 2px; height: 38px; z-index: 3; } .kq-one { min-height: 38px; padding: 0 8px 0 4px; } .kq-one i { width: 34px; height: 34px; } .kq-fruit { width: 16px; height: 20px; }
  ${K} .pa.lc-home.kq-home { grid-template: "hi bowl" auto "mid bowl" minmax(0, 1fr) / minmax(0, 1fr) minmax(0, 1.25fr); } .kq-hi { grid-area: hi; font-size: 19px; margin: 6px 10px 0; } .kq-mid { grid-area: mid; padding: 2px 8px; } .kq-bowl { grid-area: bowl; border-radius: 40px 0 0 40px / 50% 0 0 50%; padding: 6px 8px 8px 20px; overflow: hidden; } .kq-in { max-height: 100%; } .kq-hero .pa-tile { width: 76px; height: 76px; } .lphone .kq-home .btn.kq-hero { gap: 5px; padding: 8px 20px 10px; min-width: 0; min-height: 0; border-radius: 26px; } }
body.tv .kq-top { height: 60px; font-size: 20px; } body.tv .kq-top > b { font-size: 26px; } body.tv .kq-one { font-size: 21px; } body.tv .kq-foot { height: 84px; } body.tv .kq-one i { width: 60px; height: 60px; } body.tv .kq-hi { font-size: 44px; } body.tv .lphone .kq-in .btn.kq-round { flex-basis: 132px; width: 132px; } body.tv .kq-in .kq-round .pa-tile { width: 78px; height: 78px; } body.tv .lphone .kq-in .btn.kq-round b, body.tv .lphone .kq-in .btn.pa-app.kq-round > small { font-size: 18px; } body.tv .kq-in { max-width: 1300px; }
/* something happened to it: a crack on the glass, or Getzel's tape */
.lc-crack { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 4; pointer-events: none; opacity: .8; } .lc-tape { position: absolute; z-index: 4; pointer-events: none; right: -26px; top: 58px; width: 128px; height: 25px; transform: rotate(38deg); background: rgba(226, 205, 150, .84); box-shadow: 0 1px 3px rgba(0, 0, 0, .25); }
`);
/** What happened to it, over the glass (never over a button's reach: it lets every touch through). how: 1 cracked, 2 taped. */
export const hurt = how => (how === 1 ? `<svg class="lc-crack" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.4" vector-effect="non-scaling-stroke"><path vector-effect="non-scaling-stroke" d="M100 9L88 15 91 24 79 28M88 15L80 11 74 14M91 24L97 33M79 28L73 38"/></g><g fill="none" stroke="#263238" stroke-width="1"><path vector-effect="non-scaling-stroke" d="M100 9L88 15 91 24 79 28M88 15L80 11 74 14M91 24L97 33M79 28L73 38"/></g></svg>` : how === 2 ? `<i class="lc-tape"></i>` : "");
