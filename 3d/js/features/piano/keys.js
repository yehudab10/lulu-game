// features/piano/keys.js — 🎹 THE KEYBOARD ON THE SCREEN: 17 drawn keys across the bottom, the notes of a tune falling onto them, the sheet's name on
// a strip above. One 2D canvas, drawn only when something on it moved. Fingers play it directly (as many as she likes at once, sliding too).
// play.js says what is pressed / due / falling; this file draws it and says which key a finger is on.
import { css } from "../../core/ctx.js";
import { isBlack as black0, whiteAt as white0, WHITES as W0, KEYS as K0 } from "./rules.js";

css("pianokeys", `
#pianoKeys { position: fixed; left: 50%; bottom: 0; transform: translateX(-50%); width: min(100vw, 980px); height: var(--pk, 260px); z-index: 42; touch-action: none; user-select: none; -webkit-user-select: none; animation: pkIn .28s ease-out both; }
#pianoKeys.away { animation: pkOut .2s ease-in both; }
@keyframes pkIn { from { transform: translate(-50%, 60%); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }
@keyframes pkOut { to { transform: translate(-50%, 70%); opacity: 0; } }
#pianoTop { position: fixed; left: 50%; bottom: calc(var(--pk, 260px) + 6px); transform: translateX(-50%); z-index: 43; display: flex; align-items: center; gap: 6px; font-family: var(--font); max-width: calc(100vw - 20px); }
#pianoTop button { width: 44px; height: 44px; border: 0; border-radius: 14px; background: #2B1B2E; color: #FFF8EE; font: 800 20px/1 var(--font); box-shadow: 0 3px 0 #120A14; padding: 0; touch-action: manipulation; flex: none; }
#pianoTop button:active { transform: translateY(2px); box-shadow: 0 1px 0 #120A14; }
#pianoTop .sheet { background: #FFF8EE; color: #2B1B2E; border-radius: 12px; padding: 5px 14px 6px; text-align: center; min-width: 176px; box-shadow: 0 3px 0 rgba(43,27,46,.35); overflow: hidden; }
#pianoTop .sheet b { display: block; font-size: 16px; font-weight: 800; line-height: 1.15; }
#pianoTop .sheet small { display: block; font-size: 13px; font-weight: 700; opacity: .8; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#pianoTop .sheet .st { color: #E8A300; letter-spacing: 2px; } #pianoTop .sheet .st i { color: #D5C8BB; font-style: normal; }
#pianoTop .sheet.turn { animation: pkTurn .22s ease-out; } @keyframes pkTurn { from { transform: rotateY(70deg); opacity: .3; } to { transform: none; opacity: 1; } }
#pianoTop .sheet.won { animation: pkWon .5s ease-out; } @keyframes pkWon { 0% { transform: scale(1); } 40% { transform: scale(1.12); } 100% { transform: scale(1); } }
@media (min-aspect-ratio: 1/1) { #pianoTop { bottom: auto; top: calc(8px + env(safe-area-inset-top, 0px)); max-width: calc(100vw - 480px); } }
body.piano-play #tripLabel, body.piano-play #roomSign { visibility: hidden !important; }
body.piano-play #stickZone, body.piano-play #footPad, body.piano-play #touch .pedals, body.piano-play .prompt, body.piano-play #prompt, body.piano-play #padHint { display: none !important; }
body.piano-play #touchExtra > button:not(#tx_intUp) { display: none !important; }
body.piano-play #touchExtra { bottom: auto !important; top: calc(64px + env(safe-area-inset-top, 0px)) !important; right: calc(10px + env(safe-area-inset-right, 0px)) !important; }
body.piano-play .int-meter { visibility: hidden; }
`);

