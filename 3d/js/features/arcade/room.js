// features/arcade/room.js — 🕹️ THE ROOM: Dovid & Bubbe's on the interiors engine. A dark room with blacklight carpet and neon,
// built from boxes MERGED BY COLOUR (a few dozen draws for the whole room), every cabinet's screen a cell of ONE canvas atlas
// (one draw for all of them), the moving parts instanced (balls, plushies, prongs, bobkas, tickets).
//
//   back-left   ROLL-A-LATKE × 4 (lane 3: Yanky, 9, plays)        back-middle  KVETCH-A-CLAW × 2
//   back-right  NOTHING BUT NOSH × 2 (hoops 1: Mr. Feld)            back corner  four upright video cabinets (the house's)
//   right wall  BOP-A-BOBKA × 2 (Esti, 8, on the second) · Bubbe's TICKET MUNCHER · the FUN CARD machine by the door
//   left        Dovid's prize counter + the prize wall
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior } from "../interiors/engine.js";
import { canvasPlane, drawLines } from "../interiors/fx.js";
import { kit, cabinet, screenAtlas, txt } from "./kit.js";
import { Roller } from "./roller.js";
import { Hoops, hoopsShared } from "./hoops.js";
import { Claw, clawShared } from "./claw.js";
import { Bop, bopShared } from "./bop.js";
import { Hockey, hockeyShared } from "./hockey.js";
import { Racer } from "./racer.js";
import { Dance, danceShared } from "./dance.js";
import { HOCKEY } from "./rules2.js";
import { Stacker } from "./stacker.js";
import { Squirt, squirtShared } from "./squirt.js";
import { Pinball } from "./pinball.js";
import { PIN } from "./rules3.js";
import { Tickets } from "./tickets.js";
import { buildWall, WALL } from "./prizes.js";
import { NAME, VIDEO, STAFF, PLAYERS, GAMES } from "./data.js";
import { rng } from "./rules.js";
import { TRACK } from "../../score.js";

export const W = 15, ZBACK = -8.6, ZFRONT = 7.0, CEIL = 3.8;
export const DOOR = { x: 3.6, z: ZFRONT - 0.3 };
export const COUNTER = { x: -5.5, z0: 1.3, z1: 6.2 };
export const MUNCHER = { x: 6.75, z: 1.6 };
export const CARD = { x: 6.85, z: 4.6 };

function roomKit() {
    const g = new THREE.Group(); g.name = "ArcadeRoomKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(DOOR.x, 0, DOOR.z); d.rotation.y = Math.PI; g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(DOOR.x, 0, DOOR.z - 2.0); g.add(l);
    return g;
}
models.arcade_roomkit = models.arcade_roomkit || roomKit();

/** The blacklight carpet: neon squiggles + stars on near-black purple (one small canvas, repeated). */
function carpet(rt) {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d"), R = rng(1987);
    g.fillStyle = "#17102E"; g.fillRect(0, 0, 256, 256);
    const cols = ["#FF4F9A", "#6FE3FF", "#FFE14F", "#7CFF6B", "#B388FF"];
    for (let i = 0; i < 26; i++) {
        g.strokeStyle = g.fillStyle = cols[i % 5]; g.lineWidth = 3;
        const x = R() * 256, y = R() * 256;
        if (i % 4 === 0) { g.beginPath(); g.arc(x, y, 5 + R() * 6, 0, 7); g.stroke(); }
        else if (i % 4 === 1) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 2.513 - 1.57, r = 7; g[k ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
        else if (i % 4 === 2) { g.beginPath(); g.moveTo(x, y); for (let k = 1; k < 5; k++) g.lineTo(x + k * 6, y + (k % 2 ? -6 : 6)); g.stroke(); }
        else { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12, y + 4); g.lineTo(x + 3, y + 14); g.closePath(); g.stroke(); }
    }
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 6);
    return rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.1 }));
}

