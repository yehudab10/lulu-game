// Speech bubbles + floating "+1 💰" text pinned to things in the 3D world.
// They're DOM (crisp at any resolution, emoji-friendly) positioned every frame
// by projecting a world point through whichever camera is rendering (the road
// camera on foot, the wedding set's camera at the chuppah).
import * as THREE from "three";
import { css, ctx } from "../../core/ctx.js";
import { bubbleOk, popCount, popSrc, bubbleSpot, tailShift, phoneEdges } from "../../hud.js";
import { stage, fill } from "../../core/showit.js";

css("foot-bubbles", `
#footBubbles { position: fixed; inset: 0; pointer-events: none; z-index: 6; overflow: hidden; }
#footBubbles.hidden { display: none; }
.fbub { position: absolute; left: 0; top: 0; transform: translate(-50%, -100%); max-width: min(260px, 60vw);
  background: #fff; color: var(--ink); border-radius: 16px; padding: 7px 12px; font: 600 15px var(--font); line-height: 1.25;
  text-align: center; white-space: pre-line; box-shadow: 0 3px 0 rgba(0,0,0,.18), 0 6px 18px rgba(0,0,0,.18); }
.fbub::after { content: ""; position: absolute; left: calc(50% + var(--tx, 0px)); bottom: -8px; margin-left: -8px; border: 8px solid transparent;
  border-bottom: 0; border-top-color: #fff; }
.fbub.pink { background: #FFE4F1; } .fbub.pink::after { border-top-color: #FFE4F1; }
.fbub.cop { background: #E3EAFF; } .fbub.cop::after { border-top-color: #E3EAFF; }
.fbub.drunk { background: #FFF5D6; } .fbub.drunk::after { border-top-color: #FFF5D6; }
.fbub.big { font-size: 22px; font-weight: 700; color: #C2185B; }
/* (ci/lookpass: a bubble the safe area pushed BELOW the one speaking — under a banner — points its tail UP at them) */
.fbub.under::after { bottom: auto; top: -8px; border-top: 0; border-bottom: 8px solid #fff; }
.fbub.under.pink::after { border-bottom-color: #FFE4F1; } .fbub.under.cop::after { border-bottom-color: #E3EAFF; } .fbub.under.drunk::after { border-bottom-color: #FFF5D6; }
.ffloat { position: absolute; left: 0; top: 0; transform: translate(-50%, -100%); font: 700 18px var(--font); white-space: nowrap;
  color: #FFE082; text-shadow: 0 2px 0 rgba(0,0,0,.45), 0 0 10px rgba(0,0,0,.25); }
body.tv .fbub { font-size: 24px; max-width: 420px; padding: 10px 18px; } body.tv .ffloat { font-size: 30px; }
@media (max-width: 600px) { .fbub { font-size: 13px; padding: 6px 10px; } }
`);

const root = document.createElement("div");
root.id = "footBubbles";
root.className = "hidden";
document.body.appendChild(root);

const live = [];   // { el, anchor (Object3D | Vector3), y, until, t0, float }
const _v = new THREE.Vector3();

/** Pin a speech bubble above `anchor` (a person's obj or a Vector3) for `secs`. One per anchor.
 *  opts.own: it answers a ✋ choice she just made (always shown — use it for that only, never for flavour).
 *  opts.edge: heard even when the speaker is out of the picture: it waits at the edge on their side, its tail toward them. */
/** Quiet moments (ci/kotel: at the Wall): fn(anchor) → true = no bubble over that anchor now (foot's hushSay). */
export const HUSH = [];
export function bubble(anchor, text, secs = 2.4, { cls = "", y = 2.05, own = false, edge = false } = {}) {
    if (!anchor || !text) return null;
    if (y === 2.05 && anchor.userData && anchor.userData.atHead) y = 0.22;      // (ci/polish-connect: a point already at head height — a whole person was added again: the line hung 4 m up, its tail at the sky)
    if (HUSH.length && HUSH.some(f => { try { return f(anchor, own); } catch (e) { return false; } })) return null;
    const el = document.createElement("div");
    // (own: the answer to a choice SHE just made at a ✋ — never rationed, whatever was said a moment ago; it still takes the turn)
    const turn = bubbleOk(secs, { d: herDist(anchor), text, who: anchor.isVector3 ? null : anchor }), ok = turn || own;
    if (ok && !turn) popCount();
    // (a rationed line, which nobody sees, never takes down one that is on the screen: her answer to a press was gone after a
    //  frame when an idle remark of hers came right behind it — propsbag's chicken on Route 9)
    for (let i = live.length - 1; i >= 0; i--) if (live[i].anchor === anchor && !live[i].float && (ok || live[i].el.classList.contains("calm-off"))) kill(i);
    el.className = "fbub " + cls + (ok ? "" : " calm-off");     // (the pop-up budget, hud.js: nearer voices win)
    // 🎬 its *stage directions* are played on the speaker, never written (core/showit.js) — even a rationed line's
    fill(el, stage(text, anchor, { el, mute: !ok }));
    popSrc(el);
    root.appendChild(el);
    const b = { el, anchor, y, edge, until: now() + secs, t0: now(), float: false };
    live.push(b);
    if (ok) { const p = anchor.userData && anchor.userData.person; if (p && p.speak) p.speak(Math.min(secs, 0.5 + String(text).length * 0.055)); }          // (her mouth moves for as long as it takes to say)
    return b;
}

