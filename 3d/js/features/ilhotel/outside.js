// features/ilhotel/outside.js — the FRONTS, code-built from a town's data alone (ci/ilhotel). Everything is merged per
// material (jerusalem/geo.js Parts): a whole hotel is 3 draw calls (stone, windows that light at night, the sign).
//
// Each place is built in its DOOR's frame: x along the front, +z out of the door (toward the street), the front at z 0.
// A hotel fills its `lot` (the lot's corners projected on that frame give its width + depth); a hostel / a couch is a
// doorway set against the building that's already there (a portal, a door, a sign, a lamp).
import * as THREE from "three";
import { Parts, mats, person, thin } from "../jerusalem/geo.js";
import { STYLE, SIGNS } from "./data.js";

/** The door frame of a place: { u0, u1, n0 } — the lot's extent along the front (u) and back from it (n ≤ 0). */
export function frameOf(door, lot) {
    const ry = door.ry || 0, ux = Math.cos(ry), uz = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry);
    let u0 = 0, u1 = 0, n0 = 0;
    if (lot) {
        u0 = Infinity; u1 = -Infinity;
        for (const [x, z] of [[lot.x0, lot.z0], [lot.x1, lot.z0], [lot.x0, lot.z1], [lot.x1, lot.z1]]) {
            const dx = x - door.x, dz = z - door.z, u = dx * ux + dz * uz, n = dx * nx + dz * nz;
            u0 = Math.min(u0, u); u1 = Math.max(u1, u); n0 = Math.min(n0, n);
        }
    }
    return { u0, u1, n0, ux, uz, nx, nz };
}
/** Door-frame (u, n) → town-local {x, z}. */
export function toLot(door, u, n, out = {}) {
    const f = frameOf(door, null);
    out.x = door.x + u * f.ux + n * f.nx; out.z = door.z + u * f.uz + n * f.nz;
    return out;
}

/** A sign texture: lines drawn centred, Hebrew right-to-left (never mirrored). */
export function signTex(lines, w, h, { bg = "#1B1B1B", fg = ["#E8C766"], font = 120, sizes = null, border = null } = {}) {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = Math.max(64, Math.round(1024 * h / w));
    const g = c.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    if (border) { g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(10, 10, c.width - 20, c.height - 20); }
    g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((t, i) => {
        const size = Math.min(font * (sizes ? sizes[i] || 1 : i === 0 ? 1 : 0.6), c.height / lines.length * 0.78);
        g.font = `700 ${Math.round(size)}px Fredoka, Arial, sans-serif`;
        g.direction = /[֐-׿]/.test(t) ? "rtl" : "ltr";
        g.fillStyle = fg[Math.min(i, fg.length - 1)];
        g.fillText(t, c.width / 2, c.height * (i + 0.5) / lines.length, c.width - 40);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
function signMesh(group, own, lines, w, h, x, y, z, opts) {
    const tex = own(signTex(lines, w, h, opts));
    const m = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.15 })));
    m.position.set(x, y, z); group.add(m);
    return m;
}
const WIN_MAT = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.1, emissive: new THREE.Color("#FFD9A0"), emissiveIntensity: 0 });

/** Build place P (index.js › a place record) into `group` (already in the door's frame). → { cols: [[u, n, r]…], win (the
 *  windows' material: its emissiveIntensity follows the night), tris } */
export function buildFront(group, P, own) {
    if (P.kind === "hotel") return P.data.style === "tower" ? tower(group, P, own) : grand(group, P, own);
    return doorway(group, P, own);
}