/** The ceiling: a planetarium's worth of glow-in-the-dark stars (it was a black hole over half of an upright phone). Its own light. */
function stars(rt) {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d"), R = rng(613), cols = ["#FF4F9A", "#6FE3FF", "#FFE14F", "#B388FF", "#ffffff"];
    g.fillStyle = "#21184a"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5; i++) { const x = 30 + R() * 196, y = 30 + R() * 196, r = 26 + R() * 30, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, i % 2 ? "rgba(120,70,190,.4)" : "rgba(60,90,190,.38)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 46; i++) { g.globalAlpha = 0.4 + R() * 0.5; g.fillStyle = cols[i % 5]; g.beginPath(); g.arc(8 + R() * 240, 8 + R() * 240, 0.7 + R() * 1.2, 0, 7); g.fill(); }
    for (let i = 0; i < 7; i++) { const x = 20 + R() * 216, y = 20 + R() * 216, r = 4 + R() * 4, a0 = R() * 6; g.globalAlpha = 0.85; g.fillStyle = cols[i % 4]; g.beginPath(); for (let k = 0; k < 10; k++) { const a = a0 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; g[k ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
    g.globalAlpha = 0.9; g.fillStyle = "#F2A65A"; g.beginPath(); g.arc(178, 74, 11, 0, 7); g.fill(); g.strokeStyle = "#FFE1B0"; g.lineWidth = 2.5; g.beginPath(); g.ellipse(178, 74, 20, 5, -0.4, 0, 7); g.stroke(); g.globalAlpha = 1;
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 4); t.anisotropy = 4;
    return rt.own(new THREE.MeshBasicMaterial({ map: t }));
}

/** V: the room's live parts (null when she's not in it). */
export const V = { rt: null, cabs: {}, list: [], atlas: null, tickets: null, wall: null, people: {}, build: null, tick: null, dispose: null };

function build(rt) {
    V.rt = rt; V.cabs = {}; V.list = [];
    rt.lulu.obj.rotation.y = Math.PI;
    if (ctx.G) ctx.G.hint = null;
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: ZBACK + 0.35, z1: ZFRONT - 0.3 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), on: true });
    const K = kit(rt);
    // ── the shell ──
    const fl = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W, ZFRONT - ZBACK)), carpet(rt)); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.001, (ZFRONT + ZBACK) / 2); fl.receiveShadow = true; fl.name = "arcade_carpet"; rt.add(fl);
    const WALLC = "#2E1F4F", CEILC = "#1E1634";
    K.box(0.2, CEIL, ZFRONT - ZBACK, WALLC, -W / 2, CEIL / 2, (ZFRONT + ZBACK) / 2);
    K.box(0.2, CEIL, ZFRONT - ZBACK, WALLC, W / 2, CEIL / 2, (ZFRONT + ZBACK) / 2);
    K.box(W, CEIL, 0.2, WALLC, 0, CEIL / 2, ZBACK);
    K.box(DOOR.x - 0.7 + W / 2, CEIL, 0.2, WALLC, (-W / 2 + DOOR.x - 0.7) / 2, CEIL / 2, ZFRONT);
    K.box(W / 2 - DOOR.x - 0.7, CEIL, 0.2, WALLC, (DOOR.x + 0.7 + W / 2) / 2, CEIL / 2, ZFRONT);
    K.box(1.4, CEIL - 2.4, 0.2, WALLC, DOOR.x, (CEIL + 2.4) / 2, ZFRONT);
    K.box(W, 0.1, ZFRONT - ZBACK, CEILC, 0, CEIL + 0.05, (ZFRONT + ZBACK) / 2);
    { const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W, ZFRONT - ZBACK)), stars(rt)); m.rotation.x = Math.PI / 2; m.position.set(0, CEIL - 0.002, (ZFRONT + ZBACK) / 2); m.name = "arcade_stars"; rt.add(m); }
    // the neon: two strips round the walls, the ceiling's light bars
    for (const [y, c] of [[2.95, "#FF4F9A"], [2.8, "#6FE3FF"]]) {
        for (const s of [-1, 1]) K.box(0.04, 0.05, ZFRONT - ZBACK - 0.6, c, s * (W / 2 - 0.12), y, (ZFRONT + ZBACK) / 2, { emissive: true });
        K.box(W - 0.6, 0.05, 0.04, c, 0, y, ZBACK + 0.12, { emissive: true });
    }
    for (let z = 5; z > ZBACK + 1; z -= 3.2) for (const x of [-3.5, 0, 3.5]) K.box(1.2, 0.03, 0.18, (Math.round(z) + x) % 2 ? "#B388FF" : "#6FE3FF", x, CEIL - 0.01, z, { emissive: true });
    col("front1", -W, DOOR.x - 0.7, ZFRONT - 0.15, ZFRONT + 1); col("front2", DOOR.x + 0.7, W, ZFRONT - 0.15, ZFRONT + 1);
    // ── the screens (one atlas) + the shared moving parts ──
    const atlas = V.atlas = screenAtlas(rt, { cols: 4, rows: 6, cw: 256, ch: 160, fps: 8 });
    const ballG = rt.own(new THREE.SphereGeometry(0.055, 14, 10));
    const S3 = () => ({ M4: new THREE.Matrix4(), Q: new THREE.Quaternion(), P3: new THREE.Vector3(), S3: new THREE.Vector3(), AX: new THREE.Vector3(1, 0, 0) });
    const rollShared = Object.assign(S3(), { balls: new THREE.InstancedMesh(ballG, rt.own(new THREE.MeshStandardMaterial({ color: "#F4F1E8", roughness: 0.35 })), 4 * 9), boards: [] });
    rollShared.balls.frustumCulled = false; rollShared.balls.name = "arcade_rollballs"; rt.add(rollShared.balls);
    const hb = rt.own(new THREE.SphereGeometry(0.1, 14, 10));
    const hoopShared = Object.assign(S3(), hoopsShared(rt), { balls: new THREE.InstancedMesh(hb, rt.own(new THREE.MeshStandardMaterial({ color: "#F57C00", roughness: 0.6 })), 2 * 4) });
    hoopShared.balls.frustumCulled = false; hoopShared.balls.name = "arcade_hoopballs"; rt.add(hoopShared.balls);
    const clawS = Object.assign(clawShared(rt, 2), { dayKey: dayKey() });
    const bopS = bopShared(rt, 2);
    // ── the machines ──
    for (let k = 0; k < 4; k++) { const c = cabinet("roller" + k, -6.3 + k * 0.9, -4.3, 0, { game: "roller" }); const m = new Roller(rt, c, K, atlas, k, rollShared); add(c, m); col(c.id, c.x - 0.46, c.x + 0.46, -7.6, -4.3); }
    { const bm = mergeBoards(rollShared.boards); if (bm) { const b = new THREE.Mesh(rt.own(bm), rollShared.boardMat); b.name = "arcade_ringboards"; rt.add(b); } }
    for (let k = 0; k < 2; k++) { const c = cabinet("claw" + k, -2.2 + k * 1.25, -6.8, 0, { game: "claw" }); const m = new Claw(rt, c, K, atlas, k, clawS); add(c, m); col(c.id, c.x - 0.52, c.x + 0.52, -8.0, -6.8); }
    for (let k = 0; k < 2; k++) { const c = cabinet("hoops" + k, 0.45 + k * 1.45, -5.6, 0, { game: "hoops" }); const m = new Hoops(rt, c, K, atlas, k, hoopShared); add(c, m); col(c.id, c.x - 0.7, c.x + 0.7, -8.25, -5.6); }
    for (let k = 0; k < 2; k++) { const c = cabinet("bop" + k, 6.45, -4.3 + k * 1.6, -Math.PI / 2, { game: "bop" }); const m = new Bop(rt, c, K, atlas, k, bopS); add(c, m); col(c.id, 6.4, W / 2, c.z - 0.62, c.z + 0.62); }
    // ── stage 2: the two-player machines in the middle of the room ──
    { const c = cabinet("hockey0", -1.2, 0.6, 0, { game: "hockey" }); const m = new Hockey(rt, c, K, atlas, 0, hockeyShared(rt, 1)); add(c, m); col(c.id, c.x - 0.66, c.x + 0.66, c.z - HOCKEY.l - 0.14, c.z + HOCKEY.l + 0.14); }
    // (the kart cabinet against the left wall, its screen on the wall; the dance pads by the front wall, their screen facing in)
    const colL = (id, c, lx0, lx1, lz0, lz1) => { const a = c.w(lx0, 0, lz0), b = c.w(lx1, 0, lz1); col(id, a.x, b.x, a.z, b.z); };
    { const c = cabinet("race0", -6.25, -1.45, Math.PI / 2, { game: "race" }); const m = new Racer(rt, c, K, atlas, 0, {}); add(c, m); colL(c.id + "screen", c, -1.0, 1.0, -1.2, -0.62); colL(c.id + "seats", c, -0.72, 0.72, -0.3, 0.05); }
    { const c = cabinet("dance0", -1.0, 5.55, Math.PI, { game: "dance" }); const m = new Dance(rt, c, K, atlas, 0, danceShared(rt, 1)); add(c, m); colL(c.id, c, -1.2, 1.2, -1.55, -1.0); }
    // ── stage 3: the tower on the right wall, the seltzer race by the front wall, the pinball table in the middle ──
    { const c = cabinet("stacker0", 6.85, -0.75, -Math.PI / 2, { game: "stacker" }); const m = new Stacker(rt, c, K, atlas, 0, {}); add(c, m); colL(c.id, c, -0.47, 0.47, -0.7, 0.2); }
    { const c = cabinet("squirt0", 1.6, 6.15, Math.PI, { game: "squirt" }); const m = new Squirt(rt, c, K, atlas, 0, squirtShared(rt, 1)); add(c, m); colL(c.id, c, -1.4, 1.4, -0.85, 0.12); }
    { const c = cabinet("pinball0", 3.9, 2.0, 0, { game: "pinball" }); const m = new Pinball(rt, c, K, atlas, 0, {}); add(c, m); colL(c.id, c, -PIN.W - 0.08, PIN.W + 0.08, -PIN.L - 0.25, 0.02); }
    // the house's upright video cabinets (their attract screens + the kids glued to them)
    VIDEO.forEach((v, k) => {
        const c = cabinet(v.id, 3.35 + k * 0.92, -7.9, 0, { game: "video" });
        c.box(K, 0.78, 1.15, 0.7, "#151022", 0, 0.575, -0.1);
        c.box(K, 0.8, 0.1, 0.34, v.c, 0, 1.12, 0.12, { rx: -0.35 });                         // the control panel
        c.box(K, 0.78, 0.85, 0.5, "#151022", 0, 1.6, -0.2);
        c.box(K, 0.8, 0.26, 0.6, "#0B0818", 0, 2.17, -0.15);
        c.box(K, 0.82, 0.04, 0.04, v.c, 0, 2.31, 0.16, { emissive: true }); c.box(K, 0.82, 0.04, 0.04, v.c, 0, 2.03, 0.16, { emissive: true });
        for (const s of [-1, 1]) c.box(K, 0.03, 1.9, 0.03, v.c, s * 0.4, 1.2, 0.17, { emissive: true });
        const cell = atlas.cell((g, Wd, H, t) => drawVideo(g, Wd, H, t, v, k));
        atlas.quad(c, cell, 0.62, 0.46, 0, 1.62, 0.06, 0.22);
        add(c, { cab: c, video: v, tick() { } });
        col(c.id, c.x - 0.42, c.x + 0.42, -8.4, -7.6);
    });
    // ── the prize counter + the wall ──
    K.box(0.6, 1.0, COUNTER.z1 - COUNTER.z0, "#3B1E5C", COUNTER.x, 0.5, (COUNTER.z0 + COUNTER.z1) / 2);
    K.box(0.66, 0.05, COUNTER.z1 - COUNTER.z0 + 0.06, "#FFE14F", COUNTER.x, 1.02, (COUNTER.z0 + COUNTER.z1) / 2);
    K.box(0.62, 0.75, COUNTER.z1 - COUNTER.z0 - 0.3, "#CFE8F2", COUNTER.x + 0.01, 0.5, (COUNTER.z0 + COUNTER.z1) / 2, { glass: true });
    K.box(0.04, 0.04, COUNTER.z1 - COUNTER.z0, "#FF4F9A", COUNTER.x + 0.32, 0.95, (COUNTER.z0 + COUNTER.z1) / 2, { emissive: true });
    col("counter", -W, COUNTER.x + 0.32, COUNTER.z0 - 0.2, COUNTER.z1 + 0.2);
    V.wall = buildWall(rt, K);
    const prizesSign = canvasPlane(rt.set, 3.6, 0.7, (g, w, h) => { g.fillStyle = "#12091F"; g.fillRect(0, 0, w, h); txt(g, "★ PRIZES ★", w / 2, h / 2, Math.round(h * 0.62), "#FFE14F", { glow: 18 }); }, { px: 512 });
    prizesSign.mesh.position.set(-W / 2 + 0.12, 3.15, (COUNTER.z0 + COUNTER.z1) / 2); prizesSign.mesh.rotation.y = Math.PI / 2; rt.add(prizesSign.mesh);
    // the big sign on the back wall
    const big = canvasPlane(rt.set, 6.4, 0.9, (g, w, h) => { g.fillStyle = "#0F0820"; g.fillRect(0, 0, w, h); txt(g, NAME.toUpperCase(), w / 2, h / 2 + 2, Math.round(h * 0.58), "#FF4F9A", { glow: 22, maxW: w * 0.94 }); }, { px: 1024 });
    big.mesh.position.set(-2.6, 3.2, ZBACK + 0.12); rt.add(big.mesh);
    // ── the TICKET MUNCHER (Bubbe's counting machine) + the FUN CARD machine ──
    const mu = V.muncher = cabinet("muncher", MUNCHER.x, MUNCHER.z, -Math.PI / 2, { game: "muncher" });
    mu.box(K, 0.8, 1.05, 0.6, "#00695C", 0, 0.525, -0.3); mu.box(K, 0.82, 0.6, 0.5, "#004D40", 0, 1.35, -0.35);
    mu.box(K, 0.4, 0.08, 0.12, "#0B0B0B", 0, 1.08, 0.02); mu.box(K, 0.84, 0.04, 0.04, "#7CFF6B", 0, 1.68, -0.1, { emissive: true });
    mu.box(K, 0.2, 0.03, 0.1, "#FAFAFA", 0.25, 0.9, 0.02);                                      // the receipt slot
    V.muncherCell = atlas.cell((g, Wd, H, t) => drawMuncher(g, Wd, H, t));
    atlas.quad(mu, V.muncherCell, 0.66, 0.38, 0, 1.4, -0.09);
    col("muncher", MUNCHER.x - 0.05, W / 2, MUNCHER.z - 0.45, MUNCHER.z + 0.45);
    const cd = V.card = cabinet("card", CARD.x, CARD.z, -Math.PI / 2, { game: "card" });
    cd.box(K, 0.62, 1.5, 0.45, "#AD1457", 0, 0.75, -0.25); cd.box(K, 0.64, 0.04, 0.04, "#FFE14F", 0, 1.52, -0.02, { emissive: true });
    cd.box(K, 0.14, 0.02, 0.06, "#111", 0.12, 1.0, 0.0);
    V.cardCell = atlas.cell((g, Wd, H, t) => drawCard(g, Wd, H, t));
    atlas.quad(cd, V.cardCell, 0.48, 0.3, 0, 1.25, -0.02, 0.1);
    col("card", CARD.x - 0.05, W / 2, CARD.z - 0.35, CARD.z + 0.35);
    atlas.finish();
    // ── the lights: dim room light, two coloured pools (skipped on low quality) ──
    rt.pointLight("pink", "#FF4F9A", 5, 9, 1.6, true).position.set(-3.5, 2.8, -4.5);
    rt.pointLight("cyan", "#6FE3FF", 5, 9, 1.6, true).position.set(3.0, 2.8, -4.0);
    // ── the tickets (one instanced mesh for every strip in the room) ──
    V.tickets = new Tickets(rt);
    // ── the people: Dovid, Bubbe Raizy, the players ──
    rt.person("dovid", STAFF.dovid.key, { x: COUNTER.x - 0.85, z: 3.7, ry: Math.PI / 2 }, { name: STAFF.dovid.name, colors: STAFF.dovid.colors });
    rt.person("bubbe", STAFF.bubbe.key, { x: W / 2 - 0.55, z: MUNCHER.z + 1.0, ry: -Math.PI / 2 }, { name: STAFF.bubbe.name, colors: STAFF.bubbe.colors, pose: { sit: true }, stool: true, y: 0.12 });
    K.box(0.4, 0.5, 0.4, "#5D4037", W / 2 - 0.55, 0.25, MUNCHER.z + 1.0);
    col("bubbe", W / 2 - 0.8, W / 2, MUNCHER.z + 0.75, MUNCHER.z + 1.25);
    V.people = {};
    for (const pl of PLAYERS) {
        const c = V.cabs[pl.at];
        if (!c) continue;
        const s = c.cab.stand(c.cab.game === "video" ? 0.55 : c.cab.game === "bop" ? 0.5 : 0.62);
        const pr = rt.person(pl.id, pl.key, { x: s.x, z: s.z, ry: s.ry }, { name: pl.name, colors: pl.colors, faceLulu: false, post: playPose(c.cab.game) });
        V.people[pl.at] = pr;
    }
    const kitMeshes = K.finish();
    // (the jackpot's show recolours the whole room's neon — one material: the kit's unlit vertex colours × this colour)
    const neon = kitMeshes.find(m => m.name === "arcade_neon");
    rt.data.neon = neon ? neon.material.color : null;
    // 🎂 the party's table (index.js decides if there's a party today): a cake, balloons, a banner
    rt.data.partyKit = (x, z, P) => {
        const K2 = kit(rt, "arcade_party");
        K2.box(1.6, 0.72, 0.8, "#ECEFF1", x, 0.36, z).box(1.66, 0.04, 0.86, "#F48FB1", x, 0.74, z);
        K2.cyl(0.18, 0.18, 0.16, "#F8BBD0", x, 0.84, z, {}, 18).cyl(0.13, 0.13, 0.08, "#FFFFFF", x, 0.96, z, {}, 18);
        for (let i = 0; i < P.age; i++) { const a = i / P.age * Math.PI * 2; K2.box(0.012, 0.07, 0.012, "#FFE14F", x + Math.cos(a) * 0.08, 1.04, z + Math.sin(a) * 0.08); K2.box(0.016, 0.02, 0.016, "#FF9800", x + Math.cos(a) * 0.08, 1.085, z + Math.sin(a) * 0.08, { emissive: true }); }
        ["#E91E63", "#FFC107", "#03A9F4", "#7CFF6B"].forEach((c, i) => { K2.cyl(0.13, 0.13, 0.3, c, x - 0.6 + i * 0.4, 2.0 + (i % 2) * 0.18, z - 0.5, {}, 12); K2.box(0.006, 1.1, 0.006, "#FFFFFF", x - 0.6 + i * 0.4, 1.3 + (i % 2) * 0.18, z - 0.5); });
        K2.finish();
        const ban = canvasPlane(rt.set, 1.8, 0.4, (g, w, h) => { g.fillStyle = "#FFF59D"; g.fillRect(0, 0, w, h); txt(g, `HAPPY ${P.age}TH, ${P.name.toUpperCase()}!`, w / 2, h / 2, Math.round(h * 0.5), "#C2185B", { maxW: w * 0.94 }); }, { px: 512 });
        ban.mesh.position.set(x, 2.45, z - 0.55); rt.add(ban.mesh);
    };
    rt.def.ceil = CEIL - 0.15;
}
function add(c, m) { m.cab = m.cab || c; V.cabs[c.id] = m; V.list.push(m); }
function mergeBoards(list) {
    if (!list.length) return null;
    const g = mergeGeometries(list.map(x => x.index ? x.toNonIndexed() : x), false);
    for (const x of list) x.dispose();
    return g;
}
/** A player at a machine: arms forward on the controls, a little bounce. */
function playPose(game) {
    return (p, dt, t) => {
        const L = p.limbs || {};
        const k = game === "video" ? Math.sin(t * 13) * 0.08 : Math.sin(t * 2.2) * 0.12;
        if (L.Arm_R) L.Arm_R.rotation.x = -1.15 + k;
        if (L.Arm_L) L.Arm_L.rotation.x = -1.15 - k;
    };
}
export function dayKey() { const d = ctx.worldDate ? ctx.worldDate() : new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }

