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
