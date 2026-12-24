// features/dinner/room.js — 🍽️ WHAT THERE IS: a stone room off Ben Yehuda and a whole dinner at a table (ci/polish-away). Nissim seats her,
// eight salads arrive that nobody ordered, she eats (✋ = a bite: fork → plate → mouth, and the food goes down), dinner is whatever today is,
// tea, and a bill in shekels she may argue with. A coin sink: it gives 🍽️ Fed, never coins. Broke → she washes dishes. The food: food.js.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { dissolve } from "../../core/transition.js";
import { defineInterior, pool } from "../interiors/engine.js";
import { drawLines, tone } from "../interiors/fx.js";
import { kit, shell, sign, redraw } from "../wallst/kit.js";
import { portrait } from "../meta/portraits.js";
import { SHARED } from "../together/rooms.js";
import { ROOM, NAME, HE, PRICE, SALADS, DAYS, THURSDAY, NISSIM, FLORA, L } from "./data.js";
import { Food, colorOf } from "./food.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
export const S = store("dinner", { n: 0, tips: 0, washed: 0 });
export const D = { rt: null, force: {}, fast: 1 };           // tests: force.day, fast = how much quicker a bite goes
export const today = () => DAYS[D.force.day != null ? D.force.day : ctx.il ? ctx.il.ilDay() : 0];
const dayName = () => THURSDAY[D.force.day != null ? D.force.day : ctx.il ? ctx.il.ilDay() : 0];
const N = { emoji: "🍽️", color: "#1A6E78" };

export const RM = { W: 13, D: 11, H: 4.2 };
const TOP = 0.76, SEAT = 0.5;
/** Her two tables: the middle, and which way she faces (the camera looks back at her: the kitchen, or the street, behind her). */
export const TABLES = { kitchen: { x: 1.6, z: 1.0, ry: Math.PI }, window: { x: -3.9, z: -3.1, ry: 0 } };
const HERS = 0.98;
/** A table's own frame: u to her right, f away from her, from her chair (or the friend's chair at its side). */
function chairOf(T, i = 0) { const s = Math.sin(T.ry), c = Math.cos(T.ry); if (!i) return { x: T.x - s * HERS, z: T.z - c * HERS, ry: T.ry }; const k = i === 1 ? 1.3 : -1.3; return { x: T.x - c * k, z: T.z + s * k, ry: Math.atan2(c * k, -s * k) }; }
const at = (C, u, f) => ({ x: C.x - Math.cos(C.ry) * u + Math.sin(C.ry) * f, z: C.z + Math.sin(C.ry) * u + Math.cos(C.ry) * f });
const SPOT = [[-0.46, 0.56], [-0.4, 0.82], [-0.17, 0.96], [0.09, 0.98], [0.34, 0.86], [0.46, 0.6], [-0.3, 1.2], [0.24, 1.23]];
kit("whatthereis_kit", RM.D);
SHARED[ROOM] = () => "jerusalem";

function archWall(w, h, holes, d) {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
    for (const [x, y0, hw, y1] of holes) { const p = new THREE.Path(); p.moveTo(x - hw, y0); p.lineTo(x - hw, y1); p.absarc(x, y1, hw, Math.PI, 0, true); p.lineTo(x + hw, y0); p.closePath(); s.holes.push(p); }
    return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 });
}
export { archWall };
const PAL = { stone: "#E6D6B4", pale: "#EFE3C8", dark: "#C9B48C", wood: "#7A5130", deep: "#4E3420", teal: "#1A6E78", copper: "#C1713A" };

