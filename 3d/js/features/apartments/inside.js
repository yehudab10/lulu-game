// features/apartments/inside.js — the building from the inside: ONE room of the interiors engine holding the lobby or the hallway of one floor, with the
// elevator's cab behind the same two doors. A ride swaps the group in front of the doors (parts.js); nothing but the floor she's on exists.
//   ctx.interiors.apartHouse.enter({ exit, place: 1 (the lobby) | 2… | "PH", unit (out of that door), door, from })
// What it needs from the rest of the game comes through HOST (index.js fills it): who owns a door, what a door does. Without it the building still stands.
import { ctx } from "../../core/ctx.js";
import { defineInterior, pick, pool } from "../interiors/engine.js";
import { LOBBYF, FLOORS, PENTHOUSE, HOUSE, floorList, idOf, parse } from "./data.js";
import { buildLobby, buildHall, buildCab, SHAFT, CLOSET } from "./parts.js";
import { openCab, E } from "./elevator.js";
import { SUPER, RIDERS, LULU } from "./lines.js";
import { sfx, tone } from "../interiors/fx.js";

/** index.js: { floors() → the numbers built now, label(id) → a door's words | null, open(rt, apt) → what her ✋ does, mine(f), shabbos(), talk(rt) } */
export const HOST = { floors: () => floorList(), label: null, open: null, mine: () => false, shabbos: () => false, talk: null };
export const ROOM = "apartHouse", NOW = { rt: null };
const said = { sup: pool(SUPER.talk), knock: pool(LULU.knock) };

export const DEF = defineInterior({
    id: ROOM, name: HOUSE.short, short: "the building", emoji: "🏢", title: HOUSE.name, tagline: HOUSE.address,
    model: "homesKit", models: ["npcWoman", "npcMan", "npcKid"], music: "../story-relax.mp3", light: "indoor", ceil: 3.5, cam: { dist: 6.0, height: 3.4, lookY: 1.0 }, walkSpeed: 3.8,
    build, tick, dispose(rt) { if (NOW.rt === rt) NOW.rt = null; const A = rt.data.apt; if (A && A.junk) for (const x of A.junk) x.dispose(); },
});

function build(rt) {
    NOW.rt = rt; rt.root.visible = false; rt.cols.length = 0; rt.set.hemi.intensity = 1.7; rt.set.hemi.color.set("#FFF3DE"); rt.set.hemi.groundColor.set("#8A7460"); rt.set.sun.intensity = 0.7;
    rt.pointLight("", "#FFE8C4", 7, 15, 1.4).position.set(0, 2.4, -1.6);
    const A = rt.data.apt = { place: null, cab: buildCab(x => rt.own(x)), hall: null, junk: [], inCab: false, rider: null, near: false }; rt.add(A.cab.g); A.cab.g.userData.fadeOk = false;
    A.sup = rt.person("super", "npcMan", { x: 4.6, z: -2.45, ry: 0 }, { colors: { Shirt: "#5C6B73", Top: "#5C6B73", Bottom: "#3C3A38", Hair: "#C9C4BC" }, name: SUPER.name });
    rt.hot({ id: "door", x: 0, z: 4.5, r: 1.5, label: "🚪 Go outside", enabled: () => A.place === LOBBYF, action: r => r.leave(), hush: r => r.outArmed === false });
    rt.hot({ id: "super", x: 4.6, z: -0.7, r: 1.6, label: `💬 ${SUPER.name}, the super`, enabled: () => A.place === LOBBYF, action: talk });
    rt.hot({ id: "lift", x: 0, z: -3.3, r: 1.15, label: "🛗 Take the elevator", enabled: () => !A.inCab, action: r => step(r) });
    rt.hot({ id: "closet", x: CLOSET.x + 0.8, z: CLOSET.z, r: 1.0, label: "🚪 A door without a number", enabled: () => typeof A.place === "number" && A.place !== LOBBYF, action: r => { tone(120, 0.12, "square", 0.05); r.bubble(LULU.closet[0], r.lulu.obj, 2); } });
    const at = rt.opts.place != null ? rt.opts.place : LOBBYF; swap(rt, at); A.cab.num(labelOf(at)); A.cab.open(0);
    const L = rt.lulu.obj, D = rt.opts.unit && A.hall.doors && A.hall.doors.find(d => d.unit === rt.opts.unit);
    if (D) { L.position.set(D.x, 0, D.z - D.side * 0.75); L.rotation.y = D.side > 0 ? Math.PI : 0; } else if (at === LOBBYF) { L.position.set(0, 0, 2.6); L.rotation.y = Math.PI; } else { L.position.set(0, 0, -2.6); L.rotation.y = 0; }
    if (at === LOBBYF) rt.wait(1.2).then(() => { if (!rt.disposed && A.place === LOBBYF) rt.bubble(pick(HOST.shabbos() ? SUPER.shabbos : SUPER.hello), A.sup.p.obj, 3.2); });
}
export const labelOf = f => (f === LOBBYF ? "L" : String(f));
/** From the lobby up: every floor that's been built, and the one that isn't sold. */
export const stops = () => [LOBBYF, ...HOST.floors(), PENTHOUSE.label];

