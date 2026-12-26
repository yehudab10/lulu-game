// features/space/site/neighbors.js: 🚜 what a launch does to whoever is around: the cars on the highway slow down to look, Getzel across the road has an opinion.
import { ctx } from "../../../core/ctx.js";
import { sayAt } from "../../world/places.js";
import { fieldDebug, say as shout } from "../../roadster/field.js";
import { lookUp } from "../../homes/crowd.js";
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
export function getzel(which, k) { const B = fieldDebug && fieldDebug.B, m = B && B.man && B.man.obj, me = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.car.pos; if (!m || !m.visible || ctx.time < said || Math.hypot(m.position.x - me.x, m.position.z - me.z) > 40) return false; said = ctx.time + 20; const L = GETZEL[which]; const l = L[Math.floor(k * L.length) % L.length]; if (Math.hypot(m.position.x - me.x, m.position.z - me.z) < 25) shout(l, 4.5); else sayAt(l, m, { who: "Getzel", dur: 4.5, y: 2.2 }); return true; }
/** In town: the people round her see the light before she does. One more every half a second stops and looks up; way = which way it is (radians). */
export const TOWN = { from: 1.5, to: 40, low: 3, medium: 6, high: 9 }; let next = 0;
export function townLooks(A, way, tier, me) {
    if (A.t < TOWN.from || A.t > TOWN.to) { next = 0; return; } if (ctx.time < next && next - ctx.time < 1) return; next = ctx.time + 0.5;
    lookUp({ x: me.x + Math.sin(way) * 900, z: me.z + Math.cos(way) * 900 }, 8, { key: "space" + A.flight.n, n: TOWN[tier] || TOWN.medium });
}
