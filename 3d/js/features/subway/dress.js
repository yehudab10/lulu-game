// features/subway/dress.js — 🎨 WHAT MAKES A STATION THIS STATION (data.js › LOOKS[…].dress): the old Broadway one under Gelt Street (iron
// columns, a mosaic of the bridge, the market running along a strip), Times Square-ish (a dark ceiling, neon, posters lit from behind, a
// marquee round its name), Coney Island's terminal (a glass roof, flags, sand on the floor and a gull waiting for the train).
//   DRESS[id](rt, B, look, { free, column }) → tick(dt, t, P) | null     into the hall, before its boxes are baked into one mesh
//   mosaic(rt, w, h, paint) · poster(rt, ad, w, h) · floorOf(rt, id, …) · ticker(rt, w, h)      also for the platforms (track.js)
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { kit } from "../abroad/kit.js";
import { ADS } from "../timessq/data.js";
import { face } from "../timessq/art.js";
import { HALL as G } from "./data.js";
import { h01 } from "./car.js";

const X = G.x, Z = G.z, H = G.h, BACK = G.stairZ;
const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const texOf = (rt, c) => { const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const plane = (rt, tex, w, h, lit) => { const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(lit ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }))); rt.add(m); return m; };
const at = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; return m; };
export const isNight = () => ((ctx.atmos && ctx.atmos.night) || 0) > 0.5;