// ── 🏰 the grand stone hotel (The King Dovid): a long stone block, the central tower, arched windows, a portico ──
function grand(group, P, own) {
    const S = STYLE.grand, F = frameOf(P.data.door, P.data.lot), A = new Parts(), W = new Parts(), cols = [];
    const half = Math.min(-F.u0, F.u1) - 0.5, u0 = -half, u1 = half, D = Math.min(26, -F.n0 - 0.5), Wd = u1 - u0, cu = 0;       // (symmetric about the door)
    const fl = S.floors, FH = 3.4, H = fl * FH + 1.6, stone = i => S.stone[i % S.stone.length];
    // the body: two wings + the taller middle (projects 1.6 m), a plinth, string courses, a heavy cornice, a parapet
    A.box(Wd, H, D, cu, H / 2, -D / 2, stone(0));
    const MW = Math.min(18, Wd * 0.34), MH = H + 2 * FH;
    A.box(MW, MH, D + 1.6, cu, MH / 2, -D / 2 + 0.8, stone(1));
    A.box(Wd + 0.3, 1.2, D + 0.3, cu, 0.6, -D / 2, "#CDB592");                              // the plinth
    for (let f = 1; f <= fl; f++) { const y = f * FH + 0.9; A.box(Wd + 0.16, 0.16, 0.2, cu, y, 0.06, S.trim); A.box(MW + 0.16, 0.16, 0.2, cu, y, 1.66, S.trim); }
    A.box(Wd + 0.6, 0.55, 0.9, cu, H + 0.1, -0.1, S.trim); A.box(Wd + 0.2, 0.7, 0.3, cu, H + 0.7, 0.12, stone(2));
    A.box(MW + 0.6, 0.55, 0.9, cu, MH + 0.1, 1.5, S.trim); A.box(MW + 0.2, 0.9, 0.3, cu, MH + 0.8, 1.72, stone(3));
    // the corners: rusticated quoins up both ends and the middle's edges
    for (const ue of [u0 + 0.3, u1 - 0.3, cu - MW / 2 + 0.3, cu + MW / 2 - 0.3]) {
        const proud = Math.abs(ue - cu) < MW / 2 ? 1.72 : 0.12, top = Math.abs(ue - cu) < MW / 2 ? MH : H;
        for (let y = 1.4; y < top - 0.4; y += 1.1) A.box(0.9, 0.5, 0.12, ue, y, proud, (y * 3 | 0) % 2 ? "#D9C29C" : "#E6D3B2");
    }
    // windows: tall, recessed, a stone sill + head; the ground floor round-arched; lit at night (W)
    const bays = Math.max(4, Math.floor((Wd - MW) / 2 / 3.1));
    const putWin = (u, y, z, w, h, arch) => {
        W.box(w, h, 0.12, u, y, z, "#2A2723");
        A.box(w + 0.3, 0.14, 0.26, u, y - h / 2 - 0.07, z + 0.06, S.trim);
        if (arch) A.arch(u, z + 0.04, 0, w / 2 + 0.06, y + h / 2 - 0.02, 0.18, 0.16, S.trim, 7);
        else A.box(w + 0.2, 0.18, 0.22, u, y + h / 2 + 0.09, z + 0.05, S.trim);
    };
    for (let f = 0; f < fl; f++) {
        const y = f * FH + (f === 0 ? 2.6 : 2.3), h = f === 0 ? 2.6 : 1.9;
        for (let b = 0; b < bays; b++) {
            const off = MW / 2 + 1.7 + b * 3.1;
            for (const s of [-1, 1]) { const u = cu + s * off; if (u < u0 + 1 || u > u1 - 1) continue; putWin(u, y, 0.07, 1.25, h, f === 0); }
        }
    }
    for (let f = 1; f < fl + 2; f++) for (const k of [-1, 0, 1]) { if (f === 1 && k === 0) continue; putWin(cu + k * MW / 3.4, f * FH + 2.3, 1.67, 1.3, 1.9, f === fl + 1); }
    // the portico: three arches on four columns over the door, a stone canopy, steps, two brass lamps
    const PZ = 3.0;
    for (const k of [-1.5, -0.5, 0.5, 1.5]) { const u = cu + k * 2.6; A.cyl(0.32, 0.36, 4.2, u, 2.3, PZ + 1.6, "#EFE3CC", 12); A.box(0.9, 0.3, 0.9, u, 4.5, PZ + 1.6, S.trim); A.box(0.85, 0.2, 0.85, u, 0.3, PZ + 1.6, "#D9C29C"); cols.push([u - cu, PZ + 1.6, 0.5]); }
    for (const k of [-1, 0, 1]) A.arch(cu + k * 2.6, PZ + 1.6, 0, 1.0, 4.4, 0.5, 0.32, S.trim, 9);
    A.box(10.9, 0.6, PZ + 2.2, cu, 5.25, PZ / 2 + 0.6, stone(2));
    A.box(11.3, 0.22, PZ + 2.6, cu, 5.65, PZ / 2 + 0.6, S.trim);
    for (let i = 0; i < 3; i++) A.box(10.4 - i * 0.5, 0.16, 1.0 - i * 0.25, cu, 0.08 + i * 0.16, PZ + 2.6 - i * 0.3 - 0.4, "#E3D3B4");
    A.box(10.4, 0.05, PZ + 1.8, cu, 0.03, PZ / 2 + 0.6, "#7A1F25");                                // the red runner
    // the doors (bronze + glass, a revolving drum) and the brass lamps either side
    // (on the middle's own front: they stood at z 0, buried in the stone, and the grandest hotel in town had a blank wall for a door)
    { const z = 1.64, lit = "#5A4A38";
      A.box(4.5, 3.5, 0.1, cu, 1.98, z, "#6E5122"); A.arch(cu, z + 0.05, 0, 1.75, 3.7, 0.3, 0.26, S.trim, 11);
      W.box(4.1, 0.62, 0.06, cu, 3.3, z + 0.05, lit);                                               // the light over the doors
      for (const k of [-1.5, -0.5, 0.5, 1.5]) {
          const u = cu + k * 1.02; W.box(0.86, 2.62, 0.06, u, 1.6, z + 0.05, lit);
          A.box(0.86, 0.3, 0.05, u, 0.42, z + 0.07, "#8C6A2E"); A.box(0.05, 0.9, 0.09, u + (k < 0 ? 0.33 : -0.33), 1.45, z + 0.12, "#E8C766");
      }
      for (let k = -2; k <= 2; k++) A.box(0.12, 2.75, 0.12, cu + k * 1.02, 1.62, z + 0.07, "#8C6A2E");
      A.box(4.3, 0.12, 0.14, cu, 2.97, z + 0.07, "#8C6A2E");
      for (const s of [-1, 1]) if (MW / 2 > 4.4) putWin(cu + s * 3.6, 2.4, z, 1.1, 2.4, true); }
    for (const s of [-1, 1]) { A.box(0.12, 1.4, 0.12, cu + s * 4.0, 0.7, PZ + 2.5, "#3B3026"); W.sphere(0.24, cu + s * 4.0, 1.55, PZ + 2.5, "#FFE9B0", { seg: 10 }); }
    // the forecourt: pale slabs, two cypresses in stone planters, a doorman at his post
    A.box(14, 0.04, 6.5, cu, 0.02, PZ + 3.2, "#EFE6D4");
    for (const s of [-1, 1]) {
        const u = cu + s * 6.5, z = PZ + 4.6;
        A.box(1.3, 0.8, 1.3, u, 0.4, z, "#D9C29C"); A.cyl(0.16, 0.2, 1.2, u, 1.2, z, "#5D4037", 6);
        A.cone(0.75, 6.0, u, 4.6, z, "#2F5A2E", 9); A.cone(0.55, 3.2, u, 6.8, z, "#3A6B37", 9);
        cols.push([u - cu, z, 0.8]);
    }
    person(A, cu + 2.0, PZ + 4.2, 0, { top: "#8D1B1B", bottom: "#1B1B1B", hat: "#1B1B1B", seed: 3 });
    // the sign over the portico: THE KING DOVID + the Hebrew under it, gold on navy
    const sign = signMesh(group, own, [P.name.toUpperCase(), P.he], 9.6, 2.0, cu, 7.3, PZ + 2.02, { bg: S.accent, fg: [S.gold, "#F3E8D3"], sizes: [1, 0.62], border: S.gold });
    sign.userData.sign = true;
    // the colliders: the front (a gap at the doors), the sides, the back
    const step = 2.0, r = 1.1;
    for (let u = u0; u <= u1 + 0.01; u += step) { if (Math.abs(u - cu) < 1.7) continue; cols.push([u - cu, -0.9, r]); cols.push([u - cu, -D + 0.9, r]); }
    for (let n = -D + 0.9; n <= -0.9 + 0.01; n += step) { cols.push([u0 - cu + 0.6, n, r]); cols.push([u1 - cu - 0.6, n, r]); }
    cols.push([0, -1.5, r]);          // (behind the doors: the lens stays out too)
    // (the frame's x was the lot's own; the place's group is centred on the door → shift everything by −cu along x)
    return finish(group, A, W, 0, cols, F);
}

