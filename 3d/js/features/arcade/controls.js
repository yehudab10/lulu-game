// features/arcade/controls.js — HER HANDS at a machine: one small set of controls the four games share, for touch, a pad
// and the keyboard alike.
//
//   aim + throw (Roll-a-Latke, Nothing But Nosh):
//     📱 swipe UP on the picture — the swipe's direction = the aim, its speed = the power (a flick is a hard one)
//     🎮 left stick ← → = the aim · HOLD ✕ — the power swings up and down — let go to throw
//     ⌨️ ← → = the aim · HOLD Space (or E) — let go to throw
//   steer + drop (Kvetch-a-Claw): stick / arrows / a drag on the picture move the claw; ✕ / Space / a tap drops it
//   pick + bop (Bop-a-Bobka): tap the hole (touch) · the stick / arrows pick a hole, ✕ / Space bops it
import { input } from "../../input.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** The picture's pointer, while a game is on (capture: the room's own drag-to-look never sees these). */
export function bindPointer(h) {
    const cv = document.getElementById("scene");
    if (!cv) return () => { };
    const P = { id: null, pts: [] };
    const down = e => { if (h.active && !h.active()) return; P.id = e.pointerId; P.pts = [{ x: e.clientX, y: e.clientY, t: performance.now() }]; if (h.down) h.down(e, P); e.stopImmediatePropagation(); };
    const move = e => { if (P.id == null || e.pointerId !== P.id) return; P.pts.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (P.pts.length > 90) P.pts.splice(1, 1); if (h.move) h.move(e, P); e.stopImmediatePropagation(); };
    const up = e => { if (P.id == null || e.pointerId !== P.id) return; P.pts.push({ x: e.clientX, y: e.clientY, t: performance.now() }); const pts = P.pts; P.id = null; P.pts = []; if (h.up) h.up(e, pts); e.stopImmediatePropagation(); };
    cv.addEventListener("pointerdown", down, { capture: true });
    cv.addEventListener("pointermove", move, { capture: true });
    window.addEventListener("pointerup", up, { capture: true });
    window.addEventListener("pointercancel", up, { capture: true });
    return () => {
        cv.removeEventListener("pointerdown", down, { capture: true });
        cv.removeEventListener("pointermove", move, { capture: true });
        window.removeEventListener("pointerup", up, { capture: true });
        window.removeEventListener("pointercancel", up, { capture: true });
    };
}

/** A swipe (screen points) → { aim −1..1, p 0..1 } or null (not an upward swipe). */
export function swipeThrow(pts, Wd = window.innerWidth, Hd = window.innerHeight) {
    if (!pts || pts.length < 2) return null;
    let lo = 0; for (let i = 1; i < pts.length; i++) if (pts[i].y > pts[lo].y) lo = i;
    const S = pts.slice(lo), a = S[0], b = S[S.length - 1];
    if (a.y - b.y < Hd * 0.07 || S.length < 2) return null;
    let k = S.length - 1; while (k > 0 && b.t - S[k].t < 110) k--;
    const dt = Math.max(16, b.t - S[k].t), sp = Math.hypot(b.x - S[k].x, b.y - S[k].y) / dt * 1000 / Hd;
    const ang = Math.atan2(b.x - a.x, a.y - b.y);
    return { aim: clamp(ang / 0.45, -1, 1), p: clamp((sp - 0.6) / 3.4, 0, 1) };
}

/** Aim + hold-and-let-go — ONE gesture on every device (the owner: "the aiming can be improved"):
 *    📱 touch: put a finger down ANYWHERE and hold — the power swings up and down — slide it sideways to aim, lift to throw
 *    🎮 / ⌨️: ← → aim · hold ✕ / Space — the power swings — let go to throw
 *  throwFn({aim, p}) takes it. */
export class Thrower {
    constructor(opts = {}) { this.opts = opts; this.aim = 0; this.hold = -1; this.power = 0; this.armed = false; this.period = opts.period || 1.4; this.off = null; this.queue = null; this.finger = null; }
    bind(active) {
        this.off = bindPointer({
            active,
            down: e => { this.finger = { x0: e.clientX, aim0: this.aim }; this.armed = true; },
            move: e => { if (!this.finger) return; this.aim = clamp(this.finger.aim0 + (e.clientX - this.finger.x0) / Math.max(120, window.innerWidth * 0.32), -1, 1); },
            up: () => { if (!this.finger) return; this.finger = null; if (this.hold >= 0) { this.queue = { aim: this.aim, p: this.power }; } },
        });
    }
    unbind() { if (this.off) this.off(); this.off = null; this.finger = null; }
    /** Per frame → a throw {aim, p} when she lets go, else null. */
    update(dt) {
        if (this.queue) { const q = this.queue; this.queue = null; this.hold = -1; this.armed = false; return q; }
        const holding = !!(input.interactHeld || input.handbrake || this.finger || (this.opts.held && this.opts.held()));      // (opts.held: outdoors Space is the jump — features/coneypark)
        if (!holding) this.armed = true;                               // (the press that brought her here doesn't count)
        if (this.hold < 0 && !this.finger) this.aim = clamp(this.aim + (input.moveX + (input.lookX || 0)) * dt * 1.1, -1, 1);
        if (holding && this.hold < 0 && this.armed) { this.hold = 0; this.power = 0; }
        if (this.hold >= 0) {
            this.hold += dt;
            this.power = 0.5 - 0.5 * Math.cos(this.hold / this.period * Math.PI * 2);
            if (!holding) { const t = { aim: this.aim, p: this.power }; this.hold = -1; this.armed = false; return t; }
        }
        return null;
    }
    get holding() { return this.hold >= 0; }
}

/** A stick-or-arrows direction picked once per push (menus, the bop holes): → { dx, dy } edges, with a repeat. */
export class Nav {
    constructor() { this.t = 0; this.last = ""; }
    step(dt, P = {}) {
        const x = input.moveX, y = input.moveY;
        let dx = 0, dy = 0;
        if (P.navLeft || P.left) dx = -1; else if (P.navRight || P.right) dx = 1;
        if (P.up) dy = -1; else if (P.down) dy = 1;
        if (dx || dy) { this.t = 0.32; this.last = `${dx},${dy}`; return { dx, dy, edge: true }; }
        const sx = Math.abs(x) > 0.55 ? Math.sign(x) : 0, sy = Math.abs(y) > 0.55 ? Math.sign(y) : 0;
        const key = `${sx},${sy}`;
        if (!sx && !sy) { this.last = ""; this.t = 0; return { dx: 0, dy: 0 }; }
        if (key !== this.last) { this.last = key; this.t = 0.32; return { dx: sx, dy: sy, edge: true }; }
        this.t -= dt;
        if (this.t <= 0) { this.t = 0.16; return { dx: sx, dy: sy, edge: true }; }
        return { dx: 0, dy: 0 };
    }
}
