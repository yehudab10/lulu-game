// features/space/moon/jar-paper.js: 🫙📝 the paper: the one she writes on (a field, a few small things to put in, the filter's friendly answer under what she wrote, never instead of it) and the one she reads. A sheet of a school notebook, a round
// hand, a name under it. Her own words stay in the field whatever happens; what somebody else wrote is put on the page as text, never as anything else.
import * as H from "../../../hud.js";
import { css } from "../../../core/ctx.js";
import { NOTE, THINGS } from "./jar-names.js";
import { ICON } from "./jar-things.js";
import { HINT } from "./jar-site.js";

let font = null;
/** The hand it is written in (Patrick Hand, SIL Open Font License): 24 kB, fetched with the first paper */
const FONTS = new URL("../../../../assets/fonts/", import.meta.url).href;
export const hand = () => font || (font = (typeof FontFace === "undefined" ? Promise.resolve() : new FontFace("Moon Hand", `url(${FONTS + "patrick-hand.woff2"})`).load().then(f => { document.fonts.add(f); }, () => { font = null; })));
css("moonJar", `
#screenCard.jr-card { max-width: 440px; padding: 14px 16px 14px; background: #FFFBF0; }
.jr-card h2 { margin: 0 0 2px; font-size: 21px; }
.jr-pick { display: flex; gap: 5px; margin: 8px 0 8px; justify-content: space-between; }
.jr-pick .btn { flex: 1 1 0; min-width: 0; width: auto; margin: 0; padding: 4px; min-height: 0; height: 46px; border-radius: 13px; background: #F1EADA; box-shadow: none; border: 2.5px solid transparent; display: grid; place-items: center; }
.jr-pick svg { width: 100%; max-width: 32px; height: 32px; display: block; }
.jr-pick .btn.on { background: #FFF; border-color: #3E7D47; box-shadow: 0 2px 0 #3E7D47; }
.jr-what { margin: 0 0 4px; font-size: 14px; opacity: .72; min-height: 18px; text-align: center; }
.jr-page { position: relative; background: #FFFEF8; border-radius: 4px 4px 14px 4px; padding: 8px 12px 6px 34px; box-shadow: 0 1px 0 #E4DAC2, 0 3px 10px rgba(60, 40, 20, .16); background-image: linear-gradient(90deg, transparent 26px, rgba(224, 90, 80, .42) 26px, rgba(224, 90, 80, .42) 27.5px, transparent 27.5px), repeating-linear-gradient(180deg, transparent 0, transparent 26.8px, rgba(70, 120, 190, .26) 26.8px, rgba(70, 120, 190, .26) 28px); background-position: 0 0, 0 8px; text-align: start; }
.jr-ta, .jr-text { font-family: "Moon Hand", "Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive; font-size: 21px; line-height: 28px; font-weight: 400; color: #2B3E8C; letter-spacing: .01em; }
.jr-ta { display: block; width: 100%; box-sizing: border-box; height: 140px; padding: 0; margin: 0; border: 0; background: transparent; resize: none; outline: none; -webkit-user-select: text; user-select: text; unicode-bidi: plaintext; border-radius: 0; }
.jr-ta::placeholder { color: #A9A59B; opacity: 1; }
.jr-foot { display: flex; justify-content: space-between; align-items: baseline; min-height: 28px; gap: 10px; }
.jr-by { font-family: "Moon Hand", "Segoe Print", "Bradley Hand", cursive; font-size: 18px; line-height: 28px; color: #6A5A3C; overflow-wrap: anywhere; }
.jr-left { font-size: 13px; opacity: .55; font-variant-numeric: tabular-nums; }
.jr-why { margin: 8px 2px 0; min-height: 20px; font-size: 15px; line-height: 1.3; color: #A6401F; font-weight: 600; text-align: center; }
.jr-text { min-height: 84px; margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; unicode-bidi: plaintext; -webkit-user-select: text; user-select: text; }
.jr-text.no { color: #8E897C; }
.jr-thing { display: flex; align-items: center; gap: 10px; margin: 2px 0 10px; } .jr-thing svg { width: 44px; height: 44px; flex: none; } .jr-thing b { display: block; font-size: 17px; } .jr-thing span { text-align: start; font-size: 14px; line-height: 1.3; } .jr-thing small { opacity: .7; font-size: 14px; }
.jr-card .menu { margin-top: 10px; display: flex; flex-direction: row; flex-wrap: wrap; gap: 8px; } .jr-card .menu .btn { flex: 1 1 130px; margin: 0; width: auto; }
.jr-card .menu .btn.jr-flag { flex: 0 0 52px; min-width: 52px; padding-left: 0; padding-right: 0; background: #F1EADA; color: #5B4A3A; box-shadow: none; }
.jr-card.typing .jr-pick, .jr-card.typing .jr-what, .jr-card.typing h2 { display: none; }
@media (max-height: 480px) { #screenCard.jr-card { max-width: 620px; padding: 10px 14px; } .jr-ta { height: 84px; } .jr-text { min-height: 56px; } .jr-card h2 { font-size: 18px; } .jr-pick { margin: 5px 0; } .jr-pick .btn { height: 40px; } .jr-what { display: none; } .jr-why { margin-top: 5px; min-height: 18px; font-size: 14px; } .jr-card .menu { margin-top: 6px; } .jr-thing { margin-bottom: 6px; } }
`);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
/** The one that is up now (tests, and so that a screen somebody else opened over it isn't taken for ours) */
export const P = { card: null, ta: null, fit: null, done: null };
/** Is our card still what is on the screen? */
export const up = () => !!P.card && H.screenOpen() && !!P.card.querySelector(".jr-page");
/** Every frame while one is up: the keys and the controller go to the buttons, unless she is typing. → false: it's gone */
export function step(Pd) { if (!up()) { const f = P.done; P.card = P.done = null; if (f) f(null, true); return false; } if (document.activeElement !== P.ta || !P.ta) H.menuInput(Pd); return true; }
const close = () => { if (P.card) { P.card = P.done = null; P.ta = null; H.hideScreen(); } };
/** The phone's keyboard never covers what she writes: while the field has the finger the card sits right on top of the keyboard */
function above(card, ta) {
    const vv = window.visualViewport; let shift = 0;
    const fit = () => { if (P.card !== card) { off(); return; } const typing = document.activeElement === ta, low = vv && vv.height < window.innerHeight - 90; card.classList.toggle("typing", !!(typing && (low || window.innerHeight < 480))); card.style.transform = ""; shift = 0; if (!typing || !vv) return; const r = card.getBoundingClientRect(), t = ta.getBoundingClientRect(), top = vv.offsetTop + 6, bot = vv.offsetTop + vv.height - 6; if (r.bottom > bot) shift = bot - r.bottom; if (r.top + shift < top) shift = Math.max(top - r.top, bot - (t.bottom + 64)); if (t.top + shift < top) shift = top - t.top; if (Math.abs(shift) > 0.5) card.style.transform = `translateY(${Math.round(shift)}px)`; };
    const L = [[vv, "resize"], [vv, "scroll"], [window, "resize"]], off = () => { for (const [o, n] of L) if (o) o.removeEventListener(n, fit); }; for (const [o, n] of L) if (o) o.addEventListener(n, fit); return fit;
}
const count = t => [...t].length;
/** ✍️ o = { th, t, by, shut, title, check(text) → Promise<"" | what to say>, keep(th, t) every change }. → Promise<{ th, t } | null> (null: not now; the draft is kept) */
export function write(o) {
    hand(); return new Promise(res => {
        let th = o.th >= 0 ? o.th : -1, busy = false, over = false; const hint = HINT[Math.floor(Math.random() * HINT.length)];
        const end = (v, gone) => { if (over) return; over = true; if (ta) ta.blur(); if (!gone) close(); res(v); };
        const card = H.showScreen(`<h2>${o.shut ? "What goes in the jar?" : "For whoever finds it"}</h2><div class="jr-pick" role="radiogroup" aria-label="What goes in the jar">${THINGS.map((q, i) => `<button class="btn" data-th="${i}" role="radio" aria-label="${esc(q.name)}">${ICON[i]}</button>`).join("")}</div><p class="jr-what" id="jrWhat"></p>
            <div class="jr-page">${o.shut ? `<p class="jr-text no">${esc(o.shut)}</p>` : `<textarea class="jr-ta nav" id="jrTa" dir="auto" aria-label="Your note" placeholder="${esc(hint)}" autocomplete="off" autocapitalize="sentences" spellcheck="true" enterkeyhint="done"></textarea>`}<div class="jr-foot"><span class="jr-by">${esc("— " + o.by)}</span><span class="jr-left" id="jrLeft"></span></div></div><p class="jr-why" id="jrWhy" role="alert"></p>`,
            [{ label: "Close the lid", id: "jrDone", action: () => go() }, { label: "Not now", id: "jrNo", cls: "alt", action: () => end(null) }], { onBack: () => end(null), cls: "jr-card", focus: th < 0 || o.shut ? 0 : "jrDone" });
        const ta = card.querySelector("#jrTa"), left = card.querySelector("#jrLeft"), why = card.querySelector("#jrWhy"), what = card.querySelector("#jrWhat"), say = t => { why.textContent = t || ""; };
        Object.assign(P, { card, ta, done: end });
        const pick = i => { th = i; for (const b of card.querySelectorAll("[data-th]")) { const on = +b.dataset.th === i; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); } what.textContent = i < 0 ? "One small thing goes in too." : THINGS[i].name[0].toUpperCase() + THINGS[i].name.slice(1) + "."; };
        const n = () => { const k = NOTE.max - count(ta.value); left.textContent = k < 41 ? String(k) : ""; }, keep = () => o.keep && o.keep(th, ta ? ta.value : "");
        for (const b of card.querySelectorAll("[data-th]")) b.addEventListener("click", () => { pick(+b.dataset.th); say(""); keep(); }); pick(th);
        async function go() { if (busy || over) return; if (th < 0) { say("Pick something small to put in."); return; } const t = ta ? ta.value : ""; if (ta) { busy = true; const w = await o.check(t).catch(() => "That didn't work. Try again in a second."); busy = false; if (over) return; if (w) { say(w); keep(); fit(); return; } } end({ th, t }); }
        if (!ta) return; ta.value = o.t || ""; n(); const fit = P.fit = above(card, ta); if (o.say) say(o.say);
        ta.addEventListener("input", () => { if (count(ta.value) > NOTE.max) ta.value = [...ta.value].slice(0, NOTE.max).join(""); n(); say(""); keep(); });
        ta.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); ta.blur(); H.setFocus && H.setFocus("jrDone"); } else if (e.key === "Escape") ta.blur(); }); ta.addEventListener("keyup", e => e.stopPropagation());
        for (const k of ["pointerdown", "touchstart"]) ta.addEventListener(k, e => e.stopPropagation(), { passive: true }); for (const k of ["focus", "blur"]) ta.addEventListener(k, () => setTimeout(fit, 60)); ta.addEventListener("click", () => ta.focus());
    });
}
const block = (th, t, by, none) => `<div class="jr-thing">${ICON[th]}<span><b>${esc(THINGS[th].name[0].toUpperCase() + THINGS[th].name.slice(1))}</b><small>${esc(THINGS[th].home)}</small></span></div><div class="jr-page"><p class="jr-text${t ? "" : " no"}">${esc(t || none)}</p><div class="jr-foot"><span class="jr-by">${t ? esc("— " + by) : ""}</span></div></div>`;
/** 📖 b = { th, t, by, none (what is said when there is no text), flag: may it be reported, report() }. → Promise when she is done with it. o.ok = the button's word; o.next() / o.prev: pages of the book */
export function read(b, o = {}) {
    hand(); return new Promise(res => { let over = false; const end = (v, gone) => { if (over) return; over = true; if (!gone) close(); res(v); };
        const show = () => { P.card = H.showScreen((o.title ? `<h2>${esc(o.title)}</h2>` : "") + block(b.th, b.t, b.by, b.none || ""), [...(o.prev ? [{ label: "‹", id: "jrPrev", cls: "alt jr-flag", action: () => end("prev") }] : []), { label: o.ok || "Keep it", id: "jrOk", action: () => end("ok") }, ...(o.next ? [{ label: "›", id: "jrNext", cls: "alt jr-flag", action: () => end("next") }] : []), ...(b.flag && b.t ? [{ label: "🚩", id: "jrFlag", cls: "alt jr-flag", action: ask }] : [])], { onBack: () => end("ok"), cls: "jr-card", focus: "jrOk" }); const f = P.card.querySelector("#jrFlag"); if (f) f.setAttribute("aria-label", "Something is wrong with this note"); for (const [i, w] of [["#jrPrev", "The one before"], ["#jrNext", "The next one"]]) { const q = P.card.querySelector(i); if (q) q.setAttribute("aria-label", w); } P.ta = null; P.done = end; };
        const ask = () => { P.card = H.showScreen(`<h2>Is something wrong with this note?</h2><div class="jr-page"><p class="jr-text">${esc(b.t)}</p><div class="jr-foot"><span class="jr-by">${esc("— " + b.by)}</span></div></div><p class="jr-what" style="display:block;margin-top:8px">It goes out of your book, and somebody can look at it. Whoever wrote it isn't told who said so.</p>`, [{ label: "Yes, take it away", id: "jrYes", action: () => { b.t = ""; b.none = "It's gone. Thank you for saying so."; b.flag = false; b.report(); show(); } }, { label: "No, it's fine", id: "jrNah", cls: "alt", action: show }], { onBack: show, cls: "jr-card", focus: "jrNah" }); P.done = end; };
        show(); });
}
