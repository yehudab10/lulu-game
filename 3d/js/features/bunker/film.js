// features/bunker/film.js — 🎬 the one film: HOW TO OPEN A CAN (1974), drawn a frame at a time on the bunker's screen. t < 0 = the countdown card waiting.
import { FILM, FILM_END } from "./data.js";
import { words, TAU } from "./kit.js";

export const LEN = FILM.reduce((n, s) => n + s[0], 0) + 5;
const INK = "#3A2A20", PAPER = "#E9D9B0", SEPIA = "#C9A56B";
function can(g, x, y, s, open = 0) { g.fillStyle = "#B0A28C"; g.beginPath(); g.ellipse(x, y + s, s * 0.7, s * 0.2, 0, 0, TAU); g.fill(); g.fillRect(x - s * 0.7, y - s, s * 1.4, s * 2); g.fillStyle = "#8C3B2E"; g.fillRect(x - s * 0.7, y - s * 0.55, s * 1.4, s * 1.1); g.beginPath(); g.ellipse(x, y + s * 0.55, s * 0.7, s * 0.16, 0, 0, TAU); g.fill(); words(g, "CAN", x, y, s * 0.55, PAPER); g.fillStyle = "#D9CDB4"; g.beginPath(); g.ellipse(x, y - s, s * 0.7, s * 0.2, 0, 0, TAU); g.fill(); if (open) { g.fillStyle = "#5A3D27"; g.beginPath(); g.ellipse(x, y - s, s * 0.56, s * 0.15, 0, 0, TAU); g.fill(); g.save(); g.translate(x + s * 0.56, y - s); g.rotate(-open * 1.1); g.fillStyle = "#D9CDB4"; g.beginPath(); g.ellipse(-s * 0.56, 0, s * 0.58, s * 0.12, 0, 0, TAU); g.fill(); g.restore(); } }
function opener(g, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = INK; g.lineWidth = s * 0.16; g.lineCap = "round"; g.beginPath(); g.moveTo(-s, s * 0.12); g.lineTo(0, 0); g.moveTo(-s, -s * 0.16); g.lineTo(0, 0); g.stroke(); g.fillStyle = "#7C8A83"; g.beginPath(); g.arc(0, 0, s * 0.24, 0, TAU); g.fill(); g.restore(); }
function gary(g, x, y, s, t) { g.fillStyle = "#6E7F78"; g.beginPath(); g.roundRect(x - s * 0.6, y + s * 0.5, s * 1.2, s * 1.2, s * 0.3); g.fill(); g.fillStyle = "#E3B98F"; g.beginPath(); g.ellipse(x, y, s * 0.46, s * 0.56, 0, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(x, y - s * 0.42, s * 0.48, s * 0.24, 0, Math.PI, TAU); g.fill(); g.fillRect(x - s * 0.2, y + s * 0.16, s * 0.4, s * 0.1); for (const q of [-1, 1]) { g.beginPath(); g.arc(x + q * s * 0.17, y - s * 0.03, s * (Math.sin(t * 1.7) > 0.95 ? 0.015 : 0.05), 0, TAU); g.fill(); } }
/** One picture of it. seen: how often she's watched it (the last card keeps count). */
export function frame(g, w, h, t, seen) {
    const s = h * 0.17; g.fillStyle = SEPIA; g.fillRect(0, 0, w, h); const v = g.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.62); v.addColorStop(0, "rgba(255,244,210,.75)"); v.addColorStop(1, "rgba(80,50,30,.5)"); g.fillStyle = v; g.fillRect(0, 0, w, h);
    const cap = q => { g.fillStyle = "rgba(43,30,22,.86)"; g.fillRect(0, h * 0.8, w, h * 0.2); words(g, q, w / 2, h * 0.9, h * 0.078, "#FFF3D0", w * 0.92); };
    if (t < 0) { const n = 3 - (Math.floor(-t) % 3); g.strokeStyle = INK; g.lineWidth = 3; for (const r of [0.38, 0.32]) { g.beginPath(); g.arc(w / 2, h / 2, h * r, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); words(g, String(n), w / 2, h * 0.52, h * 0.42, INK); return; }
    let i = 0, u = t; while (i < FILM.length && u >= FILM[i][0]) u -= FILM[i++][0];
    if (i >= FILM.length) { words(g, FILM_END(seen), w / 2, h * 0.46, h * 0.15, INK, w * 0.88); words(g, "a Regulation Lunch Board picture", w / 2, h * 0.66, h * 0.06, INK, w * 0.8); }
    else {
        const [d, k, say] = FILM[i], q = u / d, cx = w / 2, cy = h * 0.42;
        if (k === "title") { g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(w * 0.08, h * 0.12, w * 0.84, h * 0.7); words(g, "HOW TO", cx, h * 0.32, h * 0.11, INK); words(g, "OPEN A CAN", cx, h * 0.5, h * 0.17, INK, w * 0.76); words(g, "1974 · PART ONE OF ONE", cx, h * 0.69, h * 0.06, INK); }
        else { cap(say);
            if (k === "can") can(g, cx, cy, s * 1.3); if (k === "look") can(g, cx, cy + s * q * 0.3, s * (1.2 + q * 1.4)); if (k === "opener") { can(g, w * 0.68, cy, s); opener(g, w * 0.4, cy, s * 1.5, Math.sin(u * 5) * 0.4); }
            if (k === "turn") { can(g, cx, cy + s * 0.3, s * 1.25); opener(g, cx - s * 0.5, cy - s, s * 1.2, u * 3.2); } if (k === "stop") { can(g, cx + Math.sin(u * 30) * 5, cy + s * 0.3, s * 1.25); opener(g, cx - s * 0.5, cy - s, s * 1.2, u * 14); }
            if (k === "man") { gary(g, cx, cy - s * 0.3, s * 1.35, u); opener(g, cx + s * 1.3, cy + s * 0.5, s, 0.5 + Math.sin(u * 2) * 0.1); } if (k === "open") { can(g, cx, cy + s * 0.3, s * 1.25, Math.min(1, q * 2.5)); } if (k === "wait") { can(g, w * 0.36, cy + s * 0.3, s, 1); can(g, w * 0.66, cy + s * 0.3, s); g.strokeStyle = "#A8323A"; g.lineWidth = h * 0.03; g.beginPath(); g.arc(w * 0.66, cy + s * 0.2, s * 1.35, 0, TAU); g.moveTo(w * 0.66 - s * 0.95, cy - s * 0.75); g.lineTo(w * 0.66 + s * 0.95, cy + s * 1.15); g.stroke(); }
        }
    }
    // the print is fifty years old
    const f = Math.floor(t * 14); g.fillStyle = "rgba(40,28,20,.5)"; for (let j = 0; j < 7; j++) { const a = Math.sin(f * 12.9 + j * 78.2) * 43758.5, b = a - Math.floor(a); g.fillRect(((b * 7919) % 1) * w, ((b * 104729) % 1) * h, 2 + j % 3, 2 + (j * 3) % 5); } if (f % 23 < 3) { g.fillStyle = "rgba(255,250,230,.35)"; g.fillRect(((f * 0.37) % 1) * w, 0, 2, h); } g.fillStyle = `rgba(60,36,20,${0.05 + 0.05 * Math.abs(Math.sin(f * 1.3))})`; g.fillRect(0, 0, w, h);
}
