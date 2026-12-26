// features/abroad/bengurion.js — 🛬 BEN GURION (a code-built room on the interiors engine; one baked mesh + a few signs + the
// terminal's instanced crowd). Left → right:
//   ARRIVALS  off the plane → passport control (a different comedy: short, brisk — two people ahead, "NEXT!")
//   THE HALL  the crowd behind the rail with balloons and signs, waiting for everyone but her
//   THE KERB  the sherut / the coach to a city: ctx.abroad.destinations (stage 2's Jerusalem registers itself) — none yet:
//             the driver's "next week" and she stays in the hall
//   DEPARTURES (the back wall) TKA's desk → pick the flight home (already paid) → its line → security's one question → Gate C4
// Back / LEAVE asks the kerb (never a frame of the American street behind).
// Its look (ci/israel1b): the welcome banner hung across the hall (ברוכים הבאים · WELCOME TO ISRAEL, both faces, drawn
// right-to-left), Jerusalem-stone courses on the walls, the long sloping arrivals ramp down the back wall, palms in planters,
// the round skylight over the fountain, TKA's arrivals board — all in the one baked mesh but the banner, the board, the water.
import { REST } from "../sherut/data.js";
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { Crowd } from "../airport/terminal-crowd.js";
import { L, SIGNS, LINES, SKED, COURIER, runTripHooks } from "./data.js";
import * as CO from "./courier.js";
import { saveSoon } from "../../core/save.js";
import { S } from "./region.js";
import * as TK from "./tickets.js";
import { kit, transit, enterRoom, arrive } from "./kit.js";
import { boardVia } from "./bridge.js";
import * as FLY from "./fly.js";
import { Line } from "./line.js";

const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
const SAY = o => Object.assign({}, o);
export const BG = { room: null, arriving: false, log: [] };
/** ברוכים הבאים · WELCOME TO ISRAEL — its own canvas: the Hebrew line drawn with direction rtl (never mirrored). */
function welcomeTexture() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 300;
    const g = c.getContext("2d");
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 1024, 300);
    g.fillStyle = "#0D47A1"; g.fillRect(0, 14, 1024, 22); g.fillRect(0, 264, 1024, 22);         // two blue bands
    g.textAlign = "center"; g.textBaseline = "middle";
    g.direction = "rtl"; g.fillStyle = "#0D47A1"; g.font = "700 118px Fredoka, Arial, sans-serif";
    g.fillText(SIGNS.hall[0], 512, 112, 980);
    g.direction = "ltr"; g.fillStyle = "#1565C0"; g.font = "700 64px Fredoka, Arial, sans-serif";
    g.fillText(SIGNS.hall[1], 512, 212, 980);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
const note = (ev, d = {}) => { BG.log.push(Object.assign({ ev, t: Date.now() }, d)); if (BG.log.length > 40) BG.log.shift(); };
const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";
const X0 = -12, X1 = 12, Z0 = -5, Z1 = 5, WALL = 5.2;
const PC = { x: -5.2, zs: [-2.6, 0.4] };       // the two booths (arrivals)
const DESK = { x: 5.4, z: -3.9 }, SEC = { x: 8.8, z: -2.6 }, GATE = { x: 11.0, z: -3.6 }, KERB = { x: 11.2, z: 2.6 };

const def = defineInterior({
    id: "benGurion", name: "Ben Gurion airport", short: "Ben Gurion", emoji: "🛬",
    title: "🛬 BEN GURION · TLV", tagline: "Bruchim haba'im",
    model: "homesKit", models: ["airportTerminalProps", "npcMan", "npcWoman", "npcKid", "copPerson"],
    music: "../story-relax.mp3", light: "indoor", sky: "#F3E5C8",
    cam: { dist: 7.4, height: 4.6, lookY: 0.9, clampX: 9 }, walkSpeed: 3.6, noWalkOut: true,
    build, tick, dispose,
});
SHARED.benGurion = () => "tlv";