/** The tower's street floor: the lobby seen through its glass (one drawn picture: the desk, the palms, the lamps, people), white frames, two sliding
 *  doors with a name over them, light under the canopy. It was one flat blue wall, and the ✋ on it said GO INTO THE SABABA SANDS. */
function lobbyFront(group, own, A, W, P, S, w, cu) {
    const z = -0.56, H = 4.2, c = document.createElement("canvas"); c.width = 2048; c.height = 304;
    const g = c.getContext("2d"), X = 2048, Y = 304, fl = 236;
    let gr = g.createLinearGradient(0, 0, 0, fl); gr.addColorStop(0, "#F3E3C4"); gr.addColorStop(1, "#D9C7A6"); g.fillStyle = gr; g.fillRect(0, 0, X, fl);
    gr = g.createLinearGradient(0, fl, 0, Y); gr.addColorStop(0, "#A9B7BC"); gr.addColorStop(1, "#D5DEDF"); g.fillStyle = gr; g.fillRect(0, fl, X, Y - fl);
    for (let i = 0; i < 13; i++) { const x = 80 + i * 158; g.fillStyle = "#FFF6DC"; g.beginPath(); g.arc(x, 44, 15, 0, 7); g.fill(); g.fillStyle = "#8D7B5E"; g.fillRect(x - 1.5, 0, 3, 30); g.fillStyle = "rgba(255,240,200,.35)"; g.beginPath(); g.ellipse(x, fl + 22, 52, 8, 0, 0, 7); g.fill(); }
    const pic = (x, c1, c2) => { g.fillStyle = "#fff"; g.fillRect(x, 78, 120, 78); g.fillStyle = c1; g.fillRect(x + 7, 85, 106, 40); g.fillStyle = c2; g.fillRect(x + 7, 121, 106, 28); };
    pic(150, "#8FD0EE", "#2E86B7"); pic(1330, "#FFB26B", "#3C6FA0"); pic(1750, "#BFE3F0", "#E8CF93");
    const palm = x => { g.fillStyle = "#B58A5A"; g.fillRect(x - 17, fl - 26, 34, 40); g.strokeStyle = "#6D4C41"; g.lineWidth = 7; g.beginPath(); g.moveTo(x, fl - 26); g.lineTo(x + 3, fl - 96); g.stroke(); g.strokeStyle = "#3E8E41"; g.lineWidth = 9; for (let k = 0; k < 7; k++) { const a = Math.PI + k / 6 * Math.PI; g.beginPath(); g.moveTo(x + 3, fl - 96); g.quadraticCurveTo(x + 3 + Math.cos(a) * 30, fl - 118 + Math.sin(a) * 20, x + 3 + Math.cos(a) * 58, fl - 82 + Math.sin(a) * 22); g.stroke(); } };
    for (const x of [90, 560, 830, 1230, 1560, 1960]) palm(x);
    g.fillStyle = S.accent; g.fillRect(600, fl - 52, 200, 58); g.fillStyle = "#fff"; g.fillRect(592, fl - 60, 216, 12);              // the desk
    g.fillStyle = "#5FA8C4"; g.fillRect(330, fl - 26, 150, 34); g.fillRect(330, fl - 56, 22, 60); g.fillStyle = "#FF8A65"; g.fillRect(1650, fl - 26, 150, 34); g.fillRect(1778, fl - 56, 22, 60);   // sofas
    const man = (x, top, bot, hair, k = 1) => { g.fillStyle = bot; g.fillRect(x - 13 * k, fl - 44 * k + 14, 26 * k, 46 * k); g.fillStyle = top; g.beginPath(); g.ellipse(x, fl - 58 * k + 14, 19 * k, 28 * k, 0, 0, 7); g.fill(); g.fillStyle = "#F0C8A0"; g.beginPath(); g.arc(x, fl - 100 * k + 14, 16 * k, 0, 7); g.fill(); g.fillStyle = hair; g.beginPath(); g.arc(x, fl - 105 * k + 14, 17 * k, Math.PI, 0); g.fill(); };
    man(700, "#0277BD", "#37474F", "#4E342E", 0.92); man(480, "#EF6C00", "#5D4037", "#212121"); man(1300, "#8E24AA", "#263238", "#6D4C41"); man(1360, "#00897B", "#37474F", "#212121", 1.04); man(1880, "#E53935", "#1A237E", "#C9A46A");
    // the glass over it: a cool tint and two slanted reflections
    g.fillStyle = "rgba(120,170,190,.20)"; g.fillRect(0, 0, X, Y); g.fillStyle = "rgba(255,255,255,.13)"; for (const x of [240, 1020, 1690]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 110, 0); g.lineTo(x - 50, Y); g.lineTo(x - 160, Y); g.fill(); }
    const tex = own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(own(new THREE.PlaneGeometry(w, H)), own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.32 })));
    m.position.set(cu, H / 2 + 0.05, z); m.name = "ILLobbyFront"; group.add(m);
    // the frames (not across the doors), a low sill, the doors: two glass leaves in white, long handles, a threshold, a mat
    const n = Math.round(w / 2.4); for (let i = 0; i <= n; i++) { const u = cu - w / 2 + i * w / n; if (Math.abs(u - cu) > 1.9) A.box(0.1, H, 0.12, u, H / 2, z + 0.06, S.trim); }
    for (const s of [-1, 1]) { const x0 = 1.75, L = w / 2 - x0; A.box(L, 0.28, 0.16, cu + s * (x0 + L / 2), 0.14, z + 0.08, "#C9CFCB"); A.box(L, 0.08, 0.12, cu + s * (x0 + L / 2), 3.0, z + 0.06, S.trim); }
    for (const s of [-1, 1]) {
        A.box(0.24, 3.3, 0.34, cu + s * 1.75, 1.65, z + 0.16, S.accent);
        const u = cu + s * 0.8; A.box(0.09, 2.8, 0.1, u - 0.74, 1.42, z + 0.16, "#FFFFFF"); A.box(0.09, 2.8, 0.1, u + 0.74, 1.42, z + 0.16, "#FFFFFF"); A.box(1.57, 0.12, 0.1, u, 2.8, z + 0.16, "#FFFFFF"); A.box(1.57, 0.2, 0.1, u, 0.12, z + 0.16, "#FFFFFF");
        A.box(0.05, 1.1, 0.08, cu + s * 0.2, 1.3, z + 0.25, S.gold);
        // a planter with a round bush either side of the way in, a ball lamp on each
        A.box(1.0, 0.6, 1.0, cu + s * 2.9, 0.3, 1.0, "#FFFFFF"); A.sphere(0.62, cu + s * 2.9, 1.0, 1.0, "#4E8A3A", { seg: 9 });
        W.sphere(0.2, cu + s * 2.2, 2.7, z + 0.34, "#FFE9B0", { seg: 9 });
    }
    A.box(3.3, 0.03, 1.9, cu, 0.035, z + 1.3, S.accent); A.box(3.9, 0.05, 0.5, cu, 0.03, z + 0.3, "#CFD8DC");
    signMesh(group, own, [P.name.toUpperCase()], 3.9, 0.62, cu, 3.55, z + 0.36, { bg: S.accent, fg: ["#FFFFFF"], font: 120 });
    // (white undersides: the grass's green bounce painted the canopy + the first balcony olive from below)
    const sm = own(new THREE.MeshStandardMaterial({ color: "#FFFFFF", emissive: "#D8D2C4", emissiveIntensity: 0.55, roughness: 0.9 }));
    for (const [sw, sd, y, zz] of [[w + 5.9, 4.1, 4.465, 2.0], [w + 2.1, 1.75, 7.48, 0.92]]) { const q = new THREE.Mesh(own(new THREE.PlaneGeometry(sw, sd)), sm); q.rotation.x = Math.PI / 2; q.position.set(cu, y, zz); group.add(q); }
    for (let i = -2; i <= 2; i++) W.box(0.9, 0.05, 0.4, cu + i * w / 5.5, 4.45, 1.6, "#FFF3D0");                                    // the lights under the canopy
}
// ── 🏙️ the white seafront tower (style "tower", e.g. Tel Aviv): a slab with balconies on every floor, a glass lobby ──
function tower(group, P, own) {
    const S = STYLE.tower, F = frameOf(P.data.door, P.data.lot), A = new Parts(), W = new Parts(), cols = [];
    const Wd = Math.min(30, 2 * Math.min(-F.u0, F.u1) - 1), D = Math.min(16, -F.n0 - 0.5), cu = 0;
    const fl = S.floors, FH = 3.1, H = fl * FH + 4.5;
    A.box(Wd, H - 4.5, D, cu, 4.5 + (H - 4.5) / 2, -D / 2, S.stone[0]);
    W.box(Wd - 1.2, 4.3, D - 1.2, cu, 2.15, -D / 2, "#8FB8CC");                              // the glass lobby under it
    for (const s of [-1, 1]) A.box(1.0, 4.5, 1.0, cu + s * (Wd / 2 - 0.5), 2.25, -0.5, S.trim);
    lobbyFront(group, own, A, W, P, S, Wd - 2.0, cu);
    for (let f = 1; f < fl; f++) {
        const y = 4.5 + f * FH;
        A.box(Wd + 0.2, 0.22, 1.8, cu, y - 0.1, 0.9, S.trim);                                     // the balcony slab
        A.box(Wd + 0.2, 0.9, 0.06, cu, y + 0.45, 1.78, "#BFE3F0");                               // its glass rail
        for (let b = -2; b <= 2; b++) W.box(Wd / 5 - 1.0, 2.3, 0.1, cu + b * Wd / 5, y + 1.35, 0.02, "#3C5A6A");
    }
    A.box(Wd + 0.6, 1.0, D + 0.6, cu, H + 0.5, -D / 2, "#E0E0D8");
    A.box(Wd + 4, 0.25, 4.2, cu, 4.6, 2.0, S.trim);                                               // the entrance canopy
    for (const s of [-1, 1]) { const u = cu + s * 7; thin(A.cyl(0.22, 0.3, 6, u, 3, 4.5, "#8D6E63", 7)); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; A.box(2.4, 0.05, 0.4, u + Math.cos(a) * 1.0, 6.1, 4.5 - Math.sin(a) * 1.0, k % 2 ? "#4E8A3A" : "#5E9E45", { ry: a, rz: -0.35 }); } cols.push([u - cu, 4.5, 0.6]); }
    signMesh(group, own, [P.name.toUpperCase(), P.he], 12, 1.6, cu, H + 2.0, 0.4, { bg: "#FFFFFF", fg: [S.accent, "#455A64"], sizes: [1, 0.62] });
    const step = 2.0, r = 1.1;
    for (let u = cu - Wd / 2; u <= cu + Wd / 2 + 0.01; u += step) { if (Math.abs(u - cu) < 1.7) continue; cols.push([u - cu, -0.9, r]); cols.push([u - cu, -D + 0.9, r]); }
    for (let n = -D + 0.9; n <= -0.9 + 0.01; n += step) { cols.push([-Wd / 2 + 0.6, n, r]); cols.push([Wd / 2 - 0.6, n, r]); }
    cols.push([0, -1.5, r]);          // (…and behind the doors: the lens slipped in through their gap as she turned away from them, nothing but the painted lobby in the picture)
    return finish(group, A, W, 0, cols, F);
}

