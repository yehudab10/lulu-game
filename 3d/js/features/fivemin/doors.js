// features/fivemin/doors.js — 2.4, TWO DOORS (state "smDoors"): the morning after, a block of Midwood washed clean. A curtain closes, then the next, then the whole street up to the corner. Tante Fraidy, who
// isn't home, and Leibish, who's delighted, and then on the drainpipe. Then Lulu's sunglasses, which get cleaned. The street runs along +z, their side is at −x (block.js).
// Either door first. Nobody has to do anything: Mirel knocks with the bag, Lulu's hands find the pipe. Loaded with chapter 2 (ch2.js).
import * as THREE from "three";
import { registerState, setState, ctx } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import { ensureModels, models, registerModels } from "../../models.js";
import * as talk from "./talk.js";
import { ears, fetchHome } from "./ears.js";
import { fade } from "./stage.js";
import * as thumbs from "./thumbs.js";
import { cue, moveSign, promptAt } from "./night.js";
import * as F from "./neighbors.js";
import * as FOLK from "./people.js";
import { faces } from "./guard.js";
import * as P from "./props.js";
import { makeStreet, FAR } from "./block.js";

registerModels({ smCat: "homes_cat" });
/** The two row houses of this side: [middle z]; their front (x), a door's sill (y); the doors (z), the gap between the houses with Leibish's window and pipe on its far wall. */
export const ROW = { x: -13.25, a: 10, b: 28.8, front: -7.75, sill: 0.95 };
export const DOOR = { fraidy: 13.6, leibish: 22.0 };
export const SIDE = { z: 21.0, win: -10.15, pipe: -8.95, y: 4.0 };
/** Metres a second · seconds of nothing before the feet go by themselves, before Mirel knocks, before Lulu takes hold of the pipe and hands over her glasses, how long one tap holds it · where the block ends for her. */
export const PACE = { walk: 1.55, alone: 5, knock: 4.5, hold: 4.5, glasses: 5, grip: 1.9, ends: [-9, 47] };
const X = -3.85, Y = 0.12;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
const V3 = THREE.Vector3, _a = new V3(), _b = new V3(), _c = new V3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new V3(), UP = new V3(0, 1, 0);
let N = null;
export const doors = { get on() { return !!N; }, get st() { return N; } };
export const need = () => (fetchHome("block"), Promise.all([ensureModels(["smHouse", "smRow", "smLamp", "smVan", "smSedan", "smTree", "smHydrant", "smCat"]), F.luluReady(), F.mirelReady(), F.streetReady(), FOLK.ready("skates")]));

