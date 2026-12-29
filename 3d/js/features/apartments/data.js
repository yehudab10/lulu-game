// features/apartments/data.js — 280 Ocean Parkway: every number and every name of the apartment house. No three.js, no services: the rooms, the
// realtor, the relay's client and Story Mode's own page all read this file.
//
// AN APARTMENT IS A HOME (features/realestate) with an id of the same shape as a front door's, `midwood:<x>:<z>`, but far outside the town's
// ground (its coordinates stop near ±380), so it can never be a real door's place and the relay (server/homes.mjs › HOUSE_RE) takes it as it is:
//     midwood:<9000 + floor>:<unit 1..12>          14C = midwood:9014:3
const q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
/** The switch (repo rule: every new behavior has one). ?apartments=0 / 1; a test page has it when it asks for it (&enable=…apartments…) or enables everything. */
export const SWITCH = { on: true };
{ const want = q.get("apartments"), en = q.get("enable"); if (want != null) SWITCH.on = want !== "0"; else if (q.has("test") && en && !en.split(",").includes("apartments")) SWITCH.on = false; }

export const TOWN = "midwood", BASE = 9000;
export const HOUSE = { name: "THE PARKWAY ARMS", short: "The Parkway Arms", number: "280", street: "Ocean Parkway", address: "280 Ocean Parkway" };
/** The letters on a floor: A–F look out on the Parkway (three rooms), G–M on the yard at the back (two). No I: it looked like a 1 and the mail went to 1. */
export const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "J", "K", "L", "M"];
export const FRONT = 6, UNITS = LETTERS.length;
/** The floors people live on. The lobby is 1. There is no 13: the elevator goes past something, and nobody asks. MORE FLOORS = a bigger `top` here
 *  (or by themselves, when every apartment is taken: ../realestate/flats.js › topNow). */
export const FLOORS = { first: 2, top: 16, skip: [13], max: 98 };
/** The lobby, as a floor number. */
export const LOBBYF = 1;
/** Somebody else's: the floor over the last one, however many there are. One door, never for sale. */
export const PENTHOUSE = { id: "ph", label: "PH" };
/** Prices: [first floor, one floor more, rounding]. The cheapest house in town is 5,050. */
export const PRICE = { back: [2400, 130], front: [5200, 300], round: 50 };

/** Is this one of the building's floors (as far as numbers go: not whether it's been built yet)? */
export const isFloor = f => Number.isInteger(f) && f >= FLOORS.first && f <= FLOORS.max && !FLOORS.skip.includes(f);
/** Every floor from the first to `top`. */
export const floorList = (top = FLOORS.top) => { const o = []; for (let f = FLOORS.first; f <= Math.min(top, FLOORS.max); f++) if (isFloor(f)) o.push(f); return o; };
/** How many floors stand on each other under f (no 13): 2 → 0. */
export const storey = f => f - FLOORS.first - FLOORS.skip.filter(s => s < f).length;
export const idOf = (f, u) => `${TOWN}:${BASE + f}:${u}`;
const RE = new RegExp(`^${TOWN}:${String(BASE).slice(0, 1)}(\\d{3}):(\\d{1,2})$`);
/** An id → { id, floor, unit (1..12), letter, front, label: "14C", address } or null (a real front door, or nothing at all). */
export function parse(id) {
    const m = RE.exec(String(id || "")); if (!m) return null;
    const floor = +m[1], unit = +m[2]; if (!isFloor(floor) || unit < 1 || unit > UNITS) return null;
    const letter = LETTERS[unit - 1];
    return { id: idOf(floor, unit), floor, unit, letter, front: unit <= FRONT, label: floor + letter, address: `${HOUSE.address}, ${floor}${letter}` };
}
export const isApt = id => !!parse(id);
/** Where the building's door is in Midwood's own metres (test `apartments` holds it to the town), for whoever asks where on the ground a home is: an apartment's id is no place. → [x, z] | null */
export const AT = [-227.4, 201.8];
export const groundOf = id => (isApt(id) ? AT : null);
export function priceOf(a) { const [p, k] = a.front ? PRICE.front : PRICE.back; return Math.round((p + k * storey(a.floor)) / PRICE.round) * PRICE.round; }
/** "14C" → "Fourteen C" (the super says it like that). */
const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
export const floorWord = f => (f < 20 ? ONES[f] : TENS[Math.floor(f / 10)] + (f % 10 ? "-" + ONES[f % 10].toLowerCase() : ""));
export const spoken = a => `${floorWord(a.floor)} ${a.letter}`;
