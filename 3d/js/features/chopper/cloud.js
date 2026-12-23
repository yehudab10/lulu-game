// features/chopper/cloud.js — ☁️ THE CLOUD: a town with a ground of its own (Manhattan) isn't at the end of the road, so
// he flies there through one. Two legs, one trip: up over the town she leaves and into the white; in the white the towns change places (as they do
// behind the Q's card); out of it over the other one and down. The far town is built in slices on the way in, and the cloud lasts until it stands.
//   POSTS             the pads beyond the cloud (Manhattan's edge · the H on her own yacht, features/yacht/pad.js)
//   puffs(path, s)    the cloud itself, hung round the path where the leg ends (or begins) · white(k) how much of it is on the glass
//   change(o)         her, him and the helicopter from the one town to the other → true
import * as THREE from "three";
import { ctx, css, setState } from "../../core/ctx.js";
import { MANHATTAN, YACHT } from "./place.js";

/** id → { id, town, origin (its town's), name?, cloud: [[x, z]…] (its town's meters, from the cloud to the pad), see: [x, z] (what the lens turns to on the way), open?() } + the site's own x, z, h, pad (place.js) */
export const POSTS = { manhattan: Object.assign({}, MANHATTAN, { open: () => !!(ctx.manhattan && ctx.manhattan.on) }), yacht: Object.assign(Object.create({ get name() { return pad() ? pad().name.replace(/^the The /, "The ") : "your ship"; } }), YACHT, { open: () => !!(pad() && pad().open()) }) };
/** The H on her yacht (features/yacht/pad.js), if there is one. */
export function pad() { return (ctx.yacht && ctx.yacht.pad) || null; }
export const postIn = town => Object.values(POSTS).find(p => p.town === town) || null;
export const openPosts = () => Object.values(POSTS).filter(p => { try { return !p.open || p.open(); } catch (e) { return false; } });

css("chopperCloud", `#chCloud { position: fixed; inset: 0; pointer-events: none; opacity: 0; display: none; background: radial-gradient(120% 90% at 50% 40%, #FFFFFF 0%, #F6F9FC 55%, #E3EBF2 100%); }`);
let el = null, shown = 0;
/** On the glass, 0 … 1 (under the hearts and the words, over the world). */
export function white(k) {
    if (Math.abs(k - shown) < 0.004 && (k > 0) === (shown > 0)) return; shown = k;
    if (!el) { el = document.createElement("div"); el.id = "chCloud"; const c = document.getElementById("scene"); if (c) c.after(el); else document.body.prepend(el); }
    el.style.display = k > 0 ? "block" : "none"; el.style.opacity = String(Math.min(1, k));
}
let P = null, tex = null;
function soft() {
    if (tex) return tex; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    for (const [x, y, r] of [[64, 66, 58], [40, 74, 36], [88, 74, 36], [58, 48, 34], [80, 52, 30]]) { const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, "rgba(255,255,255,.85)"); q.addColorStop(0.55, "rgba(255,255,255,.42)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } return (tex = new THREE.CanvasTexture(c));
}
export function puffs(path, s) {
    clear(); P = new THREE.Group(); P.name = "ChopperCloud"; const m = new THREE.SpriteMaterial({ map: soft(), transparent: true, depthWrite: false, fog: false, opacity: 0.9, name: "ChopperPuff" }), q = path.at(s, {}), f = [Math.sin(q.h), Math.cos(q.h)];
    for (let i = 0; i < 13; i++) { const o = new THREE.Sprite(m), a = i * 2.4, r = i ? 16 + (i % 4) * 17 : 0, z = (i % 5) * 26 - 40, k = 74 + (i % 3) * 26; o.position.set(q.x + Math.cos(a) * r * f[1] + f[0] * z, q.y + Math.sin(a) * r * 0.42, q.z - Math.cos(a) * r * f[0] + f[1] * z); o.scale.set(k * 1.5, k, 1); P.add(o); }
    ctx.scene.add(P); return P;
}
export function clear() { if (P) { const m = P.children[0] && P.children[0].material; P.removeFromParent(); if (m) m.dispose(); P = null; } }
export function gone() { clear(); white(0); }
export const debug = { get white() { return shown; }, get puffs() { return P; } };

/** The town she leaves goes, the other one stands: she is on foot in it at `at` ({x, z, h}, under where it comes out of the cloud), her car stays home.
 *  o = { town, exitS (a town by the highway), at } */
export function change(o) {
    try { if (ctx.cars && ctx.enabled("cars") && ctx.cars.leaveBehind) ctx.cars.leaveBehind("chopper"); } catch (e) { console.error("[chopper] her car", e); }
    try { if (ctx.foot.leaveRide) ctx.foot.leaveRide(); } catch (e) { /* none */ }
    if (ctx.foot.active) ctx.foot.end("chopper"); if (ctx.town.active) ctx.town.leave("warp"); if (ctx.state !== "playing") setState("playing");
    const at = o.at(); if (!(o.exitS != null ? ctx.town.warp({ town: o.town, exitS: o.exitS, at, quiet: true }) : ctx.town.enter({ town: o.town, at, speed: 0 }))) return false;
    if (!ctx.foot.start("droveOff", { noCar: true, noIntro: true, at: { x: at.x, z: at.z }, face: at.h })) return false;
    const F = ctx.foot.debug && ctx.foot.debug.F; if (F && F.pos) { F.pos.set(at.x, 0, at.z); if (F.lulu) F.lulu.obj.position.set(at.x, 0, at.z); F.goal = ""; }
    return true;
}
/** The car she isn't in: out of everybody's way, past the edge of the far town. */
export function park(at) { if (ctx.car) ctx.car.place(at.x + 900, at.z + 900, 0); }
