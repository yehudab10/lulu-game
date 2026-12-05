// features/casino/strip.js — 🎛️ THE ONE CONTROL STRIP every casino game uses (golden rule 12: the game is on the furniture;
// the only HUD is a slim row at the bottom): her bet as a chip badge, her coins as a coin badge, the game's 3–4 buttons —
// numbers + drawn icons, no sentences. Plus THE PRINTED SLIP: the joke "responsible gaming" notice as a strip of thermal
// paper that rolls up out of the strip (readable, torn edge), and goes again on its own / at the next press.
import { css } from "../../core/ctx.js";
import { icon } from "../../core/icons.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";

css("casino-strip", `
#screen:has(> #screenCard.cz-strip) { align-items: flex-end; background: none; }
#screenCard.cz-strip { width: auto; max-width: 100%; display: flex; align-items: center; gap: 10px; padding: 6px 10px; background: rgba(29,21,48,.86);
  color: #fff; border: 2px solid #E0B23A; border-radius: 999px; animation: czIn .16s cubic-bezier(.2,.8,.2,1); overflow: visible; }
@keyframes czIn { from { transform: translateY(8px); opacity: 0; } }
#screenCard.cz-strip .cz { display: flex; gap: 6px; flex: none; }
.cz-pill { display: inline-flex; align-items: center; gap: 5px; background: rgba(255,255,255,.12); border-radius: 999px; padding: 4px 10px 4px 6px;
  font: 700 16px var(--font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.cz-pill svg { width: 22px; height: 22px; }
.cz-pill.up { animation: czUp .5s ease; } @keyframes czUp { 40% { transform: scale(1.18); background: rgba(255,198,43,.45); } }
#screenCard.cz-strip .menu { display: flex; flex-direction: row; flex-wrap: nowrap; gap: 6px; margin: 0; }
#screenCard.cz-strip .menu .btn { width: auto; min-height: 40px; padding: 6px 14px; font-size: 15px; flex: none; border-radius: 999px; }
#screenCard.cz-strip .menu .btn.cz-sq { min-width: 44px; padding: 6px 10px; font-size: 20px; }
#screenCard.cz-strip .menu .btn.cz-go { min-width: 110px; font-size: 17px; letter-spacing: .04em; }
#screenCard.cz-strip .menu .btn:active { transform: scale(.94); }
#screenCard.cz-strip .menu .btn.off { opacity: .45; }
@media (max-height: 460px) { #screenCard.cz-strip { padding: 4px 8px; gap: 6px; } .cz-pill { font-size: 14px; padding: 3px 8px 3px 4px; } .cz-pill svg { width: 18px; height: 18px; }
  #screenCard.cz-strip .menu .btn { min-height: 36px; padding: 4px 11px; font-size: 14px; } #screenCard.cz-strip .menu .btn.cz-go { min-width: 92px; } }
body.tv #screenCard.cz-strip .menu .btn { font-size: 22px; min-height: 56px; } body.tv .cz-pill { font-size: 22px; }
.cz-slip { position: fixed; right: max(14px, 3vw); bottom: 74px; width: min(260px, 30vw); transform: rotate(2deg); z-index: 40; pointer-events: none;
  background: #FFFDF2; color: #2B1B2E; font: 600 14px/1.35 var(--font); padding: 12px 14px 16px; box-shadow: 0 6px 18px rgba(0,0,0,.35);
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), 95% 100%, 90% calc(100% - 8px), 85% 100%, 80% calc(100% - 8px), 75% 100%, 70% calc(100% - 8px), 65% 100%, 60% calc(100% - 8px), 55% 100%, 50% calc(100% - 8px), 45% 100%, 40% calc(100% - 8px), 35% 100%, 30% calc(100% - 8px), 25% 100%, 20% calc(100% - 8px), 15% 100%, 10% calc(100% - 8px), 5% 100%, 0 calc(100% - 8px));
  animation: czSlip .6s cubic-bezier(.2,.8,.2,1); }
.cz-slip b { display: block; text-align: center; letter-spacing: .08em; font-size: 12px; border-bottom: 2px dashed #B8A98F; padding-bottom: 6px; margin-bottom: 6px; }
.cz-slip.out { animation: czSlipOut .3s ease-in forwards; }
@keyframes czSlip { from { transform: translateY(60px) rotate(2deg); opacity: 0; } }
@keyframes czSlipOut { to { transform: translateY(30px) rotate(2deg); opacity: 0; } }
@media (max-height: 460px) { .cz-slip { bottom: 56px; font-size: 11.5px; padding: 8px 10px 12px; width: min(220px, 27vw); } }
/* (an upright phone: the machine fills the width — the slip feeds out under it, just above the strip, and stays short) */
@media (max-aspect-ratio: 1/1) { .cz-slip { right: auto; left: calc(50% - min(150px, 40vw)); width: min(300px, 80vw); bottom: 128px; } }
/* (ci/artpass2) an upright phone: the badges in a row above, EVERY button on one row below (they shrink to fit) — never a
   button alone on a second or third row */
@media (max-width: 520px) { #screenCard.cz-strip { flex-direction: column; gap: 6px; border-radius: 22px; max-width: calc(100vw - 16px); padding: 6px 8px 8px; }
  #screenCard.cz-strip .menu { flex-wrap: nowrap; justify-content: center; gap: 5px; max-width: 100%; }
  #screenCard.cz-strip .menu .btn { min-width: 0; padding: 6px 10px; font-size: 14px; flex: 0 1 auto; }
  #screenCard.cz-strip .menu .btn.cz-sq { min-width: 40px; padding: 6px 6px; font-size: 18px; }
  #screenCard.cz-strip .menu .btn.cz-go { min-width: 82px; font-size: 15px; } }
`);

