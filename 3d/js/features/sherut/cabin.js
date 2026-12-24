// features/sherut/cabin.js — 🚐 INSIDE THE SHERUT (roadmap 110): ten seats, the people of the line, the road really going by (outside.js), and
// what happens on the way: the fares hand to hand and the change, people who disagree and ask HER, a gag out of the window, a nap whenever.
// 1 unit = 1 m · +z = the way it goes · the driver sits left (+x), the door is on the right (−x) · she's by the left window in the middle row.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { defineInterior } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { handOver } from "../../core/handover.js";
import { tone } from "../interiors/fx.js";
import { kit } from "../abroad/kit.js";
import { Parts, mats } from "../jerusalem/geo.js";
import { input } from "../../input.js";
import * as H from "../../hud.js";
import { Outside } from "./outside.js";
import { minibus } from "./model.js";
import { shutEyes } from "./nap.js";
import { ROOM, FARE, RIDE, DRIVER, PEOPLE, L, GAGS } from "./data.js";
import { SCENES } from "./scenes.js";

export const S = store("sherut", { n: 0, naps: 0, mem: {}, like: {}, seen: {} });
/** The ride she's on: { key, seed, from, to, name, lands, time, pay, t0, tenth, landed(): the far end is up, off(): she's there }. */
export const R = { cur: null, rt: null, force: {}, log: [] };
SHARED[ROOM] = () => (R.cur ? R.cur.key : null);
/** Shabbos or Yom Tov, by Israel's clock: nobody drives and nothing is paid (the coordinator, 2026-12-24). */
export function rest() { if (R.force.rest != null) return R.force.rest; const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return !!(ctx.il && ctx.il.shabbosIL && ctx.il.shabbosIL()) || !!(d && d.yomtov); }
const pick = a => a[Math.floor(Math.random() * a.length)], STOP = { nap: true };
const h01 = key => { let h = 2166136261; for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; };

