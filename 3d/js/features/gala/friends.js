// features/gala/friends.js — 👯 HER GROUP COMES TOO. No server change: while the evening is on, the hostess carries it as one short text in
// her own snapshot (d.x.ga: the plan, the twelve and who sits where, ≈ 60 bytes, + what is happening right now). A friend asks Mrs. Tischler
// and walks into the same hall (features/together shares the room, friends only): everybody's down already, there's a table with her name on
// it, she hears the speech, sees who flies where, can pull people out too. Her own screen runs its own cloud: what she does there is hers,
// except an ankle she pulls, which counts for the hostess (one small broadcast "gap"). The bill is the hostess's alone.
import { ctx, on } from "../../core/ctx.js";
import { CAST, HALLS, FOODS, BANDS, ICES, CAUSES } from "./data.js";

export const FR = { inst: null, guest: null, act: null, n: 0, sent: "" };          // guest: { uid, name } she's visiting · act: what's happening (hostess)
const party = () => !!(ctx.party && ctx.party.active), others = () => (party() ? ctx.party.members().filter(u => u !== ctx.party.uid) : []), nameOf = u => { try { return ctx.party.displayName(u) || "your friend"; } catch (e) { return "your friend"; } };
const KEYS = Object.keys(CAST).concat(["@1", "@2"]), AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", ix = (L, id) => Math.max(0, L.findIndex(o => o.id === id));
/** The evening as one short text, and back (null = not one). */
export const encode = p => [ix(CAUSES, p.cause), ix(HALLS, p.hall), ix(FOODS, p.food), ix(BANDS, p.band), ix(ICES, p.ice)].join("") + "." + p.ids.map(k => AZ[KEYS.indexOf(k)]).join("") + "." + p.seat.map(s => (s < 0 ? 0 : s)).join("") + "." + (p.ten || [0, 1]).join("-") + "." + (p.seed >>> 0).toString(36) + "." + AZ[KEYS.indexOf(p.melt)];
export function decode(s) {
    const m = typeof s === "string" && /^([0-5])([0-2])([0-2])([0-2])([0-2])\.([A-Z]{12})\.([0-3]{12})\.(\d{1,3})-(\d{1,3})\.([a-z0-9]{1,8})\.([A-Z])$/.exec(s); if (!m) return null; const ids = [...m[6]].map(c => KEYS[AZ.indexOf(c)]), melt = KEYS[AZ.indexOf(m[11])]; if (ids.some(k => !k) || new Set(ids).size !== 12 || !CAST[melt] || !CAUSES[+m[1]]) return null;
    return { cause: CAUSES[+m[1]].id, hall: HALLS[+m[2]].id, food: FOODS[+m[3]].id, band: BANDS[+m[4]].id, ice: ICES[+m[5]].id, ids, seat: [...m[7]].map(Number), ten: [+m[8], +m[9]], seed: parseInt(m[10], 36) | 0, melt, regrets: [], feuds: [], likes: [] };
}
/** The hostess: the evening's on (p) / over (null). */
export function publish(p) { FR.act = null; FR.plan = p ? encode(p) : null; FR.inst = p && party() ? ctx.party.uid : null; push(); }
/** …and something happens: "s", k, n (her speech) · "f", a, b, kind (the fight) · "e" (it's over). Kept in the snapshot, so nobody misses it. */
export function act(k, ...a) { if (!FR.plan) return; FR.act = [++FR.n, k].concat(a); push(); }
function push() { if (!ctx.party || !ctx.party.setX) return; const v = FR.plan && party() ? (FR.act ? [FR.plan].concat(FR.act) : [FR.plan]) : null, key = JSON.stringify(v); if (key === FR.sent) return; FR.sent = key; try { ctx.party.setX("ga", v); } catch (e) { /* not connected */ } }
const rowOf = uid => { try { const p = ctx.party.peer(uid), v = p && p.x && p.x.ga; return p && Array.isArray(v) && (!ctx.party.fresh || ctx.party.fresh(p, 8000)) ? v : null; } catch (e) { return null; } };
/** Friends whose evening is on: [{ uid, name, plan }]. */
export function evenings() { return others().map(uid => { const v = rowOf(uid), plan = v && decode(v[0]); return plan ? { uid, name: nameOf(uid), plan } : null; }).filter(Boolean); }
/** What's happening at the one she's at: null = it's over · { n, k, a } · { n: 0 } nothing yet. */
export function now() { const v = FR.guest && rowOf(FR.guest.uid); if (!v || !decode(v[0])) return null; return v.length > 1 && Number.isFinite(v[1]) ? { n: v[1], k: String(v[2]), a: v.slice(3, 6) } : { n: 0 }; }
export const come = o => { FR.guest = { uid: o.uid, name: o.name, plan: o.plan }; FR.inst = o.uid; };
export const gone = () => { FR.guest = null; FR.inst = null; };
/** She pulled somebody out at a friend's: tell her. */
export const pulled = () => { if (FR.guest) try { ctx.party.broadcast("gap", FR.guest.uid); } catch (e) { /* not connected */ } };
let onPull = null; export const heard = fn => { onPull = fn; };
export function friendsIn() { try { return ctx.together && ctx.together.mates ? ctx.together.mates() : []; } catch (e) { return []; } }
export const inGroup = () => party() || !!FR.look;          // (look: pictures)
export function wire(room) {
    try { if (ctx.together && ctx.together.addShared) ctx.together.addShared(room, () => (FR.inst == null ? null : String(FR.inst))); } catch (e) { console.warn("[gala] shared", e); }
    on("party:bc", ({ p, k, a }) => { if (k === "gap" && p && Array.isArray(a) && party() && a[0] === ctx.party.uid && others().includes(p.uid) && onPull) onPull(nameOf(p.uid)); });
    on("party:status", e => { if (e && e.want === false) { FR.sent = ""; ctx.party.setX("ga", null); if (!FR.guest) FR.inst = null; } });
}
