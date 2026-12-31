// features/coney/shore.js — the terminal, the boardwalk, the sand, the sea, the pier and the clock (ci/coney). Everything that
// stands still is merged into a handful of meshes (kit.js); what moves: the sea's ripples + foam, the clock's hands, the
// ship on the horizon, the lights after dark. Frame + sizes: layout.js.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { models } from "../../models.js";
import * as H from "../../hud.js";
import { Merger } from "../town/kit.js";
import { Parts, person, thin, mats, glow, nightK, Boards, tile, seeded } from "./kit.js";
import { WALK, SAND, SEA, PIER, STATION, ORIGIN, PLOTS, onSandLot, toWorld, toLocal } from "./layout.js";
import { C, addPiece, solid, farOff, here, winter, tier, hour, herLocal } from "./index.js";
import { SEA_SAY } from "./data.js";
import { garden } from "./garden.js";
import { Patches } from "../town/spill.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
export const SEATS = [];
const SEAT0 = 3900;
/** A seat at local (x, z) facing h (friends see her on it: a fixed id by its order). */
export function addSeat(x, z, h, o = {}) { const w = toWorld(x, z); SEATS.push(Object.assign({ x: w.x, z: w.z, rot: h, kind: "bench", id: SEAT0 + SEATS.length, seat: 0.05, label: "Sit and look at the sea" }, o)); }
export const S = { sea: null, foam: [], tex: [], M: null, B: null, hands: null, ship: null, said: {}, wetT: 0 };
const COATS = ["#5D4037", "#1A237E", "#B71C1C", "#37474F", "#33691E", "#6A1B9A", "#8D6E63", "#00695C"], HATS = ["#C62828", "#1565C0", "#F9A825", "#455A64", "#6A1B9A"];
const SUMMER = ["#FFFFFF", "#FFEB3B", "#4FC3F7", "#F48FB1", "#81C784", "#FF8A65"];
/** Someone who stays put, dressed for the season (long sleeves + skirts always; a coat + a hat in the cold). */
export function dressed(P, x, z, h, o = {}) { const n = o.seed || 1, w = winter(); person(P, x, z, h, Object.assign({ top: w ? COATS[n % COATS.length] : SUMMER[n % SUMMER.length], hat: w || n % 3 === 0 ? HATS[n % HATS.length] : null, skirt: n % 2 === 0, bottom: "#263238" }, o)); }

const inGap = (x, pad = 0) => WALK.steps.some(([a, b]) => x > a - pad && x < b + pad);
function wallLine(x0, z0, x1, z1, r = 0.5, tall = false) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / (r * 1.6))); for (let i = 0; i <= n; i++) solid(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, r, "wall", tall); }

