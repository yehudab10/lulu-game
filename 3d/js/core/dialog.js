// Visual-novel style dialogue box (courtroom, Avigail, the bar, Ima's call…).
//
//   await say("Bubbe", "Lululeh! Come, eat!", { emoji: "👵", color: "#8E5CC2" });
//   const i = await choose("Judge", "How do you plead?", ["Guilty 😇", "Not guilty 😤"]);
//   await script([ ["Cop", "License and registration."], ["Lulu", "Is this about the duck?"] ], { emoji: {...} });
//
// Works with the controller (A/✕ advances, D-pad picks), keyboard (Enter /
// arrows) and touch (tap). While a line is open the game loop routes input
// here, so pressing A doesn't also floor the gas.
import { ctx, css, on, hook } from "./ctx.js";
import { sfxMove, sfxSelect, duckDialog } from "../audio.js";
import { ui } from "./uisfx.js";
import { stage, mannerClass } from "./showit.js";
import { icon, emojiIcon } from "./icons.js";
import { coinChip } from "./labels.js";
import { anyFace } from "../features/phone/faces.js";
import { portrait } from "./portrait.js";

css("dialog", `
#dialog { position: fixed; left: 50%; bottom: max(18px, env(safe-area-inset-bottom)); transform: translateX(-50%);
  width: min(760px, calc(100% - 24px)); z-index: 40; display: none; pointer-events: auto; }
#dialog.open { display: block; animation: dlgIn .22s ease-out; }
#dialog .box { background: rgba(255,248,238,.96); border-radius: 22px; padding: 14px 18px 14px 14px; display: flex; gap: 14px;
  box-shadow: 0 6px 0 rgba(0,0,0,.18), 0 10px 30px rgba(0,0,0,.25); align-items: flex-start; }
#dialog .who { flex: none; width: 64px; height: 64px; border-radius: 18px; display: flex; align-items: center; justify-content: center;
  font-size: 38px; background: #fff; box-shadow: inset 0 0 0 3px rgba(0,0,0,.06); }
#dialog .body { flex: 1; min-width: 0; }
#dialog .name { font-weight: 700; font-size: 15px; letter-spacing: .06em; text-transform: uppercase; }
#dialog .text { font-size: 19px; font-weight: 600; line-height: 1.35; margin-top: 2px; min-height: 2.6em; }
#dialog .more { text-align: right; font-size: 13px; opacity: .55; font-weight: 700; margin-top: 2px; }
#dialog .opts { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
#dialog .opt { border: none; border-radius: 14px; padding: 10px 14px; font: 700 17px var(--font); text-align: left; cursor: pointer;
  background: #fff; color: var(--ink); box-shadow: 0 3px 0 rgba(0,0,0,.15); }
#dialog .opt.focus { background: var(--pink); color: #fff; transform: scale(1.02); }
@keyframes dlgIn { from { transform: translate(-50%, 20px); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }
body.tv #dialog { width: min(1100px, calc(100% - 10vw)); bottom: 6vh; }
body.dialog-open #padHint, body.dialog-open .hud-slot.bottom { visibility: hidden; }
body.tv #dialog .text { font-size: 28px; } body.tv #dialog .opt { font-size: 24px; } body.tv #dialog .who { width: 88px; height: 88px; font-size: 54px; }
/* ci/icons — the speaker's own face (core/portrait.js) in a framed tile, a name plate, a bobbing advance glyph, choices
   that ease in one after another and squash when pressed (3d/docs/ui-style.md) */
#dialog .box { position: relative; padding-top: 18px; }
#dialog .who { position: relative; overflow: hidden; background: linear-gradient(160deg, #fff, #f3e6f0); box-shadow: 0 0 0 3px #fff, 0 0 0 5px var(--who, #E91E63), 0 4px 10px rgba(0,0,0,.2);
  margin-top: -2px; }
#dialog .who .dlg-face { width: 100%; height: 100%; display: block; object-fit: cover; animation: dlgFace .26s cubic-bezier(.2,.8,.2,1.2); }
#dialog .who .ic { width: 70%; height: 70%; }
.dlg-under { opacity: 0 !important; pointer-events: none !important; transition: opacity .12s ease-in !important; }
#dialog .who .dlg-anyface { width: 100%; height: 100%; display: flex; align-items: flex-end; justify-content: center; }
#dialog .who .dlg-anyface svg { width: 112%; height: 112%; margin-bottom: -6%; }
#dialog .who .vh { position: absolute; width: 1px; height: 1px; font-size: 1px; line-height: 1px; clip-path: inset(50%); }
#dialog .name { display: inline-block; color: #fff !important; background: var(--who, #E91E63); padding: 3px 12px 2px; border-radius: 999px;
  font-size: 13px; box-shadow: 0 2px 0 rgba(0,0,0,.18); position: absolute; top: -12px; left: 90px; max-width: calc(100% - 110px);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#dialog .name:empty { display: none; }
#dialog .text { margin-top: 0; }
#dialog .more { opacity: .75; }
/* (ci/artpass: the advance glyph sits in the box's corner, not on a row of its own — a two-line line left an empty band
   under it; the words keep clear of it) */
#dialog .box:not(.dl-ask) .more { position: absolute; right: 12px; bottom: 9px; margin: 0; }
#dialog .box:not(.dl-ask) .text { padding-right: 36px; }
#dialog .more .glyph { animation: dlgBob 1s ease-in-out infinite; display: inline-flex; }
#dialog .opt { transition: transform .14s cubic-bezier(.2,.8,.2,1.5), background .12s; }
#dialog .opt[style*="visible"] { animation: dlgOpt .2s cubic-bezier(.2,.8,.2,1) both; }
#dialog .opt:nth-child(2) { animation-delay: .04s; } #dialog .opt:nth-child(3) { animation-delay: .08s; } #dialog .opt:nth-child(n+4) { animation-delay: .12s; }
#dialog .opt:active { transform: scale(.96) translateY(2px); box-shadow: 0 1px 0 rgba(0,0,0,.15); transition-duration: .06s; }
body.tv #dialog .name { left: 120px; font-size: 18px; top: -15px; }
@keyframes dlgFace { from { transform: scale(1.15); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes dlgBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
@keyframes dlgOpt { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { #dialog .more .glyph, #dialog .opt, #dialog .who .dlg-face { animation: none !important; } }
/* ci/dialogui — a box that leaves the scene in view (golden rule 12): bottom-anchored and capped (≤ 45 % of a sideways phone,
   ≤ 40 % upright), the question on top + the choices in a 2-column grid when the screen is wide (2×2, 2+1, more → a scrolling
   grid with a fade), drawn icons instead of emoji (an emoji with no drawing is hidden — the words carry it; it stays in the
   text for screen readers + tests), coin prices as a drawn coin chip at the right end, a focus you can't miss. */
#dialog { max-height: calc(45vh - 40px); max-height: calc(45dvh - 40px); display: none; }
@media (orientation: portrait) { #dialog { max-height: calc(40vh - 40px); max-height: calc(40dvh - 40px); } }
#dialog.open { display: flex; flex-direction: column; }
#dialog .box { flex: 1 1 auto; min-height: 0; max-height: 100%; box-sizing: border-box; }
#dialog .body { display: flex; flex-direction: column; min-height: 0; align-self: stretch; }
#dialog .text { flex: none; overflow: hidden; }
#dialog .text.dl-step { font-size: 16px; line-height: 1.28; }
#dialog .box.dl-ask .text { min-height: 0; }
#dialog .text.dl-step2 { overflow-y: auto; max-height: 5.2em; scrollbar-width: none; } #dialog .text.dl-step2::-webkit-scrollbar { display: none; }
#dialog .text.dl-up { -webkit-mask-image: linear-gradient(transparent, #000 20px); mask-image: linear-gradient(transparent, #000 20px); }
#dialog .text .ie .ic, #dialog .name .ie .ic { width: 1.2em; height: 1.2em; }
#dialog .dl-vh, #dialog .opt .vh { position: absolute !important; width: 1px; height: 1px; margin: 0; padding: 0; overflow: hidden; font-size: 1px;
  line-height: 1px; clip-path: inset(50%); white-space: nowrap; pointer-events: none; }
#dialog .opts { flex: 0 1 auto; min-height: 0; box-sizing: border-box; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; padding: 4px 5px 6px; margin-left: -5px; margin-right: -5px; }
#dialog .opts::-webkit-scrollbar { display: none; }
#dialog .opts.dl-more { -webkit-mask-image: linear-gradient(#000 calc(100% - 26px), transparent); mask-image: linear-gradient(#000 calc(100% - 26px), transparent); }
/* (a list that has to scroll: the way out stays at its foot, the rest scrolls behind it. "Not now" was under the fold of a phone with five offers above it) */
#dialog .opts.dl-pinned { -webkit-mask-image: none; mask-image: none; }
#dialog .opts.dl-pinned .opt.dl-pin { position: sticky; bottom: 0; top: 0; z-index: 2; box-shadow: 0 3px 0 rgba(0,0,0,.15), 0 0 0 5px #FFF8EE, 0 9px 0 5px #FFF8EE, 0 -9px 8px 4px #FFF8EE; }
#dialog .opts.dl-pinned .opt.dl-pin.focus { box-shadow: 0 0 0 2px #fff, 0 0 0 4.5px var(--pink), 0 9px 0 5px #FFF8EE, 0 -9px 8px 5px #FFF8EE; }
#dialog .opt { position: relative; display: flex; flex-shrink: 0; align-items: center; gap: 8px; min-height: 44px; box-sizing: border-box; line-height: 1.2; }
#dialog .opt .dl-l { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; }
#dialog .opt .dl-l > span:first-child { overflow-wrap: anywhere; }
#dialog .opt small { display: block; font-size: .78em; font-weight: 600; opacity: .72; margin-top: 1px; }
#dialog .opt .ie .ic { width: 1.3em; height: 1.3em; margin-right: 2px; }
#dialog .opt.focus { background: var(--pink); color: #fff;
  box-shadow: 0 0 0 2px #fff, 0 0 0 4.5px var(--pink), 0 4px 0 rgba(0,0,0,.18); }
#dialog .opt { padding-left: 18px; }
#dialog .opts.dl-nolead .ie.dl-lead { display: none; }
#dialog .box.dl-cue::after { content: ""; position: absolute; left: 50%; bottom: 2px; width: 10px; height: 10px; margin-left: -5px;
  border-right: 3px solid var(--who, #E91E63); border-bottom: 3px solid var(--who, #E91E63); transform: rotate(45deg); border-radius: 2px;
  animation: dlgCue .8s ease-in-out infinite alternate; pointer-events: none; }
@keyframes dlgCue { from { translate: 0 -3px; } to { translate: 0 1px; } }
@media (prefers-reduced-motion: reduce) { #dialog .box.dl-cue::after, #dialog .opt.focus::before { animation: none !important; } }
/* a big screen without the TV layout (a 1920 monitor / TV in a browser): the box grows with it */
@media (min-width: 1500px) and (min-height: 860px) {
  body:not(.tv) #dialog { width: min(1180px, calc(100% - 10vw)); bottom: 4vh; }
  body:not(.tv) #dialog .who { width: 84px; height: 84px; }
  body:not(.tv) #dialog .name { left: 116px; font-size: 17px; top: -15px; }
  body:not(.tv) #dialog .text { font-size: 26px; }
  body:not(.tv) #dialog .opt { font-size: 22px; min-height: 60px; border-radius: 16px; }
  body:not(.tv) #dialog .dl-chip .dl-amt { font-size: 21px; } body:not(.tv) #dialog .dl-chip .dl-amt .ic { width: 24px; height: 24px; }
  body:not(.tv) #dialog .dl-chip .dl-sub::after { font-size: 13px; }
}
body.tv #dialog .opt { min-height: 60px; }
#dialog .opt.focus::before { content: ""; position: absolute; left: 3px; top: 50%; width: 0; height: 0; margin-top: -7px;
  border: 7px solid transparent; border-left: 9px solid #fff; filter: drop-shadow(1px 0 0 rgba(0,0,0,.25)); animation: dlgPoint .7s ease-in-out infinite alternate; }
#dialog .opt.focus .ie .ic { --ic-line: rgba(255,255,255,.95); }
/* the coin chip: a drawn coin + the number (+ the price's own words, smaller, under it) */
#dialog .dl-chip { flex: none; position: relative; display: inline-flex; flex-direction: column; align-items: center; justify-content: center;
  background: #fff4d6; color: #5a3b00; border-radius: 12px; padding: 3px 9px 3px 6px; box-shadow: inset 0 0 0 2px #f2c24e, 0 2px 0 rgba(0,0,0,.12);
  line-height: 1; white-space: nowrap; margin-left: auto; }
#dialog .dl-chip .dl-amt { display: inline-flex; align-items: center; gap: 4px; font-weight: 800; font-size: 16px; font-variant-numeric: tabular-nums; }
#dialog .dl-chip .dl-amt::after { content: attr(data-n); }
#dialog .dl-chip .dl-amt .ic { width: 18px; height: 18px; }
#dialog .dl-chip .dl-sub { display: block; margin-top: 2px; }
#dialog .dl-chip .dl-sub::after { content: attr(data-l); font-size: 10.5px; font-weight: 700; letter-spacing: .02em; text-transform: uppercase; opacity: .8; }
#dialog .dl-chip.plus { background: #e6f8e5; color: #1c5a24; box-shadow: inset 0 0 0 2px #7fd27f, 0 2px 0 rgba(0,0,0,.12); }
#dialog .text .dl-chip { display: inline-flex; vertical-align: -3px; margin-left: 6px; padding: 2px 8px 2px 5px; }
#dialog .text .dl-chip .dl-amt { font-size: .9em; }
#dialog .opt.focus .dl-chip { box-shadow: inset 0 0 0 2px #f2c24e, 0 2px 0 rgba(0,0,0,.2); }
#dialog .opt[style*="visible"] { animation: dlgOpt .1s cubic-bezier(.2,.8,.2,1) both; }
#dialog .opt:nth-child(1) { animation-delay: 0s; } #dialog .opt:nth-child(2) { animation-delay: .015s; } #dialog .opt:nth-child(3) { animation-delay: .03s; }
#dialog .opt:nth-child(4) { animation-delay: .045s; } #dialog .opt:nth-child(n+5) { animation-delay: .05s; }
@keyframes dlgOpt { from { opacity: 0; transform: translateY(10px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes dlgPoint { from { transform: translateX(0); } to { transform: translateX(3px); } }
/* TV mode: a long line steps down there too (the TV size outranked it), and on a phone (somebody pressed TV mode) the box keeps the phone's sizes: a long
   question filled it to the brim, the answers lay under it with no height at all, and there was no way out */
body.tv #dialog .text.dl-step { font-size: 24px; } body.tv #dialog .text.dl-step2 { font-size: 22px; }
@media (max-height: 540px), (max-width: 600px) {
  body.tv #dialog { width: calc(100% - 2 * max(14px, env(safe-area-inset-left), env(safe-area-inset-right))); bottom: max(8px, env(safe-area-inset-bottom)); }
  body.tv #dialog .text { font-size: 17px; } body.tv #dialog .text.dl-step { font-size: 15px; } body.tv #dialog .text.dl-step2 { font-size: 14.5px; }
  body.tv #dialog .who { width: 48px; height: 48px; font-size: 30px; } body.tv #dialog .name { left: 68px; top: -10px; font-size: 12px; }
  body.tv #dialog .opt { font-size: 16px; min-height: 44px; }
}
/* (whatever the sizes: there is always an answer to press — the question gives way and scrolls) */
#dialog .box.dl-ask .text.dl-step2 { flex: 0 1 auto; min-height: 2.6em; } #dialog .box.dl-ask .opts { min-height: 58px; }
/* wide screens (a sideways phone, a tablet, a TV): the choices side by side */
@media (orientation: landscape) {
  #dialog .opts.dl-grid { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: max-content; gap: 8px 10px; }
  #dialog .opts.dl-grid.dl-odd > .opt:last-child { grid-column: 1 / -1; justify-self: center; width: calc(50% - 5px); }
}
/* a sideways phone: ≤ 45 % of the height, the question on one line */
@media (orientation: landscape) and (max-height: 540px) {
  #dialog { max-height: calc(45vh - 20px); max-height: calc(45dvh - 20px); bottom: max(6px, env(safe-area-inset-bottom));
    width: min(800px, calc(100% - 2 * max(14px, env(safe-area-inset-left), env(safe-area-inset-right)))); }
  #dialog .box { padding: 11px 12px 7px 10px; gap: 11px; border-radius: 18px; }
  #dialog .who { width: 46px; height: 46px; border-radius: 14px; font-size: 28px; }
  #dialog .name { left: 66px; top: -10px; font-size: 11px; padding: 2px 10px 1px; }
  #dialog .text { font-size: 15.5px; line-height: 1.22; min-height: 0; }
  #dialog .text.dl-step { font-size: 14px; }
  #dialog .text.si-yell { font-size: 18px; } #dialog .text.si-whisper { font-size: 14.5px; }
  #dialog .opts { margin-top: 3px; gap: 6px; padding-top: 3px; padding-bottom: 4px; }
  #dialog .opts.dl-grid { gap: 6px 8px; }
  #dialog .opt { min-height: 40px; padding: 4px 10px 4px 18px; font-size: 15px; border-radius: 12px; }
  #dialog .opt small { font-size: 11px; }
  #dialog .more { margin-top: 0; font-size: 12px; }
}
/* upright phone: ≤ 40 % of the height, one compact column */
@media (orientation: portrait) and (max-width: 600px) {
  #dialog { max-height: calc(40vh - 24px); max-height: calc(40dvh - 24px); bottom: max(10px, env(safe-area-inset-bottom)); width: calc(100% - 16px); }
  #dialog .box { padding: 13px 12px 10px 10px; gap: 10px; border-radius: 18px; }
  #dialog .who { width: 48px; height: 48px; border-radius: 14px; font-size: 30px; }
  #dialog .name { left: 68px; top: -10px; font-size: 11px; padding: 2px 10px 1px; }
  #dialog .text { font-size: 16.5px; line-height: 1.3; min-height: 0; }
  #dialog .text.dl-step { font-size: 15px; }
  #dialog .text.si-yell { font-size: 19px; } #dialog .text.si-whisper { font-size: 15px; }
  #dialog .opts { margin-top: 6px; gap: 6px; }
  #dialog .opt { min-height: 42px; padding: 6px 12px 6px 18px; font-size: 15.5px; border-radius: 12px; }
  #dialog .opt small { font-size: 11.5px; }
}
`);

