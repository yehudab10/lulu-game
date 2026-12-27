// features/bigidea/screen.js — 📐 the sentence IS the screen (roadmap 88). Tap a word, pick a card, read who's for it and who
// isn't, DO IT. Never typing, never a slider. Two pages over the paused game (hud.js › showScreen: fingers, pad and keys all
// work): the sentence · one idea she's started (its fights, four ways to answer each). The 📱 row lists what's going.
import { ctx, css, emit, on } from "../../core/ctx.js";
import { resume } from "../../core/screens.js";
import { ui } from "../../core/uisfx.js";
import { icon, hasIcon } from "../../core/icons.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { faceSvg } from "./faces.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";
import { headline } from "./ties.js";
import { lookOf } from "./scenes.js";
import { vote, voted } from "./relay.js";
import * as MT from "./mates.js";
import { UI, PIC, PLACE_PIC, LUCK, CLOCK, DOS, OTHERS, MATES } from "./data.js";

css("bigidea", `
.card.bi-card { width: min(560px, 100%); max-height: 96vh; padding: 14px 16px 12px; text-align: left; color: var(--ink); overflow: auto;
  background: #FFFBF0 linear-gradient(rgba(74,136,214,.13) 1px, transparent 1px) 0 0 / 100% 22px; background-image: linear-gradient(rgba(74,136,214,.13) 1px, transparent 1px), linear-gradient(90deg, rgba(74,136,214,.13) 1px, transparent 1px); background-size: 22px 22px; }
.bi { display: grid; gap: 10px; }
.card.bi-card p.bi-say { font-weight: 700; font-size: 20.5px; line-height: 1.42; margin: 0; }
.bi-w { font: inherit; border: 0; cursor: pointer; padding: 0 9px 2px; margin: 0 1px; border-radius: 12px; color: #fff; background: var(--c); box-shadow: 0 3px 0 rgba(43,27,46,.22); -webkit-box-decoration-break: clone; box-decoration-break: clone; display: inline; text-align: left; line-height: 1.5; transition: transform .1s; }
.bi-w:active, .bi-card button:active { transform: scale(.96); }
.bi-w.focus { outline: 3px solid var(--ink); outline-offset: 2px; }
.bi-w.on { box-shadow: 0 0 0 4px rgba(43,27,46,.25); }
.bi-w.pop { animation: biPop .26s cubic-bezier(.2,.8,.2,1.3); }
@keyframes biPop { 0% { transform: scale(.8); opacity: .3; } 100% { transform: none; opacity: 1; } }
.bi-do { --c: #E91E78; } .bi-what { --c: #2F6FB5; } .bi-where { --c: #2E8B57; } .bi-how, .bi-permit { --c: #7E57C2; } .bi-tue, .bi-size { --c: #C77700; }
.bi-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.bi-chip { font: inherit; font-weight: 700; font-size: 13.5px; border: 2px dashed rgba(199,119,0,.55); background: rgba(255,255,255,.7); color: #8A5200; border-radius: 999px; padding: 6px 12px; min-height: 34px; cursor: pointer; }
.bi-chip.focus { border: 2px solid var(--ink); }
.bi-side { display: grid; gap: 6px; } .bi-side.no { margin-top: 8px; }
.bi-side h4 { margin: 0; font-size: 14px; font-weight: 700; display: flex; gap: 6px; align-items: center; }
.bi-side.yes h4 { color: #1F7A45; } .bi-side.no h4 { color: #B3261E; }
.bi-v { display: grid; grid-template-columns: 42px 1fr; gap: 9px; align-items: center; animation: biIn .18s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--i) * 45ms); }
@keyframes biIn { from { opacity: 0; transform: translateY(8px); } }
.bi-f { width: 42px; height: 42px; border-radius: 50%; background: #fff; overflow: hidden; box-shadow: 0 2px 0 rgba(43,27,46,.16); }
.bi-f svg { width: 100%; height: 100%; display: block; }
.bi-b { position: relative; background: #fff; border-radius: 14px; padding: 6px 11px 7px; font-size: 14.5px; line-height: 1.28; box-shadow: 0 2px 0 rgba(43,27,46,.1); }
.bi-b::before { content: ""; position: absolute; left: -6px; top: 50%; margin-top: -6px; border: 6px solid transparent; border-right-color: #fff; border-left: 0; }
.bi-b b { font-size: 12.5px; opacity: .72; display: block; } .bi-b b i { font-style: normal; color: #B3261E; opacity: 1; }
.bi-tug { position: relative; height: 26px; border-radius: 999px; background: linear-gradient(90deg, #49B675 var(--p), #EE6A5F var(--p)); box-shadow: inset 0 0 0 2px rgba(43,27,46,.16); transition: --p .3s; }
.bi-tug span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 700; font-size: 14px; white-space: nowrap; text-shadow: 0 1px 2px rgba(43,27,46,.55); }
.bi-tug.l span { justify-content: flex-start; padding-left: 14px; } .bi-tug.r span { justify-content: flex-end; padding-right: 14px; }
.bi-tug u { position: absolute; left: var(--p); top: 50%; width: 30px; height: 30px; margin: -15px 0 0 -15px; border-radius: 50%; background: #fff; box-shadow: 0 2px 0 rgba(43,27,46,.3); display: flex; align-items: center; justify-content: center; text-decoration: none; }
.bi-tug u svg { width: 20px; height: 20px; }
.card.bi-card p.bi-odds { display: flex; flex-wrap: wrap; gap: 2px 16px; margin: -3px 2px 0; font-size: 14px; line-height: 1.3; } body.tv .card.bi-card p.bi-odds { font-size: 28px; }
.bi-facts { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 14px; font-weight: 600; }
.bi-facts span { display: inline-flex; align-items: center; gap: 5px; }
.bi-risk { font-size: 14px; line-height: 1.3; display: flex; gap: 7px; align-items: flex-start; } .bi-risk svg { flex: none; margin-top: 1px; }
.bi-no { color: #B3261E; font-weight: 700; font-size: 14.5px; }
.bi-go { display: grid; grid-template-columns: auto auto 1fr; gap: 8px; position: sticky; bottom: -12px; margin: 0 -16px -12px; padding: 10px 16px 12px; background: linear-gradient(rgba(255,251,240,0), #FFFBF0 26%); }
.bi-go .btn { margin: 0; min-height: 50px; display: flex; align-items: center; justify-content: center; gap: 7px; width: auto; padding: 8px 14px; }
.bi-ask { font-weight: 700; font-size: 17px; margin: 2px 0 0; }
.bi-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.bi-c { font: inherit; text-align: left; border: 3px solid transparent; border-radius: 16px; background: #fff; box-shadow: 0 3px 0 rgba(43,27,46,.12); padding: 9px 10px; min-height: 66px; display: grid; grid-template-columns: 34px 1fr; gap: 9px; align-items: center; cursor: pointer; color: var(--ink); animation: biIn .16s both; animation-delay: calc(var(--i) * 25ms); }
.bi-c { border-left: 7px solid var(--c); } .bi-c .ic { --ic-line: #2b1b2e; } .bi-c.focus { border-color: var(--c); } .bi-c.cur { background: #FFF3C4; }
.bi-c b { font-size: 15px; line-height: 1.15; display: block; } .bi-c small { font-size: 12.5px; line-height: 1.2; opacity: .75; display: block; margin-top: 2px; }
.bi-ways { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-left: 51px; }
.bi-a { font: inherit; font-weight: 700; font-size: 14px; border: 2px solid rgba(43,27,46,.14); border-radius: 13px; background: #fff; padding: 7px 10px; min-height: 46px; cursor: pointer; text-align: left; color: var(--ink); line-height: 1.15; }
.bi-a small { display: block; font-weight: 600; font-size: 12px; opacity: .72; margin-top: 1px; } .bi-a.focus { border-color: #E91E78; }
.bi-w.bi-vs { --c: #C62828; }
.bi-fs { display: grid; gap: 12px; } .bi-fight { display: grid; gap: 7px; align-content: start; }
.bi-news { font-size: 14px; line-height: 1.32; margin: 0; padding-left: 10px; border-left: 3px solid rgba(47,111,181,.4); }
.bi-done { opacity: .62; }
@media (max-aspect-ratio: 1/1) and (max-width: 600px) { .screen:has(.bi-card) { align-items: flex-start; padding-top: calc(62px + env(safe-area-inset-top)); } .card.bi-card { max-height: calc(100dvh - 74px - env(safe-area-inset-top)); } }
.bi-res { display: flex; align-items: center; gap: 9px; font-size: 14px; line-height: 1.28; margin: 0; } .bi-res .bi-f { width: 32px; height: 32px; flex: none; } .bi-res b { color: #1F7A45; }
.bi-half { display: grid; gap: 8px; align-content: start; } .bi-their .bi-side.no { margin-top: 0; }
@media (orientation: landscape) { .bi-fs { grid-template-columns: 1fr 1fr; } .bi-their { grid-template-columns: 1fr 1fr; column-gap: 18px; } .bi-their > .bi-say, .bi-their > .bi-tug, .bi-their > .bi-go { grid-column: 1 / -1; } .bi-their .bi-ways { margin-left: 0; } }
@media (orientation: landscape) and (max-height: 520px) {
  .card.bi-card { width: min(860px, 100%); padding: 10px 14px 8px; max-height: 98vh; }
  .bi.two { grid-template-columns: 44% 1fr; column-gap: 16px; align-items: start; } .bi.two > .bi-r { grid-column: 2; grid-row: 1 / span 9; display: grid; gap: 7px; } .bi.two > * { grid-column: 1; }
  .card.bi-card p.bi-say { font-size: 20px; } .bi-v { grid-template-columns: 34px 1fr; } .bi-f { width: 34px; height: 34px; } .bi-b { font-size: 13px; padding: 4px 10px 5px; }
  .bi-c { min-height: 54px; padding: 6px 9px; } .bi-go { bottom: -8px; margin: 0 -14px -8px; padding: 8px 14px 8px; } .bi.two > .bi-go { margin: 0 -14px -8px; padding: 12px 14px 8px; }
  .bi-go .btn { min-height: 46px; } .bi-ways { margin-left: 0; } .bi-a { min-height: 42px; padding: 5px 9px; font-size: 13px; } .bi-a small { font-size: 11.5px; }
}
@media (min-width: 900px) and (min-height: 521px) {
  .card.bi-card { width: min(980px, 100%); padding: 22px 26px 18px; }
  .bi.two { grid-template-columns: 46% 1fr; column-gap: 26px; align-items: start; } .bi.two > .bi-r { grid-column: 2; grid-row: 1 / span 9; display: grid; gap: 12px; } .bi.two > * { grid-column: 1; }
  .card.bi-card p.bi-say { font-size: 30px; } .bi-b { font-size: 16px; } .bi.two > .bi-go { position: static; margin: 6px 0 0; padding: 0; background: none; } .bi-c { min-height: 78px; } .bi-c b { font-size: 17px; } .bi-c small { font-size: 14px; }
}
body.tv .card.bi-card { width: min(1660px, 92vw); padding: 34px 40px 30px; } body.tv .bi { gap: 20px; } body.tv .card.bi-card p.bi-say { font-size: 50px; } body.tv .bi-b { font-size: 29px; padding: 12px 18px; } body.tv .bi-b b { font-size: 23px; } body.tv .bi-v { grid-template-columns: 80px 1fr; } body.tv .bi-f { width: 80px; height: 80px; }
body.tv .bi-c { min-height: 104px; grid-template-columns: 52px 1fr; } body.tv .bi-c b { font-size: 29px; } body.tv .bi-c small { font-size: 23px; } body.tv .bi-side h4, body.tv .bi-facts, body.tv .bi-risk, body.tv .bi-no, body.tv .bi-chip, body.tv .bi-a { font-size: 28px; } body.tv .bi-a small { font-size: 23px; } body.tv .card.bi-card p.bi-news, body.tv .card.bi-card p.bi-res { font-size: 27px; } body.tv .bi-facts svg, body.tv .bi-risk svg { width: 30px !important; height: 30px !important; } body.tv .bi-tug { height: 38px; } body.tv .bi-tug span { font-size: 20px; } body.tv .bi-go .btn { font-size: 30px; min-height: 80px; } body.tv .bi-ask { font-size: 26px; } body.tv .bi-ways { margin-left: 89px; }
@media (prefers-reduced-motion: reduce) { .bi-v, .bi-c, .bi-w.pop { animation: none; } }
`);

