// features/roadster/field.js — 🛩️ GETZEL'S FIELD: the one place where it may fly. An old airstrip beside the highway (a fixed lap metre, the same for everybody): five hoops,
// five kugel carts, a turn round a pole, a painted X to come down on, a cow. Drive in, over the line, and the clock runs. No police (the cow). It pays nothing: a time on the barn.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, hook, emit, pick } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { LAP, lapS, canvasTex } from "../../world.js";
import { paved } from "../../core/driving.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels } from "../../models.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { sayAt } from "../world/places.js";
import { tone } from "../interiors/fx.js";
import { SWITCH } from "./data.js";
import { FIELD as Q, FL, fieldTime } from "./places-data.js";
import { hers } from "./fly.js";

let S = null; const wrap = s => ((lapS(s) - Q.lap + LAP * 1.5) % LAP) - LAP / 2;      // metres along the field from its middle, whatever the lap
export const R = { on: false, t: 0, i: 0, miss: 0, carts: 0, up: 0, u: 0, last: null, hit: new Set(), greet: false, chip: null, flown: false };
const B = { base: null, g: null, hoops: null, man: null, board: null, lamps: null };
/** She (or a point s, d) is in the field: the police don't look here. */
export const inField = (s = ctx.car.s, d = ctx.car.d) => { if (!SWITCH.on || !ctx.world || ctx.world.district || (ctx.town && ctx.town.active)) return false; const u = wrap(s); return u > Q.u0 - 6 && u < Q.u1 + 6 && d > Q.d0 - 2 && d < Q.d1 + 8; };
/** Old concrete: two strips, the turn at the end, the way in. */
const hard = (u, d) => (u > Q.u0 && u < Q.u1 && ((d >= 18 && d <= 34) || (d >= 40 && d <= 56) || (u > 112 && d >= 18 && d <= 56))) || (d >= 8.6 && d <= 20 && u > -166 && u < -132) || (d >= 8.6 && d <= 20 && u > 150 && u < 184);
paved.push((s, d) => (SWITCH.on && d > 8.6 && d < 57 && hard(wrap(s), d) ? 2 : 0));