const INK = "#2B1B2E", PINK = "#F0388A", PLUM = "#8E44AD", GOLD = "#FFC83D";
// (the piano's 17 keys, or the guitar's eight chords side by side: show() says which)
let pads = false, WHITES = W0, KEYS = K0; const isBlack = k => !pads && black0(k), whiteAt = (k, b) => (pads ? k : white0(k, b));
const CHORD = ["#FF8A65", "#FFD54F", "#AED581", "#4DD0E1", "#9FA8DA", "#F48FB1", "#B39DDB", "#FFCC80"];
const el = { cv: null, g: null, top: null, b: null, small: null, W: 0, H: 0, d: 1, keyH: 0 };
let topKey = "", on = false, dirty = true, H = {}, fingers = new Map();

/** How much of the picture the keyboard takes: → px (the camera aims above it). */
export function heightNow() {
    const w = innerWidth, h = innerHeight, up = h > w;
    return Math.round(up ? Math.min(330, h * 0.38) : Math.max(170, Math.min(340, h * 0.53)));
}
/** …and how much of it hides the room (the lane the notes fall through is only a tint). */
export const solidNow = () => heightNow() * 0.7;
/** Seconds a note is on its way down: less where the lane is short, or the quick notes lie on each other. */
export const leadNow = () => (innerHeight > innerWidth ? 2.1 : 1.6);
function size() {
    const px = heightNow(), W = Math.min(innerWidth, 980), d = Math.min(2, window.devicePixelRatio || 1);
    if (el.W === W && el.H === px && el.d === d) return;
    document.documentElement.style.setProperty("--pk", px + "px");
    el.W = W; el.H = px; el.d = d; el.cv.width = Math.round(W * d); el.cv.height = Math.round(px * d);
    el.keyH = Math.round(px * 0.52); dirty = true;
}
/** hooks: down(key) · up(key) · flip(±1) · range() */
export function show(hooks, guitar = false) {
    H = hooks; if (on) return; pads = guitar; WHITES = KEYS = guitar ? 8 : 0; if (!guitar) { WHITES = W0; KEYS = K0; } on = true; topKey = ""; fingers.clear();
    el.cv = document.createElement("canvas"); el.cv.id = "pianoKeys"; el.g = el.cv.getContext("2d");
    el.top = document.createElement("div"); el.top.id = "pianoTop";
    el.top.innerHTML = `<button data-f="-1" aria-label="Previous tune">◀</button><div class="sheet"><b></b><small></small></div><button data-f="1" aria-label="Next tune">▶</button>`;
    el.b = el.top.querySelector("b"); el.small = el.top.querySelector("small");
    for (const b of el.top.querySelectorAll("button")) b.addEventListener("click", e => { e.stopPropagation(); H.flip(+b.dataset.f); });
    document.body.append(el.cv, el.top); document.body.classList.add("piano-play");
    el.W = 0; size();
    const at = e => { const r = el.cv.getBoundingClientRect(); return keyAt(e.clientX - r.left, e.clientY - r.top); };
    el.cv.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); const k = at(e); try { el.cv.setPointerCapture(e.pointerId); } catch (x) { /* */ } fingers.set(e.pointerId, k); if (k != null) H.down(k); });
    el.cv.addEventListener("pointermove", e => { if (!fingers.has(e.pointerId)) return; e.stopPropagation(); const k = at(e), was = fingers.get(e.pointerId); if (k === was) return; if (was != null) H.up(was); fingers.set(e.pointerId, k); if (k != null) H.down(k); });
    const up = e => { if (!fingers.has(e.pointerId)) return; const k = fingers.get(e.pointerId); fingers.delete(e.pointerId); if (k != null) H.up(k); };
    el.cv.addEventListener("pointerup", up); el.cv.addEventListener("pointercancel", up);
}
export function hide() {
    if (!on) return; on = false; document.body.classList.remove("piano-play"); fingers.clear();
    const { cv, top } = el; cv.classList.add("away"); top.remove(); setTimeout(() => cv.remove(), 220);
}
export const mark = () => { dirty = true; };
/** The strip: the tune's name, a line under it (HTML), `stars` 0 … 3 | null, how: "turn" | "won" */
export function sheet(name, line, stars, how = "") {
    const k = name + "|" + line + "|" + stars; if (k === topKey && !how) return; topKey = k; if (!el.b) return;
    el.b.textContent = name; el.small.innerHTML = (stars == null ? "" : `<span class="st">${"★".repeat(stars)}<i>${"★".repeat(3 - stars)}</i></span> `) + line;
    if (how) { const s = el.b.parentNode; s.classList.remove("turn", "won"); void s.offsetWidth; s.classList.add(how); }
}
/** The key under a point of the canvas (px) → 0 … 16 | null */
function keyAt(x, y) {
    const y0 = el.H - el.keyH; if (y < y0 - 14) return null;
    const w = el.W / WHITES, bh = el.keyH * 0.6;
    if (y < y0 + bh) for (let k = 0; k < KEYS; k++) if (isBlack(k)) { const cx = whiteAt(k, 0) * w; if (Math.abs(x - cx) < w * 0.34) return k; }
    const i = Math.max(0, Math.min(WHITES - 1, (x / w) | 0)); for (let k = 0; k < KEYS; k++) if (!isBlack(k) && whiteAt(k, 0) === i) return k;
    return null;
}
/** The middle of key k on the screen (px) — tests press there. */
export function spotOf(k) { const r = el.cv.getBoundingClientRect(), w = el.W / WHITES; return { x: r.left + (isBlack(k) ? whiteAt(k, 0) : whiteAt(k, 0) + 0.5) * w, y: r.top + el.H - el.keyH * (isBlack(k) ? 0.7 : 0.18) }; }

