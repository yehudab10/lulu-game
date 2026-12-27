// features/coach/model.js — 🚌 the Mazel Trails coach, code-built (like the dealers' showroom): one merged vertex-coloured
// body, one glass, one wheel set, one sign — 4–5 draw calls a coach, geometries shared by every coach on screen.
// Local frame: +z forward, +x = the driver's LEFT (three.js rotation.y = heading: the kerb side is −x), y up, floor 1.15.
// The INSIDE (only what a seated passenger sees: the rows of seats, the aisle, the racks, the coat over four seats, a hat
// box) is a separate group, built once and hung in the coach she's riding. LOW: no wheels' hubs, no inside racks.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { LOOK, NAME, TAG } from "./data.js";

export const DIM = { L: 12.2, W: 2.55, floor: 1.15, win0: 1.85, win1: 2.85, roof: 3.35 };
const box = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
function paint(g, hex) {
    const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    if (g.index) { const ng = g.toNonIndexed(); g.dispose(); return ng; }
    return g;
}
const merge = parts => { const m = mergeGeometries(parts.map(([g, hex]) => paint(g, hex)), false); return m; };

let SHARED = null;
function shared() {
    if (SHARED) return SHARED;
    const { L, W, floor, win0, win1, roof } = DIM, hl = L / 2, hw = W / 2, t = 0.07;
    const P = [];
    // the lower body: navy skirt, cream, the teal belt + gold stripe under the windows
    P.push([box(W, 0.55, L, 0, 0.62, 0), LOOK.skirt]);
    P.push([box(W, floor - 0.9, L, 0, (0.9 + floor) / 2, 0), LOOK.body]);
    for (const sx of [-1, 1]) {
        P.push([box(t, win0 - floor - 0.18, L, sx * (hw - t / 2), floor + (win0 - floor - 0.18) / 2, 0), LOOK.body]);
        P.push([box(t + 0.01, 0.14, L, sx * (hw - t / 2), win0 - 0.11, 0), LOOK.belt]);
        P.push([box(t + 0.012, 0.05, L * 0.98, sx * (hw - t / 2), win0 - 0.02, 0), LOOK.stripe]);
        // the window pillars (the glass behind them is one plane a side)
        for (let z = -hl + 0.35; z <= hl - 1.4; z += 1.55) P.push([box(t, win1 - win0, 0.16, sx * (hw - t / 2), (win0 + win1) / 2, z), LOOK.body]);
        P.push([box(t, roof - win1, L, sx * (hw - t / 2), (win1 + roof) / 2, 0), LOOK.body]);
    }
    // the door gap's frame (front right = −x), the roof, the back wall, the front: a dark panel under the windscreen
    P.push([box(W, 0.12, L, 0, roof + 0.06, 0), LOOK.roof]);
    P.push([box(W * 0.6, 0.22, 2.4, 0, roof + 0.2, -2.6), "#CFC6B0"]);            // (the air-con hump)
    P.push([box(W, roof - floor, t, 0, (floor + roof) / 2, -hl + t / 2), LOOK.body]);
    P.push([box(W, 0.4, t, 0, roof - 0.25, -hl - 0.01), LOOK.belt]);
    P.push([box(W, 1.25 - 0.35, t, 0, 0.8, hl - t / 2 + 0.012), LOOK.skirt]);      // (a hair in front of the skirt's own end: the two flickered)
    P.push([box(W, 0.25, t, 0, roof - 0.12, hl - t / 2), LOOK.body]);
    // lights + bumpers
    for (const sx of [-1, 1]) {
        P.push([box(0.42, 0.16, 0.05, sx * 0.85, 0.85, hl + 0.01), "#FFF6D5"]);
        P.push([box(0.32, 0.22, 0.05, sx * 0.95, 0.95, -hl - 0.02), "#C62828"]);
        P.push([box(0.12, 0.08, 0.45, sx * (hw + 0.1), 2.1, hl - 0.4), "#263238"]);       // (the mirrors)
    }
    P.push([box(W + 0.04, 0.22, 0.12, 0, 0.42, hl + 0.04), "#263238"], [box(W + 0.04, 0.22, 0.12, 0, 0.42, -hl - 0.04), "#263238"]);
    // the wheel wells' dark arches
    for (const z of [hl - 2.1, -hl + 2.6, -hl + 1.4]) for (const sx of [-1, 1]) P.push([box(0.04, 0.8, 1.25, sx * (hw + 0.005), 0.6, z), "#151515"]);
    const body = merge(P);
    for (const [g] of P) g.dispose();
    // glass: a plane each side, the windscreen, the back window
    const gl = [];
    for (const sx of [-1, 1]) { const g = new THREE.PlaneGeometry(L - 0.5, win1 - win0); g.rotateY(sx * Math.PI / 2); g.translate(sx * (hw - 0.05), (win0 + win1) / 2, -0.1); gl.push(g); }
    { const g = new THREE.PlaneGeometry(W - 0.2, 1.65); g.rotateX(-0.08); g.translate(0, 2.1, hl - 0.05); gl.push(g); }
    { const g = new THREE.PlaneGeometry(W - 0.5, 0.7); g.rotateY(Math.PI); g.translate(0, 2.55, -hl - 0.03); gl.push(g); }
    const glass = mergeGeometries(gl.map(g => g.index ? g.toNonIndexed() : g), false);
    // the wheels (six: a tag axle) — dark tyres with a light hub
    const wh = [];
    for (const z of [hl - 2.1, -hl + 2.6, -hl + 1.4]) for (const sx of [-1, 1]) {
        const g = new THREE.CylinderGeometry(0.5, 0.5, 0.32, 14); g.rotateZ(Math.PI / 2); g.translate(sx * (hw - 0.12), 0.5, z); wh.push([g, "#1A1A1A"]);
        const hb = new THREE.CylinderGeometry(0.24, 0.24, 0.34, 10); hb.rotateZ(Math.PI / 2); hb.translate(sx * (hw - 0.11), 0.5, z); wh.push([hb, "#B0BEC5"]);
    }
    const wheels = merge(wh);
    // the livery text: one canvas (shared), a plane on each side above the belt
    const can = document.createElement("canvas"); can.width = 1024; can.height = 128;
    const c2 = can.getContext("2d");
    c2.clearRect(0, 0, 1024, 128);
    c2.fillStyle = LOOK.belt; c2.font = "italic bold 88px Georgia, serif"; c2.textAlign = "left"; c2.fillText(NAME, 16, 92);
    c2.fillStyle = LOOK.stripe; c2.font = "bold 26px sans-serif"; c2.fillText(TAG.toUpperCase(), 560, 110, 452);          // (as wide as what is left of the side: it ran off the end)
    const ltex = new THREE.CanvasTexture(can); if ("colorSpace" in ltex) ltex.colorSpace = THREE.SRGBColorSpace;
    const lg = [];
    for (const sx of [-1, 1]) { const g = new THREE.PlaneGeometry(6.4, 0.8); g.rotateY(sx * Math.PI / 2); g.translate(sx * (hw + 0.012), 1.42, sx > 0 ? 0.3 : -0.3); lg.push(g); }
    const livery = mergeGeometries(lg, false);
    const lp = [];
    for (const sx of [-1, 1]) lp.push([box(0.4, 0.15, 0.03, sx * 0.85, 0.85, hl + 0.04), "#FFF3C8"], [box(0.3, 0.2, 0.03, sx * 0.95, 0.95, -hl - 0.05), "#FF3B30"]);
    const lamps = merge(lp);
    for (const [g] of lp) g.dispose();
    SHARED = {
        body, glass, wheels, livery, lamps,
        mLamps: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
        mBody: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.1, side: THREE.DoubleSide }),
        mGlass: new THREE.MeshStandardMaterial({ color: LOOK.glass, roughness: 0.1, metalness: 0.4, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
        mWheel: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }),
        mLivery: new THREE.MeshStandardMaterial({ map: ltex, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }),
    };
    return SHARED;
}

