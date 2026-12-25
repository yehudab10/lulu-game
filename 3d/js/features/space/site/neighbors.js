// features/space/site/neighbors.js: 🚜 what a launch does to whoever is around: the cars on the highway slow down to look, Getzel across the road has an opinion.
import { ctx } from "../../../core/ctx.js";
import { sayAt } from "../../world/places.js";
import { fieldDebug } from "../../roadster/field.js";
import { along } from "../place.js";

export const LOOK = { from: -260, to: 170, v: 12.5, t0: -16, t1: 46, b0: 92, b1: 110 };
const GETZEL = { up: ["There goes the neighbor's kettle.", "Again with the noise. My cow stopped giving milk. She gives notice.", "He sends up soup pots. I grow onions. You tell me who's crazy."], down: ["It came back? I had a bet it wouldn't.", "On HIS side of the road. Good. Last time I found a broom in my carrots."] };
let said = 0;
/** While it goes up (or comes down): a driver who has it in front of him takes his foot off. He's back to his own speed by himself after (traffic.js fades `want` home). → how many are looking */
export function slow(A) {
    const t = A.t, C = ctx.traffic && ctx.traffic.cars; if (!C || A.flight.end === "scrub" || !((t > LOOK.t0 && t < LOOK.t1) || (t > LOOK.b0 && t < LOOK.b1))) return 0; let n = 0;
    for (const c of C) { if (c.cop || c.stub || c.parked || !(c.want > LOOK.v) || c.s == null) continue; const u = along(c.s); if (u < LOOK.from || u > LOOK.to) continue; const own = LOOK.v + ((c.id || c.s | 0) % 5); if (c.want > own) c.want = own; n++; } return n;
}
/** Getzel, if she's standing by him. which = "up" | "down" */
export function getzel(which, k) { const B = fieldDebug && fieldDebug.B, m = B && B.man && B.man.obj, me = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.car.pos; if (!m || !m.visible || ctx.time < said || Math.hypot(m.position.x - me.x, m.position.z - me.z) > 40) return false; said = ctx.time + 20; const L = GETZEL[which]; sayAt(L[Math.floor(k * L.length) % L.length], m, { who: "Getzel", dur: 4.5, y: 2.2 }); return true; }
