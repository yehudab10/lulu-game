// features/insure/art.js — ☂️ what is drawn: the umbrella, the card she hands out of the window, page 40 (small), the sign over window 2. Canvas only.
const F = "Fredoka, Arial, sans-serif", S = "Georgia, serif";
export function umbrella(g, x, y, r, col = "#26A69A", ink = "#263238") {
    g.save(); g.lineJoin = g.lineCap = "round"; g.strokeStyle = ink; g.lineWidth = r * 0.1; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, Math.PI, 0); for (let i = 3; i >= 0; i--) g.quadraticCurveTo(x - r + (i + 0.5) * r * 0.5, y + r * 0.24, x - r + i * r * 0.5, y); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + r * 0.8); g.arc(x + r * 0.16, y + r * 0.8, r * 0.16, Math.PI, 0, true); g.stroke(); g.restore();
}
/** what: "insHers" | "insIma" | "insDealer" | "insBerel" | "insLibrary" */
export function drawCard(g, w, h, what) {
    const txt = (s, x, y, px, col, al = "left", f = F) => { g.fillStyle = col; g.font = `bold ${px}px ${f}`; g.textAlign = al; g.textBaseline = "middle"; g.fillText(s, x, y); };
    if (what === "insDealer") { g.fillStyle = "#FFFDE7"; g.fillRect(0, 0, w, h); g.strokeStyle = "#EF6C00"; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10); txt("INSURED", w / 2, h * 0.4, w * 0.18, "#EF6C00", "center"); txt("ask my cousin", w / 2, h * 0.72, w * 0.11, "#5D4037", "center"); return; }
    if (what === "insLibrary") { g.fillStyle = "#5C6BC0"; g.fillRect(0, 0, w, h); txt("LIBRARY", w / 2, h * 0.4, w * 0.18, "#FFFFFF", "center"); g.fillStyle = "#FFFFFF"; for (let i = 0; i < 14; i++) g.fillRect(w * 0.16 + i * w * 0.05, h * 0.62, i % 3 ? 3 : 5, h * 0.2); return; }
    g.fillStyle = what === "insBerel" ? "#E0F2F1" : "#FFFFFF"; g.fillRect(0, 0, w, h); g.fillStyle = "#00897B"; g.fillRect(0, 0, w, h * 0.3); txt(what === "insBerel" ? "NEBECH MUTAL" : "NEBECH MUTUAL", w * 0.06, h * 0.16, w * 0.105, "#FFFFFF");
    umbrella(g, w * 0.2, h * 0.62, w * 0.12); txt(what === "insIma" ? "IMA" : "LULU", w * 0.42, h * 0.5, w * 0.15, "#263238"); txt(what === "insIma" ? "& other" : "CAR", w * 0.42, h * 0.76, w * 0.1, "#546E7A");
    if (what === "insBerel") { g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.moveTo(w * 0.55, 0); g.lineTo(w * 0.75, 0); g.lineTo(w * 0.45, h); g.lineTo(w * 0.25, h); g.fill(); }
}
export function drawSign(g, w, h, [a, b]) {
    g.fillStyle = "#00695C"; g.fillRect(0, 0, w, h); g.strokeStyle = "#B2DFDB"; g.lineWidth = h * 0.04; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); umbrella(g, h * 0.62, h * 0.52, h * 0.27, "#80CBC4", "#FFFFFF");
    g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#FFFFFF"; g.font = `900 ${h * 0.4}px ${F}`; g.fillText(a, h * 1.12, h * 0.38); let s = h * 0.2; g.font = `700 ${s}px ${F}`; while (g.measureText(b).width > w - h * 1.35 && s > 6) { s *= 0.95; g.font = `700 ${s}px ${F}`; } g.fillStyle = "#B2DFDB"; g.fillText(b, h * 1.14, h * 0.74);
}
/** Text broken into lines no wider than `max`. */
export function wrap(g, t, max) { const out = []; let l = ""; for (const w of String(t).split(" ")) { const q = l ? `${l} ${w}` : w; if (g.measureText(q).width > max && l) { out.push(l); l = w; } else l = q; } if (l) out.push(l); return out; }
/** Page 40 at its own (rude) size. lines: [[number, text]] · y of line i as a share of the page: lineY(i, n) */
export const TOPY = 0.24, BOTY = 0.86, lineY = (i, n) => TOPY + (BOTY - TOPY) * (n > 1 ? i / (n - 1) : 0);
export function drawPage(g, w, h, d) {
    g.fillStyle = "#FFFDF5"; g.fillRect(0, 0, w, h); g.fillStyle = "#00695C"; g.fillRect(0, 0, w, h * 0.012); umbrella(g, w * 0.13, h * 0.085, w * 0.055); g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = "#263238"; g.font = `bold ${w * 0.062}px ${S}`; g.fillText(d.head, w * 0.23, h * 0.07); g.fillStyle = "#00695C"; g.font = `bold ${w * 0.042}px ${F}`; g.fillText(d.title, w * 0.23, h * 0.115);
    g.fillStyle = "#B0BEC5"; g.fillRect(w * 0.08, h * 0.155, w * 0.84, 2);
    if (d.lines) { g.font = `${w * 0.0185}px ${S}`; g.fillStyle = "#455A64"; d.lines.forEach(([n, t], i) => { const y = h * lineY(i, d.lines.length); g.fillText(`${n}.  ${t}`, w * 0.1, y); g.fillStyle = "rgba(69,90,100,0.28)"; for (const k of [0.014, 0.024]) g.fillRect(w * 0.13, y + h * k, w * (0.5 + ((n * 7) % 5) * 0.06), 1); g.fillStyle = "#455A64"; }); g.font = `italic ${w * 0.015}px ${S}`; g.fillStyle = "#90A4AE"; g.fillText(d.foot, w * 0.1, h * 0.955); }
    if (d.big) { g.fillStyle = "#263238"; let y = h * 0.21; for (const t of d.big) { g.font = `${w * 0.043}px ${S}`; g.fillText("•", w * 0.09, y); for (const l of wrap(g, t, w * 0.76)) { g.fillText(l, w * 0.14, y); y += h * 0.043; } y += h * 0.018; } g.font = `bold ${w * 0.072}px ${F}`; g.fillStyle = "#00695C"; g.fillText(d.price, w * 0.09, h * 0.6); g.fillStyle = "#263238"; g.fillRect(w * 0.12, h * 0.84, w * 0.76, 2.5); g.font = `${w * 0.034}px ${S}`; g.fillText("X", w * 0.085, h * 0.825); g.fillStyle = "#90A4AE"; g.fillText("sign here. The pen stays on the chain.", w * 0.12, h * 0.875); sign(g, w, h, d.ink || 0); }
    if (d.stamp) { g.save(); g.translate(w * 0.62, h * 0.68); g.rotate(-0.2); g.globalAlpha = 0.86; g.strokeStyle = g.fillStyle = d.stamp[1]; g.lineWidth = w * 0.012; g.strokeRect(-w * 0.27, -h * 0.05, w * 0.54, h * 0.1); g.textAlign = "center"; g.font = `900 ${w * 0.085}px ${F}`; let s = w * 0.085; while (g.measureText(d.stamp[0]).width > w * 0.5) { s *= 0.94; g.font = `900 ${s}px ${F}`; } g.fillText(d.stamp[0], 0, h * 0.004); g.restore(); }
}
// "Lulu", in one breath, as a line of points (0…1)
const INK = (() => {
    const q = [[0.1, 0.04], [0.06, 0.35], [0.03, 0.74], [0.06, 0.86], [0.19, 0.82], [0.245, 0.5], [0.24, 0.78], [0.3, 0.86], [0.37, 0.74], [0.385, 0.5], [0.385, 0.8], [0.43, 0.84], [0.51, 0.5], [0.545, 0.14], [0.51, 0.06], [0.485, 0.45], [0.49, 0.8], [0.53, 0.84], [0.585, 0.5], [0.58, 0.78], [0.64, 0.86], [0.71, 0.74], [0.725, 0.5], [0.725, 0.8], [0.79, 0.86], [0.98, 0.6]], p = [];
    for (let i = 0; i < q.length - 1; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)]; for (let k = 0; k < 5; k++) { const t = k / 5; p.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } }
    return p.concat([q[q.length - 1]]);
})();
export function sign(g, w, h, k) { const n = Math.floor(INK.length * Math.min(1, k)); if (n < 2) return; g.save(); g.strokeStyle = "#1A237E"; g.lineWidth = w * 0.011; g.lineCap = g.lineJoin = "round"; g.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = INK[i]; g[i ? "lineTo" : "moveTo"](w * (0.16 + x * 0.56), h * (0.725 + y * 0.115)); } g.stroke(); g.restore(); }
export const penAt = k => { const [x, y] = INK[Math.min(INK.length - 1, Math.floor(INK.length * Math.min(1, k)))]; return [0.16 + x * 0.56, 0.725 + y * 0.115]; };
/** What the glass shows: the lines big, `at` = where it stands (a line's number, with a fraction). */
export function drawGlass(g, w, h, lines, at) {
    g.fillStyle = "#FFFEFA"; g.fillRect(0, 0, w, h); g.textAlign = "left"; g.textBaseline = "middle"; const px = h * 0.27; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
    for (let i = Math.floor(at) - 1; i <= Math.ceil(at) + 1; i++) { if (!lines[i]) continue; const y = h / 2 + (i - at) * h * 1.15; if (y < -h || y > h * 2) continue; g.fillStyle = "#00695C"; g.font = `bold ${px}px ${S}`; g.fillText(`${lines[i][0]}.`, w * 0.03, y); g.fillStyle = "#1c262b"; g.font = `${px}px ${S}`; const l = wrap(g, lines[i][1], w * 0.82); l.forEach((t, k) => g.fillText(t, w * 0.14, y + (k - (l.length - 1) / 2) * px * 1.12)); }
    g.restore(); const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "rgba(120,170,190,0.30)"); s.addColorStop(0.25, "rgba(255,255,255,0)"); s.addColorStop(0.8, "rgba(255,255,255,0)"); s.addColorStop(1, "rgba(120,170,190,0.25)"); g.fillStyle = s; g.fillRect(0, 0, w, h);
}
