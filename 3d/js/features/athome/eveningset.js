// features/athome/eveningset.js — HER LIVING ROOM ON THE EVENING OF THE HOUSEWARMING (season 2, 2.1 to 2.3): the same rooms and the same things as in settle.js, where the player left them; only what stands where the table has to go
// has been pushed aside (the save knows nothing of that). Two folding tables, nine chairs, no two alike, the house phone by the door.
//     const R = await room({ id, has, got, at, decor, moved })   R.set, R.flat, R.table, R.chairs[9] (each: { g, seat, x, z, ry: how it stands at the table, out: [x, z] away from the table })
//     R.lay(wide): the table lies across the picture or goes into it; the row of chairs stays the same row (seating.js) → R.x: the middle of the picture     R.warm(0 … 1), R.door(0 … 1), R.free()
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { light } from "./place.js";
import { makeFlat } from "./flatroom.js";
import { Stuff } from "../apartments/stand.js";
import { CHOSEN, corners, overlap } from "../apartments/stuff.js";
import { W, D } from "../realestate/rooms.js";
import { STILL } from "./still.js";
import { chair, table, seats, before, LONG } from "../fivemin/guests.js";
const V = THREE.Vector3, PI = Math.PI, RAD = PI / 180, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k));
/** Which of guests.js' nine places is which chair of the row, and which of the nine chairs stands there (Zaidy has the low one, the bar stool is at the far end, Mrs. Adler's own is where she starts) */
const ROW = { up: [3, 2, 1, 0, 8, 4, 5, 6, 7], wide: [8, 5, 0, 1, 2, 3, 4, 6, 7] }, CHAIR = [4, 1, 0, 5, 7, 2, 3, 8, 6];
/** Where the middle of the table is: how deep in the room; and how much room it needs (from its middle: to the sides, to the back, to the front) */
const AT = { up: { z: -0.36, need: [1.42, 2.35, 2.6] }, wide: { z: 0.42, need: [2.25, 1.45, 1.2] } };
export async function room(o) {
    const set = makeSet({ light: "indoor", sky: "#2a1d16", shadows: gfx.T.shadows }); set.camera.near = 0.1; set.camera.far = 60; set.camera.updateProjectionMatrix(); light(set); const own = x => { set.own(x); return x; }, F = makeFlat({ own, add: q => set.add(q) }, { id: o.id, has: o.has, decor: o.decor || {} }), P = F.plan, mid = -P.lx, door = new V(-P.doorX, 0, -D / 2);
    // ── her things (they're reckoned as the regular game does: turned half round) ──
    const things = new THREE.Group(); things.rotation.y = PI; set.add(things); const S = new Stuff({ own, add: q => things.add(q), plan: P }); S.bare(!o.moved); for (const s of Object.keys(CHOSEN)) if (o.decor && o.decor[s]) S.choose(s, o.decor[s]); await S.bring(o.got || []); S.settle(o.at || {});
    const home = new Map(); for (const it of S.items.values()) home.set(it, { ...S.places[it.key] });
    /** out of the way of the table: each to the nearest spot that's free */
    const aside = (cx, cz, [w, b, f]) => { const zone = corners(-cx, -(cz + (f - b) / 2), 0, w, (f + b) / 2), way = corners(P.doorX, D / 2 - 0.55, 0, 0.62, 0.55), win = corners(-cx, -(D / 2 - 0.75), 0, 1.45, 0.72), /* (they'll all stand at the window) */ taken = [zone, way, win, ...[...P.walls, ...P.fixed].map(q => corners((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, 0, (q.x1 - q.x0) / 2, (q.z1 - q.z0) / 2))], L = [...S.items.values()].filter(it => it.how === "floor").sort((p, q) => q.hx * q.hz - p.hx * p.hz), bad = (it, x, z, r) => { const c = corners(x, z, r, it.hx, it.hz); return taken.some(t => overlap(c, t) > 0.02); };
        for (const it of L) { const h = home.get(it), r0 = (h.ry || 0) * RAD; let best = [h.x, h.z, r0], bd = 1e9; if (bad(it, h.x, h.z, r0)) for (let x = P.X0 + 0.3; x < P.X1; x += 0.12) for (let z = -P.z + 0.25; z < P.z; z += 0.12) for (const t of [0, PI / 2]) { const e = Math.hypot(x - h.x, z - h.z) + (t ? 0.5 : 0); if (e < bd && !bad(it, x, z, r0 + t)) { bd = e; best = [x, z, r0 + t]; } } it.obj.position.set(best[0], 0, best[1]); it.obj.rotation.y = best[2]; taken.push(corners(best[0], best[1], best[2], it.hx, it.hz)); } };
    // ── table, chairs, the phone ──
    const T = table(), G = new THREE.Group(); G.add(T.obj); set.add(G); const chairs = CHAIR.map((c, i) => { const g = new THREE.Group(), m = chair(c); g.add(m); g.userData.seat = m.userData.seat; set.add(g); return { i, kind: c, g, m, seat: m.userData.seat, x: 0, z: 0, ry: 0, out: [0, 0] }; });
    const phone = new THREE.Group(), box = (w, h, d, c, x, y, z, e) => { const m = new THREE.Mesh(own(new THREE.BoxGeometry(w, h, d)), own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: e || "#000000" }))); m.position.set(x, y, z); phone.add(m); return m; }; box(0.20, 0.30, 0.05, "#efe7d6", 0, 0, 0.025); box(0.055, 0.25, 0.05, "#d8cdb6", -0.055, 0, 0.07); const lamp = box(0.055, 0.055, 0.03, "#7d3b22", 0.045, -0.07, 0.06, "#ff7a2a"); phone.position.set(door.x + (door.x > mid ? -0.82 : 0.82), 1.42, -D / 2 + 0.02); set.add(phone);
    let hinge = null; { const d = F.door, leaf = d.children.find(q => q.name === "Leaf"); hinge = d.children.find(q => q.isGroup && q !== leaf && Math.abs(q.position.x + 0.48) < 1e-6) || null; d.updateMatrixWorld(true); if (hinge && leaf) hinge.attach(leaf); }
    // ── the evening's light: what there is comes from the room. warm: how many get on with each other ──
    const over = new THREE.PointLight("#FFB765", 0, 8.5, 1.35), side = new THREE.PointLight("#FFD9A8", 0, 6, 1.5); set.add(over); set.add(side); const c1 = new THREE.Color(); if (F.patch) F.patch.visible = false;
    // (upright the floor in front of the table takes up the bottom quarter of the picture: the lamp doesn't reach that far)
    const dark = (() => { const c = document.createElement("canvas"); c.width = 4; c.height = 64; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, "rgba(14,8,10,0)"); g.addColorStop(0.55, "rgba(14,8,10,.62)"); g.addColorStop(1, "rgba(14,8,10,.86)"); x.fillStyle = g; x.fillRect(0, 0, 4, 64); const m = new THREE.Mesh(own(new THREE.PlaneGeometry(9, 1.75)), own(new THREE.MeshBasicMaterial({ map: own(new THREE.CanvasTexture(c)), transparent: true, depthWrite: false, fog: false }))); m.rotation.x = -PI / 2; m.position.set(0, 0.012, D / 2 - 0.875); m.renderOrder = 1; m.name = "Dusk"; set.add(m); return m; })();
    const R = { set, dark, side, flat: F, stuff: S, table: T, G, chairs, phone, lamp, x: 0, mid, wide: false, door: door, k: 0,
        lay(wide) {
            R.wide = wide; const A = wide ? AT.wide : AT.up, marks = [mid - STILL.up.step / 2, mid + STILL.up.step / 2]; R.x = wide ? mid : marks.reduce((b, c) => (Math.abs(c - door.x) < Math.abs(b - door.x) ? c : b)); R.z = A.z; aside(R.x, A.z, A.need); G.position.set(R.x, 0, A.z); G.rotation.y = wide ? 0 : -PI / 2; const L = seats(wide), row = ROW[wide ? "wide" : "up"], c = Math.cos(G.rotation.y), s = Math.sin(G.rotation.y), plates = [];
            chairs.forEach((C, i) => { const q = { ...L[row[i]] }, end = Math.abs(q.x) > LONG / 2; /* (upright one sits behind the other: a little farther apart than the figures have it, whoever's farther back a little farther out, and all turned our way, so that there's a face between two heads. Lying down the two in front show us a cheek and not only their backs) */ if (!wide && !end) { const n = Math.round((q.x + 0.90) / 0.627); q.x = [-1.02, -0.33, 0.37, 1.08][n]; q.z += Math.sign(q.z) * [0.24, 0.15, 0.06, 0][n]; if (n === 3) q.ry = (q.z > 0 ? PI : 0) - Math.sign(q.z) * 0.25; } if (wide && q.z > 0) q.ry = PI + Math.sign(q.x) * 0.55; C.x = R.x + q.x * c + q.z * s; C.z = A.z - q.x * s + q.z * c; C.ry = q.ry + G.rotation.y; const u = [end ? Math.sign(q.x) : 0, end ? 0 : Math.sign(q.z)]; C.out = [u[0] * c + u[1] * s, -u[0] * s + u[1] * c]; { const b = before(q); if (!wide && !end) { b[1] = Math.sign(q.z) * 0.235; b[0] = clamp(q.x + Math.sin(q.ry) * 0.3, -1.05, 1.06); } plates.push(b); } });
            dark.visible = !wide; dark.position.x = R.x; T.lay(plates); over.position.set(R.x, 2.15, A.z + 0.15); side.position.set(R.x + (R.x > mid ? -2.2 : 2.2) * (wide ? 1.1 : 0.6), 1.9, -1.2); set.sun.position.set(R.x + 0.8, 7, A.z + 2.2); set.sun.target.position.set(R.x, 0, A.z); set.sun.target.updateMatrixWorld(); const cam = set.sun.shadow.camera; Object.assign(cam, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 12 }); cam.updateProjectionMatrix(); return R;
        },
        warm(k, dusk = 0) { R.k = k; const q = 1 - 0.42 * dusk; const e = ease(k); set.hemi.color.set("#A9B4DC").lerp(c1.set("#FFE0B4"), e); set.hemi.groundColor.set("#4E4A5E").lerp(c1.set("#A07850"), e); set.hemi.intensity = lerp(1.10, 1.12, e) * q; set.sun.color.set("#C9C6D8").lerp(c1.set("#FFC98C"), e); set.sun.intensity = lerp(0.55, 0.95, e) * q; set.keyLevel = lerp(0.14, 0.26, e); over.color.set("#F2D2A8").lerp(c1.set("#FFAA4E"), e); over.intensity = lerp(3.6, 5.0, e) * q; side.intensity = lerp(1.4, 1.9, e); },
        /** the apartment's door: 0 shut … 1 wide open */
        open(k) { R.ajar = k; if (hinge) hinge.rotation.y = 1.15 + 1.55 * ease(k); },
        free() { T.dispose(); chairs.forEach(C => C.m.geometry && C.m.geometry.dispose()); S.free(); set.dispose(); } };
    R.lay(innerWidth >= innerHeight); R.warm(0); return R;
}