// ── the block ──
/** The boxes a model has in one of its surfaces (window panes, doors): [min, max]. */
function boxes(key, name) { const out = []; models[key].traverse(o => { if (!o.isMesh || o.material.name !== name) return; const p = o.geometry.attributes.position, ix = o.geometry.index; for (let t = 0; t < ix.count; t += 36) { const b = new THREE.Box3(); for (let k = t; k < t + 36; k++) b.expandByPoint(_a.fromBufferAttribute(p, ix.getX(k))); out.push(b); } }); return out; }
/** A row house one can stand at: one of its doors is a real one (the wall cut open there, a hall behind it). */
function rowHouse(S, z, tint, dl) {
    const g = models.smRow.clone(true), L = o => { o.material = S.set.own(o.material.clone()); o.castShadow = !S.low; o.receiveShadow = true; }; g.position.set(ROW.x, 0, z); g.rotation.y = Math.PI / 2; S.set.scene.add(g);
    g.traverse(o => {
        if (!o.isMesh) return; L(o); const n = o.material.name; if (n === "Walls") o.material.color.set(tint); if (n === "Window") { o.material.color.set("#31485a"); o.material.emissive.set("#0a1016"); } if (n === "Iron" && dl === -3.6) { const q = S.set.own(o.geometry.clone()), p = q.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) + 2.9) < 0.05) p.setX(i, p.getX(i) - 1.4); o.geometry = q; }      // (Fraidy's railing is on the far side of her steps: one sees who's knocking)
        if (n !== "Walls" && n !== "Door") return; const p = o.geometry.attributes.position, ix = o.geometry.index, keep = [];
        for (let t = 0; t < ix.count; t += 3) { let hit = true; for (let k = 0; k < 3; k++) { _a.fromBufferAttribute(p, ix.getX(t + k)); if (n === "Walls" ? Math.abs(_a.z - 5.5) > 0.01 : Math.abs(_a.x - dl) > 0.6) hit = false; } if (!hit) keep.push(ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)); }
        const q = S.set.own(o.geometry.clone()); q.setIndex(keep); o.geometry = q;
    });
    const s = new THREE.Shape([[-7.8, 0], [7.8, 0], [7.8, 7.2], [-7.8, 7.2]].map(q => new THREE.Vector2(...q))); s.holes.push(new THREE.Path([[dl - 0.5, ROW.sill], [dl + 0.5, ROW.sill], [dl + 0.5, 3.05], [dl - 0.5, 3.05]].map(q => new THREE.Vector2(...q)))); const f = new THREE.Mesh(new THREE.ShapeGeometry(s), P.M(tint, { roughness: 0.9 })); f.position.z = 5.5; f.receiveShadow = true; g.add(f); S.set.own(f.geometry, f.material); return g;
}
/** Steps, the hall behind the door, the door itself (hinge on the far side, opens inwards). pane: a frosted one, with somebody behind it. */
function doorway(S, z, paint, wall, pane) {
    const { bx } = S, x = ROW.front, y = ROW.sill; for (let i = 0; i < 4; i++) bx(0.34, 0.19 * (4 - i), 1.4, "#b3a68c", -5.73 + i * 0.3, 0.095 * (4 - i), z); for (const s of [-1, 1]) bx(0.16, 2.14, 0.09, "#efe9da", x + 0.02, y + 1.05, z + s * 0.52); bx(0.16, 0.1, 1.12, "#efe9da", x + 0.02, y + 2.13, z);
    const hall = new THREE.Group(), e = (c, k = 0.5) => P.M(c, { emissive: c, emissiveIntensity: k, roughness: 1 }); hall.add(P.box(0.04, 2.5, 1.5, e(wall, 0.42), x - 2.0, y + 1.2, z), P.box(2.0, 2.5, 0.04, e(wall, 0.3), x - 1.0, y + 1.2, z - 0.74), P.box(2.0, 2.5, 0.04, e(wall, 0.36), x - 1.0, y + 1.2, z + 0.74), P.box(2.0, 0.04, 1.5, e("#7a5636", 0.25), x - 1.0, y - 0.03, z), P.box(2.0, 0.04, 1.5, e("#d9ccb6", 0.3), x - 1.0, y + 2.4, z), P.box(0.05, 0.5, 0.4, e("#6d4a2a", 0.3), x - 1.96, y + 1.6, z + 0.1), P.box(0.02, 0.4, 0.3, e("#a9bccb", 0.4), x - 1.93, y + 1.6, z + 0.1)); hall.traverse(o => { if (o.isMesh) { o.castShadow = false; S.set.own(o.geometry, o.material); } }); hall.position.x = -0.07; S.set.scene.add(hall);
    const leaf = new THREE.Group(), put = (...a) => { const o = P.box(...a); leaf.add(o); return o; }; leaf.position.set(x + 0.0, y, z + 0.48); if (pane) { put(0.06, 0.62, 0.96, paint, 0, 0.33, -0.48); put(0.06, 0.22, 0.96, paint, 0, 1.95, -0.48); for (const s of [-0.09, -0.87]) put(0.06, 1.26, 0.18, paint, 0, 1.24, s); put(0.03, 0.4, 0.6, P.M(paint, { roughness: 0.5 }), 0.03, 0.34, -0.48); const g = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.24), new THREE.MeshStandardMaterial({ color: "#dfe6e2", roughness: 0.25, transparent: true, opacity: 0.8 })); g.rotation.y = Math.PI / 2; g.position.set(0.0, 1.24, -0.48); leaf.add(g); } else { put(0.06, 2.06, 0.96, paint, 0, 1.03, -0.48); for (const [yy, h] of [[0.5, 0.6], [1.4, 0.8]]) for (const s of [-0.28, -0.68]) put(0.02, h, 0.28, P.M(paint, { roughness: 0.45 }), 0.035, yy, s); }
    const knob = new THREE.Group(); knob.add(P.box(0.03, 0.16, 0.05, "#c9a24a"), P.box(0.05, 0.022, 0.13, "#d8b45c", 0.045, 0.02, 0.04)); knob.position.set(0.045, 0.98, -0.86); leaf.add(knob); leaf.traverse(o => { if (o.isMesh) S.set.own(o.geometry, o.material); }); S.set.scene.add(leaf); return { leaf, knob, hall };
}
/** Every window that looks on the street gets two curtains; when a house's turn comes, they close. */
function curtains(S, list) {
    const W = [], g = new THREE.PlaneGeometry(1, 1, 12, 1).translate(0.5, 0, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (i % 2) * 0.035); g.computeVertexNormals(); const box = { smRow: boxes("smRow", "Window"), smHouse: boxes("smHouse", "Window") }, TONE = ["#f6ecd6", "#e79f86", "#9fc3d8", "#f2d272", "#b2cf96", "#eba9bd", "#cdbfe6"];
    list.forEach(([key, x, z, ry], h) => { const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z); box[key].forEach((b, i) => { if (b.max.z - b.min.z > 0.2) return; W.push({ M, x: b.min.x + 0.03, w: b.max.x - b.min.x - 0.06, y: (b.min.y + b.max.y) / 2, h: b.max.y - b.min.y - 0.06, z: b.max.z + 0.012, zw: z - (ry > 0 ? 1 : -1) * (b.min.x + b.max.x) / 2, right: ry < 0, c: TONE[(h * 3 + i * 2) % 7], open: 0.09 + ((h + i * 5) % 4) * 0.02, k: 0 }); }); });
    // Fayge's: the little one down at the pavement
    { const M = new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(ROW.x, 0, ROW.a); W.push({ M, x: 0.42 - 1.85, w: 1.26, y: 0.36, h: 0.32, z: 6.545, zw: 10.8, c: "#f0c86a", open: 0.12, k: 0, late: true }); }
    // whose turn when: the first alone, the second after a breath, then faster than one can look
    const zs = [...new Set(W.filter(w => !w.right && w.zw > 0.5).map(w => Math.round(w.zw / 5.2)))].sort((a, b) => a - b); for (const w of W) { const n = Math.max(0, zs.findIndex(q => q >= Math.round(w.zw / 5.2))), far = w.zw > 0.5 ? n : 0; w.at = [0, 1.15, 1.95, 2.5][Math.min(far, 3)] + Math.max(0, far - 3) * 0.17 + (w.right ? 0.35 : 0) + (far > 1 ? ((w.x * 7.3 + w.y * 3.1) % 1) * 0.22 : (w.y > 3 ? 0.35 : 0)); if (w.late) w.at = 5.4; if (w.zw < -3) w.at = 2.6 - w.zw * 0.02; }
    const I = new THREE.InstancedMesh(g, P.M("#ffffff", { side: THREE.DoubleSide, roughness: 1 }), W.length * 2), c = new THREE.Color(); W.forEach((w, i) => { I.setColorAt(i * 2, c.set(w.c)); I.setColorAt(i * 2 + 1, c); }); I.frustumCulled = false; S.set.own(I, g, I.material); S.set.scene.add(I);
    const lay = () => { W.forEach((w, i) => { const half = w.w * lerp(w.open, 0.505, w.k); for (const s of [0, 1]) I.setMatrixAt(i * 2 + s, _m.compose(_a.set(s ? w.x + w.w - half : w.x, w.y, w.z + s * 0.004), _q.identity(), _s.set(half, w.h, 1)).premultiply(w.M)); }); I.instanceMatrix.needsUpdate = true; }; lay();
    return { W, last: Math.max(...W.map(w => w.at)) + 0.5, run(t) { for (const w of W) { const u = t - w.at; w.k = w.late ? ease(u / 0.3) * 0.55 + ease((u - 0.75) / 0.3) * 0.45 : ease(u / 0.32) + Math.sin(clamp((u - 0.3) / 0.4) * Math.PI) * -0.03; } lay(); } };
}
/** Hers, the ones she wears in the puddle (sixtytwo.js), on a nail. */
function skates() {
    const g = FOLK.skates(); [...g.children].forEach((b, i) => { const s = i ? 1 : -1, more = i ? 0.09 : 0, l = P.cyl(0.005, 0.005, 0.3 + more, "#e9e0cc", s * 0.028, -0.15 - more / 2, 0.02, 5); b.position.set(s * 0.06, -0.29 - more, 0.07); b.rotation.order = "ZYX"; b.rotation.set(0, Math.PI / 2, -0.95 + s * 0.12); l.rotation.z = s * 0.16; g.add(l); });
    const n = P.cyl(0.008, 0.008, 0.07, "#6b6b6b", 0, 0, 0, 6); n.rotation.x = Math.PI / 2; g.add(n); return g;
}
function makeBlock() {
    const S = makeStreet({ clear: 1 }), { set, many, bx, root, low } = S, R = Math.PI / 2, tA = "#cf9474", tB = "#dcc29a"; rowHouse(S, ROW.a, tA, -3.6); rowHouse(S, ROW.b, tB, 6.8); const near = [["smRow", ROW.x, ROW.a, R], ["smRow", ROW.x, ROW.b, R]];
    const hs = [], rs = []; for (const [i, z] of [[1, -5.6], [1, -21.2], [0, 46.5], [1, 63], [0, 79.5], [1, 96], [1, 112.6], [0, 129]]) (i ? rs : hs).push([ROW.x, z, R]); for (let i = 0; i < 9; i++) (i % 3 === 1 ? hs : rs).push([FAR + 11, -20 + i * 16.6, -R]); many("smHouse", hs, ["#e9dcc4", "#cdd6d8", "#d8c3a8"]); many("smRow", rs, ["#c98a6c", "#d9b48c", "#b87a62", "#d2c4ae"]);
    many("smTree", [[-3.6, 32, 2, 1.1], [-3.6, 44, 4, 1.15], [-3.6, 60, 1, 1.2], [-3.6, 78, 3, 1.2], ...[0, 1, 2, 3, 4, 5].map(i => [FAR + 1.0, -8 + i * 19, i * 1.7, 1.15 + (i % 3) * 0.1])], ["#7f9a4a", "#8aa04c", "#8f9a49", "#7a944a"], "Leaves"); many("smLamp", [[FAR + 0.6, 6, -R], [FAR + 0.6, 40, -R], [FAR + 0.6, 74, -R]]); many("smHydrant", [[-3.35, 19.4, R]]);
    const pk = [[], []]; for (let i = 0; i < 13; i++) if (i % 5 !== 3) pk[i % 2].push([FAR - 1.1, -14 + i * 7.1, i % 5 === 2 ? Math.PI : 0]); pk[1].push([-1.95, 37, 0]); const PAINT = ["#8fa3b0", "#7a3b36", "#d7d9dc", "#3f5a78", "#b9ab8b"]; many("smVan", pk[0], PAINT, "Paint"); many("smSedan", pk[1], PAINT, "Paint");
    set.scene.traverse(o => { if (o.isInstancedMesh && o.material.name === "Window") { o.material.color.set("#31485a"); o.material.emissive.set("#0a1016"); } });      // (dark behind the glass: that's what a curtain is seen against)
    const cur = curtains(S, [...near, ...hs.map(q => ["smHouse", ...q]), ...rs.map(q => ["smRow", ...q])]);
    // Fayge's basement: a piece of wall under the bay, a window as wide as a mailbox
    bx(0.7, 0.62, 3.0, "#8d8474", -7.06, 0.28, 10.8); bx(0.05, 0.4, 1.38, "#efe9da", -6.71, 0.36, 10.8); bx(0.05, 0.34, 1.3, "#33485a", -6.725 + 0.02, 0.36, 10.8);
    // what last night left lying: a puddle or two, leaves along the kerb
    const pd = P.M("#8fb0c8", { roughness: 0.06, metalness: 0.35, transparent: true, opacity: 0.55, depthWrite: false }); for (const [x, z, a, b] of [[-1.2, 8, 1.5, 3.4], [0.9, 21, 1.2, 2.6], [-2.2, 27, 0.7, 2.0], [-7.4, 19.6, 0.7, 0.45]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 26).rotateX(-Math.PI / 2), pd); m.scale.set(a, 1, b); m.position.set(x, x < -5 ? 0.112 : 0.012, z); m.receiveShadow = true; set.own(m.geometry, pd); set.scene.add(m); }
    // a path in to every stoop; the gap between the two houses
    for (const z of [DOOR.fraidy, DOOR.leibish, 3.2, 8.4, 27.2, 32.4]) bx(1.3, 0.03, 1.4, "#b9b2a4", -5.1, 0.105, z); bx(9.5, 0.03, 3.1, "#a9a294", -9.4, 0.1, 19.4); for (const z of [3.2, 8.4, 27.2, 32.4]) for (let i = 0; i < 4; i++) bx(0.34, 0.19 * (4 - i), 1.4, "#b3a68c", -5.73 + i * 0.3, 0.095 * (4 - i), z);
    const fr = doorway(S, DOOR.fraidy, "#7a2f3a", "#d8b98a", true), le = doorway(S, DOOR.leibish, "#2f5b4c", "#b9c4a0", false), sk = skates(); sk.position.set(-7.2, 2.95, 14.44); sk.rotation.y = Math.PI; root.add(sk);
    // Leibish's window on the side, open, and what holds the rain pipe
    const { win: wx, z: wz, pipe: px, y: wy } = SIDE; for (const s of [-1, 1]) bx(0.1, 1.44, 0.14, "#efe9da", wx + s * 0.55, wy + 0.66, wz - 0.03); bx(1.3, 0.09, 0.24, "#efe9da", wx, wy - 0.05, wz - 0.08); bx(1.2, 0.09, 0.14, "#efe9da", wx, wy + 1.36, wz - 0.03); bx(1.02, 1.36, 0.02, P.M("#2a2622", { roughness: 1 }), wx, wy + 0.66, wz - 0.012); bx(1.02, 0.05, 0.05, "#efe9da", wx, wy + 0.98, wz - 0.05); bx(1.02, 0.3, 0.02, "#7f97a6", wx, wy + 1.16, wz - 0.035);
    for (const y of [1.2, 3.1, 5.0, 6.6]) bx(0.2, 0.05, 0.12, "#6c6f70", px, y, wz - 0.05); bx(4.6, 0.14, 0.2, "#7b7f80", -9.6, 6.98, wz - 0.1);
    P.weld(set, [root], []); root.traverse(o => { if (o.isMesh) set.own(o.geometry, o.material); });
    const pipe = new THREE.Group(); pipe.position.set(px, 0.1, wz - 0.17); { const m = P.M("#8c9192", { metalness: 0.35, roughness: 0.5 }); pipe.add(P.cyl(0.055, 0.055, 6.75, m, 0, 3.38, 0, 10)); for (const y of [1.6, 3.5, 5.4]) pipe.add(P.cyl(0.07, 0.07, 0.1, m, 0, y, 0, 10)); const e = P.cyl(0.055, 0.055, 0.34, m, 0, 0.1, -0.12, 10); e.rotation.x = 1.15; pipe.add(e); } pipe.traverse(o => { if (o.isMesh) set.own(o.geometry, o.material); }); set.scene.add(pipe);
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.2, 10, 8).translate(0.25, -0.6, 0), P.M("#e8dcc0", { side: THREE.DoubleSide, roughness: 1 })); cl.position.set(wx - 0.5, wy + 1.3, wz - 0.06); set.own(cl.geometry, cl.material); set.scene.add(cl); const cp = cl.geometry.attributes.position, c0 = cp.array.slice();
    // the cat on Fraidy's side of the street, on a windowsill
    const cat = models.smCat.clone(true); cat.traverse(o => { if (/^Leg_/.test(o.name)) o.visible = false; if (o.isMesh) o.castShadow = !low; }); cat.position.set(-6.64, 1.16, 16.1); cat.rotation.y = 0.12; cat.scale.setScalar(0.95); set.scene.add(cat);
    let t = 0; const snd = ears("block"), at = { t: 0 }; return { set, S, cur, fr, le, pipe, cat, update(dt, x, z) { t += dt; at.t = t; snd.update(at); S.U.uT.value = t; S.sky.position.set(set.camera.position.x, 0, set.camera.position.z); set.sun.position.set(x + 10, 13, z - 11); set.sun.target.position.set(x - 2, 0, z + 1); for (let i = 0; i < cp.count; i++) { const k = -c0[i * 3 + 1]; cp.setZ(i, -(0.12 + 0.1 * Math.sin(t * 1.9)) * k * k - Math.abs(Math.sin(c0[i * 3] * 24)) * 0.03); } cp.needsUpdate = true; }, dispose() { snd.stop(); set.dispose(); } };
}