function build(root) {
    const M = S.M = mats(), P = new Parts(), R = seeded(50), w = winter(), low = tier() === "low";
    const Bd = S.B = new Boards({
        coney: { lines: ["CONEY ISLAND"], bg: "#0D47A1", fg: "#FFFFFF" },
        last: { lines: ["LAST STOP", "every train ends up here eventually"], bg: "#111111", fg: ["#FCCC0A", "#FFFFFF"] },
        pier: { lines: ["THE PIER", "fishing · thinking · both"], bg: "#00695C", fg: ["#FFFFFF", "#FFECB3"], border: "#FFECB3" },
        beach: { lines: [w ? "THE BEACH IS OPEN" : "SWIM WHERE IT'S GUARDED", w ? "the water is a different matter" : "and only if you brought a towel"], bg: "#FFFFFF", fg: ["#C62828", "#0D47A1"], border: "#C62828" },
        gulls: { lines: ["DO NOT FEED THE GULLS", "they have already eaten your lunch"], bg: "#FDD835", fg: ["#111111", "#5D4037"], border: "#111111" },
        clock: { lines: ["MEET ME AT THE CLOCK"], bg: "#4E342E", fg: "#FFE082" },
        sea: { lines: ["↑ THE OCEAN", "(you can't miss it)"], bg: "#0277BD", fg: ["#FFFFFF", "#B3E5FC"] },
        surf: { lines: ["← THE BOARDWALK", "THE Q HOME →"], bg: "#1B5E20", fg: ["#FFFFFF", "#FFFFFF"] },
    });
    // (in pieces of 60 m: one triangle 2.4 km long loses its depth where the lens cuts it, and the pavement came up through the sand)
    const flat = (wd, d, x, z, y, mat, name) => { const g = new THREE.PlaneGeometry(wd, d, Math.ceil(wd / 60), Math.ceil(d / 60)); g.rotateX(-Math.PI / 2); g.translate(x, y, z); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; if (name) m.name = name; root.add(m); return m; };
    const std = (map, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map, roughness: 0.92 }, o));

    // ── the boards: planks laid in a herringbone, a straight run down each edge ──
    const planks = tile(256, 256, (g, W, HH) => {
        g.fillStyle = "#A9835C"; g.fillRect(0, 0, W, HH);
        const pw = 32, C4 = ["#B08B63", "#A07A54", "#B99670", "#94704C", "#AB8660"];
        for (const half of [0, 1]) { g.save(); g.beginPath(); g.rect(half * 128, 0, 128, HH); g.clip(); g.translate(half * 128, 0);
            for (let k = -6; k < 14; k++) { g.save(); g.translate(0, k * pw); g.transform(1, half ? -0.5 : 0.5, 0, 1, 0, half ? 64 : 0); g.fillStyle = C4[((k % 8) + 8 + half * 3) % 5]; g.fillRect(0, 0, 128, pw); g.fillStyle = "rgba(60,38,20,.55)"; g.fillRect(0, 0, 128, 2.5); g.fillStyle = "rgba(255,240,215,.12)"; g.fillRect(0, 3, 128, 2);
                for (const nx of [6, 120]) { g.fillStyle = "rgba(50,35,25,.7)"; g.fillRect(nx, 10, 2, 2); g.fillRect(nx, 21, 2, 2); } g.restore(); }
            g.restore(); }
    }, (WALK.x1 - WALK.x0) / 2.5, (WALK.z1 - WALK.z0) / 2.5);
    const edge = tile(128, 64, (g, W, HH) => { for (let k = 0; k < 4; k++) { g.fillStyle = ["#9C7752", "#A9835C", "#93704B", "#B08B63"][k]; g.fillRect(0, k * 16, W, 16); g.fillStyle = "rgba(60,38,20,.5)"; g.fillRect(0, k * 16, W, 1.5); g.fillRect((k * 37) % 128, k * 16, 1.5, 16); } }, 90, 1);
    const off = { polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -8 };
    // (the boards keep the warm glow of the bulbs over them after dark)
    const warm = map => ({ emissive: new THREE.Color("#FFB56B"), emissiveMap: map, emissiveIntensity: 0 });
    S.wood = [std(planks, Object.assign({}, off, warm(planks)))];
    const wx = (WALK.x0 + WALK.x1) / 2, wl = WALK.x1 - WALK.x0;
    flat(wl, WALK.z1 - WALK.z0, wx, WALK.mid, 0.075, S.wood[0], "Coney_boards_walk");
    const em = std(edge, Object.assign({}, off, { polygonOffsetFactor: -8, polygonOffsetUnits: -10 }));
    if (!low) { flat(wl, 1.2, wx, WALK.z0 + 0.6, 0.08, em); flat(wl, 1.2, wx, WALK.z1 - 0.6, 0.08, em); } else em.dispose();
    // the midway behind it: worn concrete with a warm tint, from Surf Ave's shops to the boards
    const paint = tile(256, 256, (g, W, HH) => { g.fillStyle = "#CDBFA6"; g.fillRect(0, 0, W, HH); for (let i = 0; i < 700; i++) { g.fillStyle = R() < 0.5 ? "rgba(255,250,235,.25)" : "rgba(95,75,55,.14)"; g.fillRect(R() * W, R() * HH, 2 + R() * 3, 2); } g.strokeStyle = "rgba(80,62,45,.28)"; g.lineWidth = 2; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); }, 60, 11);
    flat(STREET_W, WALK.z0 - 11, 50, (WALK.z0 + 11) / 2, 0.05, std(paint, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -4 }), "Coney_midway");

    // ── the sand, the wet sand, the sea ──
    const sand = tile(256, 256, (g, W, HH) => { g.fillStyle = w ? "#D9CBA8" : "#EAD9B0"; g.fillRect(0, 0, W, HH); for (let i = 0; i < 2200; i++) { const v = R(); g.fillStyle = v < 0.5 ? "rgba(170,140,95,.32)" : v < 0.8 ? "rgba(255,248,225,.45)" : "rgba(120,98,70,.28)"; g.fillRect(R() * W, R() * HH, 1 + R() * 2, 1 + R() * 1.5); }
        for (let i = 0; i < 26; i++) { g.strokeStyle = "rgba(150,122,82,.17)"; g.lineWidth = 2; const y = R() * HH; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W / 3, y + 8, W * 2 / 3, y - 8, W, y); g.stroke(); } }, 2400 / 13, 4.4);
    S.sand = [std(sand, { roughness: 1, emissive: new THREE.Color("#5A4128"), emissiveMap: sand, emissiveIntensity: 0 }), std(sand, { roughness: 0.55, color: "#B7A27A", emissive: new THREE.Color("#3A2A1A"), emissiveMap: sand, emissiveIntensity: 0 })];
    flat(2400, SAND.z1 - SAND.z0 + 1, 0, (SAND.z0 + SAND.z1) / 2, 0.04, S.sand[0], "Coney_sand");
    if (!low) flat(2400, 11, 0, SAND.z1 - 4.5, 0.05, S.sand[1]);
    const ripple = tile(256, 256, (g, W, HH) => { g.fillStyle = "#D2DEE4"; g.fillRect(0, 0, W, HH); for (let i = 0; i < 170; i++) { const x = R() * W, y = R() * HH, l = 10 + R() * 30; g.strokeStyle = R() < 0.5 ? "rgba(255,255,255,.55)" : "rgba(105,135,155,.38)"; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (R() - 0.5) * 7, x + l, y); g.stroke(); } }, 130, 50);
    const sg = new THREE.PlaneGeometry(4000, 1500, 60, 16); sg.rotateX(-Math.PI / 2); sg.translate(0, 0.06, SEA.z0 - 2 + 750);
    const n = sg.attributes.position.count, cols = new Float32Array(n * 3), c = new THREE.Color(), [a, b, d] = (w ? ["#7FA3A6", "#4C7487", "#33566E"] : ["#4FC0BE", "#1F78A8", "#1B5688"]).map(x => new THREE.Color(x));
    for (let i = 0; i < n; i++) { const dz = sg.attributes.position.getZ(i) - SEA.z0, u = Math.min(1, Math.max(0, dz / 110)), v = Math.min(1, Math.max(0, (dz - 110) / 600)); c.copy(a).lerp(b, u).lerp(d, v); cols.set([c.r, c.g, c.b], i * 3); }
    sg.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    S.sea = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: ripple, vertexColors: true, roughness: 0.24, metalness: 0.08, emissive: new THREE.Color("#000000"), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    S.sea.receiveShadow = true; S.sea.matrixAutoUpdate = false; S.sea.name = "Coney_sea"; root.add(S.sea);
    const foam = tile(256, 64, g => { for (let i = 0; i < 90; i++) { const x = R() * 256, y = 10 + R() * 44, l = 14 + R() * 40; g.strokeStyle = `rgba(255,255,255,${0.45 + R() * 0.5})`; g.lineWidth = 2 + R() * 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (R() - 0.5) * 12, x + l, y); g.stroke(); } }, 60, 1, true);
    S.foam = []; S.tex = [ripple, foam];
    for (let k = 0; k < (low ? 1 : 3); k++) { const m = flat(2400, 3 + k * 0.8, 0, SEA.z0 - 0.5 + k * 4.2, 0.076 + k * 0.003, new THREE.MeshBasicMaterial({ map: foam, transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 }), "Coney_foam"); m.matrixAutoUpdate = true; m.renderOrder = 2; S.foam.push(m); }

    // ── the rail on the sea side, its gaps (ramps to the sand), the benches facing out, bins, telescopes ──
    for (let x = WALK.x0; x < WALK.x1; x += 2.4) {
        const x2 = x + 2.4;
        if (inGap((x + x2) / 2, 1.1)) continue;
        P.box(0.12, 1.08, 0.12, x, 0.54, WALK.rail, "#C9D3D6"); P.box(2.4, 0.09, 0.11, x + 1.2, 1.06, WALK.rail, "#DCE4E6"); P.box(2.4, 0.05, 0.05, x + 1.2, 0.7, WALK.rail, "#B4C0C4"); P.box(2.4, 0.05, 0.05, x + 1.2, 0.36, WALK.rail, "#B4C0C4");
        for (const q of [0.6, 1.8]) solid(x + q, WALK.rail, 0.62, "rail");
    }
    for (const [g0, g1] of WALK.steps) for (let k = 0; k < 3; k++) P.box(g1 - g0, 0.02, 0.9, (g0 + g1) / 2, 0.085, WALK.z1 + 0.5 + k * 1.05, k % 2 ? "#A9835C" : "#977350", { look: "flat" });
    SEATS.length = 0; S.sit = []; S.lamps = [];
    let bi = 0;
    for (let x = WALK.x0 + 7; x < WALK.x1 - 5; x += 11.5) {
        if (inGap(x, 3)) continue;
        const z = 93.6; bi++;
        for (const q of [-0.92, 0, 0.92]) { P.box(0.09, 0.45, 0.5, x + q, 0.225, z, "#5E6B70"); P.box(0.09, 0.5, 0.09, x + q, 0.68, z - 0.27, "#5E6B70"); }
        for (let k = 0; k < 3; k++) P.box(2.1, 0.05, 0.13, x, 0.47, z - 0.15 + k * 0.17, "#8F6A47"); for (let k = 0; k < 2; k++) P.box(2.1, 0.14, 0.05, x, 0.68 + k * 0.2, z - 0.3, "#8F6A47");
        solid(x - 0.55, z - 0.15, 0.4, "bench"); solid(x + 0.55, z - 0.15, 0.4, "bench");
        if (bi % 4 === 2) { dressed(P, x - 0.45, z, 0, { sit: true, seed: bi * 3 + 1 }); S.sit.push({ x: x - 0.45, z }); addSeat(x + 0.5, z + 0.05, 0); }
        else { addSeat(x - 0.5, z + 0.05, 0); addSeat(x + 0.5, z + 0.05, 0); }
        if (bi % 3 === 0) { P.cyl(0.3, 0.26, 0.85, x + 2.6, 0.43, 93.9, "#2E5E4E", 9); P.cyl(0.33, 0.33, 0.07, x + 2.6, 0.88, 93.9, "#234A3D", 9); solid(x + 2.6, 93.9, 0.35, "bin"); }
    }
    // ── strings of bulbs: down Stillwell, and along the boards between tall poles ──
    const BULB = ["#FFE082", "#FF8A80", "#80D8FF", "#B9F6CA", "#FFE082"];
    const string = (x0, y0, z0, x1, y1, z1, sag, cnt) => { for (let i = 1; i < cnt; i++) { const u = i / cnt, y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * sag; P.sphere(0.085, x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * u, BULB[i % 5], { look: "bulb", seg: 5 }); }
        const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(u => new THREE.Vector3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * sag + 0.07, z0 + (z1 - z0) * u))), 8, 0.018, 3); P.add(g, "#37474F"); };
    const pole = (x, z, h, col = "#1565C0") => { thin(P.cyl(0.09, 0.13, h, x, h / 2, z, "#ECEFF1", 7)); P.sphere(0.2, x, h + 0.1, z, col, { seg: 7 }); S.lamps.push({ x: ORIGIN.x + x, y: h + 0.1, z: ORIGIN.z + z, r: 7, k: 0.42, glow: 0 }); solid(x, z, 0.2, "post"); };
    for (let z = 16; z <= 76; z += 12) { for (const s of [-1, 1]) pole(s * 6.2, z, 5.4, s > 0 ? "#C62828" : "#1565C0"); string(-6.2, 5.3, z, 6.2, 5.3, z, 0.7, low ? 8 : 14); }
    let px = null;
    for (let x = WALK.x0 + 4; x < WALK.x1; x += 20) { if (Math.abs(x) < 7) continue; pole(x, WALK.z0 + 0.5, 5.0, bi++ % 2 ? "#C62828" : "#F9A825"); if (px != null && x - px < 21) string(px, 4.9, WALK.z0 + 0.5, x, 4.9, WALK.z0 + 0.5, 0.8, low ? 8 : 16); px = x; }

    // ── the clock: everybody's meeting place ──
    const CX = 0, CZ = 88.5;
    P.cyl(0.75, 0.9, 0.35, CX, 0.17, CZ, "#6D4C41", 10); P.cyl(0.16, 0.24, 3.6, CX, 2.1, CZ, "#2E5E4E", 8); P.cyl(0.28, 0.28, 0.18, CX, 1.3, CZ, "#C9A227", 8, { look: "shiny" });
    P.box(1.36, 1.36, 1.36, CX, 4.55, CZ, "#2E5E4E"); P.cone(1.05, 0.7, CX, 5.58, CZ, "#C9A227", 4, "shiny"); P.sphere(0.14, CX, 6.0, CZ, "#C9A227", { look: "shiny" });
    Bd.add("clock", 2.3, 0.4, CX, 3.45, CZ + 0.3, 0); Bd.add("clock", 2.3, 0.4, CX, 3.45, CZ - 0.3, Math.PI); P.box(2.36, 0.46, 0.56, CX, 3.45, CZ, "#3E2723");
    solid(CX, CZ, 0.95, "clock");
    const hand = [];
    for (const [ry, dx, dz] of [[0, 0, 1], [Math.PI / 2, 1, 0], [Math.PI, 0, -1], [-Math.PI / 2, -1, 0]]) {
        const f = new THREE.CircleGeometry(0.58, 24); f.rotateY(ry); f.translate(CX + dx * 0.69, 4.55, CZ + dz * 0.69); P.add(f, "#FFF8E1", "bulb");
        for (let k = 0; k < 12; k++) { const an = k * Math.PI / 6, q = new THREE.PlaneGeometry(k % 3 ? 0.03 : 0.055, 0.1); q.translate(0, 0.49, 0); q.rotateZ(-an); q.rotateY(ry); q.translate(CX + dx * 0.7, 4.55, CZ + dz * 0.7); P.add(q, "#3E2723"); }
        for (const [k, L, W] of [[0, 0.3, 0.06], [1, 0.45, 0.04]]) hand.push({ k, ry, x: CX + dx * (0.71 + k * 0.005), z: CZ + dz * (0.71 + k * 0.005), L, W });
    }
    const hg = new THREE.PlaneGeometry(1, 1); hg.translate(0, 0.42, 0);
    S.hands = new THREE.InstancedMesh(hg, new THREE.MeshBasicMaterial({ color: "#1B1B1B" }), hand.length); S.hands.name = "Coney_hands"; S.hands.userData.list = hand; S.hands.frustumCulled = false; root.add(S.hands); farOff(S.hands, 0, 88, 40); S.clockAt = -1;

    // ── the pier: a deck out over the water, rails, lamps, a little shelter at the end with a bench ──
    const pw = PIER.x1 - PIER.x0, pcx = (PIER.x0 + PIER.x1) / 2, pl = PIER.z1 - PIER.z0;
    const pt = planks.clone(); pt.needsUpdate = true; pt.repeat.set(pw / 2.5, pl / 2.5);
    flat(pw, pl, pcx, PIER.z0 + pl / 2, 0.082, (S.wood[1] = std(pt, Object.assign({ polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -14 }, warm(pt)))), "Coney_pier");
    for (const s of [PIER.x0, PIER.x1]) { P.box(0.5, 0.5, pl, s, -0.05, PIER.z0 + pl / 2, "#6E543C"); for (let z = PIER.z0 + 3; z < PIER.z1; z += 2.4) { P.box(0.12, 1.08, 0.12, s, 0.54, z, "#8B6B4B"); P.box(0.12, 0.1, 2.4, s, 1.08, z + 1.2 > PIER.z1 ? PIER.z1 - 1.2 : z + 1.2, "#A07A54"); P.box(0.06, 0.06, 2.4, s, 0.62, z + 1.2 > PIER.z1 ? PIER.z1 - 1.2 : z + 1.2, "#8B6B4B"); } }
    P.box(pw, 0.1, 0.12, pcx, 1.08, PIER.z1, "#A07A54"); P.box(pw, 0.06, 0.06, pcx, 0.62, PIER.z1, "#8B6B4B"); for (let x = PIER.x0; x <= PIER.x1; x += 2.4) P.box(0.12, 1.08, 0.12, x, 0.54, PIER.z1, "#8B6B4B");
    wallLine(PIER.x0, PIER.z0 + 3, PIER.x0, PIER.z1, 0.55); wallLine(PIER.x1, PIER.z0 + 3, PIER.x1, PIER.z1, 0.55); wallLine(PIER.x0, PIER.z1, PIER.x1, PIER.z1, 0.55);
    for (let z = PIER.z0 + 16; z < PIER.z1; z += 26) for (const s of [PIER.x0 + 0.5, PIER.x1 - 0.5]) { P.cyl(0.05, 0.08, 3.6, s, 1.8, z, "#37474F", 6); P.sphere(0.2, s, 3.7, z, "#FFE9B0", { look: "bulb", seg: 7 }); S.lamps.push({ x: ORIGIN.x + s, y: 3.7, z: ORIGIN.z + z, px: ORIGIN.x + s + (s < pcx ? 1.6 : -1.6), r: 6, k: 0.5 }); solid(s, z, 0.16, "post"); }
    Bd.add("pier", 5.6, 1.3, pcx, 3.5, PIER.z0 + 1.0, Math.PI); Bd.add("pier", 5.6, 1.3, pcx, 3.5, PIER.z0 + 1.1, 0);
    for (const s of [-3.1, 3.1]) { P.box(0.2, 4.2, 0.2, pcx + s, 2.1, PIER.z0 + 1.05, "#ECEFF1"); solid(pcx + s, PIER.z0 + 1.05, 0.22, "post"); }
    for (const s of [-3.2, 3.2]) for (const q of [-2, 2]) { P.box(0.16, 2.9, 0.16, pcx + s, 1.45, 204 + q, "#ECEFF1"); solid(pcx + s, 204 + q, 0.2, "post"); }
    P.box(7.2, 0.16, 5, pcx, 2.98, 204, "#00695C"); P.cone(4.6, 1.3, pcx, 3.7, 204, "#00796B", 4);
    P.box(2.6, 0.08, 0.5, pcx, 0.47, 204, "#8F6A47"); P.box(2.6, 0.4, 0.06, pcx, 0.8, 203.76, "#8F6A47"); for (const q of [-1.1, 1.1]) P.box(0.1, 0.46, 0.44, pcx + q, 0.23, 204, "#5E6B70"); solid(pcx, 203.9, 0.5, "bench");
    addSeat(pcx - 0.6, 204.05, 0, { label: "Sit at the end of the pier" }); addSeat(pcx + 0.6, 204.05, 0, { label: "Sit at the end of the pier" });
    // fishermen along it (their rods lean out over the rail)
    for (const [z, s, seed] of [[176, 1, 4], [188, -1, 7], [193, 1, 10], [168, -1, 13]]) { const x = pcx + s * (pw / 2 - 0.85); dressed(P, x, z, s * Math.PI / 2, { seed, skirt: false, arms: "guitar" }); P.cyl(0.015, 0.03, 3.6, x + s * 1.9, 1.95, z, "#5D4037", 4, { rz: -s * 1.05 }); P.box(0.4, 0.32, 0.4, x - s * 0.2, 0.2, z + 0.9, "#1E88E5"); solid(x, z, 0.4, "person"); }

    // ── the beach: the lifeguard's chair, the board, a snow fence in winter / umbrellas in summer, people by the water ──
    for (const lx of [-20, 84, 215]) {
        for (const s of [-0.7, 0.7]) for (const q of [-0.7, 0.7]) P.box(0.12, 2.6, 0.12, lx + s, 1.3, 124 + q, "#F5F5F5", { rz: -s * 0.12 });
        P.box(1.5, 0.12, 1.3, lx, 2.35, 124, "#E53935"); P.box(1.5, 0.9, 0.1, lx, 2.85, 123.4, "#E53935"); for (let k = 0; k < 4; k++) P.box(1.2, 0.08, 0.08, lx, 0.45 + k * 0.5, 124.8, "#F5F5F5");
        solid(lx, 124, 1.0, "chair");
    }
    Bd.add("beach", 4.4, 1.1, 12, 2.3, 98.6, Math.PI); Bd.add("beach", 4.4, 1.1, 12, 2.3, 98.7, 0); for (const s of [-1.9, 1.9]) { P.box(0.14, 2.9, 0.14, 12 + s, 1.45, 98.65, "#ECEFF1"); solid(12 + s, 98.65, 0.2, "post"); }
    for (const gx of [-88, 128]) { Bd.add("gulls", 3.4, 0.85, gx, 1.9, 77.4, 0); Bd.add("gulls", 3.4, 0.85, gx, 1.9, 77.3, Math.PI); for (const s of [-1.5, 1.5]) P.box(0.1, 2.4, 0.06, gx + s, 1.2, 77.35, "#78909C"); solid(gx, 77.35, 0.5, "post"); }
    if (w) {
        for (const [x0, x1, z] of [[-200, -140, 112], [132, 147, 111], [56, 62, 112]]) for (let x = x0; x < x1; x += 0.42) P.box(0.09, 1.1 + ((x * 7 | 0) % 3) * 0.06, 0.03, x, 0.52, z + Math.sin(x * 0.4) * 0.5, "#B5483A", { rz: Math.sin(x * 3) * 0.06 });
        for (const [x, z, sd] of [[-34, 141, 3], [-32.8, 141.3, 6], [44, 143, 9], [128, 138, 12], [129, 138.4, 2], [-150, 140, 5]]) { dressed(P, x, z, 0.1, { seed: sd }); solid(x, z, 0.35, "person"); }
        // a snowman somebody made of sand
        for (const [r, y] of [[0.55, 0.45], [0.4, 1.15], [0.28, 1.68]]) P.sphere(r, 13, y, 116, "#E3D3A8", { seg: 9 }); P.cone(0.05, 0.3, 13, 1.68, 116.35, "#EF6C00", 5); P.cyl(0.26, 0.26, 0.05, 13, 1.9, 116, "#263238", 9); P.cyl(0.18, 0.18, 0.28, 13, 2.05, 116, "#263238", 9); P.box(0.6, 0.1, 0.55, 13, 1.42, 116, "#C62828"); solid(13, 116, 0.6, "sandman");
    } else {
        const UM = ["#E53935", "#1E88E5", "#FDD835", "#43A047", "#FFFFFF", "#8E24AA"]; let k = 0;
        for (const z of [108, 118, 130]) for (let x = -210; x < 235; x += 13) { const jx = x + R() * 5; if (Math.abs(jx + 60) < 10 || Math.abs(jx) < 5 || onSandLot(jx, z, 1.6) || [-20, 84, 215].some(q => Math.abs(jx - q) < 4)) continue; k++; P.cyl(0.04, 0.04, 2.3, jx, 1.15, z, "#ECEFF1", 4); P.cone(1.5, 0.5, jx, 2.3, z, UM[k % 6], 9); P.box(1.6, 0.02, 1.9, jx + 0.5, 0.06, z + 0.4, UM[(k + 2) % 6]); if (k % 2) dressed(P, jx + 0.4, z + 0.2, 0.2, { sit: true, y: -0.4, seed: k }); solid(jx, z, 0.4, "umbrella"); }
    }
    // the ends of the beach: a jetty of rocks each way (the way on is somebody else's beach)
    for (const s of [-1, 1]) { const x = s < 0 ? WALK.x0 - 6 : WALK.x1 + 6; for (let z = 78; z < 190; z += 1.5) { const g = new THREE.IcosahedronGeometry(0.9 + R() * 0.7, 0); g.rotateY(R() * 6); g.translate(x + (R() - 0.5) * 1.6, 0.35, z); P.add(g, R() < 0.5 ? "#7D7A74" : "#6B6963"); if (z < 153) solid(x, z, 1.2, "rock"); } }
    // out at sea: a light on a point, a buoy, a slow ship
    P.cyl(1.4, 2.0, 15, -330, 8, 420, "#F5F5F5", 9); P.cyl(1.7, 1.7, 2.2, -330, 16.4, 420, "#C62828", 9); P.sphere(1.0, -330, 16.6, 420, "#FFF3C4", { look: "bulb", seg: 7 }); P.cyl(26, 40, 5, -330, 0, 425, "#6F7A5F", 10);
    { const Sh = new Parts(), g = S.ship = new THREE.Group(); Sh.box(64, 7, 11, 0, 3, 0, "#8E2F2A"); Sh.box(64.2, 1.2, 11.2, 0, 6.6, 0, "#EDEDED"); Sh.box(9, 12, 10, -25, 12, 0, "#F5F5F5"); Sh.box(3, 6, 3, -26, 20, 0, "#0D47A1"); const cc = ["#E53935", "#1E88E5", "#43A047", "#FB8C00", "#8E24AA", "#90A4AE"]; for (let i = 0; i < 9; i++) for (let j = 0; j < 2 + (i * 5) % 3; j++) Sh.box(4.6, 2.5, 9.6, -16 + i * 5, 8.5 + j * 2.6, 0, cc[(i * 3 + j) % 6]); Sh.build(g, M); g.visible = !low; g.name = "Coney_ship"; g.position.set(0, 0, 780); g.traverse(o => { if (o.isMesh) o.castShadow = false; }); root.add(g); }

    // ── the signs down Stillwell ──
    for (const s of [-1, 1]) { P.box(0.12, 3.2, 0.12, 7.4 + s * 1.6, 1.6, 12.4, "#455A64"); } Bd.add("sea", 3.4, 0.85, 7.4, 2.7, 12.3, Math.PI); Bd.add("surf", 3.4, 0.85, 7.4, 2.7, 12.5, 0); solid(7.4, 12.4, 0.4, "post");

    // ── the terminal: brick + green steel, three great arches, the name, a Q standing up on the platform ──
    terminal(P, Bd, root);
    // the lots behind the booths: tables, trees, two carts, bulbs (garden.js) + the light those bulbs throw
    const light = new Patches(), up = (a, b, c) => { const g = new THREE.BufferGeometry(), s = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0; g.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...(s ? b : c), ...(s ? c : b)], 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); return g; };
    garden({ P, dressed, solid, addSeat, string, pole, w, low, light, triangle: up }); S.spill = light.build(root, { y: 0.1 });
    P.build(root, M, { cell: 60 }); Bd.build(root);
    if (ctx.coney.debug.sitters) ctx.coney.debug.sitters = S.sit;
    glow(M); hands();
    // (the horizon's far hills don't stand in the sea)
    const HZ = ctx.horizon; if (HZ && S.hz == null) { S.hz = HZ.on; HZ.on = false; if (HZ.mesh) HZ.mesh.visible = false; }
}
const STREET_W = 356;
function terminal(P, Bd, root) {
    const { x0, x1, z0, z1 } = STATION, w = x1 - x0, cz = (z0 + z1) / 2, F = z1, BR = "#A2543E", ST = "#2F5D50", CR = "#EAD9B8";
    P.box(w, 6.2, z1 - z0, 0, 3.1, cz, BR); P.box(w + 0.8, 0.5, z1 - z0 + 0.8, 0, 6.35, cz, CR); P.box(w + 0.2, 0.9, 0.3, 0, 0.45, F + 0.1, "#7A6E62");
    for (const x of [-45, -15, 15, 45]) { P.box(1.5, 6.6, 0.7, x, 3.3, F + 0.2, CR); P.box(1.8, 0.5, 0.9, x, 6.7, F + 0.2, CR); }
    // the arches: lit halls behind glass, green ribs; the middle one is the way in
    for (const ax of [-30, 0, 30]) {
        P.box(9.4, 3.2, 0.14, ax, 1.75, F + 0.05, ax ? "#31404A" : "#FFE6B0", { look: ax ? "shiny" : "bulb" });
        const half = new THREE.CircleGeometry(4.7, 20, 0, Math.PI); half.scale(1, 0.42, 1); half.translate(ax, 3.35, F + 0.13); P.add(half, ax ? "#3B4D59" : "#FFEFC7", ax ? "shiny" : "bulb");
        for (let k = -3; k <= 3; k++) P.box(0.12, 3.2, 0.16, ax + k * 1.45, 1.75, F + 0.14, ST);
        for (let k = 0; k < 9; k++) { const an = Math.PI * (k + 0.5) / 9; const g = new THREE.BoxGeometry(1.85, 0.3, 0.4); g.rotateZ(Math.atan2(Math.cos(an) * 2.05, -Math.sin(an) * 4.8)); g.translate(ax + Math.cos(an) * 4.8, 3.35 + Math.sin(an) * 2.05, F + 0.18); P.add(g, ST); }
        if (ax) for (const q of [-2.9, 0, 2.9]) { const po = q < 0 ? "#C62828" : q ? "#1565C0" : "#F9A825"; P.box(1.1, 1.5, 0.05, ax + q, 1.6, F + 0.24, "#FFF8E1"); P.box(0.9, 0.7, 0.06, ax + q, 1.85, F + 0.25, po); P.box(0.8, 0.1, 0.06, ax + q, 1.25, F + 0.25, "#5D4037"); }
    }
    // the open doors of the middle arch (dark mouths into the warm hall), a mat, brass handles
    for (const q of [-2.17, 0.72 - 1.45, 0.72, 2.17]) { P.box(1.25, 2.5, 0.12, q, 1.25, F + 0.22, "#5A4632"); P.box(1.0, 1.5, 0.13, q, 1.6, F + 0.24, "#FFDFA0", { look: "bulb" }); P.box(0.06, 0.3, 0.08, q + 0.45, 1.05, F + 0.32, "#C9A227", { look: "shiny" }); }
    P.box(6.4, 0.02, 1.6, 0, 0.09, F + 1.5, "#37474F", { look: "flat" });
    Bd.add("coney", 17, 2.0, 0, 7.75, F + 0.55, 0); P.box(17.5, 2.4, 0.4, 0, 7.75, F + 0.3, "#0A3578"); Bd.add("last", 8, 1.0, 0, 5.7, F + 0.62, 0); P.box(8.2, 1.15, 0.2, 0, 5.7, F + 0.5, "#111111");
    for (let k = -9; k <= 9; k++) for (const y of [6.65, 8.86]) P.sphere(0.1, k * 0.94, y, F + 0.6, k % 2 ? "#FFE082" : "#FF8A80", { look: "bulb", seg: 5 });
    // up top: the platform, its steel + glass roof in three humps, the train
    P.box(w - 4, 0.9, z1 - z0 - 8, 0, 7.0, cz - 2, "#8C867C");
    for (const hz of [-26, -38, -50]) { for (let k = 0; k < 7; k++) { const an = Math.PI * (k + 0.5) / 7; const g = new THREE.BoxGeometry(w - 6, 0.14, 2.8); g.rotateX(-(Math.PI / 2 - an)); g.translate(0, 11.8 + Math.sin(an) * 2.3, hz + Math.cos(an) * 5.8); P.add(g, k % 2 ? "#9FC3CC" : "#8BB3BE", "shiny"); } for (let x = -40; x <= 40; x += 10) for (const s of [-5.6, 5.6]) P.box(0.3, 4.6, 0.3, x, 9.6, hz + s, ST); }
    if (models.town_mw_train) { const m = new Merger(1e6); for (let k = 0; k < 4; k++) m.add(models.town_mw_train, new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition((k - 1.5) * 15.2, 7.45, -21.5), { Bullet: "#FCCC0A" }); const T = ctx.town && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T; const MM = T && T.mats; try { for (const mesh of m.build(MM || C.trainMats)) { mesh.matrixAutoUpdate = false; mesh.name = "Coney_train"; root.add(mesh); farOff(mesh, 0, -20, 95); } } catch (e) { console.warn("[coney] the train up top", e); } }
    wallLine(x0, F + 0.1, x1, F + 0.1, 0.7, true);
}
const _o = new THREE.Object3D(), _q = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1);
function hands() {
    const h = S.hands; if (!h) return;
    const t = hour(), min = Math.floor(t * 60);
    if (min === S.clockAt) return; S.clockAt = min;
    h.userData.list.forEach((q, i) => { const an = q.k ? (t % 1) * Math.PI * 2 : (t % 12) / 12 * Math.PI * 2; _o.position.set(q.x, 4.55, q.z); _o.rotation.set(0, q.ry, 0); _o.quaternion.multiply(_q.setFromAxisAngle(_z, -an)); _o.scale.set(q.W, q.L, 1); _o.updateMatrix(); h.setMatrixAt(i, _o.matrix); });
    h.instanceMatrix.needsUpdate = true;
}
function tick(dt, t, p) {
    const k = nightK();
    glow(S.M); if (S.spill) S.spill.userData.night(k); S.B.night(k); for (const m of S.sand) m.emissiveIntensity = k * 0.7; for (const m of S.wood) m.emissiveIntensity = k * 0.55;
    const [rip, fo] = S.tex; rip.offset.set((rip.offset.x + dt * 0.005) % 1, (rip.offset.y - dt * 0.006) % 1); fo.offset.x = (fo.offset.x + dt * 0.008) % 1;
    if (ctx.life && ctx.life.sea) { const q = (ctx.foot && ctx.foot.active && ctx.foot.pos) || ctx.car.pos, l = toLocal(q.x, q.z), e = toWorld(l.x, SEA.z0 + Math.sin(t * 0.5) * 1.9); ctx.life.sea(e.x, e.z, Math.max(0, -Math.cos(t * 0.5))); }      // (heard as the first strip runs up)
    S.foam.forEach((m, i) => { const a = t * 0.5 + i * 1.8; m.position.z = Math.sin(a) * 1.9; m.material.opacity = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(a + 1.2)); });
    // (the water carries the sky's own colour: gold at sunset, slate under cloud, near black at night)
    if (ctx.scene.fog) S.sea.material.emissive.copy(ctx.scene.fog.color).multiplyScalar(0.3);
    hands();
    // (the ship: one crossing in 20 minutes on the world's clock — the same ship for a friend beside her)
    const wt = (ctx.worldClock && ctx.worldClock.now ? ctx.worldClock.now() : Date.now()) / 1000; S.ship.position.x = 900 - ((wt / 1200) % 1) * 1800; S.ship.position.y = Math.sin(t * 0.3) * 0.25;
    if (p) water(p, dt);
}
/** The sea says no by itself: it's cold (winter) / she's in her clothes. She may paddle; a wave sends her back up the sand. */
function water(p, dt) {
    if (p.x > PIER.x0 && p.x < PIER.x1 && p.z < PIER.z1 + 1) return;
    if (ctx.yacht && ctx.yacht.aboard) return;          // (she's on a ship, not in the water: features/yacht)
    const in1 = p.z - SEA.z0;
    if (in1 < 0.6) { S.wetT = 0; S.wet = false; return; }
    const F = ctx.foot.debug && ctx.foot.debug.F; if (!F || !F.lulu || F.phase !== "walk") return;
    if (!S.wet) { S.wet = true; if (ctx.time - (S.said.wet || -99) > 14) { S.said.wet = ctx.time; ctx.foot.say(F.lulu.obj, pick(winter() ? SEA_SAY.cold : SEA_SAY.warm), 2.4); } }
    if (in1 > 3.2) { const w = toWorld(p.x, SEA.z0 + 3.2); F.pos.z += (w.z - F.pos.z) * Math.min(1, dt * 9); if (F.vel) F.vel.z = Math.min(0, F.vel.z); if (ctx.time - (S.said.far || -99) > 14) { S.said.far = ctx.time; ctx.foot.say(F.lulu.obj, pick(SEA_SAY.far), 2.4); } }
}
addPiece("shore", root => { build(root); return { tick, dispose() { SEATS.length = 0; if (S.hz != null && ctx.horizon) ctx.horizon.on = S.hz; S.hz = null; S.lamps = null; Object.assign(S, { sea: null, foam: [], tex: [], M: null, B: null, hands: null, ship: null, sand: null, wood: null }); } }; });
/** For other feet than hers (her pet's): on top of the boards, inside the pier's rails, and not out onto the sea. */
function petGround(x, z) {
    if (!here()) return undefined; const l = toLocal(x, z), a = l.x, b = l.z; if (b < WALK.z0 || b > PIER.z1 + 60) return undefined;
    if (a > PIER.x0 - 0.45 && a < PIER.x1 + 0.45 && b > PIER.z0 + 2.6 && b < PIER.z1 + 0.45) return a > PIER.x0 + 0.45 && a < PIER.x1 - 0.45 && b < PIER.z1 - 0.45 ? 0.08 : null;
    if (b > SEA.z0 + 1.2) return null;
    return (b < WALK.z1 && a > WALK.x0 && a < WALK.x1) || (b < PIER.z1 && a > PIER.x0 && a < PIER.x1) ? 0.08 : undefined;
}
on("boot", () => {
    if (ctx.foot && ctx.foot.addFloor) ctx.foot.addFloor(() => 0, { stand: petGround });
    if (ctx.atmos && ctx.atmos.addLamps) ctx.atmos.addLamps(() => (here() ? S.lamps : null));      // (pools of warm light under the strings + the pier's lamps)
    if (ctx.useit && ctx.useit.seats) ctx.useit.seats(() => (here() ? SEATS : []));
    const b = ctx.foot && ctx.foot.bounds; if (!b) return;
    if (b.slow) b.slow.push(() => (S.wet && here() ? 0.6 : 1));
    if (b.free) b.free.push((x, z) => { if (!here()) return false; const l = toLocal(x, z); return l.z > 6 && l.x > WALK.x0 - 8 && l.x < WALK.x1 + 8; });
});
ctx.coney.debug.shore = { S, SEATS };
