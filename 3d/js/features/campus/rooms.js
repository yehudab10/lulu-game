// features/campus/rooms.js — 🍊 KUMQUAT PARK's INSIDES: four rooms on the interiors engine, built from boxes (baked per group,
// like phonestore/room.js — nearly free on a phone), each walked into from its own doorway in the park (doors.js):
//   campusStore    the VISITOR CENTRE + FLAGSHIP STORE: the phones table + the cases are features/phonestore's OWN cards
//                  (ctx.phonestore.cards — one catalogue, the same prices), the Maven Bar, a model of the park under glass
//   campusAtrium   the ATRIUM: four storeys of light, a kumquat tree, bridges overhead, Tova at reception (she ASKS), the lift
//   campusCafe     the PITH (the cafeteria): lunch with an effect through the perks engine (🍽️ Fed / ☕ Coffee) — never coins back
//   campusKeynote  the KEYNOTE HALL: seats, the stage, the big screen — the show on the shared clock (keynote.js): friends in
//                  the seats see the same slide at the same second; the crowd's ooh; "one more thing"
// Shabbos / Yom Tov the park is shut (the doors say so — doors.js). Dina's mode: none of it.
import * as THREE from "three";
import { models } from "../../models.js";
import { ctx, emit } from "../../core/ctx.js";
import { defineInterior, pool } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { bakeBoxes, wallTrim } from "../interiors/dress.js";
import { buyExtra } from "../garage/buy.js";
import { Rig, LodCrowd } from "../homes/rig.js";
import { drawKumquat, drawScreen } from "../phonestore/art.js";
import { SHARED } from "../together/rooms.js";
import { showAt, inWords, keyClock, KEY } from "./keynote.js";
import { isShut } from "./life.js";
import { openDesk } from "./corp.js";
import { accessoriesCard } from "./accessories.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const ORANGE = "#FF8A3D", INK = "#3a2f2a";
export const ROOMS = { store: "campusStore", atrium: "campusAtrium", cafe: "campusCafe", keynote: "campusKeynote" };
// (🌍 one copy of each room for everyone: friends inside see each other — features/together; the park is one place)
for (const id of Object.values(ROOMS)) SHARED[id] = () => "kumquat";

/** A room kit: the door at the front (z = −D/2), Lulu a step in, facing in. */
export function kit(name, D) {
    if (models[name]) return;
    const g = new THREE.Group(); g.name = name;
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(0, 0, -D / 2 + 0.2); g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(0, 0, -D / 2 + 1.2); g.add(l);
    models[name] = g;
}

/** The shell every room shares: a tiled floor, three walls, a glass front with the doorway, light strips. → helpers */
export function shell(rt, { W, D, H, floor = ["#ECE8E1", "#DCD6CC"], wall = "#F6F4F0", side = "#F1EEE9", strips = true, frontGlass = true, shine = true }) {
    const mats = new Map(), groups = new Map();
    let grp = "shell";
    const M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ""); if (!mats.has(k)) mats.set(k, rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o || {})))); return mats.get(k); };
    const box = (c, x0, x1, y0, y1, z0, z1, keep = false) => {
        const g = rt.own(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0));
        const m = new THREE.Mesh(g, typeof c === "string" ? M(c) : c);
        m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; rt.add(m);
        if (!keep && typeof c === "string") { if (!groups.has(grp)) groups.set(grp, []); groups.get(grp).push(m); }
        return m;
    };
    const group = n => { grp = n; };
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const tile = canvasPlane(rt.set, 2, 2, (g, w) => { g.fillStyle = floor[0]; g.fillRect(0, 0, w, w); g.strokeStyle = floor[1]; g.lineWidth = 3; g.strokeRect(0, 0, w, w); if (shine) { g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(w * 0.08, w * 0.08, w * 0.4, w * 0.4); } }, { px: 128 });
    const ft = tile.mesh.material.map; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(W / 1.6, D / 1.6);
    box(rt.own(new THREE.MeshStandardMaterial({ color: "#ffffff", map: ft, roughness: 0.4, metalness: 0.04 })), -W / 2, W / 2, -0.06, 0, -D / 2, D / 2, true);
    wallTrim(box, { W, D, H, wall, dado: false, tone: "#5E6A72" });
    box(wall, -W / 2, W / 2, 0, H, D / 2, D / 2 + 0.14);
    box(side, -W / 2 - 0.14, -W / 2, 0, H, -D / 2, D / 2);
    box(side, W / 2, W / 2 + 0.14, 0, H, -D / 2, D / 2);
    // the front: a low sill + glass panes either side of the doorway, a lintel over it
    box("#DDE3E8", -W / 2, -1.1, 0, 0.45, -D / 2 - 0.06, -D / 2 + 0.06); box("#DDE3E8", 1.1, W / 2, 0, 0.45, -D / 2 - 0.06, -D / 2 + 0.06);
    if (frontGlass) {
        const glass = rt.own(new THREE.MeshStandardMaterial({ color: "#bfe3f2", roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false }));
        for (const [x0, x1] of [[-W / 2, -1.1], [1.1, W / 2]]) box(glass, x0, x1, 0.45, H - 0.4, -D / 2 - 0.02, -D / 2 + 0.02, true);
        box("#E6E9EC", -W / 2, W / 2, H - 0.4, H, -D / 2 - 0.08, -D / 2 + 0.08);
    }
    col("back", -W, W, D / 2 - 0.1, D / 2 + 0.5); col("f1", -W, -1.1, -D / 2 - 1, -D / 2 + 0.12); col("f2", 1.1, W, -D / 2 - 1, -D / 2 + 0.12);
    if (strips) { const strip = M("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.9, roughness: 1 }); for (let x = -W / 2 + 2.5; x < W / 2 - 1; x += 3.2) box(strip, x - 0.08, x + 0.08, H - 0.08, H - 0.02, -D / 2 + 0.6, D / 2 - 0.6, true); }
    const bake = () => { for (const [name, list] of groups) bakeBoxes(rt, list, name === "shell"); };
    return { M, box, group, col, bake };
}
/** A drawn sign (canvas) on a wall. */
export function sign(rt, w, h, x, y, z, ry, draw, lit = true) {
    const p = canvasPlane(rt.set, w, h, draw, { px: 512, lit });
    p.mesh.position.set(x, y, z); p.mesh.rotation.y = ry; rt.add(p.mesh);
    return p;
}
/** A kumquat tree in a round planter (the atrium's, the store's small one). */
function kumquatTree(S, x, z, s = 1) {
    S.box("#d9d2c4", x - 1.1 * s, x + 1.1 * s, 0, 0.7 * s, z - 1.1 * s, z + 1.1 * s);
    S.box("#5d4037", x - 0.95 * s, x + 0.95 * s, 0.7 * s, 0.74 * s, z - 0.95 * s, z + 0.95 * s);
    S.box("#6b4a33", x - 0.12 * s, x + 0.12 * s, 0.7 * s, 2.6 * s, z - 0.12 * s, z + 0.12 * s);
    const leaf = [[0, 3.2, 0, 1.0], [0.8, 2.8, 0.3, 0.75], [-0.75, 2.9, -0.35, 0.8], [0.25, 2.7, -0.85, 0.7], [-0.35, 3.6, 0.55, 0.65], [0.6, 3.5, -0.4, 0.6], [-0.7, 2.6, 0.7, 0.6], [0.1, 2.5, 0.9, 0.55]];
    for (const [dx, y, dz, r] of leaf) S.box(dx > 0 ? "#43a047" : "#4caf50", x + (dx - r) * s, x + (dx + r) * s, (y - r * 0.8) * s, (y + r * 0.8) * s, z + (dz - r) * s, z + (dz + r) * s);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.9 + (i % 3) * 0.25, y = 2.5 + (i % 4) * 0.3; S.box(ORANGE, x + (Math.sin(a) * r - 0.09) * s, x + (Math.sin(a) * r + 0.09) * s, (y - 0.11) * s, (y + 0.11) * s, z + (Math.cos(a) * r - 0.09) * s, z + (Math.cos(a) * r + 0.09) * s); }
}

