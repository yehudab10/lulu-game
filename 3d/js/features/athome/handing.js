// features/athome/handing.js — LULU HANDS THEM OUT (chapter 7, 7.8 A; docs/next/home/cold.md): behind the table, where the wall was, all of Midwood with chairs under its arms, and behind them the real street. GRAY.
import * as THREE from "three";
import * as PP from "../fivemin/people.js";
import { Bag } from "../fivemin/guests.js";
import { hand, TOP, SIDE } from "../fivemin/upstairs.js";
import { crowd, readyCrowd } from "../fivemin/crowd.js";
import { clockman, readyClockman } from "../fivemin/clockman.js";
import { stood, DOWN, BACK } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { WOOD } from "./boardplan.js";
import { nightTown, night } from "./nighthome.js";
const { sin, cos, PI } = Math;
export const need = () => Promise.all([PP.ready("lulu", "nurse", "bubbe"), readyClockman(), readyCrowd()]);
/** how high up the round room is */
export const UP = 38.7;
export function handing(own, { wide, low }) {
    const obj = new THREE.Group(), done = (b, n, to = obj) => { const m = b.done(n); own(m.geometry); m.castShadow = !low; to.add(m); return m; };
    /* the town, turned so that the Parkway is behind the table */ const town = nightTown(own, { low }); { const g = new THREE.Group(); g.add(town.obj); g.rotation.y = -PI / 2; g.position.set(0, -UP, BACK); obj.add(g); town.at(0).house(false); }
    { const b = new Bag(); b.box(26, 0.30, 7.5, "#a9886a", 0, -0.15, BACK + 3.75).box(26, 0.34, 0.16, "#8a5a4e", 0, -0.17, BACK - 0.02).box(26, 0.03, 0.05, "#d8b88a", 0, 0.012, BACK + 0.10); for (const x of [-4.2, 4.2]) b.box(0.22, 3.1, 0.6, "#b98a78", x, 1.55, BACK + 0.30); b.cyl(WOOD, WOOD - 0.02, 0.055, "#b8a48c", 0, TOP - 0.0285, 0, 0, 0, 0, 64).cyl(0.10, 0.16, TOP - 0.05, "#9c8970", 0, TOP / 2, 0, 0, 0, 0, 16); done(b, "Room"); }
    const B = bigBoard({ wide, low, light: true }); B.obj.position.y = TOP; obj.add(B.obj); B.shop(null); B.lit(1); B.update(0);
    // ── who's there
    const who = {}, put = (n, f, x, z, ry, poses, pose) => { const k = f.obj.scale.y, P = {}; for (const [q, how] of Object.entries(poses)) P[q] = { spine: [0.03, 0, 0], chest: [0.03, 0, 0], neck: [0.02, 0, 0], head: [0, 0, 0], ...stood, ...how(k, f) }; f.def = { ...f.def, poses: { ...f.def.poses, ...P } }; f.obj.position.set(x, 0, z); f.obj.rotation.y = ry; obj.add(f.obj); f.pose(pose, 0); who[n] = f; return f; };
    const L = PP.lulu({}); L.wear({ shades: false, bag: false }); put("lulu", L, 0.02, -1.86, 0.62, { gave: k => ({ spine: [0.05, 0, 0], head: [0.06, 0.30, 0.04], L: hand(k, 1, [0.20, 1.02, 0.27], [1, -0.8, -0.3], [-0.2, 0.55, 0.75], [-0.4, 0.8, 0.3], { g: 0.25 }), R: DOWN(k, -1) }) }, "gave").feel("warm");
    const m = clockman(); m.holds(null); put("clockman", m, 0.60, -1.72, -0.30, { ear: (k, p) => { const H = p.at0.head; return { head: [0.04, 0.10, -0.24], R: hand(k, -1, [0.06, 0.95, 0.24], [1, -0.7, -0.2], [-0.6, 0.45, 0.55], [0, 0.6, -0.6], { g: 0.2 }), L: { h: [0.235, H.y + 0.03, H.z + 0.085], e: [1, -0.8, -0.2], f: [-0.15, 0.85, 0.35], p: [-0.9, 0.1, 0.1], g: 0.35 } }; } }, "ear").feel("glad");
    put("nurse", PP.nurse().wear({ mask: false, bag: false }), 1.28, -2.05, -0.55, { waits: k => ({ L: DOWN(k, 1), R: DOWN(k, -1) }) }, "waits"); put("bubbe", PP.bubbe(), -0.72, -2.02, 0.42, { waits: k => ({ L: SIDE(k, 1, 0.07, 0.93, 0.25), R: SIDE(k, -1, 0.07, 0.93, 0.25) }) }, "waits");
    const c = crowd({ n: low ? 14 : 34, area: [-3.4, 3.6, BACK + 0.12, -1.6], cast: [], seed: 23, shadow: false }); obj.add(c.obj); const chairs = []; c.people.forEach((p, i) => { const r = i % 3, x = -3.1 + 6.4 * ((i * 0.618) % 1), near = Math.abs(x - 0.35) < 1.15; c.put(p, x, near ? BACK + 0.18 + 0.12 * r : BACK + 0.25 + 0.42 * r, Math.atan2(0.3 - x, 2.2) * 0.8); c.set(p, { stride: 0, sit: 0, armL: i % 6 === 1 ? 0.7 : 0.1, armR: i % 6 === 1 ? 0.7 : 0.25, pitch: 0.10, yaw: 0, lean: 0, gape: 0 }); if (i % 2) chairs.push(p); });
    { const b = new Bag(); b.box(0.40, 0.03, 0.38, "#ffffff", 0, 0.445, 0).box(0.40, 0.42, 0.03, "#ffffff", 0, 0.70, -0.20); for (const x of [-0.17, 0.17]) for (const z of [-0.16, 0.16]) b.box(0.035, 0.44, 0.035, "#ffffff", x, 0.22, z); const q = b.done("Chair"), I = new THREE.InstancedMesh(own(q.geometry), q.material, chairs.length), H = ["#b07a4a", "#5f8f7f", "#c9a24a", "#8a5a6a", "#d9d2c4", "#6a7f9a", "#a84a3a"], Q = new THREE.Quaternion(); I.frustumCulled = false; chairs.forEach((p, i) => { const up = i % 3 === 0, d = new THREE.Vector3(up ? 0 : 0.36 * p.s, up ? 0.52 * p.s : 0.62 * p.s, up ? 0.40 : -0.04).applyAxisAngle(new THREE.Vector3(0, 1, 0), p.yaw); Q.setFromEuler(new THREE.Euler(0, p.yaw, up ? 0 : -1.45, "YXZ")); I.setMatrixAt(i, new THREE.Matrix4().compose(d.add(new THREE.Vector3(p.x, 0, p.z)), Q, new THREE.Vector3(1, 1, 1))); I.setColorAt(i, new THREE.Color(H[i % 7])); }); obj.add(I); }
    // the shop at his ear, lit
    { const b = new Bag(), g = new THREE.Group(); b.box(0.10, 0.086, 0.08, "#f1e2ba", 0, 0.043, 0).box(0.106, 0.008, 0.086, "#4c8199", 0, 0.090, 0).box(0.06, 0.03, 0.02, "#c9803a", 0, 0.105, 0.02); const l = new Bag().box(0.070, 0.035, 0.002, "#ffd27a", 0, 0.034, 0.041).cyl(0.017, 0.017, 0.004, "#fffaf0", 0, 0.108, 0.032, PI / 2, 0, 0, 16); done(b, "Shop", g); const w = done(l, "ShopLight", g); w.material = own(new THREE.MeshBasicMaterial({ vertexColors: true })); obj.add(g); const v = new THREE.Vector3(); who.shop = g; who.takes = () => { m.obj.updateMatrixWorld(true); m.B.handL.getWorldPosition(v); obj.worldToLocal(v); g.position.set(v.x - 0.01, v.y + 0.03, v.z + 0.05); g.rotation.set(0.15, 0.25, -0.30); }; const p = who.glow = new THREE.PointLight("#ffb765", 0.55, 1.6, 1.6); p.position.set(0, 0.05, 0.12); g.add(p); }
    return { obj, who, c, B, town, update(dt) { for (const n of ["lulu", "clockman", "nurse", "bubbe"]) who[n].update(dt, {}); c.update(dt); who.takes(); } };
}
export async function demo(T_, { wide, low, h }) {
    await need(); const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.05, 3000); night(scene).forEach((l, i) => { l.intensity *= i ? 0.55 : 0.62; }); const H = handing(x => x, { wide, low }); H.town.size(h); scene.add(H.obj); const lamp = new THREE.PointLight("#ffd09a", 9, 9, 1.5); lamp.position.set(0.1, 2.55, -0.55); scene.add(lamp);
    if (!low) { lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.004; } return { scene, camera, H, at() { for (let i = 0; i < 40; i++) H.update(0.03); const P = wide ? [0.98, 1.52, 0.42, 0.30, 1.13, -1.80, 46] : [0.80, 1.62, 0.62, 0.28, 1.13, -1.80, 56]; camera.position.set(P[0], P[1], P[2]); camera.fov = P[6]; camera.updateProjectionMatrix(); camera.lookAt(P[3], P[4], P[5]); } };
}