const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmt = n => Math.round(n).toLocaleString("en-US");
const cap = I.cap;
export const V = { open: false, page: "", idea: null, slot: "", at: 0, order: [], fixed: "", run: "", seed: 0, reply: null, went: false, ans: null, key: "" };
const o0 = () => ({ works: E.works(), can: E.can });
const TOWN = { midwood: "Midwood", lakewood: "Lakewood", coney: "Coney Island", manhattan: "Manhattan" };

function pauseGame() {
    if (ctx.paused) return;
    ctx.paused = true; A.sfxHorn(false); A.updateEngine(0, 0, 0, 0, false, false); A.duckMusic(0.12); emit("pause", { paused: true });
}
/** Open it. o: { where, how, do, what (ids: those words are filled in) , run (an idea she's started) } */
export function open(o = {}) {
    if (!E.live() || V.open || ctx.dialogOpen) return false;
    if (H.screenOpen() && !(ctx.phone && ctx.phone.isOpen)) return false;
    if (ctx.phone && ctx.phone.isOpen) ctx.phone.closePhone();
    if (!(ctx.state === "playing" || ctx.state === "footRun" || ctx.state === "interior")) return false;
    pauseGame(); ui("open");
    V.open = true; V.reply = null; V.went = false;
    if (o.run) return runPage(o.run);
    if (o.rival && E.runOf(o.rival)) return rivalPage(E.runOf(o.rival));
    const town = o.where && I.WHERE[o.where] ? I.WHERE[o.where].town : E.hereTown(), mayor = E.world(town).mayor;
    V.spot = o.where || ""; V.lead = o.lead || ""; V.fixed = town; V.seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
    fresh({ where: o.where, how: o.how || (mayor ? "order" : undefined) });
    if (o.idea && !I.check(o.idea)) { V.idea = I.clean(o.idea); V.fixed = I.WHERE[V.idea.where].town; }
    for (const k of ["do", "what"]) if (o[k]) V.idea = I.put(V.idea, k, o[k], Object.assign(o0(), { town }));
    try { return paint("biW_do"); } catch (e) { console.error("[bigidea] card", e); close(); return false; }          // (never paused behind nothing · a word, never "do it": one press too many at the end of a talk used to start an idea and pay for it)
}
export function close() {
    if (!V.open) return;
    V.open = false; V.idea = null; V.ans = null;
    resume();
}
// (taken off to the title screen from under it: it's shut, not open for good — it never came up again until a reload)
on("state", ({ to }) => { if (to === "title" && V.open) { V.open = false; V.idea = null; V.ans = null; } });
/** 🎲 another whole sentence: of a handful, the one people have the most to say about (and that she can start). */
function fresh(fix = {}) {
    let best = null, bs = -Infinity;      // (whatever stops them all, no coins or a day of rest: still a sentence. It was "better than -1", so there was none, and the game stood still behind a card that never came)
    for (let k = 0; k < 14; k++) {
        const i = I.surprise(++V.seed, Object.assign(o0(), { town: V.fixed }, fix.where ? { where: fix.where } : {}, fix.how ? { how: fix.how } : {}));
        const W = E.worldOf(i), s = I.voices(i, W).reduce((a, v) => a + Math.min(4, Math.abs(v.score)), 0) - (E.why(i) ? 30 : 0) + I.roll(V.seed, "j") * 8;
        if (s > bs) { bs = s; best = i; }
    }
    V.idea = best; V.slot = "";
}
const pic = (n, k, size) => icon(hasIcon(n) ? n : hasIcon(k) ? k : "sparkle", { size });
function answers() {
    const i = V.idea, W = E.worldOf(i), key = JSON.stringify([i, W]);
    if (V.key !== key) { V.key = key; V.ans = I.answer(i, W, 60); V.ans.fought = I.oddsFought(i, W, 40); }
    return V.ans;
}
function sentenceHtml(i, tappable, W = E.worldOf(i)) {
    const L = I.words(i, W), parts = L.map((w0, n) => {
        const w = n === L.length - 1 ? Object.assign({}, w0, { text: w0.text + "." }) : w0;      // (the full stop stays with its word)
        if (!tappable) return `<span class="bi-t">${esc(w.text)}</span>`;
        const slot = w.slot === "tue" || w.slot === "permit" || w.slot === "vs" ? "how" : w.slot;
        return `<button class="bi-w bi-${w.slot}${V.slot === slot ? " on" : ""}${V.popped === w.slot ? " pop" : ""}" ${w.slot === slot ? `id="biW_${slot}"` : ""} data-slot="${slot}">${esc(w.text)}</button>`;
    });
    return `<p class="bi-say">I'm going to ${parts.join(" ")}</p>`;
}
const voiceHtml = (v, k) => `<div class="bi-v" style="--i:${k}"><span class="bi-f">${faceSvg(v.who, v.name)}</span><span class="bi-b" data-voice><b>${esc(v.name)}${v.how ? ` <i>will fight it ${esc(v.how)}</i>` : ""}</b>${esc(v.say)}</span></div>`;
/** The odds as the end of a sentence. */
const ODD = { "It'll probably work.": "likely", "It might well work.": "maybe", "It could go either way.": "a coin toss", "It'll be hard.": "hard", "They'll stop it.": "no chance to speak of" };
const minutes = (i, b) => Math.max(1, Math.round((I.needsWorks(i) ? (ctx.works && ctx.works.minutes ? ctx.works.minutes(i) * 60 : b * I.BEAT_MS / 1000) : CLOCK.first + (b - 1) * I.paceOf(i)) / 60));
function factsHtml(i) {
    const P = I.price(i, E.worldOf(i)), t = I.WHERE[i.where].town, L = [];
    if (P.hers) L.push(`<span>${icon("coin", { size: 20 })}${fmt(P.hers)} coins of yours</span>`);
    if (P.town) L.push(`<span>${icon("bank", { size: 20 })}${fmt(P.town)} of the town's ${fmt(E.purse(t))}</span>`);
    if (P.keep.hers) L.push(`<span>${icon("clock", { size: 20 })}then ${fmt(P.keep.hers)} every morning and evening</span>`);
    if (P.keep.town) L.push(`<span>${icon("clock", { size: 20 })}then ${fmt(P.keep.town)} from the town, morning and evening</span>`);
    if (P.brings) L.push(`<span>${icon("bank", { size: 20 })}brings the town ${fmt(P.brings)}, morning and evening</span>`);
    if (I.isBusiness(i)) L.push(`<span>${icon("store", { size: 20 })}earns you ${P.till > 0 ? `about ${fmt(P.till)}` : "a little"}, morning and evening</span>`);
    if (P.beats > 1) L.push(`<span>${icon("clock", { size: 20 })}ready in about ${minutes(i, P.beats)} ${+(minutes(i, P.beats)) === 1 ? "minute" : "minutes"}</span>`);
    return `<div class="bi-facts">${L.join("")}</div>`;
}
const tug = (p, text) => `<div class="bi-tug ${p >= 50 ? "l" : "r"}" style="--p:${Math.round(Math.max(6, Math.min(94, p)))}%"><u>${icon("user", { size: 20 })}</u><span>${esc(text)}</span></div>`;

