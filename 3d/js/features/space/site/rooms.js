// features/space/site/rooms.js: 🚪 mission control and the gift shop, on the interiors engine: each one mesh of parts, a few painted planes, two or three people.
// Mission control's window is the real one: the place outside is drawn behind the room (features/subway/window.js), so the ship on the pad, the count and the launch are the ones everybody else sees.
import * as THREE from "three";
import { models } from "../../../models.js";
import { ctx, on, emit, hook, pick } from "../../../core/ctx.js";
import { save3d, saveSoon } from "../../../core/save.js";
import { defineInterior } from "../../interiors/engine.js";
import { canvasPlane } from "../../interiors/fx.js";
import { buyExtra } from "../../garage/buy.js";
import { addShared } from "../../together/rooms.js";
import { liveWindow } from "../../subway/window.js";
import * as clock from "../clock.js";
import { WHO, PAINT } from "../data.js";
import { frame } from "../place.js";
import { T, up, booster } from "../path.js";
import { Parts } from "./parts.js";
import { logo, words } from "./art.js";
import { C, CONTROL, SHOP } from "./site-data.js";
import { CAST } from "./folk-data.js";
import { CTRL, GOODS, L, ROOM, STORE } from "./rooms-data.js";

let R = null, S = null; const TAU = Math.PI * 2, o1 = {}, TEAL = "#2F8F8B", ry = Math.PI;
for (const id of Object.values(ROOM)) addShared(id, () => "schlepx");
for (const [k, D] of [["space_controlkit", CTRL.D], ["space_shopkit", STORE.D]]) if (!models[k]) { const g = new THREE.Group(), d = new THREE.Object3D(), l = new THREE.Object3D(); g.name = k; d.name = "Spot_door"; d.position.set(0, 0, -D / 2 + 0.2); l.name = "Spot_lulu"; l.position.set(0, 0, -D / 2 + 1.2); g.add(d, l); models[k] = g; }

const bounds = Q => ({ x0: -Q.W / 2 + 0.4, x1: Q.W / 2 - 0.4, z0: -Q.D / 2 + 0.4, z1: Q.D / 2 - 0.4 });
/** Floor, walls, a ceiling with a ring of light, the doorway in front. win: { sill, top } = the back is glass there (nothing is drawn in it). */
function shell(rt, P, Q, col) {
    const { W, D, H } = Q, w = W / 2, d = D / 2, t = 0.2, tiles = 1.5; for (let x = -w; x < w - 0.01; x += tiles) for (let z = -d; z < d - 0.01; z += tiles) P.box(x, Math.min(w, x + tiles), -0.1, 0, z, Math.min(d, z + tiles), (Math.round((x + w) / tiles) + Math.round((z + d) / tiles)) % 2 ? col.a : col.b, { gloss: 0.9 });
    const wall = (x0, x1, z0, z1, y0 = 0, y1 = H) => { const cut = [[0, 1.02, col.low], [1.02, 1.14, col.rail], [1.14, H, col.wall]]; for (const [a, b, c] of cut) { const p = Math.max(a, y0), q = Math.min(b, y1); if (q > p + 0.005) P.box(x0, x1, p, q, z0, z1, c, { gloss: 0.15 }); } };
    wall(-w - t, -w, -d, d); wall(w, w + t, -d, d); wall(-w, -1.15, -d - t, -d); wall(1.15, w, -d - t, -d); wall(-1.15, 1.15, -d - t, -d, 2.5, H); for (const s of [-1, 1]) P.box(s * 1.2 - 0.09, s * 1.2 + 0.09, 0, 2.6, -d - 0.02, -d + 0.1, C.mustard); P.box(-1.3, 1.3, 2.5, 2.68, -d - 0.02, -d + 0.1, C.mustard);
    if (Q.sill) { wall(-w, w, d, d + t, 0, Q.sill); P.box(-w, w, Q.top, H, d, d + t, col.wall); for (const x of [-w + 0.12, -w / 3, w / 3, w - 0.12]) P.box(x - 0.09, x + 0.09, Q.sill, Q.top, d, d + t, C.cream); P.box(-w, w, Q.sill, Q.sill + 0.1, d - 0.25, d + t, C.mustard, { gloss: 0.6 }); } else wall(-w, w, d, d + t);
    P.box(-w, w, H, H + 0.1, -d, d, col.top || C.cream); rt.bounds = bounds(Q); rt.cols.length = 0; const c = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true }); c("f1", -W, -1.1, -d - 1, -d + 0.12); c("f2", 1.1, W, -d - 1, -d + 0.12); c("back", -W, W, d - 0.1, d + 0.5); return c;
}
function put(rt, P) { const g = rt.own(P.build()), m = new THREE.Mesh(g, rt.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0 }))); m.name = "Space_room"; m.receiveShadow = true; m.castShadow = false; rt.add(m); return m; }
const plane = (rt, w, h, x, y, z, a, draw, o = {}) => { const p = canvasPlane(rt.set, w, h, draw, Object.assign({ px: 512 }, o)); p.mesh.position.set(x, y, z); p.mesh.rotation.set(o.rx || 0, a, 0, "YXZ"); rt.add(p.mesh); return p; };

