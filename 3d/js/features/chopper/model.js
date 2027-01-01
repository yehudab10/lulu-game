// features/chopper/model.js — 🚁 what is built in code: the helicopter (nose +z, its skids on y 0), Captain Hoch's building with the pad
// on its roof (front +z, the lot's middle at 0, 0), the landing field behind the trees in Lakewood, a shoe. No game state in here.
import * as THREE from "three";
import { Bag, board, words } from "../works/parts.js";
import { seeThrough } from "../../core/seethrough.js";
import { needs } from "../../core/ahead.js";
import { keep } from "../../core/kept.js";
const STAIR = new Map();
/** A shared material that opens along the line of sight (made once, kept like the ones it comes from). */
const stairMat = m => { if (!STAIR.has(m)) STAIR.set(m, keep(seeThrough(m.clone(), { all: true }), "shared")); return STAIR.get(m); };
needs("play", () => { const b = new Bag(); b.box(1, 1, 1, "#4B4F59", 0, 0, 0); let q = null; b.build("ahead", { shadow: true }).traverse(o => { if (o.isMesh) q = o; }); q.removeFromParent(); q.material = stairMat(q.material); return q; });
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const HELI = { floor: 0.92, seatZ: 0.62, seatX: 0.52, rotorY: 3.36, rotorR: 5.1, doorX: 1.55 };
export const BASE = { w: 22, d: 19, roof: 6.9, pad: { x: -1.6, z: -2.2 }, desk: { x: -5.4, z: 7.2 }, x0: -9.4, x1: 6.2, z0: -9.2, z1: 4.6 };
/** The way up: along the building's right side, then across the roof (x, y, z). */
export const STAIRS = [[7.6, 0, 8.2], [7.6, 0, 6.6], [7.6, BASE.roof, -5.2], [7.6, BASE.roof, -6.4], [4.6, BASE.roof, -6.0], [1.9, BASE.roof, -2.0]];

const PAINT = "#E4572E", CREAM = "#FFF1D6", DARK = "#2B2D34", STEEL = "#B8BEC7";
const place = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); g.translate(x, y, z); return g; };

/** The disc the blades melt into once they turn (one texture, one draw). */
let discTex = null;
function disc() {
    if (!discTex) {
        const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
        const r = g.createRadialGradient(128, 128, 8, 128, 128, 126); r.addColorStop(0, "rgba(60,62,70,.42)"); r.addColorStop(0.9, "rgba(60,62,70,.16)"); r.addColorStop(0.93, "rgba(255,214,79,.55)"); r.addColorStop(0.985, "rgba(255,214,79,.5)"); r.addColorStop(1, "rgba(255,214,79,0)");
        g.fillStyle = r; g.fillRect(0, 0, 256, 256);
        g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; g.fillStyle = "rgba(0,0,0,.32)"; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 128, a, a + 0.36); g.fill(); }
        discTex = new THREE.CanvasTexture(c); discTex.colorSpace = THREE.SRGBColorSpace;
    }
    return discTex;
}