function build(rt) {
    rt.root.visible = false;
    const d = rt.data, B = kit(rt), set = rt.set;
    set.hemi.color.set("#FFF8EC"); set.hemi.groundColor.set("#B7A88F"); set.hemi.intensity = 1.6; set.sun.intensity = 1.2;
    rt.pointLight("bg1", "#FFF3DE", 4, 16, 1.4, true);
    rt.bounds = { x0: X0 + 0.4, x1: X1 - 0.4, z0: Z0 + 0.4, z1: Z1 - 0.3 };
    rt.cols.length = 0;
    // the shell: a pale stone floor, Jerusalem-stone walls laid in courses (warm, a shade apart, staggered joints), a ceiling
    B.box(X1 - X0, 0.08, Z1 - Z0, "#E8DCC4", 0, -0.04, 0);
    for (let i = 0; i < 8; i++) B.box(0.04, 0.085, Z1 - Z0, "#D8C9AC", X0 + 3 * i, -0.035, 0);
    B.box(X1 - X0, WALL, 0.2, "#D9C49C", 0, WALL / 2, Z0 - 0.1);
    B.box(0.2, WALL, Z1 - Z0, "#D9C49C", X0 - 0.1, WALL / 2, 0);
    B.box(0.2, WALL, Z1 - Z0, "#D9C49C", X1 + 0.1, WALL / 2, 0);
    const STONE = ["#E9D7B2", "#DFCA9F", "#ECDDBC", "#E3CFA8"], CH = 0.52;
    for (let r = 0; r * CH < WALL; r++) {
        const y = r * CH + CH / 2 - 0.01, h = CH - 0.03;
        B.box(X1 - X0, h, 0.04, STONE[r % 4], 0, y, Z0 + 0.01);
        B.box(0.04, h, Z1 - Z0, STONE[(r + 2) % 4], X0 + 0.01, y, 0);
        B.box(0.04, h, Z1 - Z0, STONE[(r + 1) % 4], X1 - 0.01, y, 0);
        for (let x = X0 + 0.6 + (r % 2) * 0.7; x < X1; x += 1.4) B.box(0.035, h, 0.05, "#C9B28A", x, y, Z0 + 0.02);
        for (let z = Z0 + 0.5 + (r % 2) * 0.7; z < Z1; z += 1.4) { B.box(0.05, h, 0.035, "#C9B28A", X0 + 0.02, y, z); B.box(0.05, h, 0.035, "#C9B28A", X1 - 0.02, y, z); }
    }
    B.box(X1 - X0, 0.2, Z1 - Z0, "#F4ECDC", 0, WALL + 0.1, 0);                     // the ceiling
    B.box(X1 - X0, 0.3, 1.4, "#FFFFFF", 0, WALL - 0.15, Z0 + 1.2);
    B.col("back", X0 - 1, X1 + 1, Z0 - 0.5, Z0 + 0.1);
    // the long sloping arrivals ramp down the back wall (what the hall is known for): a stone deck + its parapet, closed with stone below;
    // it keeps close to the wall: the first booth's officer stands before it, not in it
    {
        const xa = X0 + 0.2, ya = 3.1, xb = -0.6, yb = 0.04, len = Math.hypot(xb - xa, yb - ya), a = Math.atan2(yb - ya, xb - xa);
        const deck = B.box(len, 0.16, 0.56, "#E4D3B0", (xa + xb) / 2, (ya + yb) / 2, Z0 + 0.28); deck.rotation.z = a;
        const par = B.box(len, 0.85, 0.14, "#DCC69C", (xa + xb) / 2, (ya + yb) / 2 + 0.5, Z0 + 0.58); par.rotation.z = a;
        const cap = B.box(len, 0.06, 0.2, "#F1E6CF", (xa + xb) / 2, (ya + yb) / 2 + 0.95, Z0 + 0.58); cap.rotation.z = a;
        const fill = B.box(xb - xa, 1, 0.5, "#D6BF93", (xa + xb) / 2, 0, Z0 + 0.28), v = fill.geometry.attributes.position;
        for (let i = 0; i < v.count; i++) v.setY(i, v.getY(i) < 0 ? 0 : v.getX(i) < 0 ? ya : yb);
        B.col("ramp", xa, -0.3, Z0 - 0.2, Z0 + 0.72);
    }
    // the round fountain hall's skylight (the ceiling's bright disc) + the water falling from it into a stone basin
    const FX = -8.4, FZ = 3.0;
    B.cyl(2.1, 0.06, "#E3F2FD", FX, WALL - 0.02, FZ, 28);
    B.cyl(2.25, 0.08, "#CDB894", FX, WALL - 0.05, FZ, 28);
    B.cyl(1.15, 0.42, "#D6BF93", FX, 0.21, FZ, 24);
    B.cyl(1.0, 0.44, "#4FA3D1", FX, 0.22, FZ, 24);
    B.col("fountain", FX - 1.15, FX + 1.15, FZ - 1.15, FZ + 1.15);
    const water = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.28, 0.42, WALL - 0.4, 14, 1, true)), rt.own(new THREE.MeshBasicMaterial({ color: "#B3E5FC", transparent: true, opacity: 0.45, depthWrite: false })));
    water.position.set(FX, (WALL - 0.4) / 2 + 0.4, FZ); rt.add(water);
    // palms in stone planters
    for (const [px, pz] of [[-10.9, 4.2], [-4.6, 4.2], [6.9, 4.4]]) {
        B.box(0.9, 0.7, 0.9, "#D6BF93", px, 0.35, pz);
        B.box(0.8, 0.05, 0.8, "#5D4A36", px, 0.71, pz);
        B.cyl(0.11, 2.6, "#8D6E63", px, 2.0, pz, 8);
        for (let k = 0; k < 7; k++) {
            const ry = k * Math.PI * 2 / 7 + px, f = B.box(1.5, 0.04, 0.3, k % 2 ? "#4E8A3A" : "#5E9E45", px + Math.cos(ry) * 0.62, 3.12, pz - Math.sin(ry) * 0.62, ry);
            f.rotation.z = -0.42;
        }
        B.col("palm" + px, px - 0.5, px + 0.5, pz - 0.5, pz + 0.5);
    }
    // the welcome banner hung across the hall (both faces: arriving she reads it ahead, in the hall it's behind the greeters)
    {
        const tex = rt.own(welcomeTexture()), mat = rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.25 }));
        const geo = rt.own(new THREE.PlaneGeometry(6.6, 1.93));
        for (const ry of [Math.PI / 2, -Math.PI / 2]) { const m = new THREE.Mesh(geo, mat); m.position.set(-0.4 + (ry > 0 ? -0.03 : 0.03), 4.05, 0.6); m.rotation.y = ry; rt.add(m); }
        for (const z of [-2.5, 3.7]) B.box(0.02, WALL - 5.05 + 0.2, 0.02, "#9E9E9E", -0.4, 5.12, z);
    }
    // TKA's arrivals board (the only airline here; no real names)
    B.sign(SIGNS.board, 1.6, 3.55, Z0 + 0.09, 3.8, 1.5, { bg: "#101820", fg: ["#FFFFFF", "#FFD54F", "#FFD54F", "#FF8A65"], font: 60, sizes: [0.9, 0.62, 0.62, 0.62], emissive: 0.4 });
    // ARRIVALS: the jet-bridge door (left wall), the passport booths, a low barrier between them
    B.box(0.12, 2.6, 1.8, "#90A4AE", X0 + 0.07, 1.3, -1.2);
    B.sign(["← GATES", "שערים"], X0 + 0.15, 3.0, -1.2, 1.3, 0.5, { bg: "#263238", fg: "#FFFFFF", ry: Math.PI / 2, font: 70 });
    for (const z of PC.zs) {
        B.box(1.2, 1.15, 1.0, "#546E7A", PC.x, 0.58, z - 0.9);
        B.box(1.3, 0.06, 1.1, "#263238", PC.x, 1.18, z - 0.9);
        B.col("pc" + z, PC.x - 0.65, PC.x + 0.65, z - 1.45, z - 0.35);
    }
    B.sign(SIGNS.passport, PC.x, 3.45, Z0 + 0.09, 2.6, 0.8, { bg: "#263238", fg: ["#FFFFFF", "#FFD54F"], font: 80 });
    // the barrier (open only once she's stamped): x = PC.x, everywhere but the booth lanes
    const bars = [[Z0, PC.zs[0] - 1.45], [PC.zs[0] - 0.35 + 0.9, PC.zs[1] - 1.45], [PC.zs[1] - 0.35 + 0.9, Z1]];
    d.gate = [];
    for (const [a, b] of bars) { if (b <= a) continue; B.box(0.08, 1.0, b - a, "#B0BEC5", PC.x + 0.8, 0.5, (a + b) / 2); rt.cols.push({ id: "bar" + a, x0: PC.x + 0.74, x1: PC.x + 0.86, z0: a, z1: b, on: true }); }
    for (const z of PC.zs) { const c = { id: "lane" + z, x0: PC.x + 0.7, x1: PC.x + 0.9, z0: z - 0.35, z1: z + 0.55, on: true }; rt.cols.push(c); d.gate.push(c); }
    // THE HALL: the rail + the greeters with balloons and signs
    B.box(0.06, 0.95, 6.0, "#B0BEC5", 1.2, 0.95, 1.6);
    for (const z of [-1.35, 0.12, 1.6, 3.08, 4.55]) B.box(0.07, 0.5, 0.07, "#78909C", 1.2, 0.25, z);      // (its posts: the rail hung in the air)
    B.col("rail", 1.16, 1.24, -1.4, 4.6);
    const BAL = ["#E53935", "#1E88E5", "#FDD835", "#43A047", "#8E24AA", "#FB8C00", "#FFFFFF"];
    for (let i = 0; i < 9; i++) { const z = -0.6 + i * 0.6; B.box(0.01, 1.1, 0.01, "#ECEFF1", 2.2 + (i % 2) * 0.3, 2.0, z); const s = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.2, 10, 8)), B.mat(BAL[i % BAL.length])); s.position.set(2.2 + (i % 2) * 0.3, 2.7 + (i % 3) * 0.12, z); s.scale.y = 1.2; rt.add(s); }
    SIGNS.greeters.forEach((t, i) => B.sign([t], 1.9, 1.75, -0.4 + i * 1.3, 1.1, 0.34, { bg: "#FFFFFF", fg: ["#C62828", "#1565C0", "#2E7D32", "#6A1B9A"][i], ry: -Math.PI / 2, font: 56, border: "#FFD54F" }));
    // THE KERB: glass doors (right wall) + the sherut sign
    B.box(0.12, 2.6, 2.4, "#B3E5FC", X1 - 0.07, 1.3, KERB.z).material = rt.own(new THREE.MeshStandardMaterial({ color: "#B3E5FC", transparent: true, opacity: 0.5 }));
    B.sign(SIGNS.exit, X1 - 0.15, 3.0, KERB.z, 2.4, 0.6, { bg: "#F9A825", fg: "#1B1B1B", ry: -Math.PI / 2, font: 64 });
    // DEPARTURES: TKA's desk on the back wall, security's podium, Gate C4
    B.box(2.4, 1.0, 0.7, "#ECEFF1", DESK.x, 0.5, DESK.z); B.box(2.5, 0.06, 0.8, "#1A237E", DESK.x, 1.03, DESK.z);
    B.sign(SIGNS.tka, DESK.x, 2.4, Z0 + 0.09, 2.4, 0.7, { bg: "#1A237E", fg: ["#FFD54F", "#FFFFFF"], font: 90, sizes: [1.2, 0.45], emissive: 0.3 });
    B.col("desk", DESK.x - 1.25, DESK.x + 1.25, DESK.z - 0.4, DESK.z + 0.4);
    B.box(0.8, 1.1, 0.5, "#455A64", SEC.x, 0.55, SEC.z - 0.6); B.col("sec", SEC.x - 0.45, SEC.x + 0.45, SEC.z - 0.9, SEC.z - 0.3);
    B.box(0.12, 2.6, 1.6, "#78909C", X1 - 0.07, 1.3, GATE.z);
    B.sign(["GATE C4 · TKA", "שער C4"], X1 - 0.15, 3.0, GATE.z, 1.6, 0.5, { bg: "#263238", fg: "#FFFFFF", ry: -Math.PI / 2, font: 64 });
    // benches (steel, with backs) along the front, out of the hall's first frame
    for (const bx of [5.2, 8.6]) { B.box(1.8, 0.08, 0.5, "#B0BEC5", bx, 0.45, Z1 - 0.55); B.box(1.8, 0.5, 0.06, "#90A4AE", bx, 0.72, Z1 - 0.3); B.box(0.06, 0.45, 0.45, "#78909C", bx - 0.8, 0.22, Z1 - 0.55); B.box(0.06, 0.45, 0.45, "#78909C", bx + 0.8, 0.22, Z1 - 0.55); B.col("bench" + bx, bx - 0.95, bx + 0.95, Z1 - 0.85, Z1); }
    B.bake();
    // ── people ──
    const C = d.crowd = new Crowd(set, models.airportTerminalProps, { fullMax: tier() === "low" ? 8 : 12 });
    d.A = {};
    PC.zs.forEach((z, i) => { d.A["pc" + i] = C.add({ id: "pc" + i, look: i ? "woman" : "man", x: PC.x, z: z - 1.45, ry: 0, top: "#37474F", named: true }); });
    d.A.tka = C.add({ id: "tkaTLV", look: "woman", x: DESK.x - 0.3, z: DESK.z - 0.55, ry: 0, top: "#1A237E", hair: "#212121", named: true });
    d.A.sec = C.add({ id: "secTLV", look: "man", x: SEC.x, z: SEC.z - 1.1, ry: 0, top: "#263238", named: true });
    for (let i = 0; i < 7; i++) C.add({ look: i % 3 === 2 ? "kid" : i % 2 ? "woman" : "man", x: 2.0 + (i % 2) * 0.6, z: -0.8 + i * 0.75, ry: -Math.PI / 2, pose: { hold: i % 2 === 0, cheer: i === 3 }, seed: 0.13 * i + 0.2 });
    for (let i = 0; i < 4; i++) C.add({ look: i % 2 ? "woman" : "man", x: 5.4 + i * 1.6, z: 3.6 - (i % 2) * 0.8, ry: Math.PI * (i % 2), bag: true, seed: 0.31 * i + 0.1 });
    // where she starts: off the plane (arriving) or in the hall
    if (BG.arriving) { rt.lulu.obj.position.set(X0 + 4.2, 0, -1.2);      // (room for the lens behind her: a phone held upright swung away to the fountain, and passport control was out of the picture)
        rt.lulu.obj.rotation.y = Math.PI / 2; d.stamped = false; }
    else { rt.lulu.obj.position.set(7.0, 0, 0.6); rt.lulu.obj.rotation.y = -Math.PI / 2; d.stamped = true; }      // (from the street: facing the hall; it was the other way round, and the people at the rail stood between her and the lens)
    setLanes(d, d.stamped);
    BG.arriving = false;
    // ── hotspots ──
    PC.zs.forEach((z, i) => rt.hot({ id: "bgPassport" + i, x: PC.x - 1.2, z: z - 0.2, r: 1.3, label: () => d.stamped ? "🛂 Look back at passport control (stamped!)" : "🛂 Go to passport control", action: r => passport(r, i) }));
    // 📦 a courier favour: the person it's for waits at the rail with a sign (courier.js)
    const bx = CO.box();
    if (bx) {
        d.A.courier = C.add({ id: "courierTo", look: bx.id === "sweater" ? "man" : "woman", x: 1.75, z: 3.4, ry: -Math.PI / 2, pose: { hold: true }, top: "#AD1457", named: true });
        kit(rt).sign([bx.sign], 1.95, 1.95, 3.4, 1.3, 0.36, { bg: "#FFFFFF", fg: "#AD1457", ry: -Math.PI / 2, font: 56, border: "#F48FB1" });
    }
    rt.hot({ id: "bgGreeters", x: 0.4, z: 1.6, r: 1.6, label: () => (CO.box() && d.stamped ? fill(COURIER.handLabel, { to: CO.box().to }) : "🎈 Look at the crowd with balloons"),
        action: async r => { if (CO.box() && d.stamped) { const p = d.A.courier; if (p) { p.talkT = 99; p.faceTo = r.lulu.obj.position; } await CO.deliver(r); if (p) { p.talkT = 0; p.faceTo = null; } return; } return r.say("Lulu", pick(L.bgHall), { emoji: "🎈" }); } });
    rt.hot({ id: "bgKerb", x: KERB.x - 1.2, z: KERB.z, r: 1.6, label: () => (ctx.sherut && ctx.sherut.on && ctx.sherut.rest() ? ctx.sherut.label() : `🚐 Get a ride at the curb · ${destLine()}`), action: r => kerb(r) });
    rt.hot({ id: "bgDesk", x: DESK.x, z: DESK.z + 1.1, r: 1.4, label: () => `🎫 TKA · ${statusHere()}`, action: r => desk(r) });
    rt.hot({ id: "bgSec", x: SEC.x, z: SEC.z + 0.2, r: 1.2, label: "🛂 Go through security", action: r => security(r) });
    rt.hot({ id: "bgGate", x: GATE.x - 1.1, z: GATE.z, r: 1.4, label: () => `🛫 Gate C4 · ${statusHere()}`, action: r => gate(r) });
    rt.askLeave = async () => { await kerb(rt); };
    rt.every(0.25, 0.25, () => { if (d.line) d.line.tick(0.25); gateTick(rt); }, { gate: false, mine: true });
    BG.room = rt;
    rt.wait(1.2).then(() => { if (!rt.disposed && !d.stamped) rt.bubble("Shalom, Israel! …Okay. Passport control first.", rt.lulu.obj, 2.6); });
    emit("abroad:benGurion", { in: true });
}
function setLanes(d, open) { for (const c of d.gate) c.on = !open; }
const statusHere = () => { const st = TK.status(); return st.phase === "none" ? "flights home" : st.phase === "open" ? "pick your flight home" : `${st.f.no} · ${st.phase === "missed" ? "missed" : st.left > 0 ? "departs in " + TK.mmss(st.left) : "gone"}`; };
function destLine() { const D = ctx.abroad ? ctx.abroad.destinations() : []; return D.length ? D.map(x => x.name).join(" · ") : "sherut"; }

