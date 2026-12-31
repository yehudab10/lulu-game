// features/athome/outside.js — THE BUILDING AT NIGHT (chapter 1, the end of 1.11, and 1.12): front.js in the blue, one window after another lit, somebody in nearly every one.
//     const E = new Evening(front, { dark: 0 … 1 })      E.update(dt) · E.goes(secs): the lights come on, one after another, over so many seconds · E.on(): all of them at once
//     const O = new Out(S)      S: settle.js, in the evening. The front is built round her room (hidden until the lens is inside) · O.go(): backwards out through the window, over the Parkway, the title · O.update(dt) → false when it's over
import * as THREE from "three";
import { Front, H, pic } from "./front.js";
import { gfx } from "../../core/quality.js";
import { ensureModels } from "../../models.js";
import * as card from "../fivemin/card.js";
import { isWide } from "./still.js";
import { tone, noise } from "./sound.js";
import { BACK, dark } from "./closes.js";
import { Kit } from "../decor/props.js";
const V = THREE.Vector3, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => (k = clamp(k), k * k * (3 - 2 * k)), span = (t, a, b) => clamp((t - a) / (b - a)), dice = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export const TITLE = ["MAKE YOURSELF", "AT HOME"];
/** Eight windows as one sees them from across the street at night: a room's light, and who's in it. No two next to each other are the same. */
const CELL = 8, rooms = () => pic(CELL * 128, 192, (x, W, h) => {
    const A = ["#FFD58A", "#FFC06A", "#FFE3AE", "#F7B566", "#FFDC9C", "#9FB8E0", "#FFCB7C", "#FFE0A2"], ink = "rgba(62,34,22,.88)", mid = "rgba(120,70,36,.55)";
    // somebody against the light: neck, shoulders, arms. how: hair "bun" | "hat" | "long" | "" · side: 1 or -1, turned that way (a nose) · up: both arms in the air · hip: one hand on it · cup: something at her mouth
    const who = (o, cx, s, { hair = "", side = 0, up = false, hip = false, cup = false, wide = 1 } = {}) => {
        x.save(); x.translate(o + cx, 192); x.scale(s, s); x.fillStyle = x.strokeStyle = ink; x.lineCap = x.lineJoin = "round"; const w = (side ? 15 : 24) * wide, y = -104, dot = (a, b, r, q = r) => { x.beginPath(); x.ellipse(a, b, r, q, 0, 0, 7); x.fill(); }, arm = (...q) => { x.lineWidth = 10; x.beginPath(); x.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) x.lineTo(q[i], q[i + 1]); x.stroke(); };
        x.beginPath(); x.moveTo(-6, y + 14); x.lineTo(-6, y + 22); x.quadraticCurveTo(-w, y + 26, -w, y + 42); x.lineTo(-w * 0.82, y + 74); x.lineTo(-w * 1.05, 4); x.lineTo(w * 1.05, 4); x.lineTo(w * 0.82, y + 74); x.lineTo(w, y + 42); x.quadraticCurveTo(w, y + 26, 6, y + 22); x.lineTo(6, y + 14); x.closePath(); x.fill();
        dot(0, y, 14, 17); if (side) { x.beginPath(); x.moveTo(side * 11, y - 5); x.lineTo(side * 20, y + 4); x.lineTo(side * 11, y + 6); x.fill(); }
        if (hair === "bun") { dot(-side * 9, y - 20, 9); dot(-side * 3, y - 5, 16, 15); } if (hair === "hat") { x.fillRect(-22 + side * 4, y - 13, 44, 5); x.fillRect(-13, y - 27, 26, 16); } if (hair === "long") { x.beginPath(); x.moveTo(-17, y - 4); x.quadraticCurveTo(0, y - 32, 17, y - 4); x.lineTo(side < 0 ? 19 : side ? 6 : 19, y + (side > 0 ? 0 : 32)); x.lineTo(side > 0 ? -19 : -19, y + 32); x.closePath(); x.fill(); }
        if (up) { arm(-w + 4, y + 34, -w - 10, y + 6, -w - 4, y - 30); arm(w - 4, y + 34, w + 10, y + 6, w + 4, y - 30); } else if (cup) { arm(side * 6, y + 38, side * 30, y + 50, side * 24, y + 16); x.fillRect(side * 24 - 6, y + 2, 12, 12); } else if (hip) { arm(-w + 4, y + 36, -w - 15, y + 56, -w + 4, y + 74); arm(w - 4, y + 36, w + 1, y + 74); } else if (!side) { arm(-w + 3, y + 38, -w - 3, y + 78); arm(w - 3, y + 38, w + 3, y + 78); } x.restore();
    };
    for (let i = 0; i < CELL; i++) {
        const o = i * 128, g = x.createRadialGradient(o + 64, 50, 10, o + 64, 90, 130); g.addColorStop(0, "#FFF4D6"); g.addColorStop(0.35, A[i]); g.addColorStop(1, "#B8743C"); x.save(); x.beginPath(); x.rect(o, 0, 128, h); x.clip(); x.fillStyle = g; x.fillRect(o, 0, 128, h); if (i === 5) { x.fillStyle = "rgba(96,130,190,.72)"; x.fillRect(o, 0, 128, h); }
        if (i === 0) who(o, 60, 1, { hair: "bun", hip: true }); else if (i === 1) { who(o, 42, 1.02, { hair: "hat", side: 1 }); who(o, 90, 0.66, { hair: "long", side: -1 }); } else if (i === 2) { x.fillStyle = mid; x.fillRect(o + 14, 122, 44, 70); x.fillStyle = "#FFF6DC"; x.beginPath(); x.moveTo(o + 22, 116); x.lineTo(o + 50, 116); x.lineTo(o + 44, 88); x.lineTo(o + 28, 88); x.fill(); who(o, 90, 0.9, { side: -1, cup: true }); } else if (i === 3) who(o, 66, 0.92, { hair: "long", up: true }); else if (i === 4) { x.fillStyle = ink; x.beginPath(); x.ellipse(o + 84, 172, 24, 28, 0, 0, 7); x.fill(); x.beginPath(); x.arc(o + 84, 134, 15, 0, 7); x.fill(); x.beginPath(); x.moveTo(o + 71, 128); x.lineTo(o + 69, 108); x.lineTo(o + 82, 121); x.lineTo(o + 97, 108); x.lineTo(o + 96, 129); x.fill(); } else if (i === 5) { who(o, 44, 0.84, { side: 1, wide: 1.5 }); x.fillStyle = "#DCEBFF"; x.fillRect(o + 80, 120, 40, 30); } else if (i === 6) { x.fillStyle = mid; for (let k = 0; k < 7; k++) { x.beginPath(); x.ellipse(o + 92 + (k - 3) * 6, 124 - (k % 3) * 14, 7, 26, (k - 3) * 0.32, 0, 7); x.fill(); } who(o, 44, 0.96, { hair: "bun", side: 1, cup: true }); } else { who(o, 40, 0.62, { up: true }); who(o, 86, 1.12, { wide: 1.15 }); }
        const cu = ["#F0D9AE", "#C96F58", "", "#E7D3A6", "#D9B98C", "", "#B7A06E", "#EAD7B0"][i]; if (cu) for (const s of [0, 1]) for (let k = 0; k < 3; k++) { const w = 8 + (i % 3) * 3; x.fillStyle = cu; x.globalAlpha = 0.95; x.fillRect(s ? o + 128 - (k + 1) * w : o + k * w, 0, w, h); x.fillStyle = "rgba(70,36,20,.28)"; x.fillRect(s ? o + 128 - (k + 1) * w : o + k * w, 0, 3, h); x.globalAlpha = 1; }
        x.strokeStyle = "#5A4234"; x.lineWidth = 10; x.strokeRect(o + 4, 4, 120, h - 8); x.fillStyle = "#5A4234"; x.fillRect(o, h / 2 - 4, 128, 8); x.restore();
    }
});
const sky = () => pic(256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#101B38"); g.addColorStop(0.45, "#22335E"); g.addColorStop(0.72, "#3F4C7C"); g.addColorStop(1, "#6B5F86"); x.fillStyle = g; x.fillRect(0, 0, w, h); const R = dice(7); for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(235,240,255,${0.25 + 0.5 * R()})`; x.fillRect(R() * w, R() * h * 0.5, 1, 1.6); } });
export class Evening {
    constructor(F, { early = 0.30 } = {}) {
        this.F = F; const own = F.own; this.t = 0; this.secs = 0; F.set.scene.background = own(sky()); F.bounce.removeFromParent(); F.glass.color.set("#1B2742"); F.leafGlass.visible = F.leafPane.visible = false;          // (into hers one sees)
        const R = dice(97), T = own(rooms()), by = Array.from({ length: CELL }, () => []); let last = -1; for (const w of F.WIN) { const n = w.w > 2 ? 3 : 1; for (let j = 0; j < n; j++) { let i = Math.floor(R() * CELL); if (i === last) i = (i + 3) % CELL; last = i; by[i].push({ x: w.x + (n > 1 ? (j - 1) * w.w / 3 : 0), y: w.y, w: w.w / n, h: w.h, on: R() < early ? 0 : R() < 0.93 ? 0.05 + 0.95 * R() : 9 }); } }
        // (next door, too, a few: they sleep earlier there)
        this.all = by.map((l, i) => { const g = own(new THREE.PlaneGeometry(1, 1)), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setX(k, (i + (u.getX(k) ? 0.995 : 0.005)) / CELL); const m = new THREE.InstancedMesh(g, own(new THREE.MeshBasicMaterial({ map: T })), Math.max(1, l.length)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(); l.forEach((q, j) => { M.compose(new V(q.x, q.y, -0.185), Q, new V(q.w, q.h, 1)); m.setMatrixAt(j, M); m.setColorAt(j, OFF); }); m.count = l.length; m.frustumCulled = false; F.g.add(m); return { m, l }; });
        // across the Parkway: roofs, and lights in them
        const far = pic(1024, 192, (x, w, h) => { const Q = dice(31); x.clearRect(0, 0, w, h); let a = 0; while (a < w) { const b = 46 + Q() * 70, t = 40 + Q() * 78; x.fillStyle = ["#1D2743", "#232C4A", "#1A2340"][Math.floor(Q() * 3)]; x.fillRect(a, t, b + 1, h); for (let u = a + 8; u < a + b - 10; u += 15) for (let v = t + 10; v < h - 14; v += 19) { x.fillStyle = Q() < 0.42 ? ["#FFD487", "#FFC46A", "#A9C0E8"][Math.floor(Q() * 2.4)] : "#131B32"; x.fillRect(u, v, 7, 10); } a += b; } }), f = new THREE.Mesh(own(new THREE.PlaneGeometry(150, 20)), own(new THREE.MeshBasicMaterial({ map: own(far), transparent: true }))); f.rotation.y = PI; f.position.set(0, 9.2, 46); F.g.add(f); this.far = f; this.paint(0);
    }
    goes(secs) { this.secs = secs; this.t = 0; this.did = 0; }
    on() { this.secs = 1; this.t = 99; this.paint(1); }
    paint(k) { let n = 0; for (const { m, l } of this.all) { l.forEach((q, j) => { const s = q.on === 0 ? 1 : clamp((k - q.on) * 60); if (s > 0) n++; m.setColorAt(j, C.lerpColors(OFF, ON, s)); }); m.instanceColor.needsUpdate = true; } return n; }
    update(dt) { if (!this.secs || this.t > this.secs + 0.5) return; this.t += dt; const n = this.paint(this.t / this.secs); if (n > this.did && (this.wait = (this.wait || 0) - dt) <= 0) { this.wait = 0.10; if (this.did) tone(1500 + 500 * Math.random(), 0.02, "square", 0.012); this.did = n; } }
}
const OFF = new THREE.Color("#1A2440"), ON = new THREE.Color("#FFFFFF"), C = new THREE.Color();
/** The light on it: blue from above, a little warm from the street */
export function blue(set, k = 1) { set.hemi.color.set("#8FA6D8"); set.hemi.groundColor.set("#6A5A62"); set.hemi.intensity = 0.95 * k; set.sun.color.set("#8FB2FF"); set.sun.intensity = 0.9 * k; set.keyLevel = 0; }

const A = { near: 2.9, out: 3.5, far: 13.0, title: 8.2, end: 13.8 };
export const ready = () => ensureModels(["lulu"]);
export class Out {
    constructor(S) { this.S = S; this.sx = -S.flat.plan.lx; const bg = S.set.scene.background, F = this.F = new Front(S.R.own, S.set, { low: gfx.tier === "low" }); F.g.position.set(this.sx, -H.top, -BACK); F.opens(0); this.E = new Evening(F); this.sky = S.set.scene.background; S.set.scene.background = bg; F.g.visible = false; F.hinged.traverse(q => { if (q.isMesh) q.castShadow = false; });
        const k = new Kit(); k.box(19, 0.14, 5.9, "#F3ECDF", this.sx, 2.78, 0); const c = this.roof = k.build("Ceiling", { shadow: false }); c.traverse(q => q.geometry && S.R.own(q.geometry)); c.visible = false; S.set.add(c); this.warm = new THREE.PointLight("#FFC477", 0, 9, 1.4); this.warm.position.set(this.sx, 2.2, 0.2); S.set.add(this.warm); }
    /** Whoever sits in the kitchen, or where the lamp isn't in the window: while it's dark for a blink she has gone over there with it, for a last look out. (Only in the picture: nothing in the save has moved.) */
    over() { const S = this.S, H = S.life, sx = this.sx, free = (x0, z0, not) => { let b = null, d = 1e9; for (let u = -1.9; u <= 1.9; u += 0.1) for (let z = -1.2; z <= 1.0; z += 0.1) { const e = Math.hypot(u + sx - x0, z - z0); if (e < d && !H.full(sx + u, z, {}) && !(not && Math.hypot(sx + u - not.x, z - not.z) < 0.55)) { d = e; b = { x: sx + u, z }; } } return b || { x: x0, z: z0 }; };
        S.eats = false; Object.assign(H, { on_: null, next: null, path: [], phase: "idle", sat: 0, leaving: false, lying: false, flat_: false, wait: 1e9, h: 0 }); S.L.pose("stand", 0); const p = free(sx + 0.1, 0.1); H.p.x = p.x; H.p.z = p.z; H.h = 0; const T = S.lampsOf().find(q => q.kind === "lamp" && q.it.how === "floor"); if (T) this.lamp = { T, ...free(p.x + 0.8, p.z - 0.2, p) }; this.l1.set(p.x, 1.15, p.z); this.p1.x = sx + (p.x >= sx ? 0.54 : -0.54); this.p1.z = clamp(p.z + 2.3, 1.4, 2.3); }
    go() { const S = this.S, c = S.set.camera; this.t = 0; S.still.keep = true; S.still.open = false; S.still.drag = null; this.p0 = c.position.clone(); this.q0 = c.quaternion.clone(); this.f0 = c.fov; const w = isWide(), P = S.life.p, L = new V(P.x, 1.05, P.z), x0 = S.still.x, here = Math.abs(x0 - this.sx) < 2.3; const lit = S.lampsOf()[0]; this.cut = !here || !!(lit && lit.kind === "lamp" && Math.abs(lit.p.x - this.sx) > 3); if (this.cut) this.t = A.near - 1.2; const px = this.sx + (x0 >= this.sx ? 0.54 : -0.54);          // (through one of the four panes, not through a bar)
        this.p1 = new V(px, 1.98, 1.35); this.l1 = here ? L : new V(this.sx, 1.0, -1.2); const d = this.p1.distanceTo(this.l1); if (d < 1.7) this.p1.z += 1.7 - d; this.p1.z = Math.min(this.p1.z, 2.2); this.wide = w; S.set.camera.near = 0.05; S.set.camera.far = 400; S.set.camera.updateProjectionMatrix(); return this; }
    update(dt) {
        const S = this.S, c = S.set.camera, t = this.t += dt, w = isWide(), look = (l, up = 0) => { M.lookAt(c.position, l, UP); q.setFromRotationMatrix(M); void up; return q; }; this.E.update(dt); card.tick(dt);
        // toward her, once more; then backwards, slowly first, out between the bars, and farther and farther
        if (this.cut) { const b = A.near - 0.75; dark(t < b ? soft(span(t, b - 0.35, b - 0.05)) : 1 - soft(span(t, b + 0.1, b + 0.5))); if (t < b) return true; if (!this.went) { this.went = true; this.over(); } } if (this.lamp) { const { T, x, z } = this.lamp; T.g.position.set(x, 0, z); if (T.on) { this.warm.position.set(x, 1.5, z + 0.5); this.warm.intensity = Math.max(this.warm.intensity, 7); } }
        const a = soft(span(t, 0, A.near)); if (t < A.near && !this.cut) { c.position.lerpVectors(this.p0, this.p1, a); look(this.l1); c.quaternion.slerpQuaternions(this.q0, q, soft(a * 1.2)); this.fov(lerp(this.f0, w ? 38 : 50, a)); return true; }
        if (!this.F.g.visible) { this.F.g.visible = this.roof.visible = true; S.set.scene.background = this.sky; for (const o of [S.flat.shade]) if (o) o.castShadow = false; } if (t > A.out && !this.lit) { this.lit = true; this.E.goes(8.6); noise(2.5, 0.05, 420); }
        const u = Math.max(0, t - A.near - 0.35), T = A.far - A.near - 0.35, k = span(u, 0, T), z = lerp(this.p1.z, (w ? 76 : 70) - BACK, soft(k) ** 2.1), f = clamp((z - 4) / 60), g = soft(span(f, 0, 0.7)); c.position.set(lerp(this.p1.x, this.sx, g), lerp(this.p1.y, (w ? 17 : 19) - H.top, g), z); const l = V1.copy(this.l1).lerp(V2.set(this.sx, (w ? 20.5 : 20.5) - H.top, 0), soft(span(z, 6, 62))); c.quaternion.copy(look(l)); this.fov(lerp(w ? 38 : 50, w ? 46 : 50, g));
        const n = soft(span(z, 3, 14)); S.set.hemi.intensity = lerp(S.set.hemi.intensity, 1.0, n); S.set.sun.intensity = lerp(S.set.sun.intensity, 0.9, n); this.warm.intensity = Math.max(this.warm.intensity, 16 * soft(span(z, 2, 22)));
        if (t > A.title && !this.told) { this.told = true; card.show(TITLE, { big: true, fade: 1.0, stay: 2.6 }); } return t < A.end;
    }
    fov(f) { const c = this.S.set.camera; if (Math.abs(c.fov - f) > 1e-3) { c.fov = f; c.updateProjectionMatrix(); } }
    free() { card.clear(); }
}
const M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new V(0, 1, 0), V1 = new V(), V2 = new V();
