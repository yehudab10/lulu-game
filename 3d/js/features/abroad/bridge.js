// features/abroad/bridge.js — 🛫 THE JET BRIDGE (ci/jfk2; the owner, 2026-12-06: "make it like an actual airport where you
// have to walk down the tube"). A small code-built room on the interiors engine (like the cabin): the tube runs along −z from
// the gate's door — flat, then sloping down to the plane — ribbed walls, a lit strip down the ceiling, small windows onto the
// apron and TKA's nose, the accordion where it meets the plane, the plane's open door with a flight attendant in it. She
// WALKS it (stick / keys / touch), behind a few passengers with bags who shuffle on (walk, pause, walk — never dead time,
// ~15–20 s); at the door the attendant says one line, and she steps into the cabin. Reversed on landing (way "off"): out of
// the plane's door and UP the tube, into the terminal.
//   ONE ENTRY for every boarding (JFK, Ben Gurion; business / the private jet later — ci/power):
//     ctx.abroad.boardVia(rt, { f, walk: [[x, z]…], next, line, sub })   — from a gate room: she walks `walk`, through the door
//     bridge.walk({ way: "on" | "off", f, seat, next, line, sub })          — from behind the travel card (the cabin's landing)
//   `next()` runs behind the card at the far end (the cabin / ctx.abroad.landed). Friends on the same flight share the tube
//   (features/together SHARED.tkaBridge = the flight, like the cabin).
// Its own lens on the tube's axis (behind her, at a fixed height under the ceiling: it never touches a wall, never pumps).
// Draws: the shell baked (1), the windows' glass (1), the light strip (1), the plane (1), the people (instanced, ~5).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior } from "../interiors/engine.js";
import { input } from "../../input.js";
import { SHARED } from "../together/rooms.js";
import { Crowd } from "../airport/terminal-crowd.js";
import { L, BRIDGE as BR0 } from "./data.js";
import * as TK from "./tickets.js";
import { kit, transit, enterRoom } from "./kit.js";

const W = BR0.half, HH = BR0.high, Z0 = BR0.flat, ZS = -BR0.len, ZA = ZS - BR0.acc, SL = BR0.slope;
const YS = ZS * SL;                                    // (the floor's drop at the foot of the slope)
/** The floor's height at z (flat by the terminal, down the slope, flat again through the accordion). */
export const ground = z => (z >= 0 ? 0 : z <= ZS ? YS : z * SL);
export const BR = { room: null, log: [], last: null };
const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));

const def = defineInterior({
    id: "tkaBridge", name: "the jet bridge", short: "the jet bridge", emoji: "✈️",
    title: "✈️ GATE 18 · TKA", tagline: "Mind the gap",
    model: "homesKit", models: ["airportTerminalProps", "npcMan", "npcWoman", "npcKid", "copPerson"],
    music: "../story-relax.mp3", light: "indoor", sky: "#BFE3F7",
    cam: { fixed: true }, walkSpeed: 2.6, noWalkOut: true, sharedLife: false,
    ground: (x, z) => ground(z),
    build, tick, luluPost, dispose,
});
SHARED.tkaBridge = () => { const st = TK.status(); return st.f ? st.f.no.replace(/\s/g, "") + "-" + st.f.k : null; };

/** Into the tube from behind the travel card. o: { way: "on" | "off", f (the flight), seat, next(), line, sub } */
export function walk(o = {}) {
    const f = o.f || TK.status().f || TK.flight(0, "out");
    def.title = `✈️ ${o.way === "off" ? "ARRIVALS" : String(f.gate || "Gate 18").toUpperCase()} · ${f.no}`;
    def.tagline = o.way === "off" ? `Welcome to ${f.to.replace(/ *\(.*\)$/, "")}` : `${f.from} → ${f.to.replace(/ *\(.*\)$/, "")}`;
    BR.last = { way: o.way || "on", k: f.k, at: Date.now() };
    BR.log.push(BR.last); if (BR.log.length > 20) BR.log.shift();
    return enterRoom("tkaBridge", { exit: () => { }, way: o.way || "on", f, seat: o.seat, next: o.next, line: o.line, sub: o.sub });
}
/** From a gate room: she walks `walk` (the podium → the door), then the tube behind a short card. → a promise */
export async function boardVia(rt, o = {}) {
    const f = o.f || TK.status().f;
    rt.busy = true;
    try { for (const [x, z] of o.walk || []) { if (rt.disposed) return; await rt.walkTo(x, z, 3.2); } }
    finally { if (!rt.disposed) rt.busy = false; }
    if (rt.disposed) return;
    rt.opts.exit = () => transit(() => walk({ way: "on", f, seat: o.seat, next: o.next, line: o.line, sub: o.sub }), o.door || `${f.gate} · ${f.no}`, "Down the jet bridge…", 0.6);
    rt.opts.from = "abroad";
    rt.leave();
}