function build(rt) {
    const { W, D: DD, H } = RM, d = rt.data, K = shell(rt, { W, D: DD, H, floor: ["#F2E8D2", "#D9CBAE"], checker: "#9DBFB8", wall: PAL.stone, side: PAL.stone, front: PAL.stone, frontGlass: false, shine: false, strips: false, dado: false, tone: PAL.dark, tileM: 0.9 });
    D.rt = rt; d.food = new Food(rt); d.owe = 0; d.shot = ""; d.used = null;
    const B = K.box, C = K.cyl, stone = rt.own(new THREE.MeshStandardMaterial({ color: PAL.pale, roughness: 0.85 }));
    const wall = (geo, x, y, z, ry = 0, m = stone) => { const o = new THREE.Mesh(rt.own(geo), m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; rt.add(o); return o; };
    // the front from inside: two arched windows on the street, lit; the kitchen's wall with its big arch
    wall(archWall(5.3, H, [[0, 0.75, 1.5, 1.7]], 0.3), -3.85, 0, -DD / 2 + 0.1); wall(archWall(5.3, H, [[0, 0.75, 1.5, 1.7]], 0.3), 3.85, 0, -DD / 2 + 0.1);
    const street = (x, seed) => sign(rt, 3.2, 2.6, x, 1.98, -DD / 2 + 0.09, 0, (g, w, h) => {
        const night = ((ctx.atmos && ctx.atmos.night) || 0) > 0.45, a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, night ? "#1A2350" : "#8EC4E8"); a.addColorStop(1, night ? "#5B4A6E" : "#F6E3BE"); g.fillStyle = a; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 4; i++) { const x0 = i * w / 4; g.fillStyle = night ? ["#6E5C52", "#7C685A"][i % 2] : ["#E4D2AC", "#D8C49A"][i % 2]; g.fillRect(x0, h * (0.2 + ((i + seed) % 3) * 0.05), w / 4 + 1, h); for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) { g.fillStyle = night ? ((i + r + q + seed) % 3 ? "#FFD27A" : "#3B3550") : "#6F8F9C"; g.fillRect(x0 + 14 + q * w * 0.11, h * (0.34 + r * 0.14), w * 0.06, h * 0.08); } g.fillStyle = ["#1F5E8C", "#8D3B2E", "#2E7D32", "#B8860B"][(i + seed) % 4]; g.fillRect(x0 + 6, h * 0.74, w / 4 - 12, h * 0.05); }
        g.fillStyle = night ? "#8A7868" : "#E8DABC"; g.fillRect(0, h * 0.86, w, h); g.strokeStyle = "rgba(40,30,20,.6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h * 0.12); g.quadraticCurveTo(w / 2, h * 0.24, w, h * 0.1); g.stroke();
        for (let i = 0; i <= 10; i++) { const u = i / 10; g.fillStyle = "#FFE6A0"; g.beginPath(); g.arc(u * w, h * (0.12 + Math.sin(u * 3.14) * 0.055), night ? 6 : 3.5, 0, 7); g.fill(); } });
    street(-3.85, 0); street(3.85, 1);
    wall(archWall(W, H, [[1.3, 1.05, 2.0, 1.75], [-4.4, 0, 0.6, 1.7]], 0.3), 0, 0, 3.6);
    K.group("kitchen");
    B(PAL.wood, -0.9, 3.5, 1.0, 1.08, 3.35, 4.05); B(PAL.teal, -0.78, 3.38, 0, 1.0, 3.5, 3.6);
    B("#D8DEE0", -2.2, 5.6, 0, 0.95, 5.0, 5.44); for (const [x, c, r] of [[-0.3, PAL.copper, 0.24], [0.5, "#B0BEC5", 0.2], [2.3, PAL.copper, 0.28], [3.0, "#C62828", 0.2]]) { C(c, x, 5.2, r, r * 0.92, 0.95, 1.3, 14); C(PAL.deep, x, 5.2, 0.03, 0.03, 1.3, 1.36, 6); }
    B(PAL.wood, -1.5, 4.2, 2.35, 2.4, 5.2, 5.45); for (let i = 0; i < 9; i++) C(["#B71C1C", "#E0A030", "#558B2F", "#EFEBE0"][i % 4], -1.2 + i * 0.6, 5.32, 0.09, 0.1, 2.4, 2.68, 8);
    K.col("kitchen", -W, W, 3.3, 9);
    // strings of peppers + garlic over the hatch, the shelf of jars down the right wall, the arches of the vault
    K.group("dress");
    for (let i = 0; i < 26; i++) { const u = i / 25; C(i % 5 === 4 ? "#F4EEDC" : i % 2 ? "#C62828" : "#9E1B1B", -0.75 + u * 4.1, 3.52, 0.035, 0.012, 3.62 - Math.sin(u * Math.PI * 3) ** 2 * 0.12 - 0.17, 3.62 - Math.sin(u * Math.PI * 3) ** 2 * 0.12, 6); }
    for (const z of [-2.0, 1.2]) { B(PAL.dark, -W / 2, -W / 2 + 0.3, 0, H, z - 0.25, z + 0.25); B(PAL.dark, W / 2 - 0.3, W / 2, 0, H, z - 0.25, z + 0.25); B(PAL.dark, -W / 2, W / 2, H - 0.22, H, z - 0.2, z + 0.2); }
    // tables: hers (two), the diners' three, the chairs
    const table = (x, z, w, dp, cloth) => { B(PAL.wood, x - w / 2, x + w / 2, TOP - 0.05, TOP, z - dp / 2, z + dp / 2); B(cloth, x - 0.24, x + 0.24, TOP, TOP + 0.004, z - dp / 2, z + dp / 2); for (const a of [-1, 1]) for (const b of [-1, 1]) B(PAL.deep, x + a * (w / 2 - 0.09) - 0.035, x + a * (w / 2 - 0.09) + 0.035, 0, TOP - 0.05, z + b * (dp / 2 - 0.09) - 0.035, z + b * (dp / 2 - 0.09) + 0.035); K.col("t" + x, x - w / 2 - 0.12, x + w / 2 + 0.12, z - dp / 2 - 0.12, z + dp / 2 + 0.12); };
    const chair = (x, z, ry, c = PAL.teal) => { const s = Math.sin(ry), k = Math.cos(ry), al = Math.abs(k) > 0.5; B(c, x - 0.21, x + 0.21, SEAT - 0.05, SEAT, z - 0.21, z + 0.21); for (const a of [-1, 1]) for (const b of [-1, 1]) B(PAL.deep, x + a * 0.17 - 0.02, x + a * 0.17 + 0.02, 0, SEAT - 0.05, z + b * 0.17 - 0.02, z + b * 0.17 + 0.02);
        const bx = x - s * 0.21, bz = z - k * 0.21; for (const y of [0.66, 0.84]) B(c, bx - (al ? 0.2 : 0.02), bx + (al ? 0.2 : 0.02), y, y + 0.09, bz - (al ? 0.02 : 0.2), bz + (al ? 0.02 : 0.2)); for (const q of [-1, 1]) B(PAL.deep, bx + (al ? q * 0.19 : 0) - 0.02, bx + (al ? q * 0.19 : 0) + 0.02, SEAT, 0.95, bz + (al ? 0 : q * 0.19) - 0.02, bz + (al ? 0 : q * 0.19) + 0.02); };
    K.group("tables");
    for (const T of Object.values(TABLES)) { table(T.x, T.z, 1.8, 1.1, "#F6F0E0"); for (const i of [0, 1, 2]) { const c = chairOf(T, i); chair(c.x, c.z, c.ry); } }
    const DIN = [{ x: -4.4, z: 0.9, a: ["npcMan", "npcWoman"] }, { x: 4.6, z: -2.7, a: ["npcWoman", "npcMan"] }, { x: 5.0, z: 0.7, a: ["npcMan"] }];
    const LOOK = [{ Top: "#F5F5F5", Bottom: "#263238", Hair: "#9E9E9E" }, { Top: "#8D3B2E", Bottom: "#3E2723", Hair: "#5D4037" }, { Top: "#F4B400", Bottom: "#1A237E", Hair: "#212121" }, { Top: "#90CAF9", Bottom: "#37474F", Hair: "#4E342E" }, { Top: "#6B7340", Bottom: "#59613A", Hair: "#212121" }];
    let n = 0; const eat = ["chicken", "eggplant", "kebab", "peppers", "schnitzel"], F = d.food, fish = today().id === "fish";
    for (const q of DIN) {
        table(q.x, q.z, 1.2, 0.95, "#C9DDD8");
        q.a.forEach((key, i) => { const sx = q.a.length > 1 ? (i ? 0.98 : -0.98) : 0, x = q.x + sx, z = q.z + (q.a.length > 1 ? 0 : 0.88), ry = q.a.length > 1 ? (i ? -Math.PI / 2 : Math.PI / 2) : Math.PI; chair(x, z, ry, "#8D5A33");
            const id = q.a.length > 1 ? "diner" + n : "soldier"; rt.person(id, key, { x, z, ry }, { name: id === "soldier" ? "a soldier on his third plate" : "somebody at the next table", pose: { sit: true }, y: 0.06, faceLulu: false, collide: false, colors: LOOK[n] });
            const px = x + Math.sin(ry) * 0.6, pz = z + Math.cos(ry) * 0.6; F.put("din:" + n, { x: px, y: TOP + 0.005, z: pz, r: 0.15, ry: n, kind: fish && !/eggplant/.test(eat[n]) ? "fish" : eat[n], k: 0.55 + (n % 3) * 0.2, rim: "#D7ECEA" }); n++; });
        ["hummus", "olives", "carrot"].forEach((k, i) => F.put(`din:${q.x}:${k}`, { x: q.x + (i - 1) * 0.2, y: TOP + 0.005, z: q.z + (i - 1) * 0.24 - 0.05, r: 0.09, kind: k, k: 0.7 }));
    }
    F.put("din:pile", { x: 5.35, y: TOP + 0.005, z: 0.45, r: 0.15, kind: "none" }); F.put("din:pile2", { x: 5.35, y: TOP + 0.03, z: 0.45, r: 0.15, kind: "none" });
    // the stand by the door: no menus on it, a phone and a bowl of mints
    K.group("stand"); B(PAL.wood, 1.5, 2.3, 0, 1.05, -4.55, -4.15); B(PAL.deep, 1.45, 2.35, 1.05, 1.1, -4.6, -4.1); K.col("stand", 1.4, 2.4, -4.7, -4.0);
    K.bake();
    rt.pointLight("a", "#FFD9A0", 6, 12).position.set(-1.5, H - 0.9, -1.2); rt.pointLight("kitchen", "#FFE2B0", 4.5, 8).position.set(1.6, H - 0.9, 3.0);
    // the lamps (brass, on a cord: they sway a little)
    d.lamps = [[1.6, 1.0], [-3.9, -3.1], [-4.4, 0.9], [4.6, -2.7], [5.0, 0.7]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, H, z); const cord = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.01, 0.01, 0.8, 4)), K.M(PAL.deep)); cord.position.y = -0.4; const sh = new THREE.Mesh(rt.own(new THREE.ConeGeometry(0.26, 0.2, 14, 1, true)), K.M(PAL.copper, { side: 2, metalness: 0.5, roughness: 0.35 })); sh.position.y = -0.85; const b = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.07, 8, 6)), K.M("#FFF0C0", { emissive: "#FFD98A", emissiveIntensity: 1 })); b.position.y = -0.92; g.add(cord, sh, b); rt.add(g); return g; });
    sign(rt, 2.5, 0.75, -2.45, 2.75, 3.57, Math.PI, (g, w, h) => { g.fillStyle = PAL.teal; g.fillRect(0, 0, w, h); g.strokeStyle = "#F2E8D2"; g.lineWidth = 7; g.strokeRect(9, 9, w - 18, h - 18); drawLines(g, "TODAY: " + today().name.toUpperCase(), w / 2, h * 0.38, h * 0.2, "#FFF6DF", { weight: 700 }); drawLines(g, "tomorrow: tomorrow", w / 2, h * 0.72, h * 0.15, "#BFE3DF"); });
    // the wall of photographs (once she has eaten here, one of them is her)
    d.photos = sign(rt, 2.9, 1.7, W / 2 - 0.06, 2.1, -0.4, -Math.PI / 2, (g, w, h) => drawPhotos(g, w, h, null), true, 768);
    if (S.n > 0) portrait("luluPerson", { size: 128 }).then(u => { if (!u || rt.disposed) return; const im = new Image(); im.onload = () => { if (!rt.disposed) redraw(d.photos, (g, w, h) => drawPhotos(g, w, h, im)); }; im.src = u; }).catch(() => {});
    // the people who run it
    rt.person("nissim", "npcMan", { x: 0.95, z: -3.7, ry: Math.PI * 0.95 }, { name: NISSIM, colors: { Top: "#F7F7F2", Bottom: "#1F2A2E", Hair: "#BDBDBD" }, collide: false });
    rt.person("flora", "npcWoman", { x: 1.2, z: 4.45, ry: Math.PI }, { name: FLORA, colors: { Top: "#7B1F3A", Bottom: "#37474F", Hair: "#ECEFF1" }, collide: false });
    // what he carries: a tray; what she eats with: a fork; the tea; the bill
    const G = new THREE.Group(), M = K.M; const part = (geo, m, x, y, z, to = G) => { const o = new THREE.Mesh(rt.own(geo), m); o.position.set(x, y, z); to.add(o); return o; };
    part(new THREE.CylinderGeometry(0.27, 0.25, 0.025, 18), M(PAL.copper, { metalness: 0.6, roughness: 0.3 }), 0, 0, 0); SALADS.slice(0, 5).forEach((s, i) => part(new THREE.SphereGeometry(0.055, 8, 5), M(s.c[0]), Math.cos(i * 1.26) * 0.15, 0.04, Math.sin(i * 1.26) * 0.15)); G.visible = false; rt.add(G); d.tray = G;
    const fk = d.fork = new THREE.Group(), steel = M("#CFD8DC", { metalness: 0.7, roughness: 0.25 }); part(new THREE.BoxGeometry(0.012, 0.008, 0.14), steel, 0, 0, 0.05, fk); for (const x of [-0.012, 0, 0.012]) part(new THREE.BoxGeometry(0.005, 0.006, 0.05), steel, x, 0, 0.145, fk); part(new THREE.BoxGeometry(0.036, 0.006, 0.012), steel, 0, 0, 0.12, fk);
    d.bit = part(new THREE.SphereGeometry(0.028, 8, 6), rt.own(new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.6 })), 0, 0.012, 0.16, fk); fk.visible = false; rt.add(fk);
    const tea = d.tea = new THREE.Group(); part(new THREE.CylinderGeometry(0.045, 0.036, 0.13, 12), rt.own(new THREE.MeshStandardMaterial({ color: "#B9812E", transparent: true, opacity: 0.85, roughness: 0.15 })), 0, 0.075, 0, tea); part(new THREE.CylinderGeometry(0.075, 0.06, 0.012, 14), M("#ffffff"), 0, 0.006, 0, tea); for (const a of [0, 2, 4]) part(new THREE.SphereGeometry(0.022, 6, 4), M("#3E8E41"), Math.cos(a) * 0.018, 0.15, Math.sin(a) * 0.018, tea); tea.visible = false; rt.add(tea);
    d.bill = sign(rt, 0.34, 0.46, 0, TOP + 0.02, 0, 0, () => {}, true, 512); d.bill.mesh.rotation.order = "YXZ"; d.bill.mesh.visible = false;
    d.walk = null;
    rt.every(8, 13, r => { const q = r.byId[pick(["diner0", "diner1", "diner2", "diner3"])]; if (q && !r.busy) r.bubble(pick(L.table), q.p.obj, 3); });
    rt.every(21, 34, r => { if (!r.busy) r.bubble(pick(L.soldier), r.byId.soldier.p.obj, 3); }, { first: 9 });
    rt.every(17, 28, r => { r.bubble(pick(L.shout), r.byId.flora.p.obj, 2.6); }, { first: 5 });
    rt.wait(1.6).then(() => { if (!rt.disposed && !rt.busy) rt.bubble(L.enter, rt.lulu.obj, 3); });
    rt.hot({ id: "nissim", x: 0.95, z: -2.8, r: 1.5, who: "nissim", label: "🍽️ Ask Nissim for a table", action: ask });
    for (const k of Object.keys(TABLES)) { const c = chairOf(TABLES[k]); rt.hot({ id: "sit:" + k, x: c.x + (k === "kitchen" ? -0.75 : 0.75), z: c.z, r: 1.0, label: "🪑 Sit down", action: r => dinner(r, k, true) }); }
    const nextP = pool(L.photos); rt.hot({ id: "photos", x: W / 2 - 1.0, z: -0.5, r: 1.0, label: "🖼️ Look at the photographs", action: r => r.say("", S.n > 0 ? L.photoHers : nextP(), { emoji: "🖼️", color: PAL.teal }) });
    rt.hot({ id: "flora", x: 0.1, z: 2.85, r: 0.95, who: "flora", label: "👵 Talk to Savta Flora", action: r => r.say(FLORA, pick(L.flora), { emoji: "👵", color: "#7B1F3A", person: r.byId.flora }) });
}
function drawPhotos(g, w, h, her) {
    g.fillStyle = "#DCCBA2"; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
        const x = w * (0.02 + c * 0.163), y = h * (0.03 + r * 0.325), pw = w * 0.145, ph = h * 0.29, i = r * 6 + c; g.fillStyle = ["#5D3A22", "#2B2B2B", "#C9A227"][i % 3]; g.fillRect(x, y, pw, ph); g.fillStyle = ["#CDB892", "#B8C4C2", "#D9C7A8", "#A8B7A0"][i % 4]; g.fillRect(x + 6, y + 6, pw - 12, ph - 12);
        if (her && i === 8) { g.fillStyle = "#F8BBD0"; g.fillRect(x + 6, y + 6, pw - 12, ph - 12); g.drawImage(her, x + 6, y + ph / 2 - (pw - 12) / 2, pw - 12, pw - 12); continue; }
        const cx = x + pw / 2, cy = y + ph * 0.42, q = pw * 0.17; g.fillStyle = ["#37474F", "#6D4C41", "#4E342E", "#7B1F3A", "#1A6E78"][i % 5]; g.beginPath(); g.ellipse(cx, y + ph - 8, pw * 0.32, ph * 0.3, 0, Math.PI, 0); g.fill();
        g.fillStyle = ["#E8B98F", "#D9A37A", "#F0C9A4"][i % 3]; g.beginPath(); g.arc(cx, cy, q, 0, 7); g.fill(); g.fillStyle = ["#3E2723", "#BDBDBD", "#212121", "#8D6E63"][i % 4]; g.beginPath(); g.arc(cx, cy - q * 0.2, q * 1.06, Math.PI, 0); g.fill(); g.strokeStyle = "#5D4037"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy + q * 0.25, q * 0.45, 0.2, 2.9); g.stroke();
    }
}