/** Rising, fading text at a world point ("+1 💰 tip", "oof!"). opts.flavour: a bit of colour (mud, a mosquito,
 *  sore feet…) — it goes through the pop-up budget with the speech bubbles (hud.js bubbleOk): a moment that already
 *  got a line doesn't get a floater too, and vice versa. Without it (BONK!, a tip, "a cop SAW that") it always shows. */
export function floater(anchor, text, color = "#FFE082", secs = 1.4, y = 2.3, opts = {}) {
    const el = document.createElement("div");
    el.className = "ffloat" + (opts.flavour && !bubbleOk(secs) ? " calm-off" : "");
    if (!opts.flavour) popCount();
    fill(el, stage(text, null, { quiet: true }));
    popSrc(el);
    el.style.color = color;
    root.appendChild(el);
    const at = anchor.isVector3 ? anchor.clone() : anchor;
    live.push({ el, anchor: at, y, until: now() + secs, t0: now(), float: true, secs });
}

/** How far the speaker is from her (on foot; 0 = Lulu herself / unknown). */
function herDist(anchor) {
    const p = ctx.foot && ctx.foot.active && ctx.foot.pos;
    if (!p || !anchor || anchor === ctx.foot.obj) return 0;
    if (anchor.isVector3) _v.copy(anchor); else if (anchor.getWorldPosition) anchor.getWorldPosition(_v); else return 0;
    return Math.hypot(_v.x - p.x, _v.z - p.z);
}

export function hasBubble(anchor) { return live.some(b => b.anchor === anchor && !b.float); }

let clock = 0;
function now() { return clock; }
function kill(i) { live[i].el.remove(); live.splice(i, 1); }

/** Take down what is over one anchor now (a quiet moment starting). */
export function clearFor(anchor) { for (let i = live.length - 1; i >= 0; i--) if (live[i].anchor === anchor) kill(i); }
export function clearBubbles() { while (live.length) kill(live.length - 1); }
export function showBubbles(on) { root.classList.toggle("hidden", !on); }

/** The road sign at the top (#tripLabel, ci/exitsign) on screen: { l, r, b } — measured at most twice a second. */
let signR = null, signAt = -9;
function sign() {
    if (clock - signAt < 0.5 && clock >= signAt) return signR;
    signAt = clock; signR = null;
    const e = document.getElementById("tripLabel");
    if (!e || !e.offsetParent) return null;
    const cs = getComputedStyle(e);
    if (cs.visibility === "hidden" || +cs.opacity < 0.1) return null;
    const r = e.getBoundingClientRect();
    if (r.height > 0 && r.bottom > 0) signR = { l: r.left, r: r.right, b: r.bottom };
    return signR;
}

/** 🚨 The chase panel (the cop is after her), on screen: a rising floater starts under it ("a cop's after you" lay across "COP CHASING" on an upright phone, both unreadable). */
let chaseR = null, chaseAt = -9;
function chase() {
    if (clock - chaseAt < 0.5 && clock >= chaseAt) return chaseR;
    chaseAt = clock; const e = document.querySelector(".foot-chase"), r = e && e.offsetParent ? e.getBoundingClientRect() : null;
    return chaseR = r && r.height > 0 ? { l: r.left, r: r.right, b: r.bottom } : null;
}

/** The news lines on the screen: the same ("A cop's after you — RUN!" lay across "SCORCHING — the street's talking", both red, both unreadable). */
let newsR = [], newsAt = -9;
function news() {
    if (clock - newsAt < 0.2 && clock >= newsAt) return newsR;
    newsAt = clock; newsR = [];
    for (const e of document.querySelectorAll("#toasts .toast")) { const r = e.getBoundingClientRect(); if (r.height > 0 && r.bottom > 0) newsR.push({ l: r.left, r: r.right, t: r.top, b: r.bottom }); }
    // (…and the banner: the stars round her head twinkled through "BACK ON YOUR FEET")
    { const e = document.getElementById("banner"), r = e && e.getBoundingClientRect(); if (r && r.height > 0 && r.bottom > 0 && +getComputedStyle(e).opacity > 0.1) newsR.push({ l: r.left, r: r.right, t: r.top, b: r.bottom }); }
    // (…and a move's name: "A cop's after you — RUN!" lay across "HIDDEN!")
    { const e = document.querySelector("#mvCall.on"), r = e && e.getBoundingClientRect(); if (r && r.height > 0) newsR.push({ l: r.left, r: r.right, t: r.top, b: r.bottom }); }
    return newsR.sort((a, b) => a.t - b.t);
}