// ── what stands there ──
const box = (w, h, d, x, y, z, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); return g.translate(x, y, z).toNonIndexed(); }, cyl = (r0, r1, h, x, y, z, n = 8) => new THREE.CylinderGeometry(r0, r1, h, n).translate(x, y, z).toNonIndexed();
const quad = (u0, u1, d0, d1, y, n = Math.max(1, Math.ceil((u1 - u0) / 10))) => new THREE.PlaneGeometry(u1 - u0, d1 - d0, n, 1).rotateX(-Math.PI / 2).translate((u0 + u1) / 2, y, (d0 + d1) / 2).toNonIndexed();
const paint = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); return g; };
/** Everything is made straight (x = along, z = off the road) and laid along the road's own bend. */
function lay(parts, base) { const g = mergeGeometries(parts.map(([q, c]) => paint(q, c))), p = g.attributes.position, o = {}; for (const [q] of parts) q.dispose(); for (let i = 0; i < p.count; i++) { ctx.world.highway.point(base + p.getX(i), p.getZ(i), o); p.setX(i, o.x); p.setZ(i, o.z); } g.computeVertexNormals(); g.computeBoundingSphere(); return g; }
function flat() {
    const P = [], C = "#B9B4A8", D = "#A8A396", W = "#F6F2E6"; P.push([quad(Q.u0, Q.u1, 18, 34, 0.035), C], [quad(Q.u0, Q.u1, 40, 56, 0.035), C], [quad(112, Q.u1, 34, 40, 0.035), C], [quad(-166, -132, 8.6, 18, 0.034), D], [quad(150, 184, 8.6, 18, 0.034), D]);
    for (let u = Q.u0 + 14; u < Q.u1 - 8; u += 22) P.push([quad(u, u + 0.22, 18, 34, 0.045, 1), D], [quad(u + 9, u + 9.22, 40, 56, 0.045, 1), D]);      // (slabs)
    for (let u = -108; u < 100; u += 15) { P.push([quad(u, u + 5, Q.laneA - 0.18, Q.laneA + 0.18, 0.05, 1), W], [quad(u, u + 5, Q.laneB - 0.18, Q.laneB + 0.18, 0.05, 1), W]); }
    for (let i = 0; i < 16; i++) for (let k = 0; k < 2; k++) P.push([quad(Q.start + k * 1.1, Q.start + (k + 1) * 1.1, 18 + i, 19 + i, 0.052, 1), (i + k) % 2 ? "#23262B" : W]);
    const x = Q.cross; for (const [r, c, y] of [[x.r, "#E2574C", 0.052], [x.r - 1.5, W, 0.056], [x.r - 3, "#E2574C", 0.06]]) P.push([new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2).translate(x.u, y, x.d).toNonIndexed(), c]); const X = g => g.translate(-x.u, 0, -x.d).rotateY(Math.PI / 4).translate(x.u, 0, x.d); P.push([X(quad(x.u - 5, x.u + 5, x.d - 0.7, x.d + 0.7, 0.066, 1)), W], [X(quad(x.u - 0.7, x.u + 0.7, x.d - 5, x.d + 5, 0.066, 1)), W]);
    for (const [u, a] of [[118, 1], [128, 1]]) for (let i = 0; i < 6; i++) P.push([quad(u + 7 - i, u + 8 - i, 26 + a * i * 0.9 - 0.5, 26 + a * i * 0.9 + 0.6, 0.05, 1), "#F2B93B"]);
    return P;
}
function solid() {
    const P = [], wood = "#8A5A3B", red = "#A5402F", white = "#F4EFE2";
    // the barn that was a hangar
    const b = [-150, 60.5]; P.push([box(17, 5.2, 9, b[0], 2.6, b[1]), red], [box(17.6, 0.3, 5.6, b[0], 6.35, b[1] - 2.35, 0).rotateX(0), "#5B4638"]); P.pop(); for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(18, 0.28, 5.6).rotateX(s * 0.52).translate(b[0], 6.15, b[1] + s * 2.35).toNonIndexed(); P.push([g, "#5B4638"]); } for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(0.01, 4.5, 2.4, 4, 1).rotateY(Math.PI / 4).scale(0.02, 1, 1.02).translate(b[0] + s * 8.42, 6.3, b[1]).toNonIndexed(); P.push([g, red]); }
    P.push([box(6, 4, 0.12, b[0] - 3.6, 2, b[1] - 4.52), "#6E2A20"]); for (const x of [-6.6, -0.6]) P.push([box(0.24, 4, 0.16, b[0] + x, 2, b[1] - 4.56), white]); P.push([box(6.2, 0.24, 0.16, b[0] - 3.6, 4, b[1] - 4.56), white]); for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(6.6, 0.2, 0.14).rotateZ(s * 0.56).translate(b[0] - 3.6, 2, b[1] - 4.57).toNonIndexed(); P.push([g, white]); }
    // hoops' legs, the pole of the turn with its flags, bales
    for (const h of Q.hoops) for (const s of [-1, 1]) P.push([cyl(0.07, 0.09, h.y, h.u, h.y / 2, h.d + s * Q.r, 6), "#6B6F76"]);
    const p = Q.pole; P.push([cyl(0.14, 0.2, 9, p.u, 4.5, p.d), white]); for (let i = 0; i < 4; i++) P.push([cyl(0.2, 0.2, 0.9, p.u, 1.4 + i * 2.1, p.d), "#E2574C"]); { const g = new THREE.ConeGeometry(0.75, 2.8, 8, 1, true).rotateZ(-Math.PI / 2 - 0.2).translate(p.u - 1.5, 8.6, p.d).toNonIndexed(); P.push([g, "#F08A3C"]); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; P.push([box(1.5, 0.85, 0.85, p.u + Math.cos(a) * 3.1, 0.43, p.d + Math.sin(a) * 3.1, -a + Math.PI / 2), i % 2 ? "#D9B65C" : "#CBA548"]); } for (const u of [-90, -96, -20, 58, 66]) P.push([box(1.6, 0.9, 0.9, u, 0.45, 37, u), "#D9B65C"], [box(1.5, 0.85, 0.85, u + 0.3, 1.32, 37.1, u * 2), "#CBA548"]);
    // the fence along the road, a gap at both ends
    for (let u = -128; u < 148; u += 6) { P.push([box(0.14, 1.1, 0.14, u, 0.55, 14.2), wood]); for (const y of [0.45, 0.9]) P.push([box(6, 0.1, 0.07, u + 3, y, 14.2), wood]); }
    // the cow
    const k = Q.cow, m = (w, h, d, x, y, z, c) => P.push([box(w, h, d, k.u + x, y, k.d + z), c]); m(1.75, 0.85, 0.8, 0, 1.05, 0, white); m(0.6, 0.5, 0.84, -0.3, 1.2, 0, "#3A3230"); m(0.4, 0.4, 0.84, 0.55, 0.95, 0, "#3A3230"); for (const x of [-0.65, 0.65]) for (const z of [-0.26, 0.26]) m(0.17, 0.66, 0.17, x, 0.33, z, "#3A3230"); m(0.55, 0.46, 0.44, 1.15, 1.42, 0, white); m(0.24, 0.3, 0.46, 1.42, 1.32, 0, "#E8A79B"); for (const z of [-0.32, 0.32]) m(0.12, 0.1, 0.24, 1, 1.6, z, "#3A3230"); for (const z of [-0.14, 0.14]) m(0.07, 0.2, 0.07, 1.02, 1.73, z, "#D8CDB8"); for (const z of [-0.23, 0.23]) m(0.06, 0.1, 0.03, 1.2, 1.5, z, "#23262B"); m(0.06, 0.6, 0.06, -0.9, 1, 0, "#3A3230"); m(0.34, 0.14, 0.34, 0.1, 0.56, 0, "#E8A79B");
    return P;
}
/** A row of kugel carts (n of them, one draw): white where its own color goes. They tip over when somebody lands in one, and stand up again for the next go. */
export const CART = ["#4E9F8E", "#E2574C", "#3E78B2", "#F2B93B", "#8E5AA8"];
export function carts(at) {
    const P = [], W = "#FFFFFF", c = W, post = "#6B6F76"; P.push([box(1.7, 0.75, 3, 0, 0.85, 0), c], [box(1.8, 0.08, 3.1, 0, 1.26, 0), "#F4EFE2"]); for (const s of [-1, 1]) for (const q of [-1, 1]) P.push([cyl(0.05, 0.05, 1.1, s * 0.75, 1.75, q * 1.35, 5), post]); for (const q of [-1, 1]) P.push([new THREE.CylinderGeometry(0.36, 0.36, 0.1, 10).rotateX(Math.PI / 2).translate(0, 0.36, q * 1.55).toNonIndexed(), "#2B2F36"]); for (let k = 0; k < 6; k++) P.push([box(2, k % 2 ? 0.06 : 0.12, 0.55, 0, 2.3, -1.38 + k * 0.55), c]); for (let k = 0; k < 3; k++) P.push([box(0.55, 0.22, 0.6, 0, 1.4, -0.9 + k * 0.9), "#C98B3A"]);
    const g = mergeGeometries(P.map(([q, h]) => paint(q, h))); for (const [q] of P) q.dispose(); g.computeVertexNormals(); const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), at.length); m.castShadow = true; m.frustumCulled = false; m.name = "Kugel_carts";
    const M = new THREE.Matrix4(), E = new THREE.Euler(), T = at.map(() => null), O = { mesh: m, at, T, set(i, k) { const a = at[i], q = T[i]; if (!q || !k) M.makeRotationFromEuler(E.set(0, a.h, 0, "YXZ")).setPosition(a.x, 0, a.z); else M.makeRotationFromEuler(E.set(q.a * k, a.h + q.b * k, q.c * k, "YXZ")).setPosition(a.x + q.x * k, Math.sin(Math.min(1, k) * Math.PI) * q.up + 0.75 * k, a.z + q.z * k); m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; },
        /** A collider touched cart i: over it goes. vx, vz: the car's way. */ tip(i, vx, vz) { if (T[i]) return false; const v = Math.min(1.6, Math.hypot(vx, vz) / 14), s = Math.random() < 0.5 ? -1 : 1; T[i] = { t: 0, a: s * 1.5, b: s * (0.4 + Math.random()), c: (Math.random() - 0.5) * 0.7, x: vx * 0.16 + s * 1.6 * Math.cos(at[i].h), z: vz * 0.16 - s * 1.6 * Math.sin(at[i].h), up: 0.7 + v }; for (const q of at[i].cols || []) q.off = true; return true; },
        tick(dt) { T.forEach((q, i) => { if (q && q.t < 1) { q.t = Math.min(1, q.t + dt * 1.5); O.set(i, 1 - (1 - q.t) * (1 - q.t)); } }); }, reset() { T.forEach((q, i) => { T[i] = null; for (const c of at[i].cols || []) c.off = false; O.set(i, 0); }); }, drop() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); m.dispose(); } };
    at.forEach((a, i) => { m.setColorAt(i, new THREE.Color(CART[i % 5])); O.set(i, 0); }); return O;
}
/** Kugel in the air. */
export function kugel(x, z) { for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 6; ctx.car.fx.emit(x, 1.3, z, Math.cos(a) * v, 3 + Math.random() * 4, Math.sin(a) * v, 0.45, 0.6, [0.78, 0.5, 0.2]); } tone(150, 0.2, "sawtooth", 0.07, 80); }
const NEXT = new THREE.Color("#FFC62B"), DONE = new THREE.Color("#43C463"), MISS = new THREE.Color("#C25A4E"), IDLE = new THREE.Color("#F4EFE2");
function colors() { const I = B.hoops; if (!I) return; Q.hoops.forEach((h, i) => I.setColorAt(i, R.hit.has(i) ? DONE : R.on && i < R.i ? MISS : R.on ? (i === R.i ? NEXT : IDLE) : R.last && R.last.hits ? (R.last.hits.includes(i) ? DONE : IDLE) : IDLE)); I.instanceColor.needsUpdate = true; }
const names = () => [...Q.rivals.map(r => [r[0], r[1]]), ...(S && S.field ? [["LULU", S.field]] : [])].sort((a, b) => a[1] - b[1]);
function board(c, w, h) { c.fillStyle = "#23352C"; c.fillRect(0, 0, w, h); c.strokeStyle = "#D8CDB8"; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = "#F6F2E6"; c.textAlign = "center"; c.font = "700 46px Fredoka, Arial, sans-serif"; c.fillText(FL.barn, w / 2, 62, w - 50); c.font = "600 34px Fredoka, Arial, sans-serif"; names().forEach((n, i) => { c.fillStyle = n[0] === "LULU" ? "#FFC62B" : "#DDE5DD"; c.textAlign = "left"; c.fillText(n[0], 40, 118 + i * 44, w - 190); c.textAlign = "right"; c.fillText(n[1].toFixed(1), w - 40, 118 + i * 44); }); }
function sheet() { const m = B.board; if (!m) return; const t = canvasTex(512, 300, board, false); if (m.material.map) m.material.map.dispose(); m.material.map = t; m.material.needsUpdate = true; }
function build(base) {
    clear(); B.base = base; const g = B.g = new THREE.Group(), hw = ctx.world.highway, o = {}; g.name = "Luft_field"; const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), F = new THREE.Mesh(lay(flat(), base), mat), T = new THREE.Mesh(lay(solid(), base), mat); F.receiveShadow = T.receiveShadow = T.castShadow = true; g.add(F, T);
    const I = B.hoops = new THREE.InstancedMesh(new THREE.TorusGeometry(Q.r, 0.17, 8, 30), new THREE.MeshBasicMaterial(), Q.hoops.length), M = new THREE.Matrix4(), E = new THREE.Euler(); Q.hoops.forEach((h, i) => { hw.point(base + h.u, h.d, o); M.makeRotationFromEuler(E.set(0, o.h, 0)).setPosition(o.x, h.y, o.z); I.setMatrixAt(i, M); I.setColorAt(i, IDLE); }); I.frustumCulled = false; g.add(I);
    B.carts = carts(Q.carts.map(u => { const p = hw.point(base + u, Q.laneA, {}); return { x: p.x, z: p.z, h: p.h + Math.PI / 2, cols: [] }; })); g.add(B.carts.mesh);
    const L = []; for (let u = Q.u0 + 4; u < Q.u1; u += 13) for (const d of [17.6, 56.4]) L.push([box(0.2, 0.2, 0.2, u, 0.16, d), "#8FD3FF"]); B.lamps = new THREE.Mesh(lay(L, base), new THREE.MeshBasicMaterial({ vertexColors: true })); g.add(B.lamps);
    B.board = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 4), new THREE.MeshStandardMaterial({ roughness: 0.9 })); hw.point(base - 146, 55.85, o); B.board.position.set(o.x, 2.6, o.z); { const a = hw.point(base - 146, 20, {}); B.board.lookAt(a.x, 2.6, a.z); } sheet(); g.add(B.board); ctx.scene.add(g); colors();
    const man = () => { if (B.g !== g || B.man) return; const p = B.man = spawnPerson("npcMan", { colors: { Top: "#B5533C", Bottom: "#4A6076", Hair: "#D9D4C8" } }); hw.point(base + Q.man.u, Q.man.d, o); p.obj.position.set(o.x, 0.04, o.z); p.obj.rotation.y = o.h; ctx.scene.add(p.obj); }; models.npcMan ? man() : ensureModels(["npcMan"]).then(man).catch(() => {});
}
function clear() { stop(); if (B.g) { B.g.removeFromParent(); B.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); if (o.isInstancedMesh) o.dispose(); } }); } if (B.man) B.man.obj.removeFromParent(); Object.assign(B, { carts: null, base: null, g: null, hoops: null, man: null, board: null, lamps: null }); R.greet = false; }
const AT = []; for (let n = -25; n * LAP < 400000; n++) AT.push(n * LAP + Q.lap);
on("boot", () => { const w = ctx.world; if (SWITCH.on && w && w.reserve) for (const s of AT) w.reserve(s + Q.u0 - 6, s + Q.u1 + 6, 1, 7.5, Q.d1 + 14); });
on("chunk:build", ({ chunk, world, s0, s1 }) => {
    if (!SWITCH.on || world.district || !["cruise", "party"].includes((ctx.G && ctx.G.mode) || "cruise")) return; for (const s of AT) {
        if (s + 500 < s0 || s - 500 > s1) continue; const put = (u, d, r, o) => { if (s + u < s0 || s + u >= s1) return; const p = world.road.point(s + u, d, {}); chunk.addCollider(Object.assign({ x: p.x, z: p.z, r, kind: "prop" }, o)); };
        if (s + Q.u0 - 150 >= s0 && s + Q.u0 - 150 < s1) chunk.sign(world, { s: s + Q.u0 - 150, d: 10.4, lines: FL.sign, bg: "#7A4B2E", w: 4.8, h: 2.2 });
        Q.carts.forEach((u, i) => { for (const q of [-0.9, 0.9]) put(u, Q.laneA + q, 0.9, { i, top: Q.cartTop, luft: "cart", onHit: () => false }); }); put(Q.pole.u, Q.pole.d, 0.5, { kind: "pole" }); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; put(Q.pole.u + Math.cos(a) * 3.1, Q.pole.d + Math.sin(a) * 3.1, 0.7, { top: 1 }); }
        for (const h of Q.hoops) for (const q of [-1, 1]) put(h.u, h.d + q * Q.r, 0.16, { top: h.y }); for (let x = -158; x <= -142; x += 2.6) put(x, 60, 1.6, { kind: "house" }); put(Q.cow.u, Q.cow.d, 1, { top: 1.7 }); for (const u of [-90, -96, -20, 58, 66]) put(u, 37, 0.8, { top: 1.8 });
    }
});

