// features/abroad/cabin.js — 💺 THE CABIN (a code-built room on the interiors engine: one baked mesh for the shell + seats,
// ONE merged mesh for the windows sharing one sky texture, the passengers on homes' instanced rigs via the terminal's Crowd).
// Her seat (economy: a window seat in rows 4–9; business: a seat that lies flat in row 1–2), the sky going past, the seat-back
// map, the kosher meal (double-wrapped), her neighbour; ✋ in her seat = one menu; 😴 after a few seconds = sleep till we land.
// Friends who booked the same flight share it (features/together SHARED.tkaCabin = the flight). Landing → the next room.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { Crowd } from "../airport/terminal-crowd.js";
import { L, CABIN } from "./data.js";
import { S } from "./region.js";
import * as TK from "./tickets.js";
import { kit, transit, cardShow } from "./kit.js";

const X0 = -8.2, X1 = 8.2, ZW = -1.95, ZF = 2.3, PITCH = 0.86, ROW0 = -6.6;
const rowX = r => ROW0 + (r - 1) * PITCH;
export const CB = { landed: null, log: [] };
const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";

const def = defineInterior({
    id: "tkaCabin", name: "the plane", short: "the plane", emoji: "✈️",
    title: "✈️ TKA · IN FLIGHT", tagline: "Please remain seated",
    model: "homesKit", models: ["airportTerminalProps", "npcMan", "npcWoman", "npcKid", "copPerson"],
    music: "../story-relax.mp3", light: "indoor", sky: "#9CC9F0",
    cam: { dist: 3.6, height: 2.0, lookY: 0.9, clampX: 6.5 }, walkSpeed: 2.2, noWalkOut: true, sharedLife: false,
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
    g.fillStyle = "#FFFFFF"; g.font = "700 12px Arial"; g.fillText(`Time to destination: ${Math.max(0, Math.round((1 - t) * 645))} min`, 30, 16);
}

function build(rt) {
    rt.root.visible = false;
    const d = rt.data, B = kit(rt), st = TK.status(), tk = S.ticket || { cls: "economy", leg: "out" };
    const biz = tk.cls === "business", dir = st.dir || "out";
    d.dir = dir; d.biz = biz; d.f = st.f || TK.flight(0, dir); d.t = 0; d.phase = "seat"; d.slept = false; d.mealT = 0; d.shake = 0;
    // light: a warm cabin
    const set = rt.set; set.hemi.color.set("#FFF4E0"); set.hemi.groundColor.set("#8D8A86"); set.hemi.intensity = 1.5; set.sun.intensity = 0.9;
    rt.pointLight("cab1", "#FFF1DC", 3, 10, 1.6, true);
    // the shell: floor, the window wall, the overhead bins, the ceiling strip, the front bulkhead
    B.box(X1 - X0, 0.08, ZF - ZW, "#5C6BC0", 0, -0.04, (ZW + ZF) / 2);
    B.box(X1 - X0, 0.5, 0.06, "#37474F", 0, 0.01, 0.75);                          // the aisle runner's edge
    B.box(X1 - X0, 2.5, 0.14, "#ECEFF1", 0, 1.25, ZW - 0.07);
    B.box(X1 - X0, 0.42, 0.62, "#E0E0E0", 0, 2.12, ZW + 0.31);                    // overhead bins
    B.box(X1 - X0, 0.06, 0.62, "#90A4AE", 0, 1.9, ZW + 0.31);
    B.box(X1 - X0, 0.1, 1.4, "#F5F5F5", 0, 2.5, ZW + 0.7);
    B.box(0.14, 2.5, ZF - ZW, "#D7CCC8", X0, 1.25, (ZW + ZF) / 2);
    B.box(0.14, 2.5, ZF - ZW, "#D7CCC8", X1, 1.25, (ZW + ZF) / 2);
    B.sign(["TKA", "TRANS KUGEL AIRLINES"], X0 + 0.09, 1.7, 0.2, 1.4, 0.5, { bg: "#1A237E", fg: ["#FFD54F", "#FFFFFF"], ry: Math.PI / 2, font: 80 });
    // seats: rows of three on the window side (the aisle in front); business: two wide seats up front
    d.seats = [];
    const myRow = biz ? 1 : Math.max(CABIN.economyRow[0], Math.min(CABIN.economyRow[1], parseInt(st.seat || "6", 10) || 6));
    for (let r = 1; r <= CABIN.rows + 2; r++) {
        const x = rowX(r), bizRow = r <= 2;
        const zs = bizRow ? [-1.15] : [-1.45, -0.95, -0.45];
        for (const z of zs) {
            const w = bizRow ? 1.0 : 0.46, col = bizRow ? "#3E2723" : "#283593";
            B.box(0.48, 0.12, w, col, x, 0.44, z);
            B.box(0.1, bizRow ? 0.9 : 0.72, w, col, x + 0.26, bizRow ? 0.9 : 0.82, z);
            B.box(0.48, 0.06, 0.06, "#9E9E9E", x, 0.62, z + w / 2);
            d.seats.push({ r, x, z, biz: bizRow });
        }
        if (bizRow) B.box(0.1, 1.2, 1.3, "#BCAAA4", x - 0.42, 0.6, -1.15);       // a privacy wall
    }
    // her seat
    const mine = d.seats.find(s => s.r === myRow && (biz ? true : s.z === -1.45)) || d.seats[0];
    d.mine = mine;
    // the windows: one merged mesh, one sky texture (it scrolls past — a texture offset, nothing per frame allocated)
    d.sky = rt.own(skyTexture());
    const geos = [];
    for (let r = 1; r <= CABIN.rows + 2; r++) { const g = new THREE.PlaneGeometry(0.34, 0.46); g.translate(rowX(r) - 0.08, 1.3, ZW + 0.005); geos.push(g); }
    const wm = new THREE.Mesh(rt.own(mergeGeometries(geos)), rt.own(new THREE.MeshBasicMaterial({ map: d.sky })));
    for (const g of geos) g.dispose();
    rt.add(wm);
    // the seat-back map (on the seat in front of hers)
    d.mapC = mapCanvas(); drawMap(d.mapC, 0);
    d.mapTex = rt.own(new THREE.CanvasTexture(d.mapC)); d.mapTex.colorSpace = THREE.SRGBColorSpace;
    const mp = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.34, 0.2)), rt.own(new THREE.MeshBasicMaterial({ map: d.mapTex })));
    mp.position.set(mine.x - PITCH + 0.2, 0.95, mine.z); mp.rotation.y = -Math.PI / 2; rt.add(mp);
    // the meal cart (moves down the aisle) + her tray (shown when served)
    d.cart = B.box(0.5, 0.95, 0.4, "#B0BEC5", X1 - 0.6, 0.5, 0.35);
    d.tray = new THREE.Group();
    const tr = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.3, 0.03, 0.4)), rt.own(new THREE.MeshStandardMaterial({ color: "#ECEFF1" })));
    const wr = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.2, 0.08, 0.26)), rt.own(new THREE.MeshStandardMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.8 })));
    wr.position.y = 0.05; d.tray.add(tr, wr); d.tray.position.set(mine.x - 0.24, 0.66, mine.z); d.tray.visible = false; rt.add(d.tray);
    B.bake();
    // the passengers (instanced: a few draw calls for all of them)
    const C = d.crowd = new Crowd(set, models.airportTerminalProps, { fullMax: tier() === "low" ? 6 : 10 });
    let n = 0;
    for (const s of d.seats) {
        if (s === mine || (s.r === mine.r && !biz && s.z === -0.95 && false)) continue;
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
    rt.wait(0.8).then(() => { if (!rt.disposed) rt.bubble(L.cabinIn.replace("{seat}", st.seat || (biz ? "1A" : "6A")), rt.lulu.obj, 3); });
    // ✋ one menu in her seat
    rt.hot({ id: "flight", x: mine.x, z: mine.z, r: 1.6, label: () => d.t > CABIN.sleepAfter ? `${L.sleepLabel} · ✈️ more` : "✈️ In flight", action: r => menu(r) });
    rt.askLeave = async () => { await rt.say("Lulu", "Get off? We're at thirty-six thousand feet. I checked the door. It's a no.", { emoji: "🚪" }); };
    CB.room = rt;
    emit("abroad:cabin", { in: true, k: d.f.k, dir });
}
async function menu(rt) {
    const d = rt.data;
    const opts = [], acts = [];
    if (d.t > CABIN.sleepAfter) { opts.push(L.sleepLabel); acts.push(sleep); }
    opts.push("🪟 Look out the window"); acts.push(r => { r.focusAt = new THREE.Vector3(d.mine.x - 0.08, 1.3, ZW); r.wait(3.5).then(() => { r.focusAt = null; }); return r.say("Lulu", pick(L.windowLines), { emoji: "🪟" }); });
    opts.push("🗺️ The seat-back map"); acts.push(r => r.say("Lulu", pick(L.mapLines), { emoji: "🗺️" }));
    opts.push("💬 Your neighbour"); acts.push(r => r.say("Lulu", pick(L.neighbour), { emoji: "💬" }));
    if (d.cartHere && !d.ate) { opts.unshift("🍽️ The meal"); acts.unshift(meal); }
    const i = await rt.choose("✈️ " + d.f.no, `${d.f.from} → ${d.f.to}`, opts.concat(["‹ Just sit"]), { emoji: "✈️", color: "#1A237E" });
    if (rt.disposed || i < 0 || i >= acts.length) return;
    await acts[i](rt);
}
async function meal(rt) {
    const d = rt.data;
    d.ate = true; d.tray.visible = true;
    await rt.say("Flight attendant", L.meal, { emoji: "🍽️", color: "#1A237E" });
    if (!rt.disposed) await rt.say("Lulu", pick(L.mealLulu), { emoji: "🍽️" });
    emit("stat", { id: "abroadMeals", n: 1 });
}
function sleep(rt) {
    const d = rt.data;
    if (d.phase !== "seat") return;
    d.slept = true;
    emit("stat", { id: "abroadNaps", n: 1 });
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
    rt.opts.exit = () => transit(() => { if (ctx.abroad && ctx.abroad.landed) ctx.abroad.landed(CB.landed); }, d.dir === "out" ? "🛬 Ben Gurion" : "🛬 JFK", d.f.no, slept ? 1.6 : 0.9);
    rt.leave();
}
function tick(rt, dt) {
    const d = rt.data;
    if (!d.crowd) return;
    d.t += dt;
    d.crowd.update(dt, rt.set.camera);
    if (d.sky) d.sky.offset.x = (d.sky.offset.x + dt * 0.035) % 1;
    // takeoff: a shake + the clap
    if (!d.tookOff && d.t > 3) { d.tookOff = true; d.shake = 1.2; rt.bubble(L.takeoff, rt.lulu.obj, 3.2); }
    if (d.shake > 0) { d.shake -= dt; rt.set.camera.position.y += Math.sin(d.t * 60) * 0.01 * d.shake; }
    if ((d.mapT = (d.mapT || 0) - dt) <= 0) { d.mapT = 2; drawMap(d.mapC, d.t / CABIN.flight); d.mapTex.needsUpdate = true; }
    // the cart comes round
    if (d.t > CABIN.meal && !d.ate) {
        const want = d.mine.x + 0.6;
        d.cart.position.x += (want - d.cart.position.x) * Math.min(1, dt * 0.8);
        d.attendant.x = d.cart.position.x + 0.55; d.attendant.walk = Math.abs(want - d.cart.position.x) > 0.1 ? 0.6 : 0;
        if (!d.cartHere && Math.abs(want - d.cart.position.x) < 0.2) { d.cartHere = true; rt.bubble("Chicken or… chicken?", d.attendant.anchor, 2.4); }
    }
    if (d.phase === "seat" && d.t > CABIN.flight && !ctx.dialogOpen && !rt.busy) {
        rt.say("Captain", L[d.dir === "out" ? "landingTLV" : "landingJFK"].replace("{time}", d.dir === "out" ? ctx.region.ilTime().label : TK.clockOf(TK.nowS())), { emoji: "👨‍✈️", color: "#1A237E" })
            .then(() => { if (!rt.disposed) land(rt, false); });
        d.phase = "captain";
    }
}
function luluPost(rt) {
    const d = rt.data, o = rt.lulu.obj;
    if (!d.sit) return;
    o.position.set(d.sit.x, 0.02, d.sit.z); o.rotation.y = d.sit.ry; rt.vel.set(0, 0, 0);
}
function dispose(rt) { const d = rt.data; if (d.crowd) d.crowd.dispose(); CB.room = null; emit("abroad:cabin", { in: false }); }
export { def as cabinDef };
