// features/fivemin/talk.js — WORDS WHILE SHE PLAYS. One person at a time, on a strip that takes no button and stops nothing. A line waits while the player's hands are full
// (busy()), and a line that has begun is said to its end. Time is the story's: a pause stops it.
import { SAY, WHO } from "./lines.js";
let el = null, cur = null, busyFn = () => false;
const Q = [];
export const log = [];           // (what was said, in order: the test reads it)
function box() {
    if (el) return el;
    const st = document.createElement("style");
    st.textContent = `#smTalk{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 16px);transform:translate(-50%,-6px);max-width:min(560px,calc(100vw - 148px));padding:9px 18px 11px;border-radius:14px;background:rgba(8,12,22,.72);color:#fdf6e6;
font:600 19px/1.3 Fredoka,system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .18s,transform .18s;pointer-events:none;z-index:30;text-wrap:balance}
#smTalk.on{opacity:1;transform:translate(-50%,0)}#smTalk b{display:block;font-size:12px;letter-spacing:.09em;margin-bottom:1px}
@media (max-aspect-ratio:1/1){#smTalk{top:calc(env(safe-area-inset-top,0px) + 74px);max-width:calc(100vw - 32px);font-size:20px}}`;
    document.head.appendChild(st);
    el = document.createElement("div"); el.id = "smTalk"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); document.body.appendChild(el);
    return el;
}
/** How long a line stays: reading time, never a flash. */
export const secs = t => Math.max(1.5, 0.95 + t.split(/\s+/).length * 0.34);
export function setBusy(fn) { busyFn = fn; }
export function say(id, after = 0.35) {
    const l = SAY[id]; if (!l) { console.error("[story] no line", id); return Promise.resolve(); }
    return new Promise(res => Q.push({ id, l, t: 0, wait: 0, on: false, after, dur: secs(l[1]), res }));
}
export const speaking = () => (cur && cur.on ? cur.l[0] : null);
export const idle = () => !cur && !Q.length;
/** Nobody says anything more: what waits is dropped. (A line that's up goes, too.) */
export function hush() { Q.length = 0; if (cur) cur = null; if (el) el.classList.remove("on"); }
export function tick(dt) {
    if (!cur) { cur = Q.shift() || null; if (!cur) return; }
    const c = cur;
    if (!c.on) {
        c.wait += dt; if (busyFn() && c.wait < 7) return;
        c.on = true; log.push(c.id); const [name, col] = WHO[c.l[0]], b = box(); b.innerHTML = ""; const h = document.createElement("b"); h.style.color = col; h.textContent = name; b.append(h, document.createTextNode(c.l[1])); b.classList.add("on");
    }
    c.t += dt;
    if (c.t > c.dur && el) el.classList.remove("on");
    if (c.t > c.dur + c.after) { cur = null; c.res(); }
}
