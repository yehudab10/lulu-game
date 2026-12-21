// features/wallst/kit.js — the room kit Gelt Street's rooms share (the campus/rooms.js pattern: box-built, baked per group —
// a few draws a room, nearly free on a phone): kit(name, D) the model stub, shell() the floor + walls + a front, sign() a
// drawn board on a wall, crowd() the instanced figures (homes' Rig: ~5 draws a body type, never a Person each).
import * as THREE from "three";
import { models } from "../../models.js";
import { canvasPlane } from "../interiors/fx.js";
import { bakeBoxes, wallTrim } from "../interiors/dress.js";
import { Rig } from "../homes/rig.js";
import { SkinRig, skinnable, skinWorks } from "../homes/skinrig.js";
import { ctx } from "../../core/ctx.js";

/** A room's model stub: the door at the front (z = −D/2), Lulu a step in, facing in. */
export function kit(name, D) {
    if (models[name]) return;
    const g = new THREE.Group(); g.name = name;
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(0, 0, -D / 2 + 0.2); g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(0, 0, -D / 2 + 1.2); g.add(l);
    models[name] = g;
}

/** The shell: a tiled floor, three walls, a front (glass or stone) with the doorway, light strips. → { M, box, cyl, group, col, bake } */
export function shell(rt, { W, D, H, floor = ["#ECE8E1", "#DCD6CC"], wall = "#F6F4F0", side = "#F1EEE9", front = "#DDE3E8", strips = true, frontGlass = true, shine = true, tileM = 1.6, checker = null, dado = true, skirt = true, tone = "#6A4E36" }) {
    const mats = new Map(), groups = new Map();
    let grp = "shell";
    const M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ""); if (!mats.has(k)) mats.set(k, rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o || {})))); return mats.get(k); };
    const keep = (m, c, k) => { if (!k && typeof c === "string") { if (!groups.has(grp)) groups.set(grp, []); groups.get(grp).push(m); } return m; };
    const box = (c, x0, x1, y0, y1, z0, z1, k = false) => {
        const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)), typeof c === "string" ? M(c) : c);
        m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; rt.add(m);
        return keep(m, c, k);
    };
    /** A cylinder (r top, r bottom, y0 … y1) at (x, z) — baked with its group like the boxes. */
    const cyl = (c, x, z, rt0, rb, y0, y1, seg = 16, k = false) => {
        const m = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(rt0, rb, y1 - y0, seg)), typeof c === "string" ? M(c) : c);
        m.position.set(x, (y0 + y1) / 2, z); m.receiveShadow = true; rt.add(m);
        return keep(m, c, k);
    };
    const group = n => { grp = n; };
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const tile = canvasPlane(rt.set, 2, 2, (g, w) => { g.fillStyle = floor[0]; g.fillRect(0, 0, w, w); if (checker) { g.fillStyle = checker; g.fillRect(0, 0, w / 2, w / 2); g.fillRect(w / 2, w / 2, w / 2, w / 2); } g.strokeStyle = floor[1]; g.lineWidth = 3; g.strokeRect(0, 0, w, w); if (shine) { g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(w * 0.08, w * 0.08, w * 0.4, w * 0.4); } }, { px: 128 });
    const ft = tile.mesh.material.map; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(W / tileM, D / tileM);
    box(rt.own(new THREE.MeshStandardMaterial({ color: "#ffffff", map: ft, roughness: 0.45, metalness: 0.04 })), -W / 2, W / 2, -0.06, 0, -D / 2, D / 2, true);
    box(wall, -W / 2, W / 2, 0, H, D / 2, D / 2 + 0.14);
    box(side, -W / 2 - 0.14, -W / 2, 0, H, -D / 2, D / 2);
    box(side, W / 2, W / 2 + 0.14, 0, H, -D / 2, D / 2);
    if (skirt) wallTrim(box, { W, D, H, wall, dado, tone });
    box(front, -W / 2, -1.1, 0, 0.45, -D / 2 - 0.06, -D / 2 + 0.06); box(front, 1.1, W / 2, 0, 0.45, -D / 2 - 0.06, -D / 2 + 0.06);
    if (frontGlass) {
        const glass = rt.own(new THREE.MeshStandardMaterial({ color: "#bfe3f2", roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false }));
        for (const [x0, x1] of [[-W / 2, -1.1], [1.1, W / 2]]) box(glass, x0, x1, 0.45, H - 0.4, -D / 2 - 0.02, -D / 2 + 0.02, true);
        box(front, -W / 2, W / 2, H - 0.4, H, -D / 2 - 0.08, -D / 2 + 0.08);
    } else {
        box(side, -W / 2, -1.1, 0.45, H, -D / 2 - 0.06, -D / 2 + 0.06); box(side, 1.1, W / 2, 0.45, H, -D / 2 - 0.06, -D / 2 + 0.06); box(side, -1.1, 1.1, 2.6, H, -D / 2 - 0.06, -D / 2 + 0.06);
    }
    col("back", -W, W, D / 2 - 0.1, D / 2 + 0.5); col("f1", -W, -1.1, -D / 2 - 1, -D / 2 + 0.12); col("f2", 1.1, W, -D / 2 - 1, -D / 2 + 0.12);
    if (strips) { const strip = M("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.9, roughness: 1 }); for (let x = -W / 2 + 2.5; x < W / 2 - 1; x += 3.2) box(strip, x - 0.08, x + 0.08, H - 0.08, H - 0.02, -D / 2 + 0.6, D / 2 - 0.6, true); }
    const bake = () => { for (const [name, list] of groups) bakeBoxes(rt, list, name === "shell"); };
    return { M, box, cyl, group, col, bake };
}
/** A drawn sign (canvas) on a wall. → canvasPlane's { mesh, g, canvas, redraw? } */
export function sign(rt, w, h, x, y, z, ry, draw, lit = true, px = 512) {
    const p = canvasPlane(rt.set, w, h, draw, { px, lit });
    p.mesh.position.set(x, y, z); p.mesh.rotation.y = ry; rt.add(p.mesh);
    return p;
}
/** Redraw a sign made by sign() with a new draw fn. */
export function redraw(p, draw) {
    const c = p.canvas || (p.mesh.material.map && p.mesh.material.map.image);
    if (!c) return;
    const g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height);
    p.mesh.material.map.needsUpdate = true;
}
const PERSON = ["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"];
/** The instanced figures for a room: { man, woman } of `max` each — homes' skinned crowd (ONE draw a body type, + its thin far
 *  figure past ~13 m: skinrig.js › thinSkin) where this device can run it, else homes' Rig (~5 draws a type). */