const el = document.createElement("div");
el.id = "dialog";
el.innerHTML = `<div class="box"><div class="who"></div><div class="body"><div class="name"></div><div class="text"></div><div class="opts"></div><div class="more"></div></div></div>`;
document.body.appendChild(el);
const $who = el.querySelector(".who"), $name = el.querySelector(".name"), $text = el.querySelector(".text");
const $opts = el.querySelector(".opts"), $more = el.querySelector(".more");

let cur = null;        // { resolve, options, focus, full, shown, typing }
/** The line on screen for the conversation camera (core/talkcam.js): n counts lines; has = it carried *stage directions*. */
export const DLG = { n: 0, open: false, name: "", opts: null, has: false };
let glyphFn = () => "▶";
export function setDialogGlyph(fn) { glyphFn = fn; }

// ── ci/dialogui: drawn instead of emoji, coin prices as a chip ─────────────────────────────────────────────────────────
// Every original character stays in the DOM (the icon's emoji, a dropped emoji and a chip's own words sit in visually
// hidden spans), so `textContent` is exactly what it was — screen readers + the tests that find a choice by its text.
const ESC = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// one emoji "cluster" (with its variation selector / skin tone / ZWJ tail; a flag; a keycap). ©®™ are words, not pictures.
const EMO = /(?:[0-9#*]️?⃣|\p{Regional_Indicator}{2}|(?![©®™‼⁉])\p{Extended_Pictographic}(?:️|[\u{1F3FB}-\u{1F3FF}])*(?:‍\p{Extended_Pictographic}(?:️|[\u{1F3FB}-\u{1F3FF}])*)*)/gu;
/** Text (already HTML-escaped, no tags) → the drawn icon for each emoji the set knows, the rest hidden. */
function drawEmoji(text) {
    return text.replace(EMO, m => {
        const n = emojiIcon(m);
        return n ? `<span class="ie" data-e="${m}">${icon(n)}<span class="vh">${m}</span></span>` : `<span class="dl-vh">${m}</span>`;
    });
}
/** The same over a string of HTML: only the text between tags is touched. */
function drawEmojiHtml(html) {
    let out = "", i = 0;
    while (i < html.length) {
        const lt = html.indexOf("<", i);
        const text = lt < 0 ? html.slice(i) : html.slice(i, lt);
        if (text) out += drawEmoji(text);
        if (lt < 0) break;
        const gt = html.indexOf(">", lt);
        if (gt < 0) { out += html.slice(lt); break; }
        out += html.slice(lt, gt + 1);
        i = gt + 1;
    }
    return out;
}
/** A choice's label (HTML, as the features pass it) → the button's inside: the words + the drawn icons, the chip at the end. */
export function optionHtml(o) {
    const { rest, chip } = coinChip(String(o), true);
    // (a <small> left empty by the chip goes; one with words stays as a small second line)
    const words = rest.replace(/<small>\s*<\/small>/g, "");
    return `<span class="dl-l"><span>${drawEmojiHtml(words)}</span></span>${chip}`;
}
/** A spoken line (plain text) → segments to type out: words (emoji drawn as they appear) and at most one coin chip. */
function lineSegments(text) {
    const raw = String(text == null ? "" : text);
    const { rest, chip, at } = coinChip(raw, false);
    if (!chip) return [{ s: raw }];
    const orig = raw.slice(at, at + (raw.length - rest.length));
    if (/[<&]/.test(orig)) return [{ s: raw }];
    return [{ s: rest.slice(0, at) }, { s: orig, chip }, { s: rest.slice(at) }].filter(g => g.s);
}
/** The first `n` characters of a line as HTML (an emoji is never cut in half; a chip shows once it's all typed). */
function lineHtml(segs, n) {
    let out = "", left = n;
    for (const g of segs) {
        if (left <= 0) break;
        if (g.chip) { if (left >= g.s.length) out += g.chip; left -= g.s.length; continue; }
        let k = Math.min(g.s.length, left);
        if (k < g.s.length) { EMO.lastIndex = 0; let m; while ((m = EMO.exec(g.s))) { if (m.index < k && m.index + m[0].length > k) { k = m.index + m[0].length; break; } if (m.index >= k) break; } }
        out += drawEmoji(ESC(g.s.slice(0, k)));
        left -= k;
    }
    return out;
}

/** The speaker on screen, when the line is Lulu's (her *direction* is played on her) — else null (a burst by the portrait). */
function speakerOf(name, opts) {
    if (opts.who) return opts.who;
    if (/^(lulu|you)\b/i.test(String(name || "").replace(/<[^>]*>/g, "").trim()) && ctx.foot && ctx.foot.active) return ctx.foot.person || ctx.foot.obj || null;
    return null;
}
/** 🎬 The line with its *stage directions* taken out and played (core/showit.js) → the text to type out. */
function staged(name, text, opts) {
    const p = stage(text, speakerOf(name, opts), { el: $who });
    DLG.has = !!p.has;
    mannerClass($text, p.hide ? Object.assign({}, p, { hide: false }) : p);     // (the box always says something: "…")
    el.querySelector(".box").classList.toggle("si-whisper", p.manner === "whisper");
    if (p.has) $text.dataset.raw = p.raw; else delete $text.dataset.raw;
    return p;
}

function open(name, text, opts = {}) {
    el.classList.add("open");
    DLG.n++; DLG.open = true; DLG.name = name || ""; DLG.opts = opts; DLG.has = false;
    ctx.dialogOpen = true;
    duckDialog(true);                                // (ci/uisound: the music dips a little under the line)
    document.body.classList.add("dialog-open");      // bottom-of-screen HUD bits step aside
    // the touch controls fade out under the box — except behind the wheel (the stick + pedals still steer while she reads)
    let driving = false;
    try { const def = ctx.states && ctx.states[ctx.state]; driving = !!(def && def.driving) && !(ctx.foot && ctx.foot.active); } catch (err) { driving = false; }
    document.body.classList.toggle("dialog-calm", !driving);
    liftOverControls(driving);
    // the speaker's own face when she's here (core/portrait.js); else a drawn stand-in from the icon set — the emoji stays as
    // hidden text either way
    const e = opts.emoji || "💬", col = opts.color || "#AD1457";
    let face = null;
    try { face = opts.portrait === false ? null : portrait(name, opts); } catch (err) { face = null; }
    $who.innerHTML = `<span class="vh">${e.replace(/[&<]/g, c => c === "&" ? "&amp;" : "&lt;")}</span>`;
    if (opts.face) $who.insertAdjacentHTML("afterbegin", `<span class="dlg-anyface">${opts.face}</span>`);      // (a feature that has drawn this person: features/bigidea/faces.js)
    else if (face) $who.prepend(face);
    else {
        // (ci/artpass: a PERSON with no live portrait — a voice from the car, a call, a favour — gets a drawn face, never the
        //  generic person icon; a note / a phone / a sign keeps its own drawn icon)
        const ic = emojiIcon(e), person = name && (!ic || ic === "user" || /^[\u{1F466}-\u{1F487}\u{1F574}\u{1F575}\u{1F645}-\u{1F64F}\u{1F9D1}-\u{1F9DD}\u{1F935}\u{1F936}]/u.test(e));
        if (person && opts.portrait !== false) $who.insertAdjacentHTML("afterbegin", `<span class="dlg-anyface">${anyFace(name, { color: col })}</span>`);
        else $who.insertAdjacentHTML("afterbegin", icon(ic || (opts.emoji ? "user" : "talk"), ic ? null : { a: col }));
    }
    $who.style.background = opts.bg || "";
    el.style.setProperty("--who", col);
    $name.innerHTML = drawEmoji(ESC(name || ""));
    $name.style.color = col;
    $text.textContent = "";
    $text.classList.remove("dl-step", "dl-step2", "dl-up");
    $opts.innerHTML = "";
    $opts.className = "opts";
    el.querySelector(".box").classList.remove("dl-ask", "dl-cue");
    $more.innerHTML = "";
}

/** (ci/artpass) Driving on a touch screen the controls stay live under a line — the box sits ABOVE them (the stick, the
 *  pedals, the buttons), never across half of them. */
function liftOverControls(driving) {
    el.style.bottom = "";
    for (const c of document.querySelectorAll(".dlg-under")) c.classList.remove("dlg-under");
    if (!driving || !document.body.classList.contains("touch")) return;
    const B = el.getBoundingClientRect();
    if (!B.width) { requestAnimationFrame(() => { if (DLG.open && el.getBoundingClientRect().width) liftOverControls(driving); }); return; }
    // above the stick + the pedals (the hands are on them)…
    let top = innerHeight;
    for (const c of document.querySelectorAll("#touch #stickBase, #touch .tbtn.pedal")) {
        const cs = getComputedStyle(c); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < 0.1) continue;
        const r = c.getBoundingClientRect(); if (r.width < 4 || r.top < innerHeight * 0.35) continue;
        if (r.right < B.left + 4 || r.left > B.right - 4) continue;                         // (beside the box: no matter)
        top = Math.min(top, r.top);
    }
    if (top < innerHeight - 4) el.style.bottom = `${Math.round(innerHeight - top + 8)}px`;
    // …and the small buttons it would still cover fade out while it's up (never half a button)
    requestAnimationFrame(() => {
        if (!DLG.open) return;
        const R = el.getBoundingClientRect();
        for (const c of document.querySelectorAll("#touch .tbtn:not(.pedal), #touchExtra button")) {
            const r = c.getBoundingClientRect(); if (r.width < 4) continue;
            if (Math.min(R.right, r.right) - Math.max(R.left, r.left) > 2 && Math.min(R.bottom, r.bottom) - Math.max(R.top, r.top) > 2) c.classList.add("dlg-under");
        }
    });
}
addEventListener("resize", () => { if (DLG.open) { let d = false; try { const def = ctx.states && ctx.states[ctx.state]; d = !!(def && def.driving) && !(ctx.foot && ctx.foot.active); } catch (e) { d = false; } liftOverControls(d); } });
function close() {
    for (const c of document.querySelectorAll(".dlg-under")) c.classList.remove("dlg-under");
    el.classList.remove("open");
    DLG.open = false;
    ctx.dialogOpen = false;
    duckDialog(false);
    document.body.classList.remove("dialog-open", "dialog-calm");
    cur = null;
}

/** Another feature's line / question opens over one still waiting (two things at once — ci/sweep-logic2): the one it
 *  replaces answers -1 ("closed", as closeDialog does) instead of waiting forever — its feature's `busy` flag / await
 *  used to stay stuck for the rest of the run. */
function supersede() {
    if (!cur) return;
    const r = cur.resolve;
    cur = null;
    S.superseded++;
    cutOff(r);
}
/** Whoever is cut off is told "closed" — and so is every line he goes on with in the same breath: a story that didn't look at the answer opened its next line
 *  over the one that had cut it off (a cop's, in the middle of an arrest), and that one was the one lost. (From the next microtask, not at once: two calls in a row are one speaker.) */
let hushed = 0;
const MC = new MessageChannel(); MC.port1.onmessage = () => { hushed = 0; };      // (the end of this very task: a timer would last till the next frame and swallow a line somebody else has by then)
function cutOff(r) {
    if (!r) return;
    queueMicrotask(() => { hushed = 60; }); MC.port2.postMessage(0);
    try { r(-1); } catch (e) { console.error("[dialog] superseded", e); }
}
const hush = () => hushed > 0 && hushed-- > 0;
export const S = { superseded: 0 };

/** On the title screen nobody is there to talk: a street story whose line was just closed opened its next one there, and it went on into the next run.
 *  It's told "closed" (-1) like the first, a moment later (never at once: a loop that asks again would spin). */
const nobody = () => new Promise(r => setTimeout(() => r(-1), 60));
/** Show one line; resolves when the player advances. */
export function say(name, text, opts = {}) {
    if (ctx.state === "title") return nobody();
    if (hush()) return Promise.resolve(-1);
    supersede();
    return new Promise(resolve => {
        open(name, text, opts);
        const p = staged(name, text, opts);
        cur = { resolve, st: ctx.state, options: null, focus: 0, full: p.text, segs: lineSegments(p.text), raw: p.raw, sing: p.manner === "sing", shown: 0, typing: true, keep: !!opts.keep, auto: opts.auto || 0, t: 0 };
        fitText();
        $more.innerHTML = glyphFn("confirm");
    });
}

/** Ask a question; resolves with the chosen option index. */
export function choose(name, text, options, opts = {}) {
    if (ctx.state === "title") return nobody();
    if (hush()) return Promise.resolve(-1);
    supersede();
    return new Promise(resolve => {
        open(name, text, opts);
        const p = staged(name, text, opts);
        cur = { resolve, st: ctx.state, options, focus: opts.focus || 0, full: p.text, segs: lineSegments(p.text), raw: p.raw, sing: p.manner === "sing", shown: 0, typing: true, keep: !!opts.keep, t: 0 };
        el.querySelector(".box").classList.add("dl-ask");
        // (sideways: two columns — 2×2 for four, 2 + 1 for three; a long list scrolls under a fade)
        $opts.classList.toggle("dl-grid", options.length >= 3);
        $opts.classList.toggle("dl-odd", options.length >= 3 && options.length % 2 === 1);
        const out = cancelIndex(options);
        options.forEach((o, i) => {
            // (one way back, one mark: the choice ○ / B takes is "‹ …" whoever wrote it — half of them said ✖)
            if (i === out) o = String(o).replace(/^(<[^>]*>)?\s*(✖\uFE0F?|✕|❌|🔙|←)\s*/u, "$1‹ ");
            const b = document.createElement("button");
            b.className = "opt";
            b.dataset.label = String(o).replace(/<[^>]*>/g, "");
            b.innerHTML = optionHtml(o);
            b.style.visibility = "hidden";
            // (a finger that hurries the words along, or taps twice: the choices come up under it at that moment. It isn't an answer yet)
            b.addEventListener("click", ev => { ev.stopPropagation(); if (ev.isTrusted && ev.pointerType !== "mouse" && cur && cur.up != null && performance.now() - cur.up < 300) return; pickOption(i); });
            b.addEventListener("pointerenter", () => setFocus(i, false));
            $opts.appendChild(b);
        });
        // (a leading drawn icon only when EVERY choice has one — a grid of half pictures, half words reads unfinished)
        let all = true;
        for (const b of $opts.children) {
            const inner = b.querySelector(".dl-l > span"), first = inner && [...inner.childNodes].find(n => n.nodeType !== 3 || n.data.trim());
            if (first && first.nodeType === 1 && first.classList.contains("ie")) first.classList.add("dl-lead"); else all = false;
        }
        $opts.classList.toggle("dl-nolead", !all);
        fitText();
        capOpts();
    });
}

/** Play a list of [speaker, text, opts?] lines in order. `emoji` maps speaker → emoji. */
export async function script(lines, { emoji = {}, color = {} } = {}) {
    for (const [who, text, o] of lines) {
        // (-1: closed, or another feature's line covered this one — the rest of this script stops; it isn't read anymore)
        if (await say(who, text, Object.assign({ emoji: emoji[who], color: color[who] }, o || {})) === -1) return -1;
    }
}

export function isOpen() { return !!cur; }
/** Is a CHOICE waiting for the player? */
export function isChoiceOpen() { return !!(cur && cur.options); }
/** ⏭ Skip: finish the open LINE at once (no sound). Returns false for a choice — the player must pick. */
export function dialogFastForward() {
    if (!cur) return true;
    if (cur.options) return false;
    const r = cur.resolve, keep = cur.keep;
    if (!keep) close(); else cur = null;
    r(0);
    return true;
}
export function closeDialog() { const r = cur && cur.resolve; close(); if (r) r(-1); }
// ⌂ Title / ↺ Restart / a new run while a line or a question is still up (paused mid-question — ☰, ❚❚ or another app —
// then a pause-menu exit): it doesn't come along — it answered the title's ✕ itself, a dead end (ci/sweep-logic2).
// (runStart at the top: before any feature's own runStart opens a line for the new run)
hook("runStart", () => { const r = cur && cur.resolve; if (cur || ctx.dialogOpen) close(); cutOff(r); }, 1000);      // (…nor whoever she was talking to: he went on with his next line on her own porch, a price on it)
on("state", ({ to }) => { if (to === "title" && (cur || ctx.dialogOpen)) closeDialog(); });
// (arrested, or off to the ER, in the middle of somebody's story: he's done talking. A line the arrest itself has already opened stays)
on("state", ({ to }) => { if (/^(lawArrest|lawBust|cameosER|cameosAmbulance)$/.test(to) && cur && cur.st !== to) { const r = cur.resolve; close(); cutOff(r); } });

/** At most two lines of text per box: a longer line steps the type down a notch, and if that still won't fit it scrolls
 *  inside the text (the box's height cap holds — the scene is never covered). Measured once per line on the whole text. */
function fitText() {
    if (!cur) return;
    $text.classList.remove("dl-step", "dl-step2", "dl-up");
    const keep = $text.innerHTML;
    $text.innerHTML = lineHtml(cur.segs, cur.full.length);
    const lines = () => { const lh = parseFloat(getComputedStyle($text).lineHeight) || 24; return $text.scrollHeight / lh; };
    $text.style.minHeight = "0";
    try {
        if (lines() > 2.3) { $text.classList.add("dl-step"); if (lines() > 2.3) $text.classList.add("dl-step2"); }
    } catch (e) { /* (no layout yet) */ }
    $text.style.minHeight = "";
    $text.innerHTML = keep;
}
/** The box's height cap (≤ 45 % of a wide screen, ≤ 40 % of a tall one, the name plate included): a long list of choices
 *  scrolls inside the box instead. Measured while the choices are still invisible (no jump when they slide in). */
function optsContentH() {
    if ($opts.classList.contains("dl-pinned")) return $opts.scrollHeight;          // (the last one may be the pinned one: its offset is where it's held)
    const last = $opts.lastElementChild;
    return last ? last.offsetTop + last.offsetHeight - $opts.offsetTop + (parseFloat(getComputedStyle($opts).paddingBottom) || 0) : 0;
}
function capOpts() {
    if (!cur || !cur.options) return;
    $opts.style.maxHeight = ""; $opts.style.flexShrink = ""; el.style.maxHeight = ""; $opts.classList.remove("dl-pinned");
    const keep = $text.innerHTML;
    if (cur.typing) $text.innerHTML = lineHtml(cur.segs, cur.full.length);       // (measure with the whole line in)
    const H = window.innerHeight || 1, W = window.innerWidth || 1;
    const cap = (W > H ? 0.45 : 0.40) * H;
    const used = (H - el.offsetTop) + 14;     // (layout position: the slide-in's transform doesn't count)
    const over = used - cap;
    let avail = $opts.offsetHeight - Math.max(0, over);
    if (optsContentH() > avail + 2) {
        // more than fits: whole rows + a peek of the next one (~40 % of it), so it reads as "there's more" — never a row cut
        // through its words
        const kids = [...$opts.children], b0 = kids[0], h = b0 ? b0.offsetHeight : 40;
        const next = kids.find(b => b.offsetTop > b0.offsetTop + 2), pitch = next ? next.offsetTop - b0.offsetTop : h + 6;
        const top = b0 ? b0.offsetTop - $opts.offsetTop : 4;
        const k = Math.max(1, Math.floor((avail - top - 0.4 * h) / pitch));
        avail = Math.min(avail, top + k * pitch + Math.round(0.4 * h));
        $opts.style.maxHeight = Math.max(64, Math.floor(avail)) + "px";
    } else if (over > 0) $opts.style.maxHeight = Math.max(64, Math.floor(avail)) + "px";
    if (cur.typing) $text.innerHTML = keep;
    // (a list only a few pixels too tall — the last row clipped by 3 px with no "more" cue reads as cut: the box takes
    //  those pixels instead; ci/cardui2)
    const extra = $opts.scrollHeight - $opts.clientHeight;
    // (and up to four answers are all there to see, when a seventh of the screen more is enough: the King Dovid's "Maybe later" was under the fold)
    if (extra > 0 && extra <= ($opts.children.length <= 4 ? Math.max(12, H * 0.15) : 12)) { $opts.style.maxHeight = ($opts.clientHeight + extra) + "px"; $opts.style.flexShrink = "0"; el.style.maxHeight = (el.offsetHeight + extra) + "px"; }
    // (still too long: the way out is held at the foot, when there's room for an answer and a peek of the next over it; one column only)
    const out = cancelIndex(cur.options), pin = $opts.children[out], h0 = pin ? pin.offsetHeight : 0, far = pin && pin.offsetTop - $opts.offsetTop + h0 > $opts.clientHeight - 4 && H > W && $opts.clientHeight > h0 * 2.6;
    [...$opts.children].forEach(b => b.classList.toggle("dl-pin", b === pin)); $opts.classList.toggle("dl-pinned", !!far);
    moreFade();
}
// (the phone turned while a question is up: measured again for the new width, and its END in view — half of it was hidden, with nothing to say so)
window.addEventListener("resize", () => { if (!cur) return; fitText(); if (cur.options) { capOpts(); setFocus(cur.focus, false); } textEnd(); });
// (the box's own size can change after the cap was measured — the speaker's face arrives, the line steps its type down:
//  measure again on the next frame; ci/cardui2)
if (typeof ResizeObserver !== "undefined") {
    let raf = 0, lastH = 0;
    new ResizeObserver(() => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const h = el.querySelector(".box").offsetHeight;
        if (cur && cur.options && !cur.typing && Math.abs(h - lastH) > 1) { lastH = h; capOpts(); } }); }).observe(el.querySelector(".box"));
}
/** A line longer than its room (dl-step2): the END stays in view, as it's typed and after — that's where the question is — and what went up is faded,
 *  a finger can pull it back down. (It used to stop at the fourth line: she was asked something nobody could read.) */
