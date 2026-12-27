// features/space/moon/live-rec.js: 🎞️ while she walks up there, a few clips of it go into her save (S.tape: { t whose trip, c the clips, seen }); the square shows them once when she's back (live-show.js). Comes with all.js, does nothing before she stands on the moon.
import { hook } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { RD } from "../orbit/ride.js";
import { api } from "./index.js";
import { Recorder, unpack } from "./live-tape.js";
let rec = null, ride = null;
/** Whose trip it is: the same after a refresh up there (S.now.t), another one the next time. */
const trip = r => { const n = api.S.now; return (n && Number.isFinite(n.t) && n.t) || r.tapeT || (r.tapeT = Date.now()); };
hook("prerender", dt => {
    const r = RD.on, m = r && r.moon; if (!m || !m.on || !m.me) { if (rec && !r) rec = ride = null; return; } const S = api.S;
    if (ride !== r) { ride = r; const t = trip(r), old = S.tape && S.tape.t === t ? S.tape : null; if (!old) S.tape = { t, c: "", seen: 0 }; rec = new Recorder(old && unpack(old.c)); }
    const me = m.me, h = m.G && m.G.h ? m.G.h(me.x, me.z) : 0; if (rec.step(Math.min(dt || 0.033, 0.1), { x: me.x, z: me.z, yaw: me.yaw, y: me.air ? me.y - h : 0 }, (m.hold && m.hold.act) || "")) { S.tape.c = rec.str(); saveSoon(); }
});
export const debugRec = { get rec() { return rec; } };
