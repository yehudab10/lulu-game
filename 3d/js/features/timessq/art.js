// features/timessq/art.js — THE DRAWINGS on the screens: every company's picture as a few bold shapes with a dark outline (our own logos,
// never a real one), and the three faces of an ad (wide: picture + name · wide: the line · tall: all of it). Drawn on clear ground: the
// colours behind move in the screens' shader. Units: a drawing fills −1 … 1.
const INK = "#1B1020";
const TAU = Math.PI * 2;
/** Fill + outline a path (fn draws it). */
function sh(g, fill, fn, lw = 0.07, ink = INK) { g.beginPath(); fn(g); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.lineJoin = g.lineCap = "round"; g.stroke(); } }
const el = (x, y, rx, ry = rx, a = 0) => g => g.ellipse(x, y, rx, ry, a, 0, TAU);
const rr = (x, y, w, h, r) => g => g.roundRect(x, y, w, h, r);
const pl = (...p) => g => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
function eyes(g, x, y, d, r, look = 0) { for (const s of [-1, 1]) { sh(g, "#fff", el(x + s * d, y, r, r * 1.15), 0.05); sh(g, INK, el(x + s * d + look * r * 0.35, y + r * 0.1, r * 0.5), 0); sh(g, "#fff", el(x + s * d + look * r * 0.35 + r * 0.18, y - r * 0.12, r * 0.17), 0); } }
function smile(g, x, y, r, open = false) { if (open) sh(g, "#7B1022", q => { q.arc(x, y, r, 0, Math.PI); q.closePath(); }, 0.05); else sh(g, null, q => q.arc(x, y, r, 0.15 * Math.PI, 0.85 * Math.PI), 0.07); }
const shine = (g, x, y, rx, ry, a = -0.5) => sh(g, "rgba(255,255,255,.55)", el(x, y, rx, ry, a), 0);

