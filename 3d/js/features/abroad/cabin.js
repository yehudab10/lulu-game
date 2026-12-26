// features/abroad/cabin.js — 💺 THE CABIN (a code-built room on the interiors engine: one baked mesh for the shell + seats,
// ONE merged mesh for the windows sharing one sky texture, the passengers on homes' instanced rigs via the terminal's Crowd).
// Her seat (economy: a window seat in rows 4–9; business: a seat that lies flat in row 1–2), the sky going past, the seat-back
// map, the kosher meal (double-wrapped), her neighbour; ✋ in her seat = one menu; 😴 after a few seconds = sleep till we land.
// Friends who booked the same flight share it (features/together SHARED.tkaCabin = the flight). Landing → the next room.
// The shell is a whole tube (ci/israel1b): both seat banks, a curved ceiling with the overhead bins + the aisle light strips
// (the shell baked = 1 draw, the lights = 1), framed from the aisle so it fills a phone upright. 🪟 THE WINDOW VIEW: the lens
// at her window — the wing (TKA's winglet), the sky + clouds going past, and on the way in the coast coming up — by itself
// for a few seconds after takeoff + before landing, or from her seat's menu (an outside group, drawn only then: ~5 draws).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit, css } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { input } from "../../input.js";
import { SHARED } from "../together/rooms.js";
import { Crowd } from "../airport/terminal-crowd.js";
import { L, CABIN, SKED, FLY as FLYN } from "./data.js";
import { S } from "./region.js";
import * as TK from "./tickets.js";
import { kit, transit, cardShow } from "./kit.js";
import { walk as bridgeWalk } from "./bridge.js";
import * as FLY from "./fly.js";

const X0 = -8.2, X1 = 8.2, ZW = -1.95, ZF = 3.05, PITCH = 0.86, ROW0 = -6.6, AISLE = 0.55;
const ceilY = z => 2.12 + 0.5 * Math.sin(Math.PI * Math.max(0, Math.min(1, (z - ZW) / (ZF - ZW))));
const rowX = r => ROW0 + (r - 1) * PITCH;
export const CB = { landed: null, log: [] };
const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";

const def = defineInterior({
    id: "tkaCabin", name: "the plane", short: "the plane", emoji: "✈️",
    title: "✈️ TKA · IN FLIGHT", tagline: "Please remain seated",
    model: "homesKit", models: ["airportTerminalProps", "npcMan", "npcWoman", "npcKid", "copPerson"],
    music: "../story-relax.mp3", light: "indoor", sky: "#B9B3C9",
    // (the camera is the cabin's own — seatCam below: her face, or her window; fixed = the free orbit stays off)
    cam: { dist: 3.6, height: 2.0, lookY: 0.9, clampX: 6.5, fixed: true }, walkSpeed: 2.2, noWalkOut: true, sharedLife: false,
    build, tick, luluPost, dispose,
});
SHARED.tkaCabin = () => { const st = TK.status(); return st.f ? st.f.no.replace(/\s/g, "") + "-" + st.f.k : null; };

function skyTexture() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 128;
    const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#4F8FD9"); gr.addColorStop(0.65, "#A9D3F5"); gr.addColorStop(1, "#E3F2FD");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 128);
    g.fillStyle = "rgba(255,255,255,0.92)";
    for (let i = 0; i < 9; i++) { const x = (i * 61) % 512, y = 70 + (i * 37) % 40; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 16, y - (k % 2) * 6, 22, 10, 0, 0, Math.PI * 2); g.fill(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
    return t;
}
function mapCanvas() { const c = document.createElement("canvas"); c.width = 256; c.height = 128; return c; }
function drawMap(c, u) {
    const g = c.getContext("2d");
    g.fillStyle = "#0D2747"; g.fillRect(0, 0, 256, 128);
    g.fillStyle = "#2E5E8C"; g.fillRect(0, 84, 256, 44);        // the ocean's a band, the map's a cartoon
    g.strokeStyle = "#FFD54F"; g.lineWidth = 3; g.setLineDash([6, 6]);
    g.beginPath(); g.moveTo(24, 92); g.quadraticCurveTo(128, 18, 232, 82); g.stroke(); g.setLineDash([]);
    const t = Math.max(0, Math.min(1, u)), x = (1 - t) * (1 - t) * 24 + 2 * (1 - t) * t * 128 + t * t * 232, y = (1 - t) * (1 - t) * 92 + 2 * (1 - t) * t * 18 + t * t * 82;
    g.fillStyle = "#FFFFFF"; g.font = "700 13px Arial"; g.fillText("JFK", 8, 112); g.fillText("TLV", 220, 104);
    g.fillStyle = "#FFD54F"; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFFFFF"; g.font = "700 12px Arial"; const left = Math.max(0, Math.round((1 - t) * 645)); g.fillText(`Time to destination: ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`, 30, 16);
}

