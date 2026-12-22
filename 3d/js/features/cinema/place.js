// features/cinema/place.js — the Dent as TOWN DATA (Midwood's `uses.cinema`): Avenue L at the corner of Coney Island Avenue (block 2,0's north face), a house or two
// left standing beside it. Off = the face keeps its houses.
import { KEY, DIMS } from "./model.js";
import { SWITCH } from "./data.js";
export const cinemaFace = was => (SWITCH.on ? "cinema" : was);
export const cinemaUse = o => Object.assign({ key: KEY, fallback: null, dims: DIMS, spot: "dent", walls: [17, 11], sign: ["THE DENT  NOW SHOW NG", "MOVIES · SINCE 1937"], signSize: [10.4, 1.4, 48], signW: 512, signBg: "#FFF6DC", signFg: ["#1B1020", "#A3202E"] }, o);