// ── mission control ──
/** The four screens, one sheet: the ship on its line · the numbers · the list · the weather. */
function screens(g, w, h) {
    const A = R.A || clock.at(), t = A.t, f = A.flight, fly = f.end !== "scrub" && A.phase === "fly", W = w / 4, col = ["#7FE0C8", "#FFD27A", "#8FD3FF", "#FF9E7A"]; g.fillStyle = "#0F2229"; g.fillRect(0, 0, w, h); up(Math.max(0, Math.min(t, 70)), o1); const b = fly && t >= T.seen ? booster(Math.min(t, T.down)) : null, y = b ? b.y : fly ? o1.y : 0;
    for (let i = 0; i < 4; i++) { g.save(); g.translate(i * W, 0); g.fillStyle = "#14303A"; g.beginPath(); g.roundRect(5, 5, W - 10, h - 10, 10); g.fill(); g.strokeStyle = g.fillStyle = col[i]; g.lineWidth = 3;
        if (i === 0) { g.beginPath(); for (let k = 0; k <= 20; k++) { const u = k / 20, X = 16 + u * (W - 34), Y = h - 16 - Math.sin(u * 1.5) * (h - 40); k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); const u = Math.min(1, Math.pow(y / 3200, 0.5)); g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(16 + u * (W - 34), h - 16 - Math.sin(u * 1.5) * (h - 40), 6, 0, 7); g.fill(); }
        else if (i === 1) { words(g, A.rest ? "CLOSED" : fly ? `+${Math.floor(Math.max(0, t))}` : A.phase === "count" || A.phase === "wake" ? `-${Math.ceil(-t)}` : "READY", W / 2, h * 0.38, 38, col[1], W - 24); words(g, fly ? `${Math.round(y)} M UP` : "0 M UP", W / 2, h * 0.72, 18, "#F6EEDC", W - 24, { wt: 600 }); }
        else if (i === 2) { ["FUEL", "BROOMS", "KUGEL", "ATE?"].forEach((x, k) => { words(g, x, 18, 26 + k * ((h - 40) / 3.4), 16, "#F6EEDC", W - 50, { align: "left", wt: 600 }); g.fillStyle = k === 3 ? "#FFD27A" : "#7FE0C8"; g.beginPath(); g.arc(W - 24, 26 + k * ((h - 40) / 3.4), 6, 0, 7); g.fill(); }); }
        else { g.beginPath(); for (let k = 0; k <= 24; k++) { const X = 14 + k / 24 * (W - 28), Y = h * 0.45 + Math.sin(k * 0.8 + clock.now() * 1.4) * (6 + 16 * Math.min(1, R.loud || 0)); k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); words(g, "WIND: ask her sheitel", W / 2, h * 0.82, 13, "#F6EEDC", W - 20, { wt: 600 }); } g.restore(); }
}
function buildControl(rt) {
    const Q = CTRL, P = new Parts(), c = shell(rt, P, Q, { a: "#E4DAC2", b: "#D5C9AC", low: TEAL, rail: C.mustard, wall: C.cream, top: "#EFE6D3" }), d = Q.D / 2, w = Q.W / 2;
    // the ring of light, like the saucer the room sits in
    P.add(new THREE.TorusGeometry(3.1, 0.16, 8, 32), C.tomato, { y: Q.H - 0.12, rx: Math.PI / 2 }); P.add(new THREE.CircleGeometry(2.9, 28).rotateX(Math.PI / 2), "#FFF6DF", { y: Q.H - 0.06 });
    // two long desks before the glass, two behind: a sloped top, a row of screens each
    const scr = [], desk = (x, z, n) => { const L2 = n * 1.15; P.box(x - L2 / 2, x + L2 / 2, 0, 0.72, z - 0.05, z + 0.55, TEAL); P.box(x - L2 / 2 - 0.08, x + L2 / 2 + 0.08, 0.72, 0.8, z - 0.5, z + 0.62, C.wood, { gloss: 0.5 }); P.slab(x, 0.86, z - 0.12, L2 - 0.1, 0.06, 0.5, C.cream, { rx: 0.16 }); for (let i = 0; i < n * 5; i++) P.slab(x - L2 / 2 + 0.2 + i * (L2 - 0.4) / (n * 5 - 1), 0.92, z - 0.14 - (i % 2) * 0.14, 0.09, 0.05, 0.07, [C.tomato, C.mustard, "#7FE0C8", C.ink][(i * 7) % 4], { rx: 0.16 }); for (let i = 0; i < n; i++) { const X = x - L2 / 2 + (i + 0.5) * 1.15; P.box(X - 0.06, X + 0.06, 0.8, 1.0, z + 0.3, z + 0.42, C.ink); P.box(X - 0.5, X + 0.5, 0.94, 1.5, z + 0.24, z + 0.34, C.ink, { gloss: 0.3 }); scr.push([X, 1.22, z + 0.235, scr.length % 4]); } c("d" + x + z, x - L2 / 2 - 0.1, x + L2 / 2 + 0.1, z - 0.5, z + 0.65); };
    desk(-4.1, 3.4, 4); desk(4.1, 3.4, 4); desk(-4.1, 0.2, 3); desk(4.1, 0.2, 3); const seat = (x, z) => { P.cyl(x, 0, 0.42, z, 0.05, 0.05, C.ink, { n: 6 }); P.cyl(x, 0.4, 0.5, z, 0.27, 0.27, C.tomato, { n: 12 }); P.cyl(x, 0, 0.06, z, 0.3, 0.12, C.ink, { n: 10 }); P.box(x - 0.24, x + 0.24, 0.62, 1.0, z - 0.32, z - 0.25, C.tomato); }; for (const [x, z] of [[-5.25, 2.45], [-2.95, 2.45], [2.95, 2.45], [5.25, 2.45], [-4.1, -0.75], [4.1, -0.75], [5.25, -0.75]]) seat(x, z);
    // her microphone in the middle, on a stand like a lectern; the big button under a cake cover; the table with the food
    P.box(-0.45, 0.45, 0, 0.95, 4.75, 5.1, C.tomato); P.slab(0, 1.0, 4.9, 1.05, 0.07, 0.55, C.wood, { rx: 0.2 }); P.beam([0, 1.02, 4.85], [0, 1.42, 4.62], 0.035, C.ink); P.ball(0, 1.46, 4.6, 0.075, C.steel, { n: 8 }); c("mic", -0.5, 0.5, 4.6, 5.2);
    P.cyl(-7.2, 0, 0.9, -1.8, 0.34, 0.26, C.cream, { n: 14 }); P.cyl(-7.2, 0.9, 0.98, -1.8, 0.42, 0.42, C.mustard, { n: 16 }); P.ball(-7.2, 1.0, -1.8, 0.24, C.tomato, { n: 14, sy: 0.7 }); c("btn", -7.6, -6.8, -2.2, -1.4);
    P.box(6.1, 8.2, 0.78, 0.86, -4.9, -3.7, C.cream); P.box(6.1, 8.2, 0.3, 0.8, -4.92, -4.9, "#F2E3C8"); for (const [x, z] of [[6.2, -4.8], [8.1, -4.8], [6.2, -3.8], [8.1, -3.8]]) P.cyl(x, 0, 0.8, z, 0.04, 0.04, C.ink, { n: 6 }); P.box(6.35, 7.05, 0.86, 0.97, -4.6, -4.05, C.steel); P.box(6.4, 7.0, 0.93, 1.0, -4.55, -4.1, "#C98B3A"); P.cyl(7.5, 0.86, 1.22, -4.3, 0.22, 0.2, C.teal, { n: 12 }); P.ball(7.5, 1.26, -4.3, 0.09, C.mustard, { n: 8 }); c("food", 6, 8.3, -5, -3.6); for (let i = 0; i < 3; i++) P.cyl(7.9, 0.86, 0.98, -4.6 + i * 0.25, 0.05, 0.06, [C.tomato, C.mustard, C.teal][i], { n: 8 });
    put(rt, P);
    // the screens: one sheet, one draw
    const cv = document.createElement("canvas"); cv.width = 768; cv.height = 112; const g = cv.getContext("2d"), tx = rt.own(new THREE.CanvasTexture(cv)); tx.colorSpace = THREE.SRGBColorSpace; const p = [], uv = [], ix = []; scr.forEach(([x, y, z, k], i) => { const a = 0.46, b = 0.25; p.push(x + a, y - b, z, x - a, y - b, z, x - a, y + b, z, x + a, y + b, z); uv.push(k / 4, 0, (k + 1) / 4, 0, (k + 1) / 4, 1, k / 4, 1); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }); const G = rt.own(new THREE.BufferGeometry()); G.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); G.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(ix); const sm = new THREE.Mesh(G, rt.own(new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }))); sm.name = "Space_screens"; rt.add(sm); rt.data.screens = () => { screens(g, 768, 112); tx.needsUpdate = true; }; rt.data.screens();
    // the wall: the site's own big clock, and what the place thinks of itself
    if (R.board) { const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(4.4, 1.92)), rt.own(new THREE.MeshBasicMaterial({ map: R.board.material.map, toneMapped: false, color: "#EDEDED" }))); m.position.set(-w + 0.03, 2.75, 1.2); m.rotation.y = Math.PI / 2; rt.add(m); }
    plane(rt, 3.4, 1.3, w - 0.03, 2.75, 1.2, -Math.PI / 2, (q, a, b) => { q.fillStyle = PAINT.tomato; q.fillRect(0, 0, a, b); logo(q, a / 2, b * 0.4, b * 0.4, PAINT.cream, { w: a - 40, wood: "#FFE3B0" }); words(q, "Up. And back. Usually in that order.", a / 2, b * 0.8, b * 0.12, "#FFE9C2", a - 40, { wt: 600 }); }); plane(rt, 1.5, 0.5, -7.2, 1.6, -d + 0.03, 0, (q, a, b) => { q.fillStyle = PAINT.mustard; q.fillRect(0, 0, a, b); words(q, "DON'T", a / 2, b * 0.4, b * 0.55, PAINT.ink, a - 20); words(q, "(okay, once)", a / 2, b * 0.82, b * 0.2, PAINT.ink, a - 20, { wt: 600 }); }, { px: 256 });
    const glass = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.36, 14, 8, 0, TAU, 0, Math.PI / 2)), rt.own(new THREE.MeshStandardMaterial({ color: "#DDF1FF", transparent: true, opacity: 0.24, roughness: 0.08, depthWrite: false }))); glass.position.set(-7.2, 0.98, -1.8); rt.add(glass);
    rt.pointLight("space", "#fff1dc", 7, 15).position.set(0, Q.H - 1, 0);
    // who's in: she who counts, and three who watch
    rt.person("tzenner", WHO.tzenner.key, { x: 0, z: 4.05, ry: 0 }, { name: WHO.tzenner.name, colors: WHO.tzenner.colors }); [["e1", "npcMan", -5.25, 2.45, "#F4EFE2"], ["e2", "npcWoman", 2.95, 2.45, "#F2B93B"], ["e3", "npcMan", 4.1, -0.75, "#D95D39"]].forEach(([id, k, x, z, top]) => rt.person(id, k, { x, z, ry: 0 }, { name: "at the desk", pose: { sit: true }, y: 0.02, colors: { Top: top }, faceLulu: false, collide: false }));
    rt.every(9, 15, r => { const A = R.A; if (!A || r.busy || A.rest) return; const k = A.phase === "fly" ? (A.t < T.gone ? "fly" : A.t > T.seen ? "back" : null) : A.phase === "wake" || A.phase === "count" ? "count" : "idle"; if (k && !(A.phase === "count" && A.t > -12)) r.bubble(pick(L.desk[k]), r.byId[pick(["e1", "e2", "e3"])].p.obj, 2.6); });
    rt.hot({ id: "tz", x: 0, z: 3.1, r: 1.5, who: "tzenner", label: `🎙️ ${L.control.talk}`, action: r => talk(r) }); rt.hot({ id: "btn", x: -6.7, z: -1.8, r: 1.2, label: L.control.button, action: r => { r.data.light = 1.2; return r.say("", pick(L.button)); } }); rt.hot({ id: "scr", x: -4.1, z: -1.2, r: 1.3, label: L.control.board, action: r => { const A = R.A || clock.at(); return r.say("", A.phase === "fly" ? (A.t > T.seen ? L.screens.back : L.screens.fly) : A.phase === "count" || A.phase === "wake" ? L.screens.count : L.screens.idle); } }); rt.hot({ id: "food", x: 7, z: -3.3, r: 1.3, label: L.control.tray, action: r => r.say("", pick(L.tray)) });
    // outside: the real one
    const M0 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v0 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0); R.room = rt; if (R.folk) R.folk.off = { tzenner: true };
    rt.data.win = liveWindow(rt, { full: true, place: m => { const f = R.f || frame(); f.w(Q.at.x, Q.up, Q.at.z, v0); return m.copy(M0.compose(v0, q0.setFromAxisAngle(Y, f.h + Math.PI), one)); } });
}
async function talk(rt) {
    const id = "tzenner", A = R.A || clock.at(), c = CAST[id], w = WHO[id], o = { emoji: w.emoji, color: TEAL, person: rt.byId[id] }; if (A.phase === "count" && A.t > -14) return rt.bubble("Shh. I'm counting.", rt.byId[id].p.obj, 2); let list = []; try { list = (ctx.space.ways.offers("control") || []).filter(x => !x.who || x.who === id); } catch (e) { console.error("[space] offers", e); }
    const line = A.rest ? c.shut || pick(c.idle) : pick(c.idle); if (!list.length) return rt.say(w.name, line, o); const i = await rt.choose(w.name, line, [...list.map(x => x.label), "Just looking"], o); if (list[i] && list[i].act) return list[i].act(rt.byId[id].p, rt); return null;
}
let scrT = 0;
defineInterior({
    id: ROOM.control, name: "Mission control", short: "mission control", emoji: "🎙️", title: "🚀 MISSION CONTROL", tagline: L.control.tag, model: "space_controlkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#9CCBE8", ceil: CTRL.H - 0.4, bounds: bounds(CTRL), cam: { dist: 6.4, height: 3.4, lookY: 0.7 }, needs: () => !!(R && R.S),
    build(rt) { buildControl(rt); },
    tick(rt, dt) { if (rt.data.win) rt.data.win.tick(dt); if ((scrT -= dt) < 0) { scrT = 0.25; rt.data.screens(); } const k = save3d.settings && save3d.settings.calm ? 0 : Math.min(1, (R.loud || 0) * 1.6); rt.set.scene.position.y = k * 0.014 * Math.sin(ctx.time * 61) * Math.sin(ctx.time * 37); },      // (the room trembles, the world outside doesn't)
    dispose(rt) { if (rt.data.win) rt.data.win.dispose(); if (R.room === rt) R.room = null; if (R.folk) R.folk.off = null; },
});

