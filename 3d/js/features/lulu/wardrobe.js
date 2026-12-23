// features/lulu/wardrobe.js — WHICH SHAPE EACH PIECE OF THE SHOPS IS on the new Lulu (doll.js draws them; the shapes: 3d/blender/lulu/pieces.py), what a layer hides of
// the one under it, and whose colour goes where. A piece nobody lists here gets its slot's plain shape in its own colour, so a new piece can never leave her undressed.
import { pieceById, BASE } from "../clothes/data.js";
/** piece id → shape (a coat / an extra without a row: by its `shape` in clothes/data.js) */
const PIECE = {
    lulu_top: "blouse", lulu_skirt: "aline", lulu_shoes: "flats", mw_turtle: "turtle", mw_sweater: "cable", lk_blouse: "buttondown", lk_blue: "buttondown", jfk_silk: "silk",
    mw_tennis: "tennis", mw_satin: "satin", lk_navy: "navypleat", lk_black: "straight", jfk_midi: "couture", mw_flats: "flats", mw_sneakers: "sneakers", arcade_sneakers: "lightup", lk_shoes: "sensible", jfk_slippers: "loafers",
    mw_camel: "camel", lk_coat: "wool", jfk_trench: "trench", jfk_shades: "enormes", jfk_bag: "kugel", mw_zipbag: "zipbag", lk_moneybelt: "money", arcade_bag: "backpack", arcade_crown: "crown", lanes_shirt: "lanes", arcade_tee: "crewtop",
};
const PLAIN = { top: "blouse", skirt: "aline", shoes: "flats" }, OUTER = { coat: "wool", puffer: "puffer", cardigan: "cardigan", robe: "robe" }, ACC = { shades: "shades", headband: "headband", scarf: "wrap", pearls: "pearls", bag: "bag", bigbag: "pocketbook", coffee: "coffee" };
/** extras that lie on her chest or hip: they come in a second size, worn over a coat */
const OVERCOAT = new Set(["wrap", "pearls", "bag", "kugel", "zipbag", "money", "backpack"]);
/** what a layer hides: { slot: [bits] } ("*" = all of it) */
const HIDES = {
    camel: { top: ["belly", "back", "sleeves", "cuffs", "hem"], skirt: ["band", "skirthip", "skirttop"] }, trench: { top: ["belly", "back", "sleeves", "cuffs", "hem"], skirt: ["band", "skirthip", "skirttop"] }, wool: { top: ["belly", "back", "sleeves", "cuffs", "hem"], skirt: ["band", "skirthip", "skirttop"] },
    puffer: { top: ["*"], skirt: ["band", "skirthip"] }, robe: { top: ["*"], skirt: ["*"] }, cardigan: { top: ["back", "sleeves", "cuffs", "hem"] }, cable: { skirt: ["band", "skirthip"] }, lanes: { skirt: ["band", "skirthip"] }, crewtop: { skirt: ["band", "skirthip"] }, turtle: { skirt: ["band", "skirthip"] },
};
export const HAIRS = { sheitel: "sheitel", bouncy: "bouncy", avigail: "avigail" };
export const SKIN = "#ffd2b0", HAIR = "#8b5a2b";
/** (her hair's picture darkens it: the salon's colour, a touch lighter) */
const tone = h => "#" + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * 1.11 + 2)).toString(16).padStart(2, "0")).join("");
const shapeOf = p => PIECE[p.id] || (p.slot === "outer" ? OUTER[p.shape] : p.slot === "acc" ? ACC[p.shape] : PLAIN[p.slot]);
/** An outfit → { parts: [[shape, hidden bits]], pal: the eight colours (skin, hair, top, skirt, tights, shoes, coat, extra) } */
export function lookOf(o = {}, { hair = "sheitel", colors = null } = {}) {
    const P = {}; for (const k of ["top", "skirt", "tights", "shoes", "outer", "acc"]) P[k] = pieceById(o[k]);
    const S = { head: "head", hair: HAIRS[hair] || "sheitel", legs: "legs", top: P.top ? shapeOf(P.top) : "blouse", skirt: P.skirt ? shapeOf(P.skirt) : "aline", shoes: P.shoes ? shapeOf(P.shoes) : "flats", outer: P.outer ? shapeOf(P.outer) : null, acc: P.acc ? shapeOf(P.acc) : null }, hide = {};
    for (const l of [S.top, S.outer]) for (const [k, b] of Object.entries(HIDES[l] || {})) hide[k] = [...(hide[k] || []), ...b];
    if (S.acc && (S.acc === "headband" || S.acc === "shades" || S.acc === "enormes" || S.acc === "crown")) hide.hair = ["topshades"];
    if (S.acc === "headband" && hair === "bouncy") S.acc = "headbandB";
    if (S.acc === "wrap") hide.top = [...(hide.top || []), "collar"];
    if (S.outer && S.outer !== "cardigan" && OVERCOAT.has(S.acc)) S.acc += "C";
    const parts = []; for (const [k, s] of Object.entries(S)) if (s && !(hide[k] || []).includes("*")) parts.push([s, (hide[k] || []).filter((b, i, l) => l.indexOf(b) === i).sort()]);
    const C = colors || {}, c = (k, m) => (P[k] ? P[k].color : C[m] || BASE[k]);
    return { parts, hair, hem: S.outer === "robe" ? 0.12 : 0.27, pal: [C.Skin || SKIN, tone(/^#[0-9a-f]{6}$/i.test(C.Hair) ? C.Hair : HAIR), c("top", "Top"), c("skirt", "Bottom"), c("tights", "Tights"), c("shoes", "Shoes"), P.outer ? P.outer.color : "#ffffff", P.acc ? P.acc.color : "#ffffff"] };
}