// ── 1. THE VISITOR CENTRE + FLAGSHIP STORE ─────────────────────────────────────────────────────────────────────────────
// (the left table + the bar stand where the Kings Hwy store's do — its cards' camera looks at those points)
const STORE = { W: 16, D: 12, H: 5 };
kit("campus_storekit", STORE.D);
const DEMO = [
    "She opens the camera. It's facing her. She closes the camera.",
    "The demo phone is set to 'Kumquat Park Mode'. Every photo has a lawn in it.",
    "She types 'hi'. It suggests 'Hi Ima, I'm at the campus, don't worry'. Spooky.",
    "Someone left a note in the notes app: 'remember to buy kumquats'.",
];
const MODEL_LINES = [
    "A little model of the park under glass. There's a tiny Rafi at the tiny gate.",
    "The model's lawn is real moss. A sign says DO NOT WATER THE MODEL.",
    "The tiny keynote dome opens. Inside: a tiny man saying 'one more thing'.",
];
function buildStore(rt) {
    const { W, D, H } = STORE, S = shell(rt, { W, D, H });
    // the phones table (left, like Kings Hwy's) + the demo table (right)
    const wood = "#E2CDA6", leg = "#F2F2F2", tz0 = -2.4, tz1 = 1.6;
    for (const [x0, x1] of [[-3.6, -2.1], [2.1, 3.6]]) {
        S.group("table" + x0);
        S.box(wood, x0, x1, 0.86, 0.92, tz0, tz1);
        for (const z of [tz0 + 0.15, tz1 - 0.15]) S.box(leg, x0 + 0.1, x1 - 0.1, 0, 0.86, z - 0.04, z + 0.04);
        S.col("table" + x0, x0 - 0.05, x1 + 0.05, tz0 - 0.05, tz1 + 0.05);
    }
    const PH = (ctx.phonestore && ctx.phonestore.debug && ctx.phonestore.debug.PHONES) || [];
    rt.data.phones = {};
    const phoneObj = (finish, k) => {
        const g = new THREE.Group();
        g.add(new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.085, 0.165, 0.012)), S.M(finish, { metalness: 0.35, roughness: 0.3 })));
        const s = canvasPlane(rt.set, 0.075, 0.15, (cg, w, h) => drawScreen(cg, 0, 0, w, h, k), { px: 64, lit: true }); s.mesh.position.z = 0.0065; g.add(s.mesh);
        return g;
    };
    PH.forEach((p, i) => {
        const z = tz0 + 0.55 + i * 0.95, x = -2.85;
        S.group("stands"); S.box("#CFD8DC", x - 0.05, x + 0.05, 0.92, 0.95, z - 0.06, z + 0.06);
        const holder = new THREE.Group(); holder.position.set(x, 1.03, z); holder.rotation.y = Math.PI / 2;
        const ph = phoneObj(p.finish[0], i); ph.rotation.set(-0.38, 0, 0); holder.add(ph); rt.add(holder);
        rt.data.phones[p.id] = { obj: holder, y0: 1.03, lift: 0, spin: 0 };
    });
    const PC = ctx.computer && ctx.computer.on && ctx.computer.shelf;
    for (let i = 0; i < (PC ? 4 : 8); i++) { const p = PH[(i % 3) + 1]; if (!p) break; const ph = phoneObj(p.finish[0], i + 2), h = new THREE.Group(); h.position.set(2.85 + ((i & 1) ? 0.25 : -0.25), 0.935, tz0 + 0.35 + (i >> 1) * 0.95 + (i & 1) * 0.35); h.rotation.set(-Math.PI / 2, 0, (i & 1) ? 0.25 : -0.2); h.add(ph); rt.add(h); }
    // the hero phone on a turntable at the end of the demo table (it turns all day)
    { const tt = new THREE.Group(); tt.position.set(3.25, 0.92, PC ? -0.5 : 1.25);
      tt.add(new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 20)), S.M("#ECEFF1", { metalness: 0.3, roughness: 0.3 })));
      const hero = phoneObj((PH[PH.length - 1] || { finish: ["#c9a86a"] }).finish[0], 7); hero.position.y = 0.13; tt.add(hero);
      rt.add(tt); rt.data.turntable = tt; }
    // the Maven Bar at the back (where the Kings Hwy store's is), stools
    S.group("bar");
    S.box("#FAFAFA", -2.3, 2.3, 0, 1.0, 3.0, 3.5); S.box(wood, -2.4, 2.4, 1.0, 1.06, 2.9, 3.6);
    for (const x of [-1.5, -0.5, 0.5, 1.5]) { S.box("#B0BEC5", x - 0.03, x + 0.03, 0, 0.72, 2.43, 2.49); S.box("#FAFAFA", x - 0.2, x + 0.2, 0.72, 0.78, 2.26, 2.66); }
    S.col("bar", -2.45, 2.45, 2.85, 3.65);
    sign(rt, 1.4, 0.26, 0, 0.6, 2.88, Math.PI, (g, w, h) => { g.fillStyle = ORANGE; g.fillRect(0, 0, w, h); drawLines(g, "THE MAVEN BAR", w / 2, h / 2, h * 0.5, "#ffffff"); });
    // the park in miniature, under glass (left back) + a kumquat tree (right back)
    S.group("model");
    S.box("#e6e1d6", -7.2, -4.4, 0, 0.9, 2.6, 5.0); S.col("model", -7.25, -4.35, 2.55, 5.05);
    S.box("#7cbf4e", -6.6, -5.0, 0.9, 0.93, 3.2, 4.4); S.box(ORANGE, -5.9, -5.7, 0.93, 1.13, 3.7, 3.9);
    for (const [x, z] of [[-6.9, 3.8], [-4.7, 3.8], [-5.8, 2.9], [-5.8, 4.7]]) S.box("#9fd3ea", x - 0.25, x + 0.25, 0.93, 1.13, z - 0.25, z + 0.25);
    S.box(rt.own(new THREE.MeshStandardMaterial({ color: "#dff3fb", transparent: true, opacity: 0.25, roughness: 0.1, depthWrite: false })), -7.1, -4.5, 0.9, 1.6, 2.7, 4.9, true);
    kumquatTree(S, 6.2, 4.0, 0.8); S.col("tree", 5.2, 7.2, 3.0, 5.0);
    // the logo wall + the name over the bar
    sign(rt, 4.6, 2.2, 0, 3.4, D / 2 - 0.07, Math.PI, (g, w, h) => { g.fillStyle = "#F7F8FA"; g.fillRect(0, 0, w, h); drawKumquat(g, w / 2, h * 0.4, h * 0.62); drawLines(g, "KUMQUAT PARK", w / 2, h * 0.86, h * 0.12, "#37474F", { weight: 600 }); });
    sign(rt, 3.2, 1.1, -W / 2 + 0.08, 2.6, 0, Math.PI / 2, (g, w, h) => { g.fillStyle = "#fbf8f2"; g.fillRect(0, 0, w, h); drawLines(g, "VISITOR CENTER", w / 2, h * 0.36, h * 0.22, INK); drawLines(g, "keynotes daily · the lawn is for looking", w / 2, h * 0.72, h * 0.11, "#e8590c"); });
    // the APPS WALL (roadmap 63): the apps on Kumquat phones, read-only from features/apps — and HER OWN, featured, when
    // she has made one in the Workshop (only she sees hers: the Grove that shares apps is apps' stage 3)
    const apps = (() => { try { return ctx.apps && ctx.apps.list ? ctx.apps.list().slice(0, 5) : []; } catch (e) { return []; } })();
    const mine = (() => { try { return ctx.apps && ctx.apps.drafts ? ctx.apps.drafts() : []; } catch (e) { return []; } })();
    rt.data.myApp = mine.length ? (mine[0].name || "your app") : null;
    sign(rt, 3.4, 2.2, -W / 2 + 0.08, 2.2, -3.2, Math.PI / 2, (g, w, h) => {
        g.fillStyle = "#2b2f33"; g.fillRect(0, 0, w, h);
        drawLines(g, "APPS ON KUMQUAT", w / 2, h * 0.1, h * 0.07, "#ffb27a");
        const tiles = (rt.data.myApp ? [{ name: rt.data.myApp, mine: true }] : []).concat(apps).slice(0, 6);
        tiles.forEach((a, i) => {
            const c = i % 3, r = Math.floor(i / 3), tw = w * 0.27, th = h * 0.32, x = w * 0.06 + c * (tw + w * 0.035), y = h * 0.2 + r * (th + h * 0.06);
            g.fillStyle = a.mine ? "#ff8a3d" : "#3a4046"; g.beginPath(); g.roundRect(x, y, tw, th, 14); g.fill();
            g.fillStyle = a.mine ? "#ffffff" : "#ff8a3d"; g.beginPath(); g.roundRect(x + tw / 2 - th * 0.2, y + th * 0.1, th * 0.4, th * 0.4, 10); g.fill();
            drawLines(g, String(a.name || "").slice(0, 16), x + tw / 2, y + th * 0.72, th * 0.13, "#ffffff");
            if (a.mine) drawLines(g, "★ FEATURED", x + tw / 2, y + th * 0.9, th * 0.09, "#2b2f33");
        });
        if (!tiles.length) drawLines(g, ctx.computer && ctx.computer.on ? "make one at a computer" : "make one in the Workshop", w / 2, h * 0.55, h * 0.07, "#b0bec5");
    });
    rt.hot({ id: "apps", x: -W / 2 + 1.4, z: -3.2, r: 1.3, label: "📲 Look at the apps wall", action: r2 => r2.say("", rt.data.myApp ? `There it is — "${rt.data.myApp}", up on the wall with a gold star. (Only you can see it here. For now.)` : ctx.appschool && ctx.appschool.on ? "Apps on Kumquat phones. There's a space at the end: YOURS HERE. Under it, in pencil: \"ask Mrs. Kern, in the greenhouse\"." : ctx.computer && ctx.computer.on ? "Apps on Kumquat phones. There's a space at the end: YOURS HERE. Yours are made at your laptop." : "Apps on Kumquat phones. A space at the end says YOURS HERE — the Workshop is in your 📲 Apps.", { emoji: "📲", color: ORANGE }) });
    // the accessories wall (right): buds, lanyards, the Keynote Mug — drawn, lit
    sign(rt, 3.0, 1.8, W / 2 - 0.08, 1.7, 1.2, -Math.PI / 2, (g, w, h) => {
        g.fillStyle = "#F4F5F7"; g.fillRect(0, 0, w, h);
        drawLines(g, "ACCESSORIES", w / 2, h * 0.1, h * 0.08, "#37474F");
        for (let i = 0; i < 6; i++) { const x = w * (0.12 + (i % 3) * 0.3), y = h * (0.3 + Math.floor(i / 3) * 0.36);
            g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(x, y, w * 0.22, h * 0.28, 10); g.fill();
            if (i % 3 === 0) { g.fillStyle = "#FF8A3D"; g.beginPath(); g.arc(x + w * 0.07, y + h * 0.14, h * 0.05, 0, 7); g.arc(x + w * 0.15, y + h * 0.14, h * 0.05, 0, 7); g.fill(); }
            else if (i % 3 === 1) { g.strokeStyle = "#FF8A3D"; g.lineWidth = 6; g.beginPath(); g.arc(x + w * 0.11, y + h * 0.1, h * 0.07, 0, Math.PI); g.stroke(); g.fillStyle = "#37474F"; g.fillRect(x + w * 0.08, y + h * 0.15, w * 0.06, h * 0.09); }
            else { g.fillStyle = "#2B2F33"; g.fillRect(x + w * 0.06, y + h * 0.06, w * 0.1, h * 0.16); g.fillStyle = "#FF8A3D"; g.fillRect(x + w * 0.06, y + h * 0.11, w * 0.1, h * 0.03); } }
    });
    rt.pointLight("store", "#ffffff", 7, 14).position.set(0, H - 1.2, -0.5);
    rt.pointLight("bar", "#fff4e6", 4, 9).position.set(0, H - 1.6, 2.6);
    S.bake();
    const tee = { Top: ORANGE, Bottom: "#37474F" };
    rt.person("maven", "npcWoman", { x: 0, z: 4.0, ry: Math.PI }, { name: "Noa the Maven", colors: tee });
    rt.person("maven2", "npcMan", { x: -4.25, z: -0.3, ry: Math.PI / 2 }, { name: "Eli the Maven", colors: { Top: ORANGE, Bottom: "#455A64" } });
    rt.person("tourist", "npcMan", { x: -5.6, z: 1.9, ry: Math.PI }, { name: "a tourist photographing the model", colors: { Top: "#26a69a", Bottom: "#5d4037" } });
    rt.every(10, 16, r2 => { const s = r2.byId.tourist; if (s && !r2.busy) r2.bubble(pick(["*click* Got the tiny Rafi.", "Is the real lawn this green? It's this green.", "I came all the way from Monsey for this."]), s.p.obj, 2.4); });
    const cards = ctx.phonestore && ctx.phonestore.cards;
    rt.hot({ id: "phones", x: -1.75, z: -0.4, r: 1.5, label: "📱 Look at the phones", enabled: () => !!cards, action: r2 => cards.phones(r2) });
    if (PC) PC(rt);
    rt.hot({ id: "maven", x: 0, z: 2.25, r: 1.3, who: "maven", label: "🍊 Talk to Noa", action: r2 => askMaven(r2) });
    rt.hot({ id: "demo", x: 1.75, z: -1.2, r: 1.2, label: "📱 Try a demo phone", action: r2 => { tone(880, 0.05, "sine", 0.06); return r2.say("", pick(DEMO), { emoji: "📱", color: ORANGE }); } });
    // the accessories wall (shop-kit goods: the shops' buy card + ci/freedom's 🤏 Pocket it through its own engine)
    rt.hot({ id: "accessories", x: W / 2 - 1.4, z: 1.2, r: 1.3, label: "🎧 Browse the accessories wall", action: r2 => accessoriesCard(r2) });
    const nextModel = pool(MODEL_LINES);
    rt.hot({ id: "model", x: -5.8, z: 2.0, r: 1.4, label: "🔍 Look at the park in miniature", action: r2 => r2.say("", nextModel(), { emoji: "🔍", color: ORANGE }) });
}
async function askMaven(rt) {
    const o = rt.byId.maven, cards = ctx.phonestore && ctx.phonestore.cards, S = { emoji: "🍊", color: ORANGE, person: o };
    const sh = showAt(keyClock(), isShut());
    const X = ctx.computer && ctx.computer.on && ctx.computer.mavenRows ? ctx.computer.mavenRows() : [], T = ["📱 A new phone", "🎨 A case", "🎤 When's the keynote?", "Not now"]; T.splice(2, 0, ...X.map(x => x[0]));
    let i = await rt.choose("Noa the Maven", pick(["Welcome to the mothership! What can I do for you?", "Hi! Phone, case, or the tour?", "What brings you to the campus?"]),
        T, S);
    if (X[i - 2]) return X[i - 2][1](rt); if (i > 1) i -= X.length;
    if (i === 0 && cards) return cards.phones(rt);
    if (i === 1 && cards) return cards.cases(rt);
    if (i === 2) return rt.say("Noa the Maven", sh.on ? "It's on RIGHT NOW. The dome, across the plaza. Run!" : `The next one's ${inWords(sh.inSec)}. The dome across the plaza. Get there early — the good seats go to the cousins.`, S);
    return null;
}
defineInterior({
    id: ROOMS.store, name: "Kumquat Visitor Center", short: "the visitor center", emoji: "🍊", title: "🍊 KUMQUAT · VISITOR CENTER", tagline: "phones · cases · the park in miniature",
    model: "campus_storekit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#eef2f5", ceil: STORE.H - 0.4,
    bounds: { x0: -STORE.W / 2 + 0.35, x1: STORE.W / 2 - 0.35, z0: -STORE.D / 2 + 0.4, z1: STORE.D / 2 - 0.35 },
    cam: { dist: 6.6, height: 3.9, yaw: Math.PI, lookY: 0.35 },
    build(rt) { buildStore(rt); },
    tick(rt, dt) {
        if (rt.data.turntable) rt.data.turntable.rotation.y += dt * 0.6;
        const ph = rt.data.phones || {};
        for (const id of Object.keys(ph)) {
            const q = ph[id], want = rt.data.focus === id ? 1 : 0;
            q.lift += (want - q.lift) * Math.min(1, dt * 8);
            q.obj.position.y = q.y0 + q.lift * 0.12;
            if (q.spin > 0) { q.spin = Math.max(0, q.spin - dt); q.obj.rotation.y = Math.PI / 2 + (1.2 - q.spin) / 1.2 * Math.PI * 2; }
            else q.obj.rotation.y = Math.PI / 2 + q.lift * Math.sin((rt.t || 0) * 1.6) * 0.25;
        }
    },
});