/** A coach: { obj, sign(text) } — obj.userData.coach = true. lite (LOW): no wheels mesh (the dark arches stand in). */
export function buildCoach(lite = false) {
    const S = shared(), g = new THREE.Group();
    g.name = "coach_bus"; g.userData.coach = true;
    const add = (geo, mat, name, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = shadow; m.receiveShadow = false; g.add(m); return m; };
    add(S.body, S.mBody, "CoachBody");
    add(S.glass, S.mGlass, "CoachGlass", false).renderOrder = 2;
    if (!lite) add(S.wheels, S.mWheel, "CoachWheels");
    add(S.livery, S.mLivery, "CoachLivery", false);
    // the destination sign over the windscreen (its own small canvas: "LAKEWOOD" / "BROOKLYN")
    const can = document.createElement("canvas"); can.width = 256; can.height = 48;
    const tex = new THREE.CanvasTexture(can); if ("colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace;
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.34), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    sg.position.set(0, DIM.roof - 0.28, DIM.L / 2 + 0.02); sg.name = "CoachSign"; g.add(sg);
    // the lamps: headlights + tail lights that shine by themselves, a little by day, strong after dark
    const lamps = new THREE.Mesh(S.lamps, S.mLamps); lamps.name = "CoachLamps"; g.add(lamps);
    let last = "";
    const sign = text => {
        if (text === last) return; last = text;
        const c = can.getContext("2d");
        c.fillStyle = "#0B0B0B"; c.fillRect(0, 0, 256, 48);
        c.fillStyle = "#FFB300"; c.font = "bold 30px monospace"; c.textAlign = "center"; c.fillText(text, 128, 35);
        tex.needsUpdate = true;
    };
    const dispose = () => { sg.geometry.dispose(); sg.material.dispose(); tex.dispose(); };
    return { obj: g, sign, dispose };
}

