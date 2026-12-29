// features/realestate/rooms.js — a row of dollhouse rooms (the front wall cut away), like decor's house: floors,
// a back wall, side walls, partitions with doorways, a low front wall with the front door. Furniture comes from
// homes' kit (homes_kit.glb: Kit_<name>) + boxes. Used by the realtor's office and the house interiors.
import * as THREE from "three";
import { models, findNodes } from "../../models.js";
import { doorZones, fit, roomLim } from "../interiors/clear.js";

export const W = 6.2, D = 5.6, WALL = 2.7;     // (the same rooms as decor's house: its decorations fit as they are)

export function kit(name) {
    const src = models.homesKit && findNodes(models.homesKit, "Kit_" + name)[0];
    if (!src) return new THREE.Group();
    const c = src.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0);
    return c;
}

/**
 * Build `n` rooms in a row (centres at x = (i − (n − 1) / 2) · W). opts: { floors: [hex…], walls: [hex…], door: room index
 * of the front door, doorDx, hole: { room, x, y, w, h } (an opening in that room's back wall: features/apartments' big window) }. Sets rt.bounds / rt.cols / rt.spots.door. → { cx: [x…], doorX, box(), col(), put() }
 */
export function rooms(rt, n, opts = {}) {
    const M = (c, o = {}) => rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o)));
    const mats = new Map();
    const mat = c => { if (!mats.has(c)) mats.set(c, M(c)); return mats.get(c); };
    const box = (w, h, d, m, x, y, z) => { const g = rt.own(new THREE.BoxGeometry(w, h, d)); const o = new THREE.Mesh(g, typeof m === "string" ? mat(m) : m); o.position.set(x, y, z); o.receiveShadow = true; o.castShadow = h > 1; rt.add(o); return o; };
    const cx = []; for (let i = 0; i < n; i++) cx.push((i - (n - 1) / 2) * W);
    const X0 = cx[0] - W / 2, X1 = cx[n - 1] + W / 2;
    rt.bounds = { x0: X0 + 0.3, x1: X1 - 0.3, z0: -D / 2 + 0.3, z1: D / 2 - 0.35 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const floors = opts.floors || ["#C79A6A"], walls = opts.walls || ["#F3E5D0"];
    const trim = mat("#FFFFFF"), fl = [], bk = [];
    for (let i = 0; i < n; i++) {
        fl.push(box(W, 0.06, D, floors[i % floors.length], cx[i], -0.03, 0));
        const H = opts.hole && opts.hole.room === i ? opts.hole : null, wm = walls[i % walls.length], bzz = -D / 2 - 0.07;
        if (!H) bk.push([box(W, WALL, 0.14, wm, cx[i], WALL / 2, bzz)]);
        else { const a = H.x - H.w / 2, b = H.x + H.w / 2, x0 = cx[i] - W / 2, x1 = cx[i] + W / 2, y0 = H.y - H.h / 2, y1 = H.y + H.h / 2; bk.push([box(a - x0, WALL, 0.14, wm, (a + x0) / 2, WALL / 2, bzz), box(x1 - b, WALL, 0.14, wm, (x1 + b) / 2, WALL / 2, bzz), box(H.w, y0, 0.14, wm, H.x, y0 / 2, bzz), box(H.w, WALL - y1, 0.14, wm, H.x, (WALL + y1) / 2, bzz)]); }
        box(W, 0.12, 0.05, trim, cx[i], 0.06, -D / 2 + 0.03);
    }
    col("back", X0 - 1, X1 + 1, -D / 2 - 0.4, -D / 2 + 0.12);
    box(0.14, WALL, D, walls[0], X0, WALL / 2, 0);
    box(0.14, WALL, D, walls[(n - 1) % walls.length], X1, WALL / 2, 0);
    const g0 = -0.1, g1 = 1.3;
    for (let i = 1; i < n; i++) {
        const x = cx[i] - W / 2;
        for (const [za, zb] of [[-D / 2, g0], [g1, D / 2]]) {
            box(0.12, WALL, zb - za, walls[(i - 1) % walls.length], x, WALL / 2, (za + zb) / 2);
            col("p" + i + za, x - 0.1, x + 0.1, za, zb);
        }
        box(0.12, 0.3, g1 - g0, trim, x, WALL - 0.15, (g0 + g1) / 2);
    }
    const doorX = cx[Math.min(n - 1, opts.door || 0)] + (opts.doorDx != null ? opts.doorDx : 1.2);
    box(doorX - 0.62 - X0, 0.5, 0.12, trim, (X0 + doorX - 0.62) / 2, 0.25, D / 2);
    box(X1 - doorX - 0.62, 0.5, 0.12, trim, (doorX + 0.62 + X1) / 2, 0.25, D / 2);
    col("f1", X0 - 1, doorX - 0.62, D / 2 - 0.12, D / 2 + 1);
    col("f2", doorX + 0.62, X1 + 1, D / 2 - 0.12, D / 2 + 1);
    const door = kit("Door"); door.position.set(doorX, 0, D / 2); rt.add(door);
    rt.spots.door = { x: doorX, z: D / 2 - 0.8, ry: Math.PI };
    /** A kit piece at (x, z), turned ry, with a collision box cw × cd (0 = walk-through). */
    // (nothing solid in a doorway / inside the front door — interiors/clear.js: slid along the wall, or left out)
    const zones = rt.data.clearZones = doorZones({ xs: cx.slice(1).map(c => c - W / 2), g0, g1, doorX, D });
    const put = (name, x, z, ry = 0, cw = 0, cd = 0, y = 0) => {
        let hw = 0, hd = 0, gone = false;
        if (cw) {
            const sw = Math.abs(Math.cos(ry)) > 0.5; hw = (sw ? cw : cd) / 2; hd = (sw ? cd : cw) / 2;
            const f = fit(zones, x, z, hw, hd, roomLim(x, X0, W, n, D));
            if (f) { x = f.x; z = f.z; } else gone = true;
        }
        const o = kit(name); o.position.set(x, y, z); o.rotation.y = ry; rt.add(o);
        o.traverse(m => { if (m.isMesh) m.castShadow = false; });
        if (gone) o.visible = false;            // (nowhere it fits: not shown, not solid — callers still get an object)
        else if (cw) col(name + x.toFixed(1), x - hw, x + hw, z - hd, z + hd);
        return o;
    };
    /** Room i's back wall / every floor in another color (null = as it is). */
    const look = (i, wall, floor) => { if (wall) for (const o of bk[i]) o.material = mat(wall); if (floor) for (const f of fl) f.material = mat(floor); };
    return { cx, doorX, X0, X1, box, col, put, mat, door, look };      // (door: the front door's leaf — a staged shot from the front may take it out of the picture)
}

/** A cardboard moving box (or a stack of them) — the house is being moved out of / into. */
export function movingBoxes(R, x, z, n = 2, seed = 1) {
    for (let k = 0; k < n; k++) {
        const w = 0.55 + ((seed * 7 + k * 3) % 4) * 0.06, h = 0.4 + ((seed + k) % 3) * 0.06;
        const o = R.box(w, h, w * 0.8, "#C8A165", x + (k % 2) * 0.12, h / 2 + Math.floor(k / 2) * 0.46, z + (k % 2) * 0.08);
        o.rotation.y = ((seed + k) % 5) * 0.21;
    }
    R.col("boxes" + x.toFixed(1), x - 0.4, x + 0.5, z - 0.35, z + 0.45);
}