// ── who rides: by the ride's seed (two friends in one van see the same people), chosen so there is something to argue about ──
export function castOf(seed, tenth = null, lands = []) {
    const order = SCENES.filter(s => !s.land || s.land.some(l => lands.includes(l))).map((s, i) => [h01(seed + ":" + i), s]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const ids = tenth ? [tenth] : [], scenes = [], MAX = 6;
    if (tenth) { const s = order.find(q => q.who.includes(tenth)); if (s) { scenes.push(s.id); for (const w of s.who) if (!ids.includes(w)) ids.push(w); } }
    for (const s of order) { if (scenes.includes(s.id)) continue; const add = s.who.filter(w => !ids.includes(w)); if (ids.length + add.length > MAX) continue; if (scenes.length >= 3 && add.length) continue; scenes.push(s.id); ids.push(...add); }
    for (const id of Object.keys(PEOPLE).map(k => [h01(seed + k), k]).sort((a, b) => a[0] - b[0]).map(q => q[1])) if (ids.length < MAX && !ids.includes(id)) ids.push(id);
    return { ids, scenes };
}
/** How new this ride's talk would be to her (more = better): the scenes she heard longest ago, people who have something to say to her. */
export function newness(seed, tenth, lands) { const c = castOf(seed, tenth, lands); return c.scenes.slice(0, RIDE.scenes + 1).reduce((n, id) => n + Math.min(12, S.n + 12 - (S.seen[id] == null ? -99 : S.seen[id])), 0) + c.ids.filter(id => S.mem[id]).length * 2; }

// ── the van ──
const W = 1.12, HH = 1.98, FRONT = 2.95, REAR = -1.85, SEAT = 0.44;
const ROWS = [0.95, -0.12, -1.19], XS = { one: -0.76, mid: 0.2, win: 0.77 };
/** Hers and the seats friends slide into; the others' (the tenth's first: across the aisle from her, always in the picture). */
const PLACES = [{ x: XS.win, z: ROWS[1] }, { x: XS.mid, z: ROWS[1] }, { x: XS.mid, z: ROWS[0] }];
const SEATS = [{ x: XS.one, z: ROWS[1] }, { x: XS.mid, z: ROWS[2] }, { x: XS.win, z: ROWS[2] }, { x: XS.one, z: ROWS[2] }, { x: XS.one, z: ROWS[0] }, { x: -0.52, z: 2.0 }];
const DRV = { x: 0.52, z: 2.0 };
const CLOTH = "#3E5C76", CLOTH2 = "#C97B3D", GREY = "#A9ADA8";

/** What somebody holds on their knees, in one mesh (its middle at the lap). */
export function itemMesh(kind, solid) {
    const A = new Parts();
    const make = {
        purse: () => { A.box(0.42, 0.32, 0.2, 0, 0.16, 0, "#8A3B2C"); A.box(0.44, 0.05, 0.22, 0, 0.3, 0, "#D9A441"); A.cyl(0.015, 0.015, 0.3, 0, 0.42, 0, "#6A2B20", 5, { rz: Math.PI / 2 }); },
        paper: () => { A.box(0.5, 0.34, 0.02, 0, 0.24, 0.05, "#EFEBDD", { rx: -0.5 }); for (let i = 0; i < 4; i++) A.box(0.18, 0.02, 0.024, i % 2 ? 0.12 : -0.12, 0.17 + i * 0.045, 0.075 - i * 0.02, "#5A5A55", { rx: -0.5 }); },
        phones: () => { for (const x of [-0.14, 0.14]) { A.box(0.1, 0.2, 0.02, x, 0.2, 0.06, "#15171A", { rx: -0.4 }); A.box(0.085, 0.17, 0.022, x, 0.2, 0.055, "#8FD0F0", { rx: -0.4 }); } },
        scarf: () => { A.sphere(0.17, 0, 0.13, 0, "#B0503A", { sy: 0.7 }); A.sphere(0.12, 0.14, 0.1, 0.05, "#E0A030", { sy: 0.7 }); },
        fan: () => { A.box(0.34, 0.24, 0.015, 0.05, 0.27, 0.05, "#F1E3B4", { rx: -0.3 }); A.box(0.1, 0.03, 0.02, -0.02, 0.27, 0.055, "#4A90C2", { rx: -0.3, rz: 0.5 }); },
        pot: () => { A.cyl(0.21, 0.19, 0.24, 0, 0.13, 0, "#A04A38", 14); A.cyl(0.22, 0.22, 0.03, 0, 0.27, 0, "#E8E4DC", 14); A.sphere(0.035, 0, 0.31, 0, "#222222", { seg: 6 }); for (const x of [-0.24, 0.24]) A.box(0.09, 0.03, 0.08, x, 0.2, 0, "#222222"); A.box(0.5, 0.03, 0.34, 0, 0.0, 0, "#7FA8B8"); },
        laundry: () => { A.sphere(0.32, 0, 0.26, 0.02, "#6E7550", { sy: 1.1, seg: 9 }); A.cyl(0.07, 0.12, 0.14, 0, 0.62, 0, "#5A6040", 7); A.box(0.1, 0.14, 0.03, 0.2, 0.56, 0.1, "#F2F2F2", { rz: -0.6 }); },
        melon: () => { const g = new THREE.SphereGeometry(0.25, 14, 10); A.add(g.scale(1.15, 0.95, 0.95).translate(0, 0.22, 0), "#2F7D3B"); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; A.box(0.03, 0.42, 0.03, Math.cos(a) * 0.255, 0.22, Math.sin(a) * 0.215, "#1C5527"); } },
        flag: () => { A.cyl(0.012, 0.012, 0.8, 0.16, 0.5, 0.04, "#DDDDDD", 5); A.box(0.26, 0.18, 0.012, 0.3, 0.82, 0.04, "#F2793A"); },
        book: () => { A.box(0.34, 0.03, 0.24, 0, 0.14, 0.04, "#2D6A9F", { rx: -0.3 }); A.box(0.31, 0.03, 0.21, 0, 0.165, 0.04, "#FFFDF2", { rx: -0.3 }); },
        seeds: () => { A.box(0.17, 0.26, 0.1, 0, 0.14, 0.02, "#B0483C"); A.box(0.12, 0.1, 0.102, 0, 0.16, 0.02, "#F6E9C8"); },
        watch: () => { A.box(0.28, 0.2, 0.1, 0, 0.1, 0, "#4B3A2C"); A.box(0.05, 0.03, 0.11, 0, 0.16, 0, "#D9A441"); },
        crate: () => { A.box(0.42, 0.32, 0.32, 0, 0.17, 0, "#B98A52"); A.box(0.43, 0.03, 0.33, 0, 0.24, 0, "#8E6738"); A.sphere(0.035, -0.09, 0.35, 0.08, "#3BD16F", { seg: 6 }); A.sphere(0.035, 0.09, 0.35, 0.08, "#3BD16F", { seg: 6 }); A.cyl(0.02, 0.02, 0.2, 0.13, 0.42, -0.06, "#777777", 5); },
        cactus: () => { A.cyl(0.13, 0.1, 0.18, 0, 0.1, 0, "#C2693E", 10); A.cyl(0.1, 0.11, 0.42, 0, 0.4, 0, "#4F8E46", 9); A.sphere(0.1, 0, 0.61, 0, "#4F8E46", { seg: 8 }); A.cyl(0.05, 0.05, 0.16, 0.14, 0.42, 0, "#5C9E52", 7, { rz: 1.2 }); A.cyl(0.05, 0.05, 0.16, 0.2, 0.52, 0, "#5C9E52", 7); A.sphere(0.045, 0.02, 0.71, 0, "#E85B8E", { seg: 6 }); A.box(0.3, 0.05, 0.24, 0, 0.02, 0, "#5B7FB5"); },
        guitar: () => { A.cyl(0.17, 0.17, 0.09, -0.12, 0.2, 0.06, "#B5702E", 12, { rx: Math.PI / 2 }); A.cyl(0.13, 0.13, 0.09, 0.06, 0.28, 0.06, "#B5702E", 12, { rx: Math.PI / 2 }); A.cyl(0.05, 0.05, 0.095, -0.03, 0.24, 0.062, "#3B2413", 10, { rx: Math.PI / 2 }); A.box(0.5, 0.05, 0.04, 0.36, 0.42, 0.07, "#4A2F1A", { rz: 0.42 }); },
        cake: () => { A.box(0.34, 0.2, 0.34, 0, 0.1, 0, "#F7D9E4"); A.box(0.35, 0.03, 0.05, 0, 0.2, 0, "#D8437F"); A.box(0.05, 0.03, 0.35, 0, 0.2, 0, "#D8437F"); },
        sack: () => { A.sphere(0.25, 0, 0.22, 0, "#CDB07A", { sy: 1.05, seg: 9 }); A.cyl(0.05, 0.1, 0.12, 0, 0.5, 0, "#B89962", 7); },
    }[kind];
    if (!make) return null;
    make(); const g = new THREE.Group(); for (const m of A.build(g, { solid })) { m.matrixAutoUpdate = true; m.castShadow = false; } return g;
}
function item(rt, kind) { const g = itemMesh(kind, rt.data.solid); if (g) { g.traverse(o => { if (o.geometry) rt.own(o.geometry); }); rt.add(g); } return g; }
function van(rt) {
    const d = rt.data, B = kit(rt), night = d.k > 0.45;
    B.box(W * 2, 0.08, FRONT - REAR, "#4B4F52", 0, -0.04, (FRONT + REAR) / 2); B.box(0.34, 0.01, 3.4, "#666B6E", -0.27, 0.006, -0.1);
    B.box(W * 2, 0.08, FRONT - REAR - 0.5, "#E9E4D4", 0, HH + 0.04, (FRONT + REAR) / 2 - 0.25);
    for (const s of [-1, 1]) {
        const x = s * (W + 0.03);
        B.box(0.08, 0.86, FRONT - REAR, "#D5CFBD", x, 0.43, (FRONT + REAR) / 2); B.box(0.08, 0.36, FRONT - REAR, "#E9E4D4", x, HH - 0.18, (FRONT + REAR) / 2);
        for (const z of [-1.8, -0.66, 0.42, 1.5, 2.86]) B.box(0.09, 0.84, z > 2 ? 0.16 : 0.09, "#C9C2AE", x, 1.22, z);
        B.box(0.05, 0.04, FRONT - REAR - 0.3, "#8E8A7D", s * (W - 0.02), 0.87, (FRONT + REAR) / 2);
        // (the curtains nobody has washed since the van was new)
        for (const z of [-1.62, -0.5, 0.58]) for (let i = 0; i < 3; i++) B.box(0.02 + (i % 2) * 0.02, 0.6, 0.035, i % 2 ? "#B98A5A" : "#A87848", s * (W - 0.045), 1.3, z + i * 0.035);
        B.box(0.03, 0.03, FRONT - REAR - 0.6, "#D9A441", s * (W - 0.05), 1.62, (FRONT + REAR) / 2 - 0.2);
    }
    // the back: a window between two boxes nobody claims; the front: the dash, the wheel's side, the windscreen's frame
    B.box(W * 2, 0.9, 0.08, "#D5CFBD", 0, 0.45, REAR); B.box(W * 2, 0.34, 0.08, "#E9E4D4", 0, HH - 0.17, REAR); for (const x of [-1.05, 0, 1.05]) B.box(0.1, 0.8, 0.08, "#C9C2AE", x, 1.25, REAR);
    B.box(W * 2, 0.26, 0.42, "#2F3437", 0, 0.78, FRONT - 0.2); B.box(W * 2, 0.7, 0.1, "#2F3437", 0, 0.35, FRONT); B.box(W * 2, 0.2, 0.1, "#D5CFBD", 0, HH - 0.12, FRONT - 0.25); B.box(0.7, 0.1, 0.02, "#7EE0B0", 0.52, 0.84, FRONT - 0.42);
    // what hangs from his mirror, stands on his dash (a dog that nods, a bag of seeds, a fine from 1998)
    B.box(0.3, 0.09, 0.03, "#24282A", 0.05, 1.68, FRONT - 0.34); B.box(0.16, 0.12, 0.1, "#D8433A", -0.42, 0.96, FRONT - 0.22); B.box(0.2, 0.13, 0.01, "#F3E9A8", -0.78, 0.99, FRONT - 0.16);
    // the seats
    const seat = (x, z, w = 0.5) => { B.box(w, 0.12, 0.46, CLOTH, x, SEAT - 0.06, z); B.box(w, 0.6, 0.1, CLOTH, x, SEAT + 0.28, z - 0.27); B.box(w * 0.72, 0.06, 0.105, CLOTH2, x, SEAT + 0.44, z - 0.27); B.box(w * 0.55, 0.15, 0.08, CLOTH, x, SEAT + 0.68, z - 0.28); B.box(w * 0.8, 0.32, 0.3, "#3A3D40", x, 0.16, z - 0.03); };
    for (const z of ROWS) for (const x of Object.values(XS)) seat(x, z); seat(DRV.x, DRV.z, 0.54); seat(-0.52, 2.0, 0.54);
    B.box(0.5, 0.06, 0.4, "#C9A27A", DRV.x, SEAT + 0.02, DRV.z);                    // (the beads he sits on)
    for (const z of [-0.7, 1.1]) B.box(0.5, 0.03, 0.22, night ? "#FFE9B8" : "#F5EFDD", 0, HH - 0.01, z);
    const m = B.bake(); if (m) m.name = "SherutInside"; d.inside = [m];
    const board = B.sign(["נא לא לדבר עם הנהג", "PLEASE DON'T TALK TO THE DRIVER. HE'LL ANSWER."], 0, HH - 0.12, FRONT - 0.31, 1.5, 0.19, { bg: "#F6D34B", fg: "#2A2A2A", font: 46, ry: Math.PI, sizes: [1, 0.72] });
    // the wheel (it turns), the dog (it nods)
    const wheel = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.2, 0.026, 6, 18)), rt.own(new THREE.MeshStandardMaterial({ color: "#1F2224", roughness: 0.6 }))); wheel.position.set(DRV.x, 0.98, DRV.z + 0.52); wheel.rotation.x = -0.45; rt.add(wheel); d.wheel = wheel;
    const A = new Parts(); A.box(0.13, 0.1, 0.12, 0, 0, 0, "#A8703C"); A.box(0.06, 0.05, 0.06, 0, -0.02, -0.08, "#D9B083"); for (const x of [-0.07, 0.07]) A.box(0.02, 0.09, 0.05, x, 0, 0.01, "#6E4524"); const dog = new THREE.Group(); for (const q of A.build(dog, { solid: d.solid })) { rt.own(q.geometry); q.castShadow = false; } dog.position.set(0.1, 1.02, FRONT - 0.2); rt.add(dog); d.dog = dog; d.inside.push(board, wheel, dog);
}
function build(rt) {
    const d = rt.data, C = R.cur, set = rt.set, low = !!(ctx.gfx && ctx.gfx.tier === "low"); R.rt = rt;
    const n = (ctx.atmos && ctx.atmos.night) || 0; Object.assign(d, { t: Math.max(0, C.t || 0), time: C.time, k: n, v: 0, shot: "", said: 0, quiet: 0, nap: false, done: false, busy: 0, low });
    d.solid = rt.own(mats().solid.clone());
    const dusk = 1 - Math.abs(n - 0.4) / 0.4; set.hemi.color.set(n > 0.45 ? "#FFE8C4" : "#FFF8EA"); set.hemi.groundColor.set("#C9BCA0"); set.hemi.intensity = n > 0.45 ? 1.25 : 1.75; set.sun.intensity = n > 0.45 ? 0.25 : 1.5; set.sun.color.set(dusk > 0.3 && n < 0.8 ? "#FFC48A" : "#FFF2DA"); set.sun.position.set(9, 10, 3); set.sun.castShadow = false;
    van(rt); keepClear(rt);
    d.out = new Outside(rt, { lands: C.lands, k: n, dusk: Math.max(0, dusk), low, seed: Math.floor(h01(C.key) * 90000) });
    // the van from the street: only in the picture from outside
    { const A = new Parts(); minibus(A, 0, 0, 0); const g = new THREE.Group(); for (const m of A.build(g, mats())) rt.own(m.geometry); g.position.y = -0.62; g.visible = false; rt.set.add(g); d.van = g; }
    // the people
    const c = castOf(C.seed, C.tenth, C.lands); d.scenes = c.scenes; d.ids = c.ids.slice(0, low ? 5 : 6);
    rt.person("driver", DRIVER.key, { x: DRV.x, z: DRV.z, ry: 0 }, { name: DRIVER.name, pose: { sit: true }, colors: DRIVER.colors, faceLulu: false, collide: false, role: "seat" });
    d.ids.forEach((id, i) => {
        const q = PEOPLE[id], s = SEATS[i], p = rt.person(id, q.key, { x: s.x, z: s.z, ry: 0 }, { name: q.name, pose: { sit: true }, colors: q.colors, faceLulu: false, collide: false, role: id === "gidi" ? "sleep" : "seat" });
        p.seat = s; const it = item(rt, q.item); if (it) { it.position.set(s.x, SEAT + 0.15, s.z + 0.3); p.item = it; }
    });
    d.cake = item(rt, "cake"); if (d.cake) d.cake.position.set(XS.mid, SEAT, ROWS[1]); d.sack = item(rt, "sack"); if (d.sack) d.sack.position.set(XS.mid, SEAT, ROWS[0]);
    d.seat = Object.assign({}, PLACES[0]); rt.luluPose = { sit: true }; post(rt); rt.bounds = { x0: -W, x1: W, z0: REAR, z1: FRONT };
    { const o = new THREE.Object3D(); o.name = "NoClock_NoFan"; rt.set.add(o); const f = new THREE.Object3D(); f.name = "no_fan"; rt.set.add(f); }
    rt.camFn = lens; rt.hintFirst = false;
    d.hot = rt.hot({ id: "nap", x: d.seat.x, z: d.seat.z, r: 3, label: () => "😴 " + L.nap, hush: () => d.nap || d.quiet > 0, enabled: () => !d.done && !d.nap && d.quiet <= 0, action: () => nap(rt) });
    rt.askLeave = async () => { if (d.done || d.nap || rt.busy) return; rt.busy = true; const i = await rt.choose(DRIVER.name, L.moving, ["Sit", "😴 " + L.nap], as(rt, "driver")); rt.busy = false; if (i === 1) nap(rt); };
    d.play = (R.force.script === false ? new Promise(() => { }) : script(rt)).catch(e => { if (e !== STOP && !rt.disposed) console.error("[sherut]", e); }).finally(() => { d.busy = 0; if (!rt.disposed) d.over = true; });
}
function post(rt) { const d = rt.data, o = rt.lulu.obj; if (d.seat) { o.position.set(d.seat.x, 0, d.seat.z); o.rotation.y = 0; rt.vel.set(0, 0, 0); } }

