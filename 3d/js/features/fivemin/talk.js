// features/fivemin/talk.js — WORDS WHILE SHE PLAYS. One person at a time, on a strip that takes no button and stops nothing. A line waits while the player's hands are full
// (busy()), and a line that has begun is said to its end. Time is the story's: a pause stops it.
import { SAY, WHO } from "./lines.js";
import * as voice from "./voice.js";
let el = null, cur = null, busyFn = () => false, holdFn = () => false, num = () => 0;
/** The number a line may have in it (lines.js: a function). */
export function setNumber(fn) { num = fn; }
const Q = [];
export const log = [];           // (what was said, in order: the test reads it)
function box() {
    if (el) return el;
    const st = document.createElement("style");
    st.textContent = `#smTalk{position:fixed;left:0;right:0;margin:0 auto;width:fit-content;top:calc(env(safe-area-inset-top,0px) + 16px);transform:translateY(-6px);max-width:min(560px,calc(100vw - 148px));padding:9px 18px 11px;border-radius:14px;background:rgba(8,12,22,.9);color:#fdf6e6;
font:600 19px/1.3 Fredoka,system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .18s,transform .18s;pointer-events:none;z-index:30;text-wrap:balance}
#touch{transition:opacity .5s}.sm-film #touch{opacity:0;pointer-events:none}
#smTalk.on{opacity:1;transform:none}#smTalk.mute span{font-style:italic;opacity:.62}#smTalk b{display:block;font-size:12px;letter-spacing:.09em;margin-bottom:1px}
@media (max-aspect-ratio:1/1){#smTalk{top:calc(env(safe-area-inset-top,0px) + 74px);max-width:calc(100vw - 32px);font-size:20px}}`;
    document.head.appendChild(st);
    el = document.createElement("div"); el.id = "smTalk"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); document.body.appendChild(el);
    return el;
}
/** How long a line stays: reading time, never a flash. */
export const secs = t => Math.max(1.5, 0.95 + t.split(/\s+/).length * 0.34);
/** Somebody says it aloud: it's up at least as long as the voice, and whoever answers doesn't wait for the slowest reader. A line that's cut off ("she—") really is. */
function spoken(c, v) { const cut = c.l[1].endsWith("—"); c.dur = Math.max(v + (cut ? 0 : 0.25), cut ? 1 : Math.max(1.1, secs(c.l[1]) * 0.62)); if (cut) c.after = 0; }
export function setBusy(fn) { busyFn = fn; }
/** While fn() is true no new line begins, however long that takes (she's off the road); only an aside() does. */
export function setHold(fn) { holdFn = fn; }
export function say(id, after = 0.35) {
    let l = SAY[id]; const n = l && typeof l[1] === "function" ? num(id) : 0; if (l && typeof l[1] === "function") l = [l[0], l[1](n), l[2]]; if (!l) { console.error("[story] no line", id); return Promise.resolve(); }
    return new Promise(res => Q.push({ id, l, n, t: 0, wait: 0, on: false, after, dur: secs(l[1]), res }));
}
/** Only the words: somebody is heard saying it already (a tape behind a shutter: ears.js). It stays `long` seconds, or as long as one reads. `who`: it isn't who the line belongs to that one hears it from (a window that speaks with her voice). */
export function show(id, long = 0, who = "") { const p = say(id, 0.1), q = Q[Q.length - 1]; if (q && q.id === id) { q.shown = true; if (who) q.l = [who, q.l[1], q.l[2]]; if (long) q.dur = Math.max(1.1, long); } return p; }
/** Said next, before whatever waits, even while the others hold. */
export function aside(id) { const p = say(id, 0.6), a = Q.pop(); if (!a) return p; a.aside = true; if (cur && !cur.on) { Q.unshift(cur); cur = null; } Q.unshift(a); return p; }
/** ROOM FOR THE WORDS. A line is as many pixels high on a small phone as on a big one, so there it takes more of the picture: this moves the picture down by as much (the lens stays where it is and looks the same way; what one taps goes along, it's in the projection).
 *  cam: whose picture · more: 0: not at all, 1: as much as the line takes, … Nothing from 844 px upright and 560 px lying down. A scene says it anew with every picture (evening.js; walkin.js: this.lower). */
export function lower(cam, more = 1) { const W = innerWidth, H = innerHeight, s = more * (H >= W ? Math.min(0.1, Math.max(0, (844 - H) * 0.00041)) : Math.min(0.1, Math.max(0, (560 - H) * 0.0004))), was = cam.view && cam.view.enabled ? -cam.view.offsetY : 0; if (Math.abs(was - s) < 1e-4) return; cam.view = s ? { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: -s, width: 1, height: 1 } : null; cam.updateProjectionMatrix(); }
export const speaking = () => (cur && cur.on ? cur.l[0] : null);
export const idle = () => !cur && !Q.length;
/** A breath before it, where the page has "…": somebody's thinking, or somebody has trailed off. (Only spoken: a reader has his own time.) */
const BREATH = 0.35; let trails = false;
let still = false;
/** quiet(true): a picture that wants no word over it. The line that's up goes (whoever waited for it goes on), and none begins until quiet(false). */
export function quiet(on) { still = on; if (on && cur && cur.on) { if (cur.said) { cur.said = false; voice.stop(); } cur.t = Math.max(cur.t, cur.dur + 0.001); } }
/** Too late to say it: a line that hasn't begun isn't said any more. */
export function drop(id) { if (cur && !cur.on && cur.id === id) { cur.res(); cur = null; } const i = Q.findIndex(q => q.id === id); if (i >= 0) Q.splice(i, 1)[0].res(); }
/** Nobody says anything more: what waits is dropped. (A line that's up goes, too.) */
export function hush() { Q.length = 0; if (cur) { cur = null; voice.stop(); } if (el) el.classList.remove("on"); }
export function tick(dt) {
    if (!cur) { cur = Q.shift() || null; if (!cur) return; }
    const c = cur;
    if (!c.on) {
        if (still) return;
        if (!c.aside && holdFn()) { c.wait = 0; return; }
        c.wait += dt; if (busyFn() && c.wait < 7) return; if (!c.shown && c.wait < BREATH && (trails || c.l[1].startsWith("…")) && voice.will(c.id, c.n, c.l[1])) return;
        c.on = true; trails = /…[?!.]*$/.test(c.l[1]); log.push(c.id); const [name, col] = WHO[c.l[0]], b = box(); b.innerHTML = ""; const h = document.createElement("b"); h.style.color = col; h.textContent = name; const w = document.createElement("span"); w.textContent = c.l[1]; b.append(h, w); b.classList.toggle("mute", c.l[2] === "mute"); b.classList.add("on");
        const v = c.shown ? 0 : voice.say(c.id, c.n, c.l[1]); if (v) { c.said = true; spoken(c, v); }
    }
    c.t += dt;
    if (c.t > c.dur && el) el.classList.remove("on");
    if (c.t > c.dur + c.after) { cur = null; voice.stop(); c.res(); }
}