/** The helicopter. o: { paint, gold } → { obj, tilt (all that leans), rotor, tail, setSpin(0…1), spin(dt), paint(color, gold), dispose } — 7 draws. */
export function buildHeli(o = {}) {
    const obj = new THREE.Group(), tilt = new THREE.Group(); obj.name = "Chopper"; obj.add(tilt); obj.userData.tilt = tilt;
    // ── what is painted: one mesh with a material of its own (another color, or gold) ──
    const P = [];
    // the tub: a round belly, open at the sides (the doors are extra)
    P.push(place(new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5).scale(1.24, 0.78, 1.95), 0, 1.16, 0.35));
    // the back wall of the cabin + the hump the engine sits in, tapering into the boom
    P.push(place(new THREE.SphereGeometry(1, 20, 14).scale(1.2, 1.02, 1.05), 0, 1.86, -1.35));
    P.push(place(new THREE.SphereGeometry(1, 16, 10).scale(0.72, 0.52, 1.25), 0, 2.72, -0.75));
    P.push(place(new THREE.CylinderGeometry(0.62, 0.17, 4.2, 14), 0, 2.02, -3.95, -Math.PI / 2 - 0.06));
    // the roof over the seats, on two thin posts
    P.push(place(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1.13, 0.3, 1.42), 0, 2.66, 0.35));
    // the tail: a fin that leans back, two little wings
    P.push(place(new THREE.BoxGeometry(0.1, 1.35, 0.66), 0, 2.7, -6.05, 0.42)); P.push(place(new THREE.BoxGeometry(0.09, 0.55, 0.44), 0, 1.86, -5.95, -0.4)); P.push(place(new THREE.BoxGeometry(1.7, 0.07, 0.42), 0, 2.18, -5.1));
    const pg = mergeGeometries(P.map(g => { g.deleteAttribute("uv"); return g.index ? g : g; }), false), pm = new THREE.MeshStandardMaterial({ color: PAINT, roughness: 0.42, metalness: 0.04, name: "ChopperPaint" });
    const body = new THREE.Mesh(pg, pm); body.castShadow = true; tilt.add(body);
    // ── everything else ──
    const b = new Bag();
    b.box(2.36, 0.1, 2.5, "#5A5F69", 0, HELI.floor - 0.04, 0.42);                                                          // the floor
    b.torus(1.0, 0.05, CREAM, 0, 1.2, 0.35, { rx: Math.PI / 2, sx: 1.25, sy: 1.96 }, Math.PI * 2, 30);                  // a cream line round the belly
    for (const s of [-1, 1]) {
        const x = s * HELI.seatX;                                                                                              // two seats, buttoned like a sofa
        b.box(0.72, 0.36, 0.7, "#7A4B2E", x, HELI.floor + 0.14, HELI.seatZ - 0.1); b.box(0.72, 0.86, 0.2, "#8A5636", x, HELI.floor + 0.62, HELI.seatZ - 0.5, { rx: -0.1 }); b.box(0.44, 0.24, 0.18, "#8A5636", x, HELI.floor + 1.14, HELI.seatZ - 0.56, { rx: -0.1 });
        b.beam([s * 1.02, 1.1, 1.72], [s * 0.92, 2.78, 1.05], 0.07, CREAM); b.beam([s * 1.17, 1.1, -0.42], [s * 1.02, 2.78, -0.35], 0.08, CREAM);
        b.beam([s * 1.32, 0.09, 1.95], [s * 1.32, 0.09, -1.75], 0.12, STEEL, 0.1); b.beam([s * 1.32, 0.09, 1.95], [s * 1.32, 0.34, 2.35], 0.11, STEEL, 0.1);     // the skids, turned up at the front
        for (const z of [1.05, -1.0]) b.beam([s * 0.72, 0.62, z], [s * 1.32, 0.12, z], 0.09, STEEL);
        b.box(0.5, 0.05, 0.36, STEEL, s * 1.3, 0.46, 0.5); b.beam([s * 1.1, 0.62, 0.5], [s * 1.44, 0.46, 0.5], 0.05, STEEL);                                    // the step
        b.cyl(0.13, 0.13, 0.34, DARK, s * 0.66, 2.62, -1.72, { rx: Math.PI / 2 }, 10);                                        // exhausts
    }
    b.cyl(0.24, 0.24, 0.06, "#66BB6A", 0, HELI.floor + 0.42, -0.2, {}, 14); for (const s of [-1, 1]) { b.beam([s * 0.2, HELI.floor, -0.36], [-s * 0.16, HELI.floor + 0.4, -0.04], 0.04, STEEL); b.beam([s * 0.2, HELI.floor, -0.04], [-s * 0.16, HELI.floor + 0.4, -0.36], 0.04, STEEL); }          // the folding stool in back
    // the dash with its dials, the pilot's stick + hers, a pine tree that smells of pickles
    b.box(1.5, 0.42, 0.3, DARK, 0, HELI.floor + 0.34, 1.62, { rx: -0.35 }); for (let i = 0; i < 5; i++) b.cyl(0.1, 0.1, 0.03, i === 2 ? "#FFF6DC" : "#E8EEF2", -0.52 + i * 0.26, HELI.floor + 0.5, 1.5, { rx: Math.PI / 2 - 0.35 }, 12);
    for (const x of [-0.52, 0.52]) { b.beam([x, HELI.floor, 1.2], [x, HELI.floor + 0.62, 1.05], 0.05, DARK); b.ball(0.075, x > 0 ? "#FFD54F" : "#B71C1C", x, HELI.floor + 0.66, 1.04, {}, 8); }
    b.cyl(0.13, 0.2, 0.62, DARK, 0, 3.12, -0.35); b.cyl(0.08, 0.08, 0.24, STEEL, 0.14, 2.64, -6.2, { rz: Math.PI / 2 }, 8);
    b.ball(0.09, "#FF5252", 0, 3.36, -6.3, { m: "glow" }, 8); b.ball(0.16, "#FFF6C4", 0, 0.78, 2.02, { m: "glow" }, 8);
    const rest = b.build("ChopperRest", { shadow: true }); tilt.add(rest);
    // the bubble: a big round window in front, clear enough to see who is behind it
    const glass = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 14, Math.PI * 1.0, Math.PI, Math.PI * 0.12, Math.PI * 0.44).rotateY(Math.PI).scale(1.22, 1.66, 1.98), new THREE.MeshStandardMaterial({ color: "#CFEBFF", transparent: true, opacity: 0.17, roughness: 0.04, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide, name: "ChopperGlass" }));
    glass.position.set(0, 1.18, 0.36); glass.renderOrder = 3; tilt.add(glass);
    // the blades (standing: two planks with yellow ends) and the disc they become
    const r = new Bag(); r.box(HELI.rotorR * 2, 0.05, 0.34, "#3A3D46", 0, 0, 0); for (const s of [-1, 1]) r.box(0.62, 0.055, 0.35, "#FFD54F", s * (HELI.rotorR - 0.31), 0, 0); r.cyl(0.24, 0.24, 0.16, DARK, 0, 0, 0);
    const rotor = new THREE.Group(); rotor.position.set(0, HELI.rotorY, -0.35); const blades = r.build("ChopperBlades", { shadow: true }); rotor.add(blades); tilt.add(rotor);
    const dm = new THREE.MeshBasicMaterial({ map: disc(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, name: "ChopperDisc" });
    const blur = new THREE.Mesh(new THREE.CircleGeometry(HELI.rotorR, 40).rotateX(-Math.PI / 2), dm); blur.position.copy(rotor.position); blur.renderOrder = 4; blur.visible = false; tilt.add(blur);
    const t = new Bag(); t.box(0.04, 1.3, 0.12, "#3A3D46", 0, 0, 0); t.box(0.05, 0.14, 0.13, "#FFD54F", 0, 0.58, 0); t.box(0.05, 0.14, 0.13, "#FFD54F", 0, -0.58, 0);
    const tail = t.build("ChopperTail"); tail.position.set(0.28, 2.64, -6.2); tilt.add(tail);
    // (what hangs from the roof on a string: a tree that smells of pickles. Away when the lens is her own eyes)
    const pt = new Bag(); pt.cone(0.09, 0.22, "#2E7D32", 0, -0.42, 0, {}, 6); pt.beam([0, -0.32, 0], [0, 0, 0], 0.012, DARK); const pine = pt.build("ChopperPine"); pine.position.set(0, 2.72, 1.2); tilt.add(pine);
    let sp = 0;
    const H = { obj, pine, tilt, rotor, tail, body, glass, get turning() { return sp; },
        /** How fast the blades turn, 0 (standing) … 1 (a disc). */
        setSpin(k) { sp = Math.max(0, Math.min(1, k)); dm.opacity = Math.max(0, (sp - 0.35) / 0.65); blur.visible = dm.opacity > 0.01; blades.visible = sp < 0.8; },
        spin(dt) { rotor.rotation.y += dt * (sp * sp * 34 + sp * 5); blur.rotation.y -= dt * sp * 3.1; tail.rotation.x += dt * sp * 42; },
        paint(color, gold = false) { pm.color.set(color || PAINT); pm.metalness = gold ? 0.85 : 0.04; pm.roughness = gold ? 0.24 : 0.42; pm.emissive.set(gold ? "#6A4300" : "#000000"); pm.emissiveIntensity = gold ? 0.5 : 1; },
        dispose() { obj.removeFromParent(); obj.traverse(m => { if (m.geometry) m.geometry.dispose(); }); pm.dispose(); dm.dispose(); glass.material.dispose(); } };
    if (o.paint || o.gold) H.paint(o.paint, o.gold);
    return H;
}