// ── mosaics: painted small, laid in little tiles ──
const PICS = {
    bridge(g, W, HH) {
        const s = g.createLinearGradient(0, 0, 0, HH); s.addColorStop(0, "#1D4E6B"); s.addColorStop(0.55, "#E6B35A"); s.addColorStop(0.62, "#F3D9A0"); g.fillStyle = s; g.fillRect(0, 0, W, HH);
        g.fillStyle = "#F7E7B8"; g.beginPath(); g.arc(W * 0.5, HH * 0.5, HH * 0.15, 0, 7); g.fill();
        for (let i = 0; i < 16; i++) { const h = HH * (0.1 + h01("sk" + i) * 0.26); g.fillStyle = i % 2 ? "#3F6E63" : "#2C574F"; g.fillRect(i * W / 16, HH * 0.66 - h, W / 16 + 1, h); }
        g.fillStyle = "#1F6B7A"; g.fillRect(0, HH * 0.66, W, HH); g.fillStyle = "#58A3A3"; for (let i = 0; i < 40; i++) g.fillRect(h01("wx" + i) * W, HH * (0.69 + h01("wy" + i) * 0.3), W * 0.06, 1.2);
        g.fillStyle = "#7A4327"; for (const x of [0.24, 0.72]) { g.fillRect(W * x, HH * 0.2, W * 0.05, HH * 0.62); g.fillStyle = "#9C5B36"; g.fillRect(W * x - 1, HH * 0.18, W * 0.05 + 2, 2); g.fillStyle = "#7A4327"; }
        g.fillStyle = "#5D3A22"; g.fillRect(0, HH * 0.6, W, 2.4); g.strokeStyle = "#5D3A22"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, HH * 0.45); g.quadraticCurveTo(W * 0.14, HH * 0.3, W * 0.265, HH * 0.2); g.quadraticCurveTo(W * 0.5, HH * 0.95, W * 0.745, HH * 0.2); g.quadraticCurveTo(W * 0.88, HH * 0.32, W, HH * 0.45); g.stroke();
        g.fillStyle = "#FCCC0A"; g.fillRect(W * 0.4, HH * 0.535, W * 0.2, HH * 0.062); g.fillStyle = "#3E2A18"; for (let i = 0; i < 5; i++) g.fillRect(W * (0.415 + i * 0.037), HH * 0.55, W * 0.02, 1.6);
        g.fillStyle = "#F4EFE0"; g.beginPath(); g.moveTo(W * 0.46, HH * 0.86); g.lineTo(W * 0.62, HH * 0.86); g.lineTo(W * 0.59, HH * 0.93); g.lineTo(W * 0.48, HH * 0.93); g.fill(); g.fillStyle = "#C0392B"; g.fillRect(W * 0.52, HH * 0.77, W * 0.02, HH * 0.09);
    },
    show(g, W, HH) {
        g.fillStyle = "#23104A"; g.fillRect(0, 0, W, HH); const C = ["#FF4081", "#FFEB3B", "#40C4FF", "#FF9100", "#B2FF59", "#E040FB"];
        for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; g.fillStyle = i % 2 ? "#3A1C74" : "#23104A"; g.beginPath(); g.moveTo(W / 2, HH * 0.62); g.arc(W / 2, HH * 0.62, W, a, a + Math.PI / 9); g.fill(); }
        g.fillStyle = "#12071F"; g.beginPath(); g.ellipse(W / 2, HH * 0.6, W * 0.2, HH * 0.055, 0, 0, 7); g.fill(); g.fillRect(W * 0.385, HH * 0.24, W * 0.23, HH * 0.35); g.fillStyle = "#FF4081"; g.fillRect(W * 0.385, HH * 0.48, W * 0.23, HH * 0.08);
        g.strokeStyle = "#FFEB3B"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(W * 0.22, HH * 0.9); g.lineTo(W * 0.78, HH * 0.72); g.stroke(); g.fillStyle = "#FFFFFF"; g.fillRect(W * 0.2, HH * 0.88, W * 0.06, 3); g.fillRect(W * 0.75, HH * 0.7, W * 0.05, 3);
        for (const [x, y, r, c] of [[0.15, 0.25, 0.1, 1], [0.85, 0.3, 0.12, 2], [0.12, 0.66, 0.06, 0], [0.9, 0.86, 0.07, 3], [0.72, 0.12, 0.05, 4], [0.3, 0.1, 0.05, 5]]) { g.fillStyle = C[c]; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = (k % 2 ? 0.45 : 1) * r * W * 0.8; g[k ? "lineTo" : "moveTo"](x * W + Math.cos(a) * q, y * HH + Math.sin(a) * q); } g.fill(); }
        for (let i = 0; i < 24; i++) { g.fillStyle = C[i % 6]; g.fillRect(i * W / 24, HH - 3, W / 24 + 1, 3); g.fillRect(i * W / 24, 0, W / 24 + 1, 3); }
    },
    wheel(g, W, HH) {
        const s = g.createLinearGradient(0, 0, 0, HH * 0.6); s.addColorStop(0, "#3FA9DC"); s.addColorStop(1, "#D6F1F7"); g.fillStyle = s; g.fillRect(0, 0, W, HH);
        g.fillStyle = "#FFE082"; g.beginPath(); g.arc(W * 0.85, HH * 0.2, HH * 0.12, 0, 7); g.fill();
        g.fillStyle = "#1B7FB5"; g.fillRect(0, HH * 0.6, W, HH * 0.22); for (let y = 0; y < 3; y++) { g.strokeStyle = y % 2 ? "#FFFFFF" : "#7FD3E6"; g.lineWidth = 1.6; g.beginPath(); for (let x = 0; x <= W; x += 2) g[x ? "lineTo" : "moveTo"](x, HH * (0.65 + y * 0.055) + Math.sin(x * 0.4 + y) * 1.6); g.stroke(); }
        g.fillStyle = "#F0D9A2"; g.fillRect(0, HH * 0.82, W, HH); const cx = W * 0.32, cy = HH * 0.42, r = HH * 0.33;
        g.strokeStyle = "#FFFFFF"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - r * 0.6, HH * 0.86); g.moveTo(cx, cy); g.lineTo(cx + r * 0.6, HH * 0.86); g.stroke();
        g.strokeStyle = "#E4572E"; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.lineWidth = 1; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); g.fillStyle = ["#FDD835", "#1E63C8", "#43A047"][k % 3]; g.fillRect(cx + Math.cos(a) * r - 2, cy + Math.sin(a) * r - 1.5, 4.4, 4); }
        g.strokeStyle = "#FFFFFF"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(W * 0.56, HH * 0.84); g.quadraticCurveTo(W * 0.66, HH * 0.1, W * 0.74, HH * 0.6); g.quadraticCurveTo(W * 0.8, HH * 0.9, W * 0.87, HH * 0.5); g.quadraticCurveTo(W * 0.93, HH * 0.4, W, HH * 0.8); g.stroke();
        g.fillStyle = "#FFFFFF"; for (const [x, y] of [[0.6, 0.12], [0.68, 0.2], [0.08, 0.14]]) { g.fillRect(W * x - 4, HH * y, 4, 1.6); g.fillRect(W * x + 1, HH * y, 4, 1.6); g.fillRect(W * x - 0.8, HH * y + 1.2, 2.4, 1.6); }
    },
};
export function mosaic(rt, w, h, id, frame = "#D9A441") {
    const n = 84, m = Math.round(n * h / w), q = 9, [s, g] = cv(n, m); PICS[id](g, n, m);
    const px = g.getImageData(0, 0, n, m).data, [c, o] = cv(n * q, m * q); o.fillStyle = "#8E8878"; o.fillRect(0, 0, c.width, c.height);
    for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, k = 0.86 + ((x * 7919 + y * 104729) % 97) / 97 * 0.24; o.fillStyle = `rgb(${px[i] * k | 0},${px[i + 1] * k | 0},${px[i + 2] * k | 0})`; o.fillRect(x * q + 0.4, y * q + 0.4, q - 0.8, q - 0.8); }
    o.strokeStyle = frame; o.lineWidth = q * 2; o.strokeRect(q, q, c.width - q * 2, c.height - q * 2);
    const M = plane(rt, texOf(rt, c), w, h, true); M.material.color.set("#D8D3C8"); return M;
}
/** One of the square's ads as a printed poster (tall) or a lit one. */
export function poster(rt, ad, w, h, lit = true) {
    const [c, g] = cv(384, Math.round(384 * h / w)), k = g.createLinearGradient(0, 0, c.width, c.height); k.addColorStop(0, ad.c1); k.addColorStop(1, ad.c2 || ad.c1); g.fillStyle = k; g.fillRect(0, 0, c.width, c.height);
    try { face(g, ad, h > w ? "tall" : "wide", c.width, c.height); } catch (e) { /* a drawing that isn't there: the colours stay */ }
    g.strokeStyle = "rgba(0,0,0,.55)"; g.lineWidth = 8; g.strokeRect(4, 4, c.width - 8, c.height - 8);
    const m = plane(rt, texOf(rt, c), w, h, lit); if (lit) m.material.color.set("#E6E6E6"); return m;
}
export const adsNow = () => { try { const l = ctx.timessq && ctx.timessq.ads ? ctx.timessq.ads() : null; return l && l.length ? l : ADS; } catch (e) { return ADS; } };

