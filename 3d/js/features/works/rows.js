// features/works/rows.js — what stands on which lot. Two sources, one answer (view):
//   the RELAY'S rows (net.js) — everybody's: which ride, whose, since when, open or not. They win.
//   HER OWN records (this device's save) — what a row never carries: what she paid, the box, the paint. rec.id ties one to its row.
// A record without a row (offline, the switch off, no username, or the lot was needed) stands on its own lot, else on the first
// free one — only on her screen until the relay takes it; no lot free: it's "at a fair in New Jersey" (nothing lost: the box still
// comes to her) and goes up again when one is.
import { store, saveNow } from "../../core/save.js";
import * as I from "../bigidea/ideas.js";
export { I };
import { LOTS, isLot, openLots, buildMins } from "./lots.js";
import * as R from "./ride.js";
import * as B from "./books.js";
import { canBuild, nameOf as signOf } from "./building.js";
import { N, knows } from "./net.js";

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const T = { off: 0 };          // (tests move the building clock)
export const clock = () => Date.now() + T.off * 1000;
export const D = () => { const d = store("works", { v: 1, lots: {} }); if (!d.lots || typeof d.lots !== "object" || Array.isArray(d.lots)) d.lots = {}; if (!Array.isArray(d.bye)) d.bye = []; if (!Array.isArray(d.said)) d.said = []; return d; };
export const recs = () => D().lots;
/** A record's key = the lot it began on (with ~2 … when that one is still in use by one that moved). */
export const lotOf = key => String(key).split("~")[0];
export const newKey = lot => { let k = lot, n = 2; while (own(recs(), k)) k = lot + "~" + n++; return k; };

/** An idea (or a ride's six numbers) → a ride that can be built, or null. */
export function rideOf(idea) {
    if (!idea || typeof idea !== "object") return null; if (idea.move) return R.clean(idea);
    const o = idea.opts || {}, by = { coaster: ["coaster", "twister"], spinner: ["spin", "whirl", "wave", "carpet", "swing"], slowride: ["slow", "float"], wheel: ["wheel"] }[idea.what], n = (+idea.seed >>> 0) || 1;
    return R.clean({ move: o.move || (by ? by[n % by.length] : R.MOVE_IDS[n % R.MOVE_IDS.length]), theme: o.theme || R.THEME_IDS[(n >> 4) % R.THEME_IDS.length], size: o.size ?? 1, speed: o.speed ?? 1, safety: o.safety ?? (o.permit === "none" ? 0 : 1), seed: n });
}
/** Anything else a lot can hold: a shop, a park, a tower … → its idea, made safe, or null. */
export const thingOf = idea => { const i = idea && idea.do ? I.clean(idea) : null; return i && canBuild(i.what) ? i : null; };
export const isShop = o => o.kind === "ride" || (!!o.i && I.isBusiness(o.i));
const WHATS = { coaster: "coaster", twister: "coaster", drop: "coaster", slow: "slowride", float: "slowride", wheel: "wheel" };
/** A ride picked from Mr. Fink's plans → the sentence it is ("I'm going to BUILD a ride that spins on the empty lot with my own money"). */
export const ideaOf = (r, lot, permit, how) => I.clean({ do: "build", what: WHATS[r.move] || "spinner", where: lot, how: how || "own", seed: r.seed || 65536, opts: Object.assign({ move: r.move, theme: r.theme, size: r.size, speed: r.speed, safety: r.safety }, permit ? { permit } : {}) });