export const ART = {
    phone(g) {
        g.save(); g.rotate(-0.16);
        sh(g, "#263238", rr(-0.5, -0.92, 1, 1.84, 0.16)); sh(g, "#FFF8E1", rr(-0.42, -0.78, 0.84, 1.42, 0.05), 0.03);
        sh(g, "#FF9100", el(0, -0.05, 0.3, 0.36)); sh(g, "#43A047", el(0.12, -0.46, 0.16, 0.08, -0.5), 0.05); shine(g, -0.12, -0.18, 0.05, 0.1);
        eyes(g, 0, -0.08, 0.11, 0.075); smile(g, 0, 0.06, 0.1);
        for (const s of [-1, 1]) sh(g, "#ECEFF1", el(s * 0.15, 0.78, 0.075), 0.04); g.restore();
    },
    plane(g) {
        g.save(); g.rotate(-0.2);
        sh(g, "#1565C0", pl(-0.62, -0.2, -0.98, -0.72, -0.72, -0.74, -0.36, -0.2)); sh(g, "#FFFFFF", q => { q.moveTo(-0.85, -0.18); q.quadraticCurveTo(0.6, -0.42, 0.98, 0.05); q.quadraticCurveTo(0.7, 0.36, -0.4, 0.3); q.quadraticCurveTo(-0.75, 0.24, -0.85, -0.18); });
        sh(g, "#1565C0", pl(-0.05, 0.1, -0.5, 0.78, -0.24, 0.8, 0.38, 0.12)); for (let i = 0; i < 5; i++) sh(g, "#80D8FF", el(-0.42 + i * 0.2, -0.08, 0.06, 0.07), 0.04);
        sh(g, "#80D8FF", q => { q.moveTo(0.62, -0.12); q.quadraticCurveTo(0.8, -0.06, 0.84, 0.03); q.lineTo(0.62, 0.02); q.closePath(); }, 0.045);
        g.restore();
        sh(g, "#FFB74D", rr(-0.2, -0.95, 0.78, 0.4, 0.08)); sh(g, "#8D4B12", rr(-0.2, -0.95, 0.78, 0.13, 0.06), 0.05); for (let i = 0; i < 3; i++) sh(g, null, q => { q.moveTo(-0.08 + i * 0.22, -0.68); q.quadraticCurveTo(0.02 + i * 0.22, -0.78, 0.1 + i * 0.22, -0.68); }, 0.035, "#B26A00");
        sh(g, null, q => { q.moveTo(-0.1, -0.55); q.lineTo(-0.02, -0.26); q.moveTo(0.48, -0.55); q.lineTo(0.42, -0.36); }, 0.045);
    },
    pizza(g) {
        g.save(); g.rotate(0.12);
        sh(g, "#FFD54F", pl(-0.78, -0.55, 0.78, -0.55, 0.02, 0.95)); sh(g, "#C97B33", rr(-0.92, -0.85, 1.84, 0.4, 0.2));
        for (const [x, y, r] of [[-0.42, -0.2, 0.15], [0.42, -0.24, 0.14], [0.02, 0.45, 0.13]]) sh(g, "#E53935", el(x, y, r), 0.05);
        eyes(g, 0, -0.1, 0.16, 0.12); smile(g, 0, 0.1, 0.13, true); sh(g, "#FFD54F", q => { q.moveTo(-0.3, 0.38); q.quadraticCurveTo(-0.36, 0.7, -0.28, 0.72); q.quadraticCurveTo(-0.2, 0.7, -0.22, 0.52); }, 0.05); g.restore();
    },
    herring(g) {
        sh(g, "#E1F5FE", rr(-0.62, -0.62, 1.24, 1.5, 0.16)); sh(g, "#F9A825", rr(-0.7, -0.92, 1.4, 0.34, 0.08));
        for (const [x, y, a, c] of [[-0.18, -0.12, 0.35, "#78909C"], [0.16, 0.24, -0.3, "#90A4AE"], [-0.1, 0.58, 0.2, "#607D8B"]]) { g.save(); g.translate(x, y); g.rotate(a); sh(g, c, pl(-0.3, 0, -0.52, -0.15, -0.52, 0.15), 0.05); sh(g, c, el(0, 0, 0.36, 0.14), 0.05); sh(g, "#fff", el(0.2, -0.02, 0.055), 0.03); sh(g, INK, el(0.21, -0.02, 0.025), 0); g.restore(); }
        shine(g, -0.48, 0.1, 0.05, 0.4, 0);
    },
    star(g) {
        sh(g, "#FFC107", q => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.45 : 0.98, a = -Math.PI / 2 + i * Math.PI / 5; q[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r + 0.06); } q.closePath(); }, 0.09);
        eyes(g, 0, -0.06, 0.18, 0.13); smile(g, 0, 0.14, 0.18, true); for (const s of [-1, 1]) sh(g, "#FF8A65", el(s * 0.36, 0.14, 0.09, 0.06), 0); shine(g, -0.16, -0.5, 0.05, 0.13, 0.35);
    },
    umbrella(g) {
        sh(g, null, q => { q.moveTo(0, -0.1); q.lineTo(0, 0.72); q.arc(-0.14, 0.72, 0.14, 0, Math.PI); }, 0.11, "#5D4037");
        sh(g, "#EC407A", q => { q.arc(0, 0, 0.94, Math.PI, 0); for (let i = 0; i < 4; i++) q.arc(0.705 - i * 0.47, 0, 0.235, 0, Math.PI, true); q.closePath(); });
        sh(g, "#F8BBD0", q => { q.moveTo(0, -0.94); q.quadraticCurveTo(-0.5, -0.6, -0.47, 0); q.arc(-0.235, 0, 0.235, Math.PI, 0); q.quadraticCurveTo(0.1, -0.6, 0, -0.94); }, 0.05); sh(g, "#5D4037", el(0, -0.96, 0.06), 0.04);
        sh(g, "#212121", pl(-0.98, -0.86, -0.6, -0.98, -0.5, -0.7, -0.88, -0.6), 0.05); for (let i = 0; i < 4; i++) sh(g, "#fff", rr(-0.86 + i * 0.085, -0.78 - i * 0.02, 0.06, 0.12, 0.01), 0.02);
    },
    cone(g) {
        sh(g, "#263238", el(0, 0.72, 0.95, 0.24)); sh(g, "#4FC3F7", el(0, 0.7, 0.72, 0.15), 0.04);
        sh(g, "#8D4B12", q => { q.moveTo(-0.7, 0.36); q.lineTo(0.7, 0.36); q.quadraticCurveTo(0.5, 0.74, 0.2, 0.74); q.lineTo(-0.3, 0.74); q.quadraticCurveTo(-0.6, 0.7, -0.7, 0.36); });
        sh(g, "#FF6D00", pl(-0.32, 0.34, -0.09, -0.86, 0.09, -0.86, 0.32, 0.34)); for (const [y, w] of [[-0.45, 0.155], [-0.02, 0.235]]) sh(g, "#fff", pl(-w - 0.03, y + 0.16, -w, y, w, y, w + 0.03, y + 0.16), 0.045);
        eyes(g, 0, 0.0 - 0.18, 0.1, 0.075); sh(g, "#ECEFF1", pl(0.42, 0.34, 0.42, -0.5, 0.94, 0.1, 0.46, 0.14), 0.05);
    },
    radiator(g) {
        for (let i = 0; i < 5; i++) sh(g, "#ECEFF1", rr(-0.8 + i * 0.32, -0.42, 0.28, 1.06, 0.14)); sh(g, "#B0BEC5", rr(-0.86, 0.6, 1.72, 0.14, 0.05), 0.05); for (const s of [-1, 1]) sh(g, "#78909C", rr(s * 0.62 - 0.09, 0.72, 0.18, 0.2, 0.03), 0.05);
        eyes(g, 0, -0.04, 0.17, 0.12, 0.6); sh(g, "#7B1022", el(0, 0.28, 0.15, 0.2), 0.05); sh(g, "#EF9A9A", el(0, 0.38, 0.09, 0.07), 0);
        for (const [x, a] of [[-0.55, -0.2], [0, 0], [0.5, 0.2]]) { g.save(); g.translate(x, -0.62); g.rotate(a); sh(g, null, q => { q.moveTo(0, 0.05); q.bezierCurveTo(0.16, -0.08, -0.16, -0.18, 0, -0.32); }, 0.075, "#FFFFFF"); g.restore(); }
        sh(g, null, q => { q.moveTo(-0.24, -0.26); q.lineTo(-0.08, -0.2); q.moveTo(0.24, -0.26); q.lineTo(0.08, -0.2); }, 0.06);
    },
    minivan(g) {
        sh(g, "#CFD8DC", q => { q.moveTo(-0.95, 0.42); q.lineTo(-0.95, -0.1); q.quadraticCurveTo(-0.9, -0.55, -0.5, -0.58); q.lineTo(0.2, -0.58); q.quadraticCurveTo(0.44, -0.55, 0.62, -0.16); q.quadraticCurveTo(0.95, -0.1, 0.96, 0.18); q.lineTo(0.96, 0.42); q.closePath(); });
        sh(g, "#4FC3F7", pl(-0.8, -0.12, -0.74, -0.42, -0.36, -0.42, -0.36, -0.12), 0.05); sh(g, "#4FC3F7", pl(-0.26, -0.12, -0.26, -0.42, 0.14, -0.42, 0.42, -0.12), 0.05);
        for (const x of [-0.5, 0.56]) { sh(g, "#263238", el(x, 0.44, 0.23)); sh(g, "#ECEFF1", el(x, 0.44, 0.1), 0.04); }
        sh(g, "#FFEB3B", el(0.88, 0.1, 0.08, 0.1), 0.045); sh(g, "#FFD54F", el(-0.02, 0.14, 0.2)); g.fillStyle = INK; g.font = "900 0.3px Fredoka, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", -0.02, 0.16);
        for (const [x, y] of [[-0.62, -0.82], [-0.2, -0.92], [0.2, -0.8]]) sh(g, "#FFD54F", el(x, y, 0.11, 0.11), 0.05);
    },
    paper(g) {
        g.save(); g.rotate(-0.08); sh(g, "#FFFDF5", pl(-0.76, -0.9, 0.7, -0.9, 0.78, 0.86, -0.7, 0.9)); g.fillStyle = "#B71C1C"; g.font = "900 0.34px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Shmooze", 0, -0.64, 1.3);
        g.fillStyle = INK; g.fillRect(-0.62, -0.42, 1.24, 0.03); g.font = "900 0.3px Fredoka, Arial"; g.fillText("HUH?!", 0.0, -0.2, 1.2);
        sh(g, "#FFCC80", rr(-0.6, 0.02, 0.6, 0.7, 0.03), 0.04); sh(g, "#FFE0B2", el(-0.3, 0.36, 0.17, 0.2), 0.04); eyes(g, -0.3, 0.32, 0.07, 0.055); sh(g, "#7B1022", el(-0.3, 0.47, 0.05, 0.06), 0.03); g.fillStyle = "#90A4AE"; for (let i = 0; i < 6; i++) g.fillRect(0.1, 0.06 + i * 0.12, i % 3 === 2 ? 0.34 : 0.52, 0.05); g.restore();
    },
    coach(g) {
        sh(g, "#FFFFFF", rr(-0.96, -0.52, 1.92, 0.96, 0.14)); g.fillStyle = "#00838F"; g.fillRect(-0.92, 0.08, 1.84, 0.16); g.fillStyle = "#FFB300"; g.fillRect(-0.92, 0.26, 1.84, 0.07);
        for (let i = 0; i < 5; i++) sh(g, "#26C6DA", rr(-0.86 + i * 0.3, -0.4, 0.25, 0.36, 0.04), 0.045); sh(g, "#80DEEA", rr(0.66, -0.42, 0.26, 0.5, 0.05), 0.05);
        for (const x of [-0.6, -0.34, 0.56]) { sh(g, "#263238", el(x, 0.48, 0.17)); sh(g, "#CFD8DC", el(x, 0.48, 0.07), 0.03); }
        sh(g, "#FFE0B2", el(0.12, -0.24, 0.1, 0.11), 0.04); sh(g, INK, rr(0.02, -0.4, 0.2, 0.08, 0.02), 0); sh(g, null, q => { q.moveTo(-1, -0.7); q.lineTo(-0.6, -0.7); q.moveTo(-0.9, -0.84); q.lineTo(-0.3, -0.84); }, 0.06, "#FFFFFF");
    },
    bagel(g) {
        sh(g, "#E0A050", q => { q.ellipse(0, 0, 0.94, 0.86, 0, 0, TAU); q.moveTo(0.3, 0); q.ellipse(0, 0, 0.3, 0.27, 0, 0, TAU, true); }, 0.09); shine(g, -0.5, -0.46, 0.24, 0.08, -0.7);
        for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.46 + (i * 7 % 5) * 0.085; sh(g, i % 3 ? "#FFF8E1" : INK, el(Math.cos(a) * r, Math.sin(a) * r * 0.92, 0.05, 0.026, a), 0.015); }
        eyes(g, 0, -0.52, 0.18, 0.11); smile(g, 0, 0.5, 0.17, true);
    },
    seltzer(g) {
        g.save(); g.rotate(0.1); sh(g, "#40C4FF", rr(-0.34, -0.5, 0.68, 1.42, 0.24)); sh(g, "#CFD8DC", rr(-0.2, -0.8, 0.4, 0.34, 0.06)); sh(g, "#CFD8DC", pl(0.18, -0.74, 0.6, -0.72, 0.62, -0.5, 0.5, -0.5, 0.48, -0.6, 0.18, -0.6), 0.055);
        sh(g, "#FFFFFF", rr(-0.34, -0.02, 0.68, 0.46, 0.02), 0.05); g.fillStyle = "#D50000"; g.font = "900 0.27px Fredoka, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("GREPS", 0, 0.22, 0.6); shine(g, -0.2, -0.26, 0.05, 0.16, 0); g.restore();
        for (const [x, y, r] of [[-0.68, -0.5, 0.12], [-0.8, -0.05, 0.08], [-0.62, 0.35, 0.1], [0.76, 0.1, 0.12], [0.62, 0.5, 0.08], [0.85, -0.25, 0.07]]) { sh(g, "rgba(255,255,255,.75)", el(x, y, r), 0.045); }
    },
    neck(g) {
        sh(g, "#FFCC80", rr(-0.17, -0.45, 0.34, 1.0, 0.06)); sh(g, "#26A69A", q => { q.moveTo(-0.8, 0.94); q.quadraticCurveTo(-0.72, 0.48, -0.17, 0.46); q.lineTo(0.17, 0.46); q.quadraticCurveTo(0.72, 0.48, 0.8, 0.94); q.closePath(); });
        for (let i = 0; i < 3; i++) sh(g, "#FFFFFF", rr(-0.25, -0.14 + i * 0.19, 0.5, 0.17, 0.07), 0.05);
        g.save(); g.translate(0.02, -0.52); g.rotate(-0.55); sh(g, "#FFCC80", el(0, 0, 0.42, 0.36)); sh(g, "#5D4037", q => { q.arc(-0.02, -0.02, 0.43, Math.PI * 0.62, Math.PI * 1.55); q.quadraticCurveTo(-0.16, -0.1, -0.24, 0.3); }, 0.06); eyes(g, 0.16, -0.1, 0.12, 0.09, 0.8); sh(g, "#7B1022", el(0.2, 0.16, 0.07, 0.09), 0.045); g.restore();
    },
    bags(g) {
        for (const [x, y, s, c] of [[-0.42, 0.1, 0.8, "#D32F2F"], [0.4, 0.0, 1, "#FFC107"]]) { sh(g, null, q => q.arc(x, y - 0.38 * s, 0.2 * s, Math.PI, 0), 0.08, "#ECEFF1"); sh(g, c, pl(x - 0.42 * s, y - 0.38 * s, x + 0.42 * s, y - 0.38 * s, x + 0.5 * s, y + 0.8 * s, x - 0.5 * s, y + 0.8 * s)); g.fillStyle = x > 0 ? INK : "#fff"; g.font = `900 ${0.62 * s}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("S", x, y + 0.24 * s); }
    },
    heart(g) {
        sh(g, "#E53935", q => { q.moveTo(0, 0.86); q.bezierCurveTo(-1.3, 0.0, -0.86, -1.0, -0.3, -0.76); q.quadraticCurveTo(-0.06, -0.66, 0, -0.42); q.quadraticCurveTo(0.06, -0.66, 0.3, -0.76); q.bezierCurveTo(0.86, -1.0, 1.3, 0.0, 0, 0.86); }, 0.09);
        shine(g, -0.46, -0.4, 0.1, 0.19, 0.6); g.fillStyle = "#fff"; g.font = "900 0.62px Fredoka, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NU", 0, 0.02);
    },
    candles(g) { for (const x of [-0.42, 0.42]) { sh(g, "#ECEFF1", rr(x - 0.09, -0.2, 0.18, 0.72, 0.04), 0.03); sh(g, "#C9A227", rr(x - 0.24, 0.52, 0.48, 0.12, 0.05), 0.03); sh(g, "#C9A227", pl(x - 0.07, 0.62, x + 0.07, 0.62, x + 0.18, 0.92, x - 0.18, 0.92), 0.03); sh(g, "rgba(255,193,7,.25)", el(x, -0.42, 0.26, 0.34), 0); sh(g, "#FFC107", q => { q.moveTo(x, -0.72); q.quadraticCurveTo(x + 0.17, -0.38, x, -0.24); q.quadraticCurveTo(x - 0.17, -0.38, x, -0.72); }, 0); sh(g, "#FFF8E1", el(x, -0.36, 0.045, 0.09), 0); } },
    blank(g) { sh(g, null, rr(-0.8, -0.6, 1.6, 1.2, 0.1), 0.07, "#ECEFF1"); g.fillStyle = "#ECEFF1"; g.font = "900 1px Fredoka, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 0, 0.05); },
    none() { },
};

/** Words in a box: as big as they fit on 1 … `max` lines; dark outline so they read on any moving colour. */
export function words(g, text, x, y, w, h, ink, max = 2, edge = null) {
    if (!text) return;
    const W = text.split(" "), font = s => `900 ${s}px "Fredoka", "Arial Black", Arial, sans-serif`;
    const air = s => { if ("letterSpacing" in g) g.letterSpacing = `${(s * 0.035).toFixed(2)}px`; };       // (room for the outline between an I and a V)
    let best = null;
    const tryLines = n => { // split into n lines as even as they come
        const out = []; let rest = W.slice(); const total = text.length;
        for (let i = n; i > 1; i--) { const goal = rest.join(" ").length / i; let l = [rest.shift()]; while (rest.length > i - 1 && (l.join(" ") + " " + rest[0]).length <= goal + 2) l.push(rest.shift()); out.push(l.join(" ")); }
        out.push(rest.join(" ")); return total ? out.filter(Boolean) : out;
    };
    for (let n = 1; n <= Math.min(max, W.length); n++) { const L = tryLines(n); g.font = font(100); air(100); const wide = Math.max(...L.map(l => g.measureText(l).width)) / 100, s = Math.min(w / wide, h / (L.length * 1.06)); if (!best || s > best.s) best = { s, L }; }
    const s = best.s; g.font = font(s); air(s); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    const dark = edge || (lum(ink) > 0.5 ? "rgba(20,8,30,.9)" : "rgba(255,255,255,.95)");
    best.L.forEach((l, i) => { const yy = y + (i - (best.L.length - 1) / 2) * s * 1.02 + s * 0.04; g.lineWidth = s * 0.14; g.strokeStyle = dark; g.strokeText(l, x, yy); g.fillStyle = ink; g.fillText(l, x, yy); });
}
const lum = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11) / 255; };
/** One face of an ad into a w × h cell at (0, 0): "wide" (picture + name) · "line" (the words) · "tall". */
export function face(g, ad, kind, w, h) {
    const pic = (cx, cy, r) => { g.save(); g.translate(cx, cy); g.scale(r, r); (ART[ad.art] || ART.blank)(g); g.restore(); };
    if (kind === "tall") {
        if (!ad.line) { pic(w / 2, h * 0.36, w * 0.36); words(g, ad.name, w / 2, h * 0.76, w * 0.9, h * 0.3, ad.ink, 2); return; }
        words(g, ad.name, w / 2, h * 0.135, w * 0.9, h * 0.2, ad.ink, 2); pic(w / 2, h * 0.49, w * 0.42); words(g, ad.line, w / 2, h * 0.855, w * 0.9, h * 0.22, ad.ink, 3);
    } else if (kind === "line") words(g, ad.line || ad.name, w / 2, h / 2, w * 0.92, h * 0.86, ad.ink, 3);
    else if (ad.art === "none") words(g, ad.name, w / 2, h / 2, w * 0.86, h * 0.8, ad.ink, 2);
    else { pic(h * 0.5, h * 0.5, h * 0.42); words(g, ad.name, h + (w - h) * 0.47, h / 2, (w - h) * 0.9, h * 0.8, ad.ink, 3); }
}
