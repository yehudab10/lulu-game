// features/clothes/stage.js — the two moments every change of clothes shares (the shop's fitting room, a closet):
//   changeAnim(rt, apply)  ≈ 1.1 s: a curtain closes (if the room has one), a spin with a sparkle — the clothes change at the
//                          middle of it — and it opens; ✕ / ○ / skipping jumps to the end (the change still happens)
//   mirrorOn(rt, on)       the mirror view: the lens stands in front of her, she looks into it (besideCard), and back
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { input } from "../../input.js";
import { sfx } from "../interiors/fx.js";
import { ANIM } from "./data.js";

/** A curtain on the room (rt.data.curtain = { mesh, x0, x1 }): k = how much of the opening it covers (1 = closed). */
export function setCurtain(rt, k) {
    const C = rt.data.curtain;
    if (!C) return;
    C.open = k;
    C.mesh.scale.x = Math.max(0.06, k);
    C.mesh.position.x = C.x0 + (C.x1 - C.x0) * Math.max(0.06, k) / 2;
}

/** Where the last change of clothes started (tests: it must be inside the fitting room / at the closet). */
export const lastChange = { x: 0, z: 0, at: 0 };

/**
 * Walk her to (x, z) AROUND what's in the way (the room's colliders + people): a small grid search (0.2 m cells,
 * everything grown by her radius), then the corners of that path one after another (the engine's own walkTo).
 * → true when she got there (≤ 0.35 m). (A straight walkTo stops at the first rack and times out.)
 */
export async function walkPath(rt, x, z, maxT = 6) {
    const o = rt.lulu.obj.position, B = rt.bounds || { x0: -6, x1: 6, z0: -5, z1: 5 }, C = 0.2, R = 0.36;
    const nx = Math.max(1, Math.ceil((B.x1 - B.x0) / C) + 1), nz = Math.max(1, Math.ceil((B.z1 - B.z0) / C) + 1);
    const cols = rt.cols.filter(c => c.on !== false), ppl = rt.people.filter(q => q.collide);
    const free = (px, pz) => {
        if (px < B.x0 || px > B.x1 || pz < B.z0 || pz > B.z1) return false;
        for (const c of cols) if (px > c.x0 - R && px < c.x1 + R && pz > c.z0 - R && pz < c.z1 + R) return false;
        for (const q of ppl) { const p = q.p.obj.position; if (Math.hypot(px - p.x, pz - p.z) < q.r + R) return false; }
        return true;
    };
    const cx = i => B.x0 + i * C, cz = j => B.z0 + j * C;
    const cell = (px, pz) => [Math.max(0, Math.min(nx - 1, Math.round((px - B.x0) / C))), Math.max(0, Math.min(nz - 1, Math.round((pz - B.z0) / C)))];
    const ok = new Uint8Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) ok[j * nx + i] = free(cx(i), cz(j)) ? 1 : 0;
    const nearestFree = ([i0, j0]) => {
        if (ok[j0 * nx + i0]) return [i0, j0];
        for (let rr = 1; rr < 12; rr++) for (let dj = -rr; dj <= rr; dj++) for (let di = -rr; di <= rr; di++) {
            const i = i0 + di, j = j0 + dj;
            if (i >= 0 && j >= 0 && i < nx && j < nz && ok[j * nx + i]) return [i, j];
        }
        return [i0, j0];
    };
    const s = nearestFree(cell(o.x, o.z)), g = nearestFree(cell(x, z));
    const prev = new Int32Array(nx * nz).fill(-1), q = [s[1] * nx + s[0]];
    prev[q[0]] = q[0];
    const goal = g[1] * nx + g[0];
    for (let h = 0; h < q.length && prev[goal] < 0; h++) {
        const k = q[h], i = k % nx, j = (k / nx) | 0;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
            const a = i + di, b = j + dj, kk = b * nx + a;
            if (a < 0 || b < 0 || a >= nx || b >= nz || prev[kk] >= 0 || !ok[kk]) continue;
            if (di && dj && !(ok[j * nx + a] && ok[b * nx + i])) continue;       // (no squeezing past a corner)
            prev[kk] = k; q.push(kk);
        }
    }
    let pts = [];
    if (prev[goal] >= 0) { for (let k = goal; k !== prev[k]; k = prev[k]) pts.push([cx(k % nx), cz((k / nx) | 0)]); pts.reverse(); }
    // keep only the corners she needs (a straight walk from one to the next is clear)
    const clear = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.08); for (let k = 1; k < n; k++) { const t = k / n; if (!free(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false; } return true; };
    const way = [];
    let from = [o.x, o.z], k = 0;
    while (k < pts.length) {
        let far = k;
        for (let m = pts.length - 1; m > k; m--) if (clear(from, pts[m])) { far = m; break; }
        way.push(pts[far]); from = pts[far]; k = far + 1;
    }
    way.push([x, z]);
    const t0 = performance.now();
    for (const [wx, wz] of way) {
        if (rt.disposed) return false;
        const left = maxT - (performance.now() - t0) / 1000;
        if (left <= 0) break;
        await rt.walkTo(wx, wz, Math.min(left, Math.hypot(wx - o.x, wz - o.z) / 2.2 + 1.2));
    }
    return Math.hypot(o.x - x, o.z - z) <= 0.35;
}