function textEnd() { if ($text.classList.contains("dl-step2")) { $text.scrollTop = $text.scrollHeight; textFade(); } }
function textFade() { $text.classList.toggle("dl-up", $text.classList.contains("dl-step2") && $text.scrollTop > 3); }
$text.addEventListener("scroll", textFade, { passive: true });
/** The "more below" fade on a scrolling list of choices (gone once she's scrolled to the end). */
function moreFade() {
    const h = optsContentH(), more = h > $opts.clientHeight + 6 && $opts.scrollTop + $opts.clientHeight < h - 6;
    el.querySelector(".box").classList.toggle("dl-cue", more);
    $opts.classList.toggle("dl-more", more);
}
$opts.addEventListener("scroll", moreFade, { passive: true });

function setFocus(i, sound = true) {
    if (!cur || !cur.options) return;
    cur.focus = (i + cur.options.length) % cur.options.length;
    [...$opts.children].forEach((b, k) => b.classList.toggle("focus", k === cur.focus));
    // (a long list: the focused choice scrolls into the box — a pad / keyboard player never picks blind)
    const fb = $opts.children[cur.focus];
    const held = $opts.classList.contains("dl-pinned") ? $opts.querySelector(".dl-pin") : null;
    if (fb && fb !== held && optsContentH() > $opts.clientHeight + 2) {
        const room = held ? held.offsetHeight + 8 : 0, past = held && cur.focus > [...$opts.children].indexOf(held);          // (an answer listed after the way out: that one is held over it then)
        const top = fb.offsetTop - $opts.offsetTop - (past ? room : 0), bot = fb.offsetTop - $opts.offsetTop + fb.offsetHeight + (past ? 0 : room);
        if (top < $opts.scrollTop) $opts.scrollTop = top - 4;
        else if (bot > $opts.scrollTop + $opts.clientHeight - 20) $opts.scrollTop = Math.min(top - 4, bot - $opts.clientHeight + 24);          // (never past its own first line)
        moreFade();
    }
    if (sound) sfxMove();
}