// ── Nissim on his feet ──
const PASS = { x: -0.7, z: 2.9 };
function go(rt, pts) { return new Promise(res => { const d = rt.data; if (d.walk) d.walk.res(); d.walk = { pts: pts.slice(), res, t: 0 }; }); }
const route = k => (k === "window" ? [{ x: -1.5, z: -0.8 }] : [{ x: 0.1, z: 1.8 }]);
const beside = C => at(C, -1.25, 0.5);
async function serve(rt, k, C, tray) { const d = rt.data; await go(rt, [...(d.away ? [] : route(k)), PASS]); d.away = true; if (rt.disposed) return; d.tray.visible = tray; if (tray) tone(620, 0.12, "sine", 0.05); await go(rt, [...route(k), beside(C)]); d.tray.visible = false; }
function walkTick(rt, dt) {
    const d = rt.data, q = rt.byId.nissim; if (!q) return; const o = q.p.obj, W = d.walk;
    if (W) {
        W.t += dt; const p = W.pts[0], dx = p ? p.x - o.position.x : 0, dz = p ? p.z - o.position.z : 0, l = Math.hypot(dx, dz), v = 2.1 * D.fast;
        if (!p || W.t > 14) { q.pose = {}; q.faceLulu = true; d.walk = null; W.res(); }
        else if (l < v * dt + 0.05) { W.pts.shift(); if (!W.pts.length) { q.pose = {}; q.faceLulu = true; d.walk = null; W.res(); } }
        else { q.faceLulu = false; q.pose = { walk: 1.9 }; o.position.x += dx / l * v * dt; o.position.z += dz / l * v * dt; let a = Math.atan2(dx, dz) - o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); o.rotation.y += a * Math.min(1, dt * 9); }
    } else if (d.C) q.p.face(d.C.x, d.C.z, dt, 5);
    const T = d.tray, h = o.rotation.y;
    if (T.visible) { T.position.set(o.position.x + Math.sin(h) * 0.42, 1.14, o.position.z + Math.cos(h) * 0.42); q.p.hand = { x: T.position.x, y: 1.12, z: T.position.z, w: 1, lean: 0 }; } else if (q.p.hand) q.p.hand = null;
}

