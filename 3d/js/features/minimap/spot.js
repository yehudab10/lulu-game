// features/minimap/spot.js — 🗺️ WHERE ON THE SCREEN the mini-map stands. It gives way to everything: it looks at what is on the screen right now
// and takes the first free place in its order (its home corner, then a little up or down the same edge, then smaller, then the other edge). No room
// for a map: its small button; no room for that either: nothing. It moves only when something is on top of it, and goes home once its corner has
// been free for a while, so it never jumps about. Read at most a few times a second, in one pass, right after the HUD has laid itself out.
import { ctx } from "../../core/ctx.js";
import { phoneEdges, clearWindow, phoneHud } from "../../hud.js";
import { SIZE } from "./data.js";

const THINGS = ["#hud .hud-tl .pill", "#tripLabel:not(.quiet)", "#hud .hud-tr > *", "#radioBtn .rb-nm", "#phoneBtn .lp-key", "#hud .hud-br .speedo", "#slot-left > *", "#slot-right > *", "#slot-center > *:not(#banner)", "#banner:not(.hidden)",
    "#objLine:not(.empty) > *", "#slot-bottom .prompt", "#padHint:not(.hidden)", "#skipBtn.show", "#stickBase", "#touch .tbtn", "#touchExtra > *", "#metaTutBox > *", "#ptChip", "#owChip", "#owBoard", ".int-chip", "#unstuckPause.on", "#dialog:not(.hidden) > *"];
const GAP = 8;
const R = { list: [], n: 0 };        // (rects, reused)
export const obstacles = () => R.list.slice(0, R.n);

function see(l, t, r, b, w = "") { const o = R.list[R.n] || (R.list[R.n] = {}); o.l = l; o.t = t; o.r = r; o.b = b; o.w = w; R.n++; }
/** What is on the screen now. */
function look() {
    R.n = 0;
    for (const sel of THINGS) for (const e of document.querySelectorAll(sel)) {
        const q = e.getBoundingClientRect(); if (q.width < 3 || q.height < 3 || q.bottom < 0 || q.top > innerHeight) continue;
        const c = getComputedStyle(e); if (c.visibility === "hidden" || c.display === "none" || +c.opacity < 0.08) continue;
        see(q.left, q.top, q.right, q.bottom, sel);
    }
    if (phoneHud()) { const c = clearWindow(); see(c.x0 * innerWidth + 22, c.y0 * innerHeight, c.x1 * innerWidth - 22, c.y1 * innerHeight, "window"); }
}
/** The first thing in the way of a square at (x, y), or null. */
function hit(x, y, d) { for (let i = 0; i < R.n; i++) { const o = R.list[i]; if (x < o.r + GAP && x + d > o.l - GAP && y < o.b + GAP && y + d > o.t - GAP) return o; } return null; }

const touch = () => document.body.classList.contains("touch");
export function wantSize(big) {
    const tv = document.body.classList.contains("tv"), k = tv || phoneHud() ? 1 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hud-vp")) || 1;
    const S = tv ? SIZE.tv : phoneHud() ? SIZE.phone : SIZE.desk, short = Math.min(innerWidth, innerHeight), d = S[big ? 1 : 0] * k * (tv ? Math.max(1, innerHeight / 1080) : 1);
    return Math.round(Math.max(phoneHud() ? SIZE.min : 120, Math.min(d, short * (phoneHud() ? 0.3 : 0.34))));
}
/** Down (dir 1) or up (−1) an edge from y0: the first free place for a square of d → y | null. */
function slide(x, y0, y1, d, dir) {
    let y = y0;
    for (let i = 0; i < 24; i++) {
        if (dir > 0 ? y > y1 : y < y1) return null;
        const o = hit(x, y, d); if (!o) return y;
        y = dir > 0 ? o.b + GAP + 0.5 : o.t - GAP - d - 0.5;
    }
    return null;
}
/** Every place it may stand, best first → { x, y, d, side } | null (d: how big). */
function best(D, small) {
    const E = phoneEdges(false), tv = document.body.classList.contains("tv"), mx = tv ? innerWidth * 0.03 + 12 : 12, my = tv ? innerHeight * 0.03 + 12 : 12;
    const L = Math.max(mx, E.l), Rr = innerWidth - Math.max(mx, E.r), T = Math.max(my, E.t), B = innerHeight - Math.max(my, E.b), fingers = touch(), sizes = small ? [SIZE.button] : [D, D * 0.88, D * 0.76].filter((d, i) => !i || d >= SIZE.min);
    for (const d of sizes) {
        // fingers: under the 📱 at the right (the thumbs have the bottom); a screen with a pad or keys: the bottom left corner, up from there
        const tries = fingers ? [["r", T, B - d, 1], ["l", T, B - d, 1]] : [["l", B - d, T, -1], ["r", T, B - d, 1]];
        for (const [side, from, to, dir] of tries) {
            const x = side === "l" ? L : Rr - d, y = slide(x, from, to, d, dir);
            if (y != null) return { x, y, d, side };
        }
    }
    return null;
}
const P = { at: null, key: "", freeT: 0, hurtT: 0 };
export const where = () => P.at;
export function again() { P.key = ""; }
/** Now and then (dt: since the last time): is it still fine where it is? → { x, y, d, side, fold } | null (nowhere at all) */
export function settle(dt, big, folded) {
    look();
    const D = wantSize(big), key = `${innerWidth}x${innerHeight}:${D}:${folded}:${touch()}`, cur = P.key === key ? P.at : null;
    let next = folded ? null : best(D, false), fold = folded;
    if (!next) { next = best(D, true); fold = true; }
    if (next) next.fold = fold;
    if (!cur) { P.at = next; P.key = key; P.freeT = P.hurtT = 0; return P.at; }
    const hurt = hit(cur.x, cur.y, cur.d);
    if (hurt) { P.freeT = 0; P.hurtT += dt; P.at = next; return P.at; }
    P.hurtT = 0;
    // (somewhere better has been free for a while: back there)
    const same = next && Math.abs(next.x - cur.x) < 1 && Math.abs(next.y - cur.y) < 1 && Math.abs(next.d - cur.d) < 1;
    if (!same && next) { if ((P.freeT += dt) > 2) { P.freeT = 0; P.at = next; } } else P.freeT = 0;
    return P.at;
}
export const spotInfo = () => ({ at: P.at && { ...P.at }, hit: P.at ? hit(P.at.x, P.at.y, P.at.d) : null });
void ctx;
