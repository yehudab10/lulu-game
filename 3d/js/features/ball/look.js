// features/ball — what is drawn at a hoop while she's near it: the ball + its shadow on the ground, the net (and the rim / the board where the place has none),
// the arc and the 21 in chalk, the meter beside her. One small group a hoop; built off to the side, its shaders asked for by core/warm.js.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models } from "../../models.js";
import { keep, freeTree } from "../../core/kept.js";
import { BALL, METER } from "./rules.js";

let M = null;
const flat = (color, o = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
function ballTex() {
    const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d");
    g.fillStyle = "#E8701A"; g.fillRect(0, 0, 128, 64); g.fillStyle = "rgba(120,45,0,.35)"; for (let y = 1; y < 64; y += 3) for (let x = (y % 2) * 1.5; x < 128; x += 3) g.fillRect(x, y, 1, 1);
    g.strokeStyle = "#2A1608"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 32); g.lineTo(128, 32); for (const x of [0, 64, 128]) { g.moveTo(x, 0); g.lineTo(x, 64); } g.stroke();
    for (const x of [32, 96]) { g.beginPath(); g.ellipse(x, 32, 15, 26, 0, 0, 7); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function mats() {
    if (M) return M;
    M = { ball: new THREE.MeshStandardMaterial({ map: ballTex(), roughness: 0.75 }), blob: flat("#000000", 0.32), chalk: flat("#FFFFFF", 0.75), rim: new THREE.MeshStandardMaterial({ color: "#FF6D00", roughness: 0.4 }), white: new THREE.MeshStandardMaterial({ color: "#FAFAFA", roughness: 0.6 }), red: new THREE.MeshStandardMaterial({ color: "#E53935", roughness: 0.6 }),
        net: new THREE.LineBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.85 }) };
    for (const m of Object.values(M)) keep(m, "shared"); keep(M.ball.map, "shared");
    M.sphere = keep(new THREE.SphereGeometry(BALL.r, 18, 12), "shared"); M.disc = keep(new THREE.CircleGeometry(BALL.r * 1.15, 14).rotateX(-Math.PI / 2), "shared");
    const p = new THREE.Group(); p.add(new THREE.Mesh(M.sphere, M.ball)); models.ballProp = p;          // (the puppet strangers see)
    return M;
}
/** A net of cord: two spirals the other way round, narrowing. */
function net() {
    const p = [], N = 10, H = 0.4, L = 4, at = (i, l, d) => { const a = (i + d * l * 0.5) / N * Math.PI * 2, r = BALL.rim * (1 - 0.42 * Math.pow(l / L, 0.7)); return [Math.cos(a) * r, -H * l / L, Math.sin(a) * r]; };
    for (let i = 0; i < N; i++) for (let l = 0; l < L; l++) for (const d of [-1, 1]) p.push(...at(i, l, d), ...at(i, l + 1, d));
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return new THREE.LineSegments(g, M.net);
}
export function drawMark(T, best) {
    const c = T.can, g = c.getContext("2d"); g.clearRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = "rgba(255,255,255,.92)"; g.lineWidth = 7; g.textAlign = "center"; g.textBaseline = "middle";
    g.beginPath(); g.arc(128, 100, 74, 0.1, 6.3); g.stroke(); g.font = "bold 84px Fredoka, Arial, sans-serif"; g.fillText("21", 128, 104);
    if (best && best.n > 0) { g.font = "bold 24px Fredoka, Arial, sans-serif"; g.fillText(`${String(best.who || "").slice(0, 12)}: ${best.n} shots`, 128, 208); }
    T.markTex.needsUpdate = true;
}
export function dress(site) {
    const m = mats(), g = new THREE.Group(); g.name = "BallSite"; g.position.set(site.x, site.floor, site.z); g.rotation.y = site.rot;
    const T = { g, ball: new THREE.Mesh(m.sphere, m.ball), blob: new THREE.Mesh(m.disc, m.blob), net: null, swish: 0, n: 0 };
    T.ball.castShadow = true; g.add(T.ball, T.blob); T.blob.renderOrder = 2;
    const y = site.h - site.floor;
    T.net = net(); T.net.position.y = y - 0.01; g.add(T.net);
    if (site.rim) { const r = new THREE.Mesh(new THREE.TorusGeometry(BALL.rim, 0.02, 6, 18), m.rim); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, site.off - BALL.rim), m.rim); b.position.set(0, y, -(site.off + BALL.rim) / 2); g.add(b); }
    if (site.board && ctx.gfx && ctx.gfx.tier === "low") {          // (LOW leaves the houses' small things out: the hoop we play on is drawn)
        const b = new THREE.Mesh(new THREE.BoxGeometry(site.bw, site.bh, 0.05), m.white); b.position.set(0, site.by - site.floor, -site.off - 0.03); const q = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 0.02), m.red); q.position.set(0, site.by - site.floor - 0.08, -site.off); g.add(b, q);
        const r = new THREE.Mesh(new THREE.TorusGeometry(BALL.rim, 0.02, 5, 14), m.rim); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r);
    }
    // the arc, as far as the ground goes
    { const p = [], ix = [], r = site.arc, a1 = Math.asin(Math.min(1, (site.ax - 0.15) / r)), N = 28; for (let i = 0; i <= N; i++) { const a = -a1 + 2 * a1 * i / N; for (const q of [r - 0.04, r + 0.04]) p.push(Math.sin(a) * q, 0.014, Math.cos(a) * q); if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
      const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); const l = new THREE.Mesh(q, m.chalk); l.renderOrder = 1; g.add(l); }
    // 21, in chalk
    { const c = T.can = document.createElement("canvas"); c.width = c.height = 256; T.markTex = new THREE.CanvasTexture(c); T.markTex.colorSpace = THREE.SRGBColorSpace; const q = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: T.markTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); q.position.set(site.mark[0], 0.015, site.mark[1]); q.renderOrder = 1; T.mark = q; g.add(q); drawMark(T, null); }
    ctx.scene.add(g);
    return T;
}
export function undress(T) { if (!T) return; freeTree(T.g); if (T.g.parent) T.g.removeFromParent(); T.markTex.dispose(); }

