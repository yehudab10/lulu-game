// features/cinema/place.js — the Dent as TOWN DATA (Midwood's `uses.cinema` + a clearing): Avenue L at the corner of Coney Island Avenue (block 2,0's north face).
// Off = the face keeps its houses.
import { KEY, DIMS } from "./model.js";
import { SWITCH } from "./data.js";
/** The gap it stands in (town/build.js › clearings: the face keeps its dice, so nobody's front door gets another address — players own houses by their place). */
export const cinemaClearing = o => (SWITCH.on ? [Object.assign({ w: DIMS.w + 0.6, d: 17, use: "cinema", spot: "dent" }, o)] : []);
export const cinemaUse = o => Object.assign({ key: KEY, fallback: null, dims: DIMS, spot: "dent", walls: [17, 11], sign: ["THE DENT  NOW SHOW NG", "MOVIES · SINCE 1937"], signSize: [10.4, 1.4, 48], signW: 512, signBg: "#FFF6DC", signFg: ["#1B1020", "#A3202E"] }, o);