// ── a table ──
async function ask(rt) {
    const P = Object.assign({ person: rt.byId.nissim }, N);
    const fav = ctx.guys && ctx.guys.biz ? ctx.guys.biz("nissim") : null, hi = ctx.guys && ctx.guys.greet ? ctx.guys.greet("nissim") : "";       // (ci/il-office: a favor for him — features/guys)
    if (fav) { const i = await rt.choose(NISSIM, hi || "Yes.", ["A table, please", fav.label, "‹ Just looking"], P); if (rt.disposed || i < 0 || i === 2) return; if (i === 1) { if (await fav.act({ say: rt.say.bind(rt), choose: rt.choose.bind(rt), o: P }) && !rt.disposed) rt.leave(); return; } }
    else if (hi) { await rt.say(NISSIM, hi, P); if (rt.disposed) return; }
    if (S.tips > 0) { await rt.say(NISSIM, L.regular[0], P); return rt.disposed ? null : dinner(rt, "window"); }
    const i = await rt.choose(NISSIM, `${pick(S.n ? L.again : L.hello)} ${L.where}`, L.whereRows, P); if (rt.disposed || i < 0) return;
    if (i === 1) {
        const j = await rt.choose(NISSIM, L.window, L.windowRows, P); if (rt.disposed) return;
        if (j === 0) { tone(880, 0.16, "triangle", 0.07); await rt.wait(0.35); tone(880, 0.16, "triangle", 0.07); await rt.say(NISSIM, L.calls, P); return rt.disposed ? null : dinner(rt, "window"); }
    }
    await rt.say(NISSIM, L.kitchen, P); return rt.disposed ? null : dinner(rt, "kitchen");
}
/** Which chair at table k is free (a friend may have the first one). */
function freeChair(k) { const m = [...(D.rt.data.mates || new Map()).keys()]; for (const i of [0, 1, 2]) { const c = chairOf(TABLES[k], i); if (!m.some(p => p.obj.parent && Math.hypot(p.obj.position.x - c.x, p.obj.position.z - c.z) < 0.5)) return c; } return chairOf(TABLES[k]); }
function down(rt, C) {
    const d = rt.data, me = rt.lulu.obj; let hip = 0.62;
    try { const H = rt.lulu.bones && (rt.lulu.bones.Hips || rt.lulu.bones.Lap); if (H) { me.updateMatrixWorld(true); const v = H.getWorldPosition(new THREE.Vector3()); if (v.y - me.position.y > 0.2) hip = v.y - me.position.y; } } catch (e) { /* */ }
    d.C = Object.assign({ y: Math.max(0.05, SEAT - (hip - 0.35)) }, C); rt.vel.set(0, 0, 0); rt.faceTo = null; rt.luluPose = { sit: true }; post(rt);
}
function post(rt) { const c = rt.data.C, o = rt.lulu.obj; if (c) { o.position.set(c.x, c.y, c.z); o.rotation.y = c.ry; rt.vel.set(0, 0, 0); } }