// ── floors ──
const FLOORS = {
    gelt(g, S) { g.fillStyle = "#8D8674"; g.fillRect(0, 0, S, S); const r = S / 16, w = r * Math.sqrt(3); for (let y = -1; y < 12; y++) for (let x = -1; x < 12; x++) { const f = ((x % 5) + 5) % 5 === 2 && ((y % 4) + 4) % 4 === 1; g.fillStyle = f ? "#1F6B4F" : h01(`h${(x + 10) % 10}${(y + 12) % 12}`) < 0.5 ? "#D8D0BC" : "#CFC6B0"; const cx = x * w + (y & 1 ? w / 2 : 0), cy = y * r * 1.5; g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g[k ? "lineTo" : "moveTo"](cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92); } g.fill(); } },
    lights(g, S) { g.fillStyle = "#34313F"; g.fillRect(0, 0, S, S); const C = ["#EDE7F6", "#FFD54F", "#FF80AB", "#80DEEA", "#8D89A0", "#6B667E"]; for (let i = 0; i < 520; i++) { g.save(); g.translate(h01("a" + i) * S, h01("b" + i) * S); g.rotate(h01("c" + i) * 6); g.fillStyle = C[i % 6]; const q = 1.5 + h01("d" + i) * 4; g.fillRect(-q / 2, -q / 3, q, q * 0.7); g.restore(); }
        g.fillStyle = "#D9A441"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = (k % 2 ? 0.44 : 1) * S * 0.16; g[k ? "lineTo" : "moveTo"](S / 2 + Math.cos(a) * q, S / 2 + Math.sin(a) * q); } g.fill(); },
    shore(g, S) { for (let k = 0; k < 4; k++) { g.fillStyle = ["#CDBFA3", "#C6B697", "#D2C5AA", "#C9BA9D"][k]; g.fillRect(0, k * S / 4, S, S / 4); g.fillStyle = "rgba(110,90,60,.35)"; g.fillRect(0, k * S / 4, S, 1.5); g.fillRect(((k * 97) % S), k * S / 4, 1.5, S / 4); } for (let i = 0; i < 420; i++) { g.fillStyle = h01("s" + i) < 0.5 ? "rgba(255,246,216,.6)" : "rgba(150,120,80,.28)"; g.fillRect(h01("x" + i) * S, h01("y" + i) * S, 2, 1.6); } },
};
export function floorOf(rt, id, x0, x1, z0, z1, size = 2.2) {
    const [c, g] = cv(256, 256); FLOORS[id](g, 256); const t = texOf(rt, c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((x1 - x0) / size, (z1 - z0) / size);
    const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(x1 - x0, z1 - z0)), rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: id === "lights" ? 0.35 : 0.75, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })));
    m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.004, (z0 + z1) / 2); m.receiveShadow = true; m.name = "SubwayFloor"; rt.add(m); return m;
}
/** The market, running along a strip: real prices (features/stocks). On Shabbos it rests. → tick(dt) */
export function ticker(rt, w, h, free) {
    const [c, g] = cv(2048, 64), t = texOf(rt, c), m = plane(rt, t, w, h, true); t.wrapS = THREE.RepeatWrapping; t.repeat.set(w / h / 32, 1); let next = 0;
    const paint = () => {
        g.fillStyle = "#0A0F0C"; g.fillRect(0, 0, 2048, 64); g.textBaseline = "middle"; g.font = "800 40px 'Courier New', monospace"; g.textAlign = "left";
        let rows = []; try { rows = free ? [] : ctx.stocks && ctx.stocks.on ? ctx.stocks.board().rows.filter(r => !r.dead) : []; } catch (e) { rows = []; }
        if (!rows.length) { g.fillStyle = "#FFD54F"; const s = free ? "NO NUMBERS TODAY. REST. · THEY WILL BE THERE LATER. · " : "BUY LOW · SELL HIGH · MIND THE STAIRS · "; for (let x = 10; x < 2048; x += 1019) g.fillText(s, x, 34, 1000); }
        else { const cell = 2048 / Math.min(8, rows.length); rows.slice(0, 8).forEach((r, i) => { const up = r.change >= 0; g.fillStyle = "#E8F5E9"; g.fillText(String(r.t).toUpperCase(), i * cell + 12, 34, cell * 0.36); g.fillStyle = up ? "#69F0AE" : "#FF6E6E"; g.fillText(`${(+r.price).toFixed(1)} ${up ? "▲" : "▼"}${Math.abs(r.change * 100).toFixed(1)}%`, i * cell + cell * 0.41, 34, cell * 0.55); }); }
        g.fillStyle = "rgba(0,0,0,.28)"; for (let y = 0; y < 64; y += 4) g.fillRect(0, y, 2048, 1); t.needsUpdate = true;
    };
    paint();
    return { mesh: m, tick(dt) { t.offset.x = (t.offset.x + dt * 0.03) % 1; if ((next += dt) > 20) { next = 0; paint(); } } };
}
/** A row of bulbs that run round a w × h frame, `n` of them. → tick(dt) */
export function marquee(rt, w, h, n, x, y, z, ry = 0, cols = ["#FFF59D", "#FF4081"]) {
    const im = rt.own(new THREE.InstancedMesh(rt.own(new THREE.SphereGeometry(0.045, 8, 6)), rt.own(new THREE.MeshBasicMaterial({ toneMapped: false })), n)), grp = new THREE.Group(), M = new THREE.Matrix4(), P = 2 * (w + h), A = cols.map(c => new THREE.Color(c)), off = A.map(c => c.clone().multiplyScalar(0.28));
    for (let i = 0; i < n; i++) { let d = i * P / n, px, py; if (d < w) { px = d - w / 2; py = h / 2; } else if ((d -= w) < h) { px = w / 2; py = h / 2 - d; } else if ((d -= h) < w) { px = w / 2 - d; py = -h / 2; } else { px = -w / 2; py = (d - w) - h / 2; } im.setMatrixAt(i, M.makeTranslation(px, py, 0)); im.setColorAt(i, A[i % 2]); }
    grp.add(im); at(grp, x, y, z, ry); rt.add(grp); let step = -1, T = 0;
    return dt => { T += dt; const s = Math.floor(T * 5); if (s === step) return; step = s; for (let i = 0; i < n; i++) im.setColorAt(i, ((i + s) % 3 ? A : off)[i % 2]); im.instanceColor.needsUpdate = true; };
}
/** Tubes of light, one draw: [w, h, d, x, y, z, colour]. */
export function neon(rt, list) {
    const im = rt.own(new THREE.InstancedMesh(rt.own(new THREE.BoxGeometry(1, 1, 1)), rt.own(new THREE.MeshBasicMaterial({ toneMapped: false })), list.length)), M = new THREE.Matrix4(), c = new THREE.Color();
    list.forEach(([w, h, d, x, y, z, k], i) => { im.setMatrixAt(i, M.makeScale(w, h, d).setPosition(x, y, z)); im.setColorAt(i, c.set(k)); }); im.frustumCulled = false; rt.add(im); return im;
}
/** Little flags on a string, sagging, from a to b: one mesh. */
export function flags(rt, a, b, sag, n) {
    const p = [], q = [], C = ["#E4572E", "#FDD835", "#1E63C8", "#43A047", "#FFFFFF"].map(x => new THREE.Color(x)), A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), u = D.clone().normalize();
    for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, s = A.clone().addScaledVector(D, k); s.y -= Math.sin(k * Math.PI) * sag; const w = D.length() / n * 0.42, c = C[i % 5]; p.push(s.x - u.x * w, s.y, s.z - u.z * w, s.x + u.x * w, s.y, s.z + u.z * w, s.x, s.y - 0.24, s.z); for (let j = 0; j < 3; j++) q.push(c.r, c.g, c.b); }
    const g = rt.own(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(q, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, rt.own(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }))); m.name = "SubwayFlags"; m.raycast = THREE.Object3D.prototype.raycast; rt.add(m); return m;
}
/** A gull on foot, in the way: walks its beat, hops off when she comes near. → tick(dt, t, P) */
export function gull(rt, path) {
    const K = kit(rt), grp = new THREE.Group(), ball = (r, sx, sy, sz, c, x, y, z) => { const m = K.box(0.01, 0.01, 0.01, c, x, y, z); m.geometry = rt.own(new THREE.SphereGeometry(r, 9, 7)); m.scale.set(sx, sy, sz); };
    ball(0.13, 0.85, 0.85, 1.7, "#FAFAFA", 0, 0.27, 0); ball(0.115, 0.9, 0.62, 1.7, "#9FA9B0", 0, 0.325, -0.04); ball(0.082, 1, 1, 1, "#FFFFFF", 0, 0.44, 0.2); K.box(0.04, 0.035, 0.13, "#F9A825", 0, 0.43, 0.31);
    for (const s of [-1, 1]) { ball(0.016, 1, 1, 1, "#111111", s * 0.062, 0.46, 0.25); K.cyl(0.012, 0.18, "#F9A825", s * 0.05, 0.09, 0, 5); K.box(0.06, 0.012, 0.09, "#F9A825", s * 0.05, 0.008, 0.03); }
    const m = K.bake(); m.raycast = THREE.Object3D.prototype.raycast; grp.add(m); rt.add(grp); let hop = 0, h = 0, len = 0; const seg = path.map((p, i) => { const q = path[(i + 1) % path.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); len += l; return l; });
    return (dt, t, P) => {
        let s = (t * 0.45) % len, i = 0; while (s > seg[i]) { s -= seg[i]; i = (i + 1) % path.length; } const a = path[i], b = path[(i + 1) % path.length], k = s / seg[i], x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k, near = Math.hypot(P.x - x, P.z - z) < 1.2;
        if (near && hop <= 0) hop = 0.55; hop = Math.max(0, hop - dt); const want = near ? Math.atan2(x - P.x, z - P.z) : Math.atan2(b[0] - a[0], b[1] - a[1]); h += Math.atan2(Math.sin(want - h), Math.cos(want - h)) * Math.min(1, dt * 8);
        grp.position.set(x, Math.sin(hop / 0.55 * Math.PI) * 0.5 + Math.abs(Math.sin(t * 7)) * 0.012, z); grp.rotation.set(Math.sin(t * 7) * 0.05, h, 0);
    };
}

