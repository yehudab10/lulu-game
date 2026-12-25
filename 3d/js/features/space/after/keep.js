// features/space/after/keep.js: 🫙 what stands on her shelf: a jar of nothing from up there (the first trip), a little Kneidel (the first time she was in charge, or the fifth trip). In a home of her own it's a pick for the shelf
// (decor's data + props); at Ima's it stands on top of the shelf unit in her room from the first evening.
import { ctx, on } from "../../../core/ctx.js";
import { current } from "../../interiors/engine.js";
import { Kit, BUILD } from "../../decor/props.js";
import { optOf, slotById } from "../../decor/data.js";
import { SWITCH } from "../data.js";
import { KEEP, SHELF } from "./after-data.js";
import { P } from "./people.js";

export const V = { obj: null };
/** A pickle jar with a cloth lid and a label; what's in it is the point. (x, y, z = the middle of its foot) */
export function jar(k, x, y, z, s = 1) {
    k.cyl(0.062 * s, 0.058 * s, 0.15 * s, "#CFE8EE", x, y + 0.077 * s, z, { m: "glass" }, 18); k.cyl(0.056 * s, 0.056 * s, 0.006 * s, "#9FB9C2", x, y + 0.006 * s, z, {}, 18); k.cyl(0.045 * s, 0.06 * s, 0.022 * s, "#CFE8EE", x, y + 0.162 * s, z, { m: "glass" }, 18);
    k.cyl(0.05 * s, 0.062 * s, 0.03 * s, "#D8432E", x, y + 0.186 * s, z, {}, 18); k.torus(0.051 * s, 0.005 * s, "#F2B93B", x, y + 0.174 * s, z, { rx: Math.PI / 2 }, Math.PI * 2, 18); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.box(0.014 * s, 0.006 * s, 0.02 * s, "#F8F2E4", x + Math.sin(a) * 0.052 * s, y + 0.187 * s, z + Math.cos(a) * 0.052 * s, { ry: a, rx: 0.4 }); }
    k.box(0.07 * s, 0.05 * s, 0.004 * s, "#F8F2E4", x, y + 0.075 * s, z + 0.0615 * s); k.box(0.05 * s, 0.006 * s, 0.002 * s, "#23303A", x, y + 0.087 * s, z + 0.0645 * s); k.box(0.03 * s, 0.005 * s, 0.002 * s, "#23303A", x - 0.008 * s, y + 0.071 * s, z + 0.0645 * s);
}
/** The Kneidel, small: cream, round, a tomato belt, a window, its hatch, on a stand. */
export function pot(k, x, y, z, s = 1) {
    k.box(0.16 * s, 0.03 * s, 0.12 * s, "#5D4037", x, y + 0.015 * s, z); k.cyl(0.035 * s, 0.05 * s, 0.03 * s, "#AEB6BD", x, y + 0.045 * s, z, { m: "shiny" }, 14); k.ball(0.1 * s, "#F6EEDC", x, y + 0.15 * s, z, { sy: 0.92 }, 20); k.cyl(0.099 * s, 0.099 * s, 0.024 * s, "#D8432E", x, y + 0.128 * s, z, {}, 24); for (let i = 0; i < 12; i++) if (i % 2) { const a = i / 12 * Math.PI * 2; k.box(0.027 * s, 0.022 * s, 0.006 * s, "#F6EEDC", x + Math.sin(a) * 0.0985 * s, y + 0.128 * s, z + Math.cos(a) * 0.0985 * s, { ry: a }); }
    for (const a of [-0.62, 0, 0.62]) { const X = Math.sin(a), Z = Math.cos(a); k.box(0.034 * s, 0.03 * s, 0.01 * s, "#2F8F8B", x + X * 0.0905 * s, y + 0.18 * s, z + Z * 0.0905 * s, { ry: a, rx: -0.3 }); k.box(0.022 * s, 0.018 * s, 0.013 * s, "#23303A", x + X * 0.0915 * s, y + 0.18 * s, z + Z * 0.0915 * s, { ry: a, m: "shiny" }); }
    k.cyl(0.03 * s, 0.045 * s, 0.02 * s, "#F2B93B", x, y + 0.243 * s, z, {}, 14); k.ball(0.012 * s, "#D8432E", x, y + 0.262 * s, z, {}, 8);
}
// (a shelf of her own: decor's list and decor's builders, added from here while SCHLEP-X flies)
if (SWITCH.on) { const S = slotById("shelf"), at = { x: 2.4, y: 0.57, z: -2.5 }, G = BUILD.inside.shelf; for (const [id, f, big] of [[KEEP.jar, jar, 1.9], [KEEP.pot, pot, 1.6]]) if (S && G && !optOf(S, id)) { S.opts.push(Object.assign({ id, price: 0, earned: true }, SHELF[id])); G[id] = k => f(k, at.x, at.y, at.z, big); } }
const has = id => { try { return !!ctx.decor.owns("shelf", id); } catch (e) { return false; } };
const give = id => { try { return ctx.decor.grant("shelf", id); } catch (e) { console.warn("[space] shelf", e); return false; } };
export function home(l) { if (l.n === 1 || !has(KEEP.jar)) give(KEEP.jar); if ((l.kind === "captain" || l.n >= 5) && !has(KEEP.pot)) give(KEEP.pot); }
/** Her room at Ima's: the top of the shelf unit, beside the old cups (the room's own things: gone with the room). */
function stand(rt) {
    if (V.obj && V.obj.parent) return; if (!P.S || !P.S.n || !ctx.space.live()) return; const k = new Kit(), y = 1.67, z = -2.56, x = 8.6; jar(k, x - 0.19, y, z + 0.11, 1.05); if (has(KEEP.pot)) pot(k, x + 0.06, y, z + 0.11, 0.78); const g = k.build("Space_keepsakes"); g.traverse(o => { if (o.isMesh) rt.own(o.geometry); }); rt.add(g); V.obj = g;
}
export function wire() { on("interior:enter", e => { if (!e || e.id !== "luluHome") return; V.obj = null; const rt = current(); if (rt && rt.def && rt.def.id === e.id && !(ctx.party && ctx.party.active)) try { stand(rt); } catch (err) { console.warn("[space] shelf", err); } }); }