/** A thing's name (the one on its sign, or what it is) and the numbers books.js counts with. */
function dress(o) { const p = o.i.opts || {}; o.name = signOf(o.i) || I.WHAT[o.i.what].card.toUpperCase(); o.r = { move: "", theme: o.i.what, size: [0, 1, 2].includes(p.size) ? p.size : 1, speed: 1, safety: 2, seed: o.i.seed % 65536 }; return o; }
/** What a save says, made safe → the record or null. */
export function get(key) {
    const o = own(recs(), key) ? recs()[key] : null; if (!o || typeof o !== "object" || !isLot(lotOf(key))) return null;
    if (o.kind === "thing") { o.i = thingOf(o.i); if (!o.i) return null; dress(o); } else if (o.kind === "ride") { o.r = R.clean(o.r); o.name = R.nameOf(o.r); } else return null; if (!(o.t0 > 0) || o.t0 > clock() + 864e5) o.t0 = clock(); o.mins = Math.max(0.1, Math.min(600, +o.mins || B.minutes(o.r))); o.paid = Math.max(0, Math.min(1e6, +o.paid || 0));
    o.box = Math.max(0, Math.min(B.boxHolds(o.r, o.paid), +o.box || 0)); o.beats = Math.max(0, +o.beats || 0); o.coat = Math.max(0, +o.coat || 0); o.full = isShop(o) && o.box >= B.boxHolds(o.r, o.paid); if (!isLot(o.at)) o.at = lotOf(key); o.key = key; o.mine = true; return o;
}
export const keys = () => Object.keys(recs()).filter(k => get(k));
export const pct = o => (o.openAt ? 1 : Math.max(0, Math.min(1, (clock() - o.t0) / 60000 / o.mins)));
export const stage = o => (o.openAt ? "open" : pct(o) >= 1 ? "ready" : pct(o) < 0.3 ? "hole" : "frame");

/** When a row's building began and will be done, on this device's clock. */
function times(row, o) {
    const s = row.s || [0, 0], idea = I.rowIdea(row), end = row.t + buildMins(idea) * 60000, done = s[0] ? Math.min(s[0] + ((N.cfg && N.cfg.rushMs) || 25000), end) : end;
    o.mins = Math.max(0.05, (end - row.t) / 60000); o.t0 = done - o.mins * 60000 - N.skew; o.openAt = s[1] ? s[1] - N.skew : (o.key && o.openAt) || 0; return o;
}
const cache = new Map();
/** A row → what a plot shows (a stranger's), or her own record with the row's times. */
function viewOf(row) {
    if (row.mine) { const k = keys().find(x => recs()[x].id === row.id); if (k) { const o = get(k); o.at = row.i[2]; o.row = undefined; return times(row, o); } }
    const c = cache.get(row.id); if (c) return times(row, Object.assign(c, { mine: !!row.mine }));
    const idea = I.rowIdea(row), i = idea && !LOTS[row.i[2]].plot ? thingOf(idea) : null, r = i ? null : idea && LOTS[row.i[2]].plot && rideOf(idea); if (!r && !i) return null; const o = times(row, { kind: r ? "ride" : "thing", id: row.id, ...(r ? { r, name: R.nameOf(r) } : dress({ i })), by: String(row.n || "").slice(0, 24), paid: 0, box: 0, beats: 0, coat: 0, permit: (idea.opts || {}).permit || "", mine: !!row.mine }); if (cache.size > 40) cache.clear(); cache.set(row.id, o); return o;
}
/** Who's where in a town: { at: Map lot → view, tour: [keys] } */
export function places(town) {
    const at = new Map(), tour = [], taken = l => at.has(l);
    if (N.on && N.town === town) for (const row of N.rows.values()) if (Array.isArray(row.i) && isLot(row.i[2]) && LOTS[row.i[2]].town === town) { const v = viewOf(row); if (v) at.set(row.i[2], v); }
    for (const k of keys()) { const o = get(k); if (LOTS[lotOf(k)].town !== town || (o.id && [...at.values()].includes(o))) continue; const lot = !taken(o.at) ? o.at : !taken(lotOf(k)) ? lotOf(k) : Object.keys(LOTS).find(l => LOTS[l].town === town && !taken(l)); if (lot) at.set(lot, o); else tour.push(k); }
    return { at, tour };
}
/** The lots that stand open. With the relay off there is one, as ever (nobody else could take it). */
export const open = (town, P = places(town)) => { const L = openLots(town, l => P.at.has(l), knows); return N.on ? L : L.filter((l, i) => LOTS[l].spot || P.at.has(l) || !i); };
/** The relay's row on a lot (whoever's), or null. */
export const rowOn = lot => { if (N.on) for (const r of N.rows.values()) if (r.i && r.i[2] === lot) return r; return null; };
export const forget = key => { delete recs()[key]; saveNow(); };
