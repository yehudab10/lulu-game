// 🎬🗼🎈 Three places for the three emptiest stretches of the lap (ci/polish-road, 2026-12-23: the lap driven by day and by night, a
// picture every 200 m): a drive-in movie in the desert, a lighthouse on the coast, a balloon field in the green. Each is as much a
// thing of the night as of the day. Same contract as build.js: { meshes, … }, positions in the world.
import * as THREE from "three";
import { Builder, flood, solid } from "./build.js";

const mesh = (B, mat, name, cast = true) => { const m = new THREE.Mesh(B.geometry(), mat); m.name = name; m.castShadow = cast; m.receiveShadow = mat.isMeshStandardMaterial === true; return m; };
export const LIT = () => new THREE.MeshBasicMaterial({ name: "landmarkLit", vertexColors: true, side: THREE.DoubleSide });
export const FILM = map => new THREE.MeshBasicMaterial({ map, fog: false });
/** Rings [radius, height] → a turned body round (x, z). */
function lathe(B, x, z, rings, n, col) {
    const p = (r, y, k) => [x + Math.cos(k / n * Math.PI * 2) * r, y, z + Math.sin(k / n * Math.PI * 2) * r];
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n; k++) B.face(p(rings[i][0], rings[i][1], k), p(rings[i][0], rings[i][1], k + 1), p(rings[i + 1][0], rings[i + 1][1], k + 1), p(rings[i + 1][0], rings[i + 1][1], k), col(i, k));
}

