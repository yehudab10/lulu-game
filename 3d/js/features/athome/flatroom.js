// features/athome/flatroom.js — HER OWN APARTMENT IN THE STILL PICTURE: the regular game's rooms to the centimeter (apartments/flat.js › shell), looked at from the window's side. In the regular game one looks from the
// hall, so here everything is turned half round: turn() takes a place from one to the other, and back. The window's wall, where the lens is, isn't drawn; the hall's wall, which the regular game cuts away, is.
import { noPot } from "../apartments/pieces.js";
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
    if (has.gold) { const x = P.lx - 2.1, z = 2.02, g = "#E8B923", m = { m: "shiny" }; k.cyl(0.9, 1.0, 0.18, "#AD1457", x, 0.09, z, {}, 28); k.cyl(0.32, 0.22, 0.45, g, x, 0.42, z, m, 20); k.box(0.6, 0.5, 0.24, g, x, 0.9, z + 0.36, m); }
}
/** The model's leaf stands ajar, onto nothing. Here she's at home: it's shut, and one sees its inside. */
function shut(door, r) {
    const p = new THREE.Group(), leaf = []; p.position.set(-0.48, 0, 0); door.add(p); door.traverse(o => { if (o.isMesh && o.material.name === "DoorWood") leaf.push(o); }); if (!leaf.length) return; door.updateMatrixWorld(true); for (const o of leaf) p.attach(o); p.rotation.y = 1.15;
    const k = new Kit(), m = { m: "shiny" }; for (const [y, h] of [[0.55, 0.78], [1.52, 0.86]]) for (const [w, q, c, z] of [[0.70, h, "#5A2F1B", 0.030], [0.62, h - 0.08, "#7A4529", 0.036]]) k.box(w, q, 0.014, c, 0, y, z); k.ball(0.036, "#D8A73A", 0.39, 1.0, 0.075, m); k.cyl(0.012, 0.012, 0.06, "#D8A73A", 0.39, 1.0, 0.045, { ...m, rx: Math.PI / 2 }, 8); k.box(0.06, 0.13, 0.016, "#D8A73A", 0.39, 1.14, 0.034, m); k.cyl(0.018, 0.018, 0.02, "#D8A73A", 0, 1.60, 0.045, { ...m, rx: Math.PI / 2 }, 12); const o = k.build("Leaf", { shadow: false }); door.add(o); o.traverse(q => { if (q.geometry) r.own(q.geometry); });
}
/** A wall with a doorway in it: [left, right, the doorway's two sides], how high, how high the doorway, its two faces. All one piece: out of three boxes side by side, the hall's lamp shone through the seams.
 *  (The doorway's a bit narrower than the frame that stands in it, so nothing of its inside looks out beside the frame either. Each part has the picture of a wallpaper to itself, as boxes have) */