function build(rt) {
    rt.root.visible = false;
    const d = rt.data, B = kit(rt), st = TK.status(), tk = S.ticket || { cls: "economy", leg: "out" };
    const biz = tk.cls === "business", dir = st.dir || "out";
    d.dir = dir; d.biz = biz; d.f = st.f || TK.flight(0, dir); d.t = 0; d.phase = "seat"; d.slept = false; d.waited = 0; d.nagT = 0; d.mealT = 0; d.shake = 0;
    // light: a warm cabin
    const set = rt.set; set.hemi.color.set("#FFF4E0"); set.hemi.groundColor.set("#8D8A86"); set.hemi.intensity = 1.5; set.sun.intensity = 0.9;
    rt.pointLight("cab1", "#FFF1DC", 3, 10, 1.6, true);
    // the shell: floor + the aisle runner, both side walls, the overhead bins on both sides, a curved ceiling, the bulkheads
    B.box(X1 - X0, 0.08, ZF - ZW, "#5C6BC0", 0, -0.04, (ZW + ZF) / 2);
    B.box(X1 - X0, 0.012, 0.62, "#3949AB", 0, 0.006, AISLE);                     // the aisle runner
    for (const [z, sg] of [[ZW, -1], [ZF, 1]]) {
        B.box(X1 - X0, 2.3, 0.14, "#ECEFF1", 0, 1.15, z + sg * 0.07);             // the side wall (the windows sit on it)
        B.box(X1 - X0, 0.36, 0.1, "#CFD8DC", 0, 0.18, z - sg * 0.05);               // the kick panel
        B.box(X1 - X0, 0.42, 0.62, "#E7E3DA", 0, 1.98, z - sg * 0.31);              // the overhead bins
        B.box(X1 - X0, 0.05, 0.64, "#9AA5AE", 0, 1.75, z - sg * 0.31);              // …their underside
        B.box(X1 - X0, 0.36, 0.03, "#D9D3C7", 0, 1.98, z - sg * 0.625);             // …their doors' face
        for (let x = X0 + 1.1; x < X1; x += 1.64) B.box(0.02, 0.36, 0.035, "#B9B2A5", x, 1.98, z - sg * 0.64);   // the seams
    }
    const N = 10;
    for (let i = 0; i < N; i++) {           // the curved ceiling: ten tilted panels from wall to wall
        const za = ZW + (ZF - ZW) * i / N, zb = ZW + (ZF - ZW) * (i + 1) / N, ya = ceilY(za), yb = ceilY(zb);
        const o = B.box(X1 - X0, 0.05, Math.hypot(zb - za, yb - ya) + 0.02, "#F3EFE7", 0, (ya + yb) / 2 + 0.03, (za + zb) / 2);
        o.rotation.x = -Math.atan2(yb - ya, zb - za);
    }
    B.box(0.14, 2.7, ZF - ZW, "#D7CCC8", X0, 1.35, (ZW + ZF) / 2);
    B.box(0.14, 2.7, ZF - ZW, "#D7CCC8", X1, 1.35, (ZW + ZF) / 2);
    B.box(0.06, 0.5, 0.9, "#1A237E", X0 + 0.1, 2.0, AISLE);                        // the exit sign's frame
    // the aisle lights (two strips along the ceiling) + the bins' reading lights: ONE merged, unlit mesh
    {
        const lg = [];
        const strip = (len, w, x, y, z, ry = 0) => { const g = new THREE.BoxGeometry(len, 0.02, w); if (ry) g.rotateX(ry); g.translate(x, y, z); lg.push(g); };
        for (const z of [AISLE - 0.42, AISLE + 0.42]) strip(X1 - X0 - 0.4, 0.07, 0, ceilY(z) - 0.005, z, -Math.atan2(ceilY(z + 0.05) - ceilY(z - 0.05), 0.1));
        for (const z of [ZW + 0.6, ZF - 0.6]) for (let r = 1; r <= CABIN.rows + 2; r++) strip(0.12, 0.05, rowX(r) - 0.05, 1.72, z);
        const lm = new THREE.Mesh(rt.own(mergeGeometries(lg)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFF1CF" })));
        for (const g of lg) g.dispose();
        rt.add(lm);
    }
    B.sign(["TKA", "TRANS KUGEL AIRLINES"], X0 + 0.09, 1.38, AISLE, 1.4, 0.5, { bg: "#1A237E", fg: ["#FFD54F", "#FFFFFF"], ry: Math.PI / 2, font: 80 });
    // seats: rows of three on the window side (the aisle in front); business: two wide seats up front
    d.seats = [];
    // (👯 with friends they sit side by side — window, middle, aisle, then the row behind; business: 1A · 1F · 2A · 2F: fly.js)
    const place = st.place >= 0 ? st.place % 10 : 0, right = biz && place % 2 === 1, sd = d.sd = right ? -1 : 1;
    const crew = ctx.party && ctx.party.active ? ctx.party.members().length : 1, row0 = biz ? 1 : (st.place >= 0 ? Math.floor(st.place / 10) : Math.min(CABIN.economyRow[1], parseInt(st.seat || "6", 10) || 6));
    const myRow = biz ? 1 + (place >> 1) % 2 : Math.max(CABIN.economyRow[0], Math.min(CABIN.rows + 2, row0 + Math.floor(place / 3)));
    const myZ = biz ? (right ? 2.25 : -1.15) : [-1.45, -0.95, -0.45][place % 3];
    for (let r = 1; r <= CABIN.rows + 2; r++) {
        const x = rowX(r), bizRow = r <= 2;
        const zs = bizRow ? [-1.15, 2.25] : [-1.45, -0.95, -0.45, 1.55, 2.05, 2.55];
        for (const z of zs) {
            const w = bizRow ? 1.0 : 0.46, col = bizRow ? "#3E2723" : "#283593";
            B.box(0.48, 0.12, w, col, x, 0.44, z); B.box(0.34, 0.39, 0.06, "#78909C", x, 0.195, z);      // (on its foot, not in the air)
            B.box(0.1, bizRow ? 0.9 : 0.72, w, col, x + 0.26, bizRow ? 0.9 : 0.82, z);
            B.box(0.48, 0.06, 0.06, "#9E9E9E", x, 0.62, z + w / 2);
            d.seats.push({ r, x, z, biz: bizRow });
        }
        if (bizRow) for (const z of [-1.15, 2.25]) { if (biz && r === myRow && z === myZ) B.box(0.08, 0.62, 1.3, "#BCAAA4", x - 0.82, 0.31, z); else B.box(0.1, 1.2, 1.3, "#BCAAA4", x - 0.42, 0.6, z); }   // privacy walls
    }
    // her seat
    const mine = d.seats.find(s => s.r === myRow && s.z === myZ) || d.seats[0];
    d.mine = mine;
    // the windows: one merged mesh, one sky texture (it scrolls past — a texture offset, nothing per frame allocated)
    d.sky = rt.own(skyTexture());
    const geos = [];
    for (let r = 1; r <= CABIN.rows + 2; r++) {
        const g = new THREE.PlaneGeometry(0.34, 0.46); g.translate(rowX(r) - 0.08, 1.3, ZW + 0.005); geos.push(g);
        const h = new THREE.PlaneGeometry(0.34, 0.46); h.rotateY(Math.PI); h.translate(rowX(r) - 0.08, 1.3, ZF - 0.005); geos.push(h);
    }
    const wm = new THREE.Mesh(rt.own(mergeGeometries(geos)), rt.own(new THREE.MeshBasicMaterial({ map: d.sky })));
    for (const g of geos) g.dispose();
    rt.add(wm);
    // the seat-back map (on the seat in front of hers, facing HER: it was on the side the man in front leans on)
    d.mapC = mapCanvas(); drawMap(d.mapC, 0);
    d.mapTex = rt.own(new THREE.CanvasTexture(d.mapC)); d.mapTex.colorSpace = THREE.SRGBColorSpace;
    const mp = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.34, 0.2)), rt.own(new THREE.MeshBasicMaterial({ map: d.mapTex })));
    mp.position.set(mine.x - (biz ? 0.6 : PITCH - 0.318), biz ? 0.98 : 0.97, mine.z); mp.rotation.y = Math.PI / 2; rt.add(mp);
    // (business: the wall in front of her was as high as her chin and the lens looks over it from the front: no dinner, half a face. A low wall further off now, and the
    // screen comes up out of it when she looks at the map)
    if (biz) { const f = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.03, 0.25, 0.4)), rt.own(new THREE.MeshStandardMaterial({ color: "#2B2B2B", roughness: 0.5 }))); f.position.set(0, 0, -0.018); f.rotation.y = -Math.PI / 2; mp.add(f); mp.visible = false; d.screen = mp; }
    // the meal cart (moves down the aisle) + her tray (shown when served)
    d.cart = B.box(0.5, 0.95, 0.4, "#B0BEC5", X1 - 0.6, 0.5, 0.35);
    d.tray = new THREE.Group();
    const tr = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.3, 0.03, 0.4)), rt.own(new THREE.MeshStandardMaterial({ color: "#ECEFF1" })));
    const wr = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.2, 0.08, 0.26)), rt.own(new THREE.MeshStandardMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.8 })));
    wr.position.set(0, 0.05, 0.03); d.tray.add(tr, wr);
    // …and what's in it: a drumstick, two rugelach, a cup
    const bit = (geo, color, x, y, z, rz = 0) => { const o = new THREE.Mesh(rt.own(geo), rt.own(new THREE.MeshStandardMaterial({ color, roughness: 0.6 }))); o.position.set(x, y, z); o.rotation.set(0, rz, Math.PI / 2 * (rz ? 1 : 0)); d.tray.add(o); return o; };
    d.food = [bit(new THREE.SphereGeometry(0.055, 10, 8), "#B8692E", 0.0, 0.11, 0.03), bit(new THREE.CylinderGeometry(0.014, 0.018, 0.12, 6), "#F5EBDD", 0.0, 0.11, 0.12, Math.PI / 2),
        bit(new THREE.SphereGeometry(0.03, 8, 6), "#8D5524", 0.06, 0.05, -0.15), bit(new THREE.SphereGeometry(0.03, 8, 6), "#8D5524", -0.02, 0.05, -0.16)];
    bit(new THREE.CylinderGeometry(0.03, 0.024, 0.09, 10), "#90CAF9", -0.1, 0.06, -0.14);
    d.tray.position.set(mine.x - 0.24, 0.66, mine.z); d.tray.visible = false; rt.add(d.tray);
    B.bake();
    // the passengers (instanced: a few draw calls for all of them)
    const C = d.crowd = new Crowd(set, models.airportTerminalProps, { fullMax: tier() === "low" ? 6 : 10 });
    let n = 0;
    for (const s of d.seats) {
        if (s === mine || (s.z < 0 && s.r <= mine.r && s.r >= mine.r - 2) || (right && s.z > 0 && s.r <= mine.r)) continue;
        if (crew > 1 && (biz ? s.biz : s.z < 0 && s.r >= row0 - 2 && s.r <= row0 + Math.floor((crew - 1) / 3))) continue;          // (the seats her friends may take)   // (her row + the two in front of it: the camera looks back at her over their seats)
        const busy = s.biz ? s.r === 2 : (n++ % 7) !== 3;
        if (!busy) continue;
        C.add({ look: (s.r + Math.round(s.z * 10)) % 5 === 0 ? "kid" : (s.r + n) % 2 ? "woman" : "man", x: s.x, z: s.z, y: 0.02, ry: -Math.PI / 2, pose: { sit: true }, seed: (s.r * 0.37 + s.z * 0.11 + 1) % 1, collide: false });
    }
    d.attendant = C.add({ id: "fa", look: "woman", x: X1 - 1.2, z: 0.4, ry: -Math.PI / 2, top: "#1A237E", hair: "#4E342E", named: true });
    // Lulu: in the aisle by her row → she sits
    rt.bounds = { x0: X0 + 0.3, x1: X1 - 0.3, z0: ZW + 0.3, z1: ZF - 0.3 };
    rt.lulu.obj.position.set(mine.x, 0, 0.45); rt.lulu.obj.rotation.y = Math.PI;
    d.sit = { x: mine.x, z: mine.z, ry: -Math.PI / 2 };
    rt.luluPose = { sit: true };
    rt.wait(0.8).then(() => { if (!rt.disposed) rt.bubble((st.dir === "back" ? L.cabinHome : L.cabinIn).replace("{seat}", st.seat || (biz ? "1A" : "6A")), rt.lulu.obj, 3); });
    // ✋ one menu in her seat
    rt.hot({ id: "flight", x: mine.x, z: mine.z, r: 1.6, label: () => (d.phase === "boarding" ? `🚪 Boarding · waiting for ${FLY.names(FLY.missing(d.waited)) || "the doors"}` : d.t > CABIN.sleepAfter ? `${L.sleepLabel} · ✈️ more` : "✈️ In flight"), action: r => menu(r) });
    rt.askLeave = async () => { await rt.say("Lulu", "Get off? We're at thirty-six thousand feet. I checked the door. It's a no.", { emoji: "🚪" }); };
    outside(rt);
    d.win = 0; d.winOn = false; d.camMode = "";
    rt.updateCamera = (dt, snap) => seatCam(rt, dt, snap);      // (this room's own lens: LENS / her window)
    CB.room = rt;
    // 👯 friends on this flight: the door stays open for whoever is still on the way; one of us took off a moment ago → she's in the same air
    FLY.sit(d.f.k);
    if (FLY.missing(0).length) d.phase = "boarding";
    emit("abroad:cabin", { in: true, k: d.f.k, dir });
}
async function menu(rt) {
    const d = rt.data;
    const opts = [], acts = [];
    if (d.phase === "boarding") { const who = FLY.names(FLY.missing(d.waited)); if (who) { opts.push(L.goNow.replace("{who}", who)); acts.push(r => { FLY.takeOff(); return r.say("Flight attendant", L.goSay.replace("{who}", who), { emoji: "🛫", color: "#1A237E" }); }); } }
    if (d.t > CABIN.sleepAfter && !d.napping) { opts.push(L.sleepLabel); acts.push(sleep); }
    opts.push("🪟 Look out the window"); acts.push(r => { d.win = CABIN.window.look; return r.say("Lulu", pick(L.windowLines), { emoji: "🪟" }); });
    opts.push("🗺️ The seat-back map"); acts.push(r => shot(r, "map", () => r.say("Lulu", pick(L.mapLines), { emoji: "🗺️" })));
    opts.push("💬 Your neighbor"); acts.push(r => r.say("Lulu", pick(L.neighbour), { emoji: "💬" }));
    if (d.cartHere && !d.ate) { opts.unshift("🍽️ The meal"); acts.unshift(meal); }
    const i = await rt.choose("✈️ " + d.f.no, `${d.f.from} → ${d.f.to}`, opts.concat(["‹ Just sit"]), { emoji: "✈️", color: "#1A237E" });
    if (rt.disposed || i < 0 || i >= acts.length) return;
    await acts[i](rt);
}
/** A lens of its own for as long as fn takes (LENS below). */
async function shot(rt, id, fn) { const d = rt.data; d.shot = id; try { await fn(); } finally { if (d.shot === id) d.shot = ""; } }
async function meal(rt) {
    const d = rt.data;
    d.ate = true;
    await rt.say("Flight attendant", L.meal, { emoji: "🍽️", color: "#1A237E" });
    if (rt.disposed) return;
    d.tray.visible = true;
    await shot(rt, "meal", () => rt.say("Lulu", pick(L.mealLulu), { emoji: "🍽️" }));
    if (rt.disposed) return;
    for (const o of d.food) o.visible = false;       // (all gone)
    emit("stat", { id: "abroadMeals", n: 1 });
}
function sleep(rt) {
    const d = rt.data;
    if (d.phase !== "seat") return;
    d.slept = true;
    emit("stat", { id: "abroadNaps", n: 1 });
    // (👯 one plane: it lands early once everybody of the group on it sleeps)
    FLY.nap();
    if (FLY.awake().length) { d.napping = true; rt.bubble(L.napWait, rt.lulu.obj, 3); return; }
    land(rt, true);
}
/** Down we come: the next room behind the travel card (Ben Gurion out, JFK home). */
export function land(rt, slept = false) {
    const d = rt.data;
    if (d.phase === "landing") return;
    d.phase = "landing";
    CB.landed = { dir: d.dir, slept, biz: d.biz, k: d.f.k, at: Date.now() };
    CB.log.push(CB.landed); if (CB.log.length > 20) CB.log.shift();
    if (slept) cardShow(L.sleepCard, d.f.no);
    // (ci/jfk2: off the plane like a real airport — out of the door and UP the jet bridge, then the terminal)
    const info = CB.landed, here = d.dir === "out" ? "🛬 Ben Gurion" : "🛬 JFK";
    rt.opts.exit = () => transit(() => bridgeWalk({ way: "off", f: d.f, line: here, sub: d.dir === "out" ? "Arrivals · passport control" : "Arrivals",
        next: () => { if (ctx.abroad && ctx.abroad.landed) ctx.abroad.landed(info); } }), here, d.f.no, slept ? 1.6 : 0.9);
    rt.leave();
}
function tick(rt, dt) {
    const d = rt.data;
    if (!d.crowd) return;
    if (d.phase === "boarding") boarding(rt, dt); else d.t += dt;
    if (d.phase !== "boarding" && d.phase !== "landing") {
        // (one plane with her friends on it: as far as it is, on every screen. She doesn't jump back)
        if (!FLY.tookOff(CABIN.flight)) FLY.takeOff();
        else if (FLY.FLYING.mates.size) d.t = Math.max(d.t, TK.nowS() - FLY.FLYING.t0);
        if (!d.tookOff && d.t > 15) d.tookOff = true;          // (she came aboard a plane that's up already: no second "prepare for takeoff")
        if (d.napping && d.phase === "seat" && !FLY.awake().length && !ctx.dialogOpen && !rt.busy) { land(rt, true); return; }
    }
    d.crowd.update(dt, rt.set.camera);
    if (d.sky) d.sky.offset.x = (d.sky.offset.x + dt * 0.035) % 1;
    // takeoff: a shake + the clap
    if (!d.tookOff && d.t > 3) { d.tookOff = true; d.shake = 1.2; rt.bubble(L.takeoff, rt.lulu.obj, 3.2); }
    if (d.shake > 0) d.shake -= dt;
    // 🪟 the window view: on by itself after takeoff + before landing, or for a few seconds from the menu (held while she talks)
    const W = CABIN.window;
    if (d.win > 0 && !(ctx.dialogOpen && d.win < 1)) d.win -= dt;
    d.winOn = d.phase !== "landing" && (d.win > 0 || (d.t > W.afterTakeoff[0] && d.t < W.afterTakeoff[1]) || d.t > CABIN.flight - W.beforeLanding);
    outsideTick(rt, dt);
    if ((d.mapT = (d.mapT || 0) - dt) <= 0) { d.mapT = 2; drawMap(d.mapC, d.t / CABIN.flight); d.mapTex.needsUpdate = true; }
    // the cart comes round, and goes on once she's eaten
    if (d.ate && d.cart.position.x > X0 + 1.4) {
        d.cart.position.x -= dt * 0.5; d.attendant.x = d.cart.position.x + 0.6; d.attendant.walk = 0.6; d.attendant.ry = -Math.PI / 2;
    } else if (d.ate) d.attendant.walk = 0;
    if (d.t > CABIN.meal && !d.ate) {
        // (she stops beside Lulu's row with the cart ahead of her, turned to her, and in the picture: her hair used to fill the lens)
        const want = d.mine.x - 0.5;
        d.cart.position.x += (want - d.cart.position.x) * Math.min(1, dt * 0.8);
        d.attendant.x = d.cart.position.x + 0.6; d.attendant.walk = Math.abs(want - d.cart.position.x) > 0.1 ? 0.6 : 0;
        d.attendant.ry = d.attendant.walk ? -Math.PI / 2 : Math.PI + 0.2;
        if (!d.cartHere && Math.abs(want - d.cart.position.x) < 0.2) { d.cartHere = true; rt.bubble("Chicken or… chicken?", d.attendant.anchor, 2.4); }
    }
    if (d.phase === "seat" && d.t > CABIN.flight && !ctx.dialogOpen && !rt.busy) {
        rt.say("Captain", L[d.dir === "out" ? "landingTLV" : "landingJFK"].replace("{time}", d.dir === "out" ? ctx.region.ilTime().label : TK.clockOf(TK.nowS())), { emoji: "👨‍✈️", color: "#1A237E" })
            .then(() => { if (!rt.disposed) land(rt, false); });
        d.phase = "captain";
    }
}
/** The doors are open: friends are still on the way. */
function boarding(rt, dt) {
    const d = rt.data; d.waited += dt;
    const l = FLY.missing(d.waited);
    if (FLY.tookOff(CABIN.flight) || !l.length) {
        if (!FLY.FLYING.t0) { FLY.takeOff(); rt.bubble(L.allIn, d.attendant.anchor, 2.4); }
        d.phase = "seat"; return;
    }
    if ((d.nagT -= dt) <= 0 && d.waited > 4) {
        d.nagT = FLYN.nag; const st = TK.status(), left = Math.max(0, st.left - (SKED.gateClose - SKED.standbyGrace));
        rt.bubble(pick(L.waitPals).replace("{who}", FLY.names(l)).replace("{left}", left > 0 ? `Doors close in ${TK.mmss(left)}` : "They're in the tube"), d.attendant.anchor, 3.4);
    }
}
function luluPost(rt) {
    const d = rt.data, o = rt.lulu.obj;
    if (!d.sit) return;
    o.position.set(d.sit.x, 0.02, d.sit.z); o.rotation.y = d.sit.ry; rt.vel.set(0, 0, 0);
}
function dispose(rt) { const d = rt.data; if (d.crowd) d.crowd.dispose(); frame(false); CB.room = null; FLY.stand(); emit("abroad:cabin", { in: false }); }

