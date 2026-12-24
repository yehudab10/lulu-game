// features/hungry/room.js — 🏛️ SECONDS, the house: a parlor with a fire and a clock that stopped, a long table for thirteen, a dessert trolley nobody
// looks at, and behind the glass above it people in evening clothes who eat. Box-built and baked; everything there are thirteen of (chairs, bowls,
// candles, bibs) is one instanced draw. The napkin room is in the same scene, far off to the side (nothing of it is drawn until she falls into it).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { kit, shell, sign, crowd, _m, q3, _v, _s, _dp } from "../wallst/kit.js";
import { Bag } from "../broadway/kit.js";
import { CAST, L } from "./data.js";

export const RM = { W: 15, D: 28, H: 6.2, glass: 11.6 }, SX = 1.3, TB = { x: 0.92, z0: 1.0, z1: 9.2, y: 0.76 }, HEAD = { x: 0, z: 10.3 }, BELL = { x: 2.7, z: -1.9 }, FIRE = { x: 7.1, z: -7.2 }, CLOCK = { x: -7.0, z: -5.0 }, RUG = { x: 0, z: -7.2, w: 4.6, d: 3.4 }, NAP = { x: 60, z: 0 }, DOOR = { z: -13.9 };
kit("hungry_kit", RM.D);
export const low = () => !!(ctx.gfx && ctx.gfx.tier === "low");
const HIDE = 0.0001;

/** Whose place is where: the first six down one side, Lulu at the foot, the rest up the other; on the second evening they've moved up (SLOT: { id: [side, how far from the foot] }). ry: they face the table. */
const SLOT = {};
/** 👯 Friends at the table: { uid: the number of the chair (somebody's who isn't there tonight) }; the first sits at the foot. */
const PL = {};
export function seatOf(id) {
    if (PL[id] != null && !SLOT[id]) return { x: 0, z: 0.5, ry: 0, i: 12, foot: true };
    if (PL[id] != null) { const [side, k] = SLOT[id]; return { x: side * SX, z: 1.9 + 1.3 * k, ry: -side * Math.PI / 2, i: PL[id], side, k }; }
    if (id === "lulu") return { x: 0, z: 0.5, ry: 0, i: 12, foot: true };
    const i = CAST.findIndex(c => c.id === id), [side, k] = SLOT[id] || (i < 6 ? [1, 5 - i] : [-1, i - 6]);
    return { x: side * SX, z: 1.9 + 1.3 * k, ry: -side * Math.PI / 2, i, side, k };
}
/** Everybody closer: no gap on either side, both as long as each other; `first` sits next to her. → how far up the table goes */
export function moveUp(ids, first = null) {
    const S = { "1": [], "-1": [] }; for (const id of ids.slice().sort((a, b) => seatOf(a).k - seatOf(b).k)) if (id !== first) S[seatOf(id).side].push(id); if (first) S[-1].unshift(first);
    while (Math.abs(S[1].length - S[-1].length) > 1) { const [a, b] = S[1].length > S[-1].length ? [S[1], S[-1]] : [S[-1], S[1]]; b.push(a.pop()); }
    for (const k of Object.keys(SLOT)) delete SLOT[k]; for (const s of [1, -1]) S[s].forEach((id, k) => { SLOT[id] = [s, k]; }); return 1.9 + 1.3 * (Math.max(1, S[1].length, S[-1].length) - 1) + 0.8;
}
/** 👯 The friends' table: whoever isn't there is cleared away, the friends sit at the foot, the rest move up behind them. → how far up it goes */
export function layTable(T, npcs, friends) {
    for (const id of IDS.concat(Object.keys(PL))) { T.chair(id, { s: 0 }); T.place(id, false); T.candle(id, false, false); }
    const S = { "1": [], "-1": [] }, free = CAST.map((c, i) => i).filter(i => !npcs.includes(CAST[i].id)); for (const id of npcs.slice().sort((a, b) => seatOf(a).k - seatOf(b).k)) S[seatOf(id).side].push(id);
    friends.slice(1).forEach((u, j) => S[j % 2 ? -1 : 1].splice(j >> 1, 0, u)); while (Math.abs(S[1].length - S[-1].length) > 1) { const [a, b] = S[1].length > S[-1].length ? [S[1], S[-1]] : [S[-1], S[1]]; b.push(a.pop()); }
    for (const o of [SLOT, PL]) for (const k of Object.keys(o)) delete o[k]; friends.forEach((u, j) => { PL[u] = free[j]; }); for (const s of [1, -1]) S[s].forEach((id, k) => { SLOT[id] = [s, k]; });
    for (const id of npcs.concat(friends)) { T.chair(id); T.place(id, true, { bowl: false }); T.soup(id, 0); T.candle(id, true); } return 1.9 + 1.3 * (Math.max(1, S[1].length, S[-1].length) - 1) + 0.8;
}
/** The middle of somebody's place on the cloth (bowl, candle). */
const placeOf = id => { const s = seatOf(id); return s.foot ? { x: 0, z: TB.z0 + 0.28, ry: 0 } : { x: Math.sign(s.x) * (TB.x - 0.26), z: s.z, ry: s.ry }; };
const IDS = CAST.map(c => c.id).concat(["lulu"]);
const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