export function changeAnim(rt, apply) {
    const total = ANIM.curtain + ANIM.spin + ANIM.open;
    let t = 0, done = false;
    const o = rt.lulu.obj, y0 = o.rotation.y;
    lastChange.x = o.position.x; lastChange.z = o.position.z; lastChange.at = performance.now();
    const fire = r => { done = true; try { apply(); } catch (e) { console.error("[clothes] change", e); } r.burst({ x: o.position.x, y: 1.2, z: o.position.z + 0.3 }, ["#FFFFFF", "#FFD1E8", "#FFE082"], 12, 1.4, 0.04); sfx.hop(); };
    return rt.runMode({
        update(r, dt, P) {
            t += dt;
            if (P.confirm || P.back || P.interact || ctx.skipping) t = total;
            const c = t < ANIM.curtain ? t / ANIM.curtain : t < ANIM.curtain + ANIM.spin ? 1 : Math.max(0, 1 - (t - ANIM.curtain - ANIM.spin) / ANIM.open);
            setCurtain(r, 0.12 + 0.88 * c);
            const sp = Math.min(1, Math.max(0, (t - ANIM.curtain) / ANIM.spin));
            o.rotation.y = y0 + sp * Math.PI * 2;
            if (!done && sp >= 0.5) fire(r);
            if (t >= total) { if (!done) fire(r); o.rotation.y = y0; setCurtain(r, 0.12); return true; }
            return false;
        },
        stop() { if (!done) { done = true; try { apply(); } catch (e) { console.error("[clothes] change", e); } } o.rotation.y = y0; },
    });
}

// the mirror: the lens stands in front of her and she looks into it, whole, above (or beside) whatever is asked. (It was the room's own
// camera, only closer: since that one follows from behind, all she saw of a blouse she tried on was the back of her head.)
let CAM = null;           // { rt, stop } while a mirror view is on
export function mirrorOn(rt, on) {
    if (!on) { mirrorOff(); return; }
    if (CAM && CAM.rt === rt) return;
    mirrorOff();
    CAM = { rt, stop: besideCard(rt, () => (ctx.dialogOpen ? document.querySelector("#dialog") : null)) };
}
function mirrorOff() { const c = CAM; CAM = null; if (c) { c.rt.faceTo = null; c.stop(); } }
on("interior:leave", mirrorOff);
on("state", ({ to }) => { if (to !== "interior") mirrorOff(); });
export const mirrorShown = () => !!CAM;

/** 🪞 THE MIRROR BESIDE A CARD: while a card is up, the lens stands in front of her and she fills the part of the screen the card leaves free (beside it on a phone on its side, above it on an
 *  upright one). `card()` → the card's element. Drag on the picture / the right stick turns her round. → stop() (the room's own camera takes over again from where this one stood). */
export function besideCard(rt, card) {
    const cam = rt.set.camera, fov0 = cam.fov, at = rt.lulu.obj.position, TOP = 2.02, LOW = -0.06, MID = (TOP + LOW) / 2, to = new THREE.Vector3(), look = new THREE.Vector3(0, 0, 0);
    document.body.classList.add("mirror-up"); emit("mirror", { on: true });      // (the hearts and the pills lay on her face, on any hat; the card has the coins)
    if (rt.clearFades) rt.clearFades();          // (what the room's own camera had made see-through is solid again: this lens has nothing in its way)
    let turn = 0, n = 0, fx = 0.5, fy = 0.5, sx = null, sy = 0, wantFov = fov0, dist = 3, drag = null, done = false;
    const down = e => { if (!e.target.closest || !e.target.closest(".card")) drag = e.clientX; }, move = e => { if (drag == null) return; turn += (e.clientX - drag) * 0.012; drag = e.clientX; }, up = () => { drag = null; };
    addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    const measure = () => {
        const el = card(), w = innerWidth, h = innerHeight; let r = el && el.isConnected ? el.getBoundingClientRect() : null; if (!r || r.width < 40) r = { left: w, top: h };          // (no card any more: the whole picture is hers)
        // the bigger of the free parts: left of the card, or above it
        const side = r.left * h > r.top * w, fw = side ? r.left : w, fh = side ? h : r.top; fx = fw / 2 / w; fy = fh / 2 / h;
        const tall = (TOP - LOW) / Math.max(0.2, fh / h * 0.94), wide = 1.15 / Math.max(0.1, fw / w) * h / w, span = Math.max(tall, wide);          // (how many metres the whole picture is high, at her)
        const c = rt.camClip(to.set(at.x, at.y + 1.2, at.z), 0, 0.04, 1, Math.min(4.6, span / 2 / Math.tan(21 * Math.PI / 180))); dist = Math.max(1.9, c.d); wantFov = Math.min(80, 2 * Math.atan(span / 2 / dist) * 180 / Math.PI);
    };
    rt.camFn = (r, dt, snap) => {
        if (n++ % 10 === 0) measure();
        turn += (input.lookX || 0) * dt * 2.6; r.faceTo = { x: at.x + Math.sin(turn) * 5, z: at.z + Math.cos(turn) * 5 };
        const k = snap ? 1 : 1 - Math.exp(-dt * 5); to.set(at.x, at.y + MID, at.z + dist); cam.position.lerp(to, k); look.set(cam.position.x, cam.position.y, cam.position.z - 5); rt.camLook.lerp(look, k); cam.lookAt(rt.camLook);
        cam.fov += (wantFov - cam.fov) * k; const x = 0.5 - fx, y = 0.5 - fy; if (sx == null) sx = sy = 0; sx += (x - sx) * k; sy += (y - sy) * k;
        cam.setViewOffset(innerWidth, innerHeight, sx * innerWidth, sy * innerHeight, innerWidth, innerHeight); cam.updateProjectionMatrix(); return true;
    };
    rt.camFn.fades = true;          // (once she's moved out Ima's exercise bike stands right before her old closet)
    const stop = () => { if (done) return; done = true; document.body.classList.remove("mirror-up"); emit("mirror", { on: false }); for (const [k, f] of [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]) removeEventListener(k, f); rt.camFn = null; cam.fov = fov0; cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    return stop;
}
