// features/apartments/place.js — the Parkway Arms as TOWN DATA (Midwood's `uses.apartments` + a clearing): Ocean Parkway just off Avenue J (block 0,2's
// west face), in the place of a six-storey apartment house that had no door. Off = that one stands there again.
import { KEY, DIMS } from "./model.js";
import { SWITCH, HOUSE } from "./data.js";
/** The gap it stands in (town/build.js › clearings: the face keeps its dice, so nobody's front door gets another address — players own houses by their place). */
export const apartmentsClearing = o => (SWITCH.on ? [Object.assign({ w: 20, d: 18, use: "apartments", spot: "apartments" }, o)] : []);
export const apartmentsUse = o => Object.assign({ key: KEY, fallback: null, dims: DIMS, spot: "apartments", walls: [24, 16], sign: [HOUSE.name, HOUSE.number + " OCEAN PARKWAY"], signSize: [3.4, 0.56, 42], signW: 512, signBg: "#1B4A35", signFg: ["#F3E3B4", "#F3E3B4"] }, o);