function paint(focus) {
    V.page = "say";
    const i = V.idea, small = innerHeight <= 520 || innerHeight < 700, n = innerHeight > 900 ? 3 : 2;
    let html, btns = [];
    if (V.slot) {
        const P = V.pages, L = P[V.at].ids, pages = P.length;
        html = `<div class="bi two">${sentenceHtml(i, true)}<div class="bi-r"><p class="bi-ask">${esc(P[V.at].title || UI.slot[V.slot])}</p><div class="bi-grid bi-${V.slot}">${L.map((id, k) => cardHtml(V.slot, id, k)).join("")}</div></div>
          <div class="bi-go"><button class="btn alt" id="biBack">${icon("back", { size: 20 })}${UI.back}</button>${pages > 1 ? `<button class="btn alt" id="biMore">${icon("next", { size: 20 })}${UI.more}</button>` : ""}</div></div>`;
    } else {
        const a = answers(), why = E.why(i);
        const chips = [];
        if (I.canSize(i)) chips.push(["size", UI.size[i.opts.size == null ? 1 : i.opts.size]]);
        if (I.canTue(i)) chips.push(["tue", i.opts.tue ? UI.tueOff : UI.tue]);
        if (I.needsWorks(i)) chips.push(["permit", UI.permit[i.opts.permit || ""]]);
        const say = V.reply ? [V.reply] : [];
        html = `<div class="bi two">${sentenceHtml(i, true)}
          ${chips.length ? `<div class="bi-chips">${chips.map(c => `<button class="bi-chip" id="biC_${c[0]}">${esc(c[1])}</button>`).join("")}</div>` : ""}
          <div class="bi-r"><div class="bi-side yes"><h4>${icon("heart", { size: 18 })}${UI.yes}</h4>${a.for.slice(0, small ? 2 : n).map(voiceHtml).join("")}</div>
          <div class="bi-side no"><h4>${icon("horn", { size: 18 })}${UI.no}</h4>${a.against.slice(0, small ? 2 : n).map((v, k) => voiceHtml(v, k + 2)).join("")}</div></div>
          ${tug(a.odds * 100, "")}<p class="bi-odds"><span>Leave it to them: <b>${esc(ODD[I.oddsSay(a.odds)])}</b></span><span>Fight for it: <b>${esc(ODD[I.oddsSay(a.fought)])}</b></span></p>${factsHtml(i)}
          ${a.risks[0] ? `<div class="bi-risk">${icon("warn", { size: 18 })}<span>${esc(a.risks[0].say)}</span></div>` : ""}
          ${why ? `<div class="bi-no">${esc(why)}</div>` : ""}${say.join("")}
          <div class="bi-go"><button class="btn alt" id="biClose" aria-label="${UI.back}">${icon("close", { size: 20 })}</button><button class="btn alt" id="biDice">${icon("dice", { size: 24 })}${UI.dice}</button><button class="btn primary" id="biGo"${why ? " disabled" : ""}>${a.fought < 0.4 ? UI.anyway : UI.sure}</button></div></div>`;
    }
    const card = H.showScreen(html, btns, { onBack: back, focus: focus || 0, cls: "bi-card icons", onTab: d => (V.slot ? page(d) : cycle(d)), onPause: close });
    V.popped = "";
    const click = (sel, fn) => card.querySelectorAll(sel).forEach(b => b.addEventListener("click", () => fn(b)));
    click(".bi-w", b => pickSlot(b.dataset.slot));
    click(".bi-c", b => choose(b.dataset.id));
    click("#biC_size", () => { i.opts.size = ((i.opts.size == null ? 1 : i.opts.size) + 1) % 3; if (i.opts.size === 1) delete i.opts.size; V.popped = "what"; ui("pick"); paint("biC_size"); });
    click("#biC_tue", () => { if (i.opts.tue) delete i.opts.tue; else i.opts.tue = 1; V.popped = "tue"; ui("pick"); paint("biC_tue"); });
    click("#biC_permit", () => { const n = { "": "none", none: "bent" }[i.opts.permit || ""]; if (n) i.opts.permit = n; else delete i.opts.permit; V.popped = "permit"; ui("pick"); paint("biC_permit"); });
    click("#biDice", () => { ui("pick"); fresh(); V.popped = "what"; paint("biDice"); });
    click("#biGo", go); click("#biClose", close); click("#biBack", back); click("#biMore", () => page(1));
    H.refreshFocus(true);
    return true;
}
function cardHtml(slot, id, k) {
    const i = V.idea, cur = i[slot] === id ? " cur" : "";
    let t, s = "", p;
    if (slot === "do") { t = cap(I.DO[id].word.toLowerCase()) + (id === "free" ? " something free" : ""); s = I.DO[id].note; p = pic(I.DO[id].icon, "sparkle", 32); if (id === "spread") t = "Spread the word"; }
    if (slot === "what") { t = I.WHAT[id].card; p = pic(PIC[id], PIC.kind[I.WHAT[id].kind], 32); }
    if (slot === "where") { t = I.WHERE[id].card; s = I.WHERE[id].kind === "town" ? "All of it" : TOWN[I.WHERE[id].town] || ""; p = pic(PLACE_PIC[I.WHERE[id].kind], "pin", 32); }
    if (slot === "how") { const x = Object.assign({}, i, { how: id }), P = I.price(x, E.worldOf(x)); t = I.HOW[id].card; s = P.hers ? `${fmt(P.hers)} coins` : P.town ? `${fmt(P.town)} of the town's` : "Free"; if ((id === "order" || id === "town") && !I.mayorOf(x, E.worldOf(x))) s = `You aren't the mayor. ${s}`; p = pic(I.HOW[id].icon, "coins", 32); }
    return `<button class="bi-c${cur}" id="biK_${id.replace(/\W/g, "_")}" data-id="${id}" style="--i:${k}">${p}<span><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ""}</span></button>`;
}
/** A word is tapped: its cards, the ones people care about most first (and the same order while she looks). */
function pickSlot(slot) {
    if (V.slot === slot) return back();
    const i = V.idea, o = Object.assign(o0(), slot === "where" ? {} : { town: V.fixed }), L = I.choices(slot, i, o);
    const heat = id => { const x = I.put(i, slot, id, o); return I.voices(x, E.worldOf(x)).reduce((a, v) => a + Math.min(5, Math.abs(v.score)), 0) + I.roll(i.seed, id, "c") * 6 + (slot === "where" && I.WHERE[id].town === V.fixed ? 40 : 0); };
    V.order = slot === "how" ? L : L.map(id => [heat(id), id]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    V.pages = slot === "do" ? groups(V.order) : chunk(V.order).map(ids => ({ ids })); V.at = Math.max(0, V.pages.findIndex(p => p.ids.includes(i[slot]) && slot !== "what"));
    if (slot === "do") V.at = 0;
    V.slot = slot; ui("pick");
    paint("biK_" + V.pages[V.at].ids[0].replace(/\W/g, "_"));
}
const page = d => { const n = V.pages.length; V.at = (V.at + d + n) % n; ui("pick"); paint("biK_" + V.pages[V.at].ids[0].replace(/\W/g, "_")); };
const chunk = L => { const out = []; for (let k = 0; k < L.length; k += 6) out.push(L.slice(k, k + 6)); return out; };
/** The verbs in handfuls that belong together, the handful that fits who she is (and where she's standing) first. */
function groups(order) {
    const W = E.world(V.fixed), at = V.spot && I.WHERE[V.spot] ? I.WHERE[V.spot].kind : "", first = V.lead || (W.mayor ? "rules" : at === "lot" || (W.rung || 0) >= 2 ? "money" : (W.fear || 0) >= 2 ? "things" : "people");
    return Object.keys(DOS).sort((a, b) => (b === first) - (a === first)).flatMap(k => chunk(order.filter(d => DOS[k].dos.includes(d))).map((ids, n) => ({ ids, title: n ? DOS[k].more : DOS[k].title }))).filter(p => p.ids.length);
}
const cycle = () => { ui("pick"); fresh(); V.popped = "what"; paint("biDice"); };
function choose(id) {
    const slot = V.slot;
    if (slot === "where") V.fixed = I.WHERE[id].town;
    V.idea = I.put(V.idea, slot, id, Object.assign(o0(), { town: V.fixed }));
    V.slot = ""; V.popped = slot; paint("biW_" + slot);
}
function back() { if (V.page === "rival") return runPage(V.run); if (V.page === "run") return close(); if (V.slot) { const s = V.slot; V.slot = ""; paint("biW_" + s); } else close(); }
function go() {
    const r = E.begin(V.idea);
    if (!r) { ui("nope"); paint("biDice"); return; }
    ui("buy"); V.went = true;
    runPage(r.id);
}

/** "See them in court": the courthouse on the Map, a beam and an arrow (features/pins). */
function toCourt() { try { ctx.pins.pingKind("court"); } catch (e) { /* no map */ } }

// ── one idea she's started ───────────────────────────────────────────────────────────────────────────────────
const luck = p => LUCK.find(l => p >= l[0])[1];
/** What's different in the sentence they'd settle for. */
function differs(a, b) { const W = E.world(I.WHERE[a.where].town), x = I.words(a, W), y = I.words(b, W); const d = y.find(w => !x.some(z => z.slot === w.slot && z.text === w.text)); return d ? d.text : ""; }
/** What could go up across from it: ready sentences; one tap and it's hers to change. */
export const rivalsOf = r => (E.ON(r) && !E.against(r.id).length ? I.rivals(r, E.worldOf(r), { can: i => E.can(i) && !E.why(i) }).filter(i => ![UI.taken, UI.twice, UI.needs].includes(E.why(i))) : []);
function rivalPage(r) {
    const L = rivalsOf(r); if (!L.length) return runPage(r.id);
    V.page = "rival"; V.run = r.id; V.open = true;
    const html = `<div class="bi"><p class="bi-ask">${esc(OTHERS.rivalAsk)}</p><div class="bi-grid bi-what">${L.map((i, k) => `<button class="bi-c" id="biR_${k}" data-k="${k}" style="--i:${k}">${pic(PIC[i.what], PIC.kind[I.WHAT[i.what].kind], 32)}<span><b>${esc(["camp", "shop", "ride", "work"].includes(I.WHAT[i.what].kind) ? I.WHAT[i.what].card : cap(I.gist(i)))}</b><small>${esc(cap(I.WHERE[i.where].say))}, ${fmt(I.price(i, E.worldOf(i)).hers)} coins</small></span></button>`).join("")}</div>
      <div class="bi-go"><button class="btn alt" id="biBack">${icon("back", { size: 20 })}${UI.back}</button></div></div>`;
    const card = H.showScreen(html, [], { onBack: back, focus: "biR_0", cls: "bi-card icons", onPause: close });
    card.querySelectorAll(".bi-c").forEach(b => b.addEventListener("click", () => { V.idea = L[+b.dataset.k]; V.fixed = I.WHERE[V.idea.where].town; V.spot = V.idea.where; V.lead = ""; V.slot = ""; V.reply = null; V.seed = V.idea.seed; ui("pick"); paint("biW_do"); }));
    card.querySelector("#biBack").addEventListener("click", back); H.refreshFocus(true); return true;
}
/** Somebody else's idea: who wants it, who's against it with her, back it or fight it. */
function theirPage(r, focus) {
    if (r.part) return matePage(r, focus); const W = E.worldOf(r), V_ = I.voices(r.idea, W), own = (r.foreign ? V_.find(v => v.score > 0) : V_.find(v => v.who === r.by)) || {}, foe = V_.find(v => v.score < 0 && v.who !== r.by), A = !E.ON(r) ? [] : r.foreign ? (voted(r) ? [] : [{ id: "yes", side: 1, label: "I'm for it", cost: 0, p: 1 }, { id: "no", side: -1, label: "I'm against it", cost: 0, p: 1 }]) : I.sides_(r, E.world(r.town)), R = V.reply && V.reply.run === r.id ? V.reply : null;
    const R_ = rivalsOf(r), st = { on: r.foreign ? `${r.yes | 0} for, ${r.no | 0} against` : r.up > 66 ? "It's going their way." : r.up > 33 ? "It could go either way." : "They're losing people.", stands: "It stands.", fell: "Gone.", over: "It ran out." }[r.st] || "";
    const btn = a => `<button class="bi-a" id="biA_${a.id}" data-side="${a.id}">${esc(a.label)}<small>${a.cost ? fmt(a.cost) + " coins" : "Free"}${a.p < 1 ? ", " + luck(a.p) : ""}</small></button>`, yes = A.filter(a => a.side > 0), no = A.filter(a => a.side < 0);
    const her = r.foreign || lookOf(r.by, r.name) === "woman", L = I.words(r.idea, W), html = `<div class="bi bi-their"><p class="bi-say">${esc(r.name)} wants to ${esc(L.map(w => w.text).join(" ").replace(/\bmy own (block|money)/g, `${her ? "her" : "his"} own $1`).replace(/\bI won't\b/g, her ? "she won't" : "he won't").replace(/\bI'll\b/g, her ? "she'll" : "he'll").replace(/\bbehind me\b/g, her ? "behind her" : "behind him").replace(/\basked me to\b/g, her ? "asked her to" : "asked him to").replace(/\bI heard\b/g, her ? "she heard" : "he heard").replace(/\bI say\b/g, her ? "she says" : "he says").replace(/\bmyself\b/g, her ? "herself" : "himself").replace(/\bI can\b/g, her ? "she can" : "he can").replace(/\bof me\b/g, her ? "of herself" : "of himself"))}.</p>${tug(r.st === "fell" || r.st === "over" ? 0 : r.st === "stands" ? 100 : r.up, st)}
      <div class="bi-half"><div class="bi-side yes"><div class="bi-v" style="--i:0"><span class="bi-f">${faceSvg(r.foreign ? own.who || "ima" : r.by, r.foreign ? own.name || "" : r.name)}</span><span class="bi-b" data-voice><b>${esc(r.foreign ? own.name || "Somebody" : r.name)}</b>${esc(R ? R.say : own.say || "It's a good idea. It's MINE.")}</span></div></div>
      ${yes.length || MT.open(r) ? `<div class="bi-ways">${yes.map(btn).join("")}${!MT.open(r) ? "" : MT.askedFor(r) ? `<p class="bi-news">${esc(MATES.asked)}</p>` : `<button class="bi-a" id="biMate">${esc(MATES.ask)}<small>${esc(MATES.askSub(fmt(I.shareOf(r.idea, W))))}</small></button>`}</div>` : ""}</div><div class="bi-half">
      ${foe ? `<div class="bi-side no"><div class="bi-v" style="--i:1"><span class="bi-f">${faceSvg(foe.who, foe.name)}</span><span class="bi-b" data-voice><b>${esc(foe.name)}</b>${esc(foe.say)}</span></div></div>` : ""}
      ${no.length || R_.length ? `<div class="bi-ways">${no.map(btn).join("")}${R_.length ? `<button class="bi-a" id="biRival">${esc(OTHERS.rival)}<small>From ${fmt(Math.min(...R_.map(i => I.price(i, E.worldOf(i)).hers)))} coins</small></button>` : ""}</div>` : ""}</div>
      <div class="bi-go"><button class="btn primary" id="biOk">Good</button></div></div>`;
    const card = H.showScreen(html, [], { onBack: close, focus: focus && card0(focus) ? focus : "biOk", cls: "bi-card icons", onPause: close });
    card.querySelectorAll("[data-side]").forEach(b => b.addEventListener("click", async () => { if (r.foreign) { const q = await vote(r, b.dataset.side === "yes"); ui(q.ok ? "yes" : "nope"); V.reply = { run: r.id, say: q.say }; if (V.open && V.run === r.id) runPage(r.id, "biOk"); return; } const q = E.answerTheirs(E.runOf(r.id), b.dataset.side); if (q.no != null) { ui("nope"); b.querySelector("small").textContent = q.no; return; } ui(q.ok ? "yes" : "nope"); V.reply = { run: r.id, say: q.say }; runPage(r.id, "biOk"); }));
    card.querySelector("#biOk").addEventListener("click", close); const jn = card.querySelector("#biMate"); if (jn) jn.addEventListener("click", async () => { jn.disabled = true; const q = await MT.ask(r); ui(q.ok ? "yes" : "nope"); V.reply = { run: r.id, say: q.say }; if (V.open && V.run === r.id) runPage(r.id, "biOk"); });
    const rv = card.querySelector("#biRival"); if (rv) rv.addEventListener("click", () => { ui("pick"); rivalPage(r); });
    H.refreshFocus(true); return true;
}
/** "I" said by two of them. */
const ours = s => s.replace(/\bI'm\b/g, "We're").replace(/\bI'll\b/g, "we'll").replace(/\bI (won't|say|can|heard)\b/g, "we $1").replace(/\bmyself\b/g, "ourselves").replace(/\bmy (own|cousin)\b/g, "our $1").replace(/\b(behind|asked|of) me\b/g, "$1 us");
/** An idea she's a partner in: the sentence is the owner's, the fights are both of theirs. */
function matePage(r, focus) {
    const W = E.worldOf(r), F = r.st === "on" ? r.fights.filter(f => f.on && f.left) : [], w = E.S.with[r.id] || {}, st = { on: r.up > 66 ? "It's going your way." : r.up > 33 ? "It could go either way." : "You're losing them.", stands: "It stands." }[r.st] || "It's over.", news = E.S.news.filter(n => n.id === r.id).slice(0, 2);
    const fights = F.map((f, k) => { const said = w.did && w.did[1] === f.who, A = said ? [] : I.acts(r, f.who, W).filter(a => I.MATE_ACTS.includes(a.id));
        return `<div class="bi-fight"><div class="bi-v" style="--i:${k}"><span class="bi-f">${faceSvg(f.who, f.name)}</span><span class="bi-b" data-voice><b>${esc(f.name)}</b>${esc(said ? "Let me think about it." : I.FIGHTS[f.k].starts.split("{name}").join(f.name))}</span></div>${A.length ? `<div class="bi-ways">${A.map(a => `<button class="bi-a" id="biA_${f.who}_${a.id}" data-who="${f.who}" data-act="${a.id}">${esc(a.label)}<small>${a.cost ? fmt(a.cost) + " coins, " : ""}${luck(a.p)}</small></button>`).join("")}</div>` : ""}</div>`; }).join("");
    const html = `<div class="bi"><p class="bi-ask">${esc(MATES.you.split("{name}").join(r.name))}</p>${ours(sentenceHtml(r.idea, false, W))}${tug(r.st === "stands" ? 100 : r.up, st)}${fights ? `<div class="bi-fs">${fights}</div>` : ""}${news.map(n => `<p class="bi-news">${esc(n.text)}</p>`).slice(0, F.length ? 1 : 2).join("")}
      <div class="bi-go"><button class="btn ${F.length ? "alt" : "primary"}" id="biOk">Good</button><button class="btn alt" id="biOut">${V.sure ? MATES.leaveSure : MATES.leave}</button></div></div>`;
    const card = H.showScreen(html, [], { onBack: close, focus: focus && card0(focus) ? focus : "biOk", cls: "bi-card icons", onPause: close });
    card.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", async () => { b.disabled = true; const q = await MT.help(r, b.dataset.who, b.dataset.act); ui(q.ok ? "yes" : "nope"); if (!V.open || V.run !== r.id) return; if (q.no != null) { b.disabled = false; b.querySelector("small").textContent = q.no || UI.wait; return; } runPage(r.id, "biOk"); }));
    card.querySelector("#biOk").addEventListener("click", close); card.querySelector("#biOut").addEventListener("click", () => { if (!V.sure) { V.sure = true; matePage(r, "biOut"); return; } V.sure = false; MT.leave(r); close(); });
    if (focus !== "biOut") V.sure = false; H.refreshFocus(true); return true;
}
const card0 = id => !!document.getElementById(id);
function runPage(id, focus) {
    const r = E.runOf(id);
    if (!r) { close(); return false; }
    if (r.by) { V.page = "run"; V.run = id; V.open = true; return theirPage(r, focus); }
    V.page = "run"; V.run = id; V.open = true;
    const W = E.worldOf(r), F = r.fights.filter(f => (r.st === "on" && f.on && f.left) || (V.reply && V.reply.who === f.who)), wait = r.st === "on" && !F.length;
    const st = { on: r.up > 66 ? "It's going your way." : r.up > 33 ? "It could go either way." : "You're losing them.", stands: "It stands.", fell: "They won.", done: "It happened.", over: "It's over." }[r.st];
    const fights = F.map((f, k) => {
        const said = V.reply && V.reply.who === f.who ? V.reply : null, open = f.left && r.st === "on";
        const line = said ? said.say : I.FIGHTS[f.k].starts.split("{name}").join(f.name);
        if (said && !f.left) return `<div class="bi-fight"><p class="bi-res" data-voice><span class="bi-f">${faceSvg(f.who, f.name)}</span><span><b>${esc(f.name)} let it go.</b> ${esc(said.say)}</span></p></div>`;      // (answered: one line, room for the next)
        const acts = open ? I.acts(r, f.who, W) : [];
        return `<div class="bi-fight"><div class="bi-v" style="--i:${k}"><span class="bi-f">${faceSvg(f.who, f.name)}</span><span class="bi-b" data-voice><b>${esc(f.name)}</b>${esc(line)}</span></div>
          ${acts.length ? `<div class="bi-ways">${acts.map(a => `<button class="bi-a" id="biA_${f.who}_${a.id}" data-who="${f.who}" data-act="${a.id}">${esc(a.label)}<small>${a.place ? "Courtroom 2B. In person." : a.id === "change" ? `Make it “${esc(differs(r.idea, I.change(r.idea, f.who, W)[0]))}”` : `${a.cost ? fmt(a.cost) + " coins" : ""}${a.p < 1 ? (a.cost ? ", " : "") + luck(a.p) : ""}`}</small></button>`).join("")}</div>` : ""}</div>`;
    }).join("");
    const news = E.S.news.filter(n => n.id === id && !n.who).slice(0, 3);
    const head = r.st !== "on" ? headline(r) : "";
    const html = `<div class="bi">${sentenceHtml(r.idea, false, E.worldOf(r))}${tug(r.st === "fell" ? 0 : r.st === "stands" || r.st === "done" ? 100 : r.up, st)}
      ${MT.waiting(r).slice(0, 2).map((n, k) => `<div class="bi-fight bi-want"><p class="bi-res"><span>${esc(MATES.wants.split("{name}").join(n))}</span></p><div class="bi-ways"><button class="bi-a" id="biY_${k}" data-mate="1" data-n="${esc(n)}">${esc(MATES.yes)}</button><button class="bi-a" id="biN_${k}" data-mate="0" data-n="${esc(n)}">${esc(MATES.no)}</button></div></div>`).join("")}${r.m ? `<p class="bi-news"><b>${esc(MATES.you.split("{name}").join(r.m))}</b></p>` : ""}
      ${r.st === "stands" && head ? `<p class="bi-news"><b>${esc(head)}</b></p>` : ""}${fights ? `<div class="bi-fs">${fights}</div>` : ""}
      ${wait ? `<p class="bi-news">${esc((news[0] || {}).text || UI.began[0])}</p>` : news.map(n => `<p class="bi-news">${esc(n.text)}</p>`).slice(0, F.length ? 1 : 3).join("")}
      <div class="bi-go"><button class="btn ${F.length ? "alt" : "primary"}" id="biOk">${F.length ? "Leave it for now" : "Good"}</button>${E.ON(r) ? `<button class="btn alt" id="biStop">${V.sure ? "Yes, call it off" : "Call it off"}</button>${r.m && MT.can() ? `<button class="btn alt" id="biPart">${esc((V.sure2 ? MATES.partSure : MATES.part).split("{name}").join(r.m))}</button>` : ""}` : ""}</div></div>`;
    const card = H.showScreen(html, [], { onBack: close, focus: focus || (F.length ? 0 : "biOk"), cls: "bi-card icons", onPause: close });
    card.querySelectorAll("[data-mate]").forEach(b => b.addEventListener("click", async () => { b.disabled = true; const ok = await MT.decide(E.runOf(id), b.dataset.n, b.dataset.mate === "1"); ui(ok ? "yes" : "nope"); if (V.open && V.run === id) runPage(id, "biOk"); }));
    const pb = card.querySelector("#biPart"); if (pb) pb.addEventListener("click", async () => { if (!V.sure2) { V.sure2 = true; runPage(id, "biPart"); return; } V.sure2 = false; await MT.decide(E.runOf(id), r.m, false); if (V.open && V.run === id) runPage(id); });
    if (focus !== "biPart") V.sure2 = false;
    card.querySelectorAll(".bi-a[data-act]").forEach(b => b.addEventListener("click", () => {
        if (b.dataset.act === "court") { close(); toCourt(); return; }
        const q = E.answerFight(E.runOf(id), b.dataset.who, b.dataset.act);
        if (q.no) { ui("nope"); V.reply = null; b.querySelector("small").textContent = q.no; return; }
        ui(q.ok ? "yes" : "nope"); V.reply = { who: b.dataset.who, say: q.say, ok: q.ok };
        runPage(id, `biA_${b.dataset.who}_talk`);
    }));
    card.querySelector("#biOk").addEventListener("click", close);
    const sb = card.querySelector("#biStop"); if (sb) sb.addEventListener("click", () => { if (!V.sure) { V.sure = true; runPage(id, "biStop"); return; } V.sure = false; E.stop(E.runOf(id)); runPage(id); });
    if (focus !== "biStop") V.sure = false;
    H.refreshFocus(true);
    return true;
}

