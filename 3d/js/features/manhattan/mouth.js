// features/manhattan/mouth.js — THE TWO MOUTHS ON THE LAP: the Dead Battery Tunnel (A, lap 4,850, in heading +s) and the
// Hollandaise Tunnel (B, lap 11,100, in heading −s). Each: a slip road off the right shoulder, an approach road at d 50,
// the toll plaza across it (booths, arms, a canopy — toll.js runs them), the portal in a grassy berm and the tube stub
// alongside the highway (tube.js — the same model as in town). All of it in the lap's own (s, d), on every lap:
//   • the ground is a pure function (`paved`): asphalt she drives on;
//   • the walls are colliders, added to whichever highway chunk their s falls in (chunk:build);
//   • the meshes are ONE group per mouth copy, built when she's within ~900 m of it and dropped past ~1.2 km (or in a
//     town) — nothing costs anything while she's elsewhere.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { LAP, lapS, paved, worldMaterials } from "../../world.js";
import { MOUTHS, MOUTH, TOLL } from "./data.js";
import { buildTube } from "./tube.js";
import * as L from "../town/towns/manhattan-lines.js";

const M = MOUTH, RD = M.road.d;
const ss = x => x * x * (3 - 2 * x);
/** The slip's centre line d at u (smooth from the shoulder out to the approach). */
export const slipD = u => M.slip.d0 + (RD - M.slip.d0) * ss(Math.max(0, Math.min(1, (u - M.slip.u0) / (M.slip.u1 - M.slip.u0))));
/** Her mouth frame at lap s: { id, m, u } for the mouth whose footprint holds s (± pad), or null. */
export function mouthAt(s, pad = 0) {
    const ls = lapS(s);
    for (const m of Object.values(MOUTHS)) {
        let u = (ls - m.lap) * m.dir;
        if (u > LAP / 2) u -= LAP; if (u < -LAP / 2) u += LAP;
        if (u >= M.reserve.u0 - pad && u <= M.reserve.u1 + pad) return { id: m.id, m, u };
    }
    return null;
}
/** Is (u, d) on a mouth's asphalt? 2 = road, 0 = not. `dirm`: the mouth's dir (the plaza widens to the inbound right). */
export function mouthPaved(u, d, dirm) {
    const S = M.slip, R = M.road, P = M.plaza, T = M.tube;
    if (u >= S.u0 && u <= S.u1 && Math.abs(d - slipD(u)) <= S.half) return 2;
    if (u >= R.u0 && u <= R.u1) {
        let lo = RD - R.half, hi = RD + R.half;
        if (u >= P.u0 && u <= P.u1) { const w = P.wide * Math.min(1, Math.min(u - P.u0, P.u1 - u) / 12); if (dirm > 0) hi = Math.max(hi, RD + w); else lo = Math.min(lo, RD - w); }
        if (d >= lo && d <= hi) return 2;
    }
    if (u >= T.u0 && u <= T.u0 + T.len && Math.abs(d - RD) <= 7.3) return 2;
    return 0;
}
// the ground: she drives on it (the highway's own asphalt stops at the shoulder)
let ON = () => false;
paved.push((s, d) => {
    if (d < 8 || d > RD + 14 || !ON()) return 0;
    const at = mouthAt(s);
    return at ? mouthPaved(at.u, d, at.m.dir) : 0;
});

/** A copy of mouth `m` at lap metre S (the lap's n-th copy): the tube's path, the lap frame helpers. */
function frame(m, S) {
    const hw = ctx.world.highway;
    const sOf = u => S + m.dir * u;
    return {
        m, S, sOf,
        /** world point at mouth-frame (u, d) */
        pt: (u, d, o = {}) => hw.point(sOf(u), d, o),
        /** the tube: t from the portal in, r to the right of the way in */
        P: (t, r, o = {}) => hw.point(sOf(M.tube.u0 + t), RD + m.dir * r, o),
        /** the way-in heading at tube depth t */
        hIn: t => { const p = hw.point(sOf(M.tube.u0 + t), RD, {}); return p.h + (m.dir > 0 ? 0 : Math.PI); },
    };
}