export function crowd(rt, max, name) {
    const out = {};
    let skin = false;
    try { skin = skinWorks(ctx.renderer, rt.set.camera); } catch (e) { skin = false; }
    for (const [k, key] of [["man", "npcMan"], ["woman", "npcWoman"]]) {
        if (!models[key]) continue;
        let R = null;
        if (skin && skinnable(models[key])) { try { R = new SkinRig(models[key], max, { name: name + "-" + k, far: true }); } catch (e) { R = null; } }
        if (!R) R = new Rig(models[key], PERSON, max, { name: name + "-" + k });
        rt.add(R.group); out[k] = R;
    }
    return out;
}
export const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _dp = new THREE.Vector3();
export const q3 = (x, y, z) => _q.setFromEuler(_e.set(x, y, z, "XYZ"));
/** Pose one standing figure at (x, z) facing ry; arms up by `wave` (0 … 1, waving at `t`); `far`: the thin far figure. */
export function standPose(R, owner, colors, x, z, ry, wave, t, walk = 0, far = false, y = 0.02) {
    const sw = walk ? Math.sin(t * 7) * 0.5 * walk : 0;
    const wl = wave ? -2.4 * wave + Math.sin(t * 9) * 0.5 * wave : sw, wr = wave ? -1.6 * wave + Math.sin(t * 11 + 1) * 0.7 * wave : -sw;
    if (R.skinned) {
        const i = R.add(owner, colors, far);
        if (i < 0) return -1;
        _m.compose(_v.set(x, y, z), q3(0, ry, 0), _s.set(1, 1, 1));
        R.posePerson(i, _m, { armL: wl, armLz: wave ? 0.2 : 0, armR: wr, armRz: wave ? -0.2 : 0, legL: walk ? -sw : 0, legR: walk ? sw : 0, bodyX: 0 });
        return i;
    }
    const i = R.add(owner, colors);
    if (i < 0) return -1;
    _m.compose(_v.set(x, y, z), q3(0, ry, 0), _s.set(1, 1, 1));
    R.pose(i, "Body", _m, q3(0, 0, 0), _dp.set(0, 0, 0));
    R.pose(i, "Arm_L", _m, q3(wl, 0, wave ? 0.3 : 0)); R.pose(i, "Arm_R", _m, q3(wr, 0, wave ? -0.3 : 0));
    R.pose(i, "Leg_L", _m, q3(walk ? -sw : 0, 0, 0)); R.pose(i, "Leg_R", _m, q3(walk ? sw : 0, 0, 0));
    if (R.parts._rest) R.pose(i, "_rest", _m);
    return i;
}