/** How much the inside shines by itself (cabin.js: the reading lamps after dark). */
export const GLOW = { value: 0.05 };
const INNER = {};
/** The inside, built once (hung in the coach she rides): 2 + 2 rows of seats with white headrest covers, the aisle's
 *  carpet, the luggage racks, the coat that saves four seats, a hat box. One merged mesh. */
export function buildInside(lite = false) {
    if (INNER[lite]) return INNER[lite];
    const { L, W, floor } = DIM, hl = L / 2, P = [];
    P.push([box(W - 0.16, 0.03, L - 0.3, 0, floor + 0.015, 0), LOOK.floor]);
    P.push([box(0.5, 0.035, L - 1.2, 0, floor + 0.03, -0.2), "#8D6E63"]);                    // (the aisle runner)
    for (let z = -hl + 1.2; z < hl - 1.6; z += 0.95) for (const x of [-1.0, -0.5, 0.5, 1.0]) {
        P.push([box(0.46, 0.12, 0.46, x, floor + 0.45, z), LOOK.seat]);
        P.push([box(0.46, 0.66, 0.1, x, floor + 0.82, z - 0.22), LOOK.seat]);
        P.push([box(0.4, 0.17, 0.115, x, floor + 1.08, z - 0.22), "#F5F5F5"]);                  // (the headrest cover)
    }
    if (!lite) for (const sx of [-1, 1]) P.push([box(0.42, 0.05, L - 1.6, sx * 0.98, 2.92, -0.3), "#90A4AE"], [box(0.04, 0.12, L - 1.6, sx * 0.78, 2.86, -0.3), "#78909C"]);
    // the walls and the ceiling as seen from a seat, the window posts, the lamps along the ceiling
    for (const sx of [-1, 1]) {
        P.push([box(0.02, DIM.win0 - floor, L - 0.2, sx * (W / 2 - 0.085), (floor + DIM.win0) / 2, 0), "#CFC7B2"], [box(0.03, 0.05, L - 0.2, sx * (W / 2 - 0.095), DIM.win0, 0), "#8D6E63"]);
        P.push([box(0.02, DIM.roof - DIM.win1, L - 0.2, sx * (W / 2 - 0.085), (DIM.roof + DIM.win1) / 2, 0), "#E9E1CC"]);
        for (let z = -hl + 0.35; z <= hl - 1.4; z += 1.55) P.push([box(0.03, DIM.win1 - DIM.win0, 0.18, sx * (W / 2 - 0.09), (DIM.win0 + DIM.win1) / 2, z), "#DCD3BC"]);
        P.push([box(0.12, 0.03, L - 2.2, sx * 0.55, DIM.roof - 0.03, -0.2), "#FFF3D0"]);
    }
    P.push([box(W - 0.2, 0.02, L - 0.2, 0, DIM.roof - 0.01, 0), "#E9E1CC"], [box(W - 0.2, DIM.roof - floor, 0.02, 0, (floor + DIM.roof) / 2, -hl + 0.1), "#CFC7B2"]);
    // the coat over four seats (two rows ahead, across the aisle), the hat box on the seat beside the bochur
    P.push([box(1.05, 0.08, 1.9, 0.75, floor + 0.55, 2.2), "#4E342E"], [box(1.0, 0.45, 0.06, 0.75, floor + 0.82, 1.3), "#4E342E"]);
    P.push([box(0.36, 0.3, 0.36, -0.5, floor + 0.66, -1.1), "#111111"]);
    // the driver's partition + dashboard
    P.push([box(W - 0.2, 0.9, 0.05, 0.4, floor + 0.5, hl - 1.05), "#455A64"], [box(W - 0.2, 0.35, 0.6, 0, floor + 0.15 + 0.6, hl - 0.4), "#263238"]);
    const geo = merge(P);
    for (const [g] of P) g.dispose();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
    mat.onBeforeCompile = sh => { sh.uniforms.uGlow = GLOW; sh.fragmentShader = "uniform float uGlow;\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uGlow;"); };
    mat.customProgramCacheKey = () => "coachInside";
    const m = new THREE.Mesh(geo, mat);
    m.name = "CoachInside";
    INNER[lite] = m;
    return m;
}