// ── the meshes (one group per copy, built near her) ─────────────────────────
function band(F, u0, u1, dFn, y, mat, step = 4) {
    const n = Math.max(2, Math.ceil(Math.abs(u1 - u0) / step) + 1), pos = [], uv = [], idx = [], p = {};
    for (let k = 0; k < n; k++) {
        const u = u0 + (u1 - u0) * k / (n - 1), [a, b] = dFn(u);
        F.pt(u, a, p); pos.push(p.x, y, p.z); uv.push(0, u / 8);
        F.pt(u, b, p); pos.push(p.x, y, p.z); uv.push(1, u / 8);
        if (k) { const i = (k - 1) * 2; idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    // (winding depends on the side: two-sided asphalt is cheaper than thinking)
    const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true;
    return mesh;
}
function colorBoxes(list) {
    const geos = [];
    for (const [p, w, h, dp, color, ry, y] of list) {
        const g = new THREE.BoxGeometry(w, h, dp); g.rotateY(ry || 0); g.translate(p.x, (y || 0) + h / 2, p.z);
        const c = new THREE.Color(color), n = g.attributes.position.count, col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        geos.push(g.toNonIndexed()); g.dispose();
    }
    let total = 0; for (const g of geos) total += g.attributes.position.count;
    const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3);
    let o = 0;
    for (const g of geos) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(pos, 3)); out.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); out.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return out;
}

const COPIES = new Map();      // key "a:S" → { F, group, tube, parts, arms, lights, booth }
export const MOUTH_STATE = { copies: COPIES, built: 0, ms: 0, worst: 0 };

