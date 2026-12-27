// core/coach.js — 👆 THE COACH PICTURE (ci/artpass, 2026-12-05; AGENTS golden rule 12 (b) "show, don't write").
// A small DRAWN, animated picture of the control a new player should use — a thumb dragging the stick, pressing a pedal,
// tapping a button — so a hint shows the move instead of a sentence about it. Same family as core/icons.js: chunky
// rounded shapes, the ink outline, 2–3 flat colours, one white highlight.
//
//   coachPic(kind, opts) → an SVG string (≈ 96 × 72; size with CSS — `.coach-pic`)
//     kind: "steer"  a stick ring, the knob sliding left ↔ right under a thumb
//           "walk"   the same, the knob pushed UP (walk forward)
//           "gas" | "brake"   a pedal pressed by a thumb (green / red)
//           "tap"    a round button tapped by a thumb (opts.color, opts.icon — an icons.js name drawn inside)
//     opts.key   a controller / keyboard glyph's HTML (input.js › glyph) — drawn as a chip under the picture instead of
//                the thumb (a pad / keys player sees the button to press, not a finger)
//   coachCard(kind, word, opts) → `<span class="coach">pic + WORD</span>` (a compact pill for a HUD line)
// Motion: CSS keyframes (≤ 1.4 s loops); prefers-reduced-motion = a still picture.
import { css, on } from "./ctx.js";
import { icon } from "./icons.js";

const INK = "#2b1b2e";
css("core-coach", `
.coach-pic { display: inline-block; width: 96px; height: 72px; vertical-align: middle; flex: none; overflow: visible; }
.coach-pic .cp-x { animation: cpX 1.4s cubic-bezier(.45,0,.55,1) infinite; }
.coach-pic .cp-y { animation: cpY 1.3s cubic-bezier(.45,0,.55,1) infinite; }
.coach-pic .cp-press { animation: cpPress 1.1s cubic-bezier(.45,0,.55,1) infinite; transform-box: fill-box; transform-origin: 50% 100%; }
.coach-pic .cp-thumbp { animation: cpThumb 1.1s cubic-bezier(.45,0,.55,1) infinite; }
.coach-pic .cp-ring { animation: cpRing 1.1s ease-out infinite; transform-box: fill-box; transform-origin: 50% 50%; opacity: 0; }
@keyframes cpX { 0%, 100% { transform: translateX(-13px); } 50% { transform: translateX(13px); } }
@keyframes cpY { 0%, 15% { transform: translateY(0); } 55%, 80% { transform: translateY(-14px); } 100% { transform: translateY(0); } }
@keyframes cpPress { 0%, 30%, 100% { transform: scaleY(1); } 45%, 70% { transform: scaleY(.84); } }
@keyframes cpThumb { 0%, 30%, 100% { transform: translateY(-6px); } 45%, 70% { transform: translateY(2px); } }
@keyframes cpRing { 0%, 40% { opacity: 0; transform: scale(.6); } 55% { opacity: .9; } 100% { opacity: 0; transform: scale(1.35); } }
.coach-pic .cp-key { font: 700 15px var(--font, sans-serif); }
.coach { display: inline-flex; align-items: center; gap: 6px; }
.coach .coach-pic { width: 54px; height: 40px; }
@media (prefers-reduced-motion: reduce) { .coach-pic * { animation: none !important; } }
`);

/** A thumb (pad down), its tip at (x, y). */
function thumb(x, y, rot = -18) {
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-9 -2 C-9 -10 9 -10 9 -2 L10 30 C10 38 -10 38 -10 30 Z" fill="#FFD3B0" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<path d="M-5 -3 C-5 -7 5 -7 5 -3 L5 4 C5 7 -5 7 -5 4 Z" fill="#fff" opacity=".85"/></g>`;
}
function keyChip(html, x, y) {
    // (a glyph's HTML has no place in SVG: its plain text, in a dark chip — the button to press)
    const t = String(html || "").replace(/<[^>]*>/g, "").trim().slice(0, 6) || "•";
    const w = Math.max(26, 11 + t.length * 9);
    return `<g transform="translate(${x - w / 2} ${y})"><rect width="${w}" height="22" rx="11" fill="${INK}"/><text class="cp-key" x="${w / 2}" y="16" text-anchor="middle" fill="#fff">${t.replace(/[<>&]/g, "")}</text></g>`;
}