// ── who's there ──
/** at: "street" · "fraidy" · "leibish" (the first of the two) · "fraidy2" · "leibish2" (the other one is done) · "glasses" */
export function enter(set = "doors") {
    const at = set.split(" ")[1] || "street";     HUD.prompt(""); const S = makeBlock(), L = F.lulu(), M = F.knit(F.mirel(S.set).soaked(false)), sc = S.set.scene; sc.add(L.obj, M.obj); const Fr = F.fraidy(S.set), Le = F.leibish(S.set); for (const p of [Fr, Le]) { p.soaked(false); p.obj.visible = false; sc.add(p.obj); } Fr.wear({ cloth: false, scarf: true }); Fr.obj.traverse(o => { if (o.isMesh && o.material.color) o.material.color.set("#4a3f48"); });      // (she's only ever seen through the pane)
    const chair = new THREE.Group(); chair.add(P.box(0.05, 0.9, 0.05, "#3a2a1c", 0, 0.45, -0.19), P.box(0.05, 0.9, 0.05, "#3a2a1c", 0, 0.45, 0.19), P.box(0.05, 0.1, 0.4, "#3a2a1c", 0, 0.84, 0), P.box(0.05, 0.08, 0.4, "#3a2a1c", 0, 0.6, 0)); chair.visible = false; chair.traverse(o => { if (o.isMesh) { o.castShadow = false; S.set.own(o.geometry, o.material); } }); sc.add(chair);
    const gl = P.glasses("#6b6670"); gl.lens.roughness = 0.8; gl.scale.setScalar(1.35); gl.visible = false; gl.traverse(o => { if (o.isMesh) S.set.own(o.geometry, o.material); }); sc.add(gl);
    N = { S, L, M, Fr, Le, chair, gl, at, mode: "street", shot: "street", t: 0, ht: 0, idle: 0, near: null, ran: at === "street" ? 0 : 99, which: "", done: new Set(at === "fraidy2" ? ["leibish"] : at === "leibish2" ? ["fraidy"] : at === "glasses" ? ["fraidy", "leibish"] : []), once: new Set(), p: new V3(X + 0.42, Y, at === "street" ? -2.6 : at.startsWith("leibish") ? DOOR.leibish - 1 : DOOR.fraidy - 1), h: 0, v: 0, m: new V3(X - 0.36, Y, 0), mh: 0, mv: 0, lh: 0, cam: new V3(), look: new V3(), snap: true, kn: 0, open: 0, tip: 0, lv: 0, log0: talk.log.length };
    N.m.z = N.p.z - 0.25; S.cur.run(N.ran); faces(N.S.set.camera); setState("smDoors"); if (at.startsWith("fraidy")) knock("fraidy"); else if (at.startsWith("leibish")) knock("leibish"); else if (at === "glasses") ACT.dglasses();
}
registerState("smDoors", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smDoor", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });

const tall = () => N.S.set.camera.aspect < 1, once = (k, f) => { if (!N.once.has(k)) { N.once.add(k); f(); } }, eyes = p => { p.obj.updateWorldMatrix(true, true); return p.socket("head").getWorldPosition(new V3()).add(_c.set(0, 0.1, 0)); };
const cut = s => { N.shot = s; N.snap = true; N.st0 = N.t; }, turn = (k, to, dt, r = 6) => { N[k] += wrap(to - N[k]) * tau(dt, r); };
function reach(p, v, w, left) { p.hand = { x: v.x, y: v.y, z: v.z, w, left, lean: 0 }; p.reachOut(); p.hand = null; }
/** Somebody walks to (x, z) at v: how fast they really are. */
function goes(p, k, x, z, v, dt) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.03) return 0; const s = Math.min(d, v * dt); p.x += dx / d * s; p.z += dz / d * s; turn(k, Math.atan2(dx, dz), dt, 8); return Math.min(v, d * 5 + 0.15); }
function knock(who) { N.mode = who; N.which = who; N.ht = 0; N.idle = 0; N.near = null; N.v = 0; const z = DOOR[who], y = ROW.sill; N.p.set(-7.06, y, z + 0.34); N.lh = -Math.PI / 2 - 0.2; N.m.set(-6.36, y, z + 0.16); N.mh = -Math.PI / 2; N.kn = 0.001; N.open = 0; cut("door"); const f = who === "fraidy" ? N.Fr : N.Le; f.obj.visible = true; if (who === "fraidy") { f.obj.position.set(-9.2, y, z + 0.05); f.obj.rotation.y = Math.PI / 2; } else { f.wear({ leash: false }); f.obj.position.set(-8.35, y, z); f.obj.rotation.y = Math.PI / 2; } }

