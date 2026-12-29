// features/apartments/view.js — 🪟 WHAT YOU PAY FOR UPSTAIRS: the world outside a flat's big window. Drawn from numbers alone (three.js and nothing else: Story Mode's
// page hangs the same window in the same wall). The front flats look over Ocean Parkway (the service road, the trees, the cars), the back ones over the yard; then
// roofs, treetops, more roofs, and from high up a line of ocean. The ground lies as far down as the floor really is.
//   buildView(own, { x, y, z, w, h, floor, front, unit, ground }) → { g, set(hour), update(dt, camera) }         (x, y, z: the middle of the opening, on the wall's face)
// HOW: rooms are cut open and the camera stands higher than their walls, so the city can't simply stand behind the house: its shader keeps only what is seen THROUGH the
// opening. And because the camera looks down into the room, all it would ever see is the sidewalk; the world tips with the camera just enough that the
// horizon stays in the upper part of the window. Close by the glass, at eye height, nothing is tipped.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const FAR = 400, C = new THREE.Color(), HZ = new THREE.Color("#C3D3DE");
const dice = s => { let x = s >>> 0; return () => { x = (x + 0x6D2B79F5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** By the hour: the tint on everything, the sky at the horizon and overhead, how many windows are lit. */
const SKY = [[0, "#2B3554", "#1E2A4A", "#0B1026", 1], [5.2, "#3A4364", "#3B4468", "#151C3A", 0.8], [6.6, "#C79A86", "#F2B38C", "#6E8FBF", 0.35], [8, "#F3EBDD", "#CFE3EE", "#6FAEDD", 0], [16.5, "#FFF6E4", "#D3E6EF", "#69AADB", 0], [18.2, "#E8A878", "#FFBE85", "#7C83B8", 0.35], [19.4, "#6E6286", "#C77F86", "#39406F", 0.85], [21, "#2F3A5C", "#26325A", "#0D1330", 1], [24, "#2B3554", "#1E2A4A", "#0B1026", 1]];
export function skyAt(h) { h = ((h % 24) + 24) % 24; let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= h) i++; const a = SKY[i], b = SKY[i + 1], k = (h - a[0]) / (b[0] - a[0]), m = (p, q) => new THREE.Color(p).lerp(new THREE.Color(q), k); return { tint: m(a[1], b[1]), low: m(a[2], b[2]), high: m(a[3], b[3]), lit: a[4] + (b[4] - a[4]) * k }; }

const VERT = "varying vec3 vC; varying vec3 vW; void main() { vC = color; vec4 p = modelMatrix * vec4(position, 1.0); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }";
const FRAG = `uniform vec3 tint; uniform vec4 hole; uniform float zw; varying vec3 vC; varying vec3 vW;
void main() { float t = (zw - cameraPosition.z) / (vW.z - cameraPosition.z); vec2 p = cameraPosition.xy + (vW.xy - cameraPosition.xy) * t; if (t <= 0.0 || p.x < hole.x || p.x > hole.y || p.y < hole.z || p.y > hole.w) discard;
gl_FragColor = vec4(vC * tint, 1.0);
#include <colorspace_fragment>
}`;
/** Faces into one mesh, their colors paler with the distance. Only what a window can see: a roof, a front, two sides. */
function pile() {
    const L = [], put = (g, c, haze = true) => { const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { C.set(c); if (haze) C.lerp(HZ, Math.min(0.78, Math.max(0, (-p.getZ(i) - 40) / 420))); a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; } n.setAttribute("color", new THREE.BufferAttribute(a, 3)); n.deleteAttribute("uv"); n.deleteAttribute("normal"); L.push(n); };
    const P = { L, put,
        flat(c, x0, x1, z0, z1, y) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, Math.max(1, Math.ceil(Math.abs(z1 - z0) / 60))); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); put(g, c); },
        front(c, w, h, x, y, z) { const g = new THREE.PlaneGeometry(w, h); g.translate(x, y, z); put(g, c); },
        side(c, d, h, x, y, z, s) { const g = new THREE.PlaneGeometry(d, h); g.rotateY(s * Math.PI / 2); g.translate(x, y, z); put(g, c); },
        house(wall, roof, w, h, d, x, z) { P.front(wall, w, h, x, h / 2, z + d / 2); C.set(wall).multiplyScalar(0.8); const s = "#" + C.getHexString(); P.side(s, d, h, x - w / 2, h / 2, z, -1); P.side(s, d, h, x + w / 2, h / 2, z, 1); P.flat(roof, x - w / 2, x + w / 2, z - d / 2, z + d / 2, h); },
        tree(c, r, x, y, z) { const g = new THREE.IcosahedronGeometry(r, 0); g.scale(1, 0.85, 1); g.translate(x, y, z); put(g, c); C.set(c).lerp(new THREE.Color("#E9F0C0"), 0.18); const t = "#" + C.getHexString(), k = new THREE.IcosahedronGeometry(r * 0.62, 0); k.translate(x - r * 0.18, y + r * 0.42, z + r * 0.1); put(k, t); },
        mesh(own, U) { const m = own(new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, vertexColors: true, toneMapped: false, side: THREE.DoubleSide })); return new THREE.Mesh(own(mergeGeometries(L, false)), m); } };
    return P;
}
const WALLS = ["#A5614A", "#B97A5B", "#C9B79C", "#8E5B4B", "#D8CBB4", "#9C7A66", "#B5A08A"], ROOFS = ["#5D5B59", "#6C6862", "#4F5256", "#7A736A", "#8A8780"], GREENS = ["#4E7E45", "#5E8E4C", "#6B9A55", "#44703F"], LIT = ["#FFE2A0", "#FFD27A", "#FFEFC8", "#FFC56B"];