/** The painted circle with the H: on the roof, in the field (one plane, one draw). */
export function padMark(r, name) {
    const m = board(r * 2, r * 2, 512, (g, w) => {
        g.clearRect(0, 0, w, w); g.lineWidth = 22; g.strokeStyle = "#FFF6DC"; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 26, 0, 7); g.stroke(); g.lineWidth = 7; g.strokeStyle = "#FFC400"; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 8, 0, 7); g.stroke();
        g.fillStyle = "#FFF6DC"; g.fillRect(w * 0.31, w * 0.27, w * 0.1, w * 0.46); g.fillRect(w * 0.59, w * 0.27, w * 0.1, w * 0.46); g.fillRect(w * 0.36, w * 0.455, w * 0.28, w * 0.09);
        if (name) words(g, name, w / 2, w * 0.835, 34, "#FFF6DC", w * 0.5);
    });
    m.rotation.x = -Math.PI / 2; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; m.receiveShadow = true; m.material.emissiveIntensity = 0.06; return m;
}

/** Hoch Air: brick, two floors he doesn't use, a garage full of spare parts, the iron stairs, the roof. */
export function buildBase() {
    const g = new THREE.Group(); g.name = "HochAir"; const b = new Bag(), H = BASE.roof, { x0, x1, z0, z1 } = BASE, W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, F = z1;
    const brick = "#B4583F", dark = "#94452F", cream = "#F3E3C3", teal = "#1F7A78";
    b.box(BASE.w - 0.2, 0.05, BASE.d - 0.2, "#CFC9BD", 0, 0.03, 0);                                                              // the yard
    b.box(W, H - 0.25, D, brick, cx, (H - 0.25) / 2, cz); b.box(W + 0.24, 0.5, D + 0.24, dark, cx, 0.25, cz); b.box(W + 0.3, 0.26, D + 0.3, cream, cx, 3.5, cz); b.box(W + 0.5, 0.3, D + 0.5, cream, cx, H - 0.12, cz);
    b.box(W - 0.1, 0.06, D - 0.1, "#6E737C", cx, H + 0.02, cz);                                                                  // the roof
    // a low wall round it with a gap where the stairs come up
    const wall = (x, z, w, d) => { b.box(w, 0.62, d, brick, x, H + 0.31, z); b.box(w + 0.12, 0.1, d + 0.12, cream, x, H + 0.66, z); };
    wall(cx, z1 - 0.12, W, 0.24); wall(cx, z0 + 0.12, W, 0.24); wall(x0 + 0.12, cz, 0.24, D); wall(x1 - 0.12, (z1 - 4.6) / 2 + 0.0, 0.24, z1 + 4.6);
    // the front: a garage door rolled halfway up on spare parts, the office window, the second floor nobody has been to
    b.box(5.2, 3.0, 0.16, "#23252B", -5.6, 1.5, F + 0.02); b.box(5.3, 0.95, 0.2, "#C9CED6", -5.6, 2.62, F + 0.08); for (let i = 0; i < 4; i++) b.box(5.3, 0.04, 0.22, "#9AA1AB", -5.6, 2.25 + i * 0.24, F + 0.09); b.box(5.7, 0.2, 0.3, cream, -5.6, 3.16, F + 0.1);
    b.torus(0.62, 0.12, "#6B707A", -7.1, 0.7, F + 0.2, { ry: 0.3 }); b.box(3.4, 0.07, 0.3, "#4A4E58", -5.2, 0.62, F + 0.24, { rz: 0.16 }); b.cyl(0.32, 0.36, 0.7, "#D63A34", -3.6, 0.36, F + 0.3); b.box(0.7, 0.5, 0.5, "#E0A84A", -4.6, 0.26, F + 0.32);
    b.box(3.0, 1.7, 0.12, "#2F3A44", 1.2, 1.75, F + 0.03); b.box(3.0, 1.7, 0.06, "#A9D4E6", 1.2, 1.75, F + 0.09, { m: "glass" }); for (const x of [-0.36, 1.2, 2.76]) b.box(0.1, 1.86, 0.18, cream, x, 1.75, F + 0.08); b.box(3.4, 0.14, 0.3, cream, 1.2, 0.86, F + 0.12);
    b.box(1.2, 2.3, 0.14, teal, 4.6, 1.15, F + 0.05); b.box(0.72, 0.8, 0.08, "#A9D4E6", 4.6, 1.62, F + 0.12); b.ball(0.06, "#FFD54F", 4.18, 1.1, F + 0.16, {}, 8);
    for (const x of [-7.6, -5.2, -2.8, -0.4, 2.0, 4.6]) { b.box(1.3, 1.5, 0.1, "#2F3A44", x, 5.0, F + 0.02); b.box(1.1, 1.3, 0.06, "#8FB9CC", x, 5.0, F + 0.06); b.box(0.07, 1.4, 0.1, cream, x, 5.0, F + 0.08); b.box(1.5, 0.14, 0.26, cream, x, 4.2, F + 0.1); }
    for (const z of [-7, -3.5, 0]) b.box(0.1, 1.4, 1.2, "#2F3A44", x0 - 0.02, 5.0, z);
    // the iron stairs up the side: treads, two rails, a landing
    const sx = STAIRS[1][0], z3 = STAIRS[1][2], z4 = STAIRS[2][2], n = 24;
    // (a Bag of their own: her chase lens comes to rest under them, so they open between it and her, like a lamp post)
    const st = new Bag();
    for (let i = 0; i <= n; i++) { const u = i / n; st.box(1.5, 0.07, 0.42, "#4B4F59", sx, H * u, z3 + (z4 - z3) * u); }
    for (const s of [-1, 1]) { const x = sx + s * 0.78; st.beam([x, 0, z3], [x, H, z4], 0.1, "#3A3D46", 0.2); st.beam([x, 1.0, z3], [x, H + 1.0, z4], 0.07, "#E4572E"); for (let i = 0; i <= 8; i++) { const u = i / 8; st.beam([x, H * u, z3 + (z4 - z3) * u], [x, H * u + 1.0, z3 + (z4 - z3) * u], 0.05, "#3A3D46"); } }
    st.box(2.6, 0.12, 2.2, "#4B4F59", sx - 0.5, H - 0.02, z4 - 1.0); for (const z of [z4 + 0.0, z4 - 2.05]) st.beam([sx + 0.78, 0, z], [sx + 0.78, H, z], 0.12, "#3A3D46"); st.beam([sx + 0.78, H + 1.0, z4], [sx + 0.78, H + 1.0, z4 - 2.05], 0.07, "#E4572E"); st.beam([sx - 1.6, H + 1.0, z4 - 2.05], [sx + 0.78, H + 1.0, z4 - 2.05], 0.07, "#E4572E");
    // on the roof: the windsock's pole, a water tank on legs, his fire bucket, the edge lights
    b.cyl(0.06, 0.08, 3.4, "#E8EEF2", x0 + 0.8, H + 1.7, z0 + 0.8, {}, 8);
    b.cyl(0.95, 0.95, 1.5, "#8A6242", x0 + 1.5, H + 1.85, z1 - 1.5, {}, 14); b.cone(1.08, 0.6, "#5E4330", x0 + 1.5, H + 2.9, z1 - 1.5, {}, 14); for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.beam([x0 + 1.5 + a * 0.6, H, z1 - 1.5 + c * 0.6], [x0 + 1.5 + a * 0.6, H + 1.15, z1 - 1.5 + c * 0.6], 0.1, "#5E4330");
    b.cyl(0.24, 0.18, 0.36, "#D63A34", x1 - 0.7, H + 0.2, z1 - 0.8); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; b.ball(0.09, "#9BE8A8", BASE.pad.x + Math.cos(a) * 5.6, H + 0.12, BASE.pad.z + Math.sin(a) * 5.6, { m: "glow" }, 6); }
    // in front: his folding desk (the legs sawn short: that is as high as he sits), a chair, the scale, the rack of single shoes
    const K = BASE.desk; b.box(1.7, 0.07, 0.8, "#C79A63", K.x, 0.62, K.z); for (const s of [-1, 1]) b.beam([K.x + s * 0.7, 0, K.z - 0.3], [K.x + s * 0.55, 0.6, K.z + 0.3], 0.05, "#8A8F99"); b.box(0.5, 0.05, 0.36, "#FFFDF5", K.x + 0.3, 0.68, K.z, { ry: 0.2 }); b.box(0.46, 0.05, 0.34, "#FFF3C4", K.x - 0.32, 0.69, K.z + 0.05, { ry: -0.15 }); b.cyl(0.07, 0.06, 0.16, "#FFFFFF", K.x - 0.7, 0.73, K.z);
    b.box(0.62, 0.12, 0.62, "#ECEFF1", -2.7, 0.09, 7.3); b.beam([-2.7, 0.1, 7.05], [-2.7, 1.3, 7.05], 0.1, "#ECEFF1"); b.cyl(0.26, 0.26, 0.1, "#ECEFF1", -2.7, 1.42, 7.08, { rx: Math.PI / 2 }, 16); b.cyl(0.21, 0.21, 0.11, "#FFFFFF", -2.7, 1.42, 7.09, { rx: Math.PI / 2 }, 16); b.box(0.03, 0.17, 0.02, "#D63A34", -2.66, 1.48, 7.16, { rz: -0.5 });
    b.box(1.9, 0.06, 0.4, "#8A6242", 1.0, 0.5, 6.0); b.box(1.9, 0.06, 0.4, "#8A6242", 1.0, 0.95, 5.85); for (const s of [-1, 1]) b.box(0.07, 1.1, 0.5, "#6E4B30", 1.0 + s * 0.95, 0.55, 5.9);
    ["#D81B60", "#212121", "#3949AB", "#F9A825", "#6D4C41", "#00897B"].forEach((c, i) => shoe(b, 0.36 + (i % 3) * 0.62, i < 3 ? 0.53 : 0.98, i < 3 ? 6.0 : 5.85, c, 0.25 - i * 0.1));
    g.add(b.build("HochAirBody", { shadow: true }));
    { const o = st.build("HochAirStairs", { shadow: true }); o.traverse(q => { if (q.isMesh) q.material = stairMat(q.material); }); g.add(o); }
    const mark = padMark(5.2, "HOCH AIR"); mark.position.set(BASE.pad.x, H + 0.075, BASE.pad.z); mark.rotation.z = Math.PI / 2; g.add(mark);
    const sg = board(9.4, 1.36, 1024, (q, w, h) => { q.fillStyle = "#1F7A78"; q.beginPath(); q.roundRect(2, 2, w - 4, h - 4, 26); q.fill(); q.strokeStyle = "#FFD54F"; q.lineWidth = 7; q.beginPath(); q.roundRect(12, 12, w - 24, h - 24, 20); q.stroke(); words(q, "HOCH AIR", w * 0.29, h * 0.54, 92, "#FFF6DC", w * 0.46, "#0E3F3E", 10); words(q, "WE GO UP.", w * 0.76, h * 0.34, 40, "#FFD54F", w * 0.4); words(q, "WE COME RIGHT BACK DOWN.", w * 0.76, h * 0.66, 34, "#FFF6DC", w * 0.42); });
    sg.position.set(-1.6, 3.96 - 0.02, F + 0.24); g.add(sg); g.userData.sign = sg;
    const sh = board(1.9, 0.42, 384, (q, w, h) => { q.fillStyle = "#FFF6DC"; q.fillRect(0, 0, w, h); q.strokeStyle = "#D63A34"; q.lineWidth = 8; q.strokeRect(5, 5, w - 10, h - 10); words(q, "FOUND. LEFT ONES ONLY.", w / 2, h / 2, 40, "#D63A34", w * 0.88); }); sh.position.set(1.0, 1.36, 6.06); g.add(sh);
    const sock = windsock(); sock.position.set(x0 + 0.8, H + 3.3, z0 + 0.8); g.add(sock); g.userData.sock = sock;
    // what a walker bumps into (circles, the building's frame)
    g.userData.solid = []; const ring = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), m = Math.ceil(l / 1.7); for (let i = 0; i <= m; i++) g.userData.solid.push([ax + (bx - ax) * i / m, az + (bz - az) * i / m, 1.0]); };
    ring(x0 + 1, z1 - 1, x1 - 1, z1 - 1); ring(x0 + 1, z0 + 1, x0 + 1, z1 - 1); ring(x1 - 1, z0 + 1, x1 - 1, z1 - 1); ring(x0 + 1, z0 + 1, x1 - 1, z0 + 1); for (const q of g.userData.solid) q.push(true);          // (true: the house itself, a wall to the lens too; the open stairs and what stands on the lot are not)
    g.userData.solid.push([K.x, K.z, 0.8], [1.0, 5.9, 0.9], [-2.7, 7.1, 0.34]); ring(sx, 5.2, sx, z4 - 1);
    return g;
}
function windsock() { const b = new Bag(), c = ["#E4572E", "#FFF6DC", "#E4572E", "#FFF6DC"]; for (let i = 0; i < 4; i++) b.cyl(0.24 - i * 0.04, 0.2 - i * 0.04, 0.42, c[i], 0, 0, 0.24 + i * 0.42, { rx: -Math.PI / 2 }, 10); return b.build("Windsock"); }