// ── 🚪 a doorway set into the building that's there: the hostel (painted, flags, a backpacker) / the cousin's (an intercom) ──
function doorway(group, P, own) {
    const A = new Parts(), W = new Parts(), hostel = P.kind === "hostel", I = P.info || {}, cols = [[-1.45, -0.2, 0.4], [1.45, -0.2, 0.4]];
    const pan = I.panel || "#E2D2B2", sur = I.surround || "#D6C39C";                       // (stone in Jerusalem; white by the sea)
    A.box(3.4, 4.2, 0.5, 0, 2.1, -0.45, pan);                                         // a panel bridging to the wall behind
    for (const s of [-1, 1]) A.box(0.4, 3.0, 0.4, s * 0.95, 1.5, -0.05, sur);
    A.box(2.3, 0.45, 0.45, 0, 3.15, -0.05, sur);
    A.arch(0, -0.05, 0, 0.75, 3.35, 0.42, 0.3, sur, 7);
    // a place on an EMPTY lot brings its own little building (its data's `block`: { w, d, floors }) — white, shuttered
    if (P.data.block) {
        const b = P.data.block, fl = Math.max(2, b.floors | 0), FH = 3.2, H = fl * FH + 0.6, bw = Math.max(8, +b.w || 14), bd = Math.max(6, +b.d || 12), zc = -0.7 - bd / 2;
        A.box(bw, H, bd, 0, H / 2, zc, b.color || "#F6F4EE");
        A.box(bw + 0.3, 0.45, bd + 0.3, 0, H + 0.2, zc, "#E3E0D6");                           // the parapet
        A.box(3.2, 1.0, 1.6, bw / 2 - 2.4, H + 0.9, zc - 1.5, "#ECEFF1"); A.cyl(0.45, 0.45, 1.6, bw / 2 - 2.4, H + 2.0, zc - 1.5, "#CFD8DC", 10);   // the roof's solar heater
        const nW = Math.max(2, Math.floor(bw / 3.2));
        for (let f = 0; f < fl; f++) for (let k = 0; k < nW; k++) {
            const u = -bw / 2 + (k + 0.5) * bw / nW;
            if (f === 0 && Math.abs(u) < 2.4) continue;                                             // (the doorway)
            W.box(1.2, 1.5, 0.1, u, f * FH + 1.7, -0.66, "#3C5A6A");
            for (const s of [-1, 1]) A.box(0.42, 1.6, 0.08, u + s * 0.82, f * FH + 1.7, -0.62, I.shutter || "#4FA3B8");
            if (f > 0) A.box(1.9, 0.12, 0.7, u, f * FH + 0.85, -0.35, "#ECEAE2");                // a little balcony
        }
        for (let u = -bw / 2 + 1; u <= bw / 2 - 1 + 0.01; u += 2) { if (Math.abs(u) > 1.9) cols.push([u, -1.6, 1.0]); cols.push([u, -0.7 - bd + 0.9, 1.0]); }
        for (let n = -1.6; n >= -0.7 - bd + 0.9; n -= 2) { cols.push([-bw / 2 + 0.9, n, 1.0]); cols.push([bw / 2 - 0.9, n, 1.0]); }
    }
    A.box(1.5, 2.8, 0.1, 0, 1.4, -0.22, hostel ? "#1E88E5" : "#5D4037");                   // the door
    A.box(0.08, 0.3, 0.06, 0.55, 1.2, -0.15, "#C9A227");
    A.box(1.9, 0.12, 0.8, 0, 0.06, 0.3, "#CDB592");                                       // a step
    W.sphere(0.16, 1.25, 2.55, 0.05, "#FFE9B0", { seg: 8 });
    if (hostel) {
        const C = ["#E53935", "#FDD835", "#43A047", "#1E88E5", "#8E24AA", "#FB8C00"];
        for (let i = 0; i < 7; i++) A.cone(0.14, 0.3, -1.2 + i * 0.4, 5.3 - Math.abs(i - 3) * 0.03, 0.2, C[i % C.length], 3);
        A.box(0.5, 0.65, 0.28, 2.0, 1.25, 0.9, "#558B2F");                                // a backpack, on a backpacker
        person(A, 2.0, 0.6, Math.PI * 0.85, { top: "#FFB74D", bottom: "#455A64", seed: 7 });
        signMesh(group, own, I.sign || SIGNS.hostel, 2.8, 0.9, 0, 4.62, 0.0, { bg: "#FFF59D", fg: ["#D84315", "#1565C0"], sizes: [1, 0.7], border: "#D84315" });
    } else {
        A.box(0.22, 0.5, 0.08, -1.25, 1.35, -0.18, "#9E9E9E");                             // the intercom
        for (const s of [-1, 1]) { A.box(0.55, 0.5, 0.55, s * 1.35, 0.25, 0.5, "#B07A50"); A.sphere(0.4, s * 1.35, 0.8, 0.5, "#4E8A3A", { seg: 8 }); }
        signMesh(group, own, SIGNS.ruchie, 1.4, 0.45, 0, 3.9, 0.0, { bg: "#ECEFF1", fg: ["#1F2D63", "#1F2D63"], sizes: [1, 0.8] });
    }
    return finish(group, A, W, 0, cols, null);
}

function finish(group, A, W, du, cols, F) {
    const M = mats(), win = WIN_MAT();
    const inner = new THREE.Group(); inner.position.x = du; group.add(inner);
    const meshes = A.build(inner, M).concat(W.build(inner, { solid: win }));
    let tris = 0;
    for (const m of meshes) tris += (m.geometry.attributes.position.count / 3) | 0;
    group.traverse(o => { if (o.isMesh && o.parent === group) o.position.x += du; });
    return { cols, win, tris, F };
}
