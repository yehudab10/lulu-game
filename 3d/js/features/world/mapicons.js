// features/world/mapicons.js — the maps' drawn markers (ci/phoneui): a place on a canvas map is its DRAWN icon (core/icons.js)
// on a white disc with the ink rim, never a tiny emoji; and a name is a chip (a white pill, an ink rim, the icon + the word).
// Used by the lap ring (lapmap.js) and the places' pins (pins/map.js). The drawings decode once and are cached; until one has
// decoded the emoji stands in (the phone warms them when it opens).
import { iconUrl, emojiIcon } from "../../core/icons.js";

const IMG = new Map();
const EMO = `'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif`;
/** The decoded drawing for an emoji (or an icon name), or null while it isn't ready / the set has none. */
export function drawnIcon(ic) {
    const nm = emojiIcon(ic) || (/^[a-z-]+$/.test(String(ic)) ? ic : null);
    if (!nm) return null;
    let im = IMG.get(nm);
    if (!im) { im = new Image(); im.src = iconUrl(nm); IMG.set(nm, im); }
    return im.complete && im.naturalWidth ? im : null;
}
/** → a promise once every drawing asked for so far has decoded (+ the Fredoka weight the chips use). */
export function ready() {
    const imgs = [...IMG.values()].filter(im => !(im.complete && im.naturalWidth)).map(im => im.decode ? im.decode().catch(() => {}) : new Promise(r => { im.onload = im.onerror = r; }));
    const font = typeof document !== "undefined" && document.fonts && document.fonts.load ? document.fonts.load('700 22px Fredoka').catch(() => {}) : null;
    return Promise.all([...imgs, font]);
}
/** Is everything already there (no redraw needed)? */
export function isReady() {
    const fontOk = typeof document === "undefined" || !document.fonts || !document.fonts.check || document.fonts.check('700 22px Fredoka');
    return fontOk && [...IMG.values()].every(im => im.complete && im.naturalWidth);
}
/** Start decoding these (emoji / names) now. */
export function warm(list) { for (const ic of list || []) drawnIcon(ic); }
/** The icon alone, centred at x, y, `d` px across. */
export function glyph(g, x, y, ic, d) {
    const im = drawnIcon(ic);
    if (im) { g.drawImage(im, x - d / 2, y - d / 2, d, d); return; }
    g.font = `${d * 0.85}px ${EMO}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ic, x, y + d * 0.04);
}
/** A marker: a white disc (radius r), a soft shadow, the ink rim (or `ring` colour), the icon inside. */
export function disc(g, U, x, y, ic, r, ring = null) {
    g.beginPath(); g.arc(x, y + 1.2 * U, r, 0, Math.PI * 2); g.fillStyle = "rgba(43,27,46,.22)"; g.fill();
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill();
    g.lineWidth = 1.4 * U; g.strokeStyle = ring || "#2b1b2e"; g.stroke();
    glyph(g, x, y, ic, r * 1.45);
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
/** A name chip centred at x, y (kept inside W × H): the icon + the word. → its box { x, y, w, h }. opts { fill, ink, font, count } */
export function chip(g, U, x, y, ic, text, W, H, o = {}) {
    const fs = (o.font || 11) * U, h = fs + 10 * U, d = fs * 1.25;
    g.font = `700 ${fs}px Fredoka, Arial, sans-serif`;
    const tw = g.measureText(text).width, w = (ic ? d + 4 * U : 0) + tw + 14 * U;
    const bx = Math.max(2 * U, Math.min(W - w - 2 * U, x - w / 2)), by = Math.max(2 * U, Math.min(H - h - 2 * U, y - h / 2));
    rr(g, bx, by + 1.5 * U, w, h, h / 2); g.fillStyle = "rgba(43,27,46,.25)"; g.fill();
    rr(g, bx, by, w, h, h / 2); g.fillStyle = o.fill || "#fff"; g.fill(); g.lineWidth = 1.4 * U; g.strokeStyle = "#2b1b2e"; g.stroke();
    let tx = bx + 7 * U;
    if (ic) { glyph(g, tx + d / 2, by + h / 2, ic, d); tx += d + 4 * U; }
    g.fillStyle = o.ink || "#2b1b2e"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(text, tx, by + h / 2 + 0.5 * U);
    if (o.count) {
        const cs = String(o.count), cf = 9 * U; g.font = `700 ${cf}px Fredoka, Arial, sans-serif`;
        const cw = Math.max(15 * U, g.measureText(cs).width + 8 * U), cx = bx + w - cw * 0.45, cy = by - 2 * U;
        rr(g, cx - cw / 2, cy - 7.5 * U, cw, 15 * U, 7.5 * U); g.fillStyle = "#ff3b30"; g.fill(); g.lineWidth = 1.5 * U; g.strokeStyle = "#fff"; g.stroke();
        g.fillStyle = "#fff"; g.textAlign = "center"; g.fillText(cs, cx, cy + 0.5 * U);
    }
    return { x: bx, y: by, w, h };
}