function buildCopy(m, S) {
    const t0 = performance.now();
    const F = frame(m, S), dir = m.dir, P = M.plaza, own = [];
    const group = new THREE.Group(); group.name = "MhMouth" + m.id.toUpperCase();
    const road = worldMaterials().road;
    const roadMat = road.clone ? road.clone() : road; roadMat.side = THREE.DoubleSide; own.push(roadMat);
    // the asphalt: the slip, the approach (+ the plaza's widening), the tube's floor
    const add = (mesh) => { group.add(mesh); if (mesh.geometry) own.push(mesh.geometry); return mesh; };
    add(band(F, M.slip.u0, M.slip.u1, u => [slipD(u) - M.slip.half, slipD(u) + M.slip.half], 0.035, roadMat));
    add(band(F, M.road.u0, M.road.u1, u => {
        let lo = RD - M.road.half, hi = RD + M.road.half;
        if (u >= P.u0 && u <= P.u1) { const w = P.wide * Math.min(1, Math.min(u - P.u0, P.u1 - u) / 12); if (dir > 0) hi = Math.max(hi, RD + w); else lo = Math.min(lo, RD - w); }
        return [lo, hi];
    }, 0.035, roadMat, 3));
    add(band(F, M.tube.u0 - 1, M.tube.u0 + M.tube.len, () => [RD - 7.3, RD + 7.3], 0.035, roadMat));
    // the paint + the plaza (one vertex-coloured mesh)
    const B = [], p = {};
    for (let u = M.road.u0; u < M.tube.u0 + M.tube.len; u += 2) {       // the double yellow down the middle
        if (u > P.u0 - 4 && u < P.u1 + 4) continue;
        for (const o of [-0.14, 0.14]) { F.pt(u + 1, RD + o, p); B.push([{ x: p.x, z: p.z }, 0.1, 0.02, 2.05, "#F2C230", p.h, 0.04]); }
    }
    for (let u = M.slip.u0 + 6; u < M.slip.u1; u += 2) { F.pt(u + 1, slipD(u + 1), p); B.push([{ x: p.x, z: p.z }, 0.12, 0.02, 2.1, "#F2C230", p.h + Math.atan2(slipD(u + 2) - slipD(u), 2) * -1 * dir, 0.04]); }
    // the canopy over the plaza, its columns, the islands, the booths (with Marv / Dolores in them)
    const cu = (P.canopy[0] + P.canopy[1]) / 2, cl = P.canopy[1] - P.canopy[0], dMid = RD + dir * 4.5;
    F.pt(cu, dMid, p); const hC = p.h;
    B.push([{ x: p.x, z: p.z }, 19, 0.7, cl, "#E6E1D6", hC, 5.6], [{ x: p.x, z: p.z }, 19.4, 0.5, cl + 0.4, m.id === "a" ? "#1E63B5" : "#F2C230", hC, 6.3]);
    const booths = [];
    for (const k of P.islands) {
        const di = RD + dir * k;
        F.pt(P.booths, di, p);
        B.push([{ x: p.x, z: p.z }, 1.3, 0.25, 14, "#D7D2C6", p.h, 0], [{ x: p.x, z: p.z }, 0.5, 5.4, 0.5, "#9E978A", p.h, 0.25]);
        // (yellow-and-black bumpers at the island's nose)
        const q = {}; F.pt(P.booths - 7.2, di, q); B.push([{ x: q.x, z: q.z }, 0.7, 0.7, 0.5, "#FBC02D", q.h, 0.25], [{ x: q.x, z: q.z }, 0.72, 0.16, 0.52, "#212121", q.h, 0.52]);
        if (k !== P.islands[P.islands.length - 1]) {
            // a booth with its windows OPEN (four corner posts, a waist-high wall, a roof): the collector shows
            const bc = m.id === "a" ? "#1E63B5" : "#C99A12";
            B.push([{ x: p.x, z: p.z }, 1.7, 1.1, 2.6, "#F4F1EA", p.h, 0.25]);
            for (const [a2, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const o = {}; F.pt(P.booths + b2 * 1.22, di + a2 * 0.78 * dir, o); B.push([{ x: o.x, z: o.z }, 0.16, 1.6, 0.16, "#F4F1EA", p.h, 1.35]); }
            B.push([{ x: p.x, z: p.z }, 1.9, 0.35, 2.9, bc, p.h, 2.95], [{ x: p.x, z: p.z }, 1.7, 0.08, 2.6, "#CFD8DC", p.h, 1.36]);
            booths.push({ x: p.x, z: p.z, h: p.h, k });
        }
    }
    const trim = new THREE.Mesh(colorBoxes(B), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
    trim.name = "MhPlaza"; add(trim); own.push(trim.material);
    // the canopy's ceiling, lit (a toll plaza is bright under its roof), and its lamp panels
    {
        const n = 6, pos = [], idx = [];
        for (let k = 0; k <= n; k++) { const u = P.canopy[0] + (cl * k) / n; for (const dd of [-9.4, 9.4]) { F.pt(u, dMid + dd, p); pos.push(p.x, 5.58, p.z); } if (k) { const i = (k - 1) * 2; idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
        const ceil = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#D8D3C6", side: THREE.DoubleSide, fog: true })); ceil.name = "MhCanopyCeiling"; add(ceil); own.push(ceil.material);
        const LP = [];
        for (const ld of P.lanes) for (let u = P.canopy[0] + 3; u < P.canopy[1] - 2; u += 6) { F.pt(u, RD + dir * ld, p); LP.push([{ x: p.x, z: p.z }, 1.6, 0.06, 2.2, "#FFF8E1", p.h, 5.5]); }
        const lamps = new THREE.Mesh(colorBoxes(LP), new THREE.MeshBasicMaterial({ vertexColors: true, fog: true })); lamps.name = "MhCanopyLamps"; add(lamps); own.push(lamps.material);
    }
    // over each inbound lane, on the canopy's front: what the lane is (lit boards)
    P.lanes.forEach((ld, i) => {
        F.pt(P.canopy[0] - 0.4, RD + dir * ld, p);
        const tex = laneTex(i === P.lanes.length - 1 ? "pass" : "toll");
        const b = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.1), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: true }));
        b.position.set(p.x, 4.85, p.z); b.rotation.y = p.h + (dir > 0 ? Math.PI : 0); group.add(b); own.push(b.geometry, b.material);
    });
    // the arms (one per inbound lane: pivot on the island to its right) + the lane lights
    const armMat = new THREE.MeshStandardMaterial({ color: "#F4F4F4", roughness: 0.6 }), armRed = new THREE.MeshStandardMaterial({ color: "#D32F2F", roughness: 0.6 });
    own.push(armMat, armRed);
    const arms = [], lights = [];
    P.lanes.forEach((ld, i) => {
        const piv = new THREE.Group();
        F.pt(P.arms, RD + dir * (P.islands[i] - 0.3), p);
        piv.position.set(p.x, 1.05, p.z);
        // (the arm lies across the lane, from the island toward the lane's left: −dir·d)
        const q = {}; F.pt(P.arms, RD + dir * (P.islands[i] - 3.2), q);
        piv.rotation.y = Math.atan2(q.x - p.x, q.z - p.z);
        const lift = new THREE.Group(); piv.add(lift);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 3.1), armMat); bar.position.z = 1.55; lift.add(bar); own.push(bar.geometry);
        for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.4), armRed); r.position.z = 0.5 + k * 1.0; lift.add(r); own.push(r.geometry); }
        group.add(piv); arms.push({ piv, lift, lane: ld, open: 0, want: 0, broken: false });
        F.pt(P.booths - 1.6, RD + dir * (P.islands[i] - 0.4), p);
        const lm = new THREE.MeshBasicMaterial({ color: "#D32F2F" }); own.push(lm);
        const lt = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.12), lm); lt.position.set(p.x, 3.4, p.z); lt.rotation.y = p.h; group.add(lt); own.push(lt.geometry);
        lights.push(lt);
    });
    // the tube + berm + portal
    const T = buildTube({ len: M.tube.len, P: F.P, style: m.id, berm: true, sign: m.id === "a" ? L.SIGNS.tunnelA.slice(0, 1).concat(["MANHATTAN", "NO LANE CHANGES · NO HONKING (we know)"]) : L.SIGNS.tunnelB.slice(0, 1).concat(["MANHATTAN", "it's yellow inside. don't ask."]), name: "MhLapTube" + m.id.toUpperCase() });
    group.add(T.group);
    // the toll board on the canopy's face (toward the way in)
    F.pt(P.canopy[0] - 0.6, dMid, p);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(18, 2.25), new THREE.MeshBasicMaterial({ map: signTex(m), side: THREE.DoubleSide }));
    sign.position.set(p.x, 7.75, p.z); sign.rotation.y = p.h + (dir > 0 ? Math.PI : 0); group.add(sign); own.push(sign.geometry, sign.material);
    ctx.scene.add(group);
    const ms = performance.now() - t0;
    MOUTH_STATE.built++; MOUTH_STATE.ms += ms; MOUTH_STATE.worst = Math.max(MOUTH_STATE.worst, ms);
    // (the collectors' heads: where their bubbles come from)
    const heads = P.islands.slice(0, -1).map(k => { const o = new THREE.Object3D(); F.pt(P.booths, RD + dir * k, p); o.position.set(p.x, 2.2, p.z); group.add(o); return o; });
    const people = [];
    // the collectors: a cartoon figure in each booth's window, facing the lane she pulls up in (Marv: blue uniform +
    // a cap; Dolores: brown cardigan, red hair) — code-built, one vertex-coloured mesh per mouth
    {
        const look = m.id === "a" ? { top: "#3949AB", hair: "#5D4037", cap: "#1A237E" } : { top: "#8D6E63", hair: "#C62828", cap: null };
        const F2 = [];
        for (const b of booths) {
            const fx = Math.cos(b.h) * dir, fz = -Math.sin(b.h) * dir;      // (toward the lane at the booth's left: −d)
            const at = (dx, y) => ({ x: b.x + fx * dx, z: b.z + fz * dx });
            F2.push([at(0.15), 0.62, 0.75, 0.42, look.top, b.h, 1.05], [at(0.15), 0.78, 0.18, 0.5, look.top, b.h, 1.62]);       // torso, shoulders
            F2.push([at(0.32), 0.17, 0.5, 0.17, look.top, b.h, 1.2]);                                                            // an arm on the sill
            F2.push([at(0.15), 0.4, 0.42, 0.4, "#F1C27D", b.h, 1.8], [at(0.1), 0.44, 0.14, 0.44, look.hair, b.h, 2.2]);         // head, hair
            if (look.cap) F2.push([at(0.15), 0.46, 0.14, 0.46, look.cap, b.h, 2.26], [at(0.42), 0.3, 0.05, 0.34, look.cap, b.h, 2.27]);   // cap + brim
            F2.push([at(0.36), 0.05, 0.08, 0.3, "#3E2723", b.h, 2.02]);                                                          // a mouth that talks a lot
        }
        if (F2.length) { const fm = new THREE.Mesh(colorBoxes(F2), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); fm.name = "MhCollectors"; add(fm); own.push(fm.material); people.push(fm, fm); }
    }
    return { F, m, S, group, tube: T, arms, lights, heads, people, dispose() { if (group.parent) group.parent.remove(group); T.dispose(); for (const x of own) x.dispose && x.dispose(); } };
}
const LANETEX = {};
function laneTex(kind) {
    if (LANETEX[kind]) return LANETEX[kind];
    const c = document.createElement("canvas"); c.width = 384; c.height = 136;
    const g = c.getContext("2d");
    g.fillStyle = kind === "pass" ? "#6A1B9A" : "#1B5E20"; g.fillRect(0, 0, 384, 136);
    g.strokeStyle = "#fff"; g.lineWidth = 6; g.strokeRect(5, 5, 374, 126);
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "800 46px Fredoka, Arial, sans-serif"; g.fillText(kind === "pass" ? "EASY-PEASY" : "TOLL " + TOLL.price + " 🪙", 192, 50, 360);
    g.font = "700 30px Fredoka, Arial, sans-serif"; g.fillText(kind === "pass" ? "pass only · roll through" : "stop at the booth", 192, 102, 360);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return (LANETEX[kind] = t);
}
let TOLLTEX = {};
function signTex(m) {
    if (TOLLTEX[m.id]) return TOLLTEX[m.id];
    const c = document.createElement("canvas"); c.width = 1024; c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = "#1B5E20"; g.fillRect(0, 0, 1024, 128); g.strokeStyle = "#fff"; g.lineWidth = 6; g.strokeRect(6, 6, 1012, 116);
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "800 58px Fredoka, Arial, sans-serif";
    g.fillText(`${m.id === "a" ? "DEAD BATTERY TUNNEL" : "HOLLANDAISE TUNNEL"} · TOLL ${TOLL.price} 🪙 · OUT IS FREE`, 512, 66, 990);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return (TOLLTEX[m.id] = t);
}

