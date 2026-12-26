// features/jewels/mirror.js — THE MIRROR: the lens stands in front of her, close, on the part of her the piece is on (her throat, her ear, her hand held up beside her face), in the part of the picture the card
// leaves free. Never from below. A drag on the picture, or the right stick, turns her.
import * as THREE from "three";
import { emit } from "../../core/ctx.js";
import { input } from "../../input.js";
/** place → { y: what's in the middle (m, on her), span: how much of her the picture is high, yaw: how far round the lens stands (+ = her left), hand: where she holds it (her own metres) } */
export const POSES = {
    n: { y: 1.40, span: 0.92, yaw: 0.10 }, p: { y: 1.38, span: 0.90, yaw: 0.30 }, e: { y: 1.53, span: 0.74, yaw: 0.62 }, h: { y: 1.64, span: 0.90, yaw: -0.42 },
    r: { y: 1.36, span: 0.86, yaw: -0.92, hand: [-0.23, 1.20, 0.35], left: false }, b: { y: 1.34, span: 0.88, yaw: -0.92, hand: [-0.23, 1.20, 0.35], left: false }, w: { y: 1.34, span: 0.88, yaw: 0.92, hand: [0.25, 1.22, 0.33], left: true },
};
/** (what the room's own camera had made see-through, him included, is solid again: a lens of ours has nothing in its way) */
export const solid = rt => { try { if (rt.clearFades) rt.clearFades(); rt.fadePeople(0, true); } catch (e) { /* an older room */ } };
/** → stop(). card(): the element beside the picture; place(): which part of her */
export function lens(rt, card, place, face = Math.PI) {
    const cam = rt.set.camera, fov0 = cam.fov, o = rt.lulu.obj, to = new THREE.Vector3(), look = new THREE.Vector3(), v = new THREE.Vector3(); let turn = 0, t = 0, n = 0, sx = 0, sy = 0, fx = 0.5, fy = 0.5, fw = 1, fh = 1, drag = null, was = null, w = 0, done = false; solid(rt); document.body.classList.add("mirror-up"); emit("mirror", { on: true });
    const down = e => { if (!e.target.closest || !e.target.closest(".jw-bar, .card, button")) drag = e.clientX; }, move = e => { if (drag != null) { turn += (e.clientX - drag) * 0.010; drag = e.clientX; } }, up = () => { drag = null; }; addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    const measure = () => { const e = card(), W = innerWidth, H = innerHeight, r = e && e.isConnected ? e.getBoundingClientRect() : { left: W, top: H }, side = r.left * H > r.top * W; fw = side ? r.left / W : 1; fh = side ? 1 : r.top / H; fx = fw / 2; fy = fh / 2; };
    rt.camFn = (r, dt, snap) => {
        if (n++ % 8 === 0) measure(); const p = place(), Q = POSES[p] || POSES.n; if (p !== was) { was = p; turn = 0; } turn += (input.lookX || 0) * dt * 2.6; t += dt; const yaw = face + turn + Math.sin(t * 0.7) * 0.10; r.faceTo = { x: o.position.x + Math.sin(yaw) * 5, z: o.position.z + Math.cos(yaw) * 5 };
        w += ((Q.hand ? 1 : 0) - w) * Math.min(1, dt * 6); if (Q.hand || w > 0.02) { const h = Q.hand || r.lulu.hand && r.lulu.hand.own || POSES.r.hand; o.updateMatrixWorld(true); o.localToWorld(v.set(h[0], h[1] + Math.sin(t * 1.3) * 0.008, h[2])); r.lulu.hand = { x: v.x, y: v.y, z: v.z, w: Math.max(0, Math.min(1, w)), lean: 0, left: !!(Q.left != null ? Q.left : r.lulu.hand && r.lulu.hand.left), own: h }; } else r.lulu.hand = null;
        const tall = Q.span / Math.max(0.3, fh * 0.96), wide = 0.62 / Math.max(0.2, fw) * innerHeight / innerWidth, span = Math.max(tall, wide), dist = 1.55, a = face + Q.yaw, k = snap ? 1 : 1 - Math.exp(-dt * 5); look.set(o.position.x, o.position.y + Q.y, o.position.z); if (Q.hand) { look.x += Math.sin(face) * 0.12 - Math.cos(face) * Q.hand[0] * -0.35; look.z += Math.cos(face) * 0.12; }
        to.set(look.x + Math.sin(a) * dist, look.y + 0.13, look.z + Math.cos(a) * dist); cam.position.lerp(to, k); r.camLook.lerp(look, k); cam.lookAt(r.camLook); cam.fov += (Math.min(62, 2 * Math.atan(span / 2 / dist) * 180 / Math.PI) - cam.fov) * k; sx += (0.5 - fx - sx) * k; sy += (0.5 - fy - sy) * k; cam.setViewOffset(innerWidth, innerHeight, sx * innerWidth, sy * innerHeight, innerWidth, innerHeight); cam.updateProjectionMatrix(); return true;
    };
    const mine = rt.camFn; return () => { if (done) return; done = true; document.body.classList.remove("mirror-up"); emit("mirror", { on: false }); removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); if (rt.camFn === mine) rt.camFn = null; cam.fov = fov0; cam.clearViewOffset(); cam.updateProjectionMatrix(); rt.lulu.hand = null; rt.faceTo = null; };
}