function finishTyping() {
    cur.typing = false;
    cur.shown = cur.full.length;
    $text.innerHTML = lineHtml(cur.segs, cur.full.length);
    if (cur.sing) mannerClass($text, { manner: "sing" });        // (the little drawn notes, once the line is all there)
    if (cur.options) {
        cur.up = performance.now();
        [...$opts.children].forEach(b => { b.style.visibility = "visible"; });
        ui("toast");                                 // (the choices arriving)
        capOpts();
        setFocus(cur.focus, false);
    }
    textEnd();
}

function pickOption(i) {
    if (!cur) return;
    if (cur.typing) { finishTyping(); return; }
    sfxSelect();
    const r = cur.resolve, keep = cur.keep;
    if (!keep) close(); else cur = null;
    r(i);
}

function advance() {
    if (!cur) return;
    if (cur.typing) { finishTyping(); return; }
    // (a press meant to hurry the words along, landing just as the last letter does: it isn't an answer. The sherut left with her that way)
    if (cur.options) { if (cur.fresh != null && cur.t - cur.fresh < 0.22) return; pickOption(cur.focus); return; }
    ui("next");
    const r = cur.resolve, keep = cur.keep;
    if (!keep) close(); else cur = null;
    r(0);
}

el.addEventListener("click", () => { if (cur && !cur.options) advance(); else if (cur && cur.typing) finishTyping(); });

