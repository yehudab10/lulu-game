// features/casino/art.js — 🎨 the casino's DRAWN art (AGENTS golden rule 12: drawn, not emoji): every reel symbol, the
// playing cards, the dice faces and the coin, as canvas paths in the game's chunky cartoon style (a dark outline, flat
// fills, one highlight). Pure drawing — callers pass a 2D context; nothing here touches the scene.

const INK = "#2B1B2E";
function outline(g, w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); }
function blob(g, fill, w) { g.fillStyle = fill; g.fill(); outline(g, w); }
function shine(g, x, y, r) { g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(x, y, r, r * 0.6, -0.6, 0, 7); g.fill(); }
function star(g, cx, cy, R, r, n = 5) {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r : R; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
    g.closePath();
}

/** Draw reel symbol `key` centred at (cx, cy), about `s` px tall. Unknown keys draw nothing. */
export function drawSymbol(g, key, cx, cy, s) {
    const u = s / 100, w = Math.max(2, 5 * u);
    g.save(); g.translate(cx, cy); g.scale(u, u);
    const W = 5;
    switch (key) {
        case "pickle": {
            g.save(); g.rotate(-0.5);
            g.beginPath(); g.ellipse(0, 0, 22, 44, 0, 0, 7); blob(g, "#7CB342", W);
            g.fillStyle = "#558B2F"; for (const [x, y] of [[-8, -24], [9, -8], [-6, 10], [8, 26], [-2, -38]]) { g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }
            shine(g, -9, -18, 6); g.restore(); break;
        }
        case "cherry": {
            g.beginPath(); g.moveTo(-14, 4); g.quadraticCurveTo(-6, -30, 12, -40); g.moveTo(16, 8); g.quadraticCurveTo(12, -20, 12, -40); outline(g, W);
            g.beginPath(); g.ellipse(18, -40, 14, 7, -0.5, 0, 7); blob(g, "#66BB6A", 4);
            for (const [x, y] of [[-16, 20], [16, 24]]) { g.beginPath(); g.arc(x, y, 20, 0, 7); blob(g, "#E53935", W); shine(g, x - 7, y - 7, 5); }
            break;
        }
        case "bell": {
            g.beginPath(); g.moveTo(-34, 26); g.quadraticCurveTo(-30, 14, -26, -6); g.quadraticCurveTo(-22, -40, 0, -40); g.quadraticCurveTo(22, -40, 26, -6);
            g.quadraticCurveTo(30, 14, 34, 26); g.closePath(); blob(g, "#FFC107", W);
            g.beginPath(); g.arc(0, 32, 9, 0, 7); blob(g, "#FFA000", W);
            g.beginPath(); g.arc(0, -44, 6, 0, 7); blob(g, "#FFA000", 4);
            shine(g, -12, -18, 7); break;
        }
        case "star": star(g, 0, 2, 44, 20); blob(g, "#FFD54F", W); shine(g, -10, -8, 7); break;
        case "seven": {
            g.font = `900 92px Fredoka, "Arial Black", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
            g.lineWidth = 12; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText("7", 0, 4);
            g.fillStyle = "#E53935"; g.fillText("7", 0, 4); break;
        }
        case "diamond": {
            g.beginPath(); g.moveTo(-40, -12); g.lineTo(-22, -34); g.lineTo(22, -34); g.lineTo(40, -12); g.lineTo(0, 40); g.closePath(); blob(g, "#4DD0E1", W);
            g.beginPath(); g.moveTo(-40, -12); g.lineTo(40, -12); g.moveTo(-14, -34); g.lineTo(-10, -12); g.lineTo(0, 40); g.moveTo(14, -34); g.lineTo(10, -12); g.lineTo(0, 40); outline(g, 3);
            shine(g, -20, -24, 6); break;
        }
        case "potato": {
            g.beginPath(); g.moveTo(-38, 4); g.bezierCurveTo(-40, -30, 10, -40, 34, -18); g.bezierCurveTo(46, 4, 30, 34, 0, 32); g.bezierCurveTo(-24, 30, -36, 22, -38, 4); g.closePath();
            blob(g, "#C8A26B", W); g.fillStyle = "#8D6E43"; for (const [x, y] of [[-14, -10], [12, -14], [18, 10], [-6, 14]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
            shine(g, -18, -18, 6); break;
        }
        case "carrot": {
            g.beginPath(); g.moveTo(-18, -26); g.lineTo(18, -26); g.lineTo(2, 44); g.closePath(); blob(g, "#FF8F00", W);
            g.beginPath(); g.moveTo(-8, 0); g.lineTo(4, 0); g.moveTo(-6, 16); g.lineTo(4, 16); outline(g, 3);
            for (const a of [-0.5, 0, 0.5]) { g.beginPath(); g.ellipse(Math.sin(a) * 14, -38, 6, 16, a, 0, 7); blob(g, "#43A047", 4); }
            break;
        }
        case "onion": {
            g.beginPath(); g.moveTo(0, -44); g.bezierCurveTo(10, -24, 40, -16, 38, 10); g.bezierCurveTo(36, 34, -36, 34, -38, 10); g.bezierCurveTo(-40, -16, -10, -24, 0, -44); g.closePath();
            blob(g, "#AB47BC", W); g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(-16, 0, 0, 30); g.moveTo(0, -36); g.quadraticCurveTo(16, 0, 0, 30); outline(g, 3);
            shine(g, -18, -2, 6); break;
        }
        case "meat": {
            g.beginPath(); g.ellipse(-6, -6, 32, 26, -0.5, 0, 7); blob(g, "#A1572E", W);
            g.beginPath(); g.moveTo(14, 12); g.lineTo(34, 34); outline(g, 12); g.beginPath(); g.moveTo(14, 12); g.lineTo(34, 34); g.lineWidth = 6; g.strokeStyle = "#FFF8E1"; g.stroke();
            g.beginPath(); g.arc(36, 30, 7, 0, 7); g.arc(30, 38, 7, 0, 7); blob(g, "#FFF8E1", 4); shine(g, -16, -16, 7); break;
        }
        case "egg": g.beginPath(); g.ellipse(0, 4, 30, 40, 0, 0, 7); blob(g, "#BCAAA4", W); shine(g, -10, -14, 8); break;      // (a cholent egg: brown)
        case "pot": {
            g.beginPath(); g.roundRect(-40, -18, 80, 54, 12); blob(g, "#546E7A", W);
            g.beginPath(); g.roundRect(-46, -28, 92, 14, 6); blob(g, "#78909C", W);
            g.beginPath(); g.arc(0, -34, 7, 0, 7); blob(g, "#37474F", 4);
            g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 4; for (const x of [-16, 0, 16]) { g.beginPath(); g.moveTo(x, -44); g.quadraticCurveTo(x + 8, -54, x, -64); g.stroke(); }
            break;
        }
        case "key": {
            g.beginPath(); g.arc(-20, -16, 20, 0, 7); blob(g, "#FFC107", W);
            g.beginPath(); g.arc(-20, -16, 7, 0, 7); g.fillStyle = "#14081F"; g.fill();
            g.beginPath(); g.moveTo(-6, -2); g.lineTo(34, 38); outline(g, 14); g.beginPath(); g.moveTo(-6, -2); g.lineTo(34, 38); g.lineWidth = 8; g.strokeStyle = "#FFC107"; g.stroke();
            g.beginPath(); g.moveTo(20, 24); g.lineTo(28, 16); g.moveTo(28, 32); g.lineTo(36, 24); outline(g, 8); break;
        }
        case "tyre": {
            g.beginPath(); g.arc(0, 0, 42, 0, 7); blob(g, "#37474F", W);
            g.beginPath(); g.arc(0, 0, 22, 0, 7); blob(g, "#B0BEC5", 4);
            g.fillStyle = INK; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 12, Math.sin(a) * 12, 3, 0, 7); g.fill(); }
            break;
        }
        case "pump": {
            g.beginPath(); g.roundRect(-30, -40, 44, 80, 8); blob(g, "#E53935", W);
            g.beginPath(); g.roundRect(-22, -32, 28, 20, 4); blob(g, "#FFF8E1", 3);
            g.beginPath(); g.moveTo(14, -20); g.quadraticCurveTo(38, -18, 34, 18); g.lineTo(34, 30); outline(g, 6);
            break;
        }
        case "parking": {
            g.beginPath(); g.roundRect(-38, -38, 76, 76, 14); blob(g, "#1E88E5", W);
            g.font = `900 64px Fredoka, "Arial Black", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#FFFFFF"; g.fillText("P", 0, 4); break;
        }
        case "kugel": {      // (a square of potato kugel: golden, a crisp brown top, a fork-mark or two)
            g.beginPath(); g.roundRect(-40, -26, 80, 56, 8); blob(g, "#F2C46D", W);
            g.beginPath(); g.roundRect(-40, -26, 80, 18, 8); g.fillStyle = "#B8702A"; g.fill(); outline(g, W);
            g.fillStyle = "#D99A45"; for (const [x, y] of [[-24, 8], [-2, 14], [20, 4], [-14, 20], [26, 20]]) { g.beginPath(); g.ellipse(x, y, 6, 3, 0.3, 0, 7); g.fill(); }
            shine(g, -22, -18, 6); break;
        }
        case "car": case "minivan": {
            const van = key === "minivan", col = van ? "#F06292" : "#FFB300";
            g.beginPath(); if (van) { g.moveTo(-44, 18); g.lineTo(-44, -14); g.quadraticCurveTo(-40, -32, -16, -32); g.lineTo(30, -32); g.quadraticCurveTo(44, -32, 46, -10); g.lineTo(46, 18); }
            else { g.moveTo(-46, 18); g.lineTo(-46, -2); g.lineTo(-24, -6); g.lineTo(-12, -28); g.lineTo(18, -28); g.lineTo(30, -6); g.lineTo(46, -2); g.lineTo(46, 18); }
            g.closePath(); blob(g, col, W);
            g.fillStyle = "#B3E5FC"; g.beginPath(); if (van) { g.roundRect(-30, -26, 26, 16, 4); g.roundRect(2, -26, 32, 16, 4); } else { g.moveTo(-8, -22); g.lineTo(14, -22); g.lineTo(22, -8); g.lineTo(-16, -8); g.closePath(); } g.fill();
            for (const x of [-26, 26]) { g.beginPath(); g.arc(x, 20, 11, 0, 7); blob(g, "#37474F", 4); }
            break;
        }
        default: break;
    }
    g.restore();
    void w;
}

