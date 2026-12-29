// features/fivemin/tower.js — THE INSIDE OF THE LIGHTHOUSE (state "smTower", a set of its own): the stairs round and round, an open door on the way with a small neat room, the
// lamp room in the wind, and THE BULB: it's heavy and it sticks. Push, then left. Nothing on the screen says so; what she tries is what she sees.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import { shared } from "../../core/save.js";
import { models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import * as P from "./props.js";
import * as talk from "./talk.js";
import { facts } from "./state.js";
import { DO } from "./lines.js";
import { fade } from "./stage.js";

const TAU = Math.PI * 2, TURNS = 4.25, RISE = 4.6, HGT = TURNS * RISE, R = 1.72, WALL = 3.0, U = TURNS * TAU * R, UD = U * 0.56, TOP = HGT, AEND = (TURNS % 1) * TAU, HOLE = 2.4;      // (HOLE: the stairs come up through the lamp room's floor there)
/** The bulb: how long the push takes, how slowly it lets go, how long a full turn to the left takes (s), how many wrong tries before somebody calls. */
export const BULB = { push: 0.32, give: 0.9, hold: 0.24, turn: 1.7, back: 0.16, tries: 3, idle: 26 };
let T = null, W = null;
export const tower = { get on() { return !!T; }, get st() { return T; }, stairs: U, door: UD };
const ang = u => u / R, yAt = u => Math.max(0, Math.min(1, u / U)) * HGT, dirOf = a => Math.atan2(-Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turnTo = (o, y, k) => { let d = y - o.rotation.y; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; o.rotation.y += d * Math.min(1, k); };

function build() {
    const set = makeSet({ light: "night", sky: "#0a1020", fov: 62 }), own = m => { m.traverse && m.traverse(o => { if (o.isMesh) { set.own(o.geometry, o.material); } }); return m; }, add = m => { own(m); set.add(m); return m; };
    set.hemi.intensity = 0.55; set.sun.intensity = 0.12; set.keyLevel = 0.35;
    const lime = P.M("#cfc6b2", { side: THREE.BackSide, roughness: 0.95 }), ad = ang(UD), yd = yAt(UD), gap = 0.62;
    // (three's cylinder starts its angle at +z and turns the other way: theta = π/2 − a)
    const wall = (y0, y1, g) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(WALL, WALL, y1 - y0, 48, 1, true, g ? Math.PI / 2 - ad + g / 2 : 0, g ? TAU - g : TAU), lime); c.position.y = (y0 + y1) / 2; c.receiveShadow = true; add(c); };
    wall(-0.2, yd - 0.02); wall(yd - 0.02, yd + 2.2, gap); wall(yd + 2.2, TOP - 0.05);
    add(P.cyl(0.36, 0.36, HGT + 0.2, "#8d8576", 0, HGT / 2, 0)); const fl = P.cyl(WALL, WALL, 0.1, "#6f675a", 0, -0.05, 0, 40); add(fl);
    { const n = Math.round(TURNS * 19), g = new THREE.BoxGeometry(2.62, 0.07, 0.66), st = new THREE.InstancedMesh(g, P.M("#5b5f66", { roughness: 0.8 }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TURNS * TAU, y = i / n * HGT + 0.02; st.setMatrixAt(i, m.compose(v.set(Math.cos(a) * 1.65, y, Math.sin(a) * 1.65), q.setFromAxisAngle(up, -a), one)); } st.receiveShadow = true; st.frustumCulled = false; add(st);
        const pts = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * TURNS * TAU; pts.push(new THREE.Vector3(Math.cos(a) * 2.86, i / 120 * HGT + 0.95, Math.sin(a) * 2.86)); } add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.03, 6), P.M("#c98a2e", { metalness: 0.4, roughness: 0.4 }))); }
    for (const k of [0.12, 0.33, 0.8]) { const a = ang(U * k) + 1.2, y = yAt(U * k) + 3; const w = P.box(0.06, 1.0, 0.6, new THREE.MeshBasicMaterial({ color: "#31415f" }), Math.cos(a) * 2.95, y, Math.sin(a) * 2.95); w.rotation.y = -a; w.castShadow = false; add(w); }
    // ── her room ──
    const room = new THREE.Group(); room.rotation.y = Math.PI / 2 - ad; room.position.set(Math.cos(ad) * (WALL - 0.05), yd, Math.sin(ad) * (WALL - 0.05)); add(room);
    const rb = (...a) => { const o = P.box(...a); o.receiveShadow = true; room.add(o); return o; }, plaster = "#d9c9a8";
    rb(3.8, 0.1, 3.5, "#8a6242", 0, -0.05, 1.8); rb(3.8, 0.1, 3.5, "#cbbd9f", 0, 2.45, 1.8); rb(0.1, 2.5, 3.5, plaster, -1.9, 1.2, 1.8); rb(0.1, 2.5, 3.5, plaster, 1.9, 1.2, 1.8); rb(3.8, 2.5, 0.1, plaster, 0, 1.2, 3.5); for (const s of [-1, 1]) rb(1.05, 2.5, 0.12, plaster, s * 1.42, 1.2, 0.1);
    rb(0.95, 0.42, 1.95, "#7a5636", -1.36, 0.21, 2.4); rb(0.97, 0.16, 1.9, "#9fb7b0", -1.36, 0.5, 2.4); rb(0.7, 0.13, 0.36, "#f3ecdc", -1.36, 0.62, 3.15);                                    // the bed, made
    rb(0.75, 0.05, 0.6, "#8a5a34", -0.35, 0.74, 3.05); for (const [x, z] of [[-0.66, 2.8], [-0.04, 2.8], [-0.66, 3.3], [-0.04, 3.3]]) rb(0.05, 0.74, 0.05, "#6b4426", x, 0.37, z); rb(0.42, 0.45, 0.4, "#7a4b2a", -0.35, 0.23, 2.45);
    const tea = P.cyl(0.05, 0.042, 0.14, new THREE.MeshStandardMaterial({ color: "#b5561d", roughness: 0.15, transparent: true, opacity: 0.85 }), -0.3, 0.84, 2.95, 14); room.add(tea, P.cyl(0.08, 0.08, 0.012, "#f3ecdc", -0.3, 0.772, 2.95, 18));
    const steam = []; for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.2, depthWrite: false })); s.userData.k = i / 4; room.add(s); steam.push(s); }
    { const b = rb(0.42, 0.04, 1.35, "#c9d4dc", 1.05, 0.88, 2.35); b.name = "ironing"; for (const s of [-1, 1]) { const l = rb(0.04, 1.05, 0.04, "#8a8f96", 1.05, 0.44, 2.35 + s * 0.02); l.rotation.x = s * 0.72; } rb(0.13, 0.1, 0.24, "#33383f", 1.05, 0.95, 2.05); rb(0.05, 0.05, 0.16, "#a3342c", 1.05, 1.04, 2.05); rb(0.5, 0.02, 0.55, "#fdfaf0", 1.05, 0.91, 2.6); }
    rb(0.75, 1.05, 0.75, "#a5814f", 1.46, 0.53, 3.05); for (const y of [0.12, 0.5, 0.9]) rb(0.78, 0.05, 0.78, "#7d5e36", 1.46, y, 3.05); rb(0.3, 0.16, 0.02, "#efe6cf", 1.46, 0.72, 2.66);                       // the crate, half behind it
    rb(0.5, 0.06, 0.04, "#6b4426", 1.2, 1.75, 0.2); for (const x of [1.05, 1.35]) rb(0.03, 0.09, 0.09, "#c9a24a", x, 1.7, 0.26); rb(0.9, 0.75, 0.04, new THREE.MeshBasicMaterial({ color: "#1c2a48" }), 0.4, 1.55, 3.44);
    const lampR = P.cyl(0.05, 0.08, 0.2, new THREE.MeshBasicMaterial({ color: "#ffdf9a" }), -0.55, 0.88, 3.15, 12); room.add(lampR); const pl = new THREE.PointLight("#ffb765", 9, 9, 1.6); pl.position.set(-0.4, 1.35, 2.7); room.add(pl);
    // ── the lamp room ──
    const top = new THREE.Group(); top.position.y = TOP; add(top); for (const [r0, r1, a0, al] of [[0, 0.96, 0, TAU], [0.95, WALL, HOLE - AEND, TAU - HOLE]]) { const f = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 44, 1, a0, al), P.M("#6a6f76", { side: THREE.DoubleSide })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; top.add(f); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const p = P.box(0.07, 2.7, 0.07, "#22262c", Math.cos(a) * WALL, 1.35, Math.sin(a) * WALL); top.add(p); } for (const y of [0.05, 0.75, 2.7]) { const t = new THREE.Mesh(new THREE.TorusGeometry(WALL, 0.045, 6, 48), P.M("#22262c")); t.rotation.x = Math.PI / 2; t.position.y = y; top.add(t); }
    { const low = new THREE.Mesh(new THREE.CylinderGeometry(WALL, WALL, 0.72, 48, 1, true), P.M("#a8332a", { side: THREE.DoubleSide })); low.position.y = 0.36; top.add(low); const cone = new THREE.Mesh(new THREE.ConeGeometry(WALL + 0.1, 1.6, 24, 1, true), P.M("#5b1f1a", { side: THREE.DoubleSide })); cone.position.y = 3.5; top.add(cone); }
    const ped = new THREE.Group(); ped.add(P.cyl(0.42, 0.55, 0.5, "#3a4048", 0, 0.25, 0), P.cyl(0.3, 0.3, 0.12, "#b98d3e", 0, 0.55, 0)); top.add(ped); const old = P.bulb(true); old.position.y = 0.42; old.scale.setScalar(0.92); top.add(old); const fresh = P.bulb(false); fresh.scale.setScalar(0.92); fresh.position.set(-1.75, 0, -1.2); top.add(fresh);
    const lever = new THREE.Group(); lever.add(P.box(0.24, 0.36, 0.1, "#3a4048")); const arm = P.cyl(0.025, 0.025, 0.36, "#c8372f", 0, 0.12, 0.12, 8); arm.rotation.x = -0.9; arm.name = "arm"; lever.add(arm); lever.position.set(0.62, 0.62, 0.62); lever.rotation.y = Math.PI / 4; lever.add(P.box(0.07, 0.62, 0.07, "#3a4048", 0, -0.32, 0)); top.add(lever);
    const lt = new THREE.PointLight("#9fb4ff", 5, 9, 1.4); lt.position.set(1.4, 2.4, -1); top.add(lt); const warm = new THREE.PointLight("#ffc98a", 7, 6, 1.6); warm.position.set(0, 2.5, 1.8); top.add(warm);
    { const n = 260, a = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const q = Math.random() * TAU, r = WALL + 0.3 + Math.random() * 5, y = TOP - 2 + Math.random() * 7, x = Math.cos(q) * r, z = Math.sin(q) * r; a.set([x, y, z, x + 0.12, y - 0.55, z + 0.05], i * 6); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#9db4d8", transparent: true, opacity: 0.4 })); l.frustumCulled = false; set.own(g, l.material); set.add(l); set.rain = l; }
    const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 20, 12), new THREE.MeshBasicMaterial({ color: "#101a31", side: THREE.BackSide, fog: false })); sky.position.y = TOP; add(sky); const sea = new THREE.Mesh(new THREE.CircleGeometry(58, 32), new THREE.MeshBasicMaterial({ color: "#060b17" })); sea.rotation.x = -Math.PI / 2; sea.position.y = TOP - 21; add(sea);
    // her flashlight
    const spot = new THREE.SpotLight("#fff1cf", 34, 15, 0.62, 0.6, 1.3); spot.target.position.set(0, 0, 1); set.add(spot, spot.target);
    return { set, room, steam, top, old, fresh, arm, spot, sky, rainY: 0, ped };
}
function person() { const s = shared.get(), k = s.luluHairStyle && models["luluPerson_" + s.luluHairStyle] ? "luluPerson_" + s.luluHairStyle : "luluPerson"; return spawnPerson(k, { colors: s.luluHair ? { Hair: s.luluHair } : null }); }

