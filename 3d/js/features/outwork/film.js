// features/outwork/film.js — 🎬 A FILM IN HER PLACE: Perel puts her head in where Lulu owns something (a wreck, a house of hers that stands empty, a residence on Gelt Street) and by the time
// she has wiped her feet there are lamps in it. QUIET ON SET: three takes; the tap, the phone, the neighbor, the clock, a fly, her own stomach: she runs and stops each before the
// line is over. Then the director would like to move a wall. One room of its own that takes on the look of hers. Cost: ~25 draws; nothing until she walks in.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { defineInterior } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";
import { COLORS } from "../wrecks/data.js";
import { board } from "../wrecks/shell.js";
import { oldWall } from "../wrecks/room.js";
import { skyline } from "../wallst/penthouse.js";
import { outsideDebug } from "../wallst/outside.js";
import { FILM } from "./data.js";
import * as R from "./rules.js";
import { S, open, worth, tired, paid, pick, other, fail, log, fmt, T } from "./state.js";
import { CAST, tell, ask } from "./street.js";

export const CUR = { place: null, last: null };
const BETTER = 1.15, X = 5, Z = 3, HT = 2.8;
// ── where she is ──
/** The places of hers here that stand empty: [{ id, kind: "wreck" | "house" | "tower", x, z, h, look, address }] */
export function places() {
    const L = [], T0 = ctx.town.id, put = (id, kind, r, o) => { if (r) L.push(Object.assign({ id, kind, x: r.ap.x + r.ux * 1.5 + r.nx * 0.3, z: r.ap.z + r.uz * 1.5 + r.nz * 0.3, h: Math.atan2(r.nx, r.nz), back: { x: r.ap.x + r.nx * 0.5, z: r.ap.z + r.nz * 0.5 }, address: r.address }, o)); };
    if (T0 === "manhattan") { const P = ctx.highlife && ctx.highlife.penthouse, O = outsideDebug.OUT.S; if (P && O) for (const id of P.held()) { const D = O.doors.find(d => d.home && d.room === id); if (!D) continue; const w = ctx.manhattan.toWorld(D.x + D.fz * 2.4 + D.fx * 1.2, D.z - D.fx * 2.4 + D.fz * 1.2), b = ctx.manhattan.toWorld(D.x + D.fx * 1.6, D.z + D.fz * 1.6); L.push({ id, kind: "tower", x: w.x, z: w.z, h: Math.atan2(D.fx, D.fz), back: b, address: P.RES[id].name }); } return L; }
    const RE = ctx.realestate; if (!RE) return L;
    if (ctx.wrecks && ctx.wrecks.on !== false) for (const id in ctx.wrecks.mine || {}) { const w = ctx.wrecks.mine[id]; if (w.town === T0) put(id, "wreck", RE.home(id), { look: [w.paint.living ? w.paint.living[0] : null, null, w.ways.carpet] }); }
    for (const h of RE.owned()) if (h.town === T0 && !(RE.tenant && RE.tenant(h.id))) put(h.id, "house", RE.home(h.id), { look: h.look || null });
    return L;
}
CAST.push(() => {
    if (!open()) return []; const L = places(); if (!L.length) return []; const p = L.find(q => q.id !== S.last.filmAt) || L[0];
    return [{ key: "scout:" + p.id, W: FILM.scout, x: p.x, z: p.z, h: p.h, hi: FILM.hi.split(". ").slice(0, 2).join(". ").replace(/\.?$/, "."), act: scout, place: p, dress: q => { const k = new Kit(); k.box(0.3, 0.4, 0.03, "#6D4C41", 0, 0, 0); k.box(0.25, 0.33, 0.01, "#FFFFFF", 0, -0.01, 0.02); const o = k.build("Clipboard"); o.position.set(0, -0.46, 0.12); o.rotation.x = -1.2; if (q.limbs && q.limbs.Arm_L) { q.limbs.Arm_L.add(o); } } }];
});
async function scout(c) {
    const t = tired("film"); if (t) await tell(c, t); const i = await ask(c, `${t ? "" : FILM.hi.split(". ").slice(-1)[0] + " "}${FILM.ask(fmt(worth("film") * (c.place.kind === "tower" ? BETTER : 1)))}`, [FILM.yes, FILM.no]); if (i !== 0) return; go(c.place);
}
export function go(p) {
    CUR.place = p; DEF.title = "🎬 " + String(p.address || "HER PLACE").toUpperCase(); const f = ctx.foot.pos, n = ctx.world.road.nearest(f.x, f.z, ctx.car.s, {}); S.last.filmAt = p.id; saveSoon();
    if (!ctx.foot.handoff("filmset", { id: "filmset", s: n.s, d: n.d, side: Math.sign(n.d) || 1 })) CUR.place = null; return !!CUR.place;
}
/** Out: by the door she went in at (the street's own place for it is the middle of the road). */
function out() { const p = CUR.place; CUR.place = null; const f = ctx.foot && ctx.foot.pos; if (!p || !f) return; f.set(p.back.x, 0.05, p.back.z); if (ctx.foot.obj) { ctx.foot.obj.position.copy(f); ctx.foot.obj.rotation.set(0, p.h, 0); } if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); }