// ── the screens nobody plays on ──
function drawVideo(g, Wd, H, t, v, k) {
    g.fillStyle = "#000"; g.fillRect(0, 0, Wd, H);
    const ph = (t + k * 1.7) % 10;
    if (v.art === "space") {
        for (let i = 0; i < 30; i++) { g.fillStyle = "#fff"; g.fillRect((i * 37) % Wd, (i * 53 + t * 40) % H, 2, 2); }
        for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { g.fillStyle = ["#7C4DFF", "#FF4F9A", "#7CFF6B"][r]; const x = 30 + c * 34 + Math.sin(t * 2) * 14, y = 24 + r * 22; g.beginPath(); g.ellipse(x, y, 11, 6, 0, 0, 7); g.fill(); g.fillStyle = "#FF9F1C"; g.fillRect(x + 8, y - 2, 5, 4); }
        g.fillStyle = "#6FE3FF"; const sx = Wd / 2 + Math.sin(t * 1.3) * 80; g.beginPath(); g.moveTo(sx, H - 28); g.lineTo(sx - 12, H - 10); g.lineTo(sx + 12, H - 10); g.fill();
        g.fillStyle = "#FFE14F"; g.fillRect(sx - 1, H - 40 - ((t * 200) % 90), 2, 8);
    } else if (v.art === "maze") {
        g.strokeStyle = "#2962FF"; g.lineWidth = 4;
        for (let i = 0; i < 4; i++) { g.strokeRect(14 + i * 14, 12 + i * 12, Wd - 28 - i * 28, H - 24 - i * 24); }
        for (let i = 0; i < 14; i++) { g.fillStyle = "#FFE0B2"; g.fillRect(30 + i * 14, H / 2 - 1, 3, 3); }
        const px = 30 + ((t * 60) % (Wd - 60)), open = Math.abs(Math.sin(t * 10)) * 0.7;
        g.fillStyle = "#FFD600"; g.beginPath(); g.moveTo(px, H / 2); g.arc(px, H / 2, 11, open, Math.PI * 2 - open); g.fill();
        g.fillStyle = "#E1A84A"; g.beginPath(); g.ellipse(px - 40, H / 2, 10, 7, 0, 0, 7); g.fill();     // (a knish chasing it)
    } else if (v.art === "fight") {
        g.fillStyle = "#3E2723"; g.fillRect(0, H - 30, Wd, 30);
        for (const [x, c, d] of [[Wd * 0.33 + Math.sin(t * 3) * 10, "#FF1744", 1], [Wd * 0.66 - Math.sin(t * 3) * 10, "#2979FF", -1]]) { g.fillStyle = c; g.fillRect(x - 10, H - 80, 20, 50); g.beginPath(); g.arc(x, H - 90, 11, 0, 7); g.fill(); g.fillRect(x + d * 10, H - 70 + Math.sin(t * 9) * 5, d * 16, 6); }
        txt(g, Math.floor(t * 1.5) % 2 ? "\u201cOY!\u201d" : "\u201cNU?!\u201d", Wd / 2, 26, 26, "#FFE14F");
        g.fillStyle = "#7CFF6B"; g.fillRect(12, 8, 70 - (ph * 4), 6); g.fillRect(Wd - 82 + ph * 4, 8, 70 - ph * 4, 6);
    } else {
        g.fillStyle = "#D84315"; for (let i = 0; i < 4; i++) g.fillRect(10, 30 + i * 32, Wd - 20, 5);
        g.fillStyle = "#FFB300"; for (let i = 0; i < 4; i++) g.fillRect(Wd - 40 - (i % 2) * (Wd - 70), 30 + i * 32 - 22, 5, 22);
        const kx = 20 + ((t * 50) % (Wd - 40)); g.fillStyle = "#E1A84A"; g.beginPath(); g.ellipse(kx, 30 + 32 * 2 - 8, 10, 7, 0, 0, 7); g.fill();
        g.fillStyle = "#FF4F9A"; g.fillRect(30, H - 34, 10, 18);
    }
    if (ph < 1.4) { g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, 0, Wd, H); txt(g, v.name, Wd / 2, H / 2, 26, v.c, { glow: 10, maxW: Wd - 20 }); }
}
function drawMuncher(g, Wd, H, t) {
    g.fillStyle = "#001A14"; g.fillRect(0, 0, Wd, H);
    const M = V.munch;
    if (M) { txt(g, Math.floor(M.shown).toLocaleString("en-US"), Wd / 2, H / 2 - 6, 70, "#7CFF6B", { glow: 14 }); txt(g, "TICKETS", Wd / 2, H - 22, 22, "#B9F6CA"); return true; }
    txt(g, "TICKET", Wd / 2, H / 2 - 30, 34, "#7CFF6B", { glow: 12 }); txt(g, "MUNCHER", Wd / 2, H / 2 + 6, 34, "#7CFF6B", { glow: 12 });
    if (Math.floor(t * 1.5) % 2) txt(g, "FEED ME", Wd / 2, H - 24, 22, "#FFFFFF");
    return true;
}
function drawCard(g, Wd, H, t) {
    const grd = g.createLinearGradient(0, 0, Wd, H); grd.addColorStop(0, "#AD1457"); grd.addColorStop(1, "#4A148C");
    g.fillStyle = grd; g.fillRect(0, 0, Wd, H);
    g.fillStyle = "#FFE14F"; g.save(); g.translate(Wd / 2, H / 2 - 12); g.rotate(Math.sin(t * 1.5) * 0.15);
    g.fillRect(-60, -34, 120, 68); g.fillStyle = "#AD1457"; g.fillRect(-60, -18, 120, 12); g.restore();
    txt(g, "FUN CARD", Wd / 2, H - 22, 26, "#FFFFFF", { glow: 8 });
    return true;
}