export function buildView(own, { x = 0, y = 1.5, z = 0, w = 3, h = 1.6, floor = 2, front = true, unit = 1, ground = 5 } = {}) {
    const g = new THREE.Group(), R = dice(front ? 280 : 281), hole = { value: new THREE.Vector4(x - w / 2, x + w / 2, y - h / 2, y + h / 2) }, zw = { value: z }, U = { tint: { value: new THREE.Color("#fff") }, hole, zw }, UL = { tint: { value: new THREE.Color("#fff") }, hole, zw }, US = { tint: { value: new THREE.Color("#fff") }, hole, zw };
    g.name = "AptView"; g.position.set(x, y, z); const P = pile(), N = pile(), S = pile(), deep = -(ground + y), at = -10 + ((unit - 1) % 6) * 4;          // (the same city from every flat, seen from where that flat is)
    // the ground of it all: a street plan
    P.flat("#8D9482", -420, 420, -FAR, 0, 0); const rows = []; let z0;
    if (front) {
        P.flat("#B9B4A8", -300, 300, -8, 0, 0.02); P.flat("#7DA061", -300, 300, -5.4, -0.6, 0.03); P.flat("#55585C", -300, 300, -14.6, -8, 0.03); P.flat("#8AA86A", -300, 300, -20.6, -14.6, 0.04); P.flat("#C9C2B2", -300, 300, -18.4, -16.8, 0.05); P.flat("#4D5054", -300, 300, -35, -20.6, 0.03); P.flat("#8AA86A", -300, 300, -41, -35, 0.04); P.flat("#C9C2B2", -300, 300, -38.8, -37.2, 0.05); P.flat("#55585C", -300, 300, -47.6, -41, 0.03); P.flat("#B9B4A8", -300, 300, -52, -47.6, 0.02);
        for (let k = -36; k <= 36; k++) for (const q of [-24.2, -31.4]) P.flat("#D9D9D2", k * 7 - 1.4, k * 7 + 1.4, q - 0.09, q + 0.09, 0.05); P.flat("#E7C65A", -300, 300, -27.95, -27.65, 0.05);
        for (let k = -26; k <= 26; k++) for (const q of [-15.7, -19.8, -36, -40.2, -50.6, -6.4]) if (R() < 0.86) P.tree(GREENS[Math.floor(R() * 4)], 2.1 + R() * 1.5, k * 8 + R() * 3, 5.0 + R() * 2.4, q + R() - 0.5);
        for (let k = -9; k <= 9; k++) P.flat("#7A5A3E", k * 17 + 3, k * 17 + 5, -16.6, -16.2, 0.5); z0 = -58;
    } else {
        P.flat("#A8A296", -300, 300, -26, 0, 0.02); for (let k = -14; k <= 14; k++) { const a = k * 9; P.flat(k % 2 ? "#83A062" : "#9A9488", a - 4, a + 4, -25, -13, 0.04); P.front("#8C6E50", 8.6, 1.6, a, 0.8, -12.8); if (k % 3 === 0) P.tree(GREENS[(k + 21) % 4], 2.6, a + 1, 6.2, -19); for (let q = 0; q < 6; q++) if ((k * 5 + q * 3 + 90) % 4) P.front(["#E9E4DA", "#C96F6F", "#6F93C9", "#E3C464", "#FFFFFF"][(k + q + 20) % 5], 0.7, 1.0, a - 3 + q * 1.1, 4.4, -9.5); P.front("#4A4A4A", 8.6, 0.05, a, 4.95, -9.5); } z0 = -32;
    }
    // rows of houses, a street between every two of them, taller here and there; far off they are only roofs
    for (let q = z0, i = 0; q > (ground > 22 ? -285 : -FAR + 25); i++) {
        const d = i < 4 ? 13 : 20, wide = i < 4 ? 12 : i < 8 ? 22 : 36; let a = -170 - i * 22; rows.push(q);
        while (a < 170 + i * 22) { const ww = wide * (0.7 + R() * 0.6), tall = R(), hh = tall < 0.07 && i > 0 ? 18 + R() * 22 : tall < 0.24 ? 10 + R() * 6 : 6.5 + R() * 3.2; if (R() > 0.06) {
            const c = WALLS[Math.floor(R() * WALLS.length)]; P.house(c, ROOFS[Math.floor(R() * ROOFS.length)], ww - 0.8, hh, d, a + ww / 2, q - d / 2); if (hh > 16 && R() < 0.6) { P.house("#6D4C41", "#3E2723", 3, 4, 3, a + ww / 2, q - d / 2); }
            if (i < 9) for (let f = 0; f < Math.floor(hh / 3.1); f++) for (let e = 0; e < Math.floor(ww / 3.4); e++) { const wx = a + 1.8 + e * 3.4, wy = 1.9 + f * 3.1; P.front("#4C5F6C", 1.2, 1.5, wx, wy, q + 0.06); if (R() < 0.42) N.front(LIT[Math.floor(R() * 4)], 1.25, 1.55, wx, wy, q + 0.12); } else if (R() < 0.8) N.front(LIT[Math.floor(R() * 4)], 2, 1.6, a + ww / 2, hh * 0.6, q + 0.2);
        } a += ww; }
        for (let k = 0; k < (i < 5 ? 26 : 12); k++) P.tree(GREENS[Math.floor(R() * 4)], 2.6 + R() * 1.6 + i * 0.25, (R() - 0.5) * (360 + i * 40), 5.4 + R() * 2, q + 4 + R() * 2);
        q -= d + 15 + (i > 4 ? 12 : 0);
    }
    if (ground > 22) { const g2 = new THREE.PlaneGeometry(860, FAR - 306); g2.rotateX(-Math.PI / 2); g2.translate(0, 0.5, -(FAR + 306) / 2); P.put(g2, "#7FB4CC", false); P.flat("#D9CDA6", -430, 430, -308, -300, 0.5); }          // (from high up: the ocean)
    // lamps along the Parkway at night, and the sky all the way round
    if (front) for (let k = -14; k <= 14; k++) for (const q of [-21.2, -34.4]) { const s = new THREE.IcosahedronGeometry(0.5, 0); s.translate(k * 14 + 5, 8, q); N.put(s, "#FFE6B0", false); }
    const sg = new THREE.CylinderGeometry(FAR + 8, FAR + 8, 520, 32, 8, true, Math.PI / 2, Math.PI); sg.translate(0, 40, 0); S.put(sg, "#ffffff", false);
    const city = P.mesh(own, U), night = N.mesh(own, UL), sky = S.mesh(own, US), pos = sky.geometry.attributes.position, col = sky.geometry.attributes.color, world = new THREE.Group(); world.position.set(-at, deep, 0); world.add(city, night, sky); g.add(world);
    // cars on the Parkway
    const cars = []; let fleet = null; if (front) { const Q = pile(); Q.house("#FFFFFF", "#FFFFFF", 4.3, 1.4, 1.8, 0, 0); const geo = Q.L; const G2 = own(mergeGeometries(geo, false)); fleet = new THREE.Group(); const cc = ["#D8433B", "#F4F4F0", "#2E3B4E", "#E7B93C", "#6E9BC0", "#EC7FB0", "#3B7D57", "#8A8D91"]; for (let k = 0; k < 14; k++) { const m = own(new THREE.ShaderMaterial({ uniforms: { tint: { value: new THREE.Color(cc[k % 8]) }, hole, zw }, vertexShader: VERT, fragmentShader: FRAG, vertexColors: true, toneMapped: false, side: THREE.DoubleSide })); const o = new THREE.Mesh(G2, m), lane = k % 4; o.position.set((R() - 0.5) * 240, 0.3, [-22.4, -26, -29.6, -33.2][lane]); fleet.add(o); cars.push({ o, c: new THREE.Color(cc[k % 8]), v: (lane < 2 ? 1 : -1) * (11 + R() * 5) }); } world.add(fleet); }
    world.traverse(o => { if (o.isMesh) { o.userData.fadeOk = false; o.userData.noRay = true; o.raycast = () => { }; o.frustumCulled = false; o.castShadow = false; } });
    const V = { g, hour: null, floor,
        set(hour) { if (V.hour === hour) return; V.hour = hour; const s = skyAt(hour); U.tint.value.copy(s.tint); UL.tint.value.setScalar(1); night.visible = s.lit > 0.15; night.geometry.setDrawRange(0, Math.floor(night.geometry.attributes.position.count / 6 * Math.min(1, s.lit)) * 6);
            for (let i = 0; i < pos.count; i++) { const k = Math.max(0, Math.min(1, (pos.getY(i) + 10) / 190)); C.copy(s.low).lerp(s.high, Math.pow(k, 0.7)); col.setXYZ(i, C.r, C.g, C.b); } col.needsUpdate = true; for (const c of cars) c.o.material.uniforms.tint.value.copy(c.c).multiply(s.tint); },
        update(dt, cam) { const dz = cam.position.z - z, up = cam.position.y - (y + h * 0.36); g.visible = dz > 0.05; g.rotation.x = dz > 0.05 ? -Math.atan2(Math.max(0, up), dz) : 0; for (const c of cars) { c.o.position.x += c.v * dt; if (Math.abs(c.o.position.x) > 150) c.o.position.x -= Math.sign(c.v) * 300; } } };
    V.set(12); return V;
}
/** The window itself, in a wall whose face is at z: the frame, the sill, a radiator under it, a pane. */
export function buildWindow(own, { x, y, z, w, h, panes = 3 }) {
    const g = new THREE.Group(), L = [], box = (a, b, c, px, py, pz) => { const q = new THREE.BoxGeometry(a, b, c); q.translate(px, py, pz); L.push(q); }; g.name = "AptWindow";
    for (const s of [-1, 1]) { box(0.09, h + 0.18, 0.2, x + s * (w / 2 + 0.03), y, z - 0.03); box(w + 0.18, 0.09, 0.2, x, y + s * (h / 2 + 0.03), z - 0.03); } for (let i = 1; i < panes; i++) box(0.05, h, 0.08, x - w / 2 + i * w / panes, y, z - 0.06); box(w + 0.34, 0.06, 0.3, x, y - h / 2 - 0.05, z + 0.05);
    const f = new THREE.Mesh(own(mergeGeometries(L, false)), own(new THREE.MeshStandardMaterial({ color: "#FBFAF6", roughness: 0.6 }))); f.userData.keepClear = true; g.add(f);
    const pane = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), own(new THREE.MeshStandardMaterial({ color: "#DCEBF2", transparent: true, opacity: 0.07, roughness: 0.1, depthWrite: false }))); pane.position.set(x, y, z - 0.05); pane.name = "AptGlass"; pane.userData.fadeOk = false; g.add(pane); return g;
}