/** The field in Lakewood: a slab with the H, flags, ground crew's chair, a wading pool that belongs to somebody. The way out to the street is +z. */
export function buildField() {
    const g = new THREE.Group(); g.name = "HochField"; const b = new Bag();
    b.cyl(6.3, 6.5, 0.1, "#8D929B", 0, 0.05, 0, {}, 40); for (let i = 0; i < 14; i++) b.cyl(0.55, 0.55, 0.05, "#C9BFA8", Math.sin(i * 1.9) * 0.35, 0.03, 7.3 + i * 1.5, {}, 10);
    for (const [x, z, c] of [[-6.6, -6.6, "#E4572E"], [6.6, -6.6, "#1F7A78"], [-6.6, 6.2, "#1F7A78"], [6.6, 6.2, "#E4572E"]]) { b.beam([x, 0, z], [x, 2.4, z], 0.07, "#E8EEF2"); b.box(0.9, 0.5, 0.03, c, x + 0.45, 2.1, z, { ry: 0.25 }); }
    const px = 8.6, pz = -2.0; b.cyl(1.75, 1.75, 0.36, "#29A9E0", px, 0.18, pz, {}, 26); b.cyl(1.62, 1.62, 0.03, "#A8E4FA", px, 0.35, pz, {}, 26); b.torus(1.72, 0.14, "#F48FB1", px, 0.36, pz, { rx: Math.PI / 2 }, Math.PI * 2, 26); b.torus(1.76, 0.12, "#FFD54F", px, 0.14, pz, { rx: Math.PI / 2 }, Math.PI * 2, 26); b.ball(0.2, "#FFD54F", px + 0.6, 0.48, pz + 0.4, {}, 8); b.ball(0.12, "#FFD54F", px + 0.74, 0.68, pz + 0.48, {}, 8); b.cone(0.05, 0.12, "#EF6C00", px + 0.86, 0.68, pz + 0.55, { rx: Math.PI / 2 }, 6);
    b.box(0.6, 0.06, 0.55, "#4CAF50", -6.9, 0.45, 2.6); b.box(0.6, 0.6, 0.06, "#66BB6A", -6.9, 0.78, 2.3, { rx: -0.15 }); for (const s of [-1, 1]) { b.beam([-6.9 + s * 0.28, 0, 2.85], [-6.9 + s * 0.28, 0.46, 2.35], 0.04, "#CFD8DC"); b.beam([-6.9 + s * 0.28, 0, 2.35], [-6.9 + s * 0.28, 0.46, 2.85], 0.04, "#CFD8DC"); }
    g.add(b.build("HochFieldBody"));
    const m = padMark(5.2, "MORE OR LESS HERE"); m.position.y = 0.115; g.add(m);
    const p = new Bag(); for (const s of [-1, 1]) p.box(0.12, 2.5, 0.12, "#6E4B30", s * 1.55 + 4.4, 1.25, 20.4); p.box(3.66, 1.41, 0.05, "#165F5D", 4.4, 1.95, 20.455); g.add(p.build("HochFieldPosts"));
    const sg = board(3.6, 1.35, 640, (q, w, h) => { q.fillStyle = "#1F7A78"; q.beginPath(); q.roundRect(2, 2, w - 4, h - 4, 22); q.fill(); q.strokeStyle = "#FFD54F"; q.lineWidth = 6; q.beginPath(); q.roundRect(11, 11, w - 22, h - 22, 16); q.stroke(); words(q, "HOCH AIR", w / 2, h * 0.27, 62, "#FFD54F", w * 0.8); words(q, "LAKEWOOD INTERNATIONAL", w / 2, h * 0.55, 44, "#FFF6DC", w * 0.86); words(q, "through the trees. mind the trees.", w / 2, h * 0.8, 28, "#BFE6E4", w * 0.84); });
    sg.position.set(4.4, 1.95, 20.49); g.add(sg);
    g.userData.pool = { x: px, z: pz, r: 1.8 }; g.userData.solid = [[px, pz, 1.8], [-6.9, 2.6, 0.5], [2.85, 20.4, 0.2], [5.95, 20.4, 0.2]];
    return g;
}