// ── talking ──
const as = (rt, id) => { const q = rt.byId[id]; return { emoji: "🚐", color: id === "driver" ? "#C98A1E" : (PEOPLE[id] && PEOPLE[id].colors.Top) || "#F9A825", person: q || undefined }; };
const nameOf = id => (id === "driver" ? DRIVER.name : id === "lulu" ? "Lulu" : PEOPLE[id].name);
const bodyOf = (rt, id) => (id === "lulu" ? rt.lulu.obj : rt.byId[id] ? rt.byId[id].p.obj : null);
async function pause(rt, s) { const d = rt.data; await rt.wait(s / (R.force.fast || 1)); if (rt.disposed || d.nap) throw STOP; }
/** Somebody says a line out loud: the lens goes to them, and it stays up as long as it takes to read. */
async function line(rt, id, text, extra = 0) {
    const d = rt.data, o = bodyOf(rt, id); if (!o) return; shot(d, id === "lulu" ? "her" : id === "driver" ? "driver" : "who", id);
    const t = Math.max(1.9, text.length / 15.5) + extra; rt.bubble(text, o, t, { hold: true }); R.log.push([id, text]); if (R.log.length > 80) R.log.shift();
    const q = rt.byId[id]; if (q) q.pose = { sit: true, talk: true }; try { await pause(rt, t + 0.15); } finally { if (q) q.pose = { sit: true }; }
}
/** She's asked: her answers and the nap under them. → the row she took, -1 = she said nothing */
async function ask(rt, id, text, rows) {
    const d = rt.data; shot(d, id === "driver" ? "driver" : "who", id);
    const i = await rt.choose(nameOf(id), text, rows.concat("😴 " + L.nap), as(rt, id)); d.quiet = 0.9; if (rt.disposed) throw STOP; if (i === rows.length) { nap(rt); throw STOP; }
    return i;
}
function shot(d, name, id = "") { if (d.shot === name && d.whoId === id) return; d.shot = name; d.whoId = id; d.shotT = 0; }