// ── the three halls ──
export const DRESS = {
    /** Under Gelt Street: the oldest station in town, and it knows it. */
    gelt(rt, B, look, { free, column }) {
        floorOf(rt, "gelt", -X, X, BACK - 0.46, Z);
        for (const [x, z] of [[-2.15, 4.4], [3.0, 5.0], [-3.4, -2.6]]) { column(B, x, z, H, look.iron); rt.cols.push({ id: "col", x0: x - 0.26, x1: x + 0.26, z0: z - 0.26, z1: z + 0.26, on: true }); }
        for (const z of [-3.6, -0.4, 2.4, 5.1]) { B.box(X * 2, 0.26, 0.3, look.iron, 0, H - 0.1, z); for (const s of [-1, 1]) { const o = B.box(1.3, 0.16, 0.24, look.iron, s * (X - 0.42), H - 0.5, z); o.rotation.z = s * 0.72; } }
        for (const s of [-1, 1]) { B.box(0.05, 0.05, 11, "#D9A441", s * (X - 0.03), 2.22, 0.5); B.box(0.05, 0.05, 11, "#D9A441", s * (X - 0.03), 2.0, 0.5); }
        at(mosaic(rt, 2.3, 1.55, "bridge"), 0, 1.3, BACK - 0.39);
        // the shoe shine throne
        const x = -4.35, z = -1.75; B.box(1.0, 0.3, 1.2, "#5D3A22", x, 0.15, z); B.box(0.8, 0.3, 0.8, "#6D4527", x - 0.08, 0.45, z); B.box(0.62, 0.14, 0.62, "#A11F2B", x - 0.12, 0.67, z); B.box(0.12, 0.95, 0.66, "#A11F2B", x - 0.42, 1.12, z); B.box(0.14, 0.1, 0.72, "#D9A441", x - 0.42, 1.62, z); for (const s of [-1, 1]) { B.box(0.6, 0.07, 0.08, "#D9A441", x - 0.12, 0.95, z + s * 0.36); B.box(0.1, 0.16, 0.14, "#D9A441", x + 0.42, 0.38, z + s * 0.17); B.box(0.26, 0.04, 0.12, "#D9A441", x + 0.44, 0.48, z + s * 0.17); }
        at(B.sign(["SHOE SHINE", "your shoes have seen things"], 0, 0, 0, 1.3, 0.36, { bg: "#5D3A22", fg: "#F3D27A", font: 76, border: "#D9A441" }), -X + 0.03, 1.95 + 0.42, z, Math.PI / 2); rt.cols.push({ id: "shine", x0: -X, x1: x + 0.55, z0: z - 0.65, z1: z + 0.65, on: true });
        const k = ticker(rt, 4.2, 0.3, free); at(k.mesh, -0.25, 3.2, G.line + 0.21); B.box(4.36, 0.36, 0.08, "#26332C", -0.25, 3.2, G.line + 0.16);
        return dt => k.tick(dt);
    },
    /** Under the square: it couldn't stay dark down here either. */
    lights(rt, B, look) {
        floorOf(rt, "lights", -X, X, BACK - 0.46, Z);
        const L = []; for (const s of [-1, 1]) [["#FF4081", 2.32], ["#40C4FF", 2.5], ["#FFEB3B", 2.68]].forEach(([c, y]) => L.push([0.05, 0.05, 10.6, s * (X - 0.05), y, 0.6, c])); for (const z of [-2.6, 1.2, 4.6]) { L.push([X * 2, 0.05, 0.05, 0, H - 0.08, z, "#E040FB"], [X * 2, 0.05, 0.05, 0, H - 0.08, z + 0.35, "#40C4FF"]); }
        neon(rt, L); at(mosaic(rt, 2.3, 1.55, "show", "#FFEB3B"), 0, 1.3, BACK - 0.39);
        const run = marquee(rt, 2.72, 0.72, 34, 0, 2.5, BACK - 0.36), A = adsNow(), n = A.length, k0 = Math.floor(h01("tsq" + Math.floor(Date.now() / 6048e5)) * n);
        [[-X + 0.03, -2.9, Math.PI / 2], [-X + 0.03, -1.55, Math.PI / 2], [-X + 0.03, 4.4, Math.PI / 2], [X - 0.03, -1.5, -Math.PI / 2], [X - 0.03, 5.0, -Math.PI / 2]].forEach(([x, z, ry], i) => { at(poster(rt, A[(k0 + i * 3) % n], 1.05, 1.6), x + Math.sign(-x) * 0.03, 1.32, z, ry); B.box(0.05, 1.74, 1.19, "#111111", x, 1.32, z); });
        const run2 = marquee(rt, 2.3, 0.42, 26, G.booth.x, 2.5, G.booth.z + 1.24, 0, ["#FFF59D", "#40C4FF"]);
        return dt => { run(dt); run2(dt); };
    },
    /** The terminal at the end of the line: the sea comes in under the door. */
    shore(rt, B) {
        floorOf(rt, "shore", -X, X, -Z - 3, Z); const dark = isNight();
        // the roof is glass: the sky between white steel; high windows on both sides
        const [c, g] = cv(8, 128), k = g.createLinearGradient(0, 0, 0, 128); (dark ? ["#16224A", "#0D1533"] : ["#BFE7F7", "#8FD0EE"]).forEach((q, i) => k.addColorStop(i, q)); g.fillStyle = k; g.fillRect(0, 0, 8, 128); const sky = texOf(rt, c);
        const roof = plane(rt, sky, X * 2 - 0.3, 11, true); roof.rotation.x = Math.PI / 2; roof.position.set(0, H - 0.01, 0.4); roof.raycast = THREE.Object3D.prototype.raycast;
        for (let z = -4.8; z <= 6; z += 1.35) B.box(X * 2, 0.12, 0.1, "#F4F6F7", 0, H - 0.07, z); for (const x of [-3, -1, 1, 3]) B.box(0.08, 0.08, 11, "#DCE4E8", x, H - 0.05, 0.4);
        for (const s of [-1, 1]) { const w = plane(rt, sky, 10.4, 0.86, true); w.raycast = THREE.Object3D.prototype.raycast; at(w, s * (X - 0.012), 2.78, 0.6, -s * Math.PI / 2); for (let z = -4.6; z <= 5.8; z += 1.3) B.box(0.06, 0.95, 0.09, "#F4F6F7", s * (X - 0.03), 2.78, z); for (const y of [2.32, 3.24]) B.box(0.07, 0.07, 10.5, "#E4572E", s * (X - 0.03), y, 0.6); }
        flags(rt, [-X, 3.36, -4.0], [X, 3.36, -4.0], 0.06, 22); flags(rt, [X - 0.1, 3.25, 5.4], [X - 0.1, 3.25, -0.6], 0.22, 13); flags(rt, [-X + 0.1, 3.25, 5.4], [-X + 0.1, 3.25, 0.4], 0.22, 11);
        at(mosaic(rt, 2.3, 1.55, "wheel", "#FFFFFF"), 0, 1.3, BACK - 0.39);
        // sand blown in by the doors, an umbrella somebody will come back for, a pail
        const sg = rt.own(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), sm = rt.own(new THREE.MeshStandardMaterial({ color: "#E9D5A3", roughness: 1 })); for (const [x, z, r, h] of [[-2.4, 5.8, 1.3, 0.05], [2.9, 5.9, 1.0, 0.05], [4.7, -0.2, 0.7, 0.05]]) { const m = new THREE.Mesh(sg, sm); m.position.set(x, -0.01, z); m.scale.set(r, h, r * 0.7); m.receiveShadow = true; m.raycast = THREE.Object3D.prototype.raycast; rt.add(m); }
        { const u = rt.own(new THREE.ConeGeometry(0.62, 0.26, 12, 1, true).toNonIndexed()), n = u.attributes.position.count, q = new Float32Array(n * 3), C = ["#E4572E", "#FFF8E6"].map(x => new THREE.Color(x)); for (let i = 0; i < n; i++) { const c2 = C[Math.floor(i / 6) % 2]; q.set([c2.r, c2.g, c2.b], i * 3); } u.setAttribute("color", new THREE.BufferAttribute(q, 3)); const grp = new THREE.Group(), m = new THREE.Mesh(u, rt.own(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }))); m.position.y = 1.7; grp.add(m); const K = kit(rt); K.cyl(0.025, 1.8, "#8D6E63", 0, 0.9, 0, 6); grp.add(K.bake()); grp.position.set(-4.35, 0, -2.6); grp.rotation.set(0.1, 0, 0.2); rt.add(grp); }
        B.cyl(0.13, 0.22, "#1E63C8", -3.95, 0.11, -2.1, 12); B.cyl(0.1, 0.03, "#E9D5A3", -3.95, 0.215, -2.1, 10);
        return gull(rt, [[1.6, 4.4], [2.5, 2.2], [0.4, 2.6], [-1.0, 3.9]]);
    },
};
