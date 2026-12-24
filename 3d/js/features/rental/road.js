// features/rental/road.js — 🛣️ THE ROAD SOUTH, as geometry (roadmap 110 part 15): 4.4 km from Shuki's lot down to the lowest bench. s = metres from the lot,
// d = metres to the RIGHT of somebody driving south. South is the right-hand lane (d +1.9), north the other one (d −1.9); a shoulder each side. The land is the
// sherut's own recipes (sherut/outside.js), placed once by the metre and drawn only round her: one instanced draw a kind, whatever the length.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Parts, mats, person } from "../jerusalem/geo.js";
import { KINDS, LANDS, LIT, camel } from "../sherut/outside.js";
import { minibus } from "../sherut/model.js";

export const LEN = 4400, LANE = 1.9, HALF = 3.8, SHOULDER = 6.3, EDGE = 26;
/** Places on the road (s): two lights, Kilometer 101's lot, the bench at the end; its own happenings. */
export const AT = { lights: [170, 390], exit: 1150, tractor: 1500, camels: 2020, camera: 2330, k101: 2720, mattress: 3180, melons: 3560, end: 4310 };
/** The land by the metre. */
export const landAt = s => (s < 470 ? "white" : s < 1420 ? "plain" : s < 3820 ? "desert" : "sea");
const STEP = 5, N = LEN / STEP + 1, X = new Float32Array(N), Z = new Float32Array(N), HD = new Float32Array(N);
{ // straight through town and past Kilometer 101; long bends between, one good hairpinish pair down to the sea
    const bend = (s, a, w, k) => { const u = (s - a) / w; return u > 0 && u < 1 ? k * Math.sin(u * Math.PI) ** 2 : 0; }; let x = 0, z = 0, h = 0;
    for (let i = 0; i < N; i++) { const s = i * STEP; X[i] = x; Z[i] = z; HD[i] = h; const c = bend(s, 520, 330, 0.0042) - bend(s, 860, 300, 0.0056) + bend(s, 1240, 360, 0.0046) - bend(s, 1640, 330, 0.0062) + bend(s, 2060, 260, 0.003) + bend(s, 2960, 300, 0.0068) - bend(s, 3280, 320, 0.0078) + bend(s, 3640, 260, 0.0098) - bend(s, 3920, 260, 0.0092); h += c * STEP; x += Math.sin(h) * STEP; z += Math.cos(h) * STEP; }
}
/** The point (s, d) → { x, z, h (the way south) } */
export function at(s, d = 0, o = {}) { const u = Math.max(0, Math.min(N - 1.001, s / STEP)), i = Math.floor(u), f = u - i, over = s < 0 ? s : s > LEN ? s - LEN : 0; const h = HD[i] + (HD[i + 1] - HD[i]) * f; o.h = h; o.x = X[i] + (X[i + 1] - X[i]) * f - Math.cos(h) * d + Math.sin(h) * over; o.z = Z[i] + (Z[i + 1] - Z[i]) * f + Math.sin(h) * d + Math.cos(h) * over; return o; }
const _p = {};
/** Where (x, z) is on the road, looked for near `hint`. → { s, d, h } */
export function nearest(x, z, hint, o = {}) {
    let s = hint; for (let k = 0; k < 6; k++) { at(s, 0, _p); const dx = x - _p.x, dz = z - _p.z, e = dx * Math.sin(_p.h) + dz * Math.cos(_p.h); s += e; if (Math.abs(e) < 0.02) break; }
    at(s, 0, _p); o.s = s; o.h = _p.h; o.d = (x - _p.x) * -Math.cos(_p.h) + (z - _p.z) * Math.sin(_p.h); return o;
}
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