// ── the gift shop ──
function buildShop(rt) {
    const Q = STORE, P = new Parts(), c = shell(rt, P, Q, { a: "#F3E6CB", b: "#E7C987", low: C.tomato, rail: C.cream, wall: "#FBF1DC", top: C.cream }), d = Q.D / 2, w = Q.W / 2;
    // two walls of shelves; the mugs, the tins, the globes and the soft ones stand on them, each kind on its own board
    const mug = (x, y, z, col) => { P.cyl(x, y, y + 0.2, z, 0.085, 0.09, col, { n: 10, gloss: 0.1 }); P.add(new THREE.TorusGeometry(0.055, 0.016, 5, 8), col, { x: x + 0.1, y: y + 0.1, z }); }, kn = (x, y, z, s = 1) => { P.ball(x, y + 0.2 * s, z, 0.2 * s, C.cream, { n: 12, sy: 0.92, gloss: 1 }); P.add(new THREE.TorusGeometry(0.198 * s, 0.03 * s, 6, 16), C.ink, { x, y: y + 0.17 * s, z, rx: Math.PI / 2 }); P.ball(x, y + 0.4 * s, z, 0.055 * s, C.tomato, { n: 6 }); for (const k of [-1, 1]) P.ball(x + k * 0.07 * s, y + 0.27 * s, z - 0.175 * s, 0.02 * s, C.ink, { n: 5 }); }, tin = (x, y, z) => { P.slab(x, y + 0.14, z, 0.2, 0.28, 0.07, C.steel, { rx: -0.12, gloss: 0.1 }); P.slab(x, y + 0.14, z - 0.045, 0.14, 0.14, 0.02, C.mustard, { rx: -0.12 }); }, globe = (x, y, z) => { P.cyl(x, y, y + 0.09, z, 0.13, 0.11, C.tomato, { n: 12 }); P.ball(x, y + 0.2, z, 0.13, "#DCEEF6", { n: 12, gloss: 0 }); P.cyl(x, y + 0.12, y + 0.27, z, 0.03, 0.02, C.teal, { n: 6 }); };
    const rack = (x0, x1, z) => { P.box(x0, x1, 0, 2.3, z + 0.42, z + 0.5, "#C98B57"); for (const x of [x0, x1 - 0.07]) P.box(x, x + 0.07, 0, 2.3, z - 0.06, z + 0.45, C.wood2); P.box(x0, x1, 0, 0.12, z - 0.04, z + 0.45, C.wood2); for (const y of [0.45, 1.0, 1.55]) P.box(x0 + 0.05, x1 - 0.05, y, y + 0.05, z - 0.06, z + 0.4, C.wood, { gloss: 0.4 }); P.box(x0 - 0.06, x1 + 0.06, 2.3, 2.4, z - 0.1, z + 0.5, C.cream); c("rack" + x0, x0, x1, z - 0.1, z + 0.6); }; rack(-5.1, -1.7, d - 0.55); rack(1.7, 5.1, d - 0.55);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (2.05 + i * 0.52), z = d - 0.4; mug(x, 1.6, z, [C.tomato, C.teal, C.mustard, C.cream][i % 4]); (s < 0 ? tin : globe)(x, 1.05, z); s < 0 ? globe(x, 0.5, z) : tin(x, 0.5, z); }
    // the hill of soft Kneidels in the middle, the counter, a stand of postcards
    P.cyl(0, 0, 0.5, 0.4, 1.15, 1.2, TEAL, { n: 20 }); P.cyl(0, 0.5, 0.58, 0.4, 1.28, 1.28, C.mustard, { n: 20 }); for (let r = 0; r < 3; r++) { const n = [9, 5, 1][r]; for (let i = 0; i < n; i++) { const a = i / n * TAU + r; kn(Math.sin(a) * [0.92, 0.48, 0][r], 0.56 + r * 0.3, 0.4 + Math.cos(a) * [0.92, 0.48, 0][r], [1.05, 1.1, 1.5][r]); } } rt.cols.push({ id: "hill", x0: -1.25, x1: 1.25, z0: -0.85, z1: 1.65, on: true });
    P.box(3.1, 4.0, 0, 1.0, -2.6, 0.6, C.tomato); P.box(3.0, 4.1, 1.0, 1.08, -2.7, 0.7, C.cream, { gloss: 0.4 }); P.box(3.35, 3.8, 1.08, 1.32, -1.5, -1.0, C.ink); P.slab(3.5, 1.42, -1.25, 0.06, 0.26, 0.42, C.steel, { rz: 0.3 }); for (let i = 0; i < 8; i++) P.box(3.09, 3.1, 0.12, 0.88, -2.5 + i * 0.39, -2.32 + i * 0.39, C.cream); c("counter", 3.0, 4.1, -2.7, 0.7);
    P.cyl(-3.9, 0, 1.75, -1.3, 0.05, 0.05, C.ink, { n: 6 }); P.cyl(-3.9, 0, 0.06, -1.3, 0.34, 0.3, C.ink, { n: 12 }); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; P.slab(-3.9 + Math.sin(a) * 0.27, 0.65 + r * 0.32, -1.3 + Math.cos(a) * 0.27, 0.22, 0.26, 0.02, ["#8FD3FF", "#FFD27A", "#1B2A4A", "#FF9E7A"][(i + r) % 4], { ry: a }); } c("cards", -4.3, -3.5, -1.7, -0.9);
    put(rt, P); plane(rt, 5.2, 1.0, 0, 3.05, d - 0.03, ry, (g, a, b) => { g.fillStyle = PAINT.teal; g.fillRect(0, 0, a, b); logo(g, a / 2, b * 0.52, b * 0.62, PAINT.cream, { w: a - 40, wood: "#FFE3B0" }); }); plane(rt, 2.6, 0.5, 0, 3.0, -d + 0.12, 0, (g, a, b) => { g.fillStyle = PAINT.mustard; g.fillRect(0, 0, a, b); words(g, "EXIT THROUGH SPACE", a / 2, b / 2 + 2, b * 0.5, PAINT.ink, a - 24); });
    plane(rt, 2.5, 1.7, w - 0.03, 2.2, -1, -Math.PI / 2, (g, a, b) => { g.fillStyle = PAINT.ink; g.fillRect(0, 0, a, b); words(g, "THE SHELVES", a / 2, b * 0.13, b * 0.12, "#FFD27A"); GOODS.forEach((x, i) => { const y = b * (0.3 + i * 0.145); words(g, x.label.replace(/^\S+\s/, ""), a * 0.07, y, b * 0.085, PAINT.cream, a * 0.68, { align: "left", wt: 600 }); words(g, String(x.price), a * 0.93, y, b * 0.09, "#FFD27A", 0, { align: "right" }); }); });
    rt.pointLight("space", "#ffeccc", 6, 12).position.set(0, Q.H - 0.8, 0); rt.person("breindy", "npcWoman", { x: 4.65, z: -1.2, ry: -Math.PI / 2 }, { name: L.shop.clerk, colors: { Top: "#8E5AA8", Bottom: "#2F6F73", Hair: "#8d6e63" } });
    rt.hot({ id: "shelves", x: 2.4, z: -1.2, r: 1.5, who: "breindy", label: L.shop.buy, action: r => shop(r) }); rt.hot({ id: "hill", x: 0, z: -1.2, r: 1.1, label: "Look at the hill of Kneidels", action: r => r.say("", "Forty of them, all smiling. The one on top is the boss.") });
}
async function shop(rt) {
    const who = L.shop.clerk, o = { emoji: "🛍️", color: PAINT.tomato, person: rt.byId.breindy }, i = await rt.choose(who, pick(L.shop.hi), [...GOODS.map(g => `${g.label} · ${g.price} 💰`), L.shop.bye], o), g = GOODS[i]; if (!g) return null; return rt.say(who, buy(g.id) ? g.line : L.shop.none, o);
}
/** One of the shelves' things: paid (the shops' one till), kept. → bought? */
export function buy(id) { const g = GOODS.find(x => x.id === id); if (!g || !buyExtra("souvenir", "space:" + id, g.price).ok) return false; S.have = S.have || {}; S.have[id] = (S.have[id] || 0) + 1; saveSoon(); emit("space:souvenir", { id, n: S.have[id] }); return true; }
defineInterior({ id: ROOM.shop, name: "The gift shop", short: "the gift shop", emoji: "🛍️", title: "🛍️ THE GIFT SHOP", tagline: L.shop.tag, model: "space_shopkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#fbf1dc", ceil: STORE.H - 0.4, bounds: bounds(STORE), cam: { dist: 5.6, height: 3.2, lookY: 0.5 }, build(rt) { buildShop(rt); } });