function tick(rt, dt) {
    for (const m of V.list) { try { if (m.tick) m.tick(dt); } catch (e) { console.error("[arcade] machine", m.cab && m.cab.id, e); } }
    if (V.tickets) V.tickets.tick(dt, V.handAt);
    if (V.atlas) V.atlas.tick(dt);
    if (V.tick) V.tick(rt, dt);
}

export const ARCADE_DEF = defineInterior({
    id: "arcade", name: NAME, short: "Dovid & Bubbe's", emoji: "🕹️", title: "🕹️ DOVID & BUBBE'S", model: "arcade_roomkit",
    tagline: "", models: ["npcWoman", "npcMan", "npcKid", "luluPerson"], light: "indoor", ceil: CEIL - 0.15, music: TRACK.bowling,
    cam: { dist: 7.0, height: 4.4, lookY: 0.9, clampX: 4.5 }, walkSpeed: 3.4,
    build: r => { build(r); if (V.build) V.build(r); }, tick,
    beforeLeave: r => (V.beforeLeave ? V.beforeLeave(r) : null),
    dispose(r) { if (V.dispose) V.dispose(r); V.rt = null; V.list = []; V.cabs = {}; V.atlas = null; V.tickets = null; V.wall = null; V.munch = null; },
});
export { GAMES, WALL, drawLines };