const rr = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
/** v: { base (the C it starts at), press: Map key → colour, due: key | -1, fall: [{ k, y0, y1, done }] (0 at the keys … 1 at the top), labels: [17], sparks: [{ k, t, c }], t, own } */
export function draw(v) {
    if (!on) return; size();
    if (!dirty && !v.fall.length && !v.sparks.length && v.due < 0) return; dirty = false;
    const g = el.g, W = el.W, Hh = el.H, KH = el.keyH, y0 = Hh - KH, w = W / WHITES, bw = w * 0.6, bh = KH * 0.6;
    g.setTransform(el.d, 0, 0, el.d, 0, 0); g.clearRect(0, 0, W, Hh);
    // the lane the notes fall through
    if (v.lane) { const q = g.createLinearGradient(0, 0, 0, y0); q.addColorStop(0, "rgba(43,27,46,0)"); q.addColorStop(0.35, "rgba(43,27,46,.62)"); q.addColorStop(1, "rgba(43,27,46,.86)"); g.fillStyle = q; g.fillRect(0, 0, W, y0);
        g.fillStyle = "rgba(255,255,255,.08)"; for (let i = 1; i < WHITES; i++) g.fillRect(i * w - 0.5, y0 * 0.25, 1, y0 * 0.75); }
    // the rail the keys come out of
    g.fillStyle = "#3E2723"; g.fillRect(0, y0 - 10, W, 12); g.fillStyle = "#B71C4A"; g.fillRect(0, y0 - 2, W, 4);
    if (pads) {
        // (six strings across the eight chords; the one she struck shakes)
        for (let k = 0; k < KEYS; k++) { const c = v.press.get(k), due = v.due === k, x = k * w, dy = c ? 3 : 0; g.fillStyle = "#2B1B2E"; rr(g, x + 3, y0 + 8, w - 6, KH - 14, 12); g.fill(); g.fillStyle = c ? "#FFFFFF" : CHORD[k]; g.globalAlpha = v.lane && !due && !c ? 0.5 : 1; rr(g, x + 3, y0 + 8 + dy, w - 6, KH - 20, 12); g.fill(); g.globalAlpha = 1; if (due && !c) { g.strokeStyle = "#FFFFFF"; g.lineWidth = 5; rr(g, x + 5.5, y0 + 10.5, w - 11, KH - 25, 10); g.stroke(); } g.fillStyle = INK; g.font = `800 ${Math.round(Math.min(w * 0.42, 30))}px Fredoka, Baloo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(v.chords[k], x + w / 2, y0 + KH * 0.36 + dy); const L = v.labels[k]; if (L) { g.globalAlpha = 0.62; g.font = "800 15px Fredoka, Baloo, sans-serif"; g.fillText(L, x + w / 2, y0 + KH - 30 + dy); g.globalAlpha = 1; } }
        g.strokeStyle = "rgba(43,27,46,.38)"; for (let i = 0; i < 6; i++) { const y = y0 + KH * (0.55 + i * 0.045), a = v.shake > 0 ? Math.sin(v.shake * 90 + i) * v.shake * 6 : 0; g.lineWidth = 2.4 - i * 0.25; g.beginPath(); g.moveTo(0, y); for (let q = 1; q <= 24; q++) g.lineTo(W * q / 24, y + Math.sin(q * 1.3 + i) * a); g.stroke(); } if (v.shake > 0) dirty = true;
    }
    const key = (k, x, yy, ww, hh, black) => {
        const c = v.press.get(k), due = v.due === k, dy = c ? 3 : 0;
        if (black) { g.fillStyle = "#120A14"; rr(g, x - 1, yy, ww + 2, hh + 3, 5); g.fill(); g.fillStyle = c || (due ? GOLD : "#33232F"); rr(g, x + 1, yy, ww - 2, hh - 5 + dy, 4); g.fill(); if (!c && !due) { g.fillStyle = "rgba(255,255,255,.12)"; rr(g, x + 3, yy, ww - 6, hh - 16, 3); g.fill(); } }
        else { g.fillStyle = "#C9BBAC"; rr(g, x + 1, yy - 8, ww - 2, hh + 8, 7); g.fill(); g.fillStyle = c || (due ? GOLD : "#FFFDF8"); rr(g, x + 1, yy - 8, ww - 2, hh + 2 + dy, 7); g.fill(); }
        const L = v.labels && v.labels[k]; if (L) { g.fillStyle = black ? "#FFF8EE" : INK; g.globalAlpha = c || due ? 1 : 0.62; g.font = `800 ${Math.round(Math.min(ww * 0.52, black ? 15 : 19))}px Fredoka, Baloo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(L, x + ww / 2, yy + hh - (black ? 18 : 24) + dy); g.globalAlpha = 1; }
    };
    for (let k = 0; k < KEYS && !pads; k++) if (!isBlack(k)) key(k, whiteAt(k, 0) * w, y0 + 2, w, KH - 6, false);
    for (let k = 0; k < KEYS && !pads; k++) if (isBlack(k)) key(k, whiteAt(k, 0) * w - bw / 2, y0, bw, bh, true);
    // the notes
    for (const n of v.fall) {
        const black = isBlack(n.k), nw = black ? bw * 0.86 : w * 0.72, x = (black ? whiteAt(n.k, 0) : whiteAt(n.k, 0) + 0.5) * w - nw / 2, a = (y0 - 10) * (1 - n.y0), b = (y0 - 10) * (1 - n.y1), top = Math.max(2, b + 2);
        if (a <= 2) continue;
        g.fillStyle = n.own ? (black ? PLUM : PINK) : "rgba(255,255,255,.25)"; rr(g, x, top, nw, Math.max(10, Math.min(y0 - 10, a) - top), 7); g.fill();
        g.fillStyle = "rgba(255,255,255,.35)"; rr(g, x + 3, Math.min(y0 - 14, a) - 6, nw - 6, 4, 2); g.fill();
    }
    for (const s of v.sparks) {
        const black = isBlack(s.k), x = (black ? whiteAt(s.k, 0) : whiteAt(s.k, 0) + 0.5) * w, q = s.t / 0.45; g.globalAlpha = 1 - q; g.strokeStyle = s.c; g.lineWidth = 4 * (1 - q) + 1; g.beginPath(); g.arc(x, y0 - 8, 8 + q * w * 0.7, 0, 7); g.stroke(); g.globalAlpha = 1;
    }
    if (v.sparks.length) dirty = true;
}
export const debug = { el, get on() { return on; }, fingers };
