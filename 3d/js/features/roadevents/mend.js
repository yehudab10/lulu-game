// features/roadevents — 🔧 the road's breakables, mended (features/repairs) and SHARED (the relay's room notes — golden rule
// 11 (d)): a gate / toll arm she ran is a repairs record on her screen and, online with the relay's memory on, a note the
// room keeps — everyone near (and whoever comes by before the crew's done) sees it broken and sees the crew mend it.
import { ctx, on } from "../../core/ctx.js";

/** key → put a new arm on (train.js / toll.js register; the "gatearm" / "tollarm" recipes call it at the record's end). */
export const GATE_FIX = new Map(), TOLL_FIX = new Map();
const KINDS = new Set(["gatearm", "tollarm"]);
export const repairsOn = () => !!(ctx.repairs && ctx.repairs.damage && ctx.enabled("repairs"));
/** Still broken (a record not yet mended) — a set piece built later builds it broken. */
export const broken = key => !!(ctx.repairs && ctx.repairs.broken && ctx.repairs.broken(key));
/** She broke it here: the local record + (online) the room's note, so it's the same broken arm for everyone. */
export function shareDamage(kind, key, at) {
    if (!repairsOn()) return null;
    let rec = null;
    try { rec = ctx.repairs.damage(kind, key, at, {}); } catch (e) { console.error("[roadevents] repairs", e); }
    if (rec) { rec.since = Math.round(rec.since); rec.until = Math.round(rec.until); }     // (whole ms: the note carries the same times)
    if (rec && ctx.mp && ctx.mp.note && ctx.mp.memoryOn && ctx.mp.memoryOn()) {
        const ttl = Math.max(5000, rec.until - ctx.repairs.now() + 60000);
        ctx.mp.note(key, { r: kind, a: Math.round(rec.since), b: Math.round(rec.until), s: Math.round(at.s), d: +(+at.d).toFixed(1) }, ttl);
    }
    return rec;
}
// somebody else's note (or one in a hello): the same record on this screen
on("mp:note", ({ k, d }) => {
    if (!d || !KINDS.has(d.r) || !repairsOn() || !(d.b > 0) || !Number.isFinite(d.s)) return;
    try { ctx.repairs.note({ kind: d.r, key: k, since: d.a, until: d.b, at: { s: d.s, d: d.d || 0 } }); } catch (e) { console.error("[roadevents] repairs note", e); }
});