// ── the ride ──
async function script(rt) {
    const d = rt.data, C = R.cur, until = async u => { while (d.t / d.time < u) await pause(rt, 0.25); };
    d.time = C.time; d.busy = 0; await Promise.resolve();
    shot(d, "road"); await pause(rt, 3.4); shot(d, "her");
    await line(rt, "driver", pick(L.start[C.from] || L.start.any));
    if (C.tenth && rt.byId[C.tenth]) await line(rt, C.tenth, PEOPLE[C.tenth].go);
    // somebody remembers her
    const old = d.ids.filter(id => S.mem[id] && id !== C.tenth); if (S.mem.driver) old.push("driver");
    if (old.length) { const id = pick(old), t = S.mem[id]; delete S.mem[id]; saveSoon(); await line(rt, id, t); }
    d.busy = 1; await fares(rt); d.busy = 0;
    const todo = d.scenes.map(id => SCENES.find(s => s.id === id)).filter(s => s.who.every(w => rt.byId[w])).sort((a, b) => (S.seen[a.id] == null ? -1 : S.seen[a.id]) - (S.seen[b.id] == null ? -1 : S.seen[b.id]));
    for (let n = 0; n < RIDE.scenes; n++) {
        shot(d, "her"); await until([0.3, 0.64][n] || 0.8); if (d.t / d.time > 0.9) break;
        const s = todo[n]; if (s) { d.busy = 1; await scene(rt, s); d.busy = 0; }
        if (n === 0) { await pause(rt, 2.5); await gag(rt); }
    }
    shot(d, "her");
}
async function scene(rt, s) {
    const d = rt.data; S.seen[s.id] = S.n; saveSoon(); emit("sherut:scene", { id: s.id });
    for (const [w, t] of s.talk) await line(rt, w, t);
    const i = await ask(rt, s.ask[0], s.ask[1], s.rows.map(r => r.t)); if (i < 0) return;
    const r = s.rows[i]; shot(d, "her"); if (rt.lulu.act) rt.lulu.act("nod");
    for (const [w, t] of r.say) await line(rt, w, t);
    if (r.mem) S.mem[r.mem[0]] = r.mem[1]; if (r.like && r.like !== "driver") S.like[r.like] = (S.like[r.like] | 0) + 1; if (r.cross) S.like[r.cross] = (S.like[r.cross] | 0) - 1; saveSoon();
    if (r.fed && ctx.perks && ctx.perks.give) ctx.perks.give("fed", { mins: 20, from: "Zehava's pepper" });
    if (r.sing) await sing(rt);
    emit("sherut:side", { id: s.id, row: i });
}
const TUNE = [392, 440, 494, 587, 494, 440, 392, 330, 392, 440, 494, 440, 392];
async function sing(rt) {
    const d = rt.data; shot(d, "bus"); for (const q of rt.people) q.pose = { sit: true, clap: true }; rt.luluPose = { sit: true, clap: true };
    try { for (let i = 0; i < TUNE.length; i++) { tone(TUNE[i], 0.24, "triangle", 0.09); if (i % 4 === 0) { const q = rt.people[(i / 4 + 1) % rt.people.length]; if (q) rt.bubble(["♪ La la la ♪", "♪ La-la LAAA ♪", "♪ ...la ♪"][(i / 4) % 3], q.p.obj, 1.6, { hold: true }); } await pause(rt, 0.27); } }
    finally { for (const q of rt.people) q.pose = { sit: true }; rt.luluPose = { sit: true }; }
}
async function gag(rt) {
    const d = rt.data, g = GAGS.filter(q => q.land.includes(d.out.land)); if (!g.length) return; const q = g[Math.floor(h01(R.cur.key + "gag") * g.length)];
    if (!d.out.event(q.ev)) return; if (q.ev === "honk") for (const f of [370, 370, 466]) { tone(f, 0.16, "square", 0.05); await pause(rt, 0.2); }
    shot(d, q.ev === "reverse" || q.ev === "camel" ? "right" : "out"); rt.bubble(q.say[0], rt.lulu.obj, 3, { hold: true }); await pause(rt, 3.4);
    const w = d.ids.find(id => id !== "gidi") || "driver"; await line(rt, w, q.say[1]);
}