const _ax = new THREE.Vector3(), _q = new THREE.Quaternion();
/** The ball at (x, y, z) of the hoop's frame, rolling by how it moves; its shadow under it. */
export function setBall(T, x, y, z, dt, on = true) {
    const o = T.ball, p = o.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
    if (d > 0.0005 && d < 1.2 && dt > 0) o.quaternion.premultiply(_q.setFromAxisAngle(_ax.set(dz / d, 0, -dx / d), d / (y > 0.3 ? 0.3 : BALL.r)));
    p.set(x, y, z); o.visible = T.blob.visible = on;
    if (on) { T.blob.position.set(x, 0.016, z); const s = 1.25 + Math.min(1.2, y * 0.3); T.blob.scale.set(s, 1, s); }
}
export function tickNet(T, dt) { if (T.swish > 0) { T.swish = Math.max(0, T.swish - dt); const s = T.swish; T.net.scale.set(1 + Math.sin(s * 26) * 0.1 * s, 1 + Math.sin(s * 22) * 0.35 * s, 1 + Math.sin(s * 26) * 0.1 * s); } }

// ── the meter: a bar beside her, the green where to let go, a needle that climbs ──
let MT = null;
const HI = 1.15, WIDE = 0.17;
function pill(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return new THREE.ShapeGeometry(s, 4); }
export function meter() {
    if (MT) return MT;
    const g = new THREE.Group(), q = (geo, color, o, z) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = 900 + z; m.position.z = z * 0.001; g.add(m); return m; };
    MT = { g, rim: q(pill(WIDE + 0.05, HI + 0.05, 0.1), "#FFFFFF", 0.95, 0), back: q(pill(WIDE, HI, 0.08), "#24303A", 0.95, 1), green: q(new THREE.PlaneGeometry(WIDE, 1), "#4CD964", 1, 2), needle: q(new THREE.PlaneGeometry(WIDE + 0.12, 0.05), "#FFFFFF", 1, 3), fade: 0 };
    g.visible = false; g.name = "BallMeter"; ctx.scene.add(g); return MT;
}
/** t: seconds held, w: half the green, done: she let go (the bar says how it was, and fades). */
export function setMeter(t, w, x, y, z, done = null) {
    const m = meter(), at = v => (Math.min(METER.full, v) / METER.full - 0.5) * (HI - 0.06), cam = ctx.camera;
    if (!m.g.parent) ctx.scene.add(m.g);
    m.g.visible = true; m.g.quaternion.copy(cam.quaternion); const up = cam.aspect < 0.8; _ax.set(up ? 0.5 : 0.62, up ? 0.3 : 0, 0).applyQuaternion(cam.quaternion); m.g.position.set(x + _ax.x, y + _ax.y, z + _ax.z);
    m.green.scale.y = 2 * w / METER.full * HI; m.green.position.y = at(METER.mid); m.needle.position.y = at(t);
    m.needle.material.color.set(done == null ? "#FFFFFF" : done ? "#4CD964" : "#FF6B5E"); m.rim.material.color.set(done ? "#4CD964" : "#FFFFFF"); const s = (done ? 1.1 : 1) * (up ? 0.82 : 1); m.g.scale.setScalar(s); m.fade = done == null ? 0 : 0.55;
}
export function tickMeter(dt) { if (MT && MT.g.visible && MT.fade > 0 && (MT.fade -= dt) <= 0) MT.g.visible = false; }
export function hideMeter() { if (MT) MT.g.visible = false; }
