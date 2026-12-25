// features/space/site/art.js: 🎨 what is painted: the crossed brooms, the name, the boards. Canvas only, no game state (the sheet draws them on a bare page).
import * as THREE from "three";
import { PAINT, N } from "../data.js";

export const FONT = "Fredoka, 'Baloo 2', Arial, sans-serif";
/** One line of text, made smaller until it fits w. */
export function words(g, t, x, y, px, fill, w = 0, o = {}) {
    let s = px; g.textAlign = o.align || "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.font = `${o.wt || 800} ${s}px ${FONT}`;
    if (w) while (g.measureText(t).width > w && s > 8) { s -= 1; g.font = `${o.wt || 800} ${s}px ${FONT}`; }
    if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.lw || s * 0.2; g.strokeText(t, x, y); } g.fillStyle = fill; g.fillText(t, x, y);
}
/** One broom, its handle up: middle at 0,0, `s` = its whole length. */
function broom(g, s, wood, straw, band) {
    g.fillStyle = wood; g.beginPath(); g.roundRect(-s * 0.027, -s * 0.5, s * 0.054, s * 0.72, s * 0.027); g.fill();
    g.fillStyle = straw; g.beginPath(); g.moveTo(-s * 0.055, s * 0.17); g.bezierCurveTo(-s * 0.12, s * 0.26, -s * 0.15, s * 0.4, -s * 0.155, s * 0.5); g.lineTo(s * 0.155, s * 0.5); g.bezierCurveTo(s * 0.15, s * 0.4, s * 0.12, s * 0.26, s * 0.055, s * 0.17); g.closePath(); g.fill();
    g.strokeStyle = wood; g.globalAlpha = 0.45; g.lineWidth = s * 0.011; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * s * 0.014, s * 0.25); g.lineTo(i * s * 0.042, s * 0.5); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = band; g.beginPath(); g.roundRect(-s * 0.075, s * 0.15, s * 0.15, s * 0.065, s * 0.02); g.fill();
}
/** The X: two crossed brooms, straw down. */
export function brooms(g, x, y, s, o = {}) {
    for (const k of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(k * 0.66); broom(g, s, o.wood || "#8A5636", o.straw || PAINT.mustard, o.band || PAINT.tomato); g.restore(); }
}
/** The badge: a round plate with the brooms on it. */
export function badge(g, x, y, r, P = PAINT) {
    g.fillStyle = P.mustard; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = P.teal; g.beginPath(); g.arc(x, y, r * 0.93, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = r * 0.025; g.beginPath(); g.arc(x, y, r * 0.83, 0, 7); g.stroke();
    brooms(g, x, y + r * 0.02, r * 1.5, { wood: "#FFF3DA", band: P.tomato });
}
/** SCHLEP and the brooms for its X, in one line, its middle at x, y; `px` = the letters' height. */
export function logo(g, x, y, px, fill, o = {}) {
    g.font = `800 ${px}px ${FONT}`; const t = "SCHLEP-", w = g.measureText(t).width, X = px * 0.98, all = w + X * 0.92, k = o.w && all > o.w ? o.w / all : 1; g.save(); g.translate(x, y); g.scale(k, k); g.textAlign = "left"; g.textBaseline = "middle"; if (o.stroke) { g.lineJoin = "round"; g.strokeStyle = o.stroke; g.lineWidth = px * 0.16; g.strokeText(t, -all / 2, 0); } g.fillStyle = fill; g.fillText(t, -all / 2, 0); brooms(g, -all / 2 + w + X * 0.42, -px * 0.03, X, o); g.restore();
}
export function canvas(w, h, draw, o = {}) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = o.aniso || 4; if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.userData = { g, c }; return t;
}
export { PAINT, N };