// ── the fares: money forward, change back ──
const NOTE = { 200: ["#C9573B", "200"], 100: ["#E08A2E", "100"], 50: ["#4C9A62", "50"], 20: ["#C0392F", "20"] };
/** A pile of money, drawn (for a row of the question). */
export function cash(n) {
    let s = "", x = 2; const put = (v, k) => { for (let i = 0; i < k; i++) { s += NOTE[v] ? `<g transform="translate(${x} 5)"><rect width="38" height="20" rx="3" fill="${NOTE[v][0]}" stroke="#2b1b2e" stroke-width="1.7"/><circle cx="19" cy="10" r="7" fill="#fff" opacity=".85"/><text x="19" y="13.6" font-size="9.5" font-weight="800" text-anchor="middle" fill="#2b1b2e">${v}</text></g>` : `<g transform="translate(${x + 9} 15)"><circle r="9" fill="${v === 10 ? "#D9B23C" : "#C9CED2"}" stroke="#2b1b2e" stroke-width="1.7"/><text y="3.8" font-size="10" font-weight="800" text-anchor="middle" fill="#2b1b2e">${v}</text></g>`; x += NOTE[v] ? 29 : 14; } if (k) x += NOTE[v] ? 12 : 7; };
    let r = n; for (const v of [200, 100, 50, 20, 10, 5]) { const k = Math.floor(r / v); r -= k * v; put(v, k); }
    return `<svg class="sh-cash" viewBox="0 0 ${Math.max(40, x + 2)} 30" style="height:1.5em;vertical-align:-.4em;margin-right:.5em" aria-hidden="true">${s}</svg>₪${n}`;
}
/** Three people's money: who, for how many, what they gave → what comes back; the wrong piles are other people's. */
export function deal(ids, rnd = Math.random) {
    const G = { 1: [50, 100, 200], 2: [100, 200], 3: [100, 200] }, out = []; let used = new Set();
    for (const id of ids) { let n, g, c, k = 0; do { n = [1, 1, 2, 3][Math.floor(rnd() * 4)]; g = G[n][Math.floor(rnd() * G[n].length)]; c = g - n * FARE.seat; } while (used.has(c) && k++ < 30); used.add(c); out.push({ id, n, gave: g, back: c }); }
    return out;
}
async function fares(rt) {
    const d = rt.data, C = R.cur, who = d.ids.filter(id => id !== "gidi" && rt.byId[id].seat.z < ROWS[0]).slice(0, 3); if (who.length < 2) return;
    const other = who[1], i = await ask(rt, "driver", pick(L.faresAsk), ["I'm the bank", `Let ${PEOPLE[other].name} do it`]);
    const note = (from, to) => { const P = rt.byId[from] ? rt.byId[from].p : from === "lulu" ? rt.lulu : null, T = to === "lulu" ? rt.lulu : rt.byId[to] ? rt.byId[to].p : null; if (P && T) handOver({ from: P, to: T, thing: () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.1), new THREE.MeshLambertMaterial({ color: pick(["#E08A2E", "#4C9A62", "#C9573B"]) })); rt.own(m.geometry); rt.own(m.material); return m; }, then: "pocket", step: 0 }); tone(700, 0.06, "triangle", 0.05); };
    if (i !== 0) { shot(d, "bus"); note(who[0], other); await line(rt, other, "Give, give. I've got a system. Nobody's allowed to ask about it."); await line(rt, "driver", "We're missing five. We're always missing five. Leave it."); return; }
    emit("sherut:fares", { phase: "start" });
    shot(d, "bus"); for (const id of who) { note(id, "lulu"); rt.bubble(pick(["Pass it up!", "For the driver.", "Here, take.", "Forward, forward."]), bodyOf(rt, id), 1.2); await pause(rt, 1.15); }
    note("lulu", "driver"); if (C.pay > 0) await line(rt, "driver", pick(L.hers)); await line(rt, "driver", pick(L.changeBack));
    const D = d.deal = deal(who); let good = 0;
    for (let q = 0; q < D.length; q++) {
        const r = D[q], wrong = D.map(x => x.back).filter(b => b !== r.back).concat(r.back + 10, Math.max(5, r.back - 20), r.back + FARE.seat).filter((b, k, a) => b > 0 && b !== r.back && a.indexOf(b) === k).slice(0, 2);
        const piles = [r.back, ...wrong].sort((a, b) => a - b);
        const k = await ask(rt, r.id, L.change(r.n, r.gave), piles.map(cash)); note("lulu", r.id);
        if (piles[k] === r.back) { good++; tone(880, 0.1, "triangle", 0.08); await line(rt, r.id, L.right[(q + S.n) % L.right.length]); }
        else { tone(180, 0.2, "sawtooth", 0.05); await line(rt, r.id, L.wrong[(q + S.n) % L.wrong.length]); }
    }
    d.good = good; emit("sherut:fares", { phase: "end", good, of: D.length });
    if (good === D.length && C.pay > 0) { const back = Math.min(FARE.thanks, C.pay); wallet.add(back); C.pay -= back; saveSoon(); H.toast(`+${back} 💰`, "gold"); await line(rt, "driver", L.allRight[0]); } else if (good < D.length) await line(rt, "driver", L.someWrong[0]);
}

