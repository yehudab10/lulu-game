// features/phonestore/art.js — the drawn pieces (golden rule 12: drawn, never an emoji as the picture): the kumquat logo on
// a canvas, a phone as a small SVG (its finish, its face, its case), the wallpaper a demo phone shows.
import { LOGO } from "./data.js";

/** The kumquat (a small oval orange fruit, a leaf, a shine — no bite, no apple) at (x, y), size s (its height), on canvas g. */
export function drawKumquat(g, x, y, s) {
    g.save();
    g.translate(x, y);
    // the leaf + stem
    g.fillStyle = LOGO.leaf;
    g.beginPath(); g.moveTo(s * 0.02, -s * 0.42); g.quadraticCurveTo(s * 0.34, -s * 0.66, s * 0.42, -s * 0.44); g.quadraticCurveTo(s * 0.2, -s * 0.34, s * 0.02, -s * 0.42); g.fill();
    g.strokeStyle = "#2E7D32"; g.lineWidth = Math.max(1, s * 0.03); g.beginPath(); g.moveTo(0, -s * 0.36); g.lineTo(s * 0.04, -s * 0.48); g.stroke();
    // the fruit: an oval, a darker side, a shine
    const gr = g.createRadialGradient(-s * 0.12, -s * 0.12, s * 0.04, 0, 0, s * 0.46);
    gr.addColorStop(0, "#FFB27A"); gr.addColorStop(0.55, LOGO.fruit); gr.addColorStop(1, LOGO.fruit2);
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(0, s * 0.04, s * 0.3, s * 0.4, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,.55)";
    g.beginPath(); g.ellipse(-s * 0.12, -s * 0.12, s * 0.06, s * 0.11, -0.4, 0, Math.PI * 2); g.fill();
    // the peel's dots
    g.fillStyle = "rgba(200,80,10,.28)";
    for (const [dx, dy] of [[0.1, 0.1], [-0.05, 0.22], [0.16, -0.06], [-0.14, 0.08], [0.04, 0.3]]) { g.beginPath(); g.arc(dx * s, dy * s, s * 0.018, 0, Math.PI * 2); g.fill(); }
    g.restore();
}

/** The wallpaper a phone's screen shows (the store's demo units): a dusk gradient + a hill — in a canvas rect. */
export function drawScreen(g, x, y, w, h, k = 0) {
    const pal = [["#4b2a7b", "#ff8fa8"], ["#0f4c75", "#80deea"], ["#2b2d42", "#ef8354"], ["#1b4332", "#b7e4c7"], ["#3a0ca3", "#f72585"]][k % 5];
    const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]);
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(x + w * 0.66, y + h * 0.55, w * 0.12, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(0,0,0,.28)"; g.beginPath(); g.moveTo(x, y + h * 0.72); g.quadraticCurveTo(x + w * 0.4, y + h * 0.6, x + w, y + h * 0.76); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.fill();
    // app tiles
    g.fillStyle = "rgba(255,255,255,.75)";
    const s = w * 0.15;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) g.fillRect(x + w * 0.1 + c * w * 0.21, y + h * 0.12 + r * h * 0.13, s, s * 0.95);
}

/** A phone, front view, as inline SVG (a card tile / a row): model p (finish + front), case hex (or null). */
export function svgPhone(p, caseHex = null, size = 44) {
    const [f1, f2] = p.finish, cs = caseHex || null;
    const face = p.front === "bezel"
        ? `<rect x="15" y="9" width="10" height="2" rx="1" fill="#0b0710"/><circle cx="20" cy="56" r="2.6" fill="none" stroke="#0b0710" stroke-width="1.2"/>`
        : p.front === "notch" ? `<path d="M14 6h12v1.6a2.4 2.4 0 0 1-2.4 2.4h-7.2A2.4 2.4 0 0 1 14 7.6z" fill="#0b0710"/>`
        : `<rect x="15" y="7.4" width="10" height="3.2" rx="1.6" fill="#0b0710"/>`;
    const scrTop = p.front === "bezel" ? 13 : 6, scrBot = p.front === "bezel" ? 51 : 58;
    const id = "ph" + p.id + (cs ? cs.slice(1) : "");
    return `<svg viewBox="0 0 40 64" width="${Math.round(size * 0.625)}" height="${size}" aria-hidden="true" style="display:block;margin:0 auto">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b4bb7"/><stop offset=".6" stop-color="#ff8fa8"/><stop offset="1" stop-color="#ffc59a"/></linearGradient></defs>
${cs ? `<rect x="1" y="1" width="38" height="62" rx="9" fill="${cs}"/>` : ""}
<rect x="${cs ? 4 : 2}" y="${cs ? 4 : 2}" width="${cs ? 32 : 36}" height="${cs ? 56 : 60}" rx="7" fill="${f1}" stroke="${f2}" stroke-width="1.4"/>
<rect x="7" y="${scrTop}" width="26" height="${scrBot - scrTop}" rx="3.4" fill="url(#${id})"/>
<path d="M7 ${scrBot - 9}q9 -5 26 1v${8}h-26z" fill="rgba(60,10,60,.35)"/>
${face}${p.front === "bezel" ? `<path d="M25 18l4 6-3 3 3 5" fill="none" stroke="rgba(255,255,255,.75)" stroke-width=".8"/>` : ""}
</svg>`;
}

/** The kumquat as SVG markup (the 📡 Remote's ring), centred on (x, y), size s (its height). */
export function drawKumquatSvg(x, y, s) {
    const f = n => (n * s).toFixed(1);
    return `<g transform="translate(${x} ${y})">`
        + `<path d="M${f(0.02)} ${f(-0.42)} Q${f(0.34)} ${f(-0.66)} ${f(0.42)} ${f(-0.44)} Q${f(0.2)} ${f(-0.34)} ${f(0.02)} ${f(-0.42)}Z" fill="${LOGO.leaf}"/>`
        + `<ellipse cx="0" cy="${f(0.04)}" rx="${f(0.3)}" ry="${f(0.4)}" fill="${LOGO.fruit}" stroke="${LOGO.fruit2}" stroke-width="${f(0.04)}"/>`
        + `<ellipse cx="${f(-0.12)}" cy="${f(-0.12)}" rx="${f(0.06)}" ry="${f(0.11)}" fill="rgba(255,255,255,.55)" transform="rotate(-23 ${f(-0.12)} ${f(-0.12)})"/>`
        + `</g>`;
}
