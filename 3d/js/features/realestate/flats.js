// features/realestate/flats.js — 🏢 APARTMENTS AS HOMES (features/apartments: the Parkway Arms). A flat is a home like any front door's: the same registry, the
// same price rules, the same realtor. What differs is here: it stands in no catalogue (168 of them at one door on the street, and more when they're gone), so
// lookup() asks flatRec for a record; how many floors there are now; and which flats are for sale today.
//
//   THE FLOORS are data (apartments/data.js › FLOORS.top). When every three-room flat up to the top is somebody's, one more floor is there (floorsNow): the
//   building is never full, for a buyer or for the apartment features/apartments/gift.js gives. A stray claim far up can't stretch it: past the last full floor
//   only the next two count.
import { ctx } from "../../core/ctx.js";
import { SWITCH, FLOORS, FRONT, UNITS, TOWN, HOUSE, isFloor, floorList, parse, idOf, priceOf, isApt } from "../apartments/data.js";
import { registry } from "./registry.js";
import { hash, valueOf, today } from "./market.js";

const unit = s => hash(s) / 4294967296;
/** share: how many of the free flats are for sale on a day (the rest: "not today") · cheap: the N cheapest free ones always are · days: a listing stays this long. */
export const FLATS = { share: 0.14, cheap: 3, days: 4 };
const HIGH = ["You're so high up the pigeons knock.", "From up here the traffic is a hobby.", "On a clear day you see the ocean. On the other days you see Mrs. Adler's laundry."];
const LOW = ["Second floor. If the elevator is thinking about something, you walk.", "You hear the lobby from here. You'll know everything first.", "Close to the mailboxes. The bills hardly have to travel."];
const BACK = "It looks out on the yard. Quiet! Except for the yard.", FRONTL = "Ocean Parkway, right in the window. People pay to sit on a bench there. You get it from the couch.";

const CACHE = { at: "", by: new Map() };
/** The record of flat `id` (as market.js makes them for a front door) while its town stands around her, else null. Its door, for everybody outside, is the building's. */
export function flatRec(id) {
    const a = parse(id), T = ctx.town; if (!a || !SWITCH.on || !T || !T.active || !T.def || T.def.id !== TOWN || !T.spot) return null;
    const s = T.spot("apartments"); if (!s) return null;
    const at = `${Math.round(s.x)},${Math.round(s.z)}`; if (CACHE.at !== at) { CACHE.at = at; CACHE.by.clear(); }
    const was = CACHE.by.get(a.id); if (was) return was;
    const p = { x: s.x, z: s.z }, k = a.floor >= 10 ? HIGH : a.floor <= 4 ? LOW : null, r = {
        id: a.id, town: TOWN, apt: true, floor: a.floor, unit: a.unit, flat: a.label, house: -1, j: a.unit, model: "apartment", kind: "apartment", rooms: a.front ? 3 : 2,
        label: a.front ? "three-room apartment" : "two-room apartment", blurb: "an apartment with an elevator", street: HOUSE.street, number: HOUSE.number, address: a.address,
        price: priceOf(a), nb: null, nbLine: null, why: [a.front ? FRONTL : BACK].concat(k ? [k[a.unit % k.length]] : []),
        door: p, lot: p, ap: p, sign: null, ux: s.ux, uz: s.uz, nx: s.nx, nz: s.nz, lx: 9000 + a.floor, lz: a.unit, family: false };
    CACHE.by.set(a.id, r); return r;
}
const taken = id => !!registry.ownerOf(id);
const fronts = f => { for (let u = 1; u <= FRONT; u++) if (!taken(idOf(f, u))) return false; return true; };
/** The highest floor that's been built: FLOORS.top, and one more each time the three-room flats up to there are all somebody's (and any floor just above with somebody on it). */
const TOP = { at: -1, n: -1, v: FLOORS.top };
export function topNow() { const t = Math.floor(performance.now() / 500), n = registry.count(); if (TOP.at !== t || TOP.n !== n) { TOP.at = t; TOP.n = n; TOP.v = topOf(); } return TOP.v; }
function topOf() {
    let top = FLOORS.top; while (top < FLOORS.max && floorList(top).every(fronts)) top = next(top);
    const seen = registry.others().map(o => o.id).concat(registry.listFor(TOWN).map(h => h.id)).map(parse).filter(Boolean);
    let far = top; for (let k = 0, f = top; k < 2; k++) { f = next(f); if (seen.some(a => a.floor === f)) far = f; }
    for (const h of registry.listFor(TOWN)) { const a = parse(h.id); if (a && a.floor > far) far = a.floor; }          // (hers is always there)
    return Math.min(FLOORS.max, far);
}
export const next = f => { do f++; while (FLOORS.skip.includes(f)); return Math.min(f, FLOORS.max); };
export const floorsNow = () => floorList(topNow());
/** Every flat of the building nobody has, [id…]. */
export function free({ front = null } = {}) { const out = []; for (const f of floorsNow()) for (let u = 1; u <= UNITS; u++) if (front === null || front === u <= FRONT) { const id = idOf(f, u); if (!taken(id)) out.push(id); } return out; }

const CH = { at: -1, n: 0, ids: new Set() };
/** The cheapest free ones: always for sale (whoever has 2,400 coins finds one). */
function cheap() { const t = Math.floor(performance.now() / 1000), n = registry.count(); if (CH.at === t && CH.n === n) return CH.ids; CH.at = t; CH.n = n; CH.ids = new Set(free().map(id => ({ id, p: priceOf(parse(id)) })).sort((a, b) => a.p - b.p || (a.id < b.id ? -1 : 1)).slice(0, FLATS.cheap).map(x => x.id)); return CH.ids; }
/** For sale today? (market.js › isListed asks after it has made sure that nobody owns it.) */
export function flatListed(rec, day = today()) {
    if (!isFloor(rec.floor) || rec.floor > topNow()) return false; if (cheap().has(rec.id)) return true;
    const ph = Math.floor(unit(rec.id + ":w") * FLATS.days); return unit(`${rec.id}:${Math.floor((day + ph) / FLATS.days)}`) < FLATS.share;
}
/** All that are for sale today · the ones on the realtor's board: the cheapest, the cheapest with three rooms, the highest. */
export const flatsFor = (day = today()) => (flatRec(idOf(FLOORS.first, 1)) ? free().map(flatRec).filter(r => r && flatListed(r, day)) : []);
export function boardFlats(day = today()) {
    const L = flatsFor(day).sort((a, b) => valueOf(a, day) - valueOf(b, day)); if (!L.length) return [];
    return [...new Set([L[0], L.find(r => r.rooms === 3), L.slice().sort((a, b) => b.floor - a.floor || a.unit - b.unit)[0]].filter(Boolean))];
}
/** What a flat of hers is worth when it isn't its price that says so: the one she was given is worth the coin it cost, and nothing if she had none to pay with · one only the relay remembers (a new phone) nothing. null = as any home. */
export const flatWorth = (id, h) => (h && h.gift ? (h.paid === 0 ? 0 : 1) : isApt(id) && !(h && h.price > 0) ? 0 : null);
export { isApt };