export function buildRoom(rt) {
    for (const o of [SLOT, PL]) for (const k of Object.keys(o)) delete o[k];
    const { W, D, H, glass: G } = RM, own = o => rt.own(o);
    const K = shell(rt, { W, D, H, floor: ["#4A3428", "#3B291F"], checker: "#5A4232", wall: "#C9A24A", side: "#3E2A44", front: "#3E2A44", frontGlass: false, strips: false, tileM: 2.0, shine: true, tone: "#2A1A20" });
    rt.bounds.z1 = G - 0.35; const B = K.box, C = K.cyl, gold = "#C9A24A", wood = "#4E2F22", dark = "#2A1A20";
    // ── walls: panels, gold rails, portraits of the Overbys eating ──
    K.group("walls");
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const z = -12 + i * 3.7, x = s * (W / 2 - 0.03), a = (c, d, y0, y1, w) => B(c, s > 0 ? x - d : x, s > 0 ? x : x + d, y0, y1, z - w, z + w); a("#4C3454", 0.03, 1.15, 4.9, 1.35); a("#35233B", 0.05, 1.3, 4.75, 1.2); }
    for (const s of [-1, 1]) { const x = s * (W / 2 - 0.06); B(gold, x - 0.05, x + 0.05, 5.1, 5.2, -D / 2, G); B(gold, x - 0.04, x + 0.04, 1.0, 1.07, -D / 2, G); }
    // ── the wall under the glass, the frame, the room behind it ──
    K.group("glasswall");
    B("#3E2A44", -W / 2, W / 2, 0, 2.45, G, G + 0.16); B("#3E2A44", -W / 2, W / 2, 5.5, H, G, G + 0.16); for (const s of [-1, 1]) B("#3E2A44", s > 0 ? 6.4 : -W / 2, s > 0 ? W / 2 : -6.4, 2.45, 5.5, G, G + 0.16);
    for (const y of [2.42, 5.46]) B(gold, -6.5, 6.5, y, y + 0.09, G - 0.06, G + 0.18); for (const x of [-6.44, -2.15, 2.15, 6.44]) B(gold, x - 0.05, x + 0.05, 2.45, 5.5, G - 0.05, G + 0.17);
    B("#6D4A3A", -6.4, 6.4, 2.3, 2.45, G, D / 2); B("#FFF8EA", -6.2, 6.2, 2.45, 3.2, G + 0.5, G + 1.05); B(gold, -6.2, 6.2, 3.2, 3.215, G + 0.72, G + 0.83);
    for (let i = 0; i < 16; i++) { const x = -5.8 + i * 0.773; C("#FFFFFF", x, G + 0.86, 0.13, 0.1, 3.2, 3.225, 12); C(["#C98A4B", "#8E2446", "#6B8E3A", "#E8C766"][i % 4], x, G + 0.86, 0.05, 0.08, 3.225, 3.275, 8); C("#D7F0F7", x + 0.28, G + 0.75, 0.034, 0.02, 3.2, 3.36, 6); }
    for (let i = 0; i < 26; i++) C(["#8E2446", "#7A1D3B"][i % 2], -6.2 + i * 0.496, D / 2 - 0.1, 0.24, 0.26, 2.45, 5.9, 7);
    const pane = B(own(new THREE.MeshStandardMaterial({ color: "#BFE3F2", roughness: 0.06, metalness: 0.3, transparent: true, opacity: 0.13, depthWrite: false })), -6.4, 6.4, 2.5, 5.46, G - 0.01, G + 0.01, true); pane.castShadow = pane.receiveShadow = false; pane.userData.keepClear = true;
    // ── the table, the trolley ──
    K.group("table");
    const cl = new Bag(); cl.box("#F7F1E6", -TB.x, TB.x, 0.16, TB.y - 0.01, TB.z0, TB.z1).box("#FFFDF7", -TB.x - 0.02, TB.x + 0.02, TB.y - 0.03, TB.y, TB.z0 - 0.02, TB.z1 + 0.02).box("#6A1B3A", -0.22, 0.22, TB.y, TB.y + 0.006, TB.z0, TB.z1); const cloth = cl.mesh(own); cloth.receiveShadow = true; cloth.castShadow = !low(); cloth.name = "HgTable"; rt.add(cloth);
    const dishes = [3.2, 5.8].map(z => { const j = new Bag(); j.cyl(gold, 0, 0.025, 0, 0.16, 0.05, { r2: 0.19, seg: 16 }); for (let k = 0; k < 6; k++) j.cyl(["#8E2446", "#C9A24A", "#6B8E3A"][k % 3], Math.cos(k * 1.047) * 0.11, 0.085, Math.sin(k * 1.047) * 0.11, 0.05, 0.07, { r2: 0.032, seg: 12 }); const m = j.mesh(own); m.position.set(0, TB.y, z); rt.add(m); return m; });
    K.col("table", -TB.x - 0.75, TB.x + 0.75, TB.z0 + 0.25, TB.z1 + 0.3);
    // (at the head of the table no chair, but the dessert trolley: in the light, in plain sight, and nobody dares look at it)
    const tr = new Bag(); for (const y of [0.3, 0.78]) tr.box(wood, -0.46, 0.46, y, y + 0.05, -0.34, 0.34).box(gold, -0.48, 0.48, y + 0.05, y + 0.065, -0.36, 0.36); for (const x of [-0.42, 0.42]) for (const z of [-0.3, 0.3]) tr.cyl(gold, x, 0.46, z, 0.02, 0.8, { seg: 8 }).cyl("#17131B", x, 0.05, z, 0.055, 0.035, { rx: Math.PI / 2, seg: 12 }); tr.cyl(gold, 0, 1.0, 0.4, 0.018, 0.92, { rz: Math.PI / 2, seg: 8 }).cyl("#FFFFFF", 0, 0.855, 0, 0.44, 0.02, { seg: 26 }).cyl("#FFF8EA", 0.3, 0.352, 0.05, 0.1, 0.03, { seg: 14 }).cyl("#FFF8EA", 0.3, 0.382, 0.05, 0.1, 0.03, { seg: 14 });
    const trolley = new THREE.Group(), sm = own(new THREE.MeshStandardMaterial({ color: "#E3E8EC", metalness: 0.75, roughness: 0.22 })), dm = new THREE.Mesh(own(new THREE.SphereGeometry(0.4, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2)), sm), kn = new THREE.Mesh(own(new THREE.SphereGeometry(0.05, 12, 8)), own(new THREE.MeshStandardMaterial({ color: gold, metalness: 0.7, roughness: 0.3 }))); dm.position.y = 0.87; kn.position.y = 1.3; const lc = new THREE.Mesh(own(new THREE.ConeGeometry(0.85, 4.6, 22, 1, true)), own(new THREE.MeshBasicMaterial({ color: "#FFE9B0", transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))); lc.position.y = 2.7; lc.castShadow = false; lc.userData.keepClear = true; trolley.add(tr.mesh(own), dm, kn, lc); trolley.position.set(HEAD.x, 0, HEAD.z); trolley.name = "HgTrolley"; rt.add(trolley);
    K.col("head", -0.65, 0.65, HEAD.z - 0.55, HEAD.z + 0.6);
    // ── the parlor: fire, clock, sofas, the bell ──
    K.group("parlor");
    B("#6B5A60", W / 2 - 0.55, W / 2, 0, 2.3, FIRE.z - 1.35, FIRE.z + 1.35); B("#17131B", W / 2 - 0.58, W / 2 - 0.5, 0.12, 1.35, FIRE.z - 0.8, FIRE.z + 0.8); B(gold, W / 2 - 0.72, W / 2, 2.3, 2.42, FIRE.z - 1.5, FIRE.z + 1.5); for (const z of [-0.3, 0.02, 0.3]) C("#5D4037", W / 2 - 0.72, FIRE.z + z, 0.07, 0.07, 0.12, 0.3, 8); B("#4A3B40", W / 2 - 1.1, W / 2 - 0.5, 0, 0.1, FIRE.z - 1.2, FIRE.z + 1.2); K.col("fire", W / 2 - 1.1, W / 2, FIRE.z - 1.4, FIRE.z + 1.4);
    B(wood, -W / 2, -W / 2 + 0.5, 0, 2.9, CLOCK.z - 0.42, CLOCK.z + 0.42); B(gold, -W / 2 + 0.48, -W / 2 + 0.53, 0.5, 1.6, CLOCK.z - 0.24, CLOCK.z + 0.24); B("#1E1218", -W / 2 + 0.5, -W / 2 + 0.55, 0.55, 1.55, CLOCK.z - 0.2, CLOCK.z + 0.2); B(wood, -W / 2, -W / 2 + 0.58, 2.9, 3.05, CLOCK.z - 0.5, CLOCK.z + 0.5); K.col("clock", -W / 2, -W / 2 + 0.6, CLOCK.z - 0.45, CLOCK.z + 0.45);
    for (const [x, z, s] of [[-4.6, -9.6, 1], [4.4, -11.2, -1]]) { B("#5C2A45", x - 1.0, x + 1.0, 0.12, 0.44, z - 0.4, z + 0.4); B("#6E3453", x - 1.0, x + 1.0, 0.44, 0.95, s > 0 ? z - 0.45 : z + 0.25, s > 0 ? z - 0.25 : z + 0.45); for (const e of [-1, 1]) B("#6E3453", x + e * 1.0 - 0.12, x + e * 1.0 + 0.12, 0.12, 0.66, z - 0.42, z + 0.42); K.col("sofa" + x, x - 1.1, x + 1.1, z - 0.45, z + 0.45); }
    C(wood, BELL.x, BELL.z, 0.05, 0.22, 0, 0.95, 12); C(wood, BELL.x, BELL.z, 0.26, 0.26, 0.95, 1.0, 16); C(gold, BELL.x, BELL.z, 0.045, 0.16, 1.03, 1.2, 14); C(gold, BELL.x, BELL.z, 0.025, 0.025, 1.2, 1.29, 8); K.col("bell", BELL.x - 0.22, BELL.x + 0.22, BELL.z - 0.22, BELL.z + 0.22);
    // ── the doors' frame ──
    K.group("door"); B("#0B0A18", -1.6, 1.6, 0, 3, -D / 2 - 1.6, -D / 2 - 1.5); B("#0B0A18", -1.6, 1.6, -0.04, 0, -D / 2 - 1.6, -D / 2); for (const s of [-1, 1]) B("#0B0A18", s * 1.55 - 0.05, s * 1.55 + 0.05, 0, 3, -D / 2 - 1.6, -D / 2); for (const s of [-1, 1]) B(gold, s * 1.2 - 0.1, s * 1.2 + 0.1, 0, 2.75, -D / 2, -D / 2 + 0.2); B(gold, -1.3, 1.3, 2.62, 2.8, -D / 2, -D / 2 + 0.22);
    // ── chandeliers made of forks ──
    K.group("service"); B("#0A0508", -W / 2, -W / 2 + 0.24, 0, 2.5, -10.1, -8.7); B(gold, -W / 2, -W / 2 + 0.28, 2.5, 2.6, -10.2, -8.6); for (const z of [-10.15, -8.65]) B(gold, -W / 2, -W / 2 + 0.28, 0, 2.5, z - 0.05, z + 0.05);
    K.group("top"); for (const z of [-7.2, 5.1]) { C("#8C7A4A", 0, z, 0.02, 0.02, H - 1.5, H, 6); C(gold, 0, z, 0.72, 0.72, H - 1.56, H - 1.5, 22); for (let k = 0; k < 16; k++) { const a = k * 0.3927, x = Math.cos(a) * 0.72, zz = z + Math.sin(a) * 0.72; C("#E6E9EE", x, zz, 0.012, 0.012, H - 2.05, H - 1.5, 5); B("#E6E9EE", x - 0.045, x + 0.045, H - 2.12, H - 2.04, zz - 0.012, zz + 0.012); } }
    const n0 = (rt.built || []).length; K.bake(); const top = (rt.built || []).slice(n0).pop();

    const T = { K, top, own, trolley, sign: null, level: {}, gone: new Set() };
    // ── the sign over the doors, two halves: one of them doesn't always work ──
    T.neon = s => (g, cw, ch) => { g.fillStyle = "#1B1018"; g.fillRect(0, 0, cw, ch); g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${ch * 0.72}px Georgia, serif`; g.shadowColor = "#FF9E57"; g.shadowBlur = ch * 0.16; g.fillStyle = "#FFE3B8"; g.fillText(s, cw / 2, ch * 0.55, cw * 0.94); };
    const neon = (w, h, y, s) => sign(rt, w, h, 0, y, -D / 2 + 0.1, 0, T.neon(s), false, 768);
    T.signOf = [neon(6.0, 0.85, 4.25, L.sign[0]), neon(3.2, 0.85, 3.4, L.sign[1])]; T.sign = T.signOf.map(p => p.mesh);
    // ── the doors: two leaves that shut ──
    T.leaf = [-1, 1].map(s => { const g = new THREE.Group(), b = new Bag(); b.box(wood, s > 0 ? -1.1 : 0, s > 0 ? 0 : 1.1, 0, 2.62, -0.05, 0.05).box("#6A4231", s > 0 ? -0.95 : 0.15, s > 0 ? -0.15 : 0.95, 0.3, 1.2, 0.05, 0.08).box("#6A4231", s > 0 ? -0.95 : 0.15, s > 0 ? -0.15 : 0.95, 1.45, 2.4, 0.05, 0.08).ball(gold, s * -0.98, 1.2, 0.1, 0.06); g.add(b.mesh(own)); g.position.set(s * 1.1, 0, -D / 2 + 0.05); rt.add(g); g.userData.s = s; return g; });
    T.doors = k => { for (const g of T.leaf) g.rotation.y = g.userData.s * 1.45 * k; };
    // ── the rug: somebody can be rolled up in it ──
    T.rug = new THREE.Group(); { const b = new Bag(); b.box("#8E2446", -RUG.w / 2, RUG.w / 2, 0.004, 0.022, -RUG.d / 2, RUG.d / 2).box(gold, -RUG.w / 2 + 0.2, RUG.w / 2 - 0.2, 0.022, 0.026, -RUG.d / 2 + 0.2, RUG.d / 2 - 0.2).box("#6A1B3A", -RUG.w / 2 + 0.3, RUG.w / 2 - 0.3, 0.026, 0.03, -RUG.d / 2 + 0.3, RUG.d / 2 - 0.3); T.rug.add(b.mesh(own)); T.rug.position.set(RUG.x, 0, RUG.z); rt.add(T.rug); }

    // ── thirteen of everything ──
    const inst = (bag, n, name, mat) => { const m0 = bag.mesh(own, mat), m = new THREE.InstancedMesh(m0.geometry, m0.material, n); m.name = name; m.frustumCulled = false; rt.add(m); return m; };
    const cb = new Bag(); cb.box(wood, -0.24, 0.24, 0.4, 0.46, -0.24, 0.24).box("#7A2E4A", -0.21, 0.21, 0.46, 0.5, -0.2, 0.22).box(wood, -0.24, 0.24, 0.46, 1.28, -0.29, -0.23).box("#7A2E4A", -0.17, 0.17, 0.66, 1.15, -0.235, -0.215); for (const x of [-0.2, 0.2]) for (const z of [-0.24, 0.2]) cb.box(wood, x - 0.025, x + 0.025, 0, 0.4, z - 0.025, z + 0.025);
    const sb = new Bag(); sb.cyl("#FFFFFF", 0, 0.008, 0, 0.2, 0.014, { seg: 18 }).cyl(gold, 0, 0.004, 0, 0.21, 0.008, { seg: 18 }).slab("#E6E9EE", 0.25, 0.008, 0, 0.018, 0.006, 0.2).slab("#E6E9EE", -0.25, 0.008, 0, 0.018, 0.006, 0.2).slab("#E6E9EE", -0.29, 0.008, 0, 0.018, 0.006, 0.2).cyl("#D7F0F7", 0.3, 0.07, 0.2, 0.03, 0.14, { r2: 0.036, seg: 8 });
    const bb = new Bag(); bb.geo(new THREE.LatheGeometry([[0.0, 0.0], [0.09, 0.0], [0.15, 0.05], [0.172, 0.1], [0.158, 0.1], [0.135, 0.055], [0.0, 0.018]].map(p => new THREE.Vector2(...p)), low() ? 14 : 24), "#FDFBF5");
    const kb = new Bag(); kb.cyl(gold, 0, 0.02, 0, 0.055, 0.04, { seg: 10 }).cyl("#FFF6DC", 0, 0.14, 0, 0.018, 0.22, { seg: 8 });
    const I = T.I = { chair: inst(cb, 13, "HgChairs"), set: inst(sb, 13, "HgSettings"), bowl: inst(bb, 13, "HgBowls"), candle: inst(kb, 13, "HgCandles") };
    I.soup = new THREE.InstancedMesh(own(new THREE.CircleGeometry(1, 20)), own(new THREE.MeshStandardMaterial({ color: "#E08A2E", roughness: 0.25, emissive: "#6A3208", emissiveIntensity: 0.5 })), 13); I.flame = new THREE.InstancedMesh(own(new THREE.SphereGeometry(0.034, 8, 6)), own(new THREE.MeshBasicMaterial({ color: "#FFD98A", toneMapped: false })), 13); for (const m of [I.soup, I.flame]) { m.frustumCulled = false; rt.add(m); } I.soup.name = "HgSoup"; I.flame.name = "HgFlames";
    I.chair.castShadow = !low(); T.lit = {}; T.chairAt = {}; T.bowlAt = {};
    const set = (m, i, x, y, z, ry = 0, s = 1, rx = 0, sy = s) => { m.setMatrixAt(i, _m.compose(_v.set(x, y, z), q3(rx, ry, 0), _s.set(s, sy, s))); m.instanceMatrix.needsUpdate = true; };
    /** Somebody's chair: where it belongs, or { x, y, z, ry, rx, s } off that. */
    T.chair = (id, o = {}) => { const s = seatOf(id); T.chairAt[id] = o; set(I.chair, s.i, o.x != null ? o.x : s.x, o.y || 0, o.z != null ? o.z : s.z, o.ry != null ? o.ry : s.ry, o.s != null ? Math.max(HIDE, o.s) : 1, o.rx || 0); };
    T.place = (id, on, o = {}) => { const p = placeOf(id), i = seatOf(id).i; set(I.set, i, p.x, TB.y + 0.002, p.z, p.ry, on ? 1 : HIDE); T.bowlAt[id] = on && o.bowl !== false; set(I.bowl, i, p.x, TB.y + 0.016, p.z, 0, T.bowlAt[id] ? 1 : HIDE); if (!on) T.soup(id, 0); };
    T.soup = (id, n) => { const p = placeOf(id), i = seatOf(id).i, k = Math.max(0, Math.min(1, n / 2)); T.level[id] = n; const r = n > 0.02 && T.bowlAt[id] !== false ? 0.085 + 0.07 * Math.sqrt(k) : HIDE; I.soup.setMatrixAt(i, _m.compose(_v.set(p.x, TB.y + 0.045 + 0.062 * k, p.z), q3(-Math.PI / 2, 0, 0), _s.set(r, r, 1))); I.soup.instanceMatrix.needsUpdate = true; };
    T.candle = (id, on, there = true) => { const p = placeOf(id), i = seatOf(id).i, a = seatOf(id).foot ? [0.42, 0.12] : [-Math.sign(p.x) * 0.26, 0.34]; T.lit[id] = !!on; (T.candleThere = T.candleThere || {})[id] = !!there; T.candleAt = T.candleAt || {}; T.candleAt[id] = [p.x + a[0], p.z + a[1]]; set(I.candle, i, p.x + a[0], TB.y, p.z + a[1], 0, there ? 1 : HIDE); set(I.flame, i, p.x + a[0], TB.y + 0.305, p.z + a[1], 0, on ? 1 : HIDE, 0, on ? 1.8 : HIDE); };
    T.flicker = t => { for (const id in T.lit) if (T.lit[id]) { const a = T.candleAt[id], i = seatOf(id).i, k = 1 + Math.sin(t * 9 + i * 2.1) * 0.12 + Math.sin(t * 23 + i) * 0.07; set(I.flame, i, a[0] + Math.sin(t * 5 + i) * 0.003, TB.y + 0.305, a[1], 0, k, 0, 1.8 * k); } };
    T.bowlPos = id => { const p = placeOf(id); return new THREE.Vector3(p.x, TB.y + 0.08, p.z); };
    /** The table is as long as it needs to be (z1: where it ends). */
    T.end = TB.z1; T.length = z1 => { T.end = z1; const k = (z1 - TB.z0) / (TB.z1 - TB.z0); cloth.scale.z = k; cloth.position.z = TB.z0 * (1 - k); for (const d of dishes) d.visible = d.position.z < z1 - 0.4; const c = rt.cols.find(c => c.id === "table"); if (c) c.z1 = z1 + 0.3; };
    for (const id of IDS) { T.chair(id); T.place(id, true, { bowl: false }); T.candle(id, true); T.soup(id, 0); }
    // ── bibs: everybody wears one (a cloth on the chest, a ribbon round the neck) ──
    const bi = new Bag(); bi.slab("#FFFFFF", 0, 1.16, 0.215, 0.27, 0.3, 0.012, -0.1).slab("#8E2446", 0, 1.035, 0.232, 0.27, 0.025, 0.012, -0.1).slab("#8E2446", 0, 1.17, 0.223, 0.075, 0.085, 0.008, -0.1).cyl("#FFFFFF", 0, 1.33, 0.01, 0.135, 0.03, { seg: 14 });
    I.bib = inst(bi, 13, "HgBibs"); I.bib.castShadow = false; T.hideBib = i => { set(I.bib, i, 0, -30, 0, 0, HIDE); }; for (let i = 0; i < 13; i++) T.hideBib(i);

    // ── light: low and warm at the table, brighter where they eat ──
    const S = rt.set; T.light0 = { hemi: S.hemi.intensity, sun: S.sun.intensity, fill: S.fill.intensity, key: S.keyLevel };
    T.main = rt.pointLight("main", "#FFD9A0", 30, 15, 1.4); T.main.position.set(0, 3.5, 5.1); T.gala = rt.pointLight("glass", "#FFDf9A", 26, 9, 1.4); T.gala.position.set(0, 4.7, G + 0.55); T.fire = rt.pointLight("fire", "#FF9447", 20, 13, 1.5); T.fire.position.set(W / 2 - 1.5, 1.2, FIRE.z);
    /** Which half of the room the big light hangs over: the table, or the parlor. */
    T.over = z => { T.main.position.set(0, z < 0 ? 4.1 : 3.5, z); };
    T.mood = k => { S.hemi.intensity = T.light0.hemi * (0.2 + 0.5 * k); S.sun.intensity = T.light0.sun * 0.25 * k; S.fill.intensity = T.light0.fill * (0.35 + 0.65 * k); S.keyLevel = T.light0.key * (0.12 + 0.5 * k); T.main.intensity = 30 * (0.25 + 0.75 * k); T.k = k; }; T.mood(1);
    /** Every flame in the house at once, theirs too. */
    T.dark = on => { T.I.flame.visible = !on; T.fl.visible = T.f2.visible = lc.visible = !on; T.fire.visible = T.gala.visible = T.main.visible = !on; if (on) { rt.set.hemi.intensity = 0.05; rt.set.sun.intensity = 0; rt.set.fill.intensity = 0.03; rt.set.keyLevel = 0.02; } T.signK = on ? 0.05 : 1; for (const k of ["man", "woman"]) if (T.H[k]) T.H[k].group.visible = !on; };
    const fl = T.fl = new THREE.Mesh(own(new THREE.ConeGeometry(0.3, 0.75, 9)), own(new THREE.MeshBasicMaterial({ color: "#FFB04A", toneMapped: false }))); fl.position.set(W / 2 - 0.75, 0.6, FIRE.z); rt.add(fl); const f2 = T.f2 = new THREE.Mesh(own(new THREE.ConeGeometry(0.17, 0.5, 8)), own(new THREE.MeshBasicMaterial({ color: "#FFF0B0", toneMapped: false }))); f2.position.set(W / 2 - 0.86, 0.45, FIRE.z + 0.05); rt.add(f2);
    // the clock's face: five to eight
    T.clock = sign(rt, 0.62, 0.62, -W / 2 + 0.53, 2.25, CLOCK.z, Math.PI / 2, (g, w) => { const c = w / 2; g.fillStyle = "#4E2F22"; g.fillRect(0, 0, w, w); g.fillStyle = "#FFF6E0"; g.beginPath(); g.arc(c, c, w * 0.46, 0, 7); g.fill(); g.lineWidth = w * 0.03; g.strokeStyle = gold; g.stroke(); g.strokeStyle = "#2A1A20"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = w * 0.018; g.beginPath(); g.moveTo(c + Math.sin(a) * w * 0.36, c - Math.cos(a) * w * 0.36); g.lineTo(c + Math.sin(a) * w * 0.41, c - Math.cos(a) * w * 0.41); g.stroke(); } for (const [a, l, lw] of [[-Math.PI / 6, 0.33, 0.026], [Math.PI * 2 * (7 + 55 / 60) / 12, 0.22, 0.04]]) { g.lineWidth = w * lw; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.sin(a) * w * l, c - Math.cos(a) * w * l); g.stroke(); } }, true, 256);

    T.clock.mesh.name = "ClockOfTheSet";          // (features/alive hangs a clock with the right time in every room without one)

    // ── the people behind the glass ──
    T.H = crowd(rt, 15, "hungry"); T.eaters = []; const n = low() ? 9 : 14; for (let i = 0; i < n; i++) T.eaters.push({ x: -5.6 + (i + 0.5) * 11.2 / n, z: G + 1.42, y: 2.45, woman: i % 2 === 1, c: { top: new THREE.Color(i % 2 ? ["#7B1FA2", "#B71C1C", "#00695C", "#283593"][(i >> 1) % 4] : "#17131B"), hair: new THREE.Color(["#EDEAE4", "#8D8D8D", "#3B2314", "#C77B3B"][Math.floor(hash(i, 2) * 4)]), bot: new THREE.Color("#17131B") }, ph: hash(i, 5) * 6 });
    /** Whoever vanished: at the back, in evening clothes. Nobody says so. */
    T.behind = c => { const k = T.late = (T.late | 0) + 1; T.eaters.push({ x: [-3.9, 3.7, -1.2, 5.1, 1.3, -5.2, 2.6, -2.6, 0.1, 4.4, -4.6][(k - 1) % 11], z: G + 2.1, y: 2.86, woman: c.key === "npcWoman", late: true, c: { top: new THREE.Color(c.key === "npcWoman" ? "#263238" : "#17131B"), hair: new THREE.Color(c.colors.Hair), bot: new THREE.Color("#17131B") }, own: { top: new THREE.Color(c.colors.Top), hair: new THREE.Color(c.colors.Hair), bot: new THREE.Color(c.colors.Bottom) }, ph: k * 1.7 }); };
    T.look = 0;       // (0 = they eat, 1 = they've all stopped and look down)
    laundry(rt, T);
    T.dispose = () => { for (const k of ["man", "woman"]) if (T.H[k] && T.H[k].dispose) T.H[k].dispose(); };
    return T;
}
const _o = {};
/** The room, every frame. */
export function roomTick(rt, T, dt, t) {
    T.flicker(t); T.fire.intensity = 17 + Math.sin(t * 11) * 2 + Math.sin(t * 27) * 1.4; T.fl.scale.set(1 + Math.sin(t * 9) * 0.1, 1 + Math.sin(t * 13) * 0.16, 1); T.f2.scale.y = 1 + Math.sin(t * 17 + 1) * 0.2;
    if (T.signK == null) T.signK = 1; const bad = T.signGone ? 0.04 : Math.sin(t * 0.7) > 0.93 && Math.sin(t * 41) > 0 ? 0.35 : 1; T.sign[1].material.color.setScalar(T.signK * bad); T.sign[0].material.color.setScalar(T.signK);
    for (const k of ["man", "woman"]) if (T.H[k]) T.H[k].begin();
    const far = low();
    T.eaters.forEach((e, i) => {
        const rig = T.H[e.woman ? "woman" : "man"] || T.H.man; if (!rig) return; const k = rig.add(T.near && e.own ? i + 100 : i, T.near && e.own ? e.own : e.c, far && !(T.near && e.late)); if (k < 0) return;
        const chew = Math.max(0, Math.sin(t * 1.4 + e.ph * 3)) * (1 - T.look), yay = T.party || e.up ? 1 : 0, armR = yay ? -2.7 + Math.sin(t * 9 + e.ph) * 0.3 : -0.55 - chew * 0.95; _m.compose(_v.set(e.x, e.y - 0.4 + (e.up ? 0.4 : 0), e.z), q3(0, Math.PI, 0), _s.set(1, 1, 1));
        if (rig.skinned) { const st = e.up ? 0 : 1; Object.assign(_o, { sit: st, legL: -1.5 * st, legR: -1.5 * st, kneeL: 1.45 * st, kneeR: 1.45 * st, bodyX: 0.05 + T.look * 0.12, headX: chew * 0.14 + T.look * 0.3, headZ: Math.sin(t * 0.5 + i * 2) * 0.05 * (1 - T.look), armL: yay ? -2.6 : e.late && !T.look ? -0.55 - Math.max(0, Math.sin(t * 3 + e.ph) * Math.sin(t * 0.4 + e.ph)) * 1.6 : -0.55, armR, armLz: 0, armRz: 0, elbowL: 0.9, elbowR: 0.9 + chew * 0.8 }); rig.posePerson(k, _m, _o); return; }
        rig.pose(k, "Body", _m, q3(0.05, 0, 0), _dp.set(0, 0, 0)); for (const g of ["Leg_L", "Leg_R"]) rig.pose(k, g, _m, q3(-1.5, 0, 0)); rig.pose(k, "Arm_L", _m, q3(-0.55, 0, 0)); rig.pose(k, "Arm_R", _m, q3(armR, 0, 0)); if (rig.parts._rest) rig.pose(k, "_rest", _m);
    });
    for (const k of ["man", "woman"]) if (T.H[k]) T.H[k].end();
}
/** 🧺 The napkin room, under the house: a mountain of napkins, sheets on a line, the end of a chute. */
function laundry(rt, T) {
    const g = T.nap = new THREE.Group(), b = new Bag(), X = 0; g.position.set(NAP.x, 0, NAP.z); g.visible = false;
    b.box("#A98F78", -4, 4, -0.05, 0, -4, 4).box("#D9C3A8", -4, 4, 0, 4, 3.6, 3.75).box("#CDB598", -4.1, -4, 0, 4, -4, 3.7).box("#CDB598", 4, 4.1, 0, 4, -4, 3.7).box("#5E6E77", -0.7, 0.7, 2.3, 3.5, 3.45, 3.62).box("#1E262B", -0.55, 0.55, 2.4, 3.4, 3.42, 3.5).box("#7D5A3C", -1.5, 1.5, 0, 0.55, 0.9, 3.0);
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 1.15 * Math.sqrt(hash(i, 3)); b.slab(["#FFFFFF", "#F3EDE2", "#FFF8EA", "#F8DCE4"][i % 4], X + Math.cos(a) * r * 1.1, 0.6 + (1.15 - r) * 0.5 + hash(i, 4) * 0.1, 1.95 + Math.sin(a) * r * 0.75, 0.42, 0.05, 0.36, hash(i, 6) - 0.5, a, hash(i, 7) - 0.5); }
    for (const [x, c] of [[-3.2, "#FFFFFF"], [-2.1, "#F8DCE4"], [2.5, "#FFFFFF"], [3.4, "#EAF3F7"]]) b.box(c, x - 0.48, x + 0.48, 1.1, 2.7, 0.2, 0.23); b.cyl("#5D4037", 0, 2.72, 0.215, 0.012, 8, { rz: Math.PI / 2, seg: 6 });
    b.box("#6A4231", -4, -3.92, 0, 2.2, -1.9, -0.9).ball("#C9A24A", -3.9, 1.05, -1.05, 0.05); g.add(b.mesh(T.own)); rt.add(g);
}
