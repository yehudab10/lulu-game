// features/bunker/avenue.js — 💧 the clinic's door and its rival's, on Avenue M in Midwood: two fronts that were CLOSED for good (nobody can lease those, so no player loses a shop).
import { ctx, on, hook, emit, setState } from "../../core/ctx.js";
import { addGoneSign } from "../storefronts/assign.js";
import { PLACES } from "./fdata.js";
import { FS, alive, closed } from "./still.js";
import { F } from "./fdata.js";
import * as Room from "./clinic.js";

const V = { town: null, at: {} };
/** In by the door of place "fish" | "longer". */
export function enter(key, f) {
    const P = PLACES[key], reg = ctx.interiors[P.id]; if (!reg || !alive()) return false; if (closed()) { try { ctx.foot.say(ctx.foot.obj, F.shut, 3); } catch (e) { /* */ } return true; } Room.dress(key); if (!f || !f.door) return false; const n = ctx.world.road.nearest(f.door.x, f.door.z, ctx.car.s, {}), ref = { id: "storefront:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; emit("stat", { id: "footInteriors", n: 1 });
    return reg.enter({ exit: () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: ref }); }, door: P.id, from: "foot" });
}
/** One of her own terrible businesses is in there already (features/evil keeps the front's id): the clinic takes the next one. */
const hers = id => { try { const E = ctx.evil && ctx.evil.debug && ctx.evil.debug.S; return !!E && [...Object.values(E.runs || {}), ...Object.values(E.after || {})].some(r => r && r.front === id); } catch (e) { return false; } };
addGoneSign((f, memo) => { if (!alive() || f.town !== "midwood" || f.list !== "avem" || hers(`${f.town}:${f.i}`)) return null; for (const P of Object.values(PLACES)) if (!memo[P.tag]) { memo[P.tag] = 1; return { tag: P.tag, lines: P.sign, style: P.style }; } return null; });
let t = 0; hook("hud", dt => {
    if ((t += dt || 0.03) < 1) return; t = 0; const T = ctx.town, SF = ctx.storefronts, id = T && T.active ? T.id : null; if (id !== V.town) { V.town = id; V.at = {}; } if (id !== "midwood" || !SF || !SF.reservedFor || !alive()) return;
    for (const [key, P] of Object.entries(PLACES)) { if (V.at[key]) continue; const r = SF.reservedFor(P.tag)[0]; if (!r) continue; V.at[key] = r.id; SF.claim(r.id, { get label() { return closed() ? `💧 ${P.name} · resting today` : `💧 Go into ${P.name}`; }, get walkIn() { return closed() ? null : { id: P.id }; }, enter: fr => enter(key, fr && fr.door ? fr : SF.fronts().find(x => x.id === r.id)) }); const pl = T.plan; if (key === "fish" && ctx.pins && ctx.pins.add && pl && pl.local && !V.pin) { V.pin = true; try { const l = pl.local(r.x, r.z, {}); ctx.pins.add({ id: "midwood:foreverish", town: "midwood", local: [Math.round(l.x), Math.round(l.z)], cat: "town", icon: "💧", name: P.name, sub: "a clinic with a waterfall · Avenue M", hidden: () => !alive() }); } catch (e) { /* the registry's rules */ } } }
});
on("town:leave", () => { V.town = null; V.at = {}; }); void FS;
export const debug = V;
