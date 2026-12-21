// features/wallst/penthouse.js — 🏙️ THE CHUTZPAH TOWER PENTHOUSE (roadmap 77 C, ci/highlife's landing 6): the top of the fund
// tower on Gelt Street as a ROOM — floor-to-ceiling glass on two sides (the skyline drawn by the hour: day, dusk, night with
// the towers' red beacons blinking), a terrace past a sliding glass wall (planters, two loungers, a brass telescope that
// turns), a white L-sofa, a dining table for eight, a grand piano nobody plays, a fireplace that flickers, a small bar.
// Box-built + baked like the Grill (a few draws). The business is ci/highlife's (who lives here, the board, the bills, the
// after-party) through `addRoomHook("penthouse", fn)` + the named spots below; the street door is on the fund tower's lot
// (street.js) and Ruben the doorman asks `gate("penthouseDoor")` before the elevator. A home, not a business: not shared
// (her own room), open on Shabbos like any home. Cartoon; parody names; nothing sexual.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { defineInterior } from "../interiors/engine.js";
import { drawLines } from "../interiors/fx.js";
import { kit, shell, sign, redraw } from "./kit.js";
import { ROOMS, NAMES } from "./data.js";
import { runHooks, SPOTS } from "./hooks.js";

ROOMS.penthouse = "wallstPenthouse"; NAMES.penthouse = "the Chutzpah Tower penthouse";
export const PH = { W: 16, D: 12, H: 4.2, glassZ: 2.5 };
kit("wallst_penthousekit", PH.D);
const TABLE = { x: 3.6, z: -3.0 };
SPOTS.penthouse = {
    door: { x: 0, z: -PH.D / 2 + 0.6 }, sofa: { x: -2.6, z: -0.4 }, view: { x: 5.6, z: -0.2 }, terrace: { x: 2.0, z: 4.2 }, scope: { x: 5.4, z: 4.6 },
    phone: { x: -6.6, z: -4.4 }, bar: { x: -6.4, z: -1.6 }, piano: { x: -5.2, z: 3.6 }, table: TABLE, housekeeper: { x: 1.2, z: -4.2, ry: Math.PI * 0.9 },
    // the party's base (ci/highlife: guests stand round this point, room-local)
    party: { x: 0.4, z: 0.6 },
};
/** The skyline (day → dusk → night): towers in three rows, lit windows by night, the bridge, the water. */
const TOWERS = (() => { const out = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let row = 0; row < 3; row++) for (let x = -0.02; x < 1.02;) { const w = 0.03 + r() * 0.05; out.push({ row, x, w, h: (0.25 + r() * 0.45) * (1 - row * 0.18), seed: r() }); x += w + 0.004 + r() * 0.01; } return out; })();
export function skyline(g, w, h, phase = "day", { bridge = true } = {}) {
    const sky = { day: ["#8ecdf2", "#d7eef9"], dusk: ["#3b2c5f", "#f08a4b"], night: ["#060b1f", "#1a2348"] }[phase];
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (phase === "dusk") { g.fillStyle = "rgba(255,200,120,.8)"; g.beginPath(); g.arc(w * 0.78, h * 0.62, h * 0.07, 0, 7); g.fill(); }
    if (phase === "night") { g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) g.fillRect((i * 97 % 100) / 100 * w, (i * 37 % 40) / 100 * h, 2, 2); }
    const base = h * 0.86;
    for (const T of TOWERS) {
        const shade = [["#5c7d99", "#9fb6c9", "#c4d3df"], ["#4a4f6a", "#6d6a8a", "#8e86a6"], ["#10162b", "#1a2140", "#252d52"]][phase === "day" ? 0 : phase === "dusk" ? 1 : 2][2 - T.row];
        const x0 = T.x * w, tw = T.w * w, th = T.h * h;
        g.fillStyle = shade; g.fillRect(x0, base - th, tw, th);
        if (T.seed > 0.7) { g.fillRect(x0 + tw * 0.4, base - th - h * 0.05, tw * 0.2, h * 0.05); }
        if (T.row === 2 || phase !== "day") {
            g.fillStyle = phase === "night" ? "rgba(255,214,120,.85)" : phase === "dusk" ? "rgba(255,200,140,.55)" : "rgba(255,255,255,.35)";
            for (let y = base - th + 6; y < base - 4; y += 9) for (let x = x0 + 3; x < x0 + tw - 3; x += 7) if (((x * 13 + y * 7 + T.seed * 999) | 0) % 5 < (phase === "night" ? 2 : 3)) g.fillRect(x, y, 3, 4);
        }
    }
    // the water + the bridge (our own: two stone towers, cables)
    g.fillStyle = phase === "night" ? "#0b1530" : phase === "dusk" ? "#6b4a6e" : "#5d8fb3"; g.fillRect(0, base, w, h - base);
    if (bridge) {
        g.strokeStyle = phase === "night" ? "#ffe082" : "#455a64"; g.lineWidth = 2;
        const bx0 = w * 0.08, bx1 = w * 0.46, by = base + (h - base) * 0.3;
        g.beginPath(); g.moveTo(bx0, by); g.lineTo(bx1, by); g.stroke();
        for (const tx of [w * 0.17, w * 0.37]) { g.fillStyle = phase === "night" ? "#2a3350" : "#78909c"; g.fillRect(tx - 4, by - h * 0.16, 8, h * 0.16); g.beginPath(); g.moveTo(tx, by - h * 0.16); g.quadraticCurveTo((w * 0.27), by - h * 0.02, w * 0.37 === tx ? bx1 : bx0, by); g.stroke(); }
    }
}
/** (tests) force.phase = "day" | "dusk" | "night" */
export const PHF = { phase: null };
const phaseNow = () => { if (PHF.phase) return PHF.phase; const n = (ctx.atmos && ctx.atmos.night) || 0; return n > 0.65 ? "night" : n > 0.2 ? "dusk" : "day"; };