/** At JFK: the "private terminal". A slab, a carpet, a rope that keeps nobody out, a chair that is the lounge, a pretzel under a glass bell. Out is +z. */
export function buildStand(o = {}) {
    if (o.pier) return buildPier(); const g = new THREE.Group(); g.name = "HochStand"; const b = new Bag();
    b.cyl(6.3, 6.5, 0.1, "#8D929B", 0, 0.05, 0, {}, 40); b.box(2.3, 0.05, 9.6, "#8E1F2F", 1.6, 0.04, 11.2); for (const s of [-1, 1]) b.box(0.12, 0.055, 9.6, "#E6C15A", 1.6 + s * 1.04, 0.042, 11.2);
    // the ropes: brass posts either side of the carpet, a velvet sag between
    const post = (x, z) => { b.cyl(0.2, 0.22, 0.05, "#C9A23F", x, 0.03, z, {}, 14); b.cyl(0.035, 0.035, 0.95, "#E6C15A", x, 0.5, z, {}, 8); b.ball(0.075, "#F3D67A", x, 1.0, z, {}, 10); };
    const sag = (x0, z0, x1, z1) => { let p = [x0, 0.9, z0]; for (let i = 1; i <= 6; i++) { const u = i / 6, q = [x0 + (x1 - x0) * u, 0.9 - Math.sin(u * Math.PI) * 0.3, z0 + (z1 - z0) * u]; b.beam(p, q, 0.055, "#7B1626"); p = q; } };
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) post(1.6 + s * 1.5, 7.0 + i * 2.6); for (let i = 0; i < 3; i++) sag(1.6 + s * 1.5, 7.0 + i * 2.6, 1.6 + s * 1.5, 9.6 + i * 2.6); }
    // the lounge: a parasol, one armchair somebody threw out, a side table with the pretzel, a potted palm
    const lx = -6.6, lz = 7.4; b.box(4.2, 0.04, 3.2, "#5B7F6B", lx, 0.03, lz); b.box(4.3, 0.035, 3.3, "#E6C15A", lx, 0.025, lz);
    b.box(1.0, 0.34, 0.9, "#C2185B", lx - 0.7, 0.34, lz); b.box(1.0, 0.8, 0.24, "#AD1457", lx - 0.7, 0.72, lz - 0.42, { rx: -0.12 }); for (const s of [-1, 1]) b.box(0.2, 0.32, 0.92, "#AD1457", lx - 0.7 + s * 0.56, 0.58, lz); b.box(0.34, 0.03, 0.26, "#FFF59D", lx - 0.45, 0.53, lz + 0.2, { ry: 0.4 });
    b.cyl(0.3, 0.3, 0.04, "#6E4B30", lx + 0.45, 0.6, lz + 0.1, {}, 16); b.cyl(0.04, 0.04, 0.58, "#6E4B30", lx + 0.45, 0.3, lz + 0.1, {}, 8); b.cyl(0.2, 0.2, 0.03, "#FFFFFF", lx + 0.45, 0.635, lz + 0.1, {}, 16); b.torus(0.085, 0.03, "#8D5524", lx + 0.45, 0.67, lz + 0.1, { rx: Math.PI / 2 });
    b.ball(0.2, "#DFF3FA", lx + 0.45, 0.66, lz + 0.1, { m: "glass", sy: 1.15 }, 12);
    b.cyl(0.035, 0.035, 2.9, "#ECEFF1", lx - 1.75, 1.45, lz - 0.9, {}, 8); b.cone(2.0, 0.62, "#1F7A78", lx - 1.0, 2.75, lz - 0.5, {}, 10); b.cone(1.28, 0.42, "#FFF1D6", lx - 1.0, 2.88, lz - 0.5, {}, 10); b.beam([lx - 1.75, 2.75, lz - 0.9], [lx - 1.0, 2.8, lz - 0.5], 0.05, "#ECEFF1");
    b.cyl(0.3, 0.22, 0.5, "#E6C15A", lx + 1.75, 0.28, lz - 1.1, {}, 14); b.cyl(0.05, 0.07, 1.0, "#7A5A3A", lx + 1.75, 0.95, lz - 1.1, {}, 7); for (let i = 0; i < 7; i++) { const a = i * 0.9; b.box(0.13, 0.03, 0.95, i % 2 ? "#3F8F46" : "#4CA653", lx + 1.75 + Math.sin(a) * 0.42, 1.48, lz - 1.1 + Math.cos(a) * 0.42, { ry: a, rx: 0.42 }); }
    // her desk: a music stand with a list on it
    b.beam([-3.5, 0, 9.0], [-3.5, 1.0, 9.0], 0.05, "#2B2D34"); b.box(0.52, 0.36, 0.03, "#2B2D34", -3.5, 1.12, 9.0, { rx: 0.5 }); b.box(0.42, 0.28, 0.02, "#FFFDF5", -3.5, 1.13, 8.982, { rx: 0.5 });
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; b.ball(0.09, "#9BE8A8", Math.cos(a) * 5.6, 0.14, Math.sin(a) * 5.6, { m: "glow" }, 6); }
    b.cyl(0.05, 0.07, 4.2, "#E8EEF2", 6.8, 2.1, -4.4, {}, 8); g.add(b.build("HochStandBody", { shadow: true }));
    const m = padMark(5.2, "PRIVATE"); m.position.y = 0.115; m.rotation.z = Math.PI;          // (read by whoever comes down on it)
    g.add(m);
    const p = new Bag(); for (const s of [-1, 1]) p.box(0.14, 2.7, 0.14, "#C9A23F", 6.4 + s * 2.3, 1.35, 15.4); p.box(5.06, 1.56, 0.06, "#165F5D", 6.4, 2.1, 15.45); g.add(p.build("HochStandPosts"));
    const sg = board(5.0, 1.5, 768, (q, w, h) => { q.fillStyle = "#1F7A78"; q.beginPath(); q.roundRect(2, 2, w - 4, h - 4, 22); q.fill(); q.strokeStyle = "#FFD54F"; q.lineWidth = 6; q.beginPath(); q.roundRect(11, 11, w - 22, h - 22, 16); q.stroke(); words(q, "HOCH AIR", w / 2, h * 0.28, 66, "#FFD54F", w * 0.8); words(q, "PRIVATE TERMINAL ½", w / 2, h * 0.56, 46, "#FFF6DC", w * 0.86); words(q, "BY APPOINTMENT, OR IF YOU SHOUT", w / 2, h * 0.82, 26, "#FFF6DC", w * 0.84); });
    sg.position.set(6.4, 2.1, 15.49); g.add(sg); g.userData.sign = sg;
    const sock = windsock(); sock.position.set(6.8, 4.1, -4.4); g.add(sock); g.userData.sock = sock;
    g.userData.solid = [[lx - 0.7, lz, 0.75], [lx + 0.45, lz + 0.1, 0.35], [lx + 1.75, lz - 1.1, 0.4], [-3.5, 9.0, 0.3], [4.1, 15.4, 0.2], [8.7, 15.4, 0.2], [6.8, -4.4, 0.25]];
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) g.userData.solid.push([1.6 + s * 1.5, 7.0 + i * 1.3, 0.24]); return g;
}