// ── 🪟 outside: the sky dome, the cloud deck, the sea, the coast (the last stretch), the wing — a group drawn only in the view ──
const SKY_R = 280, WY = -0.45;     // (the wing's top: a metre and a half under her window)
function cloudTexture() {
    const c = document.createElement("canvas"); c.width = c.height = 512;
    const g = c.getContext("2d");
    for (let i = 0; i < 46; i++) {
        const x = (i * 157) % 512, y = (i * 263) % 512, r = 26 + (i * 37) % 44;
        for (const [ox, oy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) {
            const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
            gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.6, "rgba(255,255,255,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)");
            g.fillStyle = gr; g.beginPath(); g.ellipse(x + ox, y + oy, r * 1.6, r, 0, 0, Math.PI * 2); g.fill();
        }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5);
    return t;
}
function landTexture() {
    const c = document.createElement("canvas"); c.width = c.height = 512;
    const g = c.getContext("2d");
    g.fillStyle = "#9DB36B"; g.fillRect(0, 0, 512, 512);
    const F = ["#B7C47F", "#8FA65C", "#C9B27C", "#A7B86E", "#7E9A55"];
    for (let i = 0; i < 90; i++) { g.fillStyle = F[i % F.length]; g.fillRect((i * 97) % 470, (i * 61) % 490, 24 + (i * 13) % 40, 18 + (i * 29) % 36); }
    g.fillStyle = "#EDE6D6"; for (let i = 0; i < 120; i++) g.fillRect(380 + (i * 37) % 100, (i * 53) % 512, 7, 6);   // the city by the sea
    g.fillStyle = "#6E7B6A"; g.fillRect(0, 250, 470, 4);                                                                  // a highway
    g.fillStyle = "#F2DFA6"; g.fillRect(480, 0, 32, 512);                                                                 // the beach
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
function outside(rt) {
    const d = rt.data, m = d.mine, G = d.out = new THREE.Group();
    G.visible = false;
    const tag = (o, v) => { o.userData.view = v; return o; };
    // the dome: a vertex-coloured gradient (deep blue up top → haze at the horizon → pale below)
    const sg = new THREE.SphereGeometry(SKY_R, 24, 14), pos = sg.attributes.position, col = new Float32Array(pos.count * 3);
    const top = new THREE.Color("#2F6BC9"), mid = new THREE.Color("#B9D9F5"), low = new THREE.Color("#E6EFF6"), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i) / SKY_R;
        if (y >= 0) c.copy(mid).lerp(top, Math.pow(y, 0.6)); else c.copy(mid).lerp(low, Math.min(1, -y * 3));
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    sg.setAttribute("color", new THREE.BufferAttribute(col, 3));
    G.add(tag(new THREE.Mesh(rt.own(sg), rt.own(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false, fog: false }))), "sky"));
    // the sea far below, the coast (slides in over the last stretch), the cloud deck between
    const sea = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(SKY_R * 1.8, SKY_R * 1.8)), rt.own(new THREE.MeshBasicMaterial({ color: "#3A78B5", fog: false })));
    sea.rotation.x = -Math.PI / 2; sea.position.set(m.x, -60, ZW); G.add(tag(sea, "ground"));
    const land = d.land = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(320, 420)), rt.own(new THREE.MeshBasicMaterial({ map: rt.own(landTexture()), fog: false })));
    land.rotation.x = -Math.PI / 2; land.position.set(m.x - 600, -59.8, ZW - 160); land.visible = false; G.add(tag(land, "ground"));
    d.clouds = rt.own(cloudTexture());
    const deck = d.deck = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(SKY_R * 1.7, SKY_R * 1.7)), rt.own(new THREE.MeshBasicMaterial({ map: d.clouds, transparent: true, opacity: 0.9, depthWrite: false, fog: false })));
    deck.rotation.x = -Math.PI / 2; deck.position.set(m.x, -16, ZW); G.add(tag(deck, "sky"));
    // the wing: a swept, tapered slab off the fuselage below her window (seat-relative: every window seat sees it), an engine
    // under it and TKA's navy winglet with the gold stripe — three meshes
    const sh = new THREE.Shape(), rx = m.x - 0.6, span = 10.5;
    sh.moveTo(rx, 0); sh.lineTo(rx + 3.8, 0); sh.lineTo(rx + 6.3, -span); sh.lineTo(rx + 5.2, -span); sh.lineTo(rx, 0);
    const wg = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false });
    wg.rotateX(Math.PI / 2); wg.translate(0, WY, ZW - 0.35);
    const wmat = rt.own(new THREE.MeshStandardMaterial({ color: "#EEF2F7", roughness: 0.45, metalness: 0.1 }));
    const wing = new THREE.Mesh(rt.own(wg), wmat); G.add(tag(wing, "wing"));
    const eng = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.62, 0.55, 2.6, 16)), wmat);
    eng.rotation.z = Math.PI / 2; eng.position.set(rx + 2.0, WY - 0.8, ZW - 3.6); G.add(tag(eng, "wing"));
    const wl = new THREE.Shape();
    wl.moveTo(0, 0); wl.lineTo(1.1, 0); wl.lineTo(1.5, 1.5); wl.lineTo(1.0, 1.5); wl.lineTo(0, 0);
    const wlg = new THREE.ExtrudeGeometry(wl, { depth: 0.08, bevelEnabled: false });
    wlg.translate(rx + 5.2, WY + 0.08, ZW - 0.35 - span);
    G.add(tag(new THREE.Mesh(rt.own(wlg), rt.own(new THREE.MeshStandardMaterial({ color: "#1A237E", roughness: 0.5 }))), "wing"));
    rt.add(G);
}
function outsideTick(rt, dt) {
    const d = rt.data, G = d.out;
    if (!G) return;
    G.visible = d.winOn;
    frame(d.winOn);
    if (!d.winOn) return;
    d.clouds.offset.x = (d.clouds.offset.x + dt * 0.09) % 1;                 // (the deck streams back past the wing)
    const W = CABIN.window, c0 = CABIN.flight - W.coast, u = (d.t - c0) / W.coast;
    d.land.visible = u > 0;
    if (u > 0) d.land.position.x = d.mine.x - 140 + Math.min(1.2, u) * 220 - 160;    // (its beach comes in from ahead, under the wing)
    d.deck.material.opacity = u > 0 ? Math.max(0.3, 0.9 - u * 0.8) : 0.9;
}
// the window's frame: a rounded port drawn over the picture while the view is on (CSS, no 3D)
css("abroadPort", `#abroadPort { position: fixed; inset: 0; pointer-events: none; opacity: 0; transition: opacity .25s; }
#abroadPort.on { opacity: 1; }
#abroadPort i { position: absolute; inset: 3.5vmin; border-radius: 30vmin / 26vmin; box-shadow: 0 0 0 200vmax #E8E3D9, inset 0 0 4vmin 1vmin rgba(60,50,40,.35); }`);
const port = document.createElement("div");
port.id = "abroadPort"; port.innerHTML = "<i></i>";
document.body.insertBefore(port, document.getElementById("hud") || document.getElementById("screen"));     // (under the HUD)
function frame(on) { if (port.classList.contains("on") !== on) port.classList.toggle("on", on); }