function buildPenthouse(rt) {
    const { W, D, H, glassZ } = PH, S = shell(rt, { W, D, H, floor: ["#efe9df", "#e2d9cc"], wall: "#f4f1ec", side: "#ece7df", front: "#d7ccc8", frontGlass: false, shine: true, strips: false, tileM: 2 });
    const P = phaseNow(); rt.data.phase = P;
    // ── the views: the back wall past the terrace + the right wall's floor-to-ceiling glass (the skyline, drawn by the hour)
    rt.data.views = [
        sign(rt, W - 0.3, H - 0.1, 0, H / 2, D / 2 - 0.05, Math.PI, (g, w, h) => skyline(g, w, h, P), false, 1024),
        sign(rt, glassZ + D / 2 - 0.4, H - 0.3, W / 2 - 0.05, H / 2 + 0.05, (glassZ - D / 2) / 2 + 0.1, -Math.PI / 2, (g, w, h) => skyline(g, w, h, P, { bridge: false }), false, 1024),
    ];
    S.group("glass");
    // the right wall's mullions (the glass reads as glass) + the sliding wall to the terrace (panes, an open bay at x 2.6 … 4.8)
    for (let z = -D / 2 + 1.6; z < glassZ; z += 2.0) S.box("#37474f", W / 2 - 0.16, W / 2 - 0.06, 0, H, z - 0.05, z + 0.05);
    S.box("#37474f", W / 2 - 0.16, W / 2 - 0.06, 0, 0.12, -D / 2, glassZ); S.box("#37474f", W / 2 - 0.16, W / 2 - 0.06, H - 0.14, H, -D / 2, glassZ);
    const pane = rt.own(new THREE.MeshStandardMaterial({ color: "#cfe8f3", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.18, depthWrite: false }));
    for (const [x0, x1] of [[-W / 2, 2.6], [4.8, W / 2]]) { S.box(pane, x0, x1, 0.05, H - 0.1, glassZ - 0.03, glassZ + 0.03, true); S.col("glass" + x0, x0, x1, glassZ - 0.15, glassZ + 0.15); }
    for (let x = -W / 2 + 2; x < W / 2; x += 2.2) if (x < 2.5 || x > 4.9) S.box("#37474f", x - 0.04, x + 0.04, 0, H, glassZ - 0.05, glassZ + 0.05);
    S.box("#37474f", -W / 2, W / 2, H - 0.14, H, glassZ - 0.06, glassZ + 0.06);
    // the terrace: warm decking, a glass balustrade at the edge, planters, two loungers
    S.group("terrace");
    S.box("#a1785a", -W / 2, W / 2, 0, 0.03, glassZ + 0.06, D / 2);
    for (let x = -W / 2 + 0.6; x < W / 2; x += 0.6) S.box("#8d6748", x - 0.01, x + 0.01, 0.03, 0.035, glassZ + 0.06, D / 2);
    S.box(pane, -W / 2, W / 2, 0.03, 1.1, D / 2 - 0.4, D / 2 - 0.36, true); S.box("#b0bec5", -W / 2, W / 2, 1.1, 1.14, D / 2 - 0.44, D / 2 - 0.32);
    S.col("rail", -W, W, D / 2 - 0.6, D / 2 + 1);
    for (const x of [-6.6, -3.2, 0.4, 7.0]) { S.box("#5d4037", x - 0.5, x + 0.5, 0.03, 0.6, D / 2 - 1.2, D / 2 - 0.6); S.cyl("#2e7d32", x, D / 2 - 0.9, 0.45, 0.35, 0.6, 1.3, 8); S.col("pl" + x, x - 0.6, x + 0.6, D / 2 - 1.3, D / 2 - 0.5); }
    for (const x of [-1.4, 0.0]) { S.box("#fafafa", x - 0.35, x + 0.35, 0.25, 0.38, 3.4, 5.0); S.box("#fafafa", x - 0.35, x + 0.35, 0.38, 0.85, 4.75, 5.0); S.box("#90a4ae", x - 0.3, x + 0.3, 0.03, 0.25, 3.5, 4.9); S.col("lounge" + x, x - 0.4, x + 0.4, 3.3, 5.1); }
    // ── the living room: the white L-sofa, a coffee table, a rug, a floor lamp
    S.group("living");
    S.box("#d8cbb8", -4.6, -0.2, 0.0, 0.02, -2.4, 1.6);                                                  // the rug
    S.box("#fafafa", -4.4, -3.6, 0, 0.45, -2.0, 1.4); S.box("#fafafa", -4.4, -4.0, 0.45, 1.0, -2.0, 1.4);   // the long arm (facing the glass)
    S.box("#fafafa", -4.4, -1.4, 0, 0.45, 1.0, 1.6); S.box("#fafafa", -4.4, -1.4, 0.45, 1.0, 1.4, 1.6);     // the short arm
    for (const z of [-1.4, -0.4, 0.6]) S.box("#c9a227", -3.95, -3.75, 0.45, 0.8, z - 0.3, z + 0.3);       // gold cushions
    S.col("sofaA", -4.6, -3.5, -2.1, 1.7); S.col("sofaB", -4.6, -1.3, 0.9, 1.7);
    S.box("#263238", -2.6, -1.6, 0.35, 0.42, -1.0, 0.2); S.box("#c9a227", -2.55, -1.65, 0, 0.35, -0.95, 0.15); S.col("coffee", -2.7, -1.5, -1.1, 0.3);
    S.cyl("#c9a227", -4.2, -2.6, 0.03, 0.03, 0, 1.6, 6); S.cyl("#fff3e0", -4.2, -2.6, 0.22, 0.3, 1.6, 1.9, 12);
    // the dining table for eight (the after-party's buffet, the dinner she could host)
    S.group("dining");
    S.box("#3e2723", TABLE.x - 1.8, TABLE.x + 1.8, 0.72, 0.78, TABLE.z - 0.6, TABLE.z + 0.6); S.box("#2b1d18", TABLE.x - 1.5, TABLE.x + 1.5, 0, 0.72, TABLE.z - 0.08, TABLE.z + 0.08);
    for (let i = 0; i < 4; i++) for (const sz of [-1, 1]) { const x = TABLE.x - 1.35 + i * 0.9, z = TABLE.z + sz * 0.95; S.box("#eceff1", x - 0.22, x + 0.22, 0.44, 0.5, z - 0.22, z + 0.22); S.box("#eceff1", x - 0.22, x + 0.22, 0.5, 1.05, z + sz * 0.17, z + sz * 0.22); }
    S.col("dining", TABLE.x - 2.0, TABLE.x + 2.0, TABLE.z - 1.2, TABLE.z + 1.2);
    for (let i = 0; i < 3; i++) S.cyl("#c9a227", TABLE.x - 1 + i, TABLE.z, 0.04, 0.06, 0.78, 1.1, 6);
    // the grand piano (by the glass, in the corner nobody plays from)
    S.group("piano");
    S.box("#111111", -6.4, -4.2, 0.62, 0.95, 2.6, 4.2); S.box("#111111", -6.3, -4.3, 0, 0.62, 3.3, 3.45); S.box("#fafafa", -6.3, -4.3, 0.82, 0.9, 2.45, 2.62); S.box("#111111", -6.4, -4.2, 0.95, 1.6, 4.1, 4.2);
    S.col("piano", -6.6, -4.0, 2.3, 4.4);
    // the fireplace on the left wall + the bar
    S.group("fire");
    S.box("#cfc6bb", -W / 2 + 0.06, -W / 2 + 0.6, 0, 1.4, -0.2, 2.0); S.box("#2b2b2b", -W / 2 + 0.55, -W / 2 + 0.62, 0.25, 1.0, 0.2, 1.6); S.box("#cfc6bb", -W / 2 + 0.06, -W / 2 + 0.75, 1.4, 1.5, -0.3, 2.1);
    S.col("fire", -W / 2, -W / 2 + 0.8, -0.3, 2.1);
    S.box("#3e2723", -W / 2 + 0.06, -W / 2 + 0.7, 0, 1.08, -2.8, -0.8); S.box("#c9a227", -W / 2 + 0.06, -W / 2 + 0.8, 1.08, 1.12, -2.85, -0.75); S.col("bar", -W / 2, -W / 2 + 0.9, -2.9, -0.7);
    for (let i = 0; i < 6; i++) S.cyl(["#1b5e20", "#4a148c", "#bf360c"][i % 3], -W / 2 + 0.3, -2.6 + i * 0.3, 0.05, 0.06, 1.12, 1.42, 8);
    // the house phone on a little stand by the elevator
    S.box("#3e2723", -6.9, -6.3, 0, 1.0, -5.0, -4.6); S.box("#c9a227", -6.75, -6.45, 1.0, 1.1, -4.9, -4.7); S.col("phone", -7.0, -6.2, -5.1, -4.5);
    // the elevator's brass doors either side of the way in (the front wall)
    S.box("#c9a227", -1.1, -0.9, 0, 2.6, -D / 2 + 0.06, -D / 2 + 0.14); S.box("#c9a227", 0.9, 1.1, 0, 2.6, -D / 2 + 0.06, -D / 2 + 0.14);
    rt.pointLight("pent", "#fff4e0", 4.5, 16).position.set(0, H - 0.7, -1.2);
    rt.pointLight("terrace", "#ffe0b2", 2.0, 9).position.set(1, 2.6, 4.4);
    S.bake();
    // the fire (two flames that dance) + its light; the telescope (turns, slowly); the beacons on the drawn towers
    { const fm = S.M("#ff8f00", { emissive: "#ff6d00", emissiveIntensity: 1.2 }); const fl = [];
      for (const z of [0.6, 1.1]) { const c = new THREE.Mesh(rt.own(new THREE.ConeGeometry(0.16, 0.5, 8)), fm); c.position.set(-W / 2 + 0.45, 0.5, z); rt.add(c); fl.push(c); }
      rt.data.flames = fl; rt.data.fireLight = rt.pointLight("fire", "#ff9e40", 1.4, 5); rt.data.fireLight.position.set(-W / 2 + 1.1, 0.8, 0.85); }
    { const g = new THREE.Group(); g.position.set(5.4, 0, 5.0); const brass = S.M("#c9a227", { metalness: 0.7, roughness: 0.3 });
      for (const a of [0, 2.1, 4.2]) { const leg = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 5)), brass); leg.position.set(Math.cos(a) * 0.22, 0.55, Math.sin(a) * 0.22); leg.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); g.add(leg); }
      const tube = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.07, 0.1, 0.9, 10)), brass); tube.rotation.z = Math.PI / 2.4; tube.position.y = 1.25; const head = new THREE.Group(); head.add(tube); g.add(head);
      g.name = "Telescope"; rt.add(g); rt.data.scope = head; }
    { const bm = S.M("#ff1744", { emissive: "#ff1744", emissiveIntensity: 1.5 }); const b = [];
      for (const [x, y] of [[-4.4, 3.2], [1.3, 3.5], [5.6, 3.0]]) { const s = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.05, 6, 4)), bm); s.position.set(x, y, D / 2 - 0.12); rt.add(s); b.push(s); }
      rt.data.beacons = b; }
    sign(rt, 1.6, 0.9, -W / 2 + 0.08, 2.4, 0.9, Math.PI / 2, (g, w, h) => { g.fillStyle = "#f5f0e6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a227"; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#26a69a"; g.fillRect(w * 0.15, h * 0.2, w * 0.3, h * 0.55); g.fillStyle = "#ef5350"; g.beginPath(); g.arc(w * 0.66, h * 0.48, h * 0.24, 0, 7); g.fill(); drawLines(g, "\"UNTITLED (EXPENSIVE)\"", w / 2, h * 0.9, h * 0.08, "#5d4037"); });
    rt.hot({ id: "phView", x: SPOTS.penthouse.view.x, z: SPOTS.penthouse.view.z, r: 1.4, label: "🌆 The view", action: r2 => r2.say("", pickLine("view"), { emoji: "🌆", color: "#263238" }) });
    rt.hot({ id: "phScope", x: SPOTS.penthouse.scope.x, z: SPOTS.penthouse.scope.z, r: 1.1, label: "🔭 The telescope", action: r2 => r2.say("", pickLine("scope"), { emoji: "🔭", color: "#263238" }) });
    rt.hot({ id: "phSofa", x: SPOTS.penthouse.sofa.x, z: SPOTS.penthouse.sofa.z, r: 1.2, label: "🛋️ The sofa", action: r2 => r2.say("", pickLine("sofa"), { emoji: "🛋️", color: "#5d4037" }) });
    runHooks("penthouse", rt);
}
/** Lines the room says itself (ci/highlife puts its own in `LINES`). */
export const LINES = { view: ["Seventy floors of glass. The city, all of it, and none of it can see in."], sofa: ["The sofa is white. You sit very carefully."], scope: ["Through the telescope: a man on the ferry eating a knish. He doesn't know he's being watched. The knish does."] };
const pickLine = k => { const a = LINES[k] || [""]; return a[Math.floor(Math.random() * a.length)]; };
defineInterior({
    id: ROOMS.penthouse, name: "the Chutzpah Tower penthouse", short: "the penthouse", emoji: "🏙️", title: "🏙️ THE PENTHOUSE", tagline: "Chutzpah Tower · the seventieth floor",
    model: "wallst_penthousekit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#1a2348", ceil: PH.H - 0.3,
    bounds: { x0: -PH.W / 2 + 0.35, x1: PH.W / 2 - 0.35, z0: -PH.D / 2 + 0.4, z1: PH.D / 2 - 0.35 },
    cam: { dist: 6.8, height: 3.9, lookY: 0.4 },
    build(rt) { buildPenthouse(rt); },
    tick(rt, dt) {
        const t = (rt.t || 0);
        if (rt.data.flames) { rt.data.flames.forEach((f, i) => { const s = 0.8 + Math.sin(t * (7 + i * 3)) * 0.15 + Math.sin(t * 13.7 + i) * 0.08; f.scale.set(1, s, 1); }); rt.data.fireLight.intensity = 1.2 + Math.sin(t * 9) * 0.25 + Math.sin(t * 23) * 0.12; }
        if (rt.data.scope) rt.data.scope.rotation.y = Math.sin(t * 0.15) * 0.6;
        if (rt.data.beacons) { const on = (t % 1.6) < 0.5; for (const b of rt.data.beacons) b.visible = on && rt.data.phase !== "day"; }
        // the sky outside follows the hour (redrawn only when the phase changes)
        rt.data.skyT = (rt.data.skyT || 0) + dt;
        if (rt.data.skyT > 3) { rt.data.skyT = 0; const P = phaseNow(); if (P !== rt.data.phase && rt.data.views) { rt.data.phase = P; redraw(rt.data.views[0], (g, w, h) => skyline(g, w, h, P)); redraw(rt.data.views[1], (g, w, h) => skyline(g, w, h, P, { bridge: false })); } }
    },
});
export const penthouseDebug = { PH, PHF, skyline, phaseNow, LINES };