/** The SVG for one move. */
export function coachPic(kind, opts = {}) {
    const key = opts.key || "";
    let body = "";
    if (kind === "steer" || kind === "walk") {
        const up = kind === "walk";
        // the ring + the arrows it can go, the knob (pink) + the thumb on it, moving together
        body = `<circle cx="48" cy="38" r="27" fill="rgba(255,255,255,.18)" stroke="#fff" stroke-width="3"/>` +
            (up ? `<path d="M48 4 l7 8 h-14z" fill="#fff"/>` : `<path d="M14 38 l8 -7 v14z M82 38 l-8 -7 v14z" fill="#fff"/>`) +
            `<g class="${up ? "cp-y" : "cp-x"}"><circle cx="48" cy="38" r="13" fill="#FF6FB0" stroke="${INK}" stroke-width="2.6"/>` +
            `<circle cx="44" cy="34" r="4" fill="#fff" opacity=".8"/>` + (key ? "" : thumb(51, 41)) + `</g>` +
            (key ? keyChip(key, 48, 66) : "");
    } else if (kind === "gas" || kind === "brake") {
        const c = kind === "gas" ? "#43C463" : "#FF4B4B", d = kind === "gas" ? "#2E9A48" : "#C62828";
        body = `<g class="cp-press"><rect x="30" y="10" width="36" height="50" rx="9" fill="${c}" stroke="${INK}" stroke-width="2.6"/>` +
            `<rect x="30" y="50" width="36" height="10" rx="5" fill="${d}"/><rect x="36" y="16" width="10" height="5" rx="2.5" fill="#fff" opacity=".7"/></g>` +
            (key ? keyChip(key, 48, 64) : `<g class="cp-thumbp">${thumb(52, 26)}</g>`);
    } else {
        const c = opts.color || "#FF4F9A";
        body = `<circle class="cp-ring" cx="48" cy="36" r="27" fill="none" stroke="#fff" stroke-width="3"/>` +
            `<g class="cp-press"><circle cx="48" cy="36" r="21" fill="${c}" stroke="${INK}" stroke-width="2.6"/></g>` +
            (opts.icon ? `<g transform="translate(36 24)">${icon(opts.icon, { size: 24 }).replace(/^<svg /, '<svg x="0" y="0" ')}</g>` : "") +
            (key ? keyChip(key, 48, 62) : `<g class="cp-thumbp">${thumb(55, 40)}</g>`);
    }
    return `<svg class="coach-pic coach-${kind}" viewBox="0 0 96 72" aria-hidden="true">${body}</svg>`;
}

/** A compact coach pill's insides: the moving picture + ONE word. */
export function coachCard(kind, word, opts = {}) {
    return `<span class="coach">${coachPic(kind, opts)}<b>${word}</b></span>`;
}