/** The whole dinner. k = which table; self = she just sat down. */
export async function dinner(rt, k, self = false) {
    const d = rt.data, F = d.food, P = Object.assign({ person: rt.byId.nissim }, N), C = freeChair(k), T = TABLES[k], dish = today(), day = dayName(); if (d.C) return;
    d.k = k; d.quiet = false;
    dissolve(() => { down(rt, C); d.shot = "talk"; rt.camFn = lens; });
    try {
        await go(rt, [...(d.away ? [] : k === "window" ? [{ x: -1.5, z: -2.6 }] : [{ x: 0.1, z: -1 }]), beside(C)]); d.away = true; if (rt.disposed) return;
        const i = await rt.choose(NISSIM, self ? L.sat : pick(["Nu?", "So."]), L.whatIs, P); if (rt.disposed) return;
        await rt.say(NISSIM, `${i === 0 ? L.menu : L.there} ${L.salads}`, P); if (rt.disposed) return;
        // the salads
        d.shot = "seat"; await serve(rt, k, C, true); if (rt.disposed) return; d.owe = PRICE.meal;
        const id = s => "t:" + s; const put = (kind, u, f, r, n = 1) => { const q = at(C, u, f); F.put(id(kind), { x: q.x, y: TOP + 0.006, z: q.z, r, ry: C.ry, kind, k: n, rim: r > 0.12 ? "#D7ECEA" : null }); };
        for (let q = 0; q < SALADS.length; q++) { put(SALADS[q].id, SPOT[q][0], SPOT[q][1], 0.105); tone(500 + q * 45, 0.05, "triangle", 0.05); await rt.wait(0.12 / D.fast); if (rt.disposed) return; }
        put("bread", -0.02, 1.23, 0.12); d.course = 1;
        const plan = [0, 0, 1, 2, 3, 4, 5]; let step = 0; const goHome = () => go(rt, [{ x: k === "window" ? -1.4 : 0.1, z: k === "window" ? -0.8 : 0 }]);
        goHome();
        await eating(rt, "Eat " + SALADS[0].name, "ENOUGH", () => { const s = SALADS[plan[step]]; return s && { id: id(s.id), kind: s.id, take: 0.5, label: "Eat " + (SALADS[plan[step + 1]] || s).name }; },
            n => { const s = SALADS[plan[n - 1]]; step = n; if (n === 1 || n > 2) rt.bubble(s.say, rt.lulu.obj, 2.6); if (n === 2) refill(rt, k, C, id(s.id)); return n >= plan.length; });
        if (rt.disposed) return;
        // dinner: what there is
        await go(rt, [beside(C)]); d.shot = "talk"; const j = await rt.choose(NISSIM, L.main, L.mainRows(dish), P); if (rt.disposed) return;
        await rt.say(NISSIM, j === 1 ? L.mainNo(dish, day) : j === 2 ? L.mainSavta(dish) : L.mainThere(dish, day), P); if (rt.disposed) return;
        d.shot = "seat"; await serve(rt, k, C, true); if (rt.disposed) return; F.put(id("main"), { ...at(C, 0, 0.6), y: TOP + 0.006, r: 0.17, ry: C.ry, kind: dish.id, rim: "#D7ECEA" }); tone(330, 0.12, "sine", 0.08); d.course = 2; goHome();
        const bite = () => eating(rt, "Eat " + dish.name, "I'M FULL", () => ({ id: id("main"), kind: dish.id, take: 1 / 6, label: "Eat " + dish.name }), () => { const m = F.k(id("main")); if (m > 0.8 && !d.said) { d.said = true; rt.bubble(dish.say, rt.lulu.obj, 3); } return m < 0.02; });
        await bite(); if (rt.disposed) return;
        const PF = { emoji: "👵", color: "#7B1F3A", person: rt.byId.flora };
        while (F.k(id("main")) > 0.02) { const q = await rt.choose(FLORA, L.left, L.leftRows, PF); if (rt.disposed) return; if (q !== 1) { await rt.say(FLORA, L.leftSay, PF); break; } await bite(); if (rt.disposed) return; }
        if (F.k(id("main")) <= 0.02) { d.cleaned = true; rt.bubble(L.clean, rt.byId.flora.p.obj, 3.2, { hold: true }); rt.lulu.act && rt.lulu.act("laugh"); }
        // tea
        await serve(rt, k, C, true); if (rt.disposed) return; F.take(id("main")); { const q = at(C, 0.2, 0.52); d.tea.position.set(q.x, TOP, q.z); d.tea.visible = true; put("cookies", -0.14, 0.56, 0.1); } d.course = 3;
        await rt.say(NISSIM, L.tea, P); if (rt.disposed) return; goHome();
        await eating(rt, "Drink the tea", "DONE", () => ({ id: "tea", kind: "tea", take: 0, label: "Drink the tea" }), n => { if (n === 1) rt.bubble(L.teaSay, rt.lulu.obj, 2.6); return n >= 2; });
        if (rt.disposed) return;
        // the bill: it takes a while. It's a restaurant.
        await rt.choose("Lulu", "Now. How do you get a bill here?", [L.billRow], { emoji: "🧾" }); if (rt.disposed) return;
        rt.luluPose = { sit: true, wave: true }; await rt.wait(1.2 / D.fast); rt.luluPose = { sit: true }; if (rt.disposed) return;
        await rt.say("", pick(L.bill), { emoji: "🧾", color: PAL.teal }); if (rt.disposed) return;
        await go(rt, [beside(C)]); d.shot = "talk"; await rt.say(NISSIM, L.billNow, P); if (rt.disposed) return;
        await pay(rt, C);
        if (rt.disposed) return;
        S.n++; saveSoon(); if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { mins: PRICE.fedMins, from: NAME });
        emit("stat", { id: "dinnersOut", n: 1 }); emit("dinner:done", { dish: dish.id, table: k, clean: !!d.cleaned, washed: !!d.washed, tip: !!d.tipped, smile: !!d.smile });
    } catch (e) { console.error("[dinner]", e); } finally { if (!rt.disposed) up(rt, T); }
}
async function refill(rt, k, C, id) { await serve(rt, k, C, true); if (rt.disposed || !rt.data.food.has(id)) return; rt.data.food.left(id, 1); rt.bubble(L.refill, rt.byId.nissim.p.obj, 3, { hold: true }); await rt.wait(3 / D.fast); if (!rt.disposed && rt.data.course === 1) go(rt, [{ x: k === "window" ? -1.4 : 0.1, z: k === "window" ? -0.8 : 0 }]); }
function up(rt, T) {
    const d = rt.data;
    dissolve(() => { const C = d.C || chairOf(T), q = at(C, -0.75, -0.05); d.C = null; d.course = 0; d.food.take("t:"); d.tea.visible = d.bill.mesh.visible = d.fork.visible = false; d.shot = ""; d.bite = null; rt.lulu.hand = null; rt.lulu.obj.visible = true; rt.camFn = null; rt.luluPose = null; rt.lulu.obj.position.set(q.x, 0, q.z); });
    go(rt, [{ x: 0.1, z: -1 }, { x: 0.95, z: -3.7 }]).then(() => { d.away = false; }); rt.bubble(pick(L.out), rt.lulu.obj, 3);
}