// ── 😴 ──
export function nap(rt = R.rt) { const d = rt && rt.data; if (!d || d.nap || d.done) return false; d.nap = true; S.naps++; saveSoon(); shot(d, "sleep"); shoulder(rt); if (rt.bubbles) rt.bubbles.clear(); rt.bubble(pick(L.napping), rt.lulu.obj, 3, { hold: true }); emit("sherut:nap", {}); return true; }

/** Whoever sat across the aisle slides over to the seat beside her: that's the shoulder she sleeps on (not when a friend sits there). */
function shoulder(rt) {
    const d = rt.data, s = PLACES[1], q = rt.byId[d.ids[0]], M = ctx.together && ctx.together.mates ? ctx.together.mates() : []; if (!q || d.seat.x !== PLACES[0].x || M.some(m => Math.abs(m.x - s.x) < 0.3 && Math.abs(m.z - s.z) < 0.35)) return;
    d.beside = q.id; q.seat = s; q.p.obj.position.set(s.x, 0, s.z); if (q.item) q.item.position.set(s.x, SEAT + 0.15, s.z + 0.3); if (d.cake) d.cake.visible = false;
}
/** Asleep: her eyes shut, her head down and over toward the shoulder; awake, all of it back. */
function sleep(rt, dt) {
    const d = rt.data, o = rt.lulu.obj, on = d.nap || d.dozing; d.sink = (d.sink || 0) + ((on ? 1 : 0) - (d.sink || 0)) * Math.min(1, dt * 2.6); if (!on && !d.asleep) return;
    d.asleep = shutEyes(rt.lulu, on, x => rt.own(x)); const br = Math.sin(d.t * 0.35) * 0.012; o.rotation.z = d.sink * ((d.beside ? 0.17 : 0.06) + br); o.rotation.x = d.sink * 0.1; if (!on) { o.rotation.z = o.rotation.x = 0; }
}
/** What people say never lies under the hearts, the coins or the phone: past the room's own rule, a bubble that still touches a corner slides sideways off it. */
function keepClear(rt) {
    const B = rt.bubbles, up = B.update.bind(B), X = new THREE.Vector3(); let k = 0, rects = []; B.update = dt => {
        up(dt); const cam = rt.set.camera, box = r => { return r && r.width > 4 ? { x0: r.left / innerWidth * 2 - 1, x1: r.right / innerWidth * 2 - 1, y0: 1 - r.bottom / innerHeight * 2, y1: 1 - r.top / innerHeight * 2 } : null; };
        if (k++ % 10 === 0) rects = H.hudRects().slice().map(box).filter(Boolean); const H1 = rects; for (const b of B.list) { for (const h of H1) { const q = B.box(b, cam); if (!q || q.x1 < h.x0 || q.x0 > h.x1 || q.y1 < h.y0 || q.y0 > h.y1) continue; const left = h.x0 + h.x1 < 0, by = left ? h.x1 + 0.03 - q.x0 : h.x0 - 0.03 - q.x1; X.setFromMatrixColumn(cam.matrixWorld, 0); b.sp.position.addScaledVector(X, by * q.hh * cam.aspect); } }
    };
}