/** What stands in front of the elevator's doors now: the lobby, or floor f's hallway. */
export function swap(rt, f) {
    const A = rt.data.apt; if (A.place === f) return;
    if (A.hall) { A.hall.g.removeFromParent(); for (const x of A.junk) x.dispose(); A.junk = []; }
    const own = x => { A.junk.push(x); return x; }, H0 = A.hall = f === LOBBYF ? buildLobby(own) : buildHall(own, f);
    A.place = f; rt.add(H0.g); rt.bounds = H0.bounds; rt.cols.length = 0; for (const c of H0.cols) rt.cols.push(Object.assign({ on: true }, c)); rt.cols.push(A.leaf = { id: "leaf", x0: -SHAFT.door, x1: SHAFT.door, z0: -4.25, z1: -4.0, on: false });
    rt.def.ceil = H0.h; const lob = f === LOBBYF; if (lob) rt.spots.door = { x: 0, z: 4.5, ry: Math.PI }; else delete rt.spots.door; rt.out = lob ? { x: 0, z: 1 } : null; rt.outArmed = false;
    A.sup.p.obj.visible = lob; A.sup.collide = lob; A.sup.p.obj.position.y = lob ? 0 : -60;
    rt.hots = rt.hots.filter(h => !h.apt);
    for (const d of H0.doors || []) {
        const ph = f === PENTHOUSE.label, a = ph ? null : parse(idOf(f, d.unit));
        rt.hot({ apt: true, id: "apt:" + (a ? a.label : PENTHOUSE.label), x: d.x, z: d.z - d.side * 0.7, r: 1.0, label: () => (ph ? "🚪 Knock" : (HOST.label && HOST.label(a)) || `🚪 ${a.label}: knock`), action: r => { if (ph) { knock(); return void r.bubble(pick(LULU.phDoor), r.lulu.obj, 2.6); } if (HOST.open && HOST.open(r, a) !== false) return; knock(); r.bubble(said.knock(), r.lulu.obj, 2.4); } });
    }
}
const knock = () => { for (let i = 0; i < 3; i++) tone(170, 0.06, "square", 0.09, 120, i * 0.16); };
async function talk(rt) {
    const p = rt.data.apt.sup; if (HOST.talk && (await HOST.talk(rt, p)) !== false) return;
    await rt.say(SUPER.name, HOST.shabbos() ? pick(SUPER.shabbos) : said.sup(), { emoji: SUPER.emoji, person: p });
}
/** ✋ at the elevator: the doors open and she walks in (tick() starts the panel once she's inside). */
async function step(rt) { const A = rt.data.apt; A.near = true; await rt.walkTo(0, -3.4, 1.2); await rt.wait(0.35); A.leaf.on = false; await rt.walkTo(0, -5.0, 1.6); }

// ── somebody rides along (not every time) ──
const riders = { last: null, n: 0, force: null };
function rider(rt) {
    const A = rt.data.apt; riders.n++; let r = null;
    if (riders.force !== null) r = RIDERS.find(x => x.id === riders.force) || null; else if (riders.n > 1 && Math.random() < 0.5) { const l = RIDERS.filter(x => x.id !== riders.last); r = l[Math.floor(Math.random() * l.length)]; }
    if (!r) return null; riders.last = r.id;
    const q = rt.byId["r:" + r.id] || rt.person("r:" + r.id, r.key, { x: 0, z: -3, ry: 0 }, { colors: r.colors, name: r.name, collide: false, faceLulu: false }), o = q.p.obj; o.visible = true; o.position.set(0.55, 0, -3.1); o.rotation.y = Math.PI; A.rider = q; let k = 0;
    return { q, step(dt) { if (k >= 1) return; k = Math.min(1, k + dt / 0.75); o.position.z = -3.1 - 1.9 * k; q.pose.walk = k < 1 ? 2.2 : 0; if (k >= 1) o.rotation.y = r.back ? Math.PI : -0.9; }, say() { rt.wait(0.3).then(() => { if (!rt.disposed) rt.bubble(pick(r.lines), o, 3.6, { hold: true }); }); } };
}
const bye = A => { if (A.rider) { A.rider.p.obj.visible = false; A.rider.p.obj.position.y = -60; A.rider = null; } };

async function ride(rt) {
    const A = rt.data.apt; A.inCab = true;
    const host = { at: () => A.place, floors: stops, label: labelOf, swap: f => swap(rt, f), mine: f => HOST.mine(f), rider: () => rider(rt), shabbos: () => HOST.shabbos(), already: () => rt.bubble(LULU.here, rt.lulu.obj, 1.8) };
    try { await openCab(rt, host); } catch (e) { console.error("[apartments] elevator", e); }
    if (rt.disposed) return; const L = rt.lulu.obj; A.leaf.on = false; A.near = true; L.rotation.y = 0; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = 0;
    await rt.walkTo(0, -2.7, 1.8); A.inCab = false;
}
function tick(rt, dt) {
    const A = rt.data.apt; if (!A || !A.leaf) return; const p = rt.lulu.obj.position, inside = p.z < -4.45 && Math.abs(p.x) < 1.3;
    if (A.inCab) return;
    const near = Math.hypot(p.x, p.z + 4) < 1.5 || inside, k = A.cab.k + Math.max(-dt, Math.min(dt, (near ? 1 : 0) - A.cab.k)) / 0.7; if (near !== A.near) { A.near = near; if (near) sfx.bell(); }
    A.cab.open(Math.max(0, Math.min(1, k))); A.leaf.on = A.cab.k < 0.55 && !inside; if (!near && A.cab.k < 0.1) bye(A);
    if (inside && p.z < -4.75 && !rt.busy && !rt.mode && !rt.auto && !rt.leaving) ride(rt);
}
export const debug = { riders, E, swap, stops };