function build(rt) {
    rt.root.visible = false;
    const d = rt.data, o = rt.opts, B = kit(rt), on = o.way !== "off";
    d.on = on; d.f = o.f || TK.flight(0, "out"); d.done = false; d.said = false; d.t = 0;
    const set = rt.set;
    set.hemi.color.set("#FFF8EC"); set.hemi.groundColor.set("#8E8A84"); set.hemi.intensity = 1.6; set.sun.intensity = 1.0;
    set.sun.position.set(-6, 14, 4);
    // ── the tube: sections down its length (the sloped ones tilted), ribs, windows on both walls every other section ──
    const th = Math.atan(SL), STEP = 1.34;
    const sec = (za, zb, k) => {
        const zc = (za + zb) / 2, len = za - zb, tilt = zc < 0 && zc > ZS, y0 = ground(zc);
        const bx = (w, h, dd, c, x, y, z = zc) => { const m = B.box(w, h, dd, c, x, ground(z) + y, z); if (tilt) m.rotation.x = -th; return m; };
        bx(2 * W + 0.24, 0.1, len + 0.02, "#2B3A8F", 0, -0.05);                                         // the carpet
        bx(2 * W + 0.24, 0.1, len + 0.02, "#E9E5DC", 0, HH + 0.05);                                      // the ceiling
        const win = zc < Z0 - 1.2, WY0 = 0.92, WY1 = 1.78, wz = 0.78, side = (len - wz) / 2, wy = (WY0 + WY1) / 2;
        for (const s of [-1, 1]) {
            const x = s * (W + 0.06);
            if (!win) bx(0.12, HH, len + 0.02, "#D6D0C4", x, HH / 2);
            else {
                bx(0.12, WY0, len + 0.02, "#D6D0C4", x, WY0 / 2);                                        // under the window
                bx(0.12, HH - WY1, len + 0.02, "#D6D0C4", x, WY1 + (HH - WY1) / 2);                      // over it
                bx(0.12, WY1 - WY0, side, "#D6D0C4", x, wy, zc + wz / 2 + side / 2);                   // beside it
                bx(0.12, WY1 - WY0, side, "#D6D0C4", x, wy, zc - wz / 2 - side / 2);
                bx(0.06, 0.06, wz + 0.12, "#7D786F", x - s * 0.07, WY0 - 0.02, zc); bx(0.06, 0.06, wz + 0.12, "#7D786F", x - s * 0.07, WY1 + 0.02, zc);   // its frame
                bx(0.06, WY1 - WY0 + 0.1, 0.06, "#7D786F", x - s * 0.07, wy, zc + wz / 2 + 0.03); bx(0.06, WY1 - WY0 + 0.1, 0.06, "#7D786F", x - s * 0.07, wy, zc - wz / 2 - 0.03);
                d.wins.push({ x: x - s * 0.02, y: y0 + wy, z: zc, s, w: wz, h: WY1 - WY0 });
            }
            bx(0.04, 0.14, len + 0.02, "#A9A397", s * (W - 0.01), 0.07);                                  // the kick strip
        }
        // the ribs: a frame round the tube twice a section (a shade darker, standing in a little — the corrugated tube)
        for (const zr of [za - 0.04, zc - (win ? wz / 2 + 0.22 : 0)]) {
            bx(0.08, HH, 0.08, "#A39D8F", -W + 0.02, HH / 2, zr); bx(0.08, HH, 0.08, "#A39D8F", W - 0.02, HH / 2, zr);
            bx(2 * W, 0.08, 0.08, "#A39D8F", 0, HH - 0.02, zr);
        }
    };
    d.wins = [];
    let k = 0;
    for (let za = Z0; za > ZS + 0.01; za -= STEP) { const zb = Math.max(ZS, za - STEP); if (za > 0 && zb < 0) { sec(za, 0, k++); sec(0, zb, k++); } else sec(za, zb, k++); }
    // the terminal end: a wall with the gate's door frame (seen if she turns round)
    B.box(2 * W + 0.4, HH + 0.3, 0.12, "#CFC9BD", 0, (HH + 0.3) / 2, Z0 + 0.06);
    B.box(1.3, 2.1, 0.04, "#FFF3D6", 0, 1.05, Z0 - 0.0);
    // ── the accordion: dark rings, a little wider, where the bridge meets the plane ──
    for (let i = 0, z = ZS; z > ZA + 0.05; i++, z -= 0.24) {
        const c = i % 2 ? "#5E646B" : "#7C838A", g = 0.07 + (i % 2) * 0.05;
        B.box(0.1, HH + 0.2, 0.25, c, -(W + g), YS + HH / 2, z - 0.12); B.box(0.1, HH + 0.2, 0.25, c, W + g, YS + HH / 2, z - 0.12);
        B.box(2 * (W + g) + 0.1, 0.1, 0.25, c, 0, YS + HH + 0.05 + g * 0.5, z - 0.12);
    }
    B.box(2 * W + 0.3, 0.1, ZS - ZA + 0.1, "#4A4F55", 0, YS - 0.05, (ZS + ZA) / 2);                      // the plate under the accordion
    // ── the plane: the fuselage side across the tube's end, its open door, the nose off to the left (seen from the windows) ──
    const FR = 2.1, FY = YS + 0.78, FZ = ZA - FR - 0.02;          // (the door's sill at the floor: 0.78 under the fuselage's middle)
    {
        const parts = [];
        const add = (geo, hex) => { const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute("color", new THREE.BufferAttribute(a, 3)); parts.push(geo.index ? geo.toNonIndexed() : geo); };
        const fus = new THREE.CylinderGeometry(FR, FR, 30, 28, 1, true); fus.rotateZ(Math.PI / 2); fus.translate(5, FY, FZ); add(fus, "#F3F5F7");
        const nose = new THREE.SphereGeometry(FR, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2); nose.rotateZ(Math.PI / 2); nose.scale(1.7, 1, 1); nose.translate(-10, FY, FZ); add(nose, "#F3F5F7");
        const band = (t0, t1, hex, r) => { const q = new THREE.CylinderGeometry(FR + r, FR + r, 30, 28, 1, true, Math.PI * t0, Math.PI * (t1 - t0)); q.rotateZ(Math.PI / 2); q.translate(5, FY, FZ); add(q, hex); };
        band(-0.075, 0, "#1A237E", 0.01); band(0, 0.022, "#FFC107", 0.012); band(-0.5, -0.2, "#C9CED4", 0.008);      // TKA's navy cheatline + its gold pinstripe, the grey belly
        const cock = new THREE.BoxGeometry(0.9, 0.36, 2.6); cock.rotateZ(-0.35); cock.translate(-12.4, FY + 0.85, FZ); add(cock, "#1C2733");
        for (let i = 0; i < 12; i++) { const w = new THREE.BoxGeometry(0.28, 0.34, 0.1); w.translate(i < 3 ? -6.4 + i * 1.1 : 1.6 + i * 1.1, FY + 0.5, FZ + Math.sqrt(FR * FR - 0.25) + 0.02); add(w, "#2A3644"); }
        // the open door: the cabin's warm light inside, the door itself swung back along the skin
        const door = new THREE.BoxGeometry(1.0, 1.95, 0.1); door.translate(0, YS + 0.97, ZA - 0.04); add(door, "#FFF1D0");
        const leaf = new THREE.BoxGeometry(0.95, 1.95, 0.12); leaf.translate(-1.35, YS + 0.97, ZA - 0.12); add(leaf, "#E6E9ED");
        const sill = new THREE.BoxGeometry(1.2, 0.08, 0.5); sill.translate(0, YS - 0.02, ZA - 0.2); add(sill, "#9EA6AE");
        const geo = rt.own(mergeGeometries(parts));
        for (const p of parts) p.dispose();
        const m = new THREE.Mesh(geo, rt.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide })));
        m.name = "TkaPlane"; rt.add(m);
        d.plane = m;
    }
    // ── outside: the apron far below, painted lines, the terminal's glass wall behind ──
    B.box(90, 0.1, 80, "#7E868D", 0, -3.4, -10);
    for (let i = 0; i < 6; i++) B.box(0.25, 0.02, 9, "#FFD54F", -3 - i * 4.5, -3.33, -10);
    B.box(40, 0.02, 0.25, "#FFFFFF", 0, -3.33, -2.0);
    B.box(30, 7, 0.4, "#9FB8C9", 0, 0.0, Z0 + 0.9);                                                      // the terminal's glass wall
    for (let i = 0; i < 4; i++) B.box(1.6, 1.2, 1.0, ["#FFC107", "#E53935", "#90A4AE", "#FFC107"][i], 6 + i * 2.2, -2.8, -6 - i * 1.7);    // baggage carts
    B.bake();
    // the windows' glass: one merged, faintly blue mesh
    {
        const gs = [];
        for (const w of d.wins) { const q = new THREE.PlaneGeometry(w.w, w.h); q.rotateY(w.s > 0 ? -Math.PI / 2 : Math.PI / 2); q.translate(w.x, w.y, w.z); gs.push(q); }
        if (gs.length) {
            const gm = new THREE.Mesh(rt.own(mergeGeometries(gs)), rt.own(new THREE.MeshBasicMaterial({ color: "#7FC3EA", transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })));
            for (const q of gs) q.dispose();
            rt.add(gm);
        }
    }
    // the ceiling's light strip (one merged, unlit mesh down the tube)
    {
        const ls = [];
        for (let z = Z0 - 0.4; z > ZS + 0.2; z -= 0.9) { const q = new THREE.BoxGeometry(0.1, 0.02, 0.62); if (z < 0) q.rotateX(-Math.atan(SL)); q.translate(0, ground(z) + HH - 0.005, z); ls.push(q); }
        const lm = new THREE.Mesh(rt.own(mergeGeometries(ls)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFF3D6" })));
        for (const q of ls) q.dispose();
        rt.add(lm);
    }
    // ── people: the flight attendant in the plane's door, a few passengers with bags ahead of her ──
    const C = d.crowd = new Crowd(set, models.airportTerminalProps, { fullMax: tier() === "low" ? 5 : 8 });
    d.fa = C.add({ id: "fa", look: "woman", x: on ? 0.32 : -0.3, z: ZA + 0.35, y: YS, ry: 0, top: "#1A237E", hair: "#4E342E", named: true, collide: true });
    d.fa.homeRy = d.fa.ry;
    d.pax = [];
    const n = BR0.ahead;
    for (let i = 0; i < n; i++) {
        const z = on ? -0.8 - i * 1.3 : ZA + 4.3 + i * 1.3;
        const a = C.add({ look: i === 1 ? "woman" : i === 2 ? "kid" : "man", x: (i % 2 ? 0.12 : -0.1), z, y: ground(z), ry: on ? Math.PI : 0, bag: i !== 2, seed: 0.23 * i + 0.11 });
        d.pax.push({ a, wait: 0.4 + i * 0.5, next: BR0.every[0] + i * 0.4 });
    }
    // ── Lulu: at the gate's end (on) or in the plane's door (off) ──
    const L0 = rt.lulu.obj;
    if (on) { L0.position.set(0, 0, Z0 - 2.2); L0.rotation.y = Math.PI; rt.yaw = 0; }
    else { L0.position.set(0, YS, ZA + 2.9); L0.rotation.y = 0; rt.yaw = Math.PI; }
    rt.bounds = { x0: -W + 0.3, x1: W - 0.3, z0: ZA + 0.55, z1: Z0 - 0.45 };
    rt.askLeave = async () => { await rt.say("Lulu", on ? L.bridgeBack : L.bridgeUp, { emoji: "🛫" }); };
    if (!on) rt.wait(0.6).then(() => { if (!rt.disposed) rt.bubble(L.bridgeBye, d.fa.anchor, 2.6); });
    rt.updateCamera = (dt, snap) => lens(rt, dt, snap);
    BR.room = rt;
    emit("abroad:bridge", { in: true, way: o.way || "on", k: d.f.k });
}

// ── per frame: the queue shuffles on, the attendant's line, the far end ──
function tick(rt, dt) {
    const d = rt.data, C = d.crowd, L0 = rt.lulu.obj.position;
    if (!C) return;
    d.t += dt;
    const on = d.on, endZ = on ? ZA + 0.3 : Z0 - 0.3;
    // the passengers: walk, a short pause now and then (a real boarding queue), each keeps a step off the one ahead
    for (let i = 0; i < d.pax.length; i++) {
        const p = d.pax[i], a = p.a;
        if (a.gone) continue;
        const ahead = i > 0 ? d.pax[i - 1].a : null;
        const gap = ahead && !ahead.gone ? Math.abs(ahead.z - a.z) : 99;
        if (p.wait > 0) p.wait -= dt;
        const go = p.wait <= 0 && gap > 1.0;
        if (go) {
            if (!a.target) a.target = { x: a.x, z: endZ + (on ? -0.3 : 0.3), speed: BR0.pace, res: null };
            p.next -= BR0.pace * dt;
            if (p.next <= 0) { p.next = BR0.every[0] + Math.random() * (BR0.every[1] - BR0.every[0]); p.wait = BR0.pause; a.target = null; }
        } else a.target = null;
        a.y = ground(a.z);
        if (on ? a.z <= endZ : a.z >= endZ) C.remove(a);
    }
    C.update(dt, rt.set.camera);
    C.push(L0, 0.32);
    // the attendant: one line when she's close (boarding) — the bubble, no dialog
    if (on && !d.said && L0.z < ZA + 3.6) { d.said = true; d.fa.faceTo = rt.lulu.obj.position; rt.bubble(fill(L.bridgeHi, { seat: rt.opts.seat || TK.status().seat || "6A" }), d.fa.anchor, 2.6); }
    // the far end: through the plane's door (on) / into the terminal (off)
    if (!d.done && !rt.leaving && (on ? L0.z < ZA + 0.75 : L0.z > Z0 - 0.6)) finish(rt);
}
function finish(rt) {
    const d = rt.data, o = rt.opts;
    d.done = true;
    emit("abroad:bridged", { way: d.on ? "on" : "off", k: d.f.k, t: d.t });
    if (BR.last) BR.last.t = d.t;
    const next = typeof o.next === "function" ? o.next : () => { };
    rt.opts.exit = () => transit(next, o.line || (d.on ? `${d.f.no} · ${d.f.from} → ${d.f.to.replace(/ *\(.*\)$/, "")}` : `🛬 ${d.f.to.replace(/ *\(.*\)$/, "")}`), o.sub || (d.on ? "Boarding…" : ""), 0.7);
    rt.leave();
}
function dispose(rt) { const d = rt.data; if (d.crowd) d.crowd.dispose(); BR.room = null; emit("abroad:bridge", { in: false }); }
/** The queue: she can't squeeze past the passenger in front of her (a step behind them — the tube is one person wide). */
function luluPost(rt) {
    const d = rt.data, P = rt.lulu.obj.position;
    if (!d.pax) return;
    let last = null;
    for (const p of d.pax) if (!p.a.gone && (d.on ? p.a.z < P.z + 0.2 : p.a.z > P.z - 0.2)) { if (!last || (d.on ? p.a.z > last.z : p.a.z < last.z)) last = p.a; }
    if (!last) return;
    const lim = d.on ? last.z + 0.78 : last.z - 0.78;
    if (d.on ? P.z < lim : P.z > lim) { P.z = lim; if (d.on ? rt.vel.z < 0 : rt.vel.z > 0) rt.vel.z = 0; }
}

// ── the tube's lens: behind her on the axis, under the ceiling, looking down the tube ──
const CV = new THREE.Vector3(), CL = new THREE.Vector3(), CT = new THREE.Vector3();
function lens(rt, dt, snap) {
    const cam = rt.set.camera, P = rt.lulu.obj.position, up = cam.aspect < 1, s = rt.data.on ? 1 : -1;
    // (over her right shoulder, so the tube ahead shows past her — upright her back filled the middle of the picture)
    const back = up ? 2.7 : 2.9, sh = 0.34 * s;
    const cz = Math.max(ZA + 0.5, Math.min(Z0 - 0.2, P.z + s * back));
    const lx = input.lookX || 0, ly = input.lookY || 0;
    CV.set(sh + P.x * 0.2, ground(cz) + 1.92, cz);
    CT.set(-sh * 0.4 + P.x * 0.3 + lx * 0.8 * s, P.y + 0.85 + ly * 0.5, P.z - s * 4.0);
    const fov = up ? 74 : 60;
    const k = snap ? 1 : 1 - Math.exp(-dt * 8);
    cam.position.lerp(CV, k);
    if (snap) CL.copy(CT); else CL.lerp(CT, k);
    cam.lookAt(CL);
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
}
export { def as bridgeDef, HH as BRIDGE_HIGH, W as BRIDGE_HALF, Z0 as BRIDGE_Z0, ZA as BRIDGE_ZA };
