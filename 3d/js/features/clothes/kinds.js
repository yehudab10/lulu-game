// features/clothes/kinds.js — 🗂️ WHAT KIND OF THING A PIECE IS: the chips over a rack and in the closet (ci/outfits). Read off the piece itself, so a new one is on the right chip with nothing to add here.
import { shapeOf, CUT } from "../lulu/wardrobe.js";
import { garment } from "./art.js";
/** chip id → its words, in the order they stand in */
export const KINDS = { tops: "👚 Tops", dresses: "👗 Dresses", coats: "🧥 Jackets", pants: "👖 Pants", skirts: "👗 Skirts", tights: "🧦 Tights", shoes: "👟 Shoes", bags: "👜 Bags", head: "🎀 Hair", more: "🕶️ Extras" };
export function kindOf(p) {
    if (p.slot === "top") return p.whole ? "dresses" : "tops"; if (p.slot === "outer") return "coats"; if (p.slot === "tights") return "tights"; if (p.slot === "shoes") return "shoes";
    if (p.slot === "skirt") return (CUT[shapeOf(p)] || {}).trousers ? "pants" : "skirts";
    return p.shape === "bag" || p.shape === "bigbag" ? "bags" : p.shape === "headband" ? "head" : "more";
}
/** A whole look, drawn: its pieces as they lie on a bed. */
export function lookPic(list) {
    const at = { top: [2, 0, 26], outer: [21, 2, 26], skirt: [5, 21, 25], shoes: [28, 30, 17], acc: [30, 17, 15], tights: [0, 30, 14] };
    return `<svg class="ic ic-garment" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${list.filter(p => at[p.slot]).sort((a, b) => ["tights", "skirt", "outer", "top", "shoes", "acc"].indexOf(a.slot) - ["tights", "skirt", "outer", "top", "shoes", "acc"].indexOf(b.slot)).map(p => { const [x, y, s] = at[p.slot]; return `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 48 48">${garment(p).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`; }).join("")}</svg>`;
}