function tick(dt, Pr) {
    N.t += dt; N.ht += dt; const S = N.S, { L, M } = N, use = !!(Pr.interact || Pr.confirm), x = input.moveX || 0, y = -(input.moveY || 0), l = Math.min(1, Math.hypot(x, y)), who = talk.speaking(); if (l > 0.25 || use && (N.near || N.mode !== "street")) N.idle = 0; else N.idle += dt; /* (a ✋ where only the stick is asked for gets her nowhere) */ N.near = null; const lo = {}, mo = {}; N.lt = null; N.mt = null;
    if (N.ran < 90) { const a = N.ran; if (N.t > 1.6 || a > 0) N.ran += dt; S.cur.run(N.ran); for (const w of S.cur.W) if (w.at > a && w.at <= N.ran && !w.right && w.y < 3) cue("doors.curtain", () => noise(0.14, 0.05 * clamp(1 - (w.zw - N.p.z) / 60, 0.15), 2600), clamp((w.zw - N.p.z) / 80)); if (N.ran > S.cur.last) { N.tail = N.ran; N.ran = 99; } } else if (N.tail) { N.tail += dt; S.cur.run(N.tail); if (N.tail > S.cur.last + 1.5) N.tail = 0; }
    if (N.mode === "street") street(dt, use, x, y, l); else if (N.mode === "fraidy") fraidy(dt); else if (N.mode === "leibish") leibish(dt); else if (N.mode === "side") side(dt, use); else if (N.mode === "after" || N.mode === "steps") { mo.sit = N.mode === "steps"; } else if (N.mode === "glasses") glasses(dt, use);
    if (!N) return; const kn = N.kn; if (kn > 0) { N.kn += dt; const u = N.kn; for (const q of [0.3, 0.52, 0.74]) if (u >= q && u - dt < q) { cue("doors.knock", () => { noise(0.05, 0.14, 420); tone(150, 0.06, "triangle", 0.1, 90); }); rumble(0.15, 0.2, 40); } if (u > 1.3) N.kn = 0; }
    L.obj.position.copy(N.p); L.obj.rotation.set(0, N.lh, 0); if (kn > 0 && !N.hers) { const u = N.kn, z = DOOR[N.which], w = ease(u / 0.22) * (1 - ease((u - 0.85) / 0.35)); reach(L, _a.set(-7.62 + 0.1 * Math.abs(Math.sin((u - 0.3) * Math.PI / 0.22)), 2.28, z + 0.1), w, false); }
    L.update(dt, { walk: N.v, talk: who === "lulu", mood: N.mood || "calm" }); L.look(N.lt); M.obj.position.copy(N.m); M.obj.rotation.set(0, N.mh, 0); if (N.mode !== "glasses") { const want = kn > 0 && N.hers ? "point" : N.mode === "steps" ? "sit" : null; if (want && M.cur.name !== want) M.pose(want, want === "sit" ? 0 : 0.2); else if (!want && (M.cur.name === "point" || M.cur.name === "sit")) M.pose("stand", 0.35); } M.look(N.mt); M.update(dt, { walk: N.mv, talk: who === "mirel", ...mo });
    if (N.Fr.obj.visible) N.Fr.update(dt, { walk: N.fv || 0, talk: who === "fraidy", look: 0 }); if (N.Le.obj.visible) N.Le.update(dt, { walk: N.lv, talk: who === "leibish", look: N.up || 0, turn: N.ltw || 0 });
    thumbs.stick(N.mode !== "street" || N.which ? "off" : N.idle > PACE.alone && N.v > 0.1 ? "soft" : "on"); S.cat.visible = N.shot === "street" || N.shot === "cat"; view(dt); S.update(dt, N.p.x, N.p.z); if (N.near && !ctx.paused) promptAt(glyph("interact"), N.near, S.set.camera, 0); else HUD.prompt(ctx.paused || N.mode !== "street" || talk.speaking() || !N.asked || N.idle < 2.5 || N.idle > PACE.alone ? "" : moveSign());
}
// ── along the houses, the two of them ──
function street(dt, use, x, y, l) {
    const p = N.p, todo = ["fraidy", "leibish"].filter(k => !N.done.has(k)), wait = N.ran < 90 && N.once.has("stop") === false && N.t < 1.2; let dz = 0, dx = 0; if (l > 0.2 && !wait) { dz = y; dx = -x; } const target = todo.map(k => DOOR[k]).sort((a, b) => Math.abs(a - p.z) - Math.abs(b - p.z))[0];
    if (!l && N.idle > PACE.alone && target != null && Math.abs(target - p.z) > 0.3) dz = 0.7 * Math.sign(target - p.z); const n = Math.hypot(dx, dz), v = n > 0.1 ? PACE.walk * Math.min(1, n) : 0; N.v = lerp(N.v, v, tau(dt, 7)); if (v) { const s = N.v * dt / n; p.z += dz * s; p.x = clamp(p.x + dx * s, X - 0.15, X + 0.62); turn("lh", Math.atan2(dx, dz), dt, 8); } else if (N.v < 0.05) N.v = 0;
    // Mirel keeps step, on the side of the houses, half a pace behind
    const back = Math.cos(N.lh) >= 0 ? 1 : -1, mz = p.z - 0.3 * back, mx = Math.min(p.x - 0.72, X - 0.3), d = Math.hypot(mx - N.m.x, mz - N.m.z); N.mv = d > 0.06 ? goes(N.m, "mh", mx, mz, Math.max(0.5, Math.min(2.2, d * 3 + N.v * 0.8)), dt) : 0; if (N.mv < 0.2) turn("mh", 0, dt, 3); const id = talk.log.length > N.log0 ? talk.log[talk.log.length - 1] : null;
    if (N.ran < 90 && N.ran > 0) N.lt = _b.set(-6.7, 2.2, p.z + 3 + N.ran * 3).clone(); else if (talk.speaking()) N.lt = eyes(N.M); if (id === "thesun" && talk.speaking()) N.mt = eyes(N.L);
    const at = todo.find(k => Math.abs(DOOR[k] - p.z) < 1.7); if (at && N.ran > 90 && N.asked) { N.near = _a.set(-7.4, 2.0, DOOR[at]).clone(); if (use) { N.hers = false; go(at); } else if (N.idle > PACE.knock + (l ? 99 : 0) && !talk.speaking()) { N.hers = true; go(at); } }
    if (!N.which && N.asked && (p.z < PACE.ends[0] || p.z > PACE.ends[1])) N.which = "off"; p.z = clamp(p.z, PACE.ends[0] - 0.5, PACE.ends[1] + 0.5);
}
const go = k => { N.which = k; };
// ── Tante Fraidy: a voice, and somebody behind the glass ──
function fraidy(dt) {
    const f = N.Fr, z = DOOR.fraidy, near = N.close ? -8.1 : talk.log.includes("nothome", N.log0) ? -8.75 : -9.3; f.obj.position.x = lerp(f.obj.position.x, near, tau(dt, N.close ? 1.6 : 3)); f.obj.position.z = z + (N.close ? 0.02 : Math.sin(N.t * 1.3) * 0.12); N.fv = Math.abs(near - f.obj.position.x) > 0.05 ? 0.4 : 0; N.lt = _a.set(-7.75, 2.45, z).clone(); N.mt = _b.set(-7.75, 2.35, z).clone();
    if (talk.speaking() === "lulu") N.mood = "doubt"; else N.mood = "calm"; if (N.shot === "pane") { N.mood = "calm"; turn("lh", -Math.PI / 2 - 0.3, dt); N.mt = _b.set(-7.75, N.close ? 2.05 : 2.3, z - 0.75).clone(); N.lt = eyes(N.M); }
    if (N.ch) { N.ch += dt; const c = N.chair, k = ease(N.ch / 0.45), j = ease((N.ch - 0.5) / 0.12); c.visible = true; c.position.set(-7.98, ROW.sill, z - 0.12); c.scale.setScalar(1.22); c.rotation.z = lerp(0.0, -0.16, j); c.position.x = lerp(-8.6, -8.06, k); f.obj.position.x = Math.min(f.obj.position.x, c.position.x - 0.45); N.S.fr.knob.position.y = 0.98 + 0.03 * j; N.S.fr.knob.rotation.x = -0.25 * j; }
}
// ── Leibish: the door, and then not the door ──
function leibish(dt) {
    const f = N.Le, d = N.S.le, z = DOOR.leibish; const want = N.shut ? 0 : N.opened ? 1.75 : 0; N.open = lerp(N.open, want, tau(dt, N.shut ? 9 : 5)); d.leaf.rotation.y = N.open; f.obj.position.set(lerp(-8.7, -7.98, ease((N.open - 0.3) / 0.9)), ROW.sill, z - 0.08); f.obj.rotation.y = Math.PI / 2 + (N.shut ? 0.2 : 0); f.obj.visible = N.open > 0.06 || !N.shut; N.ltw = lerp(N.ltw || 0, N.says ? 0.5 : -0.25, tau(dt, 3)); N.lt = eyes(f); N.mt = eyes(f); N.mood = N.opened ? "smile" : "calm"; f.look(N.says ? eyes(N.L) : eyes(N.M));
}
function side(dt, use) {
    const f = N.Le, S = N.S, u = N.ht, pz = S.pipe.position.z; f.obj.visible = true; N.lt = eyes(f); N.mt = eyes(f); N.mood = N.held ? "strain" : "surprised";
    if (N.leg === undefined) { N.leg = 0; f.pose("over", 0); } const o = f.obj;
    if (N.off) return void look2(dt); if (!N.pipe) { const k = ease((u - 0.5) / 1.1), k2 = ease((u - 1.5) / 1.2); N.leg = k; o.rotation.set(0, Math.PI, 0); o.position.set(SIDE.win, 3.42, lerp(21.95, 21.18, k) - 0.18 * k2); if (u > 1.6 && f.cur.name !== "over2") f.pose("over2", 0.8); if (u > 3.4) { N.pipe = 0.001; N.pt = N.t; f.pose("climb", 0.7); N.y = 3.3; N.from = o.position.clone(); cue("doors.pipe", () => { tone(170, 0.5, "sawtooth", 0.02, 120); noise(0.2, 0.05, 700); }); } return void look2(dt); }
    // on the pipe: it comes away from the wall unless somebody holds it
    N.pipe += dt; const hold = input.interactHeld || use; if (hold) N.grip = PACE.grip; else N.grip = Math.max(0, (N.grip || 0) - dt); if (N.idle > PACE.hold && N.pipe > PACE.hold) N.alone = true; const h = N.y > 0.12 && N.pipe > 0.9 && (N.grip > 0 || N.alone); if (h && !N.held) { cue("doors.hold", () => { tone(220, 0.12, "triangle", 0.08, 160); }); rumble(0.3, 0.2, 90); } N.held = h; if (h) N.ever = true;
    N.tip = lerp(N.tip, N.y < 0.12 ? 0 : h ? 0.005 : Math.min(0.17, 0.03 + N.pipe * 0.028) + Math.sin(N.t * 3.1) * 0.012, tau(dt, h ? 7 : 1.7)); S.pipe.rotation.x = -N.tip; if (N.y >= 0.12) N.near = N.pipe > 0.7 && !N.alone && !input.interactHeld ? new V3(SIDE.pipe, 1.35, pz) : null;
    N.vy = lerp(N.vy || 0, h && N.pipe > 1.1 ? 0.95 : 0, tau(dt, 4)); N.y = Math.max(0.1, N.y - N.vy * dt); f.obj.updateMatrixWorld(true); const k = ease(N.pipe / 0.8); S.pipe.updateMatrixWorld(true); S.pipe.localToWorld(_b.set(0, N.y - 0.1, -0.31)); o.position.lerpVectors(N.from, _b, k); if (k < 1) o.position.z -= Math.sin(k * Math.PI) * 0.25; o.rotation.set(-N.tip * k, lerp(-Math.PI, 0, k), 0, "YXZ");
    if (N.y <= 0.11 && !N.down) { N.down = N.t; f.pose("stand", 0.4); cue("doors.down", () => noise(0.08, 0.1, 300)); } look2(dt);
}
/** The two of them under it: Lulu's hands on the pipe. */
function look2(dt) {
    const L = N.L, S = N.S; if (N.held || N.pipe && N.y > 0.12 && N.grip > 0) { turn("lh", 0.05, dt); for (const s of [false, true]) { S.pipe.localToWorld(_a.set(0, s ? 1.42 : 1.14, -0.05)); reach(L, _a, 1, s); } } else turn("lh", Math.atan2(N.Le.obj.position.x - N.p.x, N.Le.obj.position.z - N.p.z), dt, 4); turn("mh", -1.1, dt, 4);
    if (N.off) { const o = N.Le.obj.position, u = N.t - N.off, v = Math.min(3.3, 0.7 + u * 0.42), way = N.way[0]; if (way) { const q = { x: o.x, z: o.z }; N.leH = N.leH ?? 0; const p = N.Le.obj.position, dx = way[0] - p.x, dz = way[1] - p.z, d = Math.hypot(dx, dz), st = Math.min(d, v * dt); p.x += dx / (d || 1) * st; p.z += dz / (d || 1) * st; p.y = 0.12; N.leH += wrap(Math.atan2(dx, dz) - N.leH) * tau(dt, 7); if (d < 0.15) N.way.shift(); void q; } N.Le.obj.rotation.set(0, N.leH, 0); N.lv = v; N.tip = 0; S.pipe.rotation.x = 0; if (N.shot === "gone") { turn("lh", 0.05, dt, 3); turn("mh", 0.1, dt, 3); } }
    else if (N.down) { N.Le.obj.rotation.set(0, lerp(0, Math.PI * 0.62, ease((N.t - N.down) / 0.7)), 0); N.leH = N.Le.obj.rotation.y; const k = ease((N.t - N.down) / 0.8); N.p.x = lerp(SIDE.pipe + 0.12, SIDE.pipe - 0.72, k); N.v = k < 1 ? 0.8 : 0; }
}
// ── "Give me your glasses" ──
function glasses(dt, use) {
    const { L, M, gl } = N; turn("lh", 0.5, dt); turn("mh", Math.PI - 0.5, dt); N.lt = N.gv ? gl.position.clone() : eyes(M); N.mt = N.gv ? null : eyes(L); N.mood = N.gv ? "doubt" : talk.speaking() === "lulu" ? "surprised" : "calm"; N.v = N.mv = 0;
    if (N.asks && !N.gv) { N.near = eyes(L).add(_c.set(0, 0.28, 0)); if (use) N.want = true; if (N.ht > 0.3 && N.want || N.idle > PACE.glasses && N.ht > PACE.glasses) { N.gv = 0.001; N.near = null; L.glasses(false); gl.visible = true; cue("doors.glasses", () => tone(1500, 0.06, "sine", 0.03)); rumble(0.05, 0.15, 50); } }
    const top = () => L.socket("head").localToWorld(new V3(0, 0.42, 0.14)); if (N.gv) {
        N.gv += dt; L.obj.updateWorldMatrix(true, true); M.obj.updateWorldMatrix(true, true); const mid = _b.copy(N.p).lerp(N.m, 0.45).setY(Y + 1.02).add(_c.set(0.16, 0, 0)), u = N.gv, k = ease((u - 0.35) / 0.7); if (u < 1.9) reach(L, u < 0.35 ? top() : mid, u < 0.35 ? ease(u / 0.3) : 1 - ease((u - 1.45) / 0.4), true); if (u > 0.7 && M.cur.name !== "polish") M.pose("polish", 0.6).feel("calm");
        const h = M.socket("handL").getWorldPosition(new V3()).lerp(M.socket("handR").getWorldPosition(_a), 0.45).add(_a.set(0.05, 0.085, -0.05)), j = ease((u - 1.05) / 0.5); gl.position.copy(top()).lerp(mid, k).lerp(h, j); L.obj.getWorldQuaternion(gl.quaternion); gl.quaternion.slerp(_q.setFromEuler(new THREE.Euler(-0.5, 1.25, 0.12 + (u > 1.7 ? Math.sin(u * 9) * 0.07 : 0), "YXZ")), j);      // (in her two hands, the lenses up to the light)
        if (u > 1.7) { if (Math.floor(u * 2.86) !== Math.floor((u - dt) * 2.86)) cue("doors.rub", () => noise(0.06, 0.02, 2400)); const c = ease((u - 1.7) / 2.6); gl.lens.roughness = lerp(0.8, 0.08, c); gl.lens.color.set("#6b6670").lerp(new THREE.Color("#17151c"), c); } if (N.ends) { N.mt = null; M.look(null); }
    } else { gl.visible = false; }
}
function lens(fov, dt, rate) { const c = N.S.set.camera, k = N.snap ? 1 : tau(dt, rate); N.c = N.c || N.cam.clone(); N.l = N.l || N.look.clone(); N.c.lerp(N.cam, k); N.l.lerp(N.look, k); N.fov = N.snap ? fov : lerp(N.fov, fov, k); N.snap = false; c.position.copy(N.c); c.lookAt(N.l); c.fov = N.fov; c.updateProjectionMatrix(); }
/** Behind them up the street · from the road, when it runs · the cat · at a door · at the glass · in the gap · after him · the two of them. */
function view(dt) {
    const t9 = tall(), p = N.p, u = N.t - (N.st0 || 0), d = Math.min(1, u / 12), z = DOOR[N.which] || 0; let fov = 55, r = 3;
    if (N.shot === "street") { const k = N.ran > 0 && N.ran < 90 ? ease((N.ran - 0.5) / 2.2) : 0; N.cam.set(lerp(t9 ? -2.6 : -2.1, t9 ? -2.0 : -1.5, k), lerp(2.35, t9 ? 2.75 : 3.0, k), p.z - lerp(t9 ? 5.0 : 4.0, t9 ? 6.4 : 5.0, k)); N.look.set(lerp(t9 ? -4.9 : -4.4, t9 ? -5.4 : -4.4, k), lerp(1.75, t9 ? 1.95 : 2.3, k), p.z + lerp(5, t9 ? 10 : 12, k));      // (both of them, side by side, for as long as the curtains take)
        fov = t9 ? 62 : 48; const at = ["fraidy", "leibish"].find(q => !N.done.has(q) && Math.abs(DOOR[q] - p.z) < 3); if (at && !k && N.asked) { N.look.x -= 0.9; N.look.z = DOOR[at] + 1.5; N.cam.x += 0.5; } }
    else if (N.shot === "cat") { N.cam.set(-4.6, 1.75, 15.2); N.look.set(-6.75, 1.6, 16.25); fov = t9 ? 52 : 38; }
    else if (N.shot === "door") { const L = N.which === "leibish"; N.cam.set(L ? -4.45 : -4.9, t9 ? 2.4 : 2.3, z - (t9 ? 3.1 : 2.8)); N.look.set(t9 ? L ? -7.1 : -7.0 : L ? -7.0 : -6.45, t9 ? 2.0 : 2.08, t9 || L ? z : z + 0.35); fov = t9 ? 58 : 42; N.cam.x -= d * 0.12; }
    else if (N.shot === "pane") { N.cam.set(t9 ? -5.6 : -5.4, 2.42, z - (t9 ? 1.75 : 1.7)); N.look.set(t9 ? -7.42 : -7.3, 2.08, z + 0.04); fov = t9 ? 52 : 40; N.cam.x -= d * 0.12; }
    else if (N.shot === "side") { const y = N.pipe ? N.Le.obj.position.y : 3.4, k = clamp(y / 3.4); N.cam.set(t9 ? -4.2 : -3.9, 1.6, t9 ? 16.6 : 17.7); N.look.set(t9 ? -9.2 : -8.2, lerp(t9 ? 1.35 : 1.5, t9 ? 2.9 : 3.2, k), 21); fov = t9 ? 58 : 60; r = 2; }
    else if (N.shot === "gone") { N.cam.set(t9 ? -5.5 : -5.3, 1.95, t9 ? 16.6 : 16.9); N.look.set(t9 ? -4.5 : -4.2, 1.5, 30); fov = t9 ? 56 : 42; }
    else if (N.shot === "steps") { N.cam.set(t9 ? -3.3 : -2.9, 1.7, 18.6); N.look.set(-5.0, 1.15, 22.0); fov = t9 ? 56 : 42; }
    else { N.cam.set(t9 ? -0.95 : -1.35, 1.55, 25.45); N.look.set(-3.9, t9 ? 1.2 : 1.32, 25.53); fov = t9 ? 50 : 40; N.cam.x -= d * 0.3; }
    lens(fov, dt, r);
}
export const COND = {
    dran: () => !N || N.ran > 90, dfirst: () => !N || N.ran > 0.1, atdoor: () => !N || !!N.which, dwent: () => !!N && N.which === "off", isfraidy: () => !!N && N.which === "fraidy", bothdone: () => !N || N.done.size > 1,
    legout: () => !N || N.leg > 0.7, onpipe: () => !N || N.pipe > 0.5, isdown: () => !N || !!N.down && N.t - N.down > 0.5, legone: () => !N || !!N.off && N.Le.obj.position.z > 38, gaveglasses: () => !N || N.gv > 1.6, dgone: () => !N || !!N.gone };