// ── a coach ON a control: a ghost thumb drawn over the on-screen stick / button itself (no box — the touch layout is
// full; a box beside the stick landed on the ✋ prompt), doing the move: pushing the stick up / across, tapping a button.
// coachOn(targetId, kind, opts) — call every frame while it applies (cheap: one rect read); one coach at a time — the
// latest call wins. kind: "walk" (push up) · "steer" (side to side) · "tap" / "gas" (press). coachOff(kind?) — eases out.
// Touch layouts only; the caller decides (a pad has no thumb).
css("core-coach-on", `
#coachOn { position: fixed; left: 0; top: 0; z-index: 7; pointer-events: none; width: 80px; height: 80px;
  opacity: 0; transform: translate(-50%, -50%) scale(.85); transition: opacity .18s cubic-bezier(.2,.8,.2,1), transform .18s cubic-bezier(.2,.8,.2,1);
  filter: drop-shadow(0 3px 4px rgba(0,0,0,.35)); }
#coachOn.on { opacity: 1; transform: translate(-50%, -50%) scale(1); }
#coachOn svg { width: 100%; height: 100%; overflow: visible; display: block; }
#coachOn .gh-up { animation: ghUp 1.5s cubic-bezier(.45,0,.55,1) infinite; }
#coachOn .gh-x { animation: ghX 1.6s cubic-bezier(.45,0,.55,1) infinite; }
#coachOn .gh-tap { animation: ghTap 1.1s cubic-bezier(.45,0,.55,1) infinite; }
#coachOn .gh-ring { animation: ghRing 1.1s ease-out infinite; transform-box: fill-box; transform-origin: 50% 50%; }
#coachOn .gh-trail { animation: ghTrail 1.5s ease-in-out infinite; }
@keyframes ghUp { 0%, 12% { transform: translateY(6px); opacity: 0; } 22% { opacity: 1; } 60%, 82% { transform: translateY(-24px); opacity: 1; } 100% { transform: translateY(-24px); opacity: 0; } }
@keyframes ghX { 0%, 100% { transform: translateX(-20px); } 50% { transform: translateX(20px); } }
@keyframes ghTap { 0%, 35%, 100% { transform: translate(4px, -8px) scale(1.04); } 50%, 70% { transform: translate(0, 0) scale(.96); } }
@keyframes ghRing { 0%, 45% { opacity: 0; transform: scale(.5); } 58% { opacity: .95; } 100% { opacity: 0; transform: scale(1.5); } }
@keyframes ghTrail { 0%, 20% { opacity: 0; } 55%, 80% { opacity: .9; } 100% { opacity: 0; } }
body.dialog-open #coachOn, body.phone-open #coachOn { visibility: hidden; }
@media (prefers-reduced-motion: reduce) { #coachOn * { animation: none !important; } }
`);
let onEl = null, onKind = "", offT = 0;
function ghost(kind, fromTop) {
    // a 100 × 100 box centred on the control; the thumb's pad at the centre (fromTop: the thumb reaches down from above —
    // a button with a word under its picture keeps the word in sight: the thumb from below hid "DRIVE", lookpass4)
    const rot = fromTop ? 166 : -14;
    const th = thumb(0, 0, rot).replace(new RegExp(`^<g transform="translate\\(0 0\\) rotate\\(${rot}\\)">`), `<g transform="rotate(${rot})">`);
    if (kind === "walk") return `<path class="gh-trail" d="M50 54 V20" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9" fill="none"/><path class="gh-trail" d="M50 10 l9 11 h-18z" fill="#fff"/>` +
        `<g transform="translate(50 54)"><g class="gh-up">${th}</g></g>`;
    if (kind === "steer") return `<path d="M14 50 l9 -8 v16z M86 50 l-9 -8 v16z" fill="#fff"/><g transform="translate(50 52)"><g class="gh-x">${th}</g></g>`;
    return `<circle class="gh-ring" cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-width="4"/><g transform="translate(52 50)"><g class="gh-tap">${th}</g></g>`;
}
export function coachOn(targetId, kind, opts = {}) {
    const t = document.getElementById(targetId);
    // (offsetParent is null for a position: fixed control — the stick sideways: check what's drawn instead)
    if (!t || !t.getClientRects().length || (t.checkVisibility && !t.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))) { coachOff(); return false; }
    let r = t.getBoundingClientRect();
    if (r.width < 4) { coachOff(); return false; }
    // a tap on a button with a word under its picture (✋ DRIVE): on the picture, the thumb from above — the word stays clear
    const word = kind === "tap" && t.querySelector(":scope > small"), pic = word && t.querySelector(":scope > .ie, :scope > svg");
    const fromTop = !!(pic && pic.getBoundingClientRect().width > 4);
    if (fromTop) { const q = pic.getBoundingClientRect(), s = Math.min(r.width, r.height); r = { left: q.left + q.width / 2 - s / 2, top: q.top + q.height / 2 - s / 2, width: s, height: s }; }
    if (!onEl) { onEl = document.createElement("div"); onEl.id = "coachOn"; onEl.setAttribute("aria-hidden", "true"); document.body.appendChild(onEl); }
    const key = targetId + "|" + kind + (fromTop ? "|top" : "");
    if (onKind !== key) { onKind = key; onEl.innerHTML = `<svg viewBox="0 0 100 100" class="coach-pic coach-ghost">${ghost(kind, fromTop)}</svg>`; onEl.dataset.kind = kind; onEl.dataset.target = targetId; onEl.dataset.from = fromTop ? "top" : ""; }
    clearTimeout(offT);
    const size = Math.max(64, Math.min(120, Math.min(r.width, r.height) * 0.95));
    onEl.style.width = onEl.style.height = `${Math.round(size)}px`;
    onEl.style.left = `${Math.round(r.left + r.width / 2)}px`;
    onEl.style.top = `${Math.round(r.top + r.height / 2)}px`;
    if (!onEl.classList.contains("on")) requestAnimationFrame(() => onEl && onEl.classList.add("on"));
    return true;
}
export function coachOff(kind) {
    if (!onEl || (kind && onEl.dataset.kind !== kind)) return;
    onEl.classList.remove("on");
    onKind = "";
    clearTimeout(offT);
    const e = onEl;
    offT = setTimeout(() => { if (e === onEl && !e.classList.contains("on")) e.innerHTML = ""; }, 200);
}
// (a scene takes over — an arrest, the ER —: whoever pointed isn't asked any more, and the thumb went on tapping at the empty air of the courtroom)
on("state", () => coachOff());
/** The coach on screen (tests): { kind, target } | null */
export function coachState() { return onEl && onEl.classList.contains("on") ? { kind: onEl.dataset.kind, target: onEl.dataset.target } : null; }