/** By the river in Manhattan: a slab, a rail toward the water, bollards, Mort's booth, and a parking meter. For helicopters. Out is +z (West St). */
function buildPier() {
    const g = new THREE.Group(); g.name = "HochPier"; const b = new Bag();
    b.cyl(6.3, 6.5, 0.1, "#7E8690", 0, 0.05, 0, {}, 40); b.box(2.2, 0.05, 10.5, "#A9A59A", 1.6, 0.03, 11.6); for (let i = 0; i < 6; i++) b.box(2.2, 0.055, 0.08, "#8E8A80", 1.6, 0.032, 7.2 + i * 1.75);
    for (let i = 0; i <= 8; i++) { const x = -11 + i * 2.75; b.cyl(0.06, 0.06, 1.1, "#37474F", x, 0.55, -9.4, {}, 8); if (i < 8) for (const y of [0.55, 1.05]) b.beam([x, y, -9.4], [x + 2.75, y, -9.4], 0.055, "#37474F"); }
    for (const x of [-8.6, 8.6]) { b.cyl(0.24, 0.3, 0.62, "#263238", x, 0.31, -8.4, {}, 12); b.cyl(0.34, 0.34, 0.14, "#37474F", x, 0.66, -8.4, {}, 12); }
    // the booth: one man wide, a window, a clock that is right about lunch
    b.box(1.7, 2.3, 1.5, "#F9A825", -6.6, 1.15, 5.6); b.box(1.95, 0.16, 1.75, "#263238", -6.6, 2.38, 5.6); b.box(1.2, 0.95, 0.08, "#2F3A44", -6.6, 1.55, 6.36); b.box(1.08, 0.84, 0.05, "#A9D4E6", -6.6, 1.55, 6.41, { m: "glass" }); b.box(1.35, 0.08, 0.34, "#ECEFF1", -6.6, 1.02, 6.5); b.box(1.7, 0.2, 1.52, "#263238", -6.6, 0.2, 5.6);
    // the meter, taller than any car needs, a coin in its slot since 1994, and the boot leaning on it: painted yellow, the size of a helicopter's foot
    b.cyl(0.07, 0.09, 1.7, "#90A4AE", 7.4, 0.85, 3.4, {}, 10); b.box(0.42, 0.62, 0.3, "#455A64", 7.4, 1.95, 3.4); b.cyl(0.21, 0.21, 0.3, "#455A64", 7.4, 2.26, 3.4, { rx: Math.PI / 2 }, 16); b.box(0.3, 0.2, 0.02, "#FFF6DC", 7.4, 2.16, 3.56); b.box(0.03, 0.15, 0.03, "#D63A34", 7.44, 2.16, 3.575, { rz: -0.6 }); b.box(0.12, 0.03, 0.03, "#FFD54F", 7.4, 1.85, 3.56);
    b.box(1.0, 0.14, 0.3, "#FDD835", 8.4, 0.16, 3.0, { ry: 0.4 }); b.box(0.16, 0.7, 0.3, "#FDD835", 8.0, 0.45, 3.15, { ry: 0.4, rz: 0.25 }); b.cyl(0.3, 0.3, 0.12, "#FDD835", 8.7, 0.46, 2.9, { rx: Math.PI / 2, ry: 0.4 }, 18); b.cyl(0.1, 0.1, 0.14, "#263238", 8.7, 0.46, 2.9, { rx: Math.PI / 2, ry: 0.4 }, 10);
    // painted lines: one space, HIS, the size of one helicopter, and a second for nobody
    for (const s of [-1, 1]) b.box(0.14, 0.02, 9.5, "#FFF6DC", s * 6.95, 0.02, 0); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; b.ball(0.09, "#9BE8A8", Math.cos(a) * 5.6, 0.14, Math.sin(a) * 5.6, { m: "glow" }, 6); }
    b.cyl(0.05, 0.07, 4.2, "#E8EEF2", 9.6, 2.1, -7.6, {}, 8); g.add(b.build("HochPierBody", { shadow: true }));
    const m = padMark(5.2, "2 HR MAX"); m.position.y = 0.115; m.rotation.z = Math.PI; g.add(m);
    const p = new Bag(); for (const s of [-1, 1]) p.box(0.14, 2.7, 0.14, "#455A64", 6.6 + s * 2.1, 1.35, 15.4); p.box(4.66, 1.56, 0.06, "#165F5D", 6.6, 2.1, 15.45); g.add(p.build("HochPierPosts"));
    const sg = board(4.6, 1.5, 768, (q, w, h) => { q.fillStyle = "#1F7A78"; q.beginPath(); q.roundRect(2, 2, w - 4, h - 4, 22); q.fill(); q.strokeStyle = "#FFD54F"; q.lineWidth = 6; q.beginPath(); q.roundRect(11, 11, w - 22, h - 22, 16); q.stroke(); words(q, "HOCH AIR", w / 2, h * 0.28, 66, "#FFD54F", w * 0.8); words(q, "HELIPORT (METERED)", w / 2, h * 0.56, 44, "#FFF6DC", w * 0.86); words(q, "NO STANDING. NO HOVERING.", w / 2, h * 0.82, 28, "#FFF6DC", w * 0.84); });
    sg.position.set(6.6, 2.1, 15.49); g.add(sg); g.userData.sign = sg;
    const sock = windsock(); sock.position.set(9.6, 4.1, -7.6); g.add(sock); g.userData.sock = sock;
    g.userData.solid = [[-6.6, 5.6, 1.15], [7.4, 3.4, 0.3], [8.4, 3.0, 0.5], [-8.6, -8.4, 0.35], [8.6, -8.4, 0.35], [4.5, 15.4, 0.2], [8.7, 15.4, 0.2], [9.6, -7.6, 0.25]]; for (let i = 0; i <= 14; i++) g.userData.solid.push([-11 + i * 1.57, -9.4, 0.5]); return g;
}

/** A lady's shoe, about 26 cm, into a bag. */
export function shoe(b, x, y, z, col, ry = 0) {
    b.sub(k => { k.ball(0.075, col, 0, 0.05, 0.1, { sx: 0.95, sy: 0.6, sz: 1.35 }, 10); k.box(0.1, 0.05, 0.17, col, 0, 0.055, -0.03, { rx: 0.25 }); k.ball(0.062, col, 0, 0.1, -0.1, { sx: 0.9, sy: 1.0, sz: 0.8 }, 8); k.box(0.035, 0.09, 0.035, "#212121", 0, 0.045, -0.12); k.ball(0.022, "#FFD54F", 0, 0.095, 0.13, {}, 6); }, x, y, z, { ry, s: 1.35 }); return b;
}
export function buildShoe(col = "#D81B60") { return shoe(new Bag(), 0, 0, 0, col).build("LostShoe", { shadow: true }); }