// ── what makes a noise, where she stops it: [x, z] · [x, y, z] of the noise itself ──
const AT = { drip: [[-4.0, -1.9], [-4.1, 1.15, -2.55]], clock: [[2.75, -2.25], [2.75, 2.0, -2.9]], phone: [[4.05, -1.35], [4.45, 0.95, -1.5]], neighbor: [[4.35, 0.75], [4.95, 1.4, 0.75]], fly: [[-4.35, 0.55], [-4.8, 1.6, 0.55]], stomach: [[-3.1, 2.15], null] };
const WORD = { drip: "Turn the tap off", clock: "Stop the clock", phone: "Pick it up", neighbor: "Tell the wall", fly: "Out of the window", stomach: "Eat the prop kugel" };

function build(rt) {
    const p = CUR.place || { kind: "wreck", look: null }, d = rt.data.f = { p, on: [], takes: [], n: 0, phase: "", stopped: 0, missed: 0, quick: false }, lk = i => (p.look && COLORS[p.look[i]] ? COLORS[p.look[i]].c : null), tower = p.kind === "tower", wreck = p.kind === "wreck", wall = lk(0) || (tower ? "#F4F1EC" : wreck ? "#A79F82" : "#EFE3CB"), floor = tower ? "#E2D9CC" : wreck ? "#7D6650" : "#B58457";
    rt.root.visible = false; rt.bounds = { x0: -X + 0.35, x1: X - 0.35, z0: -Z + 0.35, z1: Z - 0.3 }; rt.cols.length = 0; rt.spots.door = { x: 3.3, z: Z - 0.75, ry: Math.PI };
    const col = (x0, x1, z0, z1) => rt.cols.push({ x0, x1, z0, z1, on: true }), k = new Kit(), put = (kit, name, sh = true) => { const g = kit.build(name, { shadow: sh }); g.traverse(m => { if (m.isMesh && m.userData.ownGeometry) rt.own(m.geometry); }); rt.add(g); return g; };
    // the shell
    k.box(X * 2, 0.08, Z * 2, floor, 0, -0.04, 0); for (let i = 0; i < 11; i++) k.box(X * 2, 0.004, 0.018, tower ? "#CFC4B4" : "#5C4630", 0, 0.002, -Z + 0.3 + i * 0.55); k.box(X * 2, HT, 0.12, wall, 0, HT / 2, -Z - 0.06); k.box(0.12, HT, Z * 2, wall, -X - 0.06, HT / 2, 0); k.box(X * 2, 0.13, 0.05, "#F2EEE4", 0, 0.065, -Z + 0.03); k.box(3.3 - 0.62 + X, 0.45, 0.1, wall, (-X + 2.68) / 2, 0.225, Z); k.box(X - 3.92, 0.45, 0.1, wall, (3.92 + X) / 2, 0.225, Z);
    // the kitchen corner, the clock, the phone, the neighbor's wall with his picture shaking on it, the window
    k.box(1.7, 0.86, 0.62, tower ? "#FAFAFA" : "#8FA294", -4.1, 0.43, -Z + 0.34); k.box(1.76, 0.05, 0.68, "#ECE5D6", -4.1, 0.885, -Z + 0.35); k.box(0.56, 0.05, 0.38, "#90A4AE", -4.1, 0.915, -Z + 0.38); k.cyl(0.024, 0.024, 0.36, "#B0BEC5", -4.1, 1.08, -Z + 0.16, { m: "shiny" }); k.cyl(0.02, 0.02, 0.24, "#B0BEC5", -4.1, 1.24, -Z + 0.27, { rx: Math.PI / 2, m: "shiny" });
    k.cyl(0.27, 0.27, 0.06, "#5D4037", 2.75, 2.0, -Z + 0.05, { rx: Math.PI / 2 }, 20); k.cyl(0.23, 0.23, 0.065, "#FFFDF3", 2.75, 2.0, -Z + 0.055, { rx: Math.PI / 2 }, 20); k.box(0.02, 0.15, 0.01, "#212121", 2.75, 2.06, -Z + 0.095); k.box(0.11, 0.02, 0.01, "#212121", 2.8, 2.0, -Z + 0.095);
    k.box(0.55, 0.04, 0.5, "#6D4C41", 4.5, 0.72, -1.5); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.05, 0.7, 0.05, "#5D4037", 4.5 + a * 0.22, 0.35, -1.5 + b * 0.2); k.box(0.3, 0.1, 0.2, "#C62828", 4.5, 0.79, -1.5); k.box(0.34, 0.06, 0.07, "#B71C1C", 4.5, 0.88, -1.5);
    k.box(0.05, 1.3, 1.5, "#F2EEE4", -X + 0.02, 1.6, 0.55); k.box(0.055, 1.1, 0.62, "#BFE3F7", -X + 0.03, 1.6, 0.2); k.box(0.055, 1.1, 0.62, "#CDEBF9", -X + 0.03, 1.6, 0.9);
    col(-X, -3.2, -Z, -Z + 0.7); col(4.2, X, -1.8, -1.2);
    // the set: two marks on the floor, a small table with a pot that has seen things, two lamps, the camera on its tripod, cables, a box to sit on
    k.box(0.95, 0.05, 0.6, "#5D4037", 0, 0.7, -1.75); for (const s of [-1, 1]) k.box(0.08, 0.7, 0.5, "#4E342E", s * 0.38, 0.35, -1.75); k.cyl(0.2, 0.17, 0.22, "#78909C", 0, 0.84, -1.75, { m: "shiny" }, 16); k.cyl(0.21, 0.21, 0.02, "#90A4AE", 0, 0.96, -1.75, { m: "shiny" }, 16); k.ball(0.03, "#212121", 0, 0.99, -1.75); col(-0.5, 0.5, -2.1, -1.4);
    for (const s of [-1, 1]) { const x = s * 1.95, z = -0.55; for (let i = 0; i < 3; i++) { const a = i * 2.094; k.cyl(0.018, 0.018, 0.95, "#263238", x + Math.cos(a) * 0.2, 0.42, z + Math.sin(a) * 0.2, { rz: Math.cos(a) * 0.42, rx: -Math.sin(a) * 0.42 }); } k.cyl(0.02, 0.02, 1.2, "#37474F", x, 1.4, z); k.box(0.36, 0.3, 0.2, "#212121", x, 2.05, z, { ry: -s * 0.75 }); k.box(0.3, 0.24, 0.02, "#FFF3C4", x - s * 0.075, 2.05, z - 0.08, { ry: -s * 0.75, m: "glow" }); col(x - 0.2, x + 0.2, z - 0.2, z + 0.2); }
    { const z = 1.25;          // (between the lamps and the camera there is a lane as wide as a person in a hurry)
      for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; k.cyl(0.02, 0.02, 1.15, "#4E342E", Math.cos(a) * 0.24, 0.54, z + Math.sin(a) * 0.24, { rz: Math.cos(a) * 0.42, rx: -Math.sin(a) * 0.42 }); } k.box(0.26, 0.3, 0.5, "#263238", 0, 1.22, z); k.cyl(0.08, 0.1, 0.2, "#111111", 0, 1.22, z - 0.34, { rx: Math.PI / 2 }); for (const y of [0, 1]) k.cyl(0.17, 0.17, 0.07, "#37474F", 0, 1.52, z - 0.13 + y * 0.32, { rz: Math.PI / 2 }, 18); col(-0.3, 0.3, 0.9, 1.6); }
    k.box(0.05, 0.02, 2.2, "#212121", -1.95, 0.012, 0.6, { ry: 0.12 }); k.box(1.9, 0.02, 0.05, "#212121", -0.95, 0.012, 1.7, { ry: 0.08 }); k.box(1.15, 0.05, 0.55, "#FFFFFF", -3.1, 0.75, 2.65); for (const s of [-1, 1]) k.box(0.06, 0.75, 0.5, "#90A4AE", -3.1 + s * 0.5, 0.375, 2.65); k.box(0.42, 0.13, 0.28, "#C98F43", -3.1, 0.84, 2.62); k.box(0.43, 0.02, 0.29, "#8D5A22", -3.1, 0.91, 2.62); col(-3.75, -2.45, 2.35, Z); for (const x of [-0.92, 0.92]) k.box(0.3, 0.005, 0.05, "#E53935", x, 0.004, -1.05);
    put(k, "FilmRoom");
    // (the end wall with his picture on it is a thing of its own: on a phone held upright she is seen from that end, over a low edge of it)
    { const e = new Kit(); e.box(0.12, HT, Z * 2, wall, X + 0.06, HT / 2, 0); e.box(0.03, 0.62, 0.82, "#8D6E63", X - 0.02, 1.6, 0.75); e.box(0.035, 0.5, 0.7, "#90CAF9", X - 0.03, 1.6, 0.75); e.box(0.04, 0.16, 0.7, "#7CB342", X - 0.035, 1.43, 0.75); d.end = put(e, "FilmEnd"); const l = new Kit(); l.box(0.1, 0.3, Z * 2, wall, X + 0.05, 0.15, 0); d.low = put(l, "FilmEndLow", false); }
    // the back wall as it really is in there: old stripes, or the seventieth floor's glass
    const pic = (w, h, px, draw, x, y, z) => { const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w); draw(c.getContext("2d"), c.width, c.height); const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }))); m.position.set(x, y, z); rt.add(m); return m; };
    if (tower) { const n = ctx.atmos && ctx.atmos.night > 0.5 ? "night" : "day"; pic(5.0, 1.9, 900, (g, w, h) => { skyline(g, w, h, n, {}); g.fillStyle = "#37474F"; for (const u of [0, 0.25, 0.5, 0.75, 1]) g.fillRect(u * w - 5, 0, 10, h); g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8); }, -0.55, 1.5, -Z + 0.012); } else if (wreck && !lk(0)) pic(X * 2 - 0.02, HT - 0.15, 900, (g, w, h) => oldWall(g, w, h, 0), 0, HT / 2 + 0.06, -Z + 0.004);
    // the wall that is in his shot
    { const w = new Kit(); w.box(0.14, HT, 1.7, wall, 0, HT / 2, 0); w.box(0.17, 0.13, 1.72, "#F2EEE4", 0, 0.065, 0); w.box(0.16, 0.34, 0.26, "#FFF59D", 0, 1.5, 0.2); d.wall = put(w, "FilmWall"); d.wall.position.set(-2.55, 0, -Z + 0.85); d.wallCol = { x0: -2.65, x1: -2.45, z0: -Z, z1: -Z + 1.72, on: true }; rt.cols.push(d.wallCol); }
    // the slate, a fly, the rings a noise makes
    d.slate = board(0.42, 0.34, 256, (g, w, h) => { g.fillStyle = "#212121"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; for (let i = 0; i < 6; i++) if (i % 2) g.fillRect(i * w / 6, 0, w / 6, h * 0.2); g.textAlign = "center"; g.font = `700 ${h * 0.17}px Fredoka, Arial`; g.fillText(d.scene ? d.scene.name.split(" ").slice(0, 3).join(" ") : "", w / 2, h * 0.5, w * 0.9); g.font = `700 ${h * 0.24}px Fredoka, Arial`; g.fillText("TAKE ∞", w / 2, h * 0.84); });
    d.rings = {}; for (const id in AT) { const g = new THREE.Group(); g.visible = false; const at = AT[id][1]; if (at) g.position.fromArray(at); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.24, 0.022, 6, 24)), rt.own(new THREE.MeshBasicMaterial({ color: "#FF5252", transparent: true, opacity: 0.9, depthTest: false, toneMapped: false }))); m.renderOrder = 8; g.add(m); } rt.add(g); d.rings[id] = g; }
    { const f = new Kit(); f.ball(0.035, "#212121", 0, 0, 0); for (const s of [-1, 1]) f.box(0.05, 0.004, 0.03, "#CFD8DC", s * 0.035, 0.03, 0, { rz: s * 0.5 }); d.fly = put(f, "Fly", false); d.fly.visible = false; }
    // the people
    d.scene = CUR.scene || other("film", FILM.scenes); const Q = (id, W, x, z, ry, o = {}) => rt.person(id, W.key, { x, z, ry }, Object.assign({ name: W.name || id, colors: W.colors, faceLulu: false }, o)); Q("a", d.scene.a, -0.92, -1.3, 0.75); Q("b", d.scene.b, 0.92, -1.3, -0.75); Q("dir", FILM.director, -0.95, 1.95, Math.PI - 0.4, { pose: { sit: true } }); Q("scout", FILM.scout, 1.15, 2.0, Math.PI + 0.35); { const c = new Kit(); c.box(0.5, 0.04, 0.45, "#1565C0", 0, 0.46, 0); c.box(0.5, 0.26, 0.03, "#1565C0", 0, 0.86, -0.24); for (const s of [-1, 1]) { c.box(0.03, 0.95, 0.03, "#A1887F", s * 0.25, 0.5, -0.24); c.box(0.03, 0.62, 0.03, "#A1887F", s * 0.25, 0.31, 0.2); c.box(0.05, 0.03, 0.48, "#A1887F", s * 0.25, 0.64, 0); } const o = put(c, "DirectorChair"); o.position.set(-0.95, 0, 1.95); o.rotation.y = Math.PI - 0.4; }
    { const a = rt.byId.scout.p.limbs.Arm_R; if (a) { d.slate.position.set(0, -0.5, 0.16); d.slate.rotation.x = -0.4; a.add(d.slate); rt.own(d.slate.geometry, d.slate.material, d.slate.material.map); } }
    for (const id in AT) rt.hot({ id: "no_" + id, easy: 1, x: AT[id][0][0], z: AT[id][0][1], r: 1.15, enabled: () => d.on.some(q => q.id === id), label: () => WORD[id], action: q => hush(q, d, id) });
    rt.hot({ id: "dir", who: "dir", x: -0.95, z: 1.95, r: 1.1, enabled: () => !d.phase, label: "🎬 " + FILM.director.name, action: () => null });
    { const o = new THREE.Object3D(); o.name = "ClockOfTheSet"; rt.set.add(o); }          // (it has its own clock, and that's the point: features/alive hangs no second one)
    rt.pointLight("", "#FFE6B0", 7, 8, 1.6).position.set(0, 2.5, 0.2); rt.camFn = lens; DEF.noWalkOut = true; d.job = shoot(rt, d).catch(e => fail("shoot", e));
}
/** She got to it. */
function hush(rt, d, id) {
    const i = d.on.findIndex(q => q.id === id); if (i < 0) return; d.on.splice(i, 1); d.stopped++; if (d.rings[id]) d.rings[id].visible = false; rt.bubble(FILM.noises[id][1], rt.lulu.obj, 2); tone(420, 0.06, "triangle", 0.07); tone(300, 0.09, "triangle", 0.06, 0, 0.07); if (rt.lulu.act) try { rt.lulu.act(id === "stomach" ? "eat" : "reach", 0.7); } catch (e) { /* */ } if (id === "fly") d.fly.visible = false; log("hush", { id });
}
function start(rt, d, id, secs) { d.on.push({ id, t: 0, secs, b: 0 }); const o = d.rings[id]; o.visible = true; if (id === "fly") d.fly.visible = true; log("noise", { id }); }
const VOICE = { drip: () => tone(1250, 0.05, "sine", 0.1, 620), clock: () => { tone(900, 0.03, "square", 0.05); tone(620, 0.03, "square", 0.05, 0, 0.3); }, phone: () => { for (let i = 0; i < 4; i++) tone(i % 2 ? 1180 : 940, 0.06, "square", 0.045, 0, i * 0.07); }, neighbor: () => { tone(95, 0.09, "square", 0.12); tone(95, 0.09, "square", 0.12, 0, 0.2); }, fly: () => tone(210, 0.4, "sawtooth", 0.035, 260), stomach: () => tone(75, 0.5, "sawtooth", 0.08, 48) };
/** The three takes, the wall, the coins. */
async function shoot(rt, d) {
    const Dr = FILM.director, o = () => ({ emoji: Dr.emoji, color: Dr.color, person: rt.byId.dir }), W8 = s => rt.wait(d.quick ? s * 0.12 : s), gone = () => rt.disposed; await rt.wait(1.2); if (gone()) return;
    d.phase = "hello"; await rt.say(Dr.name, `${FILM.hello} "${d.scene.name}."`, o()); if (gone()) return; await rt.say(FILM.scout.name, FILM.rules, { emoji: FILM.scout.emoji, color: FILM.scout.color, person: rt.byId.scout }); if (gone()) return;
    const bag = Object.keys(AT).sort(() => Math.random() - 0.5); let bi = 0;
    for (let n = 0; n < 3; n++) {
        d.n = n; d.phase = "slate"; d.on.length = 0; rt.bubble(`${d.scene.name}, take ${["one", "two", "three… thousand"][n]}!`, rt.byId.scout.p.obj, 2, { hold: true }); await W8(1.5); if (gone()) return; tone(1500, 0.03, "square", 0.14); rt.bubble(FILM.action, rt.byId.dir.p.obj, 1.8, { hold: true }); await W8(1.2); if (gone()) return;
        d.phase = "take"; d.cut = 0; const N = 3 + n, len = 21 + n * 2, due = Array.from({ length: N }, (_, i) => 0.6 + i * (len - 7) / N + Math.random() * 0.8), T1 = { t: 0, n: 0 }; let li = -1; d.stopped = 0;
        while (T1.t < len && !d.cut) {
            await rt.wait(0.1); if (gone()) return; T1.t += 0.1 * (d.quick ? 6 : 1); const l = Math.min(2, Math.floor(T1.t / (len / 3))); if (l > li) { li = l; const s = l % 2 ? "b" : "a"; d.speaks = s; rt.bubble(d.scene.lines[l], d.up ? SUB : rt.byId[s].p.obj, Math.min(len / 3 - 0.3, 6.4), { hold: true }); }
            if (T1.n < N && T1.t > due[T1.n] && d.on.length < 2) { T1.n++; let id = bag[bi++ % bag.length]; if (d.on.some(q => q.id === id)) id = bag[bi++ % bag.length]; start(rt, d, id, [9, 8.2, 7.4][n]); }
        }
        // (whatever is still going when the line is over: he heard that, too, unless it had only just begun)
        const late = d.on.some(q => q.t > 2.5); for (const id in d.rings) d.rings[id].visible = false; d.fly.visible = false; d.on.length = 0; d.speaks = ""; const bad = d.cut || late; d.takes.push(bad ? 0.4 * d.stopped / N : 1); d.phase = "cut"; rt.bubble(bad ? FILM.cut[n % FILM.cut.length] : pick(FILM.good), rt.byId.dir.p.obj, 3, { hold: true }); tone(bad ? 170 : 880, 0.2, bad ? "sawtooth" : "triangle", 0.08); if (!bad) rt.burst({ x: 0, y: 2.1, z: -0.8 }, ["#FFD54F", "#FFFFFF"], 12); log("take", { n, bad: !!bad, stopped: d.stopped, of: N }); await W8(2.9); if (gone()) return;
    }
    d.phase = "wall"; const w = FILM.wall, wn = Math.max(5, Math.round(T.wall * R.thin(S.thin.film))), i = await rt.choose(Dr.name, w.q, [w.yes(wn), w.no], o()); if (gone()) return; let more = 0;
    if (i === 0) { more = wn; d.push = 1; tone(70, 0.9, "sawtooth", 0.1, 55); await W8(1.6); if (gone()) return; await rt.say(Dr.name, w.done, o()); if (gone()) return; if (d.p.kind !== "wreck") { S.wall = { at: d.p.address || "your place", n: Math.round(wn * T.wallBack) }; await rt.say(FILM.scout.name, w.house, { emoji: FILM.scout.emoji, color: FILM.scout.color, person: rt.byId.scout }); } }
    if (gone()) return; const q = R.mean(d.takes); d.q = q; await rt.say(Dr.name, pick(FILM.end[R.word(q)]), o()); if (gone()) return; d.phase = "over"; if (more) wallet.add(more); paid("film", q, { cost: 0, times: d.p.kind === "tower" ? BETTER : 1 }); if (rt.lulu.act) rt.lulu.act("cheer", 1.2); await rt.wait(1.4); if (!gone()) rt.leave();
}
/** One view with every corner of it in the picture: she has to SEE what makes the noise. Sideways from where the front wall would be; upright from the end of the room, its
 *  long side up the screen (from the front the telephone and the window were off both edges, and he heard them anyway). */