// ── the lens ──
const E = new THREE.Vector3(), A = new THREE.Vector3(), P0 = new THREE.Vector3(), A0 = new THREE.Vector3(), _v = new THREE.Vector3();
/** name → [from x, y, z, at x, y, z, fov]; upright phones stand back a little. */
function view(d, rt, tall) {
    const s = d.seat, w = rt.byId[d.whoId], o = w && w.seat ? w.seat : DRV;
    switch (d.shot) {
        case "road": { const k = Math.min(1, (d.shotT || 0) / 3.4); return [-9.5 + k * 1.6, 1.5, (tall ? 11 : 7.5) - k * 2.6, 0, 0.55, tall ? 0.6 : 0.2, tall ? 58 : 46]; }
        case "driver": return [-0.28, 1.5, 0.95, 0.42, 1.16 - d.dl * 0.5, 3.4, tall ? 72 : 58];
        case "who": return o === DRV ? [-0.28, 1.5, 0.95, 0.42, 1.16 - d.dl * 0.5, 3.4, tall ? 72 : 58] : o.z > 1.5 ? [0.28, 1.45, 2.78, -0.62, (tall ? 1.1 : 1.25) - d.dl * 0.3, 1.75, tall ? 78 : 66] : [-0.27 + (o.x > 0 ? -0.02 : 0.24), 1.5, o.z + (tall ? 1.35 : 1.12), o.x * 0.94, (tall ? 1.1 : 1.3) - d.dl * (tall ? 0.26 : 0.52), o.z - 0.05, tall ? 64 : 56];
        case "bus": return [0.02, 1.62, 2.35, 0.08, 1.0, -0.6, tall ? 80 : 62];
        case "out": return [s.x - 0.95, 1.5, s.z - 0.62, s.x + 0.9, 1.22, s.z + 0.72, tall ? 74 : 62];
        case "right": return [0.32, 1.52, s.z - 0.55, -1.3, 1.16, s.z + 0.95, tall ? 76 : 64];
        case "sleep": return tall ? [s.x - 0.42, 1.5, s.z + 1.62, s.x - 0.3, 1.0, s.z, 62] : [s.x - 0.42, 1.5, s.z + 1.42, s.x - 0.24, 1.3, s.z, 58];
        default: return [-0.26, 1.54, s.z + (tall ? 1.5 : 1.28), s.x + (tall ? -0.12 : 0.08), 1.08, s.z - 0.1, tall ? 66 : 54];
    }
}
function lens(rt, dt, snap) {
    const d = rt.data, cam = rt.set.camera; if (!d.out) return false;
    d.dl = (d.dl || 0) + ((ctx.dialogOpen ? 1 : 0) - (d.dl || 0)) * (snap ? 1 : Math.min(1, dt * 5));
    const v = view(d, rt, cam.aspect < 1), out = d.shot === "road", key = d.shot + d.whoId; d.shotT = (d.shotT || 0) + dt;
    if (key !== d.lensKey) { const cut = snap || out || d.lensOut || !d.lensKey; d.lensKey = key; d.lensOut = out; d.glide = cut ? 1 : 0; P0.copy(cam.position); A0.copy(A); }
    d.glide = Math.min(1, d.glide + dt / 0.75); const k = d.glide * d.glide * (3 - 2 * d.glide);
    const sway = d.v * 0.006; E.set(v[0] + Math.sin(d.t * 1.7) * sway, v[1] + Math.sin(d.t * 3.1) * sway * 0.7, v[2]);
    const lx = out ? 0 : (input.lookX || 0), ly = out ? 0 : (input.lookY || 0); d.lx = (d.lx || 0) + (Math.max(-1, Math.min(1, lx)) - (d.lx || 0)) * Math.min(1, dt * 4); d.ly = (d.ly || 0) + (Math.max(-1, Math.min(1, ly)) - (d.ly || 0)) * Math.min(1, dt * 4);
    A.set(v[3], v[4], v[5]); _v.copy(A).sub(E).applyAxisAngle(THREE.Object3D.DEFAULT_UP, -d.lx * 1.1); _v.y += d.ly * 0.5; A.copy(E).add(_v);
    if (k < 1) { E.lerpVectors(P0, E, k); A.lerpVectors(A0, A, k); }
    cam.position.copy(E); cam.up.set(0, 1, 0); cam.lookAt(A); const f = v[6]; if (Math.abs(cam.fov - f) > 0.05) { cam.fov = k >= 1 || out ? f : cam.fov + (f - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); }
    // inside or outside; whoever sits right at the lens isn't in the picture
    if (d.van.visible !== out) { d.van.visible = out; for (const o of d.inside) if (o) o.visible = !out; }
    if (rt.root) rt.root.visible = false;
    for (const q of [...rt.people, { p: rt.lulu, seat: d.seat, me: true }]) { const o = q.p.obj, near = !out && q.id !== d.whoId && !(d.shot === "sleep" && (q.me || q.id === d.beside)) && Math.hypot(o.position.x - E.x, o.position.z + 0.05 - E.z) < 0.86; const vis = !out && !near && !q.gone; if (o.visible !== vis) o.visible = vis; if (q.item && q.item.visible !== vis) q.item.visible = vis; }
    return true;
}