/** Called by the main loop every frame while a dialogue is open. */
export function dialogUpdate(dt, P) {
    if (!cur) return;
    cur.t += dt;
    if (cur.typing) {
        cur.shown = Math.min(cur.full.length, cur.shown + dt * 55);
        const n = Math.floor(cur.shown);
        if (n !== cur.drawn) { cur.drawn = n; $text.innerHTML = lineHtml(cur.segs, n); textEnd(); }
        if (cur.shown >= cur.full.length) { finishTyping(); if (cur && cur.options) cur.fresh = cur.t; }
    }
    if (cur.options && !cur.typing) {
        // (a stick still pushed from walking up to somebody doesn't run through the answers: it counts from her first new push; and never in the frame of her ✕)
        const nav = P.up || P.navLeft ? -1 : P.down || P.navRight ? 1 : 0;
        if (nav && !(P.navHeld && (!cur.steered || P.confirm || P.interact || P.start))) { cur.steered = true; setFocus(cur.focus + nav); }
    }
    if (P.pause) return;            // (☰ / Options / Esc pause the game — app.js — never answer the question)
    if (P.confirm || P.interact || P.start) advance();
    else if (P.back && !P.pause && cur && cur.options && !cur.typing) { const i = cancelIndex(cur.options); if (i >= 0) pickOption(i); }
    else if (cur && cur.auto && !cur.typing && cur.t > cur.auto) advance();
}
/** ○ / B on a question = its "never mind" answer, when it has one (the last option that reads like one) — a controller
 *  player's back button does what it says instead of nothing. A question with no such answer still waits for a pick. */
const CANCEL = /^[^\p{L}]*(not now|not today|never ?mind|maybe later|no,? thanks|just looking|stay a bit|leave it|cancel|nah\b|no$|back$)/iu;
/** …and the soft ways out ("Just saying hi", "Not yet", "Later", "Nothing"): only as the LAST answer, where they are the way out — B did nothing there. */
const SOFT = /^[^\p{L}]*(just (saying hi|saying hello|chatting|chat|look|listening|talking|browsing|passing|visiting|resting|sit)\b|not (yet|tonight|for me|this time|really)\b|later\b|nothing\b|no,? thank you|let me think|(good)?bye\b|see you\b|(stand|get) up$|step (back|away|down)$|walk (away|on|off|out)$|go (back|home)$|(leave|done|enough|stop|that's all|that's it)[.!]?$)/iu;
function cancelIndex(options) {
    const word = i => String(options[i]).replace(/<[^>]*>/g, "").trim();
    for (let i = options.length - 1; i >= 0; i--) { const o = word(i); if (/^(✖|‹|❌)/u.test(o) || CANCEL.test(o)) return i; }
    const last = options.length - 1; return last > 0 && SOFT.test(word(last)) ? last : -1;
}