const _c = new THREE.Vector3(), _l = new THREE.Vector3();
const SUB = new THREE.Vector3(X + 1.35, -2.1, -0.35);      // (upright: the scene's words under the set, like a film's; over the actors they hid her and what makes the noise)
function lens(rt, dt, snap) {
    const cam = rt.set.camera, d = rt.data.f, up = cam.aspect < 1, L = rt.lulu.obj.position, turned = d && d.up !== up, k = snap || turned || !rt.data.lp ? 1 : 1 - Math.exp(-dt * 3), x = L.x * 0.12;
    if (up) { _c.set(9.3, 11.2, L.z * 0.1 - 0.35); _l.set(1.55, 0.4, L.z * 0.1 - 0.35); } else { _c.set(x, 4.7, 8.6); _l.set(x * 0.8, 0.95, -0.7); } rt.yaw = up ? Math.PI / 2 : 0; if (d && d.end) { d.up = up; d.end.visible = !up; d.low.visible = up; }          // (…and up on the stick goes up the picture)
    if (k === 1) { rt.data.lp = _c.clone(); rt.data.ll = _l.clone(); } else { rt.data.lp.lerp(_c, k); rt.data.ll.lerp(_l, k); } cam.position.copy(rt.data.lp); cam.up.set(0, 1, 0); cam.lookAt(rt.data.ll); const f = up ? 58 : 44; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } return true;
}
function tick(rt, dt) {
    const d = rt.data.f; if (!d) return; const t = rt.t || 0, D8 = d.quick ? dt * 6 : dt;
    for (const s of ["a", "b"]) if (rt.byId[s]) rt.byId[s].pose = { talk: d.speaks === s };
    for (const q of d.on.slice()) {
        q.t += D8; q.b -= D8; const at = AT[q.id][1], g = d.rings[q.id], hot = q.t / q.secs; if (!at) { const L = rt.lulu.obj.position; g.position.set(L.x, 0.95, L.z); } g.quaternion.copy(rt.set.camera.quaternion); g.children.forEach((m, i) => { const u = (t * 1.3 + i / 3) % 1; m.scale.setScalar(0.5 + u * (1.5 + hot)); m.material.opacity = (1 - u) * 0.95; });
        if (q.b <= 0) { q.b = 1.5; try { VOICE[q.id](); } catch (e) { /* */ } if (q.t < 0.2 || q.t > 3) rt.bubble(FILM.noises[q.id][0], q.id === "stomach" ? rt.lulu.obj : g, 1.5, { y: 0.35 }); } if (q.t > q.secs) d.cut = 1;
    }
    if (d.fly.visible) d.fly.position.set(-4.4 + Math.sin(t * 5) * 0.35, 1.6 + Math.sin(t * 7.3) * 0.3, 0.55 + Math.cos(t * 6.1) * 0.4);
    if (d.push && d.wall.position.x > -3.35) { d.wall.position.x -= dt * 0.55; d.wallCol.x0 = d.wall.position.x - 0.1; d.wallCol.x1 = d.wall.position.x + 0.1; }
}
export const DEF = defineInterior({
    id: "filmset", name: "the set", short: "the set", emoji: "🎬", title: "🎬 A FILM", tagline: "quiet, please", model: "homesKit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor",
    cam: { fixed: true, dist: 8, height: 5.0, lookY: 0.9, open: { z1: 1.0 } }, walkSpeed: 3.9, build, tick, dispose() { DEF.noWalkOut = false; }, needs: () => !!CUR.place,
});
on("boot", () => {
    const reg = ctx.interiors && ctx.interiors.filmset; if (reg && !reg.wrapped) { const e0 = reg.enter.bind(reg); reg.wrapped = true; reg.enter = (o = {}) => { const x0 = o.exit; return e0(Object.assign({}, o, { exit: () => { if (typeof x0 === "function") x0(); try { out(); } catch (e) { fail("out", e); } } })); }; }
    const Hl = ctx.highlife; if (!Hl || !Hl.addBill) return;          // (🧾 a wall that has to go back where it was)
    Hl.addBill({ id: "outworkWall", owns: () => !!S.wall, lines: () => (S.wall ? [[`Putting a wall back (${S.wall.at})`, S.wall.n]] : []), rows: () => [], billed() { S.wall = null; saveSoon(); }, behind() { /* he sends another one */ }, paid() { /* */ } });
});
