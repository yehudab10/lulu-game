// features/artblock — the shop signs, painted by hand (a canvas): one sheet for the block, each front its own board.
import * as THREE from "three";
import { SIGNS } from "./data.js";
const F = `Fredoka, "Arial Rounded MT Bold", Arial, sans-serif`;
export const COLS = 2, ROWS = 8;
/** list: [{ name, sub }] → a CanvasTexture; cell i is cellOf(i). */
export function signSheet(list, small = false, big = false) {
    const k = small ? 0.5 : big ? 1 : 0.75, W = 2048 * k, H = 1024 * k, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d"); g.scale(k, k);
    list.forEach((s, i) => { const x = (i % COLS) * 1024, y = Math.floor(i / COLS) * 128; g.save(); g.translate(x, y + 9); g.beginPath(); g.rect(0, 0, 1024, 110); g.clip(); board(g, 1024, 110, s, SIGNS[i % SIGNS.length], i); g.restore(); });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = small ? 1 : 2;
    return t;
}
export const cellOf = i => ({ u: (i % COLS) / COLS, v: (Math.floor(i / COLS) * 128 + 9) / 1024, w: 1 / COLS, h: 110 / 1024 });
function rnd(i) { let a = i * 7919 + 13; return () => (a = (a * 16807) % 2147483647) / 2147483647; }
function board(g, w, h, s, L, i) {
    const R = rnd(i + 1);
    g.fillStyle = L.bg; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${R() < 0.5 ? "255,255,255" : "0,0,0"},${0.02 + R() * 0.035})`; g.fillRect(R() * w - 60, R() * h, 60 + R() * 260, 1 + R() * 3); }     // (brush marks)
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,255,255,.12)"); gr.addColorStop(0.4, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(0,0,0,.16)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = L.sub; g.lineWidth = 3; round(g, 12, 9, w - 24, h - 18, 12); g.stroke();
    const name = String(s.name || ""), sub = String(s.sub || ""); g.textAlign = "center"; g.textBaseline = "middle";
    let fs = sub ? 58 : 70; g.font = `700 ${fs}px ${F}`; const max = w - 190; const tw = g.measureText(name).width; if (tw > max) { fs *= max / tw; g.font = `700 ${fs}px ${F}`; }
    const y = sub ? 44 : h / 2 + 3, hw = Math.min(max, g.measureText(name).width) / 2;
    if (L.style === "gold") { g.fillStyle = "rgba(0,0,0,.45)"; g.fillText(name, w / 2 + 4, y + 5); g.fillStyle = L.sub; g.fillText(name, w / 2 + 1.5, y + 2); }
    else { g.fillStyle = "rgba(0,0,0,.20)"; g.fillText(name, w / 2 + 3, y + 4); }
    g.fillStyle = L.fg; g.fillText(name, w / 2, y);
    if (sub) { g.font = `600 27px ${F}`; g.fillStyle = L.sub; g.fillText(sub, w / 2, h - 25, max); }
    // a flourish either side of the name
    for (const d of [-1, 1]) { const x = w / 2 + d * (hw + 38), e = w / 2 + d * (w / 2 - 34); if (Math.abs(e - x) < 14) continue; g.strokeStyle = L.sub; g.lineWidth = 3.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(e, y); g.stroke(); g.fillStyle = L.sub; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x - d * 9, y); g.lineTo(x, y + 8); g.lineTo(x + d * 9, y); g.fill(); }
}
function round(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
