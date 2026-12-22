// features/adspend/art.js — THE DRAWINGS a shop can pick for its ad (two a kind of shop), in the square's own hand (timessq/art.js: a few bold shapes
// with a dark outline, −1 … 1). They join timessq's ART, so face() draws them on the wall and in Mordy's preview alike.
import { ART } from "../timessq/art.js";
const INK = "#1B1020", TAU = Math.PI * 2;
function sh(g, fill, fn, lw = 0.07, ink = INK) { g.beginPath(); fn(g); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.lineJoin = g.lineCap = "round"; g.stroke(); } }
const el = (x, y, rx, ry = rx, a = 0) => g => g.ellipse(x, y, rx, ry, a, 0, TAU);
const rr = (x, y, w, h, r) => g => g.roundRect(x, y, w, h, r);
const pl = (...p) => g => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
const line = (c, w, ...p) => g => sh(g, null, q => { q.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) q.lineTo(p[i], p[i + 1]); }, w, c);
const shine = (g, x, y, rx, ry, a = -0.5) => sh(g, "rgba(255,255,255,.6)", el(x, y, rx, ry, a), 0);
function face(g, x, y, d, r, m = 1, look = 0) {
    for (const s of [-1, 1]) { sh(g, "#fff", el(x + s * d, y, r, r * 1.15), 0.05); sh(g, INK, el(x + s * d + look * r * 0.35, y + r * 0.1, r * 0.5), 0); sh(g, "#fff", el(x + s * d + r * 0.18, y - r * 0.12, r * 0.17), 0); }
    if (m) sh(g, "#7B1022", q => { q.arc(x, y + r * 1.5, d * 0.85 * m, 0, Math.PI); q.closePath(); }, 0.05);
}
const steam = (g, xs, y) => { for (const x of xs) sh(g, null, q => { q.moveTo(x, y); q.bezierCurveTo(x + 0.16, y - 0.12, x - 0.16, y - 0.22, x, y - 0.36); }, 0.08, "#FFFFFF"); };
const spark = (g, x, y, r) => sh(g, "#FFFFFF", q => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = i % 2 ? r * 0.3 : r; q[i ? "lineTo" : "moveTo"](x + Math.cos(a) * k, y + Math.sin(a) * k); } q.closePath(); }, 0.03);