/** The badges' HTML (the strip's left side). */
export const stripHtml = kind => `<div class="cz cz-${kind}"><span class="cz-pill cz-bet">${icon("chip")}<b>0</b></span><span class="cz-pill cz-have">${icon("coin")}<b>0</b></span></div>`;
const fmt = n => Math.round(n).toLocaleString("en-US");
const S = { have: null };
/** Refresh the numbers (bet, coins). The coins badge pops when it goes up. */
export function paintStrip(bet, have) {
    if (!H.screenOpen()) return;
    const card = H.screenCard();
    const b = card.querySelector(".cz-bet b"), h = card.querySelector(".cz-have b");
    if (b) b.textContent = fmt(bet);
    if (h) {
        if (S.have != null && have > S.have) { const p = h.parentElement; p.classList.remove("up"); void p.offsetWidth; p.classList.add("up"); }
        h.textContent = fmt(have);
    }
    S.have = have;
}
/** The standard buttons: [− bet] [GO] [+ bet] (+ extras) [get up]. */
export const betButtons = (go, less, more, up, extra = []) => [
    { label: "−", cls: "secondary cz-sq", action: less },
    Object.assign({ cls: "primary cz-go" }, go),
    { label: "+", cls: "secondary cz-sq", action: more },
    ...extra,
    { label: `${icon("back", { size: 18 })}`, cls: "secondary cz-sq", action: up },
];

// ── the printed slip ──
let slipEl = null, slipT = 0;
/** Print a slip (the joke notice): a title line + the text; it rolls away after `secs`. */
export function printSlip(title, text, secs = 7) {
    dropSlip();
    slipEl = document.createElement("div");
    slipEl.className = "cz-slip";
    slipEl.innerHTML = `<b>${title}</b>${text}`;
    document.body.appendChild(slipEl);
    for (let i = 0; i < 6; i++) tone(1800 + (i % 2) * 200, 0.025, "square", 0.02, 0, i * 0.06);      // (the printer's chatter)
    clearTimeout(slipT); slipT = setTimeout(dropSlip, secs * 1000);
}
export function dropSlip() {
    clearTimeout(slipT);
    if (!slipEl) return;
    const e = slipEl; slipEl = null;
    e.classList.add("out"); setTimeout(() => e.remove(), 320);
}
export const slipOpen = () => !!slipEl;

// ── 🎉 the win celebration (golden rule 12 (c): wins celebrate): drawn coins burst up out of the strip, a gold glow round the
//    screen's edge for a big one, a fanfare by size. level 1 = a win · 2 = a big win (≥ 10 ×) · 3 = a jackpot / a number hit ──
css("casino-party", `
.cz-burst { position: fixed; left: 50%; bottom: 60px; width: 0; height: 0; z-index: 39; pointer-events: none; }
.cz-burst i { position: absolute; left: -14px; top: -14px; width: 28px; height: 28px; animation: czCoin var(--d, .9s) cubic-bezier(.2,.8,.4,1) forwards; }
.cz-burst i svg { width: 100%; height: 100%; }
@keyframes czCoin { 0% { transform: translate(0, 0) scale(.4) rotate(0); opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(var(--x), var(--y)) scale(1) rotate(var(--r)); opacity: 0; } }
.cz-glow { position: fixed; inset: 0; z-index: 38; pointer-events: none; box-shadow: inset 0 0 0 0 rgba(255,198,43,0); animation: czGlow 1.6s ease-out forwards; }
@keyframes czGlow { 20% { box-shadow: inset 0 0 90px 24px rgba(255,198,43,.75); } 100% { box-shadow: inset 0 0 0 0 rgba(255,198,43,0); } }
`);
export function celebrate(level = 1) {
    if (level <= 0) return;
    const n = level === 1 ? 8 : level === 2 ? 18 : 30;
    const box = document.createElement("div"); box.className = "cz-burst";
    for (let i = 0; i < n; i++) {
        const e = document.createElement("i");
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, d = 120 + Math.random() * (level * 110);
        e.style.setProperty("--x", `${Math.cos(a) * d}px`); e.style.setProperty("--y", `${Math.sin(a) * d}px`);
        e.style.setProperty("--r", `${(Math.random() - 0.5) * 720}deg`); e.style.setProperty("--d", `${0.7 + Math.random() * 0.6}s`);
        e.style.animationDelay = `${Math.random() * 0.25 * level}s`;
        e.innerHTML = icon("coin");
        box.appendChild(e);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2400);
    if (level >= 2) { const g = document.createElement("div"); g.className = "cz-glow"; document.body.appendChild(g); setTimeout(() => g.remove(), 1700); }
    const notes = level === 1 ? [660, 880] : level === 2 ? [523, 659, 784, 1046] : [523, 659, 784, 1046, 1318, 1046, 1318];
    notes.forEach((f, i) => tone(f, 0.14, "triangle", 0.07, 0, i * 0.09));
    if (level >= 3) for (let i = 0; i < 6; i++) tone(1568, 0.05, "square", 0.03, 0, 0.7 + i * 0.12);      // (the bell)
}