/** "Three ideas for today": ready-made, each with another verb, for people who don't want to think. */
function suggestions(town) {
    const L = [];
    for (let k = 0; k < 40 && L.length < 3; k++) { const i = I.surprise(E.S.next * 100 + k + town, Object.assign(o0(), { town })), v = I.voices(i, E.worldOf(i)); if (!L.some(x => x.do === i.do || x.what === i.what) && !E.why(i) && v.some(x => x.score > 2)) L.push(i); }
    return L;
}
/** 📱 › My stuff › The big idea: a new one, what's going, how the town's doing. */
export function phonePage(el, api) {
    const go = E.going(), ended = E.S.runs.filter(r => !E.ON(r) && !r.by).slice(0, 2), both = E.GUESTS.part, other = E.theirs().filter(r => !r.part), town = E.hereTown(), N = E.nums(town);
    const mood = Object.keys(I.NUMBERS).filter(k => Math.abs(N[k] || 0) >= 8).sort((a, b) => Math.abs(N[b]) - Math.abs(N[a])).slice(0, 3).map(k => (N[k] > 0 ? I.NUMBERS[k].up : I.NUMBERS[k].down));
    const row = r => { const n = E.fightsOf(r).length; return `<button class="btn lp-row${E.ON(r) ? "" : " bi-done"}" data-run="${r.id}"><span class="lp-av">${pic(PIC[r.idea.what], PIC.kind[I.WHAT[r.idea.what].kind], 28)}</span><span class="lp-tx"><b>${esc(cap(I.words(r.idea, E.worldOf(r)).slice(0, 3).map(w => w.text).join(" ")))}</b><small>${r.part ? esc(MATES.you.split("{name}").join(r.name)) : MT.waiting(r).length ? esc(MT.waiting(r)[0]) + " wants in" : r.by ? `${esc(r.name)}${{ on: " wants it. Do you?", stands: " got it" }[r.st] || ""}` : n ? `${n} ${n === 1 ? "person is" : "people are"} fighting it` : { on: "People are talking", stands: "It stands", fell: "They won", done: "It happened", over: "It's over" }[r.st]}</small></span></button>`; };
    if (!V.three || V.three.n !== E.S.next || V.three.town !== town) V.three = { n: E.S.next, town, L: suggestions(town) };
    const idea = (i, k) => `<button class="btn lp-row" data-idea="${k}"><span class="lp-av">${pic(PIC[i.what], PIC.kind[I.WHAT[i.what].kind], 28)}</span><span class="lp-tx"><b>${esc(cap(I.words(i, E.worldOf(i)).slice(0, 3).map(w => w.text).join(" ")))}</b><small>${esc(I.voices(i, E.worldOf(i)).find(v => v.score > 0).name)} would love it</small></span></button>`;
    el.innerHTML = `<button class="btn primary" id="biNew">${icon("bulb", { size: 24 })} ${UI.fresh}</button>
      ${go.length ? `<div class="lp-sec">${UI.mine}</div>` : ""}${go.map(row).join("")}
      ${both.length ? `<div class="lp-sec">${MATES.title}</div>${both.map(row).join("")}` : ""}
      ${other.length ? `<div class="lp-sec">${UI.theirs}</div>${other.map(row).join("")}` : ""}
      <div class="lp-sec">${UI.three}</div>${V.three.L.map(idea).join("")}${ended.map(row).join("")}
      ${mood.length ? `<div class="lp-sec">${esc(TOWN[town] || "")} today</div><p class="lp-empty" style="text-align:left">${mood.map(esc).join(" ")}</p>` : ""}`;
    el.querySelector("#biNew").addEventListener("click", () => { api.close(); open(); });
    el.querySelectorAll("[data-idea]").forEach(b => b.addEventListener("click", () => { const i = V.three.L[+b.dataset.idea]; api.close(); open({ idea: i }); }));
    el.querySelectorAll("[data-run]").forEach(b => b.addEventListener("click", () => { api.close(); open({ run: b.dataset.run }); }));
}