/** Lulu herself, three looks (a smile · surprised · pointing): brown hair, a blue band, a blue top. */
function lulu(g, look) {
    sh(g, "#5D3A22", q => { q.moveTo(-0.62, 0.72); q.bezierCurveTo(-0.95, -0.3, -0.62, -0.98, 0, -0.98); q.bezierCurveTo(0.62, -0.98, 0.95, -0.3, 0.62, 0.72); q.closePath(); });
    sh(g, "#1E6FD9", q => { q.moveTo(-0.78, 0.98); q.quadraticCurveTo(-0.7, 0.6, -0.2, 0.58); q.lineTo(0.2, 0.58); q.quadraticCurveTo(0.7, 0.6, 0.78, 0.98); q.closePath(); }); sh(g, "#F3C6A0", rr(-0.14, 0.34, 0.28, 0.34, 0.08), 0.05);
    sh(g, "#FFD9B8", el(0, -0.12, 0.5, 0.54)); sh(g, "#5D3A22", q => { q.moveTo(-0.52, -0.2); q.bezierCurveTo(-0.5, -0.78, 0.5, -0.78, 0.52, -0.2); q.quadraticCurveTo(0.2, -0.36, 0.05, -0.52); q.quadraticCurveTo(-0.2, -0.3, -0.52, -0.2); }, 0.05); sh(g, null, q => q.ellipse(0, -0.3, 0.6, 0.52, 0, Math.PI * 1.1, Math.PI * 1.9), 0.13, "#4FC3F7");
    for (const s of [-1, 1]) { sh(g, "#fff", el(s * 0.2, -0.06, look === 1 ? 0.14 : 0.11, look === 1 ? 0.17 : 0.13), 0.045); sh(g, INK, el(s * 0.2 + (look === 2 ? 0.04 : 0), -0.04, 0.06), 0); sh(g, "#fff", el(s * 0.2 + 0.03, -0.08, 0.02), 0); sh(g, "#FF9E9E", el(s * 0.33, 0.14, 0.08, 0.05), 0); sh(g, null, q => { q.moveTo(s * 0.1, look === 1 ? -0.31 : -0.24); q.lineTo(s * 0.3, look === 1 ? -0.33 : -0.23); }, 0.045, "#5D3A22"); }
    if (look === 1) sh(g, "#7B1022", el(0, 0.24, 0.09, 0.13), 0.045); else sh(g, "#7B1022", q => { q.arc(0, 0.14, 0.17, 0, Math.PI); q.closePath(); }, 0.045);
    if (look === 2) { sh(g, "#1E6FD9", pl(0.5, 0.98, 0.62, 0.42, 0.82, 0.48, 0.78, 0.98), 0.055); sh(g, "#FFD9B8", el(0.74, 0.34, 0.13), 0.05); sh(g, "#FFD9B8", rr(0.8, 0.2, 0.2, 0.1, 0.05), 0.045); }
}
Object.assign(ART, {
    lulu0: g => lulu(g, 0), lulu1: g => lulu(g, 1), lulu2: g => lulu(g, 2),
    kugelpan(g) {
        steam(g, [-0.5, 0, 0.5], -0.44);
        sh(g, "#90A4AE", pl(-0.96, -0.2, 0.96, -0.2, 0.8, 0.72, -0.8, 0.72)); for (const s of [-1, 1]) sh(g, "#CFD8DC", rr(s * 0.98 - 0.12, -0.3, 0.24, 0.18, 0.06));
        sh(g, "#E0992F", q => { q.moveTo(-0.88, -0.16); for (let i = 0; i <= 8; i++) q.quadraticCurveTo(-0.88 + i * 0.22 - 0.11, -0.44 - (i % 2) * 0.05, -0.88 + i * 0.22, -0.2); q.closePath(); });
        for (let i = 0; i < 7; i++) sh(g, "#8D4B12", el(-0.68 + i * 0.22, -0.25 - (i % 2) * 0.04, 0.05, 0.028, i), 0);
        face(g, 0, 0.14, 0.24, 0.15, 1); for (const s of [-1, 1]) sh(g, "#FF8A65", el(s * 0.52, 0.36, 0.1, 0.06), 0);
    },
    kugelking(g) {
        g.save(); g.rotate(-0.06); sh(g, "#F6C453", pl(-0.72, -0.2, 0.6, -0.34, 0.86, -0.1, -0.44, 0.08)); sh(g, "#E0992F", pl(-0.72, -0.2, -0.44, 0.08, -0.44, 0.9, -0.72, 0.56)); sh(g, "#F2B13A", pl(-0.44, 0.08, 0.86, -0.1, 0.86, 0.7, -0.44, 0.9));
        for (const [x, y] of [[-0.3, 0.74], [0.02, 0.76], [0.74, 0.56], [0.72, 0.08], [-0.3, 0.2]]) sh(g, "#FFF3C4", el(x, y, 0.09, 0.028, -0.3), 0.025); face(g, 0.22, 0.28, 0.2, 0.13, 1.05);
        sh(g, "#FFD740", pl(-0.36, -0.28, -0.44, -0.86, -0.18, -0.56, 0.04, -0.98, 0.26, -0.6, 0.54, -0.92, 0.48, -0.36)); for (const [x, y, c] of [[-0.44, -0.88, "#E53935"], [0.04, -0.98, "#29B6F6"], [0.54, -0.94, "#E53935"]]) sh(g, c, el(x, y, 0.08), 0.045); g.restore();
    },
    cake(g) {
        sh(g, "#FFFFFF", el(0, 0.78, 0.94, 0.17)); sh(g, "#F48FB1", rr(-0.76, 0.12, 1.52, 0.64, 0.1)); sh(g, "#FFF3E0", rr(-0.52, -0.42, 1.04, 0.56, 0.1));
        for (const [w, y, c, n] of [[0.76, 0.12, "#FFFFFF", 6], [0.52, -0.42, "#EC407A", 4]]) sh(g, c, q => { q.moveTo(-w, y); q.lineTo(w, y); const s = 2 * w / n; for (let i = 0; i < n; i++) q.arc(w - s * (i + 0.5), y + 0.06, s / 2, 0, Math.PI); q.closePath(); }, 0.055);
        sh(g, "#FFFFFF", rr(-0.06, -0.78, 0.12, 0.36, 0.03), 0.05); sh(g, "#FFB300", q => { q.moveTo(0, -1); q.quadraticCurveTo(0.15, -0.8, 0, -0.76); q.quadraticCurveTo(-0.15, -0.8, 0, -1); }, 0.045); face(g, 0, 0.36, 0.2, 0.12, 0.9);
    },
    rugelach(g) {
        for (const [x, y, a, s] of [[-0.42, -0.38, -0.4, 0.78], [0.46, -0.26, 0.5, 0.78], [0, 0.34, 0, 1.1]]) {
            g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); sh(g, "#D68A3A", q => { q.moveTo(-0.76, 0.26); q.quadraticCurveTo(-0.6, -0.42, 0, -0.42); q.quadraticCurveTo(0.6, -0.42, 0.76, 0.26); q.quadraticCurveTo(0.4, 0.12, 0, 0.16); q.quadraticCurveTo(-0.4, 0.12, -0.76, 0.26); });
            for (const k of [-0.36, 0, 0.36]) sh(g, null, q => { q.moveTo(k * 0.7, -0.38 + Math.abs(k) * 0.24); q.quadraticCurveTo(k + 0.08, -0.1, k * 1.2, 0.13); }, 0.075, "#6D2E0E"); shine(g, -0.32, -0.2, 0.1, 0.035); g.restore();
        }
        face(g, 0, 0.24, 0.17, 0.11, 0.8); for (let i = 0; i < 12; i++) sh(g, "#FFFFFF", el(-0.8 + (i * 0.37) % 1.6, -0.7 + (i * 0.53) % 1.5, 0.025), 0);
    },
    sushi(g) {
        sh(g, "#8D4B12", rr(-0.96, 0.56, 1.92, 0.18, 0.05)); for (const s of [-1, 1]) sh(g, "#6D3A0E", rr(s * 0.6 - 0.1, 0.74, 0.2, 0.18, 0.02), 0.05);
        sh(g, "#1F3B2C", el(0, -0.06, 0.74, 0.68)); sh(g, "#FFFFFF", el(0, -0.06, 0.58, 0.53), 0.05); sh(g, "#FF7043", el(0, -0.28, 0.27, 0.17), 0.05); sh(g, "#7CB342", el(-0.24, -0.06, 0.1), 0.045); sh(g, "#FFD54F", el(0.24, -0.06, 0.1), 0.045); face(g, 0, 0.08, 0.16, 0.11, 0.9); line("#FFCCBC", 0.05, -0.14, -0.32, 0.02, -0.24)(g);
    },
    chopsticks(g) {
        sh(g, "#263238", el(0, 0.72, 0.9, 0.2)); for (const [x, c] of [[-0.44, "#FF7043"], [0.44, "#FFAB91"]]) { sh(g, "#FFFFFF", rr(x - 0.38, 0.24, 0.76, 0.42, 0.16)); sh(g, c, q => { q.moveTo(x - 0.46, 0.34); q.quadraticCurveTo(x, -0.14, x + 0.46, 0.34); q.quadraticCurveTo(x, 0.16, x - 0.46, 0.34); }); }
        g.save(); g.rotate(-0.12); sh(g, "#1F3B2C", rr(-0.36, -0.7, 0.66, 0.52, 0.14)); sh(g, "#FFFFFF", el(-0.03, -0.44, 0.22, 0.2), 0.05); face(g, -0.03, -0.47, 0.09, 0.07, 0.7); g.restore();
        line(INK, 0.17, -0.98, -0.98, 0.04, -0.6)(g); line("#D32F2F", 0.09, -0.98, -0.98, 0.04, -0.6)(g); line(INK, 0.17, -0.98, -0.62, 0.02, -0.2)(g); line("#D32F2F", 0.09, -0.98, -0.62, 0.02, -0.2)(g);
    },
    pan(g) {
        g.save(); g.rotate(-0.5); sh(g, "#5D4037", rr(0.52, -0.1, 0.62, 0.2, 0.09)); g.restore(); sh(g, "#37474F", el(-0.16, 0.14, 0.78, 0.7)); sh(g, "#546E7A", el(-0.16, 0.12, 0.62, 0.55), 0.04);
        sh(g, "#FFFFFF", q => { q.moveTo(-0.58, 0.12); q.bezierCurveTo(-0.6, -0.36, -0.1, -0.36, 0.08, -0.22); q.bezierCurveTo(0.42, -0.2, 0.34, 0.26, 0.14, 0.38); q.bezierCurveTo(-0.1, 0.62, -0.5, 0.5, -0.58, 0.12); }, 0.05); sh(g, "#FFC107", el(-0.14, 0.1, 0.28), 0.05); face(g, -0.14, 0.05, 0.1, 0.075, 0.8); steam(g, [-0.42, 0.06], -0.56);
    },
    toolbox(g) {
        sh(g, null, q => q.arc(0, -0.22, 0.3, Math.PI, 0), 0.12, "#263238"); g.save(); g.translate(-0.5, -0.4); g.rotate(-0.3); sh(g, "#A1887F", rr(-0.07, -0.1, 0.14, 0.62, 0.04)); sh(g, "#CFD8DC", rr(-0.28, -0.34, 0.56, 0.25, 0.06)); g.restore();
        g.save(); g.translate(0.56, -0.36); g.rotate(0.35); sh(g, "#CFD8DC", rr(-0.06, -0.32, 0.12, 0.62, 0.02), 0.05); sh(g, "#FFB300", rr(-0.12, -0.6, 0.24, 0.34, 0.07)); g.restore();
        sh(g, "#E53935", rr(-0.9, -0.2, 1.8, 1.02, 0.12)); sh(g, "#C62828", rr(-0.9, -0.2, 1.8, 0.3, 0.1)); sh(g, "#FFD54F", rr(-0.14, 0.0, 0.28, 0.2, 0.04), 0.05); face(g, 0, 0.38, 0.28, 0.14, 0.9);
    },
    balloons(g) {
        for (const [x, y, c, r] of [[-0.52, -0.3, "#29B6F6", 0.38], [0.52, -0.3, "#FFCA28", 0.38], [0, -0.44, "#EC407A", 0.46]]) { line("#FFFFFF", 0.04, x, y + r, 0, 0.92)(g); sh(g, c, pl(x - 0.07, y + r * 1.12 + 0.1, x + 0.07, y + r * 1.12 + 0.1, x, y + r * 1.02), 0.045); sh(g, c, el(x, y, r, r * 1.14)); shine(g, x - r * 0.42, y - r * 0.5, 0.06, 0.13, 0.6); }
        face(g, 0, -0.44, 0.16, 0.11, 1); for (const [x, y, c] of [[-0.86, 0.5, "#FF5252"], [-0.4, 0.72, "#FFEB3B"], [0.42, 0.66, "#69F0AE"], [0.86, 0.42, "#FF80AB"], [0.62, 0.92, "#40C4FF"]]) { g.save(); g.translate(x, y); g.rotate(x * 3); sh(g, c, rr(-0.09, -0.05, 0.18, 0.1, 0.02), 0.03); g.restore(); }
    },
    chicken(g) {
        g.save(); g.rotate(0.3); for (const s of [-1, 1]) { line(INK, 0.17, s * 0.13, 0.6, s * 0.22, 0.98)(g); line("#FF9100", 0.09, s * 0.13, 0.6, s * 0.22, 0.98)(g); }
        sh(g, "#FFD93B", q => { q.moveTo(-0.16, -0.5); q.quadraticCurveTo(-0.14, -0.1, -0.44, 0.24); q.quadraticCurveTo(-0.44, 0.74, 0, 0.72); q.quadraticCurveTo(0.44, 0.74, 0.44, 0.24); q.quadraticCurveTo(0.14, -0.1, 0.16, -0.5); q.closePath(); });
        for (const s of [-1, 1]) sh(g, "#FFC107", el(s * 0.44, 0.24, 0.14, 0.28, s * 0.5)); for (const x of [-0.13, 0.02, 0.17]) sh(g, "#E53935", el(x, -0.94, 0.1, 0.12), 0.05); sh(g, "#FFD93B", el(0, -0.62, 0.31, 0.3)); sh(g, "#FF9100", pl(-0.13, -0.58, 0.13, -0.58, 0, -0.34), 0.055); face(g, 0, -0.68, 0.14, 0.11, 0, 0.3); shine(g, -0.18, 0.14, 0.05, 0.16, 0.3); g.restore();
    },
    shinycar(g) {
        sh(g, "#EC407A", q => { q.moveTo(-0.96, 0.4); q.lineTo(-0.94, 0.06); q.quadraticCurveTo(-0.8, -0.1, -0.56, -0.12); q.quadraticCurveTo(-0.36, -0.52, 0, -0.52); q.quadraticCurveTo(0.4, -0.52, 0.56, -0.12); q.quadraticCurveTo(0.94, -0.08, 0.96, 0.16); q.lineTo(0.96, 0.4); q.closePath(); });
        sh(g, "#B3E5FC", q => { q.moveTo(-0.42, -0.12); q.quadraticCurveTo(-0.28, -0.4, -0.04, -0.4); q.lineTo(-0.04, -0.12); q.closePath(); }, 0.05); sh(g, "#B3E5FC", q => { q.moveTo(0.06, -0.12); q.lineTo(0.06, -0.4); q.quadraticCurveTo(0.32, -0.38, 0.42, -0.12); q.closePath(); }, 0.05);
        for (const x of [-0.52, 0.54]) { sh(g, "#263238", el(x, 0.42, 0.24)); sh(g, "#ECEFF1", el(x, 0.42, 0.11), 0.045); } sh(g, "#FFF59D", el(0.84, 0.14, 0.09), 0.045); shine(g, -0.3, 0.12, 0.3, 0.05, -0.05);
        for (const [x, y, r] of [[-0.72, -0.42, 0.24], [0.76, -0.5, 0.28], [0, -0.8, 0.2]]) spark(g, x, y, r); for (const [x, y, r] of [[-0.86, 0.74, 0.12], [-0.16, 0.78, 0.1], [0.14, 0.84, 0.13], [0.86, 0.76, 0.11]]) sh(g, "rgba(255,255,255,.9)", el(x, y, r), 0.045);
    },
    bucket(g) {
        for (const [x, y, r] of [[-0.42, -0.4, 0.27], [0.02, -0.56, 0.33], [0.44, -0.38, 0.26], [-0.72, -0.76, 0.1], [0.7, -0.8, 0.12]]) { sh(g, "#FFFFFF", el(x, y, r), 0.055); shine(g, x - r * 0.3, y - r * 0.4, r * 0.2, r * 0.12); }
        sh(g, "#039BE5", pl(-0.74, -0.22, 0.74, -0.22, 0.56, 0.88, -0.56, 0.88)); sh(g, "#4FC3F7", rr(-0.8, -0.32, 1.6, 0.2, 0.08)); sh(g, null, q => q.arc(0, -0.1, 0.72, 0.12 * Math.PI, 0.88 * Math.PI), 0.05, "#ECEFF1"); face(g, 0, 0.22, 0.22, 0.14, 1);
        g.save(); g.translate(0.62, 0.66); g.rotate(-0.25); sh(g, "#FFD54F", rr(-0.3, -0.18, 0.6, 0.36, 0.1)); for (const [x, y] of [[-0.14, -0.04], [0.06, 0.05], [0.18, -0.06]]) sh(g, "#F9A825", el(x, y, 0.04), 0); g.restore();
    },
});
export { ART };
