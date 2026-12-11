// features/pets/store/art.js — KVETCH & FETCH'S MARK (ci/petstore): a floppy-eared pup inside a speech bubble (it kvetches,
// it fetches) — the store's own, never a real brand's. Drawn once for a canvas (the sign, the room's logo wall, the bags)
// and once as SVG (the cards).
import { LOOK } from "./data.js";

/** Draw the mark centred at (cx, cy), `s` px tall, on a 2D canvas. */
export function drawMark(g, cx, cy, s, { bubble = LOOK.cream, pup = LOOK.coral, ink = LOOK.ink } = {}) {
    const r = s / 2;
    g.save(); g.translate(cx, cy);
    // the bubble + its tail
    g.fillStyle = bubble;
    g.beginPath(); g.ellipse(0, -r * 0.06, r * 0.98, r * 0.86, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-r * 0.62, r * 0.5); g.lineTo(-r * 0.86, r * 1.0); g.lineTo(-r * 0.2, r * 0.72); g.fill();
    // the pup: floppy ears behind, the head, a muzzle, eyes + nose
    g.fillStyle = pup;
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * r * 0.5, -r * 0.02, r * 0.2, r * 0.42, sx * 0.32, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#FF9E80";
    g.beginPath(); g.ellipse(0, -r * 0.1, r * 0.42, r * 0.44, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFF4DF";
    g.beginPath(); g.ellipse(0, r * 0.1, r * 0.24, r * 0.19, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = ink;
    for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * r * 0.17, -r * 0.18, r * 0.055, 0, Math.PI * 2); g.fill(); }
    g.beginPath(); g.ellipse(0, r * 0.03, r * 0.085, r * 0.06, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = ink; g.lineWidth = Math.max(1, r * 0.035); g.lineCap = "round";
    g.beginPath(); g.moveTo(0, r * 0.09); g.lineTo(0, r * 0.15); g.moveTo(-r * 0.09, r * 0.17); g.quadraticCurveTo(0, r * 0.25, r * 0.09, r * 0.17); g.stroke();
    g.restore();
}
/** The mark as inline SVG (`px` tall). */
export function svgMark(px = 28) {
    return `<svg viewBox="-52 -52 104 108" width="${px}" height="${px}" aria-hidden="true"><ellipse cx="0" cy="-3" rx="49" ry="43" fill="${LOOK.cream}"/><path d="M-31 25L-43 50L-10 36Z" fill="${LOOK.cream}"/>`
        + `<ellipse cx="-25" cy="-1" rx="10" ry="21" transform="rotate(-18 -25 -1)" fill="${LOOK.coral}"/><ellipse cx="25" cy="-1" rx="10" ry="21" transform="rotate(18 25 -1)" fill="${LOOK.coral}"/>`
        + `<ellipse cx="0" cy="-5" rx="21" ry="22" fill="#FF9E80"/><ellipse cx="0" cy="5" rx="12" ry="9.5" fill="#FFF4DF"/><circle cx="-8.5" cy="-9" r="2.8" fill="${LOOK.ink}"/><circle cx="8.5" cy="-9" r="2.8" fill="${LOOK.ink}"/>`
        + `<ellipse cx="0" cy="1.5" rx="4.2" ry="3" fill="${LOOK.ink}"/><path d="M-4.5 8.5Q0 12.5 4.5 8.5" fill="none" stroke="${LOOK.ink}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
}
