// features/coney/data.js — every number, name and line of Coney Island's PLACE (roadmap 50, ci/coney). Parody names only: no
// real park, ride, brand or person (the neighbourhood's and its streets' names are the real ones).
//
// THE SWITCH: OFF until the coordinator (after the owner's yes) turns it on. `?coney=1` on for a page, `?coney=0` off; a
// test page (?test) follows `&enable=…coney…`.
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]coney=([^&]*)/) || [])[1];
export const SWITCH = { on: false };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\bconey\b/.test(Q);

export const TOWN = "coney", NAME = "Coney Island";