// ── the doors ──
export const DOORS = [{ id: "control", room: ROOM.control, x: CONTROL.door.x, z: CONTROL.door.z, nx: -1, nz: 0, l: L.control }, { id: "shop", room: ROOM.shop, x: SHOP.door.x, z: SHOP.door.z, nx: 0, nz: 1, l: L.shop }];
export let enterRoom = () => {};
export function wireRooms(run, save) {
    R = run; S = save; const open = () => !clock.rest(), at = D => { const f = R.f, a = f.w(D.x + D.nx * 1.2, 0, D.z + D.nz * 1.2, new THREE.Vector3()), b = f.w(D.x, 0, D.z, new THREE.Vector3()), nx = (a.x - b.x) / 1.2, nz = (a.z - b.z) / 1.2; return { x: a.x, z: a.z, ux: nz, uz: -nx, nx, nz, door: { x: b.x, z: b.z } }; }, here = () => R.S && ctx.foot && ctx.foot.active && ctx.foot.pos && R.D < 260 && !R.quiet();
    const enter = enterRoom = D => { if (ctx.state !== "footRun" || !R.S) return; if (!open()) { const o = ctx.foot.obj; if (o && ctx.foot.say) ctx.foot.say(o, D.l.closed, 3); return; } const F = at(D), n = ctx.world.highway.nearest(F.x, F.z, R.f.s, {}); emit("space:enter", { room: D.room }); ctx.foot.handoff(D.room, { s: n.s, d: n.d, side: Math.sign(n.d) || -1 }); };
    on("boot", () => { if (!ctx.foot || !ctx.foot.addSpot) return; for (const D of DOORS) { const spot = { r: 2.6, door: true, short: "ENTER", pos: () => (here() ? at(D) : null), label: () => (open() ? "🚪 " + D.l.name : `🔒 ${D.l.name} · closed`), act: () => enter(D) }; Object.defineProperty(spot, "walkIn", { get: () => (open() ? { id: D.room } : null) }); ctx.foot.addSpot(spot); } });
    let wt = 0; hook("hud", dt => { if ((wt -= dt || 0.03) > 0 || !here()) return; wt = 0.5; const p = ctx.foot.pos; for (const D of DOORS) { const F = at(D), reg = ctx.interiors && ctx.interiors[D.room]; if (reg && reg.warm && Math.hypot(F.x - p.x, F.z - p.z) < 24) reg.warm(); } });
}
