// features/lulu/wardrobe.js — WHICH SHAPE EACH PIECE OF THE SHOPS IS on the new Lulu (doll.js draws them; the shapes: 3d/blender/lulu/pieces.py), what a layer hides of
// the one under it, and whose colour goes where. A piece nobody lists here gets its slot's plain shape in its own colour, so a new piece can never leave her undressed.
import { pieceById, BASE } from "../clothes/data.js";
/** piece id → shape (a coat / an extra without a row: by its `shape` in clothes/data.js) */
const PIECE = {
    lulu_top: "blouse", lulu_skirt: "aline", lulu_shoes: "flats", mw_turtle: "turtle", mw_sweater: "cable", lk_blouse: "buttondown", lk_blue: "buttondown", jfk_silk: "silk",
    mw_tennis: "tennis", mw_satin: "satin", lk_navy: "navypleat", lk_black: "straight", jfk_midi: "couture", mw_flats: "flats", mw_sneakers: "sneakers", arcade_sneakers: "lightup", lk_shoes: "sensible", jfk_slippers: "loafers",
    mw_camel: "camel", lk_coat: "wool", jfk_trench: "trench", jfk_shades: "enormes", jfk_bag: "kugel", mw_zipbag: "zipbag", lk_moneybelt: "money", arcade_bag: "backpack", arcade_crown: "crown", lanes_shirt: "lanes", swim_top: "turtle", swim_skirt: "aline", swim_shoes: "flats", arcade_tee: "crewtop",
    // (the rest of the jobs' uniforms: the ones that aren't her plain blouse, skirt and flats)
    farm_shirt: "flannel", cop_shirt: "buttondown", cop_skirt: "straight", lw_skirt: "straight", corp_skirt: "straight", fin_skirt: "straight", kv_skirt: "straight", ad_skirt: "navypleat", ck_skirt: "navypleat", cop_shoes: "sensible", farm_boots: "sensible", lw_shoes: "sensible", rn_shoes: "sneakers", bt_shoes: "sneakers", mf_shoes: "sneakers", bc_shoes: "loafers", jd_shoes: "loafers",
};
const PLAIN = { top: "blouse", skirt: "aline", shoes: "flats" }, OUTER = { coat: "wool", puffer: "puffer", cardigan: "cardigan", robe: "robe" }, ACC = { shades: "shades", headband: "headband", scarf: "wrap", pearls: "pearls", bag: "bag", bigbag: "pocketbook", coffee: "coffee" };
/** the jobs' uniforms (careers, corporate, finance: shape "career_<id>") → their own shapes (3d/blender/lulu/uniforms.py). wears = it comes with its own top (a jacket + shirt in her top's colour, scrubs, a robe): her own
 *  stays out, and a cardigan with it; under = what of the skirt it covers ("tuck": it lies closer under the jacket, doll.js); head = the hat that goes with it. One nobody has modelled is made in code (newlulu.js › uniform) */
const JACKET = { wears: true, under: ["band", "tuck"] }, OPEN = { wears: true, under: [] };
const JOB = {
    cop: { ...JACKET, head: "capcop" }, nurse: JACKET, farmer: { under: ["*"], head: "strawhat" }, clerk: OPEN, attendant: { ...JACKET, head: "visor" }, lawyer: JACKET, judge: { wears: true, under: ["*"], hem: 0.12 }, bt: JACKET, bcba: OPEN, mafia: JACKET, guru: { ...JACKET, head: "headset" },
    advisor: JACKET, reporter: JACKET, candidate: JACKET, mayor: JACKET, fin: JACKET, corp: JACKET,
};
/** THE NEW CUTS (3d/blender/lulu/modern.py; a piece names its shape itself: clothes/newcuts.js › cut). trousers: legs of their own (no `legs`, no lap: cloth.js) · knee: a skirt that ends at her knee or above it, (the number: where its hem is), always with
 *  `leggings` under it · whole: one piece from her neck down, so what she has in her skirt's slot stays in the closet · hem: how low it hangs */