/** Each frame: keep the copies near her built, drop the far ones. → the live copies. */
export function tickMouths(on) {
    ON = on;
    const car = ctx.car, inTown = !!(ctx.town && ctx.town.active);
    const want = new Set();
    if (on() && car && !inTown && ctx.world && ctx.world.highway) {
        const s = car.s;
        for (const m of Object.values(MOUTHS)) {
            const n = Math.round((s - m.lap) / LAP), S = n * LAP + m.lap;
            if (Math.abs(s - S) < 900) want.add(m.id + ":" + S);
        }
    }
    for (const [k, c] of COPIES) if (!want.has(k) && !(c.keepT > performance.now())) { c.dispose(); COPIES.delete(k); }
    for (const k of want) if (!COPIES.has(k)) {
        const [id, S] = k.split(":"); COPIES.set(k, buildCopy(MOUTHS[id], +S));
    }
    return COPIES;
}
/** The live copy of mouth `id` nearest lap metre s (built now if it isn't). */
export function copyNear(id, s, build = true) {
    const m = MOUTHS[id], n = Math.round((s - m.lap) / LAP), S = n * LAP + m.lap, k = id + ":" + S;
    if (!COPIES.has(k) && build) COPIES.set(k, buildCopy(m, S));
    return COPIES.get(k) || null;
}
/** The pure tube frame of a copy (no meshes): for the swap. */
export const frameOf = (id, S) => frame(MOUTHS[id], S);

