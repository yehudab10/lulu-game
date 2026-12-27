// features/space/moon/live-rec.js: 🎞️ while she walks up there, a few clips of it go into her save (S.tape: { t whose trip, c the clips, seen }); the square shows them once when she's back (live-show.js). Comes with all.js, does nothing before she stands on the moon.
import { hook } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { RD } from "../orbit/ride.js";
import { api } from "./index.js";
import { Recorder, unpack } from "./live-tape.js";
let rec = null, ride = null;
export const debugRec = { err: null, get rec() { return rec; } };
/** Whose trip it is: the same after a refresh up there (S.now.t), another one the next time. */
const trip = r => { const n = api.S.now; return (n && Number.isFinite(n.t) && n.t) || r.tapeT || (r.tapeT = Date.now()); };
function step(dt) {
    const r = RD.on, m = r && r.moon; if (!m || !m.on || !m.me) { if (rec && !r) rec = ride = null; return; } const S = api.S;
    if (ride !== r) { ride = r; const t = trip(r), old = S.tape && S.tape.t === t ? S.tape : null; if (!old) S.tape = { t, c: "", seen: 0 }; rec = new Recorder(old && unpack(old.c)); }
    const me = m.me, up = m.W && !m.W.leap ? 0 : +me.air || 0; if (rec.step(Math.min(dt || 0.033, 0.1), { x: me.x, z: me.z, yaw: me.yaw, y: up }, (m.hold && m.hold.act) || "")) { S.tape.c = rec.str(); saveSoon(); }
}
// (up there the picture is a view of its own: one of the two comes, never both)
for (const h of ["prerender", "prerenderView"]) hook(h, dt => { try { step(dt); } catch (e) { if (!debugRec.err) { debugRec.err = String((e && e.stack) || e); console.error("[moon live] record", e); } } });