// ── the bill ──
function drawBill(rt, smile) {
    const d = rt.data, r = PRICE.rate, total = (PRICE.meal + (smile ? PRICE.smile : 0)) * r, rows = [["TABLE", 10], ["SALADS (8)", 35], ["THE EGGPLANT AGAIN", 0], [today().name.toUpperCase(), PRICE.meal * r - 57], ["TEA, SAVTA'S", 12]];
    redraw(d.bill, (g, w, h) => {
        g.fillStyle = "#FFFDF4"; g.fillRect(0, 0, w, h); g.fillStyle = "#1A6E78"; g.font = `700 ${h * 0.075}px Fredoka, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(HE, w / 2, h * 0.07); g.font = `700 ${h * 0.045}px Fredoka, Arial, sans-serif`; g.fillText(NAME.toUpperCase(), w / 2, h * 0.135);
        g.fillStyle = "#212121"; const F = `600 ${h * 0.046}px Fredoka, Arial, sans-serif`; g.font = F; let y = 0.225;
        for (const [t, n] of rows.concat([["SMILE", 5]])) { const s = t === "SMILE"; g.fillStyle = s ? "#B71C1C" : "#212121"; g.textAlign = "left"; g.fillText(t, w * 0.07, h * y, w * 0.62); g.textAlign = "right"; g.fillText(n ? "₪" + n : "sorry", w * 0.93, h * y); if (s && !smile) { g.strokeStyle = "#B71C1C"; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.05, h * y); g.lineTo(w * 0.95, h * y); g.stroke(); } y += 0.075; }
        g.strokeStyle = "#212121"; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.06, h * 0.68); g.lineTo(w * 0.94, h * 0.68); g.stroke(); g.fillStyle = "#212121"; g.font = `700 ${h * 0.075}px Fredoka, Arial, sans-serif`; g.textAlign = "left"; g.fillText("₪" + total, w * 0.07, h * 0.745); g.textAlign = "right"; g.fillText(`${total / r} coins`, w * 0.93, h * 0.745);
        g.save(); g.translate(w / 2, h * 0.88); g.rotate(-0.05); g.fillStyle = "#1546A0"; g.textAlign = "center"; g.font = `italic 700 ${h * 0.05}px Georgia, serif`; g.fillText("service NOT included", 0, -h * 0.03); g.fillText("NOT included!!", 0, h * 0.035); g.restore();
    });
    return total / r;
}
async function pay(rt, C) {
    const d = rt.data, P = Object.assign({ person: rt.byId.nissim }, N), q = at(C, 0, 0.62); let smile = true;
    d.bill.mesh.position.set(q.x, TOP + 0.02, q.z); d.bill.mesh.rotation.set(-Math.PI / 2, C.ry + Math.PI, 0); d.food.take("t:cookies"); d.tea.visible = false; d.bill.mesh.visible = true; d.shot = "bill"; tone(700, 0.06, "triangle", 0.06);
    for (let guard = 0; guard < 6; guard++) {
        const n = d.owe = drawBill(rt, smile), rows = [L.payRow(n), L.tipRow(n + PRICE.tip)]; if (smile) rows.push(L.smileRow);
        if (wallet.coins < n) { d.shot = "talk"; await dishes(rt); return; }
        const i = await rt.choose(NISSIM, "Nu. The bill.", rows, P); if (rt.disposed) return;
        if (smile && i === 2) { smile = false; d.smile = true; drawBill(rt, false); d.shot = "talk"; await rt.say(NISSIM, L.smile, P); if (rt.disposed) return; d.shot = "bill"; continue; }
        const tip = i === 1 && wallet.coins >= n + PRICE.tip; if (!rt.pay(n + (tip ? PRICE.tip : 0))) continue;
        d.owe = 0; d.shot = "talk"; if (tip) { S.tips++; d.tipped = true; saveSoon(); } await rt.say(NISSIM, pick(tip ? L.tipped : L.paid), P); return;
    }
}
async function dishes(rt) {
    const d = rt.data; await rt.say(NISSIM, L.poor, Object.assign({ person: rt.byId.nissim }, N)); if (rt.disposed) return;
    d.owe = 0; d.washed = true; S.washed++; saveSoon(); for (let i = 0; i < 5; i++) { tone(900 + (i % 2) * 180, 0.07, "triangle", 0.05); await rt.wait(0.22); if (rt.disposed) return; }
    await rt.say(FLORA, L.washed, { emoji: "🧽", color: "#7B1F3A", person: rt.byId.flora });
}

// ── a bite: ✋ → the fork goes to the plate, picks some up (the plate has less), up to her mouth, and she chews ──
const BITE = { down: 0.38, dip: 0.52, up: 1.0, gone: 1.12, end: 1.45 };
function eating(rt, first, out, next, after) {
    const d = rt.data; let n = 0, label = first; d.bite = null; d.shot = "seat";
    return rt.runMode({
        up: out, tap: true, prompt: () => (d.bite ? "" : "🍴 " + label),
        update(r, dt, P) {
            if (P.back) return true;
            if (!d.bite && (P.interact || P.confirm)) { const q = next(); if (!q) return true; label = q.label; d.bite = { t: 0, q, k: d.food.k(q.id) }; d.bit.material.color.set(q.kind === "tea" ? "#B9812E" : colorOf(q.kind)); }
            const b = d.bite; if (!b) return false;
            const t0 = b.t; b.t += dt * D.fast;
            if (t0 < BITE.dip && b.t >= BITE.dip) { if (b.q.kind !== "tea") d.food.left(b.q.id, b.k - b.q.take < 0.02 ? 0 : b.k - b.q.take); tone(1250, 0.04, "triangle", 0.05); }
            if (t0 < BITE.gone && b.t >= BITE.gone) { d.bites = (d.bites | 0) + 1; tone(240, 0.07, "sine", 0.06, 180); }
            if (b.t >= BITE.end) { d.bite = null; return !!after(++n); }
            return false;
        },
        stop() { d.bite = null; },
    });
}
const HAND = { x: 0, y: 0, z: 0, w: 0, lean: 0 }, _v = new THREE.Vector3(), _t = new THREE.Vector3(), sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
function handTick(rt) {
    const d = rt.data, C = d.C, me = rt.lulu; if (!C) return;
    const b = d.bite, use = !!d.course && d.shot !== "bill", rest = at(C, 0.27, 0.42); d.fork.visible = use && !(b && b.q.kind === "tea") && d.course < 3;
    if (!use) { if (me.hand === HAND) me.hand = null; return; }
    const m = at(C, 0.06, 0.235), my = C.y + MOUTH, s = b && d.food.S.get(b.q.id), pl = b ? (s ? { x: s.x, z: s.z } : at(C, 0.2, 0.52)) : null; let x = rest.x, z = rest.z, y = TOP + 0.09;
    if (b) { const g = sm(b.t / BITE.down), u = sm((b.t - BITE.dip) / (BITE.up - BITE.dip)), e = sm((b.t - BITE.gone) / (BITE.end - BITE.gone));
        // (the hand stops a fork's length short of the plate: towards her)
        const px = pl.x + (C.x - pl.x) * 0.16, pz = pl.z + (C.z - pl.z) * 0.16, py = TOP + 0.1; x += (px - x) * g; z += (pz - z) * g; y += (py - y) * g; x += (m.x - x) * u; z += (m.z - z) * u; y += (my - 0.03 - y) * u; x += (rest.x - x) * e; z += (rest.z - z) * e; y += (TOP + 0.09 - y) * e;
        d.bit.visible = b.t > BITE.dip && b.t < BITE.gone; if (b.q.kind === "tea") { d.tea.position.set(x + Math.sin(C.ry) * 0.05, b.t > BITE.dip && e < 0.98 ? y - 0.05 : TOP, z + Math.cos(C.ry) * 0.05); if (b.t <= BITE.dip) d.tea.position.set(pl.x, TOP, pl.z); }
    } else d.bit.visible = false;
    HAND.x = x; HAND.y = y; HAND.z = z; HAND.w = 1; me.hand = HAND;
    // the fork: from her hand to the plate, then turning to her mouth
    const u = b ? sm((b.t - BITE.dip) / 0.3) * (1 - sm((b.t - BITE.gone) / 0.3)) : 0; if (pl) _t.set(pl.x, TOP + 0.03, pl.z); else { const q = at(C, 0.2, 0.75); _t.set(q.x, TOP + 0.04, q.z); }
    _v.set(C.x + Math.sin(C.ry) * 0.05, my, C.z + Math.cos(C.ry) * 0.05); _t.lerp(_v, u); d.fork.position.set(x, y + 0.015, z); d.fork.lookAt(_t);
}
const MOUTH = 0.9;

// ── her table's lens: [u, f, y → u, f, y, fov] from her chair, looking back at her; the bill from above ──
const LENS = {
    seat: { up: [0.3, 2.35, 2.2, 0, 0.56, 0.72, 52], wide: [0.55, 2.35, 1.95, 0.0, 0.56, 0.8, 45] },
    talk: { up: [0.75, 3.1, 1.75, -0.4, 0.2, 0.74, 58], wide: [1.1, 2.6, 1.55, -0.45, 0.1, 1.02, 42] },
    bill: { up: [0, 0.36, 1.78, 0, 0.5, 0.76, 46], wide: [0, 0.34, 1.62, 0, 0.53, 0.76, 42] },
};
const E = new THREE.Vector3(), A = new THREE.Vector3(), AT = new THREE.Vector3();
function lens(rt, dt, snap) {
    const d = rt.data, C = d.C, cam = rt.set.camera; if (!C) return false;
    const c = LENS[LENS[d.shot] ? d.shot : "seat"][cam.aspect < 1 ? "up" : "wide"], e = at(C, c[0], c[1]), a = at(C, c[3], c[4]), cut = snap || d.lensOf !== C || (d.shot === "bill") !== d.lensBill;
    E.set(e.x, c[2], e.z); A.set(a.x, c[5], a.z); d.lensOf = C; d.lensBill = d.shot === "bill"; rt.lulu.obj.visible = !d.lensBill;
    const k = cut ? 1 : 1 - Math.exp(-dt * 4); cam.position.lerp(E, k); if (cut) AT.copy(A); else AT.lerp(A, k); cam.lookAt(AT); if (Math.abs(cam.fov - c[6]) > 0.05) { cam.fov += (c[6] - cam.fov) * k; cam.updateProjectionMatrix(); }
    return true;
}

// ── 👯 a friend at the table: what's in front of her (the course, how much is left, the day's dish is the same for everyone) ──
function shareBits(rt) { const d = rt.data; return d.C && d.course ? ((d.course & 3) | (Math.round(d.food.k("t:main") * 7) << 2)) * 64 : 0; }
function mate(rt, person, bits) {
    const d = rt.data, M = d.mates || (d.mates = new Map()), b = bits >> 6, key = "m" + (person.obj.id || 0); M.set(person, performance.now());
    if (!(b & 3)) { d.food.take(key + ":"); return; } const o = person.obj, C = { x: o.position.x, z: o.position.z, ry: o.rotation.y }, id = key + ":p", kind = (b & 3) === 1 ? "hummus" : (b & 3) === 3 ? "cookies" : today().id;
    const h = d.food.S.get(id), q = at(C, 0, 0.6); if (!h || h.kind !== kind || Math.hypot(h.x - q.x, h.z - q.z) > 0.06) d.food.put(id, { x: q.x, y: TOP + 0.006, z: q.z, r: 0.16, ry: C.ry, kind, rim: "#D7ECEA" }); if ((b & 3) === 2) d.food.left(id, ((b >> 2) & 7) / 7);
}
function tick(rt, dt) {
    const d = rt.data; if (!d.food) return; walkTick(rt, dt); post(rt); handTick(rt); d.food.draw(); if (d.lamps) d.lamps.forEach((l, i) => { l.rotation.z = Math.sin((rt.t || 0) * 0.8 + i * 1.7) * 0.02; });
    if (d.mates) for (const [p, t] of d.mates) if (!p.obj.parent || performance.now() - t > 2500) { d.mates.delete(p); d.food.take("m" + (p.obj.id || 0) + ":"); }
}
/** She ate and is on her way out: Nissim is in the door. */
async function beforeLeave(rt) { const d = rt.data; if (!(d.owe > 0)) return; const n = d.owe; await rt.say(NISSIM, L.forgot, Object.assign({ person: rt.byId.nissim }, N)); if (rt.disposed) return; if (wallet.coins < n || !rt.pay(n)) await dishes(rt); d.owe = 0; }

defineInterior({
    id: ROOM, name: NAME, short: "the restaurant", emoji: "🍽️", title: "🍽️ WHAT THERE IS", tagline: "no menu · you get what there is",
    model: "whatthereis_kit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#3E2A1C", ceil: RM.H - 0.3,
    bounds: { x0: -RM.W / 2 + 0.4, x1: RM.W / 2 - 0.4, z0: -RM.D / 2 + 0.4, z1: 3.2 }, cam: { dist: 5.4, height: 2.8, lookY: 0.5 },
    build(rt) { try { build(rt); } catch (e) { console.error("[dinner] build", e); } }, tick(rt, dt) { try { tick(rt, dt); } catch (e) { console.error("[dinner] tick", e); } },
    beforeLeave, shareBits, mate, dispose(rt) { if (D.rt === rt) D.rt = null; if (rt.lulu && rt.lulu.hand === HAND) rt.lulu.hand = null; },
});
