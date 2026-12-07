// features/dmv/place.js — the DMV as TOWN DATA (a town's `uses.dmv`, read by town/build.js › layoutFace), like
// features/cityhall/place.js. Importing this registers the code-built model (model.js) before the town builds.
// The spot "dmv" is the front door (on the sidewalk in front of the model's Anchor_door).
import { OFFICE_DIMS, OFFICE_KEY } from "./model.js";
import { L } from "./data.js";

/** A town's `uses.dmv`. opts: { u (offset from the face's middle), with ([{key, u}] — ordinary buildings beside it) }. */
export function dmvUse({ u = 0, with: beside = [] } = {}) {
    return {
        key: OFFICE_KEY, fallback: null, dims: OFFICE_DIMS, u, sign: L.sign, spot: "dmv",
        tints: { Walls: "#D9CBAE", Accent: "#1E4E8C" },
        signSize: [12.4, 0.92, 48], signW: 512, signBg: "#1E4E8C", signFg: ["#FFFFFF", "#FFE082"],     // (a SMALL atlas cell, like City Hall's: Midwood's sign atlas is tight)
        with: beside,
    };
}