/** A coin (the wallet's), centred, `s` px across. */
export function drawCoin(g, cx, cy, s) {
    g.save(); g.translate(cx, cy);
    g.beginPath(); g.arc(0, 0, s / 2, 0, 7); g.fillStyle = "#FFC107"; g.fill(); g.lineWidth = s / 12; g.strokeStyle = "#B8860B"; g.stroke();
    g.beginPath(); g.arc(0, 0, s / 3.4, 0, 7); g.strokeStyle = "rgba(184,134,11,.7)"; g.lineWidth = s / 18; g.stroke();
    g.restore();
}

const RANK = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUIT_COL = ["#212121", "#D32F2F", "#D32F2F", "#212121"];
/** A suit pip (0 ♠ 1 ♥ 2 ♦ 3 ♣) as a path, centred, `s` px tall. */
export function drawSuit(g, suit, cx, cy, s) {
    const u = s / 100;
    g.save(); g.translate(cx, cy); g.scale(u, u); g.fillStyle = SUIT_COL[suit]; g.beginPath();
    if (suit === 1) { g.moveTo(0, 40); g.bezierCurveTo(-60, -6, -36, -54, 0, -22); g.bezierCurveTo(36, -54, 60, -6, 0, 40); }
    else if (suit === 2) { g.moveTo(0, -46); g.lineTo(34, 0); g.lineTo(0, 46); g.lineTo(-34, 0); g.closePath(); }
    else if (suit === 0) { g.moveTo(0, -46); g.bezierCurveTo(-60, 0, -40, 40, -4, 18); g.lineTo(-14, 46); g.lineTo(14, 46); g.lineTo(4, 18); g.bezierCurveTo(40, 40, 60, 0, 0, -46); }
    else { for (const [x, y] of [[0, -22], [-24, 8], [24, 8]]) { g.moveTo(x + 20, y); g.arc(x, y, 20, 0, 7); } g.moveTo(-6, 10); g.lineTo(-14, 46); g.lineTo(14, 46); g.lineTo(6, 10); }
    g.fill(); g.restore();
}
/** A playing card face (or its back) filling the canvas: c = { r, s } | null (face down). */
export function drawCard(g, w, h, c) {
    g.clearRect(0, 0, w, h);
    g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, w * 0.1);
    if (!c) {
        g.fillStyle = "#4A148C"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#FFFDF5"; g.stroke();
        g.save(); g.clip(); g.strokeStyle = "#7B1FA2"; g.lineWidth = 6; for (let x = -h; x < w + h; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); } g.restore();
        g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, w * 0.1); g.lineWidth = 6; g.strokeStyle = "#FFFDF5"; g.stroke();
        return;
    }
    g.fillStyle = "#FFFDF5"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#BDBDBD"; g.stroke();
    g.fillStyle = SUIT_COL[c.s]; g.font = `800 ${Math.round(h * 0.2)}px Fredoka, Arial, sans-serif`; g.textAlign = "left"; g.textBaseline = "top";
    g.fillText(RANK[c.r], w * 0.09, h * 0.05);
    drawSuit(g, c.s, w * 0.17, h * 0.34, h * 0.14);
    drawSuit(g, c.s, w * 0.55, h * 0.62, h * 0.42);
}
/** A die face (1–6 pips), filling a square canvas. */
export function drawDieFace(g, s, n) {
    g.fillStyle = "#FFFDF5"; g.fillRect(0, 0, s, s);
    g.strokeStyle = "#E0D6C8"; g.lineWidth = s * 0.06; g.strokeRect(0, 0, s, s);
    const P = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n] || [];
    g.fillStyle = "#C62828";
    for (const i of P) { const x = (0.25 + (i % 3) * 0.25) * s, y = (0.25 + Math.floor(i / 3) * 0.25) * s; g.beginPath(); g.arc(x, y, s * 0.085, 0, 7); g.fill(); }
}

/** 🥯 A bagel (Bagel Drop's ball): a golden ring with its hole, sesame seeds, a shine — centred, `s` px across. `spin` turns it. */
export function drawBagel(g, cx, cy, s, spin = 0) {
    const u = s / 100;
    g.save(); g.translate(cx, cy); g.scale(u, u); g.rotate(spin);
    g.beginPath(); g.arc(0, 0, 46, 0, 7); g.arc(0, 0, 15, 0, 7, true);
    g.fillStyle = "#C77B30"; g.fill("evenodd"); outline(g, 6);
    g.beginPath(); g.arc(0, 0, 15, 0, 7); outline(g, 5);
    g.beginPath(); g.arc(0, -2, 38, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 9; g.strokeStyle = "#E0A55C"; g.stroke();      // (the baked top)
    g.fillStyle = "#FFF3D6";
    for (const [x, y, a] of [[-26, -18, 0.4], [-8, -34, -0.2], [14, -30, 0.7], [30, -12, -0.5], [28, 16, 0.3], [-30, 12, -0.6], [6, 32, 0.1], [-14, 28, 0.9]]) {
        g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 4.5, 2.2, 0, 0, 7); g.fill(); g.restore();
    }
    shine(g, -20, -26, 7);
    g.restore();
}