// ── the walls: colliders into whichever highway chunk their s falls in ──
const COLS = new Map();
function collidersOf(m, S) {
    const k = m.id + ":" + S;
    if (COLS.has(k)) return COLS.get(k);
    const F = frame(m, S), out = [], p = {};
    for (let t = 0; t <= M.tube.len; t += 2.5) for (const side of [-1, 1]) { F.P(t, side * 9.8, p); out.push({ s: F.sOf(M.tube.u0 + t), x: p.x, z: p.z, r: 1.0 }); }
    // the berm's foot either side of the portal + the far end
    for (let r = 9.8; r <= 24; r += 2) for (const side of [-1, 1]) { F.P(0, side * r, p); out.push({ s: F.sOf(M.tube.u0), x: p.x, z: p.z, r: 1.0 }); }
    for (let r = -9; r <= 9; r += 2) { F.P(M.tube.len, r, p); out.push({ s: F.sOf(M.tube.u0 + M.tube.len), x: p.x, z: p.z, r: 1.2 }); }
    // the booths' islands
    for (const k of M.plaza.islands) for (let u = M.plaza.booths - 6; u <= M.plaza.booths + 6; u += 1.5) { F.pt(u, RD + m.dir * k, p); out.push({ s: F.sOf(u), x: p.x, z: p.z, r: 0.55 }); }
    COLS.set(k, out);
    return out;
}
on("chunk:build", ({ chunk, s0, s1 }) => {
    if (!ON() || (ctx.town && ctx.town.active && !(ctx.town.attached))) return;
    if (s0 == null || s1 == null || !chunk.addCollider || chunk.district) return;
    for (const m of Object.values(MOUTHS)) {
        const n0 = Math.floor((s0 - 1000 - m.lap) / LAP), n1 = Math.ceil((s1 + 1000 - m.lap) / LAP);
        for (let n = n0; n <= n1; n++) {
            const S = n * LAP + m.lap;
            if (Math.max(S - 400, S + M.reserve.u0 * m.dir, S + M.reserve.u1 * m.dir) < s0 || Math.min(S + 400, S + M.reserve.u0 * m.dir, S + M.reserve.u1 * m.dir) > s1) continue;
            for (const c of collidersOf(m, S)) if (c.s >= s0 && c.s < s1) chunk.addCollider({ x: c.x, z: c.z, r: c.r, kind: "wall" });
        }
    }
});
/** The trees + houses + poles kept off both mouths, every lap (boot). */
export function reserveMouths(w) {
    for (const m of Object.values(MOUTHS)) for (let n = -2; n < 26; n++) {
        const S = n * LAP + m.lap, a = S + M.reserve.u0 * m.dir, b = S + M.reserve.u1 * m.dir;
        w.reserve(Math.min(a, b), Math.max(a, b), 1, M.reserve.dMin, M.reserve.dMax);
    }
}