// ── 🎬 THE SCHLEP-IN: a screen the size of a house, rows of cars, a snack bar, the movie running all day and all night ──
export const DRIVEIN = { w: 24, h: 13, y: 4.2 };
/** Where the drive-in's things stand: along = up the road (+), off = farther from the road (+). */
export const DRIVEIN_CARS = [];
for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) if ((r * 5 + k) % 7 !== 3) DRIVEIN_CARS.push([-17 - r * 8, -9 + k * 4.6 + (r % 2) * 1.2]);
export function drivein(F, s, d) {
    const B = new Builder(), L = new Builder(), sd = Math.sign(d), H = F.h(s), h = H + Math.PI, D = DRIVEIN;      // (the screen looks back down the road at her)
    const at = (al, off, y = 0) => F.P(s + al, d + sd * off, y);
    const [x, , z] = at(0, 0), fx = Math.sin(h), fz = Math.cos(h), lx = Math.cos(h), lz = -Math.sin(h);
    B.add("box", x - fx * 0.5, D.y - 0.6, z - fz * 0.5, h, D.w + 1.4, D.h + 1.2, 0.7, "#f3efe6");
    for (const o of [-1, -0.33, 0.33, 1]) { const px = x + lx * o * D.w * 0.45 - fx * 1.4, pz = z + lz * o * D.w * 0.45 - fz * 1.4; B.add("box", px, 0, pz, h, 0.6, D.y + D.h, 0.6, "#8a4b3a"); B.beam(px, pz, px - fx * 5, pz - fz * 5, 0, 0.5, 0.4, "#8a4b3a"); }
    for (let i = 0; i < 25; i++) L.add("ico0", x + lx * (i / 24 - 0.5) * (D.w + 1.4) , D.y + D.h + 1.0, z + lz * (i / 24 - 0.5) * (D.w + 1.4), 0, 0.2, 0.2, 0.2, i % 2 ? "#ffd86b" : "#ff7a5c");
    // the cars, all looking at the screen
    const cols = ["#c0563f", "#3f78a8", "#e2b04a", "#6b9a5b", "#8c6aa8", "#d8d3c8", "#4c5560"];
    DRIVEIN_CARS.forEach(([al, off], i) => {
        const [cx, , cz] = at(al, off), q = H, c = cols[i % cols.length], sn = Math.sin(q), cs = Math.cos(q);
        B.add("box", cx, 0.35, cz, q, 1.8, 0.62, 4.3, c); B.add("box", cx - sn * 0.25, 0.95, cz - cs * 0.25, q, 1.55, 0.55, 2.1, "#2c3640"); B.add("box", cx - sn * 0.25, 1.48, cz - cs * 0.25, q, 1.5, 0.08, 1.9, c);
        for (const a of [-1.35, 1.35]) B.add("box", cx + sn * a, 0, cz + cs * a, q, 1.84, 0.62, 0.62, "#17191c");
        B.add("box", cx + cs * 1.7, 0, cz - sn * 1.7, q, 0.12, 1.25, 0.12, "#7d7a72"); B.add("box", cx + cs * 1.7, 1.2, cz - sn * 1.7, q, 0.3, 0.32, 0.2, "#d8d3c8");
    });
    // the snack bar, its window lit; the marquee by the road
    { const [bx, , bz] = at(-30, 17); B.add("box", bx, 0, bz, H, 8, 3.2, 5, "#d9694f"); B.add("box", bx, 3.2, bz, H, 9, 0.35, 6, "#f3efe6"); const [wx, , wz] = at(-30, 12.95); L.add("box", wx, 1.2, wz, H, 0.12, 1.2, 3.6, "#ffe3a1"); }
    const [mx, , mz] = at(-44, -13);
    for (const o of [-1, 1]) B.add("box", mx + lx * o * 2.6, 0, mz + lz * o * 2.6, h, 0.3, 3.4, 0.3, "#8a4b3a");
    B.add("box", mx, 3.0, mz, h, 6.8, 3.6, 0.4, "#8a4b3a");
    const c1 = document.createElement("canvas"); c1.width = 512; c1.height = 256; const g = c1.getContext("2d");
    g.fillStyle = "#c93f33"; g.fillRect(0, 0, 512, 84); g.fillStyle = "#fff6dd"; g.fillRect(0, 84, 512, 172); g.textAlign = "center"; g.fillStyle = "#ffe08a"; g.font = "bold 58px Georgia, serif"; g.fillText("THE SCHLEP-IN", 256, 62);
    g.fillStyle = "#221c1a"; g.font = "bold 46px Arial, sans-serif"; g.fillText("KVETCH & FURIOUS 7", 256, 148); g.font = "30px Arial, sans-serif"; g.fillText("BRING YOUR OWN PICKLE", 256, 206);
    const mt = new THREE.CanvasTexture(c1); mt.colorSpace = THREE.SRGBColorSpace; mt.anisotropy = 8;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 3.25), new THREE.MeshBasicMaterial({ map: mt })); board.position.set(mx + fx * 0.24, 4.8, mz + fz * 0.24); board.rotation.y = h; board.name = "landmark-marquee";
    // the movie
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 138; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const film = new THREE.Mesh(new THREE.PlaneGeometry(D.w, D.h), FILM(tex)); film.position.set(x - fx * 0.1, D.y + D.h / 2, z - fz * 0.1); film.rotation.y = h; film.name = "landmark-film";
    frameOf(cv.getContext("2d"), 0);
    return { meshes: [mesh(B, solid(), "landmark-drivein"), mesh(L, LIT(), "landmark-lit", false), board, film], film: { cv, tex, at: -1, x, z } };
}
/** Second t of the movie (18 s, round and round): a title, a chase, "INTERMISSION". */
export function frameOf(g, t) {
    const W = 256, H = 138; t = ((t % 18) + 18) % 18;
    if (t < 4) {
        g.fillStyle = "#1b1030"; g.fillRect(0, 0, W, H); g.fillStyle = "#ffcf4a"; g.textAlign = "center"; const k = Math.min(1, t / 0.8);
        g.font = `bold ${Math.round(30 * k + 2)}px Georgia, serif`; g.fillText("KVETCH &", 128, 58); g.fillText("FURIOUS 7", 128, 94); if (t > 1.6) { g.fillStyle = "#fff"; g.font = "13px Arial"; g.fillText("this time it's Bubbe", 128, 118); }
    } else if (t < 13.5) {
        const sky = t < 9 ? ["#f7a35c", "#5c3b7a"] : ["#7cc7ef", "#dff2fb"]; const q = g.createLinearGradient(0, 0, 0, 92); q.addColorStop(0, sky[1]); q.addColorStop(1, sky[0]); g.fillStyle = q; g.fillRect(0, 0, W, 92);
        g.fillStyle = "#6e5a8a"; for (let i = -1; i < 5; i++) { const x = i * 70 - (t * 16) % 70; g.beginPath(); g.moveTo(x, 92); g.lineTo(x + 38, 52 + (i & 1) * 12); g.lineTo(x + 80, 92); g.fill(); }
        g.fillStyle = "#3b3b42"; g.fillRect(0, 92, W, 46); g.fillStyle = "#f5d76b"; for (let i = 0; i < 7; i++) g.fillRect(i * 44 - (t * 150) % 44, 113, 24, 4);
        const b = Math.abs(Math.sin(t * 13)) * 2, cx = 168 + Math.sin(t * 1.3) * 18; g.fillStyle = "#ff3f97"; g.fillRect(cx - 28, 96 - b, 58, 13); g.beginPath(); g.moveTo(cx - 12, 97 - b); g.lineTo(cx - 4, 86 - b); g.lineTo(cx + 10, 97 - b); g.fill();
        g.fillStyle = "#6b3b1c"; g.beginPath(); g.arc(cx - 2, 86 - b, 7, 0, 7); g.fill(); g.fillStyle = "#17181b"; for (const o of [-17, 19]) { g.beginPath(); g.arc(cx + o, 110, 7, 0, 7); g.fill(); }
        // …and what's after her: a pickle, then Bubbe with the pot
        const px = 58 + Math.sin(t * 2.1) * 14, py = 80 - Math.abs(Math.sin(t * 7)) * 14;
        if (t < 9) { g.fillStyle = "#5f9a34"; g.beginPath(); g.ellipse(px, py, 17, 34, 0.2, 0, 7); g.fill(); g.fillStyle = "#111"; g.fillRect(px - 2, py - 14, 24, 7); }
        else { g.fillStyle = "#7b4fa0"; g.beginPath(); g.moveTo(px - 24, py + 32); g.lineTo(px, py - 14); g.lineTo(px + 24, py + 32); g.fill(); g.fillStyle = "#e8b991"; g.beginPath(); g.arc(px, py - 18, 11, 0, 7); g.fill(); g.fillStyle = "#e4e0da"; g.beginPath(); g.arc(px, py - 23, 11, Math.PI, 0); g.fill(); g.fillStyle = "#c23b2a"; g.fillRect(px + 14, py - 12, 26, 15); }
    } else {
        g.fillStyle = "#14324a"; g.fillRect(0, 0, W, H); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "bold 26px Georgia, serif"; g.fillText("INTERMISSION", 128, 46);
        g.strokeStyle = "#c98a3f"; g.lineWidth = 13; g.beginPath(); g.arc(128, 86 + Math.abs(Math.sin(t * 4)) * -8, 16, 0, 7); g.stroke(); g.font = "13px Arial"; g.fillStyle = "#ffe08a"; g.fillText("have a bagel. have two.", 128, 128);
    }
}

