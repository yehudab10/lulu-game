// features/market/place.js — Glatt Mahal as TOWN DATA (a town's `uses.market`, read by town/build.js › layoutFace), like
// features/cityhall's place.js: a town file calls marketUse("<town>", { with }) for its block face — and marketFace(kind)
// for the face's kind, which is "market" only while THE SWITCH is on (off: the face keeps what it had). Importing this
// registers the code-built model (models.js), so it's there before the town builds.
import { STORE_DIMS, STORE_KEY } from "./models.js";
import { TOWNS, SWITCH } from "./data.js";

/** The face kind to use: "market" while the switch is on, else the face's old kind (`was`). */
export const marketFace = was => (SWITCH.on ? "market" : was);
/**
 * A town's `uses.market`. opts: { u (offset from the face's middle), with ([{key, u, list}] — ordinary buildings beside it) }.
 * The spot "market" is the front door (on the sidewalk in front of the model's Anchor_door). `walls` keeps her and the
 * camera out of the big box (its front + sides as solid circles).
 */
export function marketUse(town, { u = 0, with: beside = [] } = {}) {
    const T = TOWNS[town] || TOWNS.lakewood;
    return {
        key: STORE_KEY, fallback: null, dims: STORE_DIMS, u, sign: T.sign, spot: "market", tints: T.tints, walls: [STORE_DIMS.w, STORE_DIMS.d],
        signSize: [7.4, 1.25, 56], signW: 512, signBg: T.signBg, signFg: T.signFg,      // (a SMALL cell: each town's one sign atlas is tight)
        with: beside,
    };
}