export const CUT = {
    jeans: { trousers: 1 }, widejeans: { trousers: 1 }, trousers: { trousers: 1 }, joggers: { trousers: 1 }, overalls: { trousers: 1, bib: 1 }, plisse: { trousers: 1, whole: 1 }, suit: { trousers: 1, whole: 1 }, jumpsuit: { trousers: 1, whole: 1 },
    kilt: { knee: 0.482 }, denimskirt: { knee: 0.425 }, teedress: { knee: 0.436, whole: 1 }, shirtdress: { whole: 1 }, sundress: { whole: 1 }, gown: { whole: 1, hem: 0.12 },
};
/** a coat that is closed down to her shins (without a long skirt in it `petti` closes it from below) · tops too thick to go under a jacket as they are ("slimtop": doll.js draws them in; "slimmer" under a cardigan, which is close itself) */
const EASY = new Set(["tee", "sundress", "teedress", "jumpsuit", "plisse"]), LONG = new Set(["camel", "wool", "mustard", "trench", "cape", "shawl"]), THICK = new Set(["cable", "hoodie", "tracktop", "vest"]), OPENJ = new Set(["blazer", "denimjacket", "sequins"]);
/** tights the color of skin, under a skirt at the knee, would read as bare legs: there the leggings are black */
const LEGGINGS = "#1d1b22", bare = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return r > 120 && r > g && g >= b && r - b > 18 && r - b < 130; };
const SHORT = new Set(["tee", "elbow", "jumpsuit", "teedress", "plisse", "sundress"]);
/** Does she wear trousers, a skirt at the knee or a short sleeve that a coat doesn't cover? (clothes/wrap.js: the wrap by the door of a holy place) */
export function shortish(o) {
    const c = pieceById(o.outer), s = c && shapeOf(c); if (LONG.has(s) || s === "robe") return false; const t = pieceById(o.top), k = pieceById(o.skirt), T = t ? shapeOf(t) : "", W = CUT[T], B = (W && W.whole ? W : CUT[k ? shapeOf(k) : ""]) || {};
    return !!(B.trousers || B.knee || (SHORT.has(T) && !c));
}
export const jobShape = p => (p && p.slot === "acc" && /^career_/.test(p.shape) && JOB[p.shape.slice(7)] ? p.shape.slice(7) : null);
/** extras that lie on her chest or hip: they come in a second size, worn over a coat */
const OVERCOAT = new Set(["wrap", "pearls", "bag", "kugel", "zipbag", "money", "backpack"]);
/** what a layer hides: { slot: [bits] } ("*" = all of it) */
const HIDES = {
    camel: { top: ["belly", "back", "sleeves", "cuffs", "hem"], skirt: ["band", "skirthip", "skirttop"] }, trench: { top: ["belly", "back", "sleeves", "cuffs", "hem"], skirt: ["band", "skirthip", "skirttop"] }, wool: { top: ["belly", "back", "sleeves", "cuffs", "hem", "strings"], skirt: ["band", "skirthip", "skirttop"] },
    mustard: { top: ["belly", "back", "sleeves", "cuffs", "hem", "strings"], skirt: ["band", "skirthip", "skirttop"] },
    puffer: { top: ["*"], skirt: ["band", "skirthip"] }, robe: { top: ["*"], skirt: ["*"] }, cardigan: { top: ["back", "sleeves", "cuffs", "hem"] }, cable: { skirt: ["band", "skirthip"] }, lanes: { skirt: ["band", "skirthip"] }, crewtop: { skirt: ["band", "skirthip"] }, turtle: { skirt: ["band", "skirthip"] },
    hoodie: { skirt: ["band", "skirthip"] }, tracktop: { skirt: ["band", "skirthip"] }, peplum: { skirt: ["band", "skirthip"] }, vest: { skirt: ["band", "skirthip"] }, blazer: { top: ["sleeves", "cuffs", "arms", "jack", "slimtop"] }, sequins: { top: ["sleeves", "cuffs", "arms", "jack", "slimtop"] }, denimjacket: { top: ["sleeves", "cuffs", "arms", "jack", "slimtop"] },
    shawl: { top: ["belly", "back", "sleeves", "cuffs", "hem", "collar"], skirt: ["band", "skirthip", "skirttop"] }, cape: { top: ["belly", "back", "sleeves", "cuffs", "hem"], skirt: ["band", "skirthip", "skirttop"] },
};
const UPPER = ["bib", "belly", "back", "collar", "sleeves", "cuffs", "hem", "arms", "jack", "belt"], ARMS = new Set(["camel", "wool", "mustard", "trench", "cape", "shawl", "cardigan"]);          // (her bare arms are inside these)
/** what hangs from her left hand (cloth.js moves it with her palm) */
const CARRIED = /^(nurse|lawyer|bt|bcba|advisor|candidate|fin|corp)C?$|^pocketbook$|^tote$/;
export const HAIRS = { sheitel: "sheitel", bouncy: "bouncy", avigail: "avigail" };
export const SKIN = "#ffd2b0", HAIR = "#8b5a2b";
/** (her hair's picture darkens it: the salon's colour, a touch lighter) */
const tone = h => "#" + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * 1.11 + 2)).toString(16).padStart(2, "0")).join("");
export const shapeOf = p => p.cut || PIECE[p.id.replace(/^fin_[a-z]+_/, "fin_")] ||          /* (Gelt Street has one set of clothes, an id for each of its jobs) */ jobShape(p) || (p.slot === "outer" ? OUTER[p.shape] : p.slot === "acc" ? ACC[p.shape] : PLAIN[p.slot]);
/** An outfit → { parts: [[shape, hidden bits]], pal: the eight colours (skin, hair, top, skirt, tights, shoes, coat, extra) } */
export function lookOf(o = {}, { hair = "sheitel", colors = null } = {}) {
    const P = {}; for (const k of ["top", "skirt", "tights", "shoes", "outer", "acc"]) P[k] = pieceById(o[k]);
    const S = { head: "head", hair: HAIRS[hair] || "sheitel", legs: "legs", top: P.top ? shapeOf(P.top) : "blouse", skirt: P.skirt ? shapeOf(P.skirt) : "aline", shoes: P.shoes ? shapeOf(P.shoes) : "flats", outer: P.outer ? shapeOf(P.outer) : null, acc: P.acc ? shapeOf(P.acc) : null }, hide = {};
    for (const l of [S.top, S.outer]) for (const [k, b] of Object.entries(HIDES[l] || {})) hide[k] = [...(hide[k] || []), ...b];
    if (ARMS.has(S.outer)) hide.top = [...(hide.top || []), "arms", "jack"];
    if (S.acc && (S.acc === "headband" || S.acc === "shades" || S.acc === "enormes" || S.acc === "crown")) hide.hair = ["topshades"];
    if (S.acc === "headband" && hair === "bouncy") S.acc = "headbandB";
    const st = hair === "bouncy" ? "B" : hair === "avigail" ? "A" : ""; if (S.acc === "ballcap") { hide.hair = ["topshades", "tower"]; if (st === "B") S.acc = "ballcapB"; } if (S.acc === "claw" || S.acc === "hairbow") S.acc += st; if (S.acc === "sculpt") hide.hair = ["topshades"];
    if (S.acc === "wrap") hide.top = [...(hide.top || []), "collar"];
    const J = P.acc && jobShape(P.acc) ? JOB[S.acc] : null, coat = !!S.outer && S.outer !== "cardigan";
    if (J) {
        if (J.head) { S.head2 = J.head + (hair === "bouncy" ? "B" : hair === "avigail" && J.head === "headset" ? "A" : ""); hide.hair = /cap|hat/.test(J.head) ? ["topshades", "tower"] : ["topshades"]; }          // (a hat: the tower of the Avigail goes up into it)
        if (S.acc === "farmer") hide.top = [...(hide.top || []), "hem"], hide.acc = [["cable", "turtle", "lanes", "crewtop", "silk"].includes(S.top) || S.outer ? "slim" : "thick"];          // (her bib in the size of what is under it)
        if (S.acc === "mafia") hide.hair = ["topshades"];          // (they are on her nose)
        if (!coat && J.wears) { S.outer = null; hide.top = ["*"]; } if (!coat) hide.skirt = [...((hide.skirt && S.outer) || []), ...J.under];
    }
    // the new cuts: what is on her legs, what a coat needs under it, one-piece things
    const coveredTop = (hide.top || []).includes("*") && (S.outer === "robe" || !!J), W = CUT[S.top], whole = W && W.whole && !coveredTop ? W : null, B = whole || CUT[S.skirt] || {}, off = !whole && (hide.skirt || []).includes("*"), long = LONG.has(S.outer), trousers = !!B.trousers && !off, knee = !!B.knee && !off;
    if (whole && S.outer === "puffer") hide.top = [...UPPER];          // (a puffer takes the place of a top; of a jumpsuit it covers the upper half)
    if (whole) { hide.top = [...(hide.top || []), ...(hide.skirt || [])]; S.skirt = null; } const low = whole ? "top" : "skirt";
    if (trousers || knee) {
        S.legs = trousers ? null : long ? "legs" : "leggings"; let h = (hide[low] || []).filter(b => b !== "tuck"); if (long) { if (S.outer !== "shawl") S.petti = "petti"; h = [...h.filter(b => b !== "skirttop"), "thigh", ...(trousers ? ["legin"] : []), ...(knee ? ["skirttop", "skirt"] : [])]; if (knee && !whole) h = ["*"]; } hide[low] = h;
if (B.bib && !long && S.outer !== "puffer" && (!J || coat)) S.bib = S.top === "hoodie" || S.top === "cable" || S.top === "tee" || S.top === "vest" || S.top === "tracktop" ? (OPENJ.has(S.outer) ? "bib" : "bibT") : "bib";
    }
    if (whole && long && S.top === "gown") hide.top.push("flarein");
    if (hide.top) hide.top = hide.top.filter(b => b !== "slimtop"); if ((S.outer || S.skirt === "overalls") && (THICK.has(S.top) || (EASY.has(S.top) && S.outer && !OPENJ.has(S.outer)))) hide.top = [...(hide.top || []), "slimtop"];
    if (S.outer === "cardigan" && THICK.has(S.top)) hide.top.push("slimmer"); if (trousers && !whole && !long && (S.outer === "cardigan" || (hide.skirt || []).includes("skirthip"))) hide.skirt = [...(hide.skirt || []), "tuckin"];
    if (coat && (J || OVERCOAT.has(S.acc))) S.acc += "C"; if (coat && J) hide.acc = [S.outer === "puffer" ? "slim" : "puff"];          // (a belt in the size of the coat)
    const parts = []; for (const [k, s] of Object.entries(S)) if (s && !(hide[k] || []).includes("*")) parts.push([s, (hide[k] || []).filter((b, i, l) => l.indexOf(b) === i).sort()]);
    if (o.jw) { parts.push(["jw:" + o.jw, []]); if (/h\d/.test(o.jw)) { const h = parts.find(q => q[0] === S.hair); if (h && !h[1].includes("topshades")) h[1] = [...h[1], "topshades"].sort(); } }          // (her jewelry, features/jewels/worn.js: made over everything above, in the same mesh; what's in her hair takes the place of her glasses)
    const C = colors || {}, c = (k, m) => (P[k] ? P[k].color : C[m] || BASE[k]);
    const socks = c("tights", "Tights");
    return { parts, hair, trousers: trousers && !long, knee: knee ? B.knee : 0, carries: CARRIED.test(S.acc || ""), hem: S.outer === "robe" ? 0.12 : (J && !coat && J.hem) || (whole && whole.hem) || (knee && !long ? 0.42 : 0.27), pal: [C.Skin || SKIN, tone(/^#[0-9a-f]{6}$/i.test(C.Hair) ? C.Hair : HAIR), c("top", "Top"), c("skirt", "Bottom"), knee && bare(socks) ? LEGGINGS : socks, c("shoes", "Shoes"), P.outer ? P.outer.color : "#ffffff", P.acc ? P.acc.color : "#ffffff"] };
}