function holed([x0, x1, a, b], H, h, z0, z1) {
    const p = [], n = [], t = [], ix = [], IN = 0.03, A = a + IN, B = b - IN, top = h - IN, quad = (c, m, u) => { const i = p.length / 3; c.forEach((q, j) => { p.push(...q); n.push(...m); t.push(...u[j]); }); ix.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    // front and back: every part has corners only where its neighbors have them, too
    for (const [l, r, y0, y1, s0, s1, v0, v1] of [[x0, A, 0, top, x0, a, 0, H], [x0, A, top, H, x0, a, 0, H], [A, B, top, H, a, b, h, H], [B, x1, 0, top, b, x1, 0, H], [B, x1, top, H, b, x1, 0, H]]) { const u = x => (x - s0) / (s1 - s0), v = y => (y - v0) / (v1 - v0); quad([[r, y0, z0], [l, y0, z0], [l, y1, z0], [r, y1, z0]], [0, 0, -1], [[1 - u(r), v(y0)], [1 - u(l), v(y0)], [1 - u(l), v(y1)], [1 - u(r), v(y1)]]); quad([[l, y0, z1], [r, y0, z1], [r, y1, z1], [l, y1, z1]], [0, 0, 1], [[u(l), v(y0)], [u(r), v(y0)], [u(r), v(y1)], [u(l), v(y1)]]); }
    // the ends, the top, and the doorway's inside
    const side = (x, y0, y1, d) => quad(d > 0 ? [[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]] : [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], [d, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]); side(x0, 0, H, -1); side(x1, 0, H, 1); side(A, 0, top, 1); side(B, 0, top, -1);
    for (const [l, r] of [[x0, A], [A, B], [B, x1]]) quad([[l, H, z1], [r, H, z1], [r, H, z0], [l, H, z0]], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]); quad([[A, top, z0], [B, top, z0], [B, top, z1], [A, top, z1]], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(t, 2)); g.setIndex(ix); return g;
}
/** The model's frame is three posts pushed into one another, seen from both sides: wherever two of them lie in one plane, the hall's lamp stood on their edges as a bright hair. Here the same frame in one piece, its outside only. */
function framed(door, r) {
    door.traverse(o => { if (!o.isMesh || o.material.name !== "WindowFrame") return; o.geometry.computeBoundingBox(); const { min: a, max: b } = o.geometry.boundingBox, t = 0.12, g = new THREE.ExtrudeGeometry(new THREE.Shape([[a.x, a.y], [a.x + t, a.y], [a.x + t, b.y - t], [b.x - t, b.y - t], [b.x - t, a.y], [b.x, a.y], [b.x, b.y], [a.x, b.y]].map(p => new THREE.Vector2(...p))), { depth: b.z - a.z, bevelEnabled: false }).translate(0, 0, a.z); o.geometry = r.own(g); o.material = r.own(o.material.clone()); o.material.side = THREE.FrontSide; });
}
/** R = { own(x), add(o) } → { g, V, plan, stops, bounds, wear(option), walls, gaps, zones, shade, patch } */
export function makeFlat(R, { id, has = {}, decor = {} }) {
    const g = new THREE.Group(), list = []; g.name = "Flat"; g.rotation.y = Math.PI; const r = { own: x => { R.own(x); return x; }, add: o => { list.push(o); g.add(o); }, cols: [], spots: {}, data: {} }, V = shell(r, { id, hour: 12, has }), P = V.plan, z = D / 2, mesh = [];
    for (const o of list) if (o === V.view.g || o === V.pane || o.isMesh && (o.position.z < -2.5 || Math.abs(o.position.z - z) < 0.01)) o.visible = false;
    // the hall's wall, whole, with the apartment's door in it; its skirting board
    const box = (w, h, d, m, x, y, q) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, q); g.add(o); list.push(o); }, white = V.B.mat("#FFFFFF"), paper = V.B.mat("#F6F1E7"), a = P.doorX - 0.6, b = P.doorX + 0.6; P.cx.forEach((c, i) => { const m = i === P.n - 1 ? V.wallM : paper, x0 = c - W / 2, x1 = c + W / 2; if (i !== P.li) { box(W, WALL, 0.14, m, c, WALL / 2, z + 0.07); box(W, 0.12, 0.05, white, c, 0.06, z - 0.03); } else { { const o = new THREE.Mesh(holed([x0, x1, a, b], WALL, 2.2, z, z + 0.14), m); g.add(o); list.push(o); } box(a - x0, 0.12, 0.05, white, (a + x0) / 2, 0.06, z - 0.03); box(x1 - b, 0.12, 0.05, white, (x1 + b) / 2, 0.06, z - 0.03); } });
    box(b - a, 2.24, 0.03, V.B.mat("#4A2E1E"), P.doorX, 1.12, z + 0.16);          // (behind it the hall is dark: over the leaf there's a gap as wide as a finger)
    noPot(V.stove.o, r.own); g.traverse(o => { if (o.isMesh && o.material.name === "Mezuzah") o.visible = false; });          // (there's one pot in this story, Ima's. And the mezuzah is on the hall's side of the doorpost: from in here one doesn't see it)
    const door = V.B.door; door.position.set(P.doorX, 0, z - 0.03); door.rotation.y = Math.PI; framed(door, r); shut(door, r); { const k = new Kit(); others(k, P, has); const o = k.build("Others", { shadow: true }); g.add(o); o.traverse(m => { if (m.geometry) r.own(m.geometry); }); }
    // one mesh a material instead of one a board (her bedroom's wall keeps its own: it can be papered)
    const by = new Map(); for (const o of list) if (o.isMesh && o.visible) { o.updateMatrix(); if (!by.has(o.material)) by.set(o.material, []); const q = o.geometry.clone().applyMatrix4(o.matrix); by.get(o.material).push(q); o.removeFromParent(); mesh.push(o); } for (const [m, l] of by) { const q = new THREE.Mesh(r.own(mergeGeometries(l, false)), m); l.forEach(x => x.dispose()); q.receiveShadow = true; q.name = "Rooms"; g.add(q); }
    g.traverse(o => { if (o.isMesh && o.name !== "Rooms") o.receiveShadow = o.castShadow = o.visible; });
    const out = new THREE.Group(); R.add(g); R.add(out); const stops = P.cx.map(x => -x).sort((x, y) => x - y), win = stops.map(c => (Math.abs(c + P.lx) < 0.1 ? { x: -V.win.x, y: 1.55, w: V.win.w, h: 1.7, n: V.win.panes } : { x: c, y: 1.55, w: 1.9, h: 1.5, n: 2 })), S = makeShade({ own: r.own }, out, stops, win);
    const wear = opt => furnish(r, V, "wallpaper", opt || null); if (decor.wallpaper) wear(decor.wallpaper);
    return { g, V, plan: P, door, wear, stops, bounds: { x0: -P.X1 + 0.3, x1: -P.X0 - 0.3, z0: -z + 0.3, z1: z - 0.5 }, walls: [...P.walls, ...P.fixed].map(turnBox), gaps: P.zones.filter(q => q.k === "gap").map(q => ({ x: -q.x, z0: -q.z1, z1: -q.z0 })), zones: P.zones.filter(q => q.k !== "gap").map(q => Object.assign(turnBox(q), { to: q.k === "door" ? [0, 1] : [1, 0] })), ...S };
}
