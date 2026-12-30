// features/athome/flatroom.js — HER OWN APARTMENT IN THE STILL PICTURE: the regular game's rooms to the centimeter (apartments/flat.js › shell), looked at from the window's side. In the regular game one looks from the
// hall, so here everything is turned half round: turn() takes a place from one to the other, and back. The window's wall, where the lens is, isn't drawn; the hall's wall, which the regular game cuts away, is.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { W, D, WALL } from "../realestate/rooms.js";
import { shell } from "../apartments/flat.js";
import { furnish } from "../realestate/furnish.js";
import { Kit } from "../decor/props.js";
import { makeShade } from "./place.js";
/** A place there → here, or here → there. (ry in degrees) */
export const turn = p => Object.assign({}, p, { x: -p.x, z: -p.z, ry: (((p.ry || 0) + 180) % 360 + 360) % 360 });
const turnBox = b => Object.assign({}, b, { x0: -b.x1, x1: -b.x0, z0: -b.z1, z1: -b.z0 });
/** What stands in there and isn't hers to push: the closet, and simply made, whatever else the regular game has put there. */
function others(k, P, has) {
    const c = [P.bx + W / 2 - 0.33, 2.05]; k.box(0.55, 2.05, 1.05, "#EFE7F1", c[0], 1.025, c[1]); k.box(0.59, 0.06, 1.11, "#C9A0B4", c[0], 2.08, c[1]); k.box(0.012, 1.9, 0.012, "#C9A0B4", c[0] - 0.28, 1.0, c[1]); for (const s of [-1, 1]) k.ball(0.025, "#C9A227", c[0] - 0.29, 1.02, c[1] + s * 0.07, { m: "shiny" });
    if (has.play) { const x = P.lx + 2.68; k.box(0.55, 1.1, 1.45, "#5D4037", x, 0.55, -1.15); k.box(0.26, 0.05, 1.36, "#5D4037", x - 0.36, 0.68, -1.15); k.box(0.2, 0.03, 1.26, "#FFFDF6", x - 0.37, 0.715, -1.15); k.box(0.3, 0.46, 0.7, "#6D4C41", x - 0.85 + 0.35, 0.23, -1.15); }
    if (has.gold) { const x = P.lx - 2.5, z = 1.1, g = "#E8B923", m = { m: "shiny" }; k.cyl(0.9, 1.0, 0.18, "#AD1457", x, 0.09, z, {}, 28); k.cyl(0.32, 0.22, 0.45, g, x, 0.42, z, m, 20); k.box(0.6, 0.5, 0.24, g, x, 0.9, z - 0.36, m); }
}
/** R = { own(x), add(o) } → { g, V, plan, stops, bounds, wear(option), walls, gaps, zones, shade, patch } */
export function makeFlat(R, { id, has = {}, decor = {} }) {
    const g = new THREE.Group(), list = []; g.name = "Flat"; g.rotation.y = Math.PI; const r = { own: x => { R.own(x); return x; }, add: o => { list.push(o); g.add(o); }, cols: [], spots: {}, data: {} }, V = shell(r, { id, hour: 12, has }), P = V.plan, z = D / 2, mesh = [];
    for (const o of list) if (o === V.view.g || o === V.pane || o.isMesh && (o.position.z < -2.5 || Math.abs(o.position.z - z) < 0.01)) o.visible = false;
    // the hall's wall, whole, with the apartment's door in it; its skirting board
    const box = (w, h, d, m, x, y, q) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, q); g.add(o); list.push(o); }, white = V.B.mat("#FFFFFF"), paper = V.B.mat("#F6F1E7"), a = P.doorX - 0.6, b = P.doorX + 0.6; P.cx.forEach((c, i) => { const m = i === P.n - 1 ? V.wallM : paper, x0 = c - W / 2, x1 = c + W / 2; if (i !== P.li) { box(W, WALL, 0.14, m, c, WALL / 2, z + 0.07); box(W, 0.12, 0.05, white, c, 0.06, z - 0.03); } else { box(a - x0, WALL, 0.14, m, (a + x0) / 2, WALL / 2, z + 0.07); box(x1 - b, WALL, 0.14, m, (x1 + b) / 2, WALL / 2, z + 0.07); box(b - a, WALL - 2.2, 0.14, m, P.doorX, (WALL + 2.2) / 2, z + 0.07); box(a - x0, 0.12, 0.05, white, (a + x0) / 2, 0.06, z - 0.03); box(x1 - b, 0.12, 0.05, white, (x1 + b) / 2, 0.06, z - 0.03); } });
    const door = V.B.door; door.position.set(P.doorX, 0, z - 0.03); door.rotation.y = Math.PI; { const k = new Kit(); others(k, P, has); const o = k.build("Others", { shadow: true }); g.add(o); o.traverse(m => { if (m.geometry) r.own(m.geometry); }); }
    // one mesh a material instead of one a board (her bedroom's wall keeps its own: it can be papered)
    const by = new Map(); for (const o of list) if (o.isMesh && o.visible) { o.updateMatrix(); if (!by.has(o.material)) by.set(o.material, []); const q = o.geometry.clone().applyMatrix4(o.matrix); by.get(o.material).push(q); o.removeFromParent(); mesh.push(o); } for (const [m, l] of by) { const q = new THREE.Mesh(r.own(mergeGeometries(l, false)), m); l.forEach(x => x.dispose()); q.receiveShadow = true; q.name = "Rooms"; g.add(q); }
    g.traverse(o => { if (o.isMesh && o.name !== "Rooms") o.receiveShadow = o.castShadow = o.visible; });
    const out = new THREE.Group(); R.add(g); R.add(out); const stops = P.cx.map(x => -x).sort((x, y) => x - y), win = stops.map(c => (Math.abs(c + P.lx) < 0.1 ? { x: -V.win.x, y: 1.55, w: V.win.w, h: 1.7, n: V.win.panes } : { x: c, y: 1.55, w: 1.9, h: 1.5, n: 2 })), S = makeShade({ own: r.own }, out, stops, win);
    const wear = opt => furnish(r, V, "wallpaper", opt || null); if (decor.wallpaper) wear(decor.wallpaper);
    return { g, V, plan: P, door, wear, stops, bounds: { x0: -P.X1 + 0.3, x1: -P.X0 - 0.3, z0: -z + 0.3, z1: z - 0.5 }, walls: [...P.walls, ...P.fixed].map(turnBox), gaps: P.zones.filter(q => q.k === "gap").map(q => ({ x: -q.x, z0: -q.z1, z1: -q.z0 })), zones: P.zones.filter(q => q.k !== "gap").map(q => Object.assign(turnBox(q), { to: q.k === "door" ? [0, 1] : [1, 0] })), ...S };
}