/** at: "foot" (the bottom step) · a number 0…1 of the climb · "top" */
export function enterTower(at, world) {
    W = world; H.prompt(""); A.sfxCarDoor("shut"); const f = facts(); T = Object.assign(build(), { u: at === "top" ? U : typeof at === "number" ? at * U : 0.35, where: at === "top" ? "top" : "stairs", p: new THREE.Vector3(), lx: 0, lz: 0, spd: 0, cam: new THREE.Vector3(), look: new THREE.Vector3(), snap: true, near: null, t: 0, flash: 9, step: 0, oldOut: !!f.oldOut, hands: null });
    T.lulu = person(); T.lulu.obj.rotation.order = "YXZ"; T.set.add(T.lulu.obj); T.set.camera.near = 0.08; if (T.oldOut) shelve(); if (T.where === "top") topAt(ang(U)); setState("smTower");
}
const shelve = () => { T.old.position.set(0.8, 0.3, -2.15); T.old.rotation.set(0, 0, 1.35); };
const topAt = a => { T.where = "top"; T.lx = Math.cos(a) * R; T.lz = Math.sin(a) * R; };

registerState("smTower", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!T) return; T.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { T.lbl = l.textContent; l.textContent = "WALK"; } A.updateEngine(0, 0, 0, 0, false, false); T.set.show(); },
    exit() { if (!T) return; input.stick2d = T.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && T.lbl) l.textContent = T.lbl; H.prompt(""); const t = T; T = null; t.set.dispose(); ctx.view = null; },
    update(dt, Pr) { if (T) tick(dt, Pr); },
});
addTouchButton({ id: "smUse", emoji: "✋", label: "USE", action: "interact", visible: () => !!(T && (T.near || T.hands === "wrestle")) });