const out = d => d.shot === "road";
// ── each frame ──
function tick(rt, dt) {
    const d = rt.data, C = R.cur; if (!d.out || !C) return;
    const talk = !!ctx.dialogOpen, u = d.t / d.time; d.quiet = Math.max(0, d.quiet - dt);
    if (!d.ready) { try { d.ready = C.landed ? C.landed() : true; } catch (e) { console.error("[sherut] ahead", e); d.ready = true; } }
    // (somebody is in the middle of a sentence: the last stretch waits for them)
    if (!talk && !(d.busy && u > 0.93) && !(u >= 1)) d.t += dt * (d.nap ? RIDE.nap : 1) * (R.force.clock || 1);
    const going = d.done ? 0 : u < 0.95 ? 1 : 0.45; d.v += (going - d.v) * Math.min(1, dt * (d.nap ? 3 : 0.8)); d.out.tick(dt, 24 * d.v * (d.nap ? 2.2 : 1), Math.min(1, u));
    d.wheel.rotation.z = Math.sin(d.t * 0.9) * 0.22; d.dog.rotation.x = Math.sin(d.t * 5.2) * 0.22 * d.v; d.dog.rotation.z = Math.sin(d.t * 3.3) * 0.1 * d.v;
    post(rt); sleep(rt, dt); if (d.nap) rt.luluPose = { sit: true };
    // a friend's seat: whoever / whatever was there makes room; she slides along if hers is taken
    if ((d.mateT = (d.mateT || 0) - dt) < 0) {
        d.mateT = 0.5; const M = ctx.together && ctx.together.mates ? ctx.together.mates() : [], on = s => M.some(m => Math.abs(m.x - s.x) < 0.3 && Math.abs(m.z - s.z) < 0.35);
        if (d.cake) d.cake.visible = !out(d) && !d.beside && !on(PLACES[1]) && d.seat.x !== PLACES[1].x; if (d.sack) d.sack.visible = !out(d) && !on(PLACES[2]);
        if (on(d.seat) && Math.random() < 0.6) { const f = PLACES.find(s => !on(s)); if (f) { d.seat.x = f.x; d.seat.z = f.z; } }
    }
    if (!d.done && u >= 1 && d.ready && !talk && !d.busy && (d.over || d.nap || u > 1.2)) arrive(rt);
}
async function arrive(rt) {
    const d = rt.data, C = R.cur; d.done = true; d.slept = d.nap; C.slept = d.slept; d.nap = false; shot(d, "driver", "driver"); if (rt.bubbles) rt.bubbles.clear();
    rt.bubble(pick(L.arrive[C.to] || L.arrive.any), bodyOf(rt, "driver"), 2.4, { hold: true }); await rt.wait(2.3 / (R.force.fast || 1));
    if (!rt.disposed) rt.leave();
}
defineInterior({
    id: ROOM, name: "the sherut", short: "the sherut", emoji: "🚐", title: "🚐 THE SHERUT", tagline: () => (R.cur ? "next stop: " + R.cur.name : ""),
    model: "homesKit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "day", sky: "#CBE6F3", cam: { fixed: true }, noWalkOut: true, sharedLife: false, needs: () => !!R.cur,
    build(rt) { try { rt.root.visible = false; build(rt); } catch (e) { console.error("[sherut] build", e); } }, tick, luluPost: post, dispose(rt) { if (R.rt === rt) R.rt = null; if (rt.lulu) { shutEyes(rt.lulu, false); rt.lulu.obj.rotation.set(0, 0, 0); } },
});
