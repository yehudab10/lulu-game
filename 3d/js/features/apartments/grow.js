// features/apartments/grow.js — 🏗️ THEY'RE ADDING A FLOOR. The building the town builds has data.js › FLOORS.top; when more are lived in (realestate/flats.js › topNow) the extra storeys
// stand on its roof as a piece of their own, with the roof's things again on top of them and the crane that put them there. Nothing is made while there are none.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { bag, SIZE, roofOf, COLS, SIDES } from "./model.js";
import { FLOORS, TOWN, floorList } from "./data.js";

/** From the door's spot back to the building's middle (m). */
const BACK = 10.2;
const G = { obj: null, n: 0, at: "" };
const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.85 }, o));
let MATS = null; const mats = () => MATS || (MATS = { wall: M("#AD6049"), fresh: M("#C07A5E"), stone: M("#D9CFBC"), win: M("#8FB8CC", { roughness: 0.3 }), wood: M("#6D4C41"), cone: M("#3E2723"), tar: M("#5C5A57"), hedge: M("#3F6B3A"), crane: M("#F2B01E"), iron: M("#2C3033") });
/** n extra storeys over a building of `base` storeys, with its roof and the crane. (0,0,0) = the building's middle on the ground, front = +Z. */
export function build(n, base) {
    const g = new THREE.Group(), B = bag(), m = mats(), { hw, hd } = SIZE, y0 = roofOf(base), H = y0 + n * SIZE.storey; g.name = "ParkwayArmsMore";
    B.box(m.fresh, hw * 2, n * SIZE.storey, hd * 2, 0, (y0 + H) / 2 + 0.3, 0); B.box(m.stone, hw * 2 + 1.0, 0.5, hd * 2 + 1.0, 0, H + 0.2, 0); B.box(m.tar, hw * 2 - 0.4, 0.06, hd * 2 - 0.4, 0, H + 0.5, 0);
    for (let k = 0; k < n; k++) { const y = y0 + k * SIZE.storey + SIZE.sill + SIZE.win[1] / 2 + 0.3; for (const x of COLS) { B.pane(m.win, SIZE.win[0], SIZE.win[1], x, y, hd + 0.03); B.pane(m.win, SIZE.win[0], SIZE.win[1], x, y, -hd - 0.03, Math.PI); } for (const s of [-1, 1]) for (const z of SIDES) B.pane(m.win, SIZE.win[0], SIZE.win[1], s * (hw + 0.03), y, z, s * Math.PI / 2); B.box(m.stone, 23.2, 0.1, 0.14, 0, y - SIZE.win[1] / 2 - 0.05, hd + 0.06); }
    B.box(m.wall, 4.2, 3.0, 3.8, -7.2, H + 1.9, -4.2); for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(m.iron, 0.18, 2.4, 0.18, -7.2 + a * 1.2, H + 1.6, 2.6 + b * 1.2); B.tube(m.wood, 1.8, 1.8, 3.2, -7.2, H + 4.3, 2.6); B.tube(m.cone, 2.0, 0.1, 1.4, -7.2, H + 6.6, 2.6);
    B.box(m.stone, 11.5, 3.1, 9, 4.6, H + 1.9, -1.6); B.box(m.tar, 12.1, 0.2, 9.6, 4.6, H + 3.55, -1.6); for (let i = 0; i < 4; i++) B.pane(m.win, 1.9, 2.0, 0.6 + i * 2.7, H + 1.8, 2.94); B.box(m.hedge, 11.5, 0.75, 0.6, 4.6, H + 1.3, hd - 0.8);
    // the crane: a mast, an arm over the street, a hook with a bathtub on it
    const cx = -1.6, cz = -5.6, top = H + 14; for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(m.crane, 0.14, 14, 0.14, cx + a * 0.55, H + 7, cz + b * 0.55); for (let k = 0; k < 9; k++) { B.box(m.crane, 1.2, 0.09, 0.09, cx, H + 0.8 + k * 1.55, cz + 0.55); B.box(m.crane, 0.09, 0.09, 1.2, cx + 0.55, H + 1.5 + k * 1.55, cz); }
    B.box(m.crane, 0.7, 0.6, 22, cx, top + 0.3, cz + 7); B.box(m.iron, 1.6, 1.3, 1.6, cx, top + 0.1, cz - 3.4); B.box(m.stone, 1.1, 1.2, 1.1, cx + 0.95, top - 0.3, cz + 0.4); B.box(m.iron, 0.05, 5.6, 0.05, cx, top - 2.8, cz + 14); B.box(m.stone, 1.9, 0.6, 0.9, cx, top - 5.8, cz + 14); B.box(m.iron, 1.6, 0.08, 0.6, cx, top - 5.48, cz + 14);
    B.into(g); g.traverse(o => { if (o.isMesh) { o.castShadow = o.material === m.fresh; o.matrixAutoUpdate = false; } }); return g;
}
function drop() { if (!G.obj) return; G.obj.removeFromParent(); G.obj.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); G.obj = null; G.n = 0; G.at = ""; }
/** As many as there should be now: put up, or taken down. */
export function grow(n) {
    const s = ctx.town && ctx.town.active && ctx.town.id === TOWN && ctx.town.spot ? ctx.town.spot("apartments") : null, at = s ? `${Math.round(s.x)},${Math.round(s.z)}` : ""; if (!s || !(n > 0)) return drop(); if (G.n === n && G.at === at) return;
    drop(); const o = G.obj = build(n, floorList().length), b = s, back = BACK; G.n = n; G.at = at; o.position.set(b.x - s.nx * back, 0, b.z - s.nz * back); o.rotation.y = Math.atan2(s.nx, s.nz); ctx.scene.add(o); o.updateMatrixWorld(true);
}
export function growTick(on) { if (!on || !ctx.town || !ctx.town.active || ctx.town.id !== TOWN || !ctx.realestate) return drop(); grow(ctx.realestate.flats.floorsNow().filter(f => f > FLOORS.top).length); }
export { G };