export class Road {
    constructor(set, { low = false, tint = new THREE.Color("#fff"), night = 0 } = {}) {
        const own = o => set.own(o), G = this.group = new THREE.Group(); set.add(G); this.low = low; this.tint = tint; this.R = rnd(4711);
        this.mat = own(new THREE.MeshLambertMaterial({ vertexColors: true, color: tint })); this.cols = [];
        // the ground follows her (its colour is the land's); the road + its shoulders are one ribbon
        this.ground = new THREE.Mesh(own(new THREE.PlaneGeometry(760, 760)), own(new THREE.MeshLambertMaterial({ color: "#aaa", map: own(speckle()) }))); this.ground.rotation.x = -Math.PI / 2; this.ground.position.y = -0.06; this.ground.material.map.repeat.set(95, 95); G.add(this.ground);
        const tex = own(roadTex()); const m = new THREE.Mesh(own(ribbon(-SHOULDER - 0.5, SHOULDER + 0.5)), own(new THREE.MeshLambertMaterial({ map: tex, color: tint }))); m.frustumCulled = false; m.receiveShadow = true; m.name = "RoadSouth"; G.add(m);
        // what stands by it
        this.kinds = {}; const put = (id, list, near = 330, back = 90) => { if (!list.length) return; const A = new Parts(); KINDS[id].make(A); const L = Object.values(A.lists).flat(), g = own(mergeGeometries(L, false)); for (const q of L) q.dispose(); const cap = Math.min(list.length, low ? 34 : 64), im = own(new THREE.InstancedMesh(g, this.mat, cap)); im.frustumCulled = false; im.name = "RS_" + id; G.add(im); if (night > 0.45 && LIT[id]) { const B = new Parts(); LIT[id](B); const q = Object.values(B.lists).flat(), li = own(new THREE.InstancedMesh(own(mergeGeometries(q, false)), this.lit || (this.lit = own(new THREE.MeshBasicMaterial({ vertexColors: true }))), cap)); li.instanceMatrix = im.instanceMatrix; li.frustumCulled = false; G.add(li); im.userData.lit = li; } list.sort((a, b) => a.s - b.s); this.kinds[id] = { im, list, cap, near, back, k: -1 }; };
        const R = this.R, L = {}; const free = (s, d) => !(Math.abs(s - AT.k101) < 62 && d > 0 && d < 60) && !(s > AT.end - 60 && d > 0) && !AT.lights.some(q => Math.abs(q - s) < 17);
        for (let s = -60; s < LEN + 140; s += 6) { const land = LANDS[landAt(s)].kinds; for (const id in land) { const K = KINDS[id]; if (K.even) continue; if (R() > land[id] * K.n / 90) continue; const e = R() < 0.5 ? -1 : 1, ex = id === "block" || id === "stoneHouse" ? 5 : 2.5, d = e * (K.near + ex + R() * (K.far - K.near)); if (landAt(s) === "sea" && e < 0 && Math.abs(d) > 16) continue; if (!free(s, d)) continue; const p = at(s + R() * 6, d); (L[id] = L[id] || []).push({ s, x: p.x, z: p.z, ry: K.face ? p.h + (e > 0 ? Math.PI / 2 : -Math.PI / 2) : R() * 6.28, k: 0.8 + R() * 0.45 }); if (["block", "house", "stoneHouse"].includes(id)) this.cols.push([p.x, p.z, 7]); else if (Math.abs(d) < 24 && ["palm", "ficus", "cypress", "acacia", "orchard", "rock"].includes(id)) this.cols.push([p.x, p.z, id === "rock" ? 0.9 : 0.4]); } }
        for (let s = 20; s < LEN; s += 42) { const p = at(s, -7.9); (L.pole = L.pole || []).push({ s, x: p.x, z: p.z, ry: p.h, k: 1 }); this.cols.push([p.x, p.z, 0.15]); }
        for (const id in L) put(id, L[id], id === "mesa" || id === "tower" ? 420 : 330, id === "mesa" ? 200 : 90);
        // the hills far off, all round her, always
        { const H = this.hills = own(new THREE.InstancedMesh(own(new THREE.SphereGeometry(1, 9, 5, 0, 6.3, 0, 1.57)), own(new THREE.MeshLambertMaterial({ color: tint })), 22)), M = new THREE.Matrix4(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = 270 + (i * 37) % 60; H.setMatrixAt(i, M.compose(new THREE.Vector3(Math.cos(a) * r, -4, Math.sin(a) * r), new THREE.Quaternion(), new THREE.Vector3(60 + (i * 23) % 40, 16 + (i * 17) % 22, 60))); } H.frustumCulled = false; G.add(H); }
        // the sea at the bottom of the road, on the left
        { const s = this.sea = new THREE.Mesh(own(new THREE.PlaneGeometry(520, 900)), own(new THREE.MeshLambertMaterial({ color: new THREE.Color("#4FB3B8").multiply(tint) }))); s.rotation.x = -Math.PI / 2; const p = at(LEN - 90, -278), h = at(LEN - 90).h; s.rotation.order = "YXZ"; s.rotation.y = h; s.position.set(p.x, -0.03, p.z); G.add(s); }
        // the places
        const A = new Parts(), GL = new Parts(); this.build(A, GL); const M = mats(), glow = own(new THREE.MeshStandardMaterial({ vertexColors: true, emissive: new THREE.Color("#FFB060"), emissiveIntensity: 0.25 + night * 0.8 })); for (const q of A.build(G, { solid: this.mat }, { cell: 260 }).concat(GL.build(G, { solid: glow }))) own(q.geometry); void M;
        this.signs(set, tint); this.lights = AT.lights.map(s => this.light(set, s));
    }
    /** Merge something modelled round (0, 0) into P at (s, d), turned `ry` from the way south. */
    stand(P, s, d, ry, fn) { const q = new Parts(); fn(q); const p = at(s, d); for (const [look, l] of Object.entries(q.lists)) for (const g of l) { g.rotateY(p.h + ry); g.translate(p.x, 0, p.z); (P.lists[look] = P.lists[look] || []).push(g); } return p; }
    build(A, G) {
        // Shuki's lot at the start: a container, a rope of flags, cars that are worse than hers
        this.stand(A, -6, 15, Math.PI / 2, P => { P.box(8, 2.7, 2.8, 0, 1.35, 0, "#D98A3A"); P.box(1.6, 1.2, 0.1, -1.8, 1.6, 1.42, "#33434D"); P.box(1, 2, 0.1, 1.4, 1, 1.42, "#F4EAD0"); P.box(6, 0.9, 0.12, 0, 3.2, 1.3, "#B0352A"); for (let i = 0; i < 9; i++) P.box(0.5, 0.34, 0.03, -4 + i, 3.9 - Math.sin(i / 8 * 3.14) * 0.5, 2.6, ["#E8B93A", "#4E8C96", "#B0352A"][i % 3]); });
        // Kilometer 101, seen from the road: the same roof, wall, sign, pumps, van and camel as inside (km101/place.js)
        this.stand(A, AT.k101, 31, Math.PI / 2, P => {
            P.box(46, 0.03, 26, 0, 0.0, 12, "#C3A077"); P.box(18, 0.08, 12.4, 0, 0.04, -1, "#B25B3E"); for (const x of [-8.8, -3, 3, 8.8]) for (const z of [4.6, -7]) P.cyl(0.1, 0.12, 3.3, x, 1.65, z, "#4E7C86", 7); P.box(19.6, 0.16, 14, 0, 3.42, -1.2, "#9FB0B0"); for (let i = 0; i < 20; i++) P.box(0.98, 0.4, 0.04, -9.3 + i * 0.98, 3.24, 5.8, i % 2 ? "#B0503C" : "#EDE2C4"); P.box(17.6, 3.3, 0.3, 0, 1.65, -7.6, "#E6DCC2");
            for (const [x, z, c] of [[-4.6, 1.9, "#B0503C"], [0.2, 1.9, "#7A8C4A"], [-3.6, -2.4, "#4E6C96"], [6.2, -0.7, "#4E8C96"]]) { P.box(1.5, 0.08, 1.0, x, 0.76, z, c); person(P, x - 1, z, 1.57, { sit: true, seed: Math.round(x * 3 + 40) }); if (x < 5) person(P, x + 1, z, -1.57, { sit: true, seed: Math.round(x * 5 + 50) }); }
            P.box(6.4, 0.2, 2.6, 9.5, 3.5, 13.2, "#A8503C"); for (const x of [7.8, 11.2]) { P.cyl(0.08, 0.08, 3.4, x, 1.7, 12.3, "#8E9396", 6); P.box(0.7, 1.5, 0.45, x, 0.85, 13.2, "#4E7C86"); }
        });
        this.stand(A, AT.k101 + 13, 27, Math.PI / 2 + 0.9, P => camel(P, { sit: true })); this.stand(A, AT.k101 - 14, 17, 0, P => minibus(P, 0, 0, 0));
        for (const [ds, d, r] of [[0, 32, 9], [-8, 32, 5], [8, 32, 5], [-9.5, 17.8, 1.4], [-14, 17, 1.6], [-16, 17, 1.6]]) { const p = at(AT.k101 + ds, d); this.cols.push([p.x, p.z, r]); }
        // the end of the road: the lowest bench, a rail, a telescope nobody has a coin for
        this.stand(A, AT.end, -9.5, Math.PI / 2, P => { P.box(2.6, 0.1, 0.5, 0, 0.5, 0, "#8A5D38"); P.box(2.6, 0.5, 0.08, 0, 0.9, -0.24, "#8A5D38"); for (const x of [-1.1, 1.1]) P.box(0.12, 0.5, 0.45, x, 0.25, 0, "#6B6F72"); P.cyl(0.06, 0.09, 1.3, 2.4, 0.65, 0.7, "#6B6F72", 7); P.cyl(0.13, 0.16, 0.6, 2.4, 1.45, 0.7, "#4E7C86", 9, { rx: 1.3 }); for (let i = -6; i <= 6; i++) { P.cyl(0.05, 0.05, 1, i * 1.6, 0.5, 2.2, "#EDE2C4", 5); } P.box(19.4, 0.09, 0.09, 0, 1, 2.2, "#EDE2C4"); });
        this.stand(A, AT.end + 46, 0, 0, P => { P.box(13, 0.9, 0.4, 0, 0.5, 0, "#B0503C"); for (let i = 0; i < 6; i++) P.box(1.05, 0.5, 0.42, -5.4 + i * 2.15, 0.6, 0, "#F6EAD0"); }); { const p = at(AT.end + 46); for (const x of [-5, -2.5, 0, 2.5, 5]) { const q = at(AT.end + 46, x); this.cols.push([q.x, q.z, 1.3]); } void p; }
        // the camera on its pole, and a lay-by with a stand of watermelons
        this.stand(A, AT.camera, 7.6, 0, P => { P.cyl(0.08, 0.1, 3.4, 0, 1.7, 0, "#8E9396", 7); P.box(0.5, 0.42, 0.7, 0, 3.5, 0, "#D9B23C"); P.box(0.3, 0.24, 0.05, 0, 3.52, -0.37, "#15171A"); });
        for (let i = 0; i < 3; i++) { const s = [900, 2150, 3420][i]; this.stand(A, s, 11, 0, P => { P.box(3, 0.1, 1.2, 0, 0.8, 0, "#8A5D38"); for (let q = 0; q < 9; q++) P.sphere(0.3, -1.2 + (q % 5) * 0.6, 1.08 + (q > 4 ? 0.42 : 0), q % 2 * 0.35 - 0.1, "#2F7D3B", { sy: 0.85, seg: 7 }); for (const x of [-1.5, 1.5]) P.cyl(0.05, 0.05, 2.5, x, 1.25, -0.7, "#8E9396", 6); P.box(3.6, 0.07, 2.4, 0, 2.5, 0, "#B0352A"); person(P, 0.4, -0.9, 0, { seed: 7 + i }); }); }
        void G;
    }
    /** Green signs with places nobody will ever find; the brown ones have food. */
    signs(set, tint) {
        const own = o => set.own(o), S = [[455, "ALMOST THERE HILL", "2", 0], [700, "KFAR HUMMUS", "4", 0], [1090, "NOT HERE JUNCTION ↗", "", 0], [1340, "UPPER WHY", "9", 0], [1800, "KILOMETER 101 · THERE IS FOOD", "1", 1], [2560, "FOOD. SLOW DOWN. FOOD.", "", 1], [2960, "DOWN", "", 0], [3500, "STILL DOWN", "", 0], [4130, "THE LOWEST BENCH IN THE WORLD", "", 1]], back = [[4180, "UP", "", 0], [2960, "KILOMETER 101 · YOU FORGOT SOMETHING", "", 1], [1300, "THE CITY · IF YOU MUST", "", 0], [620, "SHUKI IS WAITING", "", 1]];
        const post = own((() => { const A = new Parts(); for (const x of [-1.7, 1.7]) A.cyl(0.07, 0.07, 3.2, x, 1.6, -0.06, "#9A9C99", 6); A.box(4.7, 1.55, 0.05, 0, 3.1, -0.05, "#8E918D"); const l = Object.values(A.lists).flat(); return mergeGeometries(l, false); })()), g = own(new THREE.PlaneGeometry(4.6, 1.45));
        const one = ([s, t, km, food], d, ry) => { const c = document.createElement("canvas"); c.width = 512; c.height = 162; const x = c.getContext("2d"); x.fillStyle = "#F6F6F0"; x.fillRect(0, 0, 512, 162); x.fillStyle = food ? "#7A4A22" : "#14633A"; x.fillRect(7, 7, 498, 148); x.fillStyle = "#fff"; x.textBaseline = "middle"; x.textAlign = km ? "left" : "center"; x.font = "700 50px Fredoka, Arial, sans-serif"; const w = t.split(" "), two = t.length > 15; const a = two ? w.slice(0, Math.ceil(w.length / 2)).join(" ") : t, b = two ? w.slice(Math.ceil(w.length / 2)).join(" ") : ""; x.fillText(a, km ? 26 : 256, two ? 54 : 82, km ? 390 : 470); if (b) x.fillText(b, km ? 26 : 256, 112, km ? 390 : 470); if (km) { x.textAlign = "right"; x.fillText(km, 488, 54); }
            const tx = own(new THREE.CanvasTexture(c)); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const o = new THREE.Group(), b1 = new THREE.Mesh(g, own(new THREE.MeshLambertMaterial({ map: tx, color: tint }))); b1.position.y = 3.1; o.add(b1, new THREE.Mesh(post, this.mat)); const p = at(s, d); o.position.set(p.x, 0, p.z); o.rotation.y = p.h + ry; this.group.add(o); (this.boards = this.boards || []).push({ o, s }); };
        for (const q of S) one(q, 9.2, Math.PI); for (const q of back) one(q, -9.2, 0);
    }
    light(set, s) {
        const own = o => set.own(o), mk = c => own(new THREE.MeshBasicMaterial({ color: c })), R = mk("#400"), Y = mk("#430"), Gn = mk("#041"), A = new Parts(); for (const d of [7.2, -7.2]) { const p = at(s + (d > 0 ? 9 : -9), d); this.cols.push([p.x, p.z, 0.2]); this.stand(A, s + (d > 0 ? 9 : -9), d, 0, P => { P.cyl(0.09, 0.11, 4.4, 0, 2.2, 0, "#5B5F62", 7); P.box(0.5, 1.5, 0.36, 0, 4.7, 0, "#1D1F22"); }); }
        // the crossing road
        this.stand(A, s, 0, 0, P => { P.box(120, 0.02, 9, 0, 0.012, 0, "#5B5D60"); for (const z of [-6.6, 6.6]) for (let i = 0; i < 7; i++) P.box(0.5, 0.012, 1.7, -3.3 + i * 1.1, 0.03, z, "#EFEFEA"); }); for (const q of A.build(this.group, { solid: this.mat })) own(q.geometry);
        const sph = own(new THREE.SphereGeometry(0.17, 10, 7)); for (const [d, f] of [[7.2, -1], [-7.2, 1], [-7.2, -1]]) [R, Y, Gn].forEach((m, i) => { const p = at(s + (d > 0 ? 9 : -9), d), o = new THREE.Mesh(sph, m);          // (the near one shows both ways: the far one hides behind what the GPS says)
            o.position.set(p.x + Math.sin(p.h) * 0.2 * f, 5.15 - i * 0.45, p.z + Math.cos(p.h) * 0.2 * f); this.group.add(o); });
        return { s, t: 0, red: true, set(red, soon) { R.color.set(red ? "#FF4030" : "#4A0E0A"); Y.color.set(red && soon ? "#FFC23A" : "#4A380E"); Gn.color.set(red ? "#0E3A1E" : "#3BE070"); } };
    }
    /** Round her at metre s: the instances near enough, the ground's colour, the hills. */
    update(s, x, z, dt) {
        const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), cell = Math.floor(s / 30);
        for (const id in this.kinds) { const K = this.kinds[id]; if (K.k === cell) continue; K.k = cell; let n = 0; const far = this.low ? K.near * 0.72 : K.near; const near = K.list.filter(q => Math.abs(q.s - s) < far); if (near.length > K.cap) near.sort((a, b) => Math.abs(a.s - s) - Math.abs(b.s - s)); for (const q of near) { if (n >= K.cap) break; Q.setFromAxisAngle(UP, q.ry); K.im.setMatrixAt(n++, M.compose(P.set(q.x, -0.03, q.z), Q, S.setScalar(q.k))); } K.im.count = n; if (K.im.userData.lit) K.im.userData.lit.count = n; K.im.instanceMatrix.needsUpdate = true; }
        const C = new THREE.Color(), l = LANDS[landAt(s)], k = Math.min(1, dt * 0.6 || 1); this.ground.material.color.lerp(C.set(l.ground).multiply(this.tint), k); this.hills.material.color.lerp(C.set(l.hill).multiply(this.tint), k);
        this.ground.position.x = x; this.ground.position.z = z; this.ground.material.map.offset.set(x / 8 % 1, -z / 8 % 1); this.hills.position.set(x, 0, z); this.sea.visible = s > 3300; for (const b of this.boards) b.o.visible = Math.abs(b.s - s) < 240;
    }
}
function ribbon(d0, d1) { const pos = [], uv = [], nor = [], idx = []; for (let i = -8; i < N + 24; i++) { const s = i * STEP; for (const [d, u] of [[d0, 0], [d1, 1]]) { const p = at(s, d); pos.push(p.x, 0, p.z); uv.push(u, s / 12); nor.push(0, 1, 0); } } const n = pos.length / 6; for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; }
function roadTex() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"), W = SHOULDER * 2 + 1, X0 = d => (d + W / 2) / W * 256, R = rnd(9); g.fillStyle = "#B89B72"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#77736B"; g.fillRect(X0(-SHOULDER), 0, X0(SHOULDER) - X0(-SHOULDER), 256); g.fillStyle = "#5C5E62"; g.fillRect(X0(-HALF - 0.1), 0, X0(HALF + 0.1) - X0(-HALF - 0.1), 256);
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${R() < 0.5 ? "0,0,0" : "255,255,255"},.05)`; g.fillRect(R() * 256, R() * 256, 2 + R() * 4, 4 + R() * 9); } g.fillStyle = "rgba(20,20,22,.16)"; for (const d of [-2.8, -1.1, 1.1, 2.8]) g.fillRect(X0(d) - 5, 0, 10, 256);
    g.fillStyle = "#EFEFEA"; g.fillRect(X0(-HALF), 0, 3, 256); g.fillRect(X0(HALF) - 3, 0, 3, 256); g.fillRect(126.5, 0, 3, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function speckle() { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), R = rnd(5); g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(90,70,40,${0.03 + R() * 0.08})`; g.beginPath(); g.ellipse(R() * 128, R() * 128, 1 + R() * 5, 1 + R() * 3, R() * 3, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