// ── 2. THE ATRIUM ──────────────────────────────────────────────────────────────────────────────────────────────────────
const ATR = { W: 18, D: 16, H: 12 };
kit("campus_atriumkit", ATR.D);
const TOVA = "Tova (reception)";
function buildAtrium(rt) {
    const { W, D, H } = ATR, S = shell(rt, { W, D, H, floor: ["#e9e4da", "#d8d0c2"], wall: "#eef5f8", side: "#f3f1ec", strips: false });
    // the back wall is a wall of glass with the sky beyond (a painted gradient: the drum's far side)
    sign(rt, W - 0.4, H - 0.6, 0, H / 2, D / 2 - 0.05, Math.PI, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9fd3ea"); gr.addColorStop(0.7, "#d9f0f8"); gr.addColorStop(1, "#cfe8c8"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 6; for (let x = 0; x <= w; x += w / 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = h / 3; y < h; y += h / 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        g.fillStyle = "#6fb244"; g.fillRect(0, h * 0.9, w, h * 0.1);
    }, false);
    // the floors' edges overhead: bridges across at 4 and 8 m, with glass rails
    S.group("bridges");
    // (galleries along both sides at each floor, one bridge across high up — the camera keeps the room's middle)
    for (const y of [4.2, 8.4]) {
        S.box("#ffffff", -W / 2, -W / 2 + 2.2, y - 0.35, y, -D / 2, D / 2); S.box(ORANGE, -W / 2 + 2.2, -W / 2 + 2.3, y - 0.35, y, -D / 2, D / 2);
        S.box("#ffffff", W / 2 - 2.2, W / 2, y - 0.35, y, -D / 2, D / 2); S.box(ORANGE, W / 2 - 2.3, W / 2 - 2.2, y - 0.35, y, -D / 2, D / 2);
    }
    S.box("#ffffff", -W / 2, W / 2, 8.05, 8.4, 3.0, 5.2); S.box(ORANGE, -W / 2, W / 2, 7.95, 8.05, 3.0, 5.2);
    const rail = rt.own(new THREE.MeshStandardMaterial({ color: "#cdeaf5", transparent: true, opacity: 0.35, depthWrite: false, roughness: 0.1 }));
    for (const y of [4.2, 8.4]) for (const x of [-W / 2 + 2.25, W / 2 - 2.25]) S.box(rail, x - 0.03, x + 0.03, y, y + 1.0, -D / 2, D / 2, true);
    // the tree in the middle, benches round it
    kumquatTree(S, 0, -1.4, 1.4); S.col("tree", -1.6, 1.6, -3.0, 0.2);
    S.group("benches");
    for (const [x, z, w, d] of [[-3.0, -1.4, 0.5, 2.4], [3.0, -1.4, 0.5, 2.4]]) { S.box("#8d6e63", x - w / 2, x + w / 2, 0.42, 0.5, z - d / 2, z + d / 2); S.box("#455a64", x - w / 2 + 0.05, x + w / 2 - 0.05, 0, 0.42, z - d / 2 + 0.1, z - d / 2 + 0.2); S.box("#455a64", x - w / 2 + 0.05, x + w / 2 - 0.05, 0, 0.42, z + d / 2 - 0.2, z + d / 2 - 0.1); S.col("b" + x, x - w / 2, x + w / 2, z - d / 2, z + d / 2); }
    // reception (left) — a long white desk, the logo behind it
    S.group("desk");
    S.box("#fafafa", -7.6, -4.2, 0, 1.05, -3.2, -2.4); S.box(ORANGE, -7.7, -4.1, 1.05, 1.1, -3.3, -2.3); S.col("desk", -7.7, -4.1, -3.3, -2.3);
    sign(rt, 2.6, 1.3, -W / 2 + 0.08, 2.3, -3.4, Math.PI / 2, (g, w, h) => { g.fillStyle = "#fbf8f2"; g.fillRect(0, 0, w, h); drawKumquat(g, w * 0.2, h / 2, h * 0.8); drawLines(g, "WELCOME", w * 0.62, h * 0.42, h * 0.22, INK); drawLines(g, "badges + visitors", w * 0.62, h * 0.7, h * 0.12, "#e8590c"); });
    // the lift (right back) — steel doors, a badge reader
    S.group("lift");
    S.box("#b0bec5", 6.2, 8.6, 0, 3.0, 5.6, 5.9); S.box("#90a4ae", 7.38, 7.42, 0, 2.6, 5.55, 5.6);
    S.box("#263238", 5.7, 5.95, 1.1, 1.5, 5.55, 5.65); S.col("lift", 6.1, 8.7, 5.5, 8);
    sign(rt, 2.2, 0.4, 7.4, 3.3, 5.54, Math.PI, (g, w, h) => { g.fillStyle = "#263238"; g.fillRect(0, 0, w, h); drawLines(g, "ELEVATOR · FLOORS 1–4 · STAFF", w / 2, h / 2, h * 0.42, "#ffd180"); });
    // a banner overhead: next year's phone (a teaser — the real thing is under a cloth in the lab)
    sign(rt, 5, 1.4, 0, 6.3, 3.0, Math.PI, (g, w, h) => { g.fillStyle = "#2b2f33"; g.fillRect(0, 0, w, h); drawKumquat(g, h * 0.6, h / 2, h * 0.8); drawLines(g, "KUMQUAT 8", w * 0.58, h * 0.4, h * 0.3, "#ffb27a"); drawLines(g, "coming. not yet. soon. maybe.", w * 0.58, h * 0.72, h * 0.13, "#ffffff"); }, false);
    rt.pointLight("atrium", "#ffffff", 9, 22).position.set(0, H - 2, 0);
    rt.pointLight("desk", "#fff4e6", 3, 8).position.set(-6, 3, -2.5);
    S.bake();
    rt.person("tova", "npcWoman", { x: -5.9, z: -3.8, ry: Math.PI }, { name: TOVA, colors: { Top: "#f4f1ea", Bottom: "#37474f" } });
    rt.person("staff1", "npcMan", { x: 4.4, z: -1.2, ry: -Math.PI / 2 }, { name: "an engineer on a call", colors: { Top: "#37474f", Bottom: "#212121" } });
    rt.person("staff2", "npcWoman", { x: 2.2, z: 4.4, ry: Math.PI }, { name: "a designer staring at the tree", colors: { Top: ORANGE, Bottom: "#263238" } });
    // 🏓 (features/pingpong) every campus has one, and somebody who has a meeting at it
    if (ctx.pingpong) ctx.pingpong.add(rt, { id: "atrium", x: 6.2, z: -3.6, ry: 0, foe: "synergy", color: "#1F5F8B" });
    rt.every(9, 14, r2 => { const s = r2.byId.staff1; if (s && !r2.busy) r2.bubble(pick(["…no, the ORANGE orange. Not the other orange.", "Can we make it thinner? Can we make the MEETING thinner?", "I'm in the atrium. Yes, by the tree. Everyone's by the tree."]), s.p.obj, 2.6); });
    rt.every(12, 18, r2 => { const s = r2.byId.staff2; if (s && !r2.busy) r2.bubble(pick(["What if the phone… was a tree.", "Needs more kumquat.", "*sketches the tree for the 40th time*"]), s.p.obj, 2.4); });
    rt.hot({ id: "tova", x: -5.9, z: -2.0, r: 1.5, who: "tova", label: "👋 Talk to Tova", action: r2 => askTova(r2) });
    rt.hot({ id: "lift", x: 7.4, z: 4.6, r: 1.4, label: "🛗 Try the elevator", action: r2 => { tone(240, 0.12, "square", 0.05); return r2.say("", "The badge reader blinks red at you. Beep. Staff only — Tova has the visitor badges, and she has opinions.", { emoji: "🛗", color: "#455a64" }); } });
    rt.hot({ id: "tree", x: 0, z: -3.6, r: 1.3, label: "🍊 Look at the kumquat tree", action: r2 => r2.say("", pick(["A real kumquat tree. Indoors. Four stories of sunlight just for it.", "A sign: PLEASE DO NOT PICK THE PRODUCT.", "One kumquat is a slightly different orange. Someone's going to get fired."]), { emoji: "🍊", color: ORANGE }) });
}
async function askTova(rt) {
    const o = rt.byId.tova, S = { emoji: "👋", color: "#455a64", person: o }, sh = showAt(keyClock(), isShut());
    const i = await rt.choose(TOVA, pick(["Welcome to Kumquat! Visitor, delivery, or lost?", "Hi! Sign in? Just kidding. Mostly. What do you need?", "Good to see a face that isn't on a screen. How can I help?"]),
        ["🎤 The keynote", "💼 Working here", "🗺️ What's where", "Not now"], S);
    if (i === 0) return rt.say(TOVA, sh.on ? "It's on now — the dome by the plaza. Slip in at the back, nobody will notice. Everybody will notice." : `Next keynote ${inWords(sh.inSec)}, in the dome by the plaza.`, S);
    if (i === 1) { const d = openDesk(rt); if (d) return d; return rt.say(TOVA, "We're hiring soon — Mavens, guides, keynote crew, engineers. HR's upstairs. The elevator needs a badge. So: soon.", S); }
    if (i === 2) return rt.say(TOVA, "Store's the glass box by the lot. The dome's the keynote hall. The Pith is the cafeteria, right side of the lawn. The greenhouse on the plaza is Mrs. Kern: she teaches people to make apps. The lab's on the left, behind the hedge. Don't go in the lab.", S);
    return null;
}
defineInterior({
    id: ROOMS.atrium, name: "the Kumquat atrium", short: "the atrium", emoji: "🍊", title: "🍊 THE ATRIUM", tagline: "four stories · one tree · a lot of meetings",
    model: "campus_atriumkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#e8f4f8", ceil: 7.4,
    bounds: { x0: -ATR.W / 2 + 0.35, x1: ATR.W / 2 - 0.35, z0: -ATR.D / 2 + 0.4, z1: ATR.D / 2 - 0.35 },
    cam: { dist: 7, height: 4.2, lookY: 0.5 },
    build(rt) { buildAtrium(rt); },
});