// ── 🗼 the lighthouse on the coast: a red and white tower, the keeper's house, a dock; the beam goes round after dark ──
export const LIGHT_Y = 26.4;
export function lighthouse(F, s, d) {
    const B = new Builder(), L = new Builder(), [x, , z] = F.P(s, d), sd = Math.sign(d), H = F.h(s), at = (al, off, y = 0) => F.P(s + al, d + sd * off, y);
    for (let i = 0; i < 16; i++) { const q = i * 2.4, r = 5.4 + (i * 37 % 5) * 0.8; B.add("ico0", x + Math.cos(q) * r, 0.2, z + Math.sin(q) * r, i, 1.5 + (i % 3) * 0.5, 0.9 + (i % 4) * 0.25, 1.4, i % 3 ? "#8b8a86" : "#a19c92"); }
    lathe(B, x, z, [[4.6, 0], [4.6, 1.2], [3.5, 1.2]], 16, () => "#c9c2b4");
    const R = []; for (let i = 0; i <= 8; i++) R.push([3.3 - i * 0.16, 1.2 + i * 2.85]); lathe(B, x, z, R, 18, i => (i % 2 ? "#f7f4ec" : "#c8372f"));
    lathe(B, x, z, [[2.0, 24], [3.1, 24.3], [3.1, 24.6], [1.6, 24.6]], 16, () => "#33363c");
    for (let k = 0; k < 14; k++) { const q = k / 14 * Math.PI * 2; B.add("box", x + Math.cos(q) * 2.95, 24.6, z + Math.sin(q) * 2.95, -q, 0.08, 1.0, 0.08, "#33363c"); }
    lathe(B, x, z, [[3.0, 25.6], [3.0, 25.7], [2.85, 25.7]], 16, () => "#33363c"); lathe(B, x, z, [[2.1, 28.2], [1.2, 29.6], [0.05, 30.3]], 14, () => "#c8372f"); for (let k = 0; k < 6; k++) { const q = k / 6 * Math.PI * 2; B.add("box", x + Math.cos(q) * 1.6, 24.6, z + Math.sin(q) * 1.6, -q, 0.14, 3.6, 0.14, "#33363c"); }
    L.add("ico0", x, LIGHT_Y, z, 0, 0.95, 1.25, 0.95, "#fff2b8");
    for (const [y, q] of [[7, 0.4], [13, 0.1], [19, 0.6]]) { const a = Math.atan2(F.P(s - 40, 0)[2] - z, F.P(s - 40, 0)[0] - x) + q * 0.4, r = 3.3 - (y - 1.2) / 2.85 * 0.16; L.add("box", x + Math.cos(a) * r, y, z + Math.sin(a) * r, -a, 0.2, 1.2, 0.8, "#ffe9a6"); }
    // the keeper's house, a fence, the dock and a boat pulled up
    { const [hx, , hz] = at(-11, 1); B.add("box", hx, 0, hz, H, 6, 3, 7.4, "#f2eee4"); for (const o of [-1, 1]) B.face([hx + Math.cos(H) * o * 3.5 - Math.sin(H) * 4, 2.9, hz - Math.sin(H) * o * 3.5 - Math.cos(H) * 4], [hx + Math.cos(H) * o * 3.5 + Math.sin(H) * 4, 2.9, hz - Math.sin(H) * o * 3.5 + Math.cos(H) * 4], [hx + Math.sin(H) * 4, 5.2, hz + Math.cos(H) * 4], [hx - Math.sin(H) * 4, 5.2, hz - Math.cos(H) * 4], "#c8372f");
      const [wx, , wz] = at(-11, -2.05); L.add("box", wx, 1.1, wz, H, 0.1, 1.1, 1.5, "#ffe3a1"); }
    { const a = at(9, 5), b = at(9, 27); B.beam(a[0], a[2], b[0], b[2], 0.55, 2.0, 0.16, "#9a7b57"); for (let i = 0; i < 6; i++) for (const o of [-0.8, 0.8]) { const p = at(9 + o, 6 + i * 4); B.add("box", p[0], 0, p[2], H, 0.24, 1.2, 0.24, "#7a6044"); }
      const [bx, , bz] = at(4.5, 6); B.add("box", bx, 0.1, bz, H + 1.2, 1.7, 0.75, 4.4, "#2f6fa3"); B.add("box", bx, 0.85, bz, H + 1.2, 1.9, 0.14, 4.7, "#f7f4ec"); }
    // the beam: two long soft cones, seen at night only
    const cone = new THREE.CylinderGeometry(9, 0.7, 120, 18, 10, true); cone.translate(0, 60, 0); cone.rotateZ(-Math.PI / 2);
    const c2 = cone.clone().rotateY(Math.PI), P = new Float32Array([...cone.attributes.position.array, ...c2.attributes.position.array]), n = cone.attributes.position.count, C = new Float32Array(n * 6), I = [...cone.index.array, ...Array.from(c2.index.array, i => i + n)];
    for (let i = 0; i < n * 2; i++) { const k = Math.pow(Math.max(0, 1 - Math.abs(P[i * 3]) / 120), 2.4);      // (it thins out: no edge where it ends)
        C[i * 3] = k; C[i * 3 + 1] = k * 0.93; C[i * 3 + 2] = k * 0.7; }
    cone.dispose(); c2.dispose(); const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(P, 3)); bg.setAttribute("color", new THREE.BufferAttribute(C, 3)); bg.setIndex(I);
    const beam = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ name: "landmarkBeam", vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    beam.name = "landmark-beam"; beam.position.set(x, LIGHT_Y, z); beam.visible = false;
    const holder = new THREE.Group(); holder.name = "landmark-lamp"; holder.position.set(x, LIGHT_Y, z); beam.position.set(0, 0, 0); holder.add(beam);
    return { meshes: [mesh(B, flood(), "landmark-lighthouse"), mesh(L, LIT(), "landmark-lit", false), holder], beam, lamp: holder };
}