let frame = 0;
/** A line the calm budget keeps off the screen: it takes no room either (nobody sees it, and it pushed the others about). */
const quiet = b => b.el.classList.contains("calm-off");
/** Call every frame from the state that owns the camera. */
export function updateBubbles(dt, camera) {
    clock += dt; frame++;
    const W = window.innerWidth, H = window.innerHeight;
    for (let i = live.length - 1; i >= 0; i--) {
        const b = live[i];
        if (clock > b.until) { kill(i); continue; }
        const a = b.anchor;
        if (a.isVector3) _v.copy(a); else { a.getWorldPosition(_v); }
        let y = b.y;
        if (b.float) { const k = (clock - b.t0) / b.secs; y += k * 1.1; b.el.style.opacity = String(Math.min(1, 2.2 * (1 - k))); }
        _v.y += y;
        _v.project(camera);
        // (only hidden when the speaker is behind the camera or well off the side: a head just above the top of a phone held
        //  sideways kept the bubble at the top edge — it used to blink off and on as the camera swung, and every blink read
        //  as a new pop-up; ci/calmfoot. Once shown, a little more slack before it hides.)
        const shown = b.el.style.display !== "none", lim = shown ? 1.45 : 1.2;
        if (b.edge) { if (_v.z > 1 || _v.z < -1) _v.set(_v.x > 0 ? -2 : 2, 0.2, 0); }      // (behind the lens the picture is mirrored)
        else if (_v.z > 1 || _v.z < -1 || Math.abs(_v.x) > lim || _v.y < -lim || _v.y > 2.4) {
            b.off = (b.off || 0) + dt;
            if (!shown || b.off > 0.5 || _v.z > 1 || _v.z < -1) b.el.style.display = "none";     // (a shown bubble holds its place for a moment: no blink)
            continue;
        }
        b.off = 0;
        b.el.style.display = "";
        // (kept whole on the screen: a speaker near the edge of a phone held upright had half her line cut off — the
        //  bubble's own half-width, measured once it's shown; ci/sweep-phone)
        //  (re-measured twice a second — ci/polish5: a first-frame size can be stale, a web font landing late — and the tail's
        //  reach along the edge is measured from it)
        if (!(clock - (b.mt || -9) < 0.5)) { b.mt = clock; b.hw = b.el.offsetWidth / 2; b.bh = b.el.offsetHeight; }
        const hw = b.hw || 70;
        const E = phoneEdges(false), x = Math.max(Math.min(hw + Math.max(8, E.l), W / 2), Math.min(W - Math.min(hw + Math.max(8, E.r), W / 2), (_v.x * 0.5 + 0.5) * W));
        // (never over the road sign at the top — ci/exitsign: a bubble under it is nudged down, the sign never moves; ci/cardoors)
        const S = sign(), bh = b.bh || 40;
        const top = S && x + hw > S.l - 6 && x - hw < S.r + 6 ? S.b + 8 + bh : 60;
        const C = b.float ? chase() : null, topC = C && x + hw > C.l - 6 && x - hw < C.r + 6 ? C.b + 8 + bh : 60;
        let sy = Math.max(60, top, topC, (-_v.y * 0.5 + 0.5) * H);
        if (b.float) for (const T of news()) if (x + hw > T.l - 4 && x - hw < T.r + 4 && sy > T.t - 2 && sy - bh < T.b + 2) sy = T.b + 6 + bh;
        // (two rising words at the same spot: "BONK!" lay across "A cop's after you, RUN!", neither could be read. The older one makes room: above the newer, or under it when the news / the chase panel is up there)
        if (b.float) {
            let go = 0;
            for (let j = live.length - 1; j > i; j--) {
                const o = live[j];
                if (!o.float || o.pf !== frame || quiet(o) || Math.abs(o.px - x) > o.phw + hw + 4) continue;
                if (o.py > sy + go - bh - 2 && o.py - o.pbh < sy + go + 2) { const up = o.py - o.pbh - 4, lim = Math.max(60, top, topC, ...news().filter(T => x + hw > T.l - 4 && x - hw < T.r + 4).map(T => T.b + 6 + bh)); go = (up >= lim ? up : o.py + bh + 4) - sy; }
            }
            b.up = b.up == null ? go : b.up + (go - b.up) * Math.min(1, dt * 12);
            sy += b.up;
            for (const T of news()) if (x + hw > T.l - 4 && x - hw < T.r + 4 && sy > T.t - 2 && sy - bh < T.b + 2) sy = T.b + 6 + bh;          // (…nor on a news line on its way there: one that stood over the news was moved down onto it)
            b.px = x; b.py = sy; b.phw = hw; b.pbh = bh; b.pf = frame;
        }
        // (ci/polish1 — the one safe area every world bubble keeps to, hud.js › bubbleSpot: under the hearts / coins / the
        //  objective line, over the ✋ prompt and the thumbs' buttons. A rising "+1" floater is not a bubble: left alone.)
        const sp = b.float ? null : bubbleSpot(x, sy, hw * 2, bh, 8);
        // (two people talking side by side: the older line moves up over the newer one, it never lies half under it — ci/glowup2)
        let y0 = sp ? sp.y : sy;
        if (!b.float) {
            const bx = sp ? sp.x : x; let up = 0, aside = 0, hit = null;
            for (let pass = 0, moved = true; moved && pass < 4; pass++) {          // (clear of one, it may meet the next)
                moved = false;
                for (let j = live.length - 1; j > i; j--) {
                    const o = live[j];
                    if (o.float || o.pf !== frame || quiet(o) || o.lost || Math.abs(o.px - bx) > o.phw + hw + 4) continue;
                    if (o.py > y0 - up - bh - 6 && o.py - o.pbh < y0 - up + 6) { up = y0 - (o.py - o.pbh - 8); moved = true; hit = o; }
                }
            }
            // (a banner, a sign, the hearts or the edge is up there: beside the newer lines, wherever there's room. It lay across "ROBBERY FOILED! +180")
            let lost = false;
            if (up > 0 && hit && sp && (y0 - up - bh < 50 || bubbleSpot(bx, y0 - up, hw * 2, bh, 8).y > y0 - up + 2)) {
                const newer = live.filter((o, j) => j > i && !o.float && o.pf === frame && !quiet(o) && !o.lost), low = q => bubbleSpot(q, y0, hw * 2, bh, 8).y;
                const free = q => { if (q - hw <= 8 || q + hw >= W - 8) return false; const v = low(q); return Math.abs(v - y0) < 26 && !newer.some(o => Math.abs(o.px - q) < o.phw + hw + 2 && o.py > v - bh - 4 && o.py - o.pbh < v + 4); };
                const to = newer.flatMap(o => [o.px - o.phw - hw - 6, o.px + o.phw + hw + 6]).filter(free).sort((p, q) => Math.abs(p - bx) - Math.abs(q - bx))[0];
                if (to != null) { aside = to - bx; up = y0 - low(to); }          // (a little lower there when the 📱 is just over it)
                else if (y0 - up - bh < 50) { up = 0; lost = true; }          // (no room anywhere: it waits unseen till the newer one is gone, half a line under another reads as neither)
            }
            if (lost !== !!b.lost) { b.lost = lost; b.el.style.visibility = lost ? "hidden" : ""; }
            b.aside = b.aside == null ? aside : b.aside + (aside - b.aside) * Math.min(1, dt * 12);
            if (Math.abs(b.aside - aside) < 0.5) b.aside = aside;
            b.up = b.up == null ? up : b.up + (up - b.up) * Math.min(1, dt * 12);
            if (Math.abs(b.up - up) < 0.5) b.up = up;
            y0 -= b.up; b.px = bx + b.aside; b.py = y0; b.phw = hw; b.pbh = bh; b.pf = frame;
        }
        const by = y0, under = !!sp && by - bh > (-_v.y * 0.5 + 0.5) * H - 2;     // (its top below the speaker's point)
        if (under !== !!b.under) { b.under = under; b.el.classList.toggle("under", under); }
        // (ci/polish5 — the tail points AT the speaker: a bubble kept on screen at a corner / an edge, or slid off the HUD,
        //  sits beside them, so its tail slides along its edge to their point — never past the rounded corners)
        const X = (sp ? sp.x : x) + (b.aside || 0), tx = tailShift((_v.x * 0.5 + 0.5) * W - X, hw);
        if (tx !== b.tx) { b.tx = tx; b.el.style.setProperty("--tx", tx + "px"); }
        // (under: the tail is on the top edge, so the bubble sits a tail's height lower to keep it off the speaker)
        b.el.style.transform = `translate(${X.toFixed(1)}px, ${(by + (under ? 8 : 0)).toFixed(1)}px) translate(-50%, -100%)`;
    }
}