// ── 3. THE PITH (the cafeteria) ────────────────────────────────────────────────────────────────────────────────────────
const CAF = { W: 14, D: 11, H: 4.4 };
kit("campus_cafekit", CAF.D);
const SHIRI = "Shiri (the Pith)";
/** More business in the Pith from other campus files (lab.js: the badge left on a table): fn(rt) at the end of the build. */
export const CAFE_HOOKS = [];
export const MENU = [
    { id: "bowl", label: "🥗 A kumquat grain bowl", price: 18, perk: "fed", line: "Grain bowl, extra kumquat. You'll feel it in an hour. In a good way." },
    { id: "coffee", label: "☕ A cold brew", price: 6, perk: "coffee", line: "Cold brew. Engineers run on it. You'll walk like one." },
    { id: "juice", label: "🍊 Kumquat juice", price: 4, perk: null, line: "Kumquat juice. It's sour. It's supposed to be sour. Everybody makes the face." },
];
function buildCafe(rt) {
    const { W, D, H } = CAF, S = shell(rt, { W, D, H, floor: ["#efe6d8", "#e0d3bf"], wall: "#fbf3e8", side: "#f6ede2" });
    S.group("counter");
    S.box("#ffffff", -4.5, 4.5, 0, 1.05, 3.2, 3.9); S.box(ORANGE, -4.6, 4.6, 1.05, 1.12, 3.1, 4.0); S.col("counter", -4.6, 4.6, 3.1, 4.0);
    S.box("#cfd8dc", -4.4, -2.6, 1.12, 1.6, 3.3, 3.8); S.box("#ffe0b2", -4.3, -2.7, 1.12, 1.5, 3.32, 3.34);              // the salad bar's glass + its bowls
    for (let i = 0; i < 5; i++) S.box(["#66bb6a", ORANGE, "#ffca28", "#ef5350", "#8d6e63"][i], 2.5 + i * 0.35, 2.75 + i * 0.35, 1.12, 1.24, 3.4, 3.7);
    S.box("#37474f", 3.6, 4.4, 1.12, 1.7, 3.4, 3.8);                                                             // the coffee machine
    { const jw = new THREE.Group(); jw.position.set(1.7, 1.5, 3.45);
      jw.add(new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16)), S.M(ORANGE)));
      for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.06, 8, 6)), S.M("#FFB27A")); f.position.set(Math.cos(k * 1.047) * 0.15, 0.05, Math.sin(k * 1.047) * 0.15); jw.add(f); }
      jw.rotation.x = Math.PI / 2; rt.add(jw); rt.data.juicer = jw;
      S.box("#cfd8dc", 1.35, 2.05, 1.12, 1.25, 3.3, 3.7); }                                                   // the juicer (its wheel turns)
    sign(rt, 5.2, 1.6, 0, 2.9, D / 2 - 0.07, Math.PI, (g, w, h) => {
        g.fillStyle = "#2b2f33"; g.fillRect(0, 0, w, h);
        drawLines(g, "THE PITH", w / 2, h * 0.16, h * 0.15, "#ffb27a");
        MENU.forEach((m, i) => { const y = h * (0.38 + i * 0.2); g.font = `600 ${h * 0.1}px Fredoka, Arial`; g.textAlign = "left"; g.fillStyle = "#ffffff"; g.fillText(m.label.replace(/^\S+\s/, ""), w * 0.08, y); g.textAlign = "right"; g.fillStyle = "#ffb27a"; g.fillText(String(m.price), w * 0.92, y); });
    });
    // tables
    S.group("tables");
    const seats = [];
    for (const [x, z] of [[-4, -1.5], [0, -1.5], [4, -1.5], [-4, 1.2], [4, 1.2]]) {
        S.box("#fafafa", x - 0.7, x + 0.7, 0.72, 0.76, z - 0.5, z + 0.5); S.box("#9e9e9e", x - 0.05, x + 0.05, 0, 0.72, z - 0.05, z + 0.05);
        for (const s of [-1, 1]) { S.box(ORANGE, x - 0.25, x + 0.25, 0.42, 0.46, z + s * 0.85 - 0.22, z + s * 0.85 + 0.22); S.box("#9e9e9e", x - 0.04, x + 0.04, 0, 0.42, z + s * 0.85 - 0.04, z + s * 0.85 + 0.04); S.box("#9e9e9e", x - 0.17, x + 0.17, 0, 0.03, z + s * 0.85 - 0.17, z + s * 0.85 + 0.17); seats.push([x, z + s * 0.85, s < 0 ? 0 : Math.PI]); }      // (each on its foot)
        S.col("t" + x + z, x - 0.75, x + 0.75, z - 0.55, z + 0.55);
    }
    rt.pointLight("cafe", "#fff1dc", 6, 13).position.set(0, H - 1, 0);
    S.bake();
    rt.person("shiri", "npcWoman", { x: 0.6, z: 4.5, ry: Math.PI }, { name: SHIRI, colors: { Top: ORANGE, Bottom: "#5d4037" } });
    rt.person("eat1", "npcMan", { x: seats[0][0], z: seats[0][1], ry: seats[0][2] }, { name: "an engineer eating at his desk (this is his desk)", pose: { sit: true }, y: 0.02, colors: { Top: "#37474f" }, faceLulu: false, collide: false });
    rt.person("eat2", "npcWoman", { x: seats[3][0], z: seats[3][1], ry: seats[3][2] }, { name: "two designers arguing about orange", pose: { sit: true }, y: 0.02, colors: { Top: "#5c6bc0" }, faceLulu: false, collide: false });
    rt.person("eat3", "npcMan", { x: seats[5][0], z: seats[5][1], ry: seats[5][2] }, { name: "an intern", pose: { sit: true }, y: 0.02, colors: { Top: "#26a69a" }, faceLulu: false, collide: false });
    rt.every(8, 13, r2 => { const s = r2.byId[pick(["eat1", "eat2", "eat3"])]; if (s && !r2.busy) r2.bubble(pick(["Is it lunch or is it a meeting? It's both.", "This is MY orange. That's YOUR orange.", "I've been here three weeks and nobody's told me what I do.", "The juice. Every day. Every day the face."]), s.p.obj, 2.4); });
    rt.hot({ id: "counter", x: 0.6, z: 2.4, r: 1.6, who: "shiri", label: "🥗 Order at the counter", action: r2 => order(r2) });
    for (const f of CAFE_HOOKS) try { f(rt); } catch (e) { console.error("[campus] cafe hook", e); }
}
async function order(rt) {
    const o = rt.byId.shiri, S = { emoji: "🥗", color: ORANGE, person: o };
    const i = await rt.choose(SHIRI, pick(["What'll it be?", "Hungry? Everyone here's hungry. It's the lawn.", "Bowl, brew or the juice? Be brave."]), [...MENU.map(m => `${m.label} · ${m.price} 💰`), "Not now"], S);
    const m = MENU[i];
    if (!m) return null;
    const r = buyExtra("food", "campus:" + m.id, m.price);
    if (!r.ok) return rt.say(SHIRI, "Short a few coins? Happens. The juice is cheap. Sour, but cheap.", S);
    tone(660, 0.06, "triangle", 0.07);
    if (m.perk && ctx.perks && ctx.perks.give) ctx.perks.give(m.perk, { from: "campus" });
    emit("campus:eat", { id: m.id, price: m.price });
    emit("stat", { id: "campusMeals", n: 1 });
    return rt.say(SHIRI, m.line, S);
}
defineInterior({
    id: ROOMS.cafe, name: "the Pith", short: "the Pith", emoji: "🥗", title: "🥗 THE PITH · CAFETERIA", tagline: "bowls · brew · the sour juice",
    model: "campus_cafekit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#f6efe4", ceil: CAF.H - 0.4,
    bounds: { x0: -CAF.W / 2 + 0.35, x1: CAF.W / 2 - 0.35, z0: -CAF.D / 2 + 0.4, z1: CAF.D / 2 - 0.35 },
    cam: { dist: 6.4, height: 3.8, lookY: 0.4 },
    build(rt) { buildCafe(rt); },
    tick(rt, dt) { if (rt.data.juicer) rt.data.juicer.rotation.y += dt * 2.2; },
});