// ── the cabin's lens: over the seats in front, looking back at HER face (it stood behind her: the back of a head over a row of
// seat backs for the whole flight); AT the window; over her tray; at the seat-back map. From her seat: [eye x, y, z, at x, y, z, fov] ──
const LENS = {
    seat: { up: [-1.55, 1.82, 0.42, 0.0, 0.93, 0.1, 54], wide: [-1.6, 1.68, 0.86, 0.1, 0.98, 0.34, 46] },
    meal: { up: [-0.8, 1.74, 0.41, -0.04, 0.95, 0.04, 66], wide: [-0.86, 1.66, 0.44, -0.02, 0.9, 0.04, 52] },
    map: { up: [-0.02, 1.08, 0.1, -0.54, 0.95, 0.0, 78], wide: [-0.1, 1.06, 0.1, -0.54, 0.93, 0.0, 46] },      // (her own eyes: she isn't in it)
};
const CV = new THREE.Vector3(), CL = new THREE.Vector3(), CT = new THREE.Vector3();
function seatCam(rt, dt, snap) {
    const d = rt.data, cam = rt.set.camera, m = d.mine, up = cam.aspect < 1;
    if (!m) return;
    const mode = d.winOn ? "win" : LENS[d.shot] ? d.shot : "seat";
    if (mode !== d.camMode) { d.camMode = mode; snap = true; rt.lulu.obj.visible = mode !== "map"; if (d.screen) d.screen.visible = mode === "map"; }
    const lx = input.lookX || 0, ly = input.lookY || 0;
    let fov;
    if (d.winOn) {
        CV.set(m.x - 0.08, 1.32, ZW - 0.3);
        CT.set(m.x + 1.7 + lx * 3, -0.35 + ly * 2.5, ZW - 8);
        fov = up ? 72 : 50;
    } else {
        const c = LENS[mode][up ? "up" : "wide"];
        CV.set(Math.max(X0 + 0.25, m.x + c[0]), c[1], m.z + c[2] * d.sd);          // (1F, 2F: the other side of the aisle, the same picture mirrored)
        CT.set(m.x + c[3], c[4] + ly * 0.4, m.z + c[5] * d.sd + lx * 0.8);
        fov = c[6];
    }
    const k = snap ? 1 : 1 - Math.exp(-dt * 6);
    cam.position.lerp(CV, k);
    if (snap) CL.copy(CT); else CL.lerp(CT, k);
    if (d.shake > 0) cam.position.y += Math.sin(d.t * 60) * 0.01 * d.shake;
    cam.lookAt(CL);
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
}
/** Tests: what's on screen through the lens now — a grid of rays → the share of { sky, wing, ground, cabin, void }. */
const RC = new THREE.Raycaster(), NDC = new THREE.Vector2();
CB.viewMix = (cols = 18, rows = 32) => {
    const rt = CB.room; if (!rt) return null;
    const cam = rt.set.camera, out = { sky: 0, wing: 0, ground: 0, cabin: 0, void: 0 }, sc = rt.set.scene;
    cam.updateMatrixWorld();
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        NDC.set((i + 0.5) / cols * 2 - 1, (j + 0.5) / rows * 2 - 1);
        RC.setFromCamera(NDC, cam);
        const hit = RC.intersectObjects(sc.children, true).find(h => {
            for (let o = h.object; o; o = o.parent) if (!o.visible) return false;
            const mt = h.object.material;
            return !!mt && !(mt.transparent && mt.opacity < 0.6);          // (a thinned cloud deck: what's under it shows)
        });
        let v = "void";
        if (hit) { v = "cabin"; for (let o = hit.object; o; o = o.parent) if (o.userData.view) { v = o.userData.view; break; } }
        out[v]++;
    }
    const n = cols * rows;
    for (const k in out) out[k] = Math.round(out[k] / n * 1000) / 1000;
    return out;
};
export { def as cabinDef };
