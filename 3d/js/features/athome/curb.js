// features/athome/curb.js — FORTY EMPTY SPOTS (season 2, chapter 2: 2.5, 2.7): the curb of Ocean Parkway with nothing on it. Where the cars have stood the asphalt's clean and dark, everything between them is dust and leaves; white lines; and a lamp every few steps.
//   const S = curb(root, own, low, dim): the town's own meters, hung into its root · S.spots: { x, z, row } · S.near(x, z): the spot she's in, or null · S.tick(face): once a frame, face: the lens's turn in those meters · S.lamps: { x, z, gx }; dim(row, z): no lamp there
import * as THREE from "three";
import { models } from "../../models.js";
import { build, glows } from "./towtruck.js";
/** the two rows (the mall's side, the houses'), how long one spot is, how wide */
export const ROWS = [-235.9, -231.2], PITCH = 5.85, WIDE = 2.1;
/** Along the street: from here so many, twice in each row; Avenue K is between them */
export const RUNS = [[54.6, 14], [154.9, 6]];
const PI = Math.PI, rand = s => () => (s = (s * 16807) % 2147483647) / 2147483647, LEAF = ["#B98A3A", "#8C5F2C", "#C9A24A", "#7A6A34", "#A8662E"];
/** What a car leaves behind that stood there all fall: a clean dark place with soft corners, dust along its edge, one drop of oil */
function print(own) {
    const c = document.createElement("canvas"); c.width = 128; c.height = 320; const x = c.getContext("2d"), R = rand(7), box = (m, r) => { x.beginPath(); x.roundRect(m, m, 128 - 2 * m, 320 - 2 * m, r); };
    x.filter = "blur(5px)"; x.strokeStyle = "rgba(206,194,168,.15)"; x.lineWidth = 12; box(13, 22); x.stroke(); x.filter = "blur(3px)"; x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000"; box(17, 18); x.fill(); x.globalCompositeOperation = "source-over"; x.fillStyle = "rgba(9,10,18,.34)"; box(17, 18); x.fill();
    x.filter = "blur(1px)"; for (const [a, b, r] of [[66, 250, 6], [58, 238, 3.4], [71, 235, 2.4]]) { x.fillStyle = "rgba(4,4,9,.55)"; x.beginPath(); x.ellipse(a, b, r, r * 1.3, 0.3, 0, 7); x.fill(); } x.filter = "none";
    for (let i = 0; i < 500; i++) { const a = R() * 128, b = R() * 320; if (a > 20 && a < 108 && b > 20 && b < 300) continue; x.fillStyle = `rgba(214,200,170,${0.05 + 0.11 * R()})`; x.fillRect(a, b, 1.6, 1.6); }
    const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** where a lens stands low and still: nothing lies there right in front of it */
const LENSES = [[-233.1, 195.2], [-229.3, 203.2], [-231.3, 203.8]];
/** What lies about: along the curbstones and between where the cars were, never where one was */
function litter(own, spots, n) {
    const R = rand(11), P = [], K = [], C = new THREE.Color(), quad = (x, z, a, w, l, y) => { const s = Math.sin(a), k = Math.cos(a), p = [[0, -l], [w, -0.35 * l], [0.8 * w, 0.4 * l], [0, l], [-0.8 * w, 0.4 * l], [-w, -0.35 * l]].map(([u, v]) => [x + u * k + v * s, y, z - u * s + v * k]); for (const i of [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 5, 4]) { P.push(...p[i]); K.push(C.r, C.g, C.b); } };
    for (let i = 0; i < n; i++) { const row = R() < 0.5 ? 0 : 1, edge = R() < 0.62, run = RUNS[R() < 0.62 ? 0 : 1], z = run[0] - 2 + R() * (run[1] * PITCH + (run === RUNS[1] ? 14 : 4)), x = edge ? ROWS[row] + (row ? 1 : -1) * (1.06 + 0.10 * R()) : ROWS[row] + (R() - 0.5) * 2.6; if (!edge && spots.some(s => s.row === row && Math.abs(s.z - z) < 2.4 && Math.abs(s.x - x) < 1.0)) continue; C.set(LEAF[i % 5]).multiplyScalar(0.8 + 0.4 * R()); if (LENSES.some(([a, b]) => Math.hypot(a - x, b - z) < 3.6)) continue; quad(x, z, R() * 6.3, 0.024 + 0.016 * R(), 0.042 + 0.026 * R(), 0.044 + 0.004 * R()); }
    const g = own(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); return new THREE.Mesh(g, own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })));
}
export function curb(root, own, low, dim = () => false) {
    const spots = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0), put = (m, i, x, y, z, a = 0) => m.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromAxisAngle(Y, a), s)), over = (g, m, k, o) => { const i = new THREE.InstancedMesh(own(g), own(m), k); i.frustumCulled = false; i.renderOrder = o; root.add(i); return i; };
    for (let row = 0; row < 2; row++) for (const [from, n] of RUNS) for (let i = 0; i < n; i++) spots.push({ row, x: ROWS[row], z: from + (i + 0.5) * PITCH });
    const dark = over(new THREE.PlaneGeometry(WIDE, 4.9).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: print(own), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), spots.length, 1); spots.forEach((o, i) => put(dark, i, o.x, 0.040, o.z, o.row ? PI : 0));
    // the lines: across, and a short one along the lane at each end, as somebody has painted them once and never again
    const L = []; for (let row = 0; row < 2; row++) for (const [from, n] of RUNS) for (let i = 0; i <= n; i++) { const g = row ? -1 : 1, z = from + i * PITCH, c = ["#CFCBC0", "#BDB9AE", "#D6D2C8"][(i * 5 + row) % 3]; L.push(["box", ROWS[row] - g * 0.02, 0.060, z, WIDE, 0.004, 0.10, c], ["box", ROWS[row] + g * (WIDE / 2 - 0.05), 0.060, z, 0.10, 0.004, 0.9, c]); } const mat = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); root.add(new THREE.Mesh(own(build(L)), mat), litter(own, spots, low ? 1500 : 2600));
    // the lamps: the town's own, one to every other spot, over there and here in turn, and the pool of light each one throws on the clean place under it
    const lamps = []; for (const [[from], n] of [[RUNS[0], 8], [RUNS[1], 8]]) for (let i = 0; i < n; i++) { const z = from + i * 2 * PITCH, row = z > 200 ? 0 : i % 2, g = row ? -1 : 1; /* (past the awning only over there: nothing stands in front of who walks off) */ if (!dim(row, z)) lamps.push({ row, x: ROWS[row] - g * 1.65, z, gx: ROWS[row] + g * 0.55 }); }
    const T = models.town_lamp; if (T) { T.updateMatrixWorld(true); T.traverse(o => { if (!o.isMesh) return; const m = new THREE.InstancedMesh(o.geometry, o.material, lamps.length); m.frustumCulled = false; lamps.forEach((l, i) => m.setMatrixAt(i, M.compose(p.set(l.x, 0.05, l.z), q.setFromAxisAngle(Y, l.row ? -PI / 2 : PI / 2), s).multiply(o.matrixWorld))); root.add(m); }); }
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [k, a] of [[0, 0.85], [0.35, 0.52], [0.65, 0.2], [0.85, 0.05], [1, 0]]) gr.addColorStop(k, `rgba(255,255,255,${a})`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const pool = over(new THREE.PlaneGeometry(9.4, 8.2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: own(new THREE.CanvasTexture(c)), color: "#FFB868", transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), lamps.length, 2); lamps.forEach((l, i) => put(pool, i, l.gx, 0.05, l.z));
    const G = glows(lamps.length * 2, own), warm = new THREE.Color("#FFD79A"), deep = new THREE.Color("#7A4A1C"); root.add(G.mesh);
    /** One real lamp goes along with her: always the one she's nearest to, and it's dark halfway to the next */
    const real = new THREE.PointLight("#FFC98A", 0, 13, 1.2); root.add(real);
    return { spots, lamps, pool, real, near(x, z, r = 1.5) { let b = null, d = 1e9; for (const o of spots) { const a = Math.hypot((o.x - x) / r, (o.z - z) / 2.6); if (a < d) { d = a; b = o; } } return d < 1 ? b : null; },
        tick(face, x, z, k = 1) { G.clear(); for (const l of lamps) { G.put(l.gx, 6.05, l.z, 1.5, warm, face); G.put(l.gx, 6.05, l.z, 5.2, deep, face); } G.done(); let b = lamps[0]; for (const l of lamps) if (Math.abs(l.z - z) < Math.abs(b.z - z)) b = l; const u = Math.min(1, Math.abs(b.z - z) / PITCH); real.position.set(b.gx, 5.2, b.z); real.intensity = 26 * k * (1 - u * u * u); void x; } };
}
