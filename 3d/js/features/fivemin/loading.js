// features/fivemin/loading.js — WHAT DOESN'T COME IS ASKED FOR AGAIN. A chapter, a scene's script, a model: on the subway one of them gets lost now and then. First quietly again, a moment later, twice. If it still isn't there, the page loads itself again, once for a place, and
// goes on right there (some browsers remember a script that failed for as long as the page is open, so asking again doesn't help). Only then, or when there's no connection at all, the first page, with a line that says so (index.js › lost). A voice or a sound that's missing holds nobody up (voice.js, sound.js).
//   await again(() => import("./ch4.js"))     await again(() => need(), { quietly: true })     gone(e): was it something that didn't come?
import { saveNow } from "../../core/save.js";
import { isNative } from "../native/cap.js";
import { SITE } from "../../core/far.js";
import { realNow } from "../../core/testclock.js";
/** pauses: the breaths before the second and the third time (ms) · quiet: s without a single byte, with something on its way, and it isn't waited for any longer; blind: the same when it can only be a script (nobody sees a script's bytes until it's all there) · says: s until she's told that it takes a moment · probe: s for the question whether the page can be reached */
export const LOADS = { pauses: [600, 2000], quiet: 14, blind: 30, says: 4, probe: 5 };
const LATE = new Error("[story] nothing arrives any more"), KEY = "smGoOn", timed = (p, s, v) => { let t = 0; return Promise.race([p, new Promise(r => { t = setTimeout(() => r(v), s * 1000); })]).finally(() => clearTimeout(t)); };

// ── is anything still coming? ── Every answer and every piece of a file counts; a slow line that still brings something is never cut off.
let quiet = 0, was = 0, waiting = 0, timer = 0, open = 0, ears = false;
function listen() {
    if (ears) return; ears = true; const heard = () => { quiet = 0; };
    try { new PerformanceObserver(heard).observe({ type: "resource" }); } catch (e) { /* then only the pieces count */ }
    const during = p => { open++; const end = () => { open--; heard(); }; p.then(end, end); return p; }, get = window.fetch; window.fetch = function (...a) { return during(get.apply(window, a)); };
    const R = window.ReadableStreamDefaultReader; if (R) { const read = R.prototype.read; R.prototype.read = function (...a) { return during(read.apply(this, a)); }; }
}
/** (By the real clock, and only while the page is on the screen) */
function tick() { const t = realNow(); if (!document.hidden) quiet += Math.min(1.5, (t - was) / 1000); was = t; }
const within = p => new Promise((res, rej) => {
    if (!waiting++) { quiet = 0; was = realNow(); timer = setInterval(tick, 500); }
    const look = setInterval(() => { if (quiet > (open ? LOADS.quiet : LOADS.blind)) end(rej, LATE); }, 500); let over = false;
    const end = (f, v) => { if (over) return; over = true; clearInterval(look); if (!--waiting) clearInterval(timer); f(v); }; p.then(v => end(res, v), e => end(rej, e));
});

// ── "One moment…" ── small and at the bottom, once somebody has waited for a while
let word = null, words = 0;
const says = on => { words += on ? 1 : -1; if (!word) { if (!on) return; word = document.createElement("div"); word.id = "smMoment"; word.textContent = "One moment…"; word.style.cssText = "position:fixed;left:0;right:0;bottom:calc(9% + env(safe-area-inset-bottom));text-align:center;color:#fff;font:600 16px/1.4 system-ui,sans-serif;text-shadow:0 1px 4px #000;pointer-events:none;z-index:26"; document.body.append(word); } word.hidden = words <= 0; };

/** fn() until it comes; the last failure is thrown. quietly: it's for later, she isn't told */
export async function again(fn, { pauses = LOADS.pauses, quietly = false } = {}) {
    listen(); let told = false; const t = quietly ? 0 : setTimeout(() => { told = true; says(true); }, LOADS.says * 1000);
    try { for (let n = 0; ; n++) { try { return await within(Promise.resolve().then(fn)); } catch (e) { if (e === LATE || n >= pauses.length) throw e; await new Promise(r => setTimeout(r, pauses[n])); } } } finally { clearTimeout(t); if (told) says(false); }
}
export const gone = e => e === LATE || !!(e && (e.response || /failed to fetch|load failed|networkerror|imported module|module script|connection|\b[45]\d\d\b/i.test(String(e.message || e))));

/** Was it a script? Some browsers don't ask for that one again as long as the page is open */
export const script = e => e === LATE || /module/i.test(String((e && e.message) || e));

// ── once more from the start, to the same place ── { ch, beat, go: on its way there, ok: she has got there }
const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } }, write = q => { try { sessionStorage.setItem(KEY, JSON.stringify(q)); return !!read(); } catch (e) { return false; } };
let last = read();
const there = () => (navigator.onLine === false ? Promise.resolve(false) : timed(fetch(isNative() ? SITE + "storymode.html" : location.pathname, { cache: "no-store" }).then(r => r.ok, () => false), LOADS.probe, false));
/** The page loads itself again and goes on at this place. false: it has done that for this place, or hasn't got anywhere since; it can't remember that it has; or the page can't be reached */
export async function reload(ch, beat, still = () => true) {
    const q = read(); if (q && (!q.ok || q.ch === ch && q.beat === beat) || !await there() || !still() || !write({ ch, beat, go: true })) return false; saveNow(); location.reload(); return true;
}
/** She asks for it herself, and a script has failed here: the page anew, and straight on; if it can't remember that, she gets its ordinary first page. false: it can't be reached */
export async function renew(ch, beat) { if (!await there()) return false; write({ ch, beat, go: true }); saveNow(); location.reload(); return true; }
/** The page has just been loaded again by itself, for this place? (Asked once) */
export function resumes(ch, beat) { const q = read(); if (!q || !q.go) return false; last = { ...q, go: false }; return write(last) && q.ch === ch && q.beat === beat; }
/** A scene stands: she has got somewhere */
export function stands() { if (last && !last.ok) write(last = { ...last, ok: true }); }
/** She's on the first page: from here on it counts anew */
export function afresh() { last = null; try { sessionStorage.removeItem(KEY); } catch (e) { /* no storage */ } }