// ── 4. THE KEYNOTE HALL ────────────────────────────────────────────────────────────────────────────────────────────────
const HALL = { W: 22, D: 22, H: 8, rows: 6, seat: 0.95, near: 5 };
kit("campus_hallkit", HALL.D);
const CEO = "Mr. Zev Pomeranc, Kumquat's CEO";
/** The seats (room-local): rows stepping up toward the door, facing the stage at the back (+z). */
function seatList() {
    const out = [];
    for (let r = 0; r < HALL.rows; r++) {
        const z = 4.0 - r * 1.5, y = 0;
        for (let c = -6; c <= 6; c++) { if (c === 0) continue; out.push({ x: c * HALL.seat + (c > 0 ? 0.6 : -0.6), z, y, r, c }); }
    }
    return out;
}
const SEATS = seatList();
function slideArt(g, w, h, s, show) {
    g.fillStyle = "#14171a"; g.fillRect(0, 0, w, h);
    if (!s) {
        // between shows: the countdown
        drawKumquat(g, w / 2, h * 0.36, h * 0.4);
        drawLines(g, "NEXT KEYNOTE", w / 2, h * 0.7, h * 0.08, "#ffffff");
        drawLines(g, show && show.inSec != null ? inWords(show.inSec) : "soon", w / 2, h * 0.84, h * 0.07, "#ffb27a");
        return;
    }
    const gr = g.createRadialGradient(w / 2, h * 0.4, h * 0.05, w / 2, h * 0.5, h * 0.9); gr.addColorStop(0, s.more ? "#3a1d0b" : "#22282e"); gr.addColorStop(1, "#0d0f11"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (s.kind === "logo") { drawKumquat(g, w / 2, h * 0.38, h * 0.42); drawLines(g, s.big, w / 2, h * 0.72, h * 0.09, "#ffffff"); drawLines(g, s.small, w / 2, h * 0.84, h * 0.05, "#b0bec5"); return; }
    if (s.kind === "title") { drawLines(g, s.big, w / 2, h * 0.32, h * 0.07, "#b0bec5"); drawLines(g, s.small, w / 2, h * 0.5, h * 0.12, "#ffb27a"); g.fillStyle = "#ff8a3d"; g.beginPath(); g.roundRect(w / 2 - h * 0.08, h * 0.66, h * 0.16, h * 0.28, h * 0.03); g.fill(); return; }
    if (s.kind === "price") { drawLines(g, s.big, w / 2, h * 0.42, h * 0.14, "#ffffff"); drawLines(g, s.small, w / 2, h * 0.66, h * 0.05, "#b0bec5"); return; }
    if (s.kind === "more") { drawLines(g, s.big, w / 2, h * 0.4, h * 0.1, "#ffb27a"); drawLines(g, s.small, w / 2, h * 0.62, h * 0.055, "#ffffff", { maxW: w * 0.85 }); return; }
    // a feature: a phone on the left, the words on the right
    g.fillStyle = "#2f3438"; g.beginPath(); g.roundRect(w * 0.12, h * 0.2, h * 0.32, h * 0.6, h * 0.04); g.fill();
    drawScreen(g, w * 0.12 + h * 0.02, h * 0.23, h * 0.28, h * 0.54, s.big.length % 4);
    g.textAlign = "left";
    drawLines(g, s.big, w * 0.62, h * 0.42, h * 0.075, "#ffffff", { maxW: w * 0.5 });
    drawLines(g, s.small, w * 0.62, h * 0.6, h * 0.045, "#b0bec5", { maxW: w * 0.5 });
}
const OOH = ["Ooooh!", "Ooooooh.", "*gasp*", "Whoa.", "*applause*", "WOOO!"];
function buildHall(rt) {
    const { W, D, H } = HALL, S = shell(rt, { W, D, H, floor: ["#3a2f2a", "#342a25"], wall: "#1d2024", side: "#25292d", strips: false, frontGlass: false, shine: false });
    // (a carpet runner down the middle aisle, the hall's wall lights)
    S.box("#8c2f14", -0.85, 0.85, 0, 0.012, -D / 2 + 0.3, 5.4);
    for (let z = -D / 2 + 2; z < 6; z += 3.2) for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) S.box(S.M("#ffd59a", { emissive: "#ffb74d", emissiveIntensity: 0.8 }), x - 0.06, x + 0.06, 2.6, 3.0, z - 0.3, z + 0.3, true);
    // the front wall (where she comes in) is solid here — a dark hall
    S.box("#25292d", -W / 2, -1.1, 0.45, H, -D / 2 - 0.06, -D / 2 + 0.06); S.box("#25292d", 1.1, W / 2, 0.45, H, -D / 2 - 0.06, -D / 2 + 0.06); S.box("#25292d", -1.1, 1.1, 2.6, H, -D / 2 - 0.06, -D / 2 + 0.06);
    // the stage at the back: a low wide platform, an orange edge light
    S.group("stage");
    S.box("#3a3f44", -8, 8, 0, 0.9, 6.2, D / 2); S.box(ORANGE, -8, 8, 0.86, 0.92, 6.15, 6.25);
    for (const x of [-3.2, 3.2]) S.box("#2b2f33", x - 0.6, x + 0.6, 0, 0.9, 5.4, 6.2);                       // the steps up, either side
    S.col("stage", -8, 8, 6.1, D / 2);
    // the seats: stepped rows, orange chairs (one baked group a row)
    for (let r = 0; r < HALL.rows; r++) {
        S.group("row" + r);
        const z = 4.0 - r * 1.5, y = 0;
        for (const s of SEATS.filter(q => q.r === r)) { S.box(ORANGE, s.x - 0.32, s.x + 0.32, y + 0.4, y + 0.48, s.z - 0.3, s.z + 0.25); S.box("#e8590c", s.x - 0.32, s.x + 0.32, y + 0.48, y + 1.0, s.z - 0.36, s.z - 0.28); S.box("#3a3f44", s.x - 0.04, s.x + 0.04, y, y + 0.4, s.z - 0.26, s.z + 0.16); }      // (each on its leg)
        S.col("row" + r + "a", -7.4, -0.9, z - 0.45, z + 0.3); S.col("row" + r + "b", 0.9, 7.4, z - 0.45, z + 0.3);
    }
    rt.pointLight("stage", "#fff1dc", 7, 16).position.set(0, H - 1, 7.5);
    rt.pointLight("hall", "#b0c4de", 2.5, 20).position.set(0, H - 1, -3);
    S.bake();
    // the big screen (redrawn only when the slide changes)
    rt.data.screen = sign(rt, 12, 6.2, 0, 4.4, D / 2 - 0.08, Math.PI, (g, w, h) => slideArt(g, w, h, null, null), false);
    rt.data.screenKey = "";
    // the CEO on stage (only during a show) + the crew member (between shows)
    rt.person("ceo", "npcMan", { x: 0, z: 8.2, ry: Math.PI }, { name: CEO, y: 0.9, colors: { Top: "#14171a", Bottom: "#37474f", Hair: "#9e9e9e" }, faceLulu: false });
    rt.person("crew", "npcWoman", { x: -5.5, z: 7.6, ry: Math.PI }, { name: "Dani (keynote crew)", y: 0.9, colors: { Top: "#212121", Bottom: "#212121" } });
    rt.person("usher", "npcMan", { x: -7.6, z: -6.8, ry: Math.PI / 2 }, { name: "the usher", colors: { Top: ORANGE, Bottom: "#37474f" } });
    // the audience: homes' instanced rig (5 draws a body type), seated; how many depends on whether a show is on
    rt.data.rigs = {};
    for (const [k, key] of [["man", "npcMan"], ["woman", "npcWoman"]]) if (models[key]) { const R = new Rig(models[key], ["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"], SEATS.length, { name: "hall-" + k }); rt.add(R.group); rt.data.rigs[k] = R; }
    // (the rows nearer the stage are far from her camera: the 70-triangle crowd figure, one draw — HALL.near rows get the rig)
    rt.data.lod = new LodCrowd(SEATS.length, { fine: true }); rt.add(rt.data.lod.im);
    rt.data.crowd = SEATS.map((s, i) => ({ s, i, look: (i * 7) % 3 ? "man" : "woman", fill: ((i * 2654435761) >>> 0) / 4294967296,
        colors: { top: new THREE.Color(["#f4f1ea", "#37474f", ORANGE, "#5c6bc0", "#26a69a", "#8d6e63", "#ef5350"][i % 7]), bot: new THREE.Color("#263238"), hair: new THREE.Color(["#3e2723", "#212121", "#8d6e63"][i % 3]) } }));
    rt.data.ooh = 0;
    rt.hot({ id: "usher", x: -6.2, z: -6.8, r: 1.4, who: "usher", label: "🎟️ Talk to the usher", action: r2 => { const sh = showAt(keyClock(), isShut()); return r2.say("the usher", sh.on ? "Find a seat! Any seat! Not THAT seat, that's the CEO's mother." : `Next keynote ${inWords(sh.inSec)}. Sit anywhere. Clap when they clap.`, { emoji: "🎟️", color: ORANGE, person: r2.byId.usher }); } });
    rt.hot({ id: "stage", x: -3.2, z: 4.8, r: 1.2, label: "🎤 Climb the steps to the stage", action: r2 => { const sh = showAt(keyClock(), isShut()); return r2.say("Dani (keynote crew)", sh.on ? "Whoa whoa — stage is for the CEO. You can clap from down there. Loudly." : "Stage is closed between shows. I'm taping the marks. Don't step on the marks.", { emoji: "🎤", color: "#212121", person: r2.byId.crew }); } });
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _dp = new THREE.Vector3();
const q3 = (x, y, z) => _q.setFromEuler(_e.set(x, y, z, "XYZ"));
function tickHall(rt, dt) {
    const sh = showAt(keyClock(), isShut());
    rt.data.show = sh;
    // the screen: redraw only on a change (a new slide, a new minute of the countdown)
    const key = sh.on ? `s${sh.n}:${sh.slide}:${sh.phase}` : `c${Math.round((sh.inSec || 0) / 60)}`;
    if (key !== rt.data.screenKey) {
        const prev = rt.data.screenKey;
        rt.data.screenKey = key;
        const s = sh.on && sh.phase !== "walkon" ? sh.deck[sh.slide] : sh.on ? { kind: "logo", big: "KUMQUAT", small: "" } : null;
        rt.data.screen.g.clearRect(0, 0, rt.data.screen.canvas.width, rt.data.screen.canvas.height);
        slideArt(rt.data.screen.g, rt.data.screen.canvas.width, rt.data.screen.canvas.height, s, sh);
        rt.data.screen.mesh.material.map.needsUpdate = true;
        // a new slide that earns an ooh (and only after the first frame in the room: walking in mid-slide is quiet)
        if (prev && sh.on && sh.phase === "slides" && s && s.ooh) rt.data.ooh = s.more ? 3.5 : 1.8;
        if (prev && sh.on && sh.phase === "slides" && s && s.more) emit("campus:onemore", { n: sh.n });
        if (sh.on && sh.phase === "slides" && s && s.ooh && rt.data.crowd) {
            const R = rt.data.crowd.filter(c => c.fill < 0.8);
            if (R.length && !rt.busy) { const c = R[(sh.slide * 7 + sh.n) % R.length]; const p = new THREE.Object3D(); p.position.set(c.s.x, c.s.y + 1.2, c.s.z); rt.set.add(p); rt.bubble(s.more ? "OOOOOOH!" : OOH[(sh.slide + sh.n) % OOH.length], p, 2.0); }
        }
    }
    // the CEO paces the stage during a show (a pure function of the show's time: the same on every screen)
    const ceo = rt.byId.ceo, crew = rt.byId.crew;
    if (ceo) {
        ceo.p.obj.visible = sh.on;
        if (sh.on) {
            const t = sh.t, x = sh.phase === "walkon" ? -7 + Math.min(1, t / KEY.walkOn) * 7 : Math.sin(t * 0.21) * 3.2;
            ceo.p.obj.position.x = x;
            ceo.p.obj.rotation.y = Math.PI + Math.sin(t * 0.37) * 0.35;
            ceo.p.update(dt, { talk: sh.phase === "slides", wave: sh.phase === "bow" || (sh.phase === "walkon" && t > KEY.walkOn - 6) });
        }
    }
    if (crew) crew.p.obj.visible = !sh.on;
    // the audience: most seats full during a show, a few early birds between shows; they clap / lean in on an ooh
    rt.data.ooh = Math.max(0, rt.data.ooh - dt);
    const fill = sh.on ? 0.82 : 0.12, rigs = rt.data.rigs || {};
    for (const R of Object.values(rigs)) R.begin();
    const LOD = rt.data.lod;
    if (LOD) LOD.begin();
    for (const c of rt.data.crowd || []) {
        if (c.fill >= fill) continue;
        if (c.s.r < HALL.near && LOD) {
            const lean = rt.data.ooh > 0 ? Math.sin(Math.min(1, rt.data.ooh) * Math.PI) * 0.1 : 0;
            _m.compose(_v.set(c.s.x, c.s.y + 0.32, c.s.z), q3(lean, 0, 0), _s.set(1, 0.74, 1)); _s.set(1, 1, 1);
            LOD.add(c, c.colors, _m);
            continue;
        }
        const R = rigs[c.look] || rigs.man;
        if (!R) continue;
        const lean = rt.data.ooh > 0 ? Math.sin(Math.min(1, rt.data.ooh) * Math.PI) * 0.12 : 0;
        _m.compose(_v.set(c.s.x, c.s.y + 0.02, c.s.z), q3(0, 0, 0), _s);
        const i = R.add(c, c.colors);
        if (i < 0) continue;
        const clap = rt.data.ooh > 0 ? Math.sin((rt.t || 0) * 14 + c.i) * 0.25 : 0;
        R.pose(i, "Body", _m, q3(lean, 0, 0), _dp.set(0, 0, 0));
        R.pose(i, "Arm_L", _m, q3(-0.9 - clap, 0, 0.25)); R.pose(i, "Arm_R", _m, q3(-0.9 - clap, 0, -0.25));
        R.pose(i, "Leg_L", _m, q3(-1.5, 0, 0)); R.pose(i, "Leg_R", _m, q3(-1.5, 0, 0));
        if (R.parts._rest) R.pose(i, "_rest", _m);
    }
    for (const R of Object.values(rigs)) R.end();
    if (LOD) LOD.end();
}
defineInterior({
    id: ROOMS.keynote, name: "the Keynote Hall", short: "the keynote hall", emoji: "🎤", title: "🎤 THE KEYNOTE HALL", tagline: "one more thing · every two hours",
    model: "campus_hallkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#14171a", ceil: 5.5,
    bounds: { x0: -HALL.W / 2 + 0.35, x1: HALL.W / 2 - 0.35, z0: -HALL.D / 2 + 0.4, z1: HALL.D / 2 - 0.35 },
    cam: { dist: 7, height: 4.4, lookY: 0.8 },
    build(rt) { buildHall(rt); },
    tick(rt, dt) { tickHall(rt, dt); },
    dispose(rt) { for (const R of Object.values(rt.data.rigs || {})) R.dispose(); rt.data.rigs = {}; if (rt.data.lod) { rt.data.lod.dispose(); rt.data.lod = null; } },
});
export const roomsDebug = { SEATS, slideArt, STORE, ATR, CAF, HALL };