// ── 🎈 the balloon field: nine of them on their ropes over the grass, big as houses, glowing one after another at night ──
export const BALLOONS = [[-150, -52, 13, 1.0], [-95, -92, 24, 1.15], [-50, -44, 9, 0.85], [-8, -110, 32, 1.2], [30, -62, 17, 1.0], [78, -96, 27, 1.1], [118, -48, 11, 0.9], [170, -84, 21, 1.1], [215, -56, 15, 0.95]];
const HUES = ["#e2503f", "#f2b63c", "#3f8fd0", "#8a5bc0", "#4fae62", "#ef7fae", "#f08a3c", "#38b3a8", "#d9445f"];
export function balloons(F, s) {
    const K = new Builder(), R = [[0.35, 3.0], [1.7, 4.6], [3.6, 7.2], [4.6, 9.8], [4.5, 12.2], [3.5, 14.4], [1.8, 15.8], [0.05, 16.3]];
    lathe(K, 0, 0, R, 16, (i, k) => (i === 2 ? "#fbf6ea" : k % 2 ? "#ffffff" : "#c9c0b4"));
    K.add("box", 0, 0, 0, 0, 1.5, 1.15, 1.5, "#8a6238"); K.add("box", 0, 1.1, 0, 0, 1.66, 0.14, 1.66, "#5d4024"); for (const a of [-1, 1]) for (const b of [-1, 1]) K.add("box", a * 0.62, 1.2, b * 0.62, 0, 0.06, 2.0, 0.06, "#4a3a2a"); K.add("ico0", 0, 1.9, 0, 0, 0.3, 0.34, 0.3, "#f2c49a");
    const inst = new THREE.InstancedMesh(K.geometry(), flood(), BALLOONS.length); inst.name = "landmark-balloons"; inst.frustumCulled = false; inst.castShadow = false;
    const B = new Builder(), spots = BALLOONS.map(([al, d, y, k], i) => { const [x, , z] = F.P(s + al, d); inst.setColorAt(i, new THREE.Color(HUES[i % HUES.length])); B.add("box", x, 0, z, i, 0.07, y + 0.4, 0.07, "#6d5f4c"); B.add("box", x, 0, z, i, 1.5, 0.5, 1.5, "#9a8b74"); return [x, y, z, k]; });
    // the crew's van, a banner between two poles by the fence
    { const [x, , z] = F.P(s - 20, -27), H = F.h(s); B.add("box", x, 0.4, z, H, 2, 1.7, 4.8, "#f1ece0"); B.add("box", x, 0.9, z, H, 2.06, 0.4, 4.86, "#e2503f"); for (const a of [-1.5, 1.5]) B.add("box", x + Math.sin(H) * a, 0, z + Math.cos(H) * a, H, 2.05, 0.7, 0.7, "#17191c"); }
    return { meshes: [mesh(B, solid(), "landmark-balloonfield"), inst], balloons: inst, spots };
}