async function passport(rt, i) {
    const d = rt.data, o = SAY(L.bg), who = d.A["pc" + i];
    if (d.stamped) return rt.say(L.bg.who, "You're stamped. Go! Israel is that way. All of it.", o);
    if (d.line && !d.line.done) return;
    const z = PC.zs[i];
    d.line = new Line(rt, d.crowd, { id: "bgpc", ahead: LINES.tlvPassport.ahead, step: LINES.tlvPassport.step, face: Math.PI / 2,
        slot: k => (k === 0 ? { x: PC.x - 1.2, z: z - 0.2 } : { x: PC.x - 1.2 - k * 0.8, z: z - 0.2 }),
        exit: { x: PC.x + 2.5, z: z + 0.4 },
        onTurn: async () => {
            d.line = null;
            if (who) { who.talkT = 99; who.faceTo = rt.lulu.obj.position; }
            await rt.say(L.bg.who, pick(L.bgHello), o);
            if (rt.disposed) return;
            await CO.customs(rt, o);
            if (rt.disposed) return;
            const lane = d.gate[i]; if (lane) lane.on = false;          // (🟩 trade's "nothing to declare" is walked: past his booth)
            await runTripHooks("customs", rt, { at: "tlv", sp: o, officer: who, booth: { from: { x: PC.x - 1.2, z: z - 0.2 }, to: { x: PC.x + 3.0, z: z - 0.2 }, desk: { x: PC.x, z: z + 0.6 },
                cam: (look, between) => { const at = [PC.x + 4.8, 2.5, z + 1.7], up = [PC.x + 5.4, 2.55, z + 1.9]; return { pos: at, look: between(at, 1.5), fov: 36, up: { pos: up, look: between(up, 1.35), fov: 54 } }; } } });
            if (rt.disposed) return;
            d.stamped = true; setLanes(d, true);
            emit("stat", { id: "abroadStampsTLV", n: 1 });
            note("stamp", {});
            rt.burst(new THREE.Vector3(PC.x, 1.3, z - 0.6), ["#0D47A1", "#FFFFFF"], 8, 1.2, 0.05);
            await rt.say(L.bg.who, L.bgStamp, o);
            if (who) { who.talkT = 0; who.faceTo = null; }
            if (!rt.disposed && rt.lulu.obj.position.x < PC.x + 1.5) rt.walkTo(PC.x + 1.6, z + 0.1, 2);
        },
        onLost: () => { d.line = null; } });
    await d.line.join();
}
/** 🚐 The kerb: a city (stage 2 registers its own) — or the driver's "next week". */
async function kerb(rt) {
    const o = SAY(L.bgKerb), D = ctx.abroad ? ctx.abroad.destinations() : [];
    if (!rt.data.stamped) return rt.say("Lulu", "Passport control first. They're very nice. Very fast. Very loud.", { emoji: "🛂" });
    if (!D.length) return rt.say(L.bgKerb.who, pick(L.bgKerbNone), o);
    // (Shabbos, Yom Tov: the van rests here too. Nobody says "get in": the same quiet question as at every stop, then the card)
    const quiet = !!(ctx.sherut && ctx.sherut.on && ctx.sherut.rest()), Dq = quiet ? D.filter(x => x.id !== "rental") : D;
    if (quiet) { const j = await rt.choose("", REST.ask, Dq.map(x => x.name).concat("Not now"), { emoji: "🕯️" }), to = Dq[j]; if (rt.disposed || !to) return; note("kerb", { to: to.id }); rt.opts.exit = () => { if (!ctx.sherut.ride({ from: "benGurion", to: to.id, pay: 0 })) ctx.abroad.startAbroad(); }; rt.leave(); return; }
    const i = await rt.choose(L.bgKerb.who, "Where to, motek?", D.map(x => `${x.emoji || "🚐"} ${x.name}${x.line ? " · " + x.line : ""}`).concat(["‹ Not yet"]), o);
    if (rt.disposed || i < 0 || i >= D.length) return;
    await rt.say(L.bgKerb.who, fill(L.bgKerbGo, { name: D[i].name }), o);
    note("kerb", { to: D[i].id });
    rt.opts.exit = () => ctx.sherut && ctx.sherut.on && ctx.sherut.ride({ from: "benGurion", to: D[i].id, pay: 0 }) ? null : transit(() => { S.at = D[i].id; arrive(() => D[i].go()).then(ok => { if (!ok) { S.at = "benGurion"; ctx.abroad.startAbroad(); } }); }, `🚐 → ${D[i].name}`, "the sherut");
    rt.leave();
}
async function desk(rt) {
    TK.offPlane();
    const o = SAY(L.tka), st = TK.status(), who = rt.data.A.tka;
    if (!S.ticket) {
        const k = await rt.choose(L.tka.who, "No ticket home? Motek. Standby on the next one — it's on us. Don't tell anyone.", ["🧍 Standby home, please", "‹ Not yet"], o);
        if (rt.disposed || k !== 0) return;
        TK.deport(); TK.advance("booked");
        return;
    }
    if (st.phase === "missed") {
        TK.markMissed();
        const r = TK.rebook("fee");
        return rt.say(L.tka.who, `${st.f.no} left without you. The way home changes free: ${r.f.no} at ${TK.clockOf(r.f.dep)}.`, o);
    }
    const pickReturn = async () => {
        const fl = TK.onSale("back");
        const i = await rt.choose(L.tka.who, L.bgDesk, fl.map(f => { const l = FLY.pals(f.k, "back"); return `🛫 ${f.no} · ${TK.clockOf(f.dep)} (in ${TK.mmss(f.dep - TK.nowS())})${l.length ? ` · 👯 ${FLY.names(l)}` : ""}`; }).concat(["‹ Not yet — I'm staying"]), o);
        if (rt.disposed || i < 0 || i >= fl.length) return;
        TK.pickBack(fl[i].k);
        note("pickBack", { k: fl[i].k });
        return rt.say(L.tka.who, `${fl[i].no}. Check in with me when you're ready to go — before ${TK.mmss(SKED.checkinClose)} to departure.`, o);
    };
    if (st.phase === "open") return pickReturn();
    if (st.phase === "booked") {
        const d = rt.data, biz = S.ticket.cls === "business";
        if (d.line && !d.line.done) return;
        // (ask first: she may want a later flight, or only be asking)
        const k = await rt.choose(L.tka.who, `${st.f.no} home. Check in now?`, ["✅ Check me in", "🔁 A different flight", "‹ Not yet"], o);
        if (rt.disposed || k < 0 || k > 1) return;
        if (k === 1) return pickReturn();
        d.line = new Line(rt, d.crowd, { id: "bgck", ahead: biz ? LINES.tlvCheckin.business : LINES.tlvCheckin.economy, step: LINES.tlvCheckin.step, face: Math.PI,
            slot: k => (k === 0 ? { x: DESK.x, z: DESK.z + 1.1 } : { x: DESK.x - 0.3, z: DESK.z + 1.1 + k * 0.75 }), exit: { x: DESK.x - 3, z: DESK.z + 2 },
            onTurn: async () => {
                d.line = null;
                const s = TK.status();
                if (s.phase === "missed") return desk(rt);
                const seat = TK.seatFor(s.f.k, S.ticket.cls);
                TK.advance("checkin", seat);
                if (who) { who.talkT = 2; }
                await rt.say(L.tka.who, `Boarding pass: ${s.f.no}, group ${seat.group}, seat ${seat.seat}. Security's right there, then Gate C4.`, o);
                await runTripHooks("checkin", rt, { dir: "back", agent: who, cls: S.ticket.cls, sp: o });     // (🧳 features/purpose: her suitcase)
            }, onLost: () => { d.line = null; } });
        return d.line.join();
    }
    return rt.say(L.tka.who, `${statusHere()}. Yalla!`, o);
}
async function security(rt) {
    const o = SAY(L.bgSec), st = TK.status();
    if (!S.ticket || st.phase !== "checkin") return rt.say(L.bgSec.who, st.phase === "booked" ? "Boarding pass first — TKA's desk." : "Flying? Boarding pass, please. No? Then have a lovely day in Israel.", o);
    await rt.say(L.bgSec.who, pick(L.bgSecQ), o);
    TK.advance("passport");          // (out of Israel there's one booth: this is it)
    note("security", {});
}
async function gate(rt) {
    const o = SAY(L.gate), st = TK.status();
    if (!S.ticket || !st.f) return rt.say(L.gate.who, "Gate C4. TKA to New York. You'll need a ticket — TKA's desk.", o);
    if (st.phase === "missed") return rt.say(L.gate.who, `${st.f.no} has gone, motek. TKA's desk will rebook you — free.`, o);
    if (st.phase === "booked" || st.phase === "checkin") return rt.say(L.gate.who, st.phase === "booked" ? "Check in at TKA's desk first." : "Security first — the man with the questions.", o);
    if (st.phase !== "passport") return;
    const g = TK.groupNow(st.f);
    if (g < st.group) {
        // (ci/freedom: board early — the agent decides, once a leg; no → the last group)
        const k = await rt.choose(L.gate.who, fill(L.gateNotYet, { group: st.group, now: g || "nobody yet" }), [L.early.wait, L.early.try], o);
        if (rt.disposed || k !== 1) return;
        const r = TK.tryEarly(g);
        await rt.say(L.gate.who, fill(pick(r.ok ? L.early.ok : L.early.no), { group: r.group }), o);
        if (!r.ok || rt.disposed) return;
    }
    TK.HOLD.k = st.f.k;
    FLY.claim(st); st.seat = S.ticket.back.seat || st.seat;
    try { await rt.say(L.gate.who, fill(L.gateBoard, { group: st.group, seat: st.seat }), o); } catch (e) { TK.HOLD.k = null; throw e; }
    if (rt.disposed) { TK.HOLD.k = null; return; }
    TK.advance("boarded"); FLY.publish();
    note("board", { k: st.f.k });
    emit("abroad:board", { k: st.f.k, dir: "back" });
    // (ci/jfk2: through Gate C4's door and down the jet bridge — the same one entry as JFK's gate 18)
    return boardVia(rt, { f: st.f, seat: st.seat, walk: [[GATE.x - 0.3, GATE.z]], door: `Gate C4 · ${st.f.no}`, line: `${st.f.no} · TLV → JFK`, sub: "Boarding…",
        next: () => enterRoom("tkaCabin", { exit: () => { } }) });
}
function gateTick(rt) {
    const d = rt.data, st = TK.status();
    if (!S.ticket || st.dir !== "back" || !st.f) return;
    if (st.phase === "missed" && S.ticket.back.missedK !== st.f.k) { TK.markMissed(); rt.bubble(`Final call for ${st.f.no}… the doors are closed.`, rt.lulu.obj, 2.6); }
    const g = TK.groupNow(st.f);
    if (g > (d.called || 0) && g <= SKED.groups && st.left > SKED.gateClose) { d.called = g; if (d.A.sec) rt.bubble(`Now boarding ${st.f.no} to New York — group ${g}!`, d.A.sec.anchor, 2.4); }
}
function tick(rt, dt) { const d = rt.data; if (d.crowd) { d.crowd.update(dt, rt.set.camera); if (!rt.auto) d.crowd.push(rt.lulu.obj.position, 0.32); } }
function dispose(rt) { const d = rt.data; if (d.line) d.line.done = true; if (d.crowd) d.crowd.dispose(); BG.room = null; emit("abroad:benGurion", { in: false }); }
export { def as bgDef };
