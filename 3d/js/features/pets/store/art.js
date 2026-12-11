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

// ── the supplies, drawn (never an emoji as the picture of a thing — golden rule 12a) ──
const BAG = { kibble: ["#C0703A", "#8A4B22"], treats: ["#E0558B", "#A72F63"], seeds: ["#D9A441", "#9C6F1E"], greens: ["#5DAA4B", "#33752B"], flakes: ["#3FA7D6", "#1F6E97"] };
const S = (inner, px) => `<svg viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true">${inner}</svg>`;
/** An item of the pet system's catalogue as inline SVG (by its kind / shape / colour). */
export function svgItem(it, px = 40) {
    const c = it.col || "#D7263D", ink = LOOK.ink;
    if (it.kind === "food") {
        const [a, b] = BAG[it.id] || ["#C0703A", "#8A4B22"];
        return S(`<path d="M12 12h24l3 30H9z" fill="${a}"/><path d="M12 12h24l-2-6H14z" fill="${b}"/><rect x="15" y="20" width="18" height="14" rx="3" fill="${LOOK.cream}"/>`
            + `<circle cx="24" cy="27" r="4.2" fill="${b}"/><path d="M9 42h30l-.4-4H9.4z" fill="${b}"/>`, px);
    }
    if (it.id === "ball") return S(`<circle cx="24" cy="25" r="15" fill="#C9E265"/><path d="M11 18q9 7 5 20M37 18q-9 7-5 20" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="19" cy="18" rx="4" ry="2.4" fill="#fff" opacity=".45"/>`, px);
    if (it.id === "mouse") return S(`<path d="M8 30q0-13 15-13t15 13z" fill="#9AA5B1"/><circle cx="16" cy="18" r="5.5" fill="#B9C2CC"/><circle cx="16" cy="18" r="2.6" fill="#F2A7B8"/><circle cx="12.5" cy="26" r="1.5" fill="${ink}"/><path d="M38 28q7-1 5-9" fill="none" stroke="#F2A7B8" stroke-width="2.2" stroke-linecap="round"/>`, px);
    if (it.id === "bell") return S(`<path d="M24 8a11 11 0 0 1 11 11v10l4 6H9l4-6V19A11 11 0 0 1 24 8z" fill="#F2C230"/><circle cx="24" cy="38" r="4" fill="#C98F1B"/><rect x="21.5" y="4" width="5" height="6" rx="2.5" fill="#C98F1B"/><path d="M17 17q1-5 6-6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>`, px);
    if (it.shape === "collar") return S(`<ellipse cx="24" cy="24" rx="16" ry="11" fill="none" stroke="${c}" stroke-width="6.5"/><rect x="19.5" y="31" width="9" height="7" rx="2" fill="#D9D9D9" stroke="#9A9A9A"/><circle cx="24" cy="42" r="3.4" fill="#F2C230"/>`, px);
    if (it.shape === "bandana") return S(`<path d="M6 14h36L24 40z" fill="${c}"/><path d="M6 14h36v5H6z" fill="#fff" opacity=".35"/><circle cx="18" cy="24" r="1.8" fill="#fff"/><circle cx="29" cy="23" r="1.8" fill="#fff"/><circle cx="24" cy="31" r="1.8" fill="#fff"/>`, px);
    if (it.shape === "bowtie") return S(`<path d="M6 13l15 8v6L6 35zM42 13l-15 8v6l15 8z" fill="${c}"/><rect x="19" y="18" width="10" height="12" rx="3" fill="#3A3A4A"/>`, px);
    if (it.shape === "sweater") return S(`<path d="M14 10h20l10 9-5 6-4-3v18H13V22l-4 3-5-6z" fill="${c}"/><path d="M18 10q6 6 12 0" fill="none" stroke="#fff" stroke-width="2.4" opacity=".6"/><path d="M13 30h22M13 35h22" stroke="#fff" stroke-width="1.8" opacity=".35"/>`, px);
    if (it.kind === "home") return S(`<ellipse cx="24" cy="31" rx="20" ry="10" fill="${c}"/><ellipse cx="24" cy="29" rx="14" ry="6" fill="${LOOK.cream}"/><path d="M4 31q0-12 20-12t20 12" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`, px);
    return svgMark(px);
}