// ── the boards of the site: one sheet ──
const AT = 1024, REG = { gate: [0, 0, 760, 170], pylon: [764, 0, 256, 512], hangar: [0, 172, 760, 132], control: [0, 306, 512, 84], shop: [0, 392, 512, 84], up: [516, 306, 120, 330], line: [640, 306, 120, 206], screw: [0, 478, 256, 156], stand: [258, 478, 254, 60], tank: [258, 540, 254, 94], room: [0, 638, 1024, 128], badge: [0, 768, 256, 256], cart: [258, 768, 254, 80], booth: [258, 850, 254, 64], poster: [516, 768, 170, 256], poster2: [690, 768, 170, 256], feud: [516, 640 - 0, 0, 0], ink: [864, 768, 32, 32], door: [900, 768, 120, 200], arrow: [258, 918, 254, 102] };
delete REG.feud;
/** A board's corner in the sheet: [u0, v0, u1, v1]. */
export const uvOf = k => { const [x, y, w, h] = REG[k]; return [(x + 1.5) / AT, 1 - (y + h - 1.5) / AT, (x + w - 1.5) / AT, 1 - (y + 1.5) / AT]; };
/** later: a list to put the painting in, board by board (the site is made in small steps); left out, it's all painted at once. */
export function boards(P = PAINT, later = null) {
    return canvas(AT, AT, g => {
        const at = (k, fn) => { if (later && !at.now) { later.push(() => { at.now = true; at(k, fn); at.now = false; }); return; } const [x, y, w, h] = REG[k]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); fn(w, h); g.restore(); }, fill = (c, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); }, checks = (w, y, s, a = P.ink, b = P.cream) => { for (let i = 0; i * s < w; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, y + j * s, s + 0.5, s); } };
        g.fillStyle = P.cream; g.fillRect(0, 0, AT, AT);
        at("gate", (w, h) => { fill(P.teal, w, h); checks(w, h - 24, 12); logo(g, w / 2, 62, 96, P.cream, { w: w - 60, wood: "#FFE3B0" }); words(g, "Up. And back. Usually in that order.", w / 2, 124, 28, "#FFE9C2", w - 60, { wt: 600 }); });
        at("pylon", (w, h) => { fill(P.tomato, w, h); badge(g, w / 2, 108, 92, P); words(g, "SCHLEP", w / 2, 242, 66, P.cream, w - 24); g.fillStyle = P.cream; g.fillRect(24, 282, w - 48, 6); words(g, "ROCKETS", w / 2, 320, 40, "#FFE3B0", w - 30); words(g, "GIFT SHOP", w / 2, 364, 40, "#FFE3B0", w - 30); words(g, "KUGEL", w / 2, 408, 40, "#FFE3B0", w - 30); checks(w, h - 64, 32); });
        at("hangar", (w, h) => { fill(P.cream, w, h); logo(g, w / 2, h * 0.52, 112, P.tomato, { w: w - 30, wood: "#8A5636" }); });
        at("control", (w, h) => { fill(P.tomato, w, h); words(g, "MISSION CONTROL", w / 2, h * 0.54, 56, P.cream, w - 30); });
        at("shop", (w, h) => { fill(P.mustard, w, h); words(g, "THE GIFT SHOP", w / 2, 32, 48, P.ink, w - 40); words(g, "exit through space", w / 2, 65, 22, "#7A3B1E", w - 40, { wt: 600 }); });
        at("up", (w, h) => { fill(P.teal, w, h); words(g, "U", w / 2, 60, 104, P.cream); words(g, "P", w / 2, 152, 104, P.cream); g.fillStyle = P.mustard; g.beginPath(); g.moveTo(w / 2, 206); g.lineTo(w - 18, 262); g.lineTo(18, 262); g.fill(); g.fillRect(w / 2 - 17, 258, 34, 56); });
        at("line", (w, h) => { fill(P.mustard, w, h); g.strokeStyle = P.ink; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); ["THIS", "IS THE", "LINE"].forEach((t, i) => words(g, t, w / 2, 48 + i * 48, 40, P.ink, w - 24)); words(g, "stand behind it", w / 2, 184, 16, P.ink, w - 20, { wt: 600 }); });
        at("screw", (w, h) => { fill(P.cream, w, h); g.strokeStyle = P.teal; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); words(g, "DAYS SINCE THE LAST", w / 2, 28, 20, P.ink, w - 24); words(g, "EXTRA SCREW", w / 2, 52, 26, P.tomato, w - 24); words(g, "0", w / 2, 106, 82, P.ink); });
        at("stand", (w, h) => { fill(P.teal, w, h); words(g, "WATCH FROM HERE", w / 2, h / 2 + 2, 26, P.cream, w - 20); });
        at("tank", (w, h) => { fill(P.mustard, w, h); words(g, "WATER", w / 2, 32, 40, P.ink); words(g, "(it was tea once)", w / 2, 70, 22, P.ink, w - 20, { wt: 600 }); });
        // the room behind the glass of mission control: screens, desks, people from behind, a lamp here and there (dark by day, lit at night)
        at("room", (w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2B5D6B"); gr.addColorStop(0.55, "#4E8790"); gr.addColorStop(1, "#1F3C46"); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const x = i * 128; g.fillStyle = "#14303A"; g.fillRect(x + 14, 22, 100, 52); const cs = ["#7FE0C8", "#FFD27A", "#8FD3FF", "#FF9E7A"][i % 4]; g.strokeStyle = cs; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 20; k++) { const X = x + 20 + k * 4.4, Y = i % 3 === 0 ? 64 - Math.pow(k / 20, 2) * 36 : 48 + Math.sin(k * 0.9 + i) * 12; k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); g.fillStyle = cs; g.fillRect(x + 20, 27, 34, 4); g.fillStyle = "#12262E"; g.beginPath(); g.arc(x + 44, 88, 11, 0, 7); g.arc(x + 92, 92, 11, 0, 7); g.fill(); g.fillRect(x + 28, 98, 32, 30); g.fillRect(x + 76, 102, 32, 26); g.fillStyle = "#EAD9B0"; g.fillRect(x + 2, 6, 60, 5); } });
        at("badge", w => { fill(P.cream, w, w); badge(g, w / 2, w / 2, w * 0.47, P); });
        at("cart", (w, h) => { fill(P.tomato, w, h); words(g, "KUGEL", w / 2, 30, 46, P.cream, w - 20); words(g, "last kugel before space", w / 2, 63, 19, "#FFE3B0", w - 16, { wt: 600 }); });
        at("booth", (w, h) => { fill(P.ink, w, h); words(g, "ARE YOU ON THE LIST?", w / 2, h / 2 + 2, 24, P.mustard, w - 16); });
        at("poster", (w, h) => { fill("#1E3A5C", w, h); g.fillStyle = "#F4E9C8"; for (let i = 0; i < 26; i++) g.fillRect((i * 53) % w, (i * 37) % 150, 2, 2); g.fillStyle = P.mustard; g.beginPath(); g.arc(w / 2, 250, 130, 0, 7); g.fill(); g.fillStyle = P.cream; g.beginPath(); g.arc(w / 2, 96, 34, 0, 7); g.fill(); g.fillStyle = P.tomato; g.beginPath(); g.arc(w / 2, 96, 34, Math.PI * 1.15, Math.PI * 1.85); g.fill(); words(g, "GO FAR.", w / 2, 176, 30, P.ink, w - 20); words(g, "CALL YOUR MOTHER.", w / 2, 210, 18, P.ink, w - 14); });
        at("poster2", (w, h) => { fill(P.teal, w, h); brooms(g, w / 2, 86, 120, { wood: "#FFE3B0" }); words(g, "NOTHING GOES UP", w / 2, 176, 20, P.cream, w - 14); words(g, "FROM A DIRTY FLOOR", w / 2, 202, 20, P.cream, w - 14); words(g, "Mrs. Besen", w / 2, 234, 16, "#FFE3B0", w - 14, { wt: 600 }); });
        at("ink", (w, h) => fill(P.ink, w, h)); at("door", (w, h) => { fill("#2B5D6B", w, h); g.fillStyle = "#7FB9C0"; g.fillRect(8, 10, w / 2 - 12, h - 16); g.fillRect(w / 2 + 4, 10, w / 2 - 12, h - 16); g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(10, 90); g.lineTo(50, 12); g.lineTo(34, 12); g.lineTo(10, 60); g.fill(); g.fillStyle = P.mustard; g.fillRect(w / 2 - 12, 96, 5, 34); g.fillRect(w / 2 + 7, 96, 5, 34); });
        at("arrow", (w, h) => { fill(P.cream, w, h); words(g, "← hangar · shop", w / 2, 28, 24, P.ink, w - 16); words(g, "mission control →", w / 2, 60, 24, P.ink, w - 16); words(g, "↑ space", w / 2, 88, 22, P.tomato, w - 16); });
    }, { aniso: 8 });
}
/** The big clock by the stand: what is next, how long, what everybody ought to be doing. s = { head, time, sub, hot } */
export function clockFace(g, w, h, s, P = PAINT) {
    g.fillStyle = "#1B2A33"; g.fillRect(0, 0, w, h); g.fillStyle = P.tomato; g.fillRect(0, 0, w, h * 0.2); words(g, s.head, w / 2, h * 0.107, h * 0.125, P.cream, w * 0.94);
    const t = s.time, n = t.length, cw = Math.min(w * 0.17, w * 0.92 / n), x0 = w / 2 - cw * n / 2; for (let i = 0; i < n; i++) { const c = t[i], x = x0 + i * cw; if (c !== ":" && c !== " ") { g.fillStyle = "#0E181E"; g.beginPath(); g.roundRect(x + cw * 0.05, h * 0.27, cw * 0.9, h * 0.47, cw * 0.1); g.fill(); g.fillStyle = "#24363F"; g.beginPath(); g.roundRect(x + cw * 0.05, h * 0.27, cw * 0.9, h * 0.235, [cw * 0.1, cw * 0.1, 0, 0]); g.fill(); } words(g, c, x + cw / 2, h * 0.52, h * 0.42, s.hot ? "#FFC062" : "#FFF3DA", cw * 0.86); if (c !== ":" && c !== " ") { g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(x + cw * 0.05, h * 0.5, cw * 0.9, h * 0.012); } }
    words(g, s.sub, w / 2, h * 0.87, h * 0.1, s.hot ? "#FFC062" : "#BFD6D8", w * 0.94, { wt: 600 });
}