// ── the clock ──
export const say = (t, dur = 4) => { const m = B.man && B.man.obj.position, me = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.car.pos; if (m && Math.hypot(m.x - me.x, m.z - me.z) < 26) sayAt(t, B.man.obj, { who: FL.who, dur, y: 1.9 }); else H.toast(`${FL.emoji} ${FL.who}: “${t}”`, "", { key: "getzel" }); };      // (from far off he shouts)
function chip(on_) { if (!on_) { if (R.chip) R.chip.remove(); R.chip = null; return; } if (!R.chip) { const e = R.chip = document.createElement("div"); e.className = "day-chip"; H.hudSlot("left").appendChild(e); H.objective(e, { prio: H.OBJ.timed, id: "luftfield", icon: "🛩️" }); } const [a, b] = FL.chip(R.t.toFixed(1), R.i, Q.hoops.length), h = `<span class="ok">${a}</span><small>${b}</small>`; if (R.chip.dataset.t !== h) { R.chip.dataset.t = h; R.chip.innerHTML = h; } }
const colsOf = i => { const l = []; for (const ch of ctx.world.activeChunks()) for (const c of ch.colliders) if (c.luft === "cart" && c.i === i) l.push(c); return l; };
function go() { if (B.carts) B.carts.reset(); Object.assign(R, { on: true, t: 0, i: 0, miss: 0, carts: 0, hit: new Set(), last: null, flown: false }); colors(); say(pick(FL.go), 2.6); tone(880, 0.3, "square", 0.05); emit("roadster:field", { phase: "go" }); }
export function stop() { if (!R.on) return; R.on = false; chip(false); colors(); }
function finish(land, off) {
    const r = { t: R.t, miss: R.miss, carts: R.carts, land, off, hits: [...R.hit] }, T = fieldTime(r), was = S.field || 0, best = !was || T < was; r.total = T; R.last = r; stop(); colors(); S.fields = (S.fields || 0) + 1; if (best) { S.field = T; sheet(); } saveSoon();
    const far = off > Q.cross.r, extra = [r.miss ? `${r.miss} hoop${r.miss > 1 ? "s" : ""} missed` : "every hoop", r.carts ? "kugel everywhere" : "", far ? "beside the X" : "on the X"].filter(Boolean).join(" · "); H.banner(`<b>${T.toFixed(1)} s</b><small>${extra}</small>`, 3200, { key: "luftfield", prio: 2 });
    say(FL.cross[land === "drove" ? "drove" : far ? "far" : land === "lost" ? "bad" : land] || FL.cross.ok, 3.6); const beat = Q.rivals.filter(n => T < n[1] && !(was && was < n[1])).sort((a, b) => a[1] - b[1])[0]; setTimeout(() => say(best && beat && beat[1] === Q.rivals[0][1] ? FL.record : best && beat ? FL.beat(beat[0]) : best && was ? FL.best : FL.slow, 4), 3900 / Math.max(0.2, ctx.timeScale || 1));
    if (best) { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", 0.09, 0, i * 0.09)); rumble(0.4, 0.5, 300); } emit("roadster:field", { phase: "done", t: T, best }); emit("stat", { id: "luftFields", n: 1 });
}
on("roadster:land", e => { if (!R.on || R.i < Q.hoops.length || !e) return; const u = wrap(ctx.car.s), off = Math.hypot(u - Q.cross.u, ctx.car.d - Q.cross.d); if (off > 45 && u > Q.cross.u) return; finish(e.g, off); });
on("crash", e => { const c = e && e.collider; if (!c || c.luft !== "cart" || c.off) return; const p = ctx.car.pos, k = B.carts; if (!k) return; const a = k.at[c.i]; a.cols = colsOf(c.i); if (!k.tip(c.i, ctx.car.vx, ctx.car.vz)) return; kugel(c.x, c.z); if (R.on) R.carts++; say(pick(FL.cart), 2.2); emit("roadster:cart", { x: p.x, z: p.z }); });
hook("update", dt => {
    if (!SWITCH.on || !S || !ctx.world || ctx.world.district) return; const near = !(ctx.town && ctx.town.active) && ["cruise", "party"].includes((ctx.G && ctx.G.mode) || ""), car = ctx.car, u = near ? wrap(car.s) : 1e9, base = car.s - u; if (!near || Math.abs(u) > 620) { if (B.g) clear(); return; }
    if (!B.g || Math.abs(B.base - base) > 50) build(Math.round(base)); if (!hers() || ctx.state !== "playing") { if (R.on && ctx.state !== "playing" && ctx.state !== "paused") stop(); R.u = u; return; }
    const J = ctx.play && ctx.play.jump, y = J && J.air ? J.y : 0, d = car.d, was = R.u; R.u = u; if (!R.on) { if (was < Q.start && u >= Q.start && d > 17 && d < 35 && car.vF > 3 && Math.abs(u - was) < 20) go(); else return; }
    R.t += dt; if (R.t > Q.giveUp || !inField()) { stop(); return; } const h = Q.hoops[R.i];
    if (h) { if ((h.dir > 0 ? was < h.u && u >= h.u : was > h.u && u <= h.u) && Math.abs(u - was) < 20 && (h.dir > 0) === (d < 37)) { const o = Math.hypot(d - h.d, y + 0.7 - h.y), ok = o < Q.r - 0.25; if (ok) { R.hit.add(R.i); tone([659, 784, 880, 988, 1175][R.i], 0.25, "triangle", 0.1); rumble(0.2, 0.3, 120); } else { R.miss++; tone(196, 0.25, "sawtooth", 0.05, 150); } R.i++; colors(); if (Math.random() < 0.6 || !ok) say(pick(ok ? FL.hoop : FL.missed), 2); emit("roadster:hoop", { i: R.i - 1, ok, o: +o.toFixed(2) }); } }
    else if (y < 0.1 && !(J && J.pilot) && Math.hypot(u - Q.cross.u, d - Q.cross.d) < 3.5) finish("drove", 0); else if (u < Q.cross.u - 34 && y < 0.1) finish("drove", 99); chip(R.on);
});
hook("hud", dt => {
    if (!B.g || ctx.paused) return; B.carts.tick(dt); const night = (ctx.atmos && ctx.atmos.night) || 0; B.lamps.visible = night > 0.25; const p = B.man, me = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.car.pos; if (!p) return; const q = p.obj.position, D = Math.hypot(me.x - q.x, me.z - q.z); p.obj.visible = D < 160; if (D > 70) return; if (p.face) p.face(me.x, me.z, dt, 3); p.update(dt, { wave: R.on && R.t < 1.5, cheer: !!(R.last && ctx.time < R.cheer), point: R.on && R.i >= Q.hoops.length });
    if (!R.greet && D < 34 && inField() && !(ctx.foot && ctx.foot.active) && ctx.car.speed < 26) { R.greet = true; if (hers() && !S.fieldHi) { S.fieldHi = 1; saveSoon(); say(FL.hi[0], 6.5); } else say(hers() ? FL.hi[1] : pick(FL.other), 5); }
});
on("run:start", clear); on("title", clear); on("town:enter", clear);
export function initField(save) {
    S = save; if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 2.2, short: "TALK", pos: () => { const p = B.man; return p && ctx.state === "footRun" ? { x: p.obj.position.x, z: p.obj.position.z } : null; }, label: () => FL.who, act: () => { say(pick(FL.walk), 5); } });
}
let pinned = false; hook("hud", () => { if (pinned || !S || !ctx.pins || !ctx.pins.add) return; pinned = true; try { ctx.pins.add({ id: "hw:getzel", name: FL.name, icon: "🛩️", cat: "town", lap: Q.lap + Q.u0 + 20, d: Q.laneA, sub: FL.sub }); } catch (e) { /* the registry's own rules */ } });
export const fieldDebug = { R, B, Q, AT, wrap, go, stop, finish, clear, inField, hard };