const wish = () => { const x = input.moveX || 0, y = -(input.moveY || 0), n = Math.hypot(x, y); return n < 0.15 ? [0, 0, 0] : [x / Math.max(1, n), y / Math.max(1, n), Math.min(1, n)]; };
function offHole() { const r = Math.hypot(T.lx, T.lz); let q = (Math.atan2(T.lz, T.lx) - AEND) % TAU; if (q < 0) q += TAU; const lim = TAU - HOLE - 0.1; if (q <= lim) return; q = q - lim < TAU - q ? lim : 0; T.lx = Math.cos(q + AEND) * r; T.lz = Math.sin(q + AEND) * r; }
function walkFree(dt, max, fence, ry = 0) {          // where the lens looks is "up" on the stick
    const [x, y, n] = wish(), c = T.set.camera, dx = T.look.x - T.cam.x, dz = T.look.z - T.cam.z, l = Math.hypot(dx, dz) || 1, fx = dx / l, fz = dz / l, wx = fx * y - fz * x, wz = fz * y + fx * x; T.spd += ((n ? max * n : 0) - T.spd) * Math.min(1, dt * 9); if (n) { T.hx = wx / (Math.hypot(wx, wz) || 1); T.hz = wz / (Math.hypot(wx, wz) || 1); turnTo(T.lulu.obj, Math.atan2(T.hx, T.hz) + ry, dt * 10); }
    if (T.spd > 0.02) { T.lx += (T.hx || 0) * T.spd * dt; T.lz += (T.hz || 0) * T.spd * dt; } fence();
}
function tick(dt, Pr) {
    T.t += dt; const o = T.lulu.obj, S = T.set, cam = S.camera, tall = cam.aspect < 1; let hot = null; const use = !!(Pr.interact || Pr.confirm);
    // outside: rain, thunder
    S.rain.position.y = -((T.t * 9) % 2.4); T.steam.forEach(s => { const k = (T.t * 0.35 + s.userData.k) % 1; s.position.set(-0.3 + Math.sin(k * 7 + s.userData.k * 9) * 0.03, 0.94 + k * 0.34, 2.95); s.material.opacity = 0.24 * Math.sin(k * Math.PI); s.scale.setScalar(0.6 + k * 1.3); });
    if ((T.flash -= dt) < 0) { T.flash = 8 + Math.random() * 13; T.bolt = 0.45; noise(2.2, 0.12, 130, 0.5 + Math.random()); } if (T.bolt > 0) T.bolt -= dt; T.sky.material.color.set(T.bolt > 0 && Math.sin(T.t * 60) > -0.4 ? "#7f93c8" : "#101a31"); S.hemi.intensity = T.bolt > 0 && T.where === "top" ? 1.6 : 0.55;
    if (T.where === "stairs") {
        const a = ang(T.u), [x, y, n] = wish(), up = Math.abs(y) > 0.25 ? Math.sign(y) : n > 0.5 && Math.abs(x) > 0.8 ? 1 : 0; T.spd += (up * 3.1 * n - T.spd) * Math.min(1, dt * 8); T.u = clamp(T.u + T.spd * dt, 0.2, U); const na = ang(T.u);
        o.position.set(Math.cos(na) * R, yAt(T.u) + 0.05, Math.sin(na) * R); turnTo(o, dirOf(na) + (T.spd < -0.05 ? Math.PI : 0), dt * 9); T.lulu.update(dt, { walk: Math.abs(T.spd) });
        T.step -= Math.abs(T.spd) * dt; if (T.step < 0) { T.step = 0.72; tone(150 + Math.random() * 30, 0.07, "triangle", 0.05, 90); noise(0.05, 0.03, 700); }
        const ca = na - (tall ? 1.02 : 1.12), cy = o.position.y + 1.12; lens(Math.cos(ca) * 2.42, cy, Math.sin(ca) * 2.42, Math.cos(na + 0.5) * 1.6, o.position.y + 1.25, Math.sin(na + 0.5) * 1.6, tall ? 82 : 66, dt, 7);
        if (Math.abs(T.u - UD) < 1.15) hot = [DO.look, () => { T.where = "room"; T.lx = 0; T.lz = 0.75; T.snap = false; T.spd = 0; }];
        if (T.u >= U - 0.02) topAt(na);
    } else if (T.where === "room") {
        toWorld(T.room, T.cam, T.look); walkFree(dt, 1.7, () => { T.lx = clamp(T.lx, -0.78, 1.55); if (T.lz < 0.9) T.lx = clamp(T.lx, -0.55, 0.55); T.lz = Math.min(T.lz, 2.9); if (T.lx > 0.62) T.lz = Math.min(T.lz, 1.45); if (T.lx < 0.15 && T.lz > 2.05) T.lz = 2.05; }, T.room.rotation.y); fromWorld();
        o.position.copy(T.room.localToWorld(_q.set(T.lx, 0, T.lz))); T.lulu.update(dt, { walk: T.spd });
        const c = T.room.localToWorld(new THREE.Vector3(tall ? 0.1 : 0.25, 1.95, 0.32)), l = T.room.localToWorld(new THREE.Vector3(T.lx * 0.55 + 0.12, 0.85, 2.5)); lens(c.x, c.y, c.z, l.x, l.y, l.z, tall ? 86 : 74, dt, 5); o.visible = T.lz > 0.95;
        const dT = Math.hypot(T.lx + 0.3, T.lz - 2.4), dC = Math.hypot(T.lx - 1.2, T.lz - 1.9);
        if (dT < 0.75 && !T.tea) hot = [DO.glass, () => { T.tea = 1; T.lulu.act("reach"); talk.say("hello"); }]; else if (dC < 0.95 && !T.crate) hot = [DO.crate, () => { T.crate = 1; facts().crate = 1; T.lulu.act("look"); talk.say("crate"); }];
        if (T.lz < 0.55) { T.where = "stairs"; T.u = UD + 0.1; T.spd = 0; o.visible = true; }
    } else {
        if (!T.hands) {
            walkFree(dt, T.carry ? 0.95 : 2.3, () => { const r = Math.hypot(T.lx, T.lz) || 1, k = clamp(r, T.carry ? 1.0 : 1.05, 2.45) / r; T.lx *= k; T.lz *= k; offHole(); }); o.position.set(T.lx, TOP + 0.03, T.lz); T.lulu.update(dt, { walk: T.spd, point: !!T.carry });
            const a = Math.atan2(T.lz, T.lx), back = tall ? 2.72 : 2.8; if (T.ca == null) T.ca = a; let d = a - T.ca; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; T.ca += d * Math.min(1, dt * 1.6); lens(Math.cos(T.ca + 0.42) * back, TOP + 1.95, Math.sin(T.ca + 0.42) * back, Math.cos(a) * 0.35, TOP + 0.95, Math.sin(a) * 0.35, tall ? 82 : 70, dt, 4);
            const dn = Math.hypot(T.lx - T.fresh.position.x, T.lz - T.fresh.position.z), r = Math.hypot(T.lx, T.lz);
            if (!T.oldOut && r < 1.75) hot = [DO.old, () => { takeOld(); }]; else if (T.oldOut && !T.carry && !T.seated && dn < 1.3) hot = [DO.fresh, () => { T.carry = true; T.lulu.act("take"); rumble(0.6, 0.4, 260, true); noise(0.25, 0.05, 260); }];
            else if (T.seated && !T.done2) hot = null;
            if (T.carry) { const h = o.rotation.y, sw = Math.sin(T.t * 3.1) * 0.06 * (0.4 + T.spd); T.fresh.position.set(T.lx + Math.sin(h) * 0.55, 0.16 + Math.abs(Math.sin(T.t * 4)) * 0.03 * T.spd, T.lz + Math.cos(h) * 0.55); T.fresh.rotation.set(0.06, h, sw); if (Math.hypot(T.fresh.position.x, T.fresh.position.z) < 0.75) seat(); }
        } else if (T.hands === "old") { T.ht += dt; const k = clamp(T.ht / 1.5, 0, 1), k2 = clamp((T.ht - 1.5) / 1.1, 0, 1), e = k2 * k2 * (3 - 2 * k2); T.old.rotation.y = k * 7; T.old.position.set(e * 0.8, 0.42 + k * 0.12 + Math.sin(e * Math.PI) * 0.7 - e * 0.24, -e * 2.15); T.old.rotation.z = e * 1.35; T.lulu.update(dt, { point: true }); close(dt, tall); if (k2 >= 1) { T.oldOut = true; facts().oldOut = 1; T.hands = null; shelve(); noise(0.12, 0.07, 500); } }
        else if (T.hands === "wrestle") { wrestle(dt); close(dt, tall); }
        else if (T.hands === "lever") { T.ht += dt; T.lulu.update(dt, {}); close(dt, tall); if (T.ht > 1.9) hot = [DO.lever, () => { T.hands = "on"; T.ht = 0; T.lulu.act("reach"); tone(90, 0.12, "square", 0.1, 60); rumble(0.5, 0.5, 160, true); }]; }
        else if (T.hands === "on") { T.ht += dt; T.arm.rotation.x = -0.9 + clamp(T.ht / 0.18, 0, 1) * 1.7; T.lulu.update(dt, {}); close(dt, tall); const g = T.fresh.getObjectByName("glass"), k = clamp((T.ht - 0.35) / 0.8, 0, 1); g.material.emissive.set("#fff3cf"); g.material.emissiveIntensity = k * 3.2; g.material.opacity = 0.5 + k * 0.5; S.hemi.intensity = 0.55 + k * 4; if (T.ht > 0.35 && !T.hum) { T.hum = 1; tone(58, 1.6, "sine", 0.16, 116); fade(1, 0.95, "#fffaf0"); } if (T.ht > 1.6) return leave(); }
    }
    // the flashlight: from her, the way she looks
    { const h = o.rotation.y; T.spot.position.set(o.position.x + Math.sin(h) * 0.2, o.position.y + 1.25, o.position.z + Math.cos(h) * 0.2); T.spot.target.position.set(o.position.x + Math.sin(h) * 4, o.position.y + (T.where === "stairs" ? 2.0 : 0.7), o.position.z + Math.cos(h) * 4); T.spot.intensity = T.where === "room" || T.hands ? 6 : 34; }
    T.near = hot; H.prompt(hot && !ctx.paused ? `${glyph("interact")} ${hot[0]}` : T.hands === "wrestle" && T.st.none > 5 ? glyph("move") : ""); if (hot && use) { T.near = null; H.prompt(""); hot[1](); }
}
const _w = new THREE.Vector3(), _q = new THREE.Vector3();
const toWorld = (room, c, l) => { const r = room.rotation.y, dx = l.x - c.x, dz = l.z - c.z; T.keep = [c.x, c.z, l.x, l.z]; const x = dx * Math.cos(r) - dz * Math.sin(r), z = dx * Math.sin(r) + dz * Math.cos(r); c.x = 0; c.z = 0; l.x = x; l.z = z; };      // (her steps in the room's own metres)
const fromWorld = () => { [T.cam.x, T.cam.z, T.look.x, T.look.z] = T.keep; };
function lens(x, y, z, lx, ly, lz, fov, dt, rate) { const k = T.snap ? 1 : Math.min(1, dt * rate), c = T.set.camera; T.cam.lerp(_w.set(x, y, z), k); T.look.lerp(_w.set(lx, ly, lz), k); T.snap = false; c.position.copy(T.cam); c.lookAt(T.look); c.fov += (fov - c.fov) * k; c.updateProjectionMatrix(); }
/** At the lamp: her on one side of it, the lens on the other, both hands in the picture. */
function close(dt, tall) { const o = T.lulu.obj; o.position.lerp(_w.set(0.62, TOP + 0.03, -0.62), Math.min(1, dt * 6)); turnTo(o, Math.atan2(-0.62, 0.62), dt * 8); T.lx = o.position.x; T.lz = o.position.z; lens(tall ? -0.9 : -0.75, TOP + 1.75, tall ? 2.25 : 1.95, 0.12, TOP + (tall ? 1.05 : 1.0), -0.12, tall ? 70 : 58, dt, 4); }
function takeOld() { T.hands = "old"; T.ht = 0; T.spd = 0; H.prompt(""); for (let i = 0; i < 4; i++) tone(500 + i * 60, 0.12, "sawtooth", 0.02, 380, i * 0.36); }
function seat() { T.carry = false; T.seated = true; T.hands = "wrestle"; T.spd = 0; T.fresh.position.set(0, 0.62, 0); T.fresh.rotation.set(0, 0, 0); T.st = { depth: 0, turn: 0, pushT: 0, tries: 0, bad: 0, counted: false, t: 0, none: 0, called: 0, callT: 0, jig: 0, sq: 0 }; noise(0.16, 0.1, 300); tone(120, 0.2, "triangle", 0.12, 70); rumble(0.7, 0.5, 220, true); }
/** PUSH, THEN LEFT. The stick is her arms: up (away from her) leans on it, left / right turns it. ✋ held leans, too. */
function wrestle(dt) {
    const s = T.st, x = input.moveX || 0, y = -(input.moveY || 0), B = BULB, push = y > 0.5 || !!input.interactHeld, g = T.fresh, easy = s.t > 95; s.t += dt; s.callT -= dt; s.sq -= dt; s.none = Math.abs(x) + Math.abs(y) > 0.3 || push ? 0 : s.none + dt;
    if (push) { s.pushT += dt; if (s.pushT > B.push * 0.4) { const was = s.depth; s.depth = Math.min(1, s.depth + dt / B.push); if (was < 1 && s.depth >= 1) { tone(95, 0.14, "triangle", 0.16, 60); noise(0.08, 0.09, 240); rumble(0.8, 0.3, 130, true); } } } else { s.pushT = 0; s.depth = Math.max(0, s.depth - dt * (x < -0.35 && s.turn > 0 ? B.hold : B.give)); }
    const trying = Math.abs(x) > 0.42; let jig = 0;
    if (trying && x < 0 && (s.depth > 0.4 || easy)) {
        s.turn = Math.min(1, s.turn + dt / B.turn * (0.75 + 0.5 * Math.abs(Math.sin(s.t * 7)))); if (s.sq < 0) { s.sq = 0.2; tone(240 + s.turn * 260, 0.16, "sawtooth", 0.025, 200 + s.turn * 260); rumble(0.25, 0.45, 90); }
    } else {
        if (trying) { jig = Math.sin(s.t * 26) * 0.045 * Math.sign(x); s.bad += dt; if (s.sq < 0) { s.sq = 0.3; tone(820, 0.1, "square", 0.018, 700); rumble(0.1, 0.4, 70); } if (s.bad > 0.55 && !s.counted) { s.counted = true; s.tries++; } } else { s.bad = 0; s.counted = false; }
        s.turn = Math.max(0, s.turn - dt * B.back);
    }
    s.jig += (jig - s.jig) * Math.min(1, dt * 22); g.position.y = 0.62 - s.depth * 0.17 - s.turn * 0.05; g.rotation.y = s.turn * 2.6 + s.jig; g.rotation.z = -x * 0.05 * (1 - s.depth); g.rotation.x = y * 0.04 * (1 - s.depth);
    const o = T.lulu.obj; o.rotation.x = 0.1 + s.depth * 0.16; T.lulu.update(dt, { point: true }); T.wob = x;
    if ((s.tries >= B.tries || s.t > B.idle) && s.callT <= 0 && s.turn < 0.2) { s.callT = 14; s.called++; s.tries = 0; s.t = Math.max(s.t, B.idle); talk.say("push"); }
    if (s.turn >= 1) { T.hands = "lever"; T.ht = 0; o.rotation.x = 0; s.depth = 1; g.position.y = 0.4; g.rotation.set(0, 2.6, 0); tone(1100, 0.05, "square", 0.09, 800); tone(210, 0.2, "triangle", 0.14, 120, 0.02); rumble(1, 0.6, 180, true); T.clicked = true; }
}
/** Out: she stands at the foot of the tower, and it's bright. */
function leave() { const w = W; T.hands = "gone"; w.lit = true; facts().lit = 1; setState("footRun", { resume: "smTower" }); const f = ctx.foot; if (f && f.pos && w.doorAt) { f.pos.set(w.doorAt.x, 0.05, w.doorAt.z); if (f.obj) f.obj.position.copy(f.pos); } fade(0, 1.6, "#fffaf0"); }