export const ACT = {
    /** The cat has seen it, too. */
    dcat: () => { if (N) cut("cat"); }, dturns: () => { if (!N) return; const c = N.S.cat, from = c.rotation.y; let t = 0; const f = () => { if (!N || t >= 1) return; t += 0.05; c.rotation.y = lerp(from, Math.PI / 2 + 0.75, ease(t)); c.position.y = 1.16 + Math.sin(Math.min(1, t) * Math.PI) * 0.05; setTimeout(f, 22); }; f(); cue("doors.cat", () => tone(620, 0.22, "triangle", 0.03, 480)); },
    dstreet: () => { if (!N) return; if (N.mode !== "street") { const z = N.mode === "fraidy" ? DOOR.fraidy : 23.6; if (N.which) N.done.add(N.which); if (N.mode === "side") N.done.add("leibish"); N.p.set(X + 0.42, Y, z); N.m.set(X - 0.36, Y, z - 0.25); N.lh = N.mh = 0; N.Fr.obj.visible = false; N.Le.obj.visible = false; N.mood = "calm"; N.v = 0; } N.mode = "street"; N.which = ""; N.asked = true; N.idle = 0; cut("street"); },
    dfraidy: () => { if (N && N.mode !== "fraidy") knock("fraidy"); }, dleibish: () => { if (N && N.mode !== "leibish") knock("leibish"); },
    dpane: () => { if (N) { cut("pane"); N.m.set(-6.98, ROW.sill, DOOR.fraidy + 0.3); N.mh = -Math.PI / 2 - 0.75; N.p.set(-6.3, ROW.sill, DOOR.fraidy + 0.62); } }, dclose: () => { if (N) { N.close = true; N.Fr.feel("tender"); } }, dchair: () => { if (N) { N.ch = 0.001; cue("doors.chair", () => { noise(0.35, 0.1, 260); tone(130, 0.3, "sawtooth", 0.02, 100); }); } },
    dopen: () => { if (N) { N.opened = true; cue("doors.open", () => { noise(0.2, 0.06, 420); }); N.Le.feel("beam"); } }, dwell: () => { if (N) N.Le.act("well"); }, dsays: () => { if (N) N.says = true; }, dshut: () => { if (N) { N.shut = true; cue("doors.shut", () => { noise(0.09, 0.14, 220); tone(80, 0.14, "triangle", 0.12, 50); }); } }, dsteps: () => { if (N) cue("doors.steps", () => { for (let i = 0; i < 6; i++) tone(95 + (i % 2) * 14, 0.05, "triangle", 0.05 - i * 0.005, 70, i * 0.26); }); },
    dside: () => { if (!N) return; N.mode = "side"; N.ht = 0; N.idle = 0; N.v = N.mv = 0; N.p.set(SIDE.pipe + 0.12, 0.115, 20.28); N.lh = -0.7; N.m.set(-7.3, 0.115, 20.2); N.mh = -1.0; N.S.le.leaf.rotation.y = 0; const P0 = N.Le.def.poses; if (!P0.over) { const s = P0.sit; P0.over = { ...s, stiff: true, turn: [0.02, 0, 0], hips: [0, -0.12, 0], fL: [0.05, 0.66, 0.44, 0.1, -0.1], fR: [-0.05, 0.30, 0.10, -0.1, 0] }; P0.over2 = { ...P0.over, fL: [0.06, 0.40, 0.40, 0.1, 0.1], fR: [-0.06, 0.42, 0.40, -0.1, 0.1] }; } N.Le.wear({ leash: false }); N.Le.feel("polite"); cut("side"); },
    dleaves: () => { if (!N) return; N.off = N.t; N.way = [[-7.2, 19.75], [-4.9, 20.4], [-4.35, 24], [-4.35, 70]]; N.Le.pose("stand", 0.1); }, dhat: () => { if (N) N.Le.act("hat"); }, dafter: () => { if (!N) return; N.p.set(innerHeight > innerWidth ? -4.7 : -4.2, 0.115, 19.3); N.m.set(-5.75, 0.115, 19.5); cut("gone"); },
    dmissed: () => { if (!N) return; N.mode = "steps"; N.done.add("fraidy").add("leibish"); N.p.set(-4.15, Y, 21.0); N.lh = -0.9; N.m.set(-5.35, 0.12, DOOR.leibish); N.mh = Math.PI / 2 + 0.3; N.v = N.mv = 0; cut("steps"); },
    dglasses: () => { if (!N) return; N.mode = "glasses"; N.ht = 0; N.idle = 0; N.Fr.obj.visible = N.Le.obj.visible = false; N.p.set(-3.9, Y, 25.12); N.m.set(-3.94, Y, 25.94); N.lh = 0.5; N.mh = Math.PI - 0.5; N.M.pose("stand", 0); cut("two"); }, dasks: () => { if (N) { N.asks = true; N.ht = 0; N.idle = 0; } },
    dends: () => { if (N) { N.ends = true; fade(1, 1.4).then(() => { if (N) N.gone = true; }); } },
};
/** The beats, for ch2.js. Whichever door she takes first, the other one comes after; a page that's opened again in the middle begins at the same door. */
const from = at => ({ set: at === "street" ? "doors" : "doors " + at, mirel: "none" }), then = (n, other) => [...(n > 1 ? [["beat", "glasses"]] : [["go", "dstreet"], ["until", "atdoor"], ["if", "dwent", [["beat", "doorsoff"]]], ["beat", other + "2"]])];
const FR = [["go", "dfraidy"], 1.0, "itslululu", 0.3, "nothome", "canhear", "inbath", ["go", "dpane"], 0.4, "hellofraidy", 1.7, ["go", "dclose"], 1.5, "soundssame", 0.3, ["go", "dchair"], 1.8];
const LE = [["go", "dleibish"], 1.5, ["go", "dopen"], 0.8, ["go", "dwell"], "lookatyou", ["go", "dsays"], "oneminute", ["go", "dshut"], 0.7, ["go", "dsteps"], 2.6, ["go", "dside"], ["until", "legout"], 0.3, "whatdoing", ["until", "onpipe"], "holdthat", ["until", "isdown"], ["go", "dhat"], "thankwell", ["go", "dleaves"], 1.3, ["go", "dafter"], 1.8, "alwayssaid", ["until", "legone"], 0.3];
export const BEATS = [
    { id: "doors", cut: true, from: from("street"), steps: [["until", "dran"], ["go", "dcat"], 0.7, ["go", "dturns"], 1.5, ["go", "dstreet"], "didthey", "thesun", ["until", "atdoor"], ["if", "dwent", [["beat", "doorsoff"]]], ["if", "isfraidy", [["beat", "fraidy"]], [["beat", "leibish"]]]] },
    { id: "fraidy", from: from("fraidy"), steps: [...FR, ...then(1, "leibish")] }, { id: "leibish", from: from("leibish"), steps: [...LE, ...then(1, "fraidy")] },
    { id: "fraidy2", from: from("fraidy2"), steps: [...FR, ...then(2)] }, { id: "leibish2", from: from("leibish2"), steps: [...LE, ...then(2)] },
    { id: "doorsoff", from: from("glasses"), steps: [["go", "dmissed"], 0.6, "didthose", 0.8, ["beat", "glasses"]] },
    { id: "glasses", from: from("glasses"), steps: [["go", "dglasses"], 0.5, "whatdid", "didnothing", "outwindows", "onedid", "filthy", ["go", "dasks"], ["until", "gaveglasses"], 2.8, "onemore", 1.6, ["go", "dends"], ["until", "dgone"]] },
];
/** For stage.js: every place this scene can begin at. */
export const SETS = Object.fromEntries(["doors", "doors fraidy", "doors leibish", "doors fraidy2", "doors leibish2", "doors glasses"].map(k => [k, { need, enter }]));
