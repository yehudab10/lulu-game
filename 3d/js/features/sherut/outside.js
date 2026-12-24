// features/sherut/outside.js — 🏜️ THE ROAD OUTSIDE A MOVING ROOM (roadmap 110): the land that goes by the sherut's windows, really there in 3D and
// moving past (+z = the way it goes; the ground at y = GY). Every kind of thing is ONE instanced draw; what stands ahead is of the land she's
// coming into, so Tel Aviv's white blocks thin out into fields, the fields climb into pines and terraces, the terraces into stone houses.
//   const O = new Outside(rt, { lands: ["white", "plain", …], k (0 noon … 1 night), low });   O.tick(dt, v m/s, u 0…1 of the trip)
//   O.event("reverse" | "mattress" | "honk" | "camel")      O.sign(texture i)      it lives and goes with the room (rt.own)
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Parts } from "../jerusalem/geo.js";
import { SIGNS } from "./data.js";

const GY = -0.62, SPAN = 260, BACK = -70;            // (the road's height under the van's floor · how far ahead things come from · where they are gone)
const C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** One merged vertex-coloured geometry out of a Parts recipe. */
function geo(fn) { const A = new Parts(); fn(A); const L = Object.values(A.lists).flat(), g = mergeGeometries(L, false); for (const x of L) x.dispose(); return g; }

/** The lands: the ground, the far hills, and what grows / stands there: [kind, how many of its slots are used (0…1)]. */
export const LANDS = {
    white: { ground: "#B9B39A", hill: "#C9CFC8", verge: "#A9B07E", kinds: { block: 1, palm: 0.7, ficus: 0.8, tower: 0.7, pole: 1 } },
    plain: { ground: "#B7B45E", hill: "#8FA878", verge: "#C2B56A", kinds: { orchard: 1, cypress: 0.5, house: 0.35, green: 0.6, bale: 0.7, pole: 1 } },
    hills: { ground: "#A39C63", hill: "#6F8A5C", verge: "#A89568", kinds: { pine: 1, terrace: 1, cypress: 0.7, rock: 0.7, house: 0.25, pole: 0.5 } },
    stone: { ground: "#C7B48C", hill: "#A9A078", verge: "#BBA77D", kinds: { stoneHouse: 1, cypress: 0.8, terrace: 0.5, olive: 0.7, pole: 1 } },
    coast: { ground: "#D8C68E", hill: "#A8C0C8", verge: "#C9BC84", kinds: { palm: 1, house: 0.6, bush: 0.8, pole: 1 } },
    desert: { ground: "#D9B27A", hill: "#C08E5E", verge: "#D2A871", kinds: { mesa: 1, rock: 1, acacia: 0.7, bush: 0.5, tent: 0.2, pole: 0.6 } },
    sea: { ground: "#D6BF98", hill: "#B98F74", verge: "#CDB48C", kinds: { mesa: 0.8, rock: 1, palm: 0.6, bush: 0.3 } },
};
/** kind → { n: slots, near / far: metres from the road's middle, s: size range, make(Parts), both? } */
const T = "#7A5A3A";
/** What glows in them after dark (a second draw of the same places). */
const WARM = "#FFD58A"; export const LIT = {
    block: A => { for (const [x, y] of [[-4, 2.4], [1.5, 5.4], [4.6, 5.4], [-2, 8.4], [3, 11.4], [-5, 11.4]]) { A.box(1.5, 0.9, 0.1, x, y, 5.72, WARM); A.box(0.1, 0.9, 1.5, x > 0 ? 6.72 : -6.72, y, x * 0.8, WARM); } },
    tower: A => { for (let i = 0; i < 26; i++) A.box(1.6, 1.3, 17.5, -7 + (i * 5) % 15, 7 + ((i * 7) % 9) * 6, 0, i % 3 ? WARM : "#CFE6FF"); },
    house: A => { for (const x of [-2.6, 2.6]) A.box(1.2, 1.0, 0.1, x, 1.8, 3.6, WARM); }, stoneHouse: A => { for (const [x, y] of [[-3.6, 2.2], [3.6, 2.2], [0, 5.6]]) A.box(1.2, 2.0, 0.1, x, y + 0.2, 4.62, WARM); },
    tent: A => { A.box(3.0, 1.4, 0.1, 0, 0.75, 2.98, "#FFB45A"); }, green: A => { A.cyl(2.5, 2.5, 24.1, 5.4, 0, 0, "#F2C7E8", 9, { rx: Math.PI / 2 }); }, pole: A => { A.box(0.7, 0.1, 0.3, -1.8, 7.72, 0, "#FFE9B0"); },
};
export const KINDS = {
    block: { n: 26, near: 17, far: 46, face: true, make: A => { A.box(13, 13, 11, 0, 6.5, 0, "#F1EEE4"); for (let y = 2.4; y < 12; y += 3) { A.box(13.3, 1.0, 11.3, 0, y, 0, "#7F9DAA"); A.box(5.5, 0.9, 1.5, -3, y - 1.1, 5.9, "#DDD8CA"); } A.box(1.8, 1.1, 1.8, 3, 13.8, 0, "#D9D4C6"); A.box(1.7, 0.1, 1.0, -2.4, 13.6, 1.2, "#2B4460", { rx: 0.6 }); A.cyl(0.4, 0.4, 1.2, -2.4, 14.1, 0.2, "#EDEDED", 8, { rz: Math.PI / 2 }); } },
    tower: { n: 8, near: 70, far: 120, make: A => { A.box(17, 58, 17, 0, 29, 0, "#9DBCCB"); for (let y = 4; y < 57; y += 6) A.box(17.3, 1.0, 17.3, 0, y, 0, "#DDE7EA"); } },
    palm: { n: 16, near: 8.5, far: 15, make: A => { A.cyl(0.16, 0.24, 6, 0, 3, 0, "#8B6B45", 6); for (let i = 0; i < 8; i++) { const a = i * 0.785; A.box(0.5, 0.07, 2.6, Math.sin(a) * 1.15, 6.0, Math.cos(a) * 1.15, i % 2 ? "#5E8F3E" : "#76A84C", { rx: 0.38, ry: a }); } } },
    ficus: { n: 14, near: 9, far: 15, make: A => { A.cyl(0.2, 0.3, 2.6, 0, 1.3, 0, T, 6); A.sphere(2.1, 0, 3.7, 0, "#4E7D3C", { sy: 0.75 }); A.sphere(1.3, 1.1, 3.3, 0.6, "#5D8F47", { sy: 0.8, seg: 6 }); } },
    orchard: { n: 54, near: 14, far: 62, make: A => { A.cyl(0.12, 0.16, 1.1, 0, 0.55, 0, T, 5); A.sphere(1.35, 0, 1.9, 0, "#4F8A3A", { sy: 0.9 }); for (const [x, y, z] of [[0.9, 2.1, 0.7], [-0.8, 1.7, 0.9], [0.3, 2.6, -0.9], [-0.9, 2.2, -0.6], [1.1, 1.6, -0.4]]) A.sphere(0.15, x, y, z, "#F39A27", { seg: 5 }); } },
    cypress: { n: 22, near: 11, far: 40, make: A => { A.cyl(0.12, 0.15, 0.7, 0, 0.35, 0, T, 5); A.cone(0.85, 7, 0, 4.0, 0, "#355F38", 7); } },
    pine: { n: 52, near: 12, far: 66, make: A => { A.cyl(0.16, 0.26, 3.2, 0, 1.6, 0, "#6D4E34", 5); A.sphere(1.9, 0, 4.4, 0, "#41703F", { sy: 0.62, seg: 7 }); A.sphere(1.2, 0.7, 5.3, 0.4, "#528249", { sy: 0.65, seg: 6 }); } },
    olive: { n: 26, near: 11, far: 38, make: A => { A.cyl(0.2, 0.36, 1.3, 0, 0.65, 0, "#7C6A52", 6); A.sphere(1.5, 0, 2.2, 0, "#8C9C74", { sy: 0.75 }); A.sphere(0.9, -0.9, 2.0, 0.5, "#7C8F66", { sy: 0.8, seg: 6 }); } },
    terrace: { n: 26, near: 18, far: 60, face: true, make: A => { for (let i = 0; i < 3; i++) { A.box(17, 1.1 + i * 1.5, 3.2, 0, 0.5 + i * 0.75, -i * 3.1, i % 2 ? "#CDBE97" : "#C2B187"); A.box(17, 0.12, 3.0, 0, 1.12 + i * 1.5, -i * 3.1, "#7F8F52"); } } },
    house: { n: 16, near: 24, far: 62, face: true, make: A => { A.box(8, 3.4, 7, 0, 1.7, 0, "#F3EFE4"); A.cone(6.6, 2.4, 0, 4.6, 0, "#C4603A", 4); A.box(1.1, 2.1, 0.1, 0, 1.05, 3.52, "#4A7A8C"); for (const x of [-2.6, 2.6]) A.box(1.3, 1.1, 0.1, x, 1.8, 3.52, "#6E8E9C"); A.cyl(0.35, 0.35, 1.1, 2.2, 5.3, 0, "#EDEDED", 7, { rz: Math.PI / 2 }); } },
    stoneHouse: { n: 34, near: 15, far: 52, face: true, make: A => { A.box(11, 9, 9, 0, 4.5, 0, "#E3D3AC"); A.box(11.4, 0.4, 9.4, 0, 9.1, 0, "#D2BF94"); for (const y of [2.2, 5.6]) for (const x of [-3.6, 0, 3.6]) { A.box(1.3, 1.8, 0.12, x, y, 4.52, "#6C7F86"); A.cyl(0.65, 0.65, 0.12, x, y + 0.9, 4.52, "#6C7F86", 8, { rx: Math.PI / 2 }); } A.box(3.4, 0.2, 1.2, 0, 4.3, 5.0, "#CDB98C"); A.cyl(0.4, 0.4, 1.2, -3, 9.9, 0, "#F2F2F2", 7, { rz: Math.PI / 2 }); } },
    green: { n: 12, near: 26, far: 60, make: A => { for (let i = 0; i < 3; i++) A.cyl(2.6, 2.6, 24, i * 5.4, 0, 0, "#DDE9E2", 9, { rx: Math.PI / 2 }); } },
    bale: { n: 18, near: 14, far: 44, make: A => { A.cyl(0.95, 0.95, 1.5, 0, 0.95, 0, "#D9BC5C", 9, { rz: Math.PI / 2 }); } },
    rock: { n: 40, near: 9, far: 55, make: A => { A.sphere(1, 0, 0.35, 0, "#B08A62", { sy: 0.65, seg: 5 }); A.sphere(0.55, 1.1, 0.2, 0.4, "#9E7A55", { sy: 0.7, seg: 5 }); } },
    mesa: { n: 22, near: 48, far: 150, make: A => { A.cyl(11, 19, 11, 0, 5.5, 0, "#C48F5F", 8); A.cyl(10.4, 11.2, 5, 0, 13.4, 0, "#D3A272", 8); A.cyl(16, 20, 4, 15, 2, 6, "#B98254", 7); } },
    acacia: { n: 18, near: 13, far: 60, make: A => { A.cyl(0.1, 0.2, 2.6, 0, 1.3, 0, "#6F5438", 5, { rz: 0.14 }); A.cyl(2.7, 2.0, 0.55, 0.1, 3.0, 0, "#7E8B45", 9); A.cyl(1.6, 2.4, 0.4, 0, 3.4, 0, "#8E9A50", 8); } },
    bush: { n: 30, near: 8.5, far: 30, make: A => { A.sphere(0.7, 0, 0.35, 0, "#8D9350", { sy: 0.7, seg: 5 }); } },
    tent: { n: 5, near: 26, far: 48, make: A => { A.cone(5.2, 2.7, 0, 1.35, 0, "#4A3B33", 4); A.box(3.4, 1.6, 0.1, 0, 0.8, 2.9, "#A83A32"); } },
    pole: { n: 12, near: 7.6, far: 7.7, even: true, make: A => { A.cyl(0.07, 0.1, 8, 0, 4, 0, "#8D8F8C", 6); A.box(2.2, 0.1, 0.12, -0.9, 7.9, 0, "#8D8F8C"); A.box(0.6, 0.12, 0.26, -1.8, 7.8, 0, "#D8D8CC"); } },
};
/** Any car from a van's window (nose +z); painted by its instance's colour where it is white. */
export const carGeo = () => geo(A => { A.box(1.8, 0.62, 4.2, 0, 0.62, 0, "#FFFFFF"); A.box(1.55, 0.55, 2.1, 0, 1.15, -0.2, "#33434D"); A.box(1.5, 0.1, 1.9, 0, 1.45, -0.2, "#FFFFFF"); for (const x of [-0.82, 0.82]) for (const z of [-1.3, 1.3]) A.cyl(0.33, 0.33, 0.22, x, 0.33, z, "#1C1C1E", 8, { rz: Math.PI / 2 }); A.box(1.5, 0.14, 0.05, 0, 0.75, 2.12, "#FFF6CF"); A.box(1.5, 0.14, 0.05, 0, 0.75, -2.12, "#D8372B"); });
export const PAINT = ["#F4F4F2", "#F4F4F2", "#D9DBDC", "#B9C0C4", "#C8402E", "#2F5F9E", "#E8E4D4", "#4A4F55"];
/** The camel: he stands by the road and has seen all of this before. */
export const camelGeo = () => geo(A => camel(A));
export function camel(A, { sit = false, part = "" } = {}) {
    const c = "#C99A5E", d = "#B4854B", y = sit ? -0.95 : 0;
    if (part !== "head") {
        { const g = new THREE.SphereGeometry(1, 12, 9); g.scale(0.6, 0.62, 1.12); g.translate(0, 1.72 + y, 0); A.add(g, c); const h = new THREE.SphereGeometry(1, 10, 7); h.scale(0.4, 0.52, 0.56); h.translate(0, 2.25 + y, -0.08); A.add(h, d); }
        if (!sit) for (const x of [-0.32, 0.32]) for (const z of [-0.7, 0.7]) { A.cyl(0.15, 0.1, 1.4, x, 0.72, z, c, 6); A.cyl(0.16, 0.18, 0.12, x, 0.06, z, "#8E6A3E", 6); } else for (const x of [-0.42, 0.42]) for (const z of [-0.5, 0.6]) A.box(0.28, 0.26, 0.9, x, 0.14, z, d);
        A.cyl(0.03, 0.05, 0.8, 0, 1.6 + y, -0.95, d, 5, { rx: -0.25 });
    }
    if (part !== "body") {
        A.cyl(0.18, 0.26, 1.1, 0, 2.05 + y, 1.15, c, 8, { rx: 0.95 }); A.cyl(0.15, 0.19, 0.95, 0, 2.75 + y, 1.5, c, 8, { rx: 0.12 });
        A.box(0.34, 0.36, 0.5, 0, 3.25 + y, 1.65, c); A.box(0.3, 0.24, 0.42, 0, 3.14 + y, 2.02, "#D8AE76"); A.box(0.24, 0.03, 0.05, 0, 3.1 + y, 2.24, "#7A5A36"); for (const x of [-0.07, 0.07]) A.box(0.04, 0.05, 0.03, x, 3.2 + y, 2.23, "#7A5A36");
        for (const x of [-1, 1]) { A.box(0.08, 0.14, 0.06, x * 0.2, 3.5 + y, 1.5, d); A.sphere(0.07, x * 0.175, 3.33 + y, 1.82, "#241A12", { seg: 6 }); A.box(0.07, 0.06, 0.2, x * 0.185, 3.4 + y, 1.82, d); A.box(0.05, 0.02, 0.2, x * 0.2, 3.36 + y, 1.86, "#4A3420"); }
    }
}
function signPicture(i) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 208; const g = c.getContext("2d"), [he, en, km] = SIGNS[i % SIGNS.length];
    g.fillStyle = "#F6F6F0"; g.fillRect(0, 0, 512, 208); g.fillStyle = en.startsWith("KILOMETER") ? "#7A4A22" : "#14633A"; g.fillRect(8, 8, 496, 192); g.fillStyle = "#FFFFFF"; g.textBaseline = "middle";
    g.textAlign = "right"; g.font = "700 62px Arial, sans-serif"; g.fillText(he, 482, 66, 380); g.textAlign = "left"; g.font = "700 40px Fredoka, Arial, sans-serif"; g.fillText(en, 30, 148, 452); g.font = "700 60px Fredoka, Arial, sans-serif"; g.fillText(km, 30, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const LIGHT = [["#4FA3DC", "#CBE6F3", "#FFFFFF"], ["#3C5FA0", "#F2A66A", "#FFC79A"], ["#0B1434", "#33416F", "#66749F"]];       // (noon · the end of the day · night: the top of the sky, its edge, what the light does to things)

export class Outside {
    /** k = how dark it is (0…1), dusk = how near the sun's edge. */
    constructor(rt, { lands, k = 0, dusk = 0, low = false, seed = 7, stop = false }) {
        this.rt = rt; this.lands = lands; this.low = low; this.R = rnd(1 + (Math.abs(seed | 0) % 99991)); this.t = 0; this.stop = stop;
        const own = o => rt.own(o), G = this.group = new THREE.Group(); G.name = "SherutOutside"; G.position.y = GY; rt.set.add(G);
        const mixed = i => { const a = new THREE.Color(LIGHT[0][i]); a.lerp(new THREE.Color(LIGHT[1][i]), Math.min(1, dusk)); return a.lerp(new THREE.Color(LIGHT[2][i]), Math.max(0, Math.min(1, k))); };
        const top = mixed(0), edge = this.edge = mixed(1), tint = this.tint = mixed(2);
        rt.set.scene.background = edge.clone(); rt.set.scene.fog = new THREE.Fog(edge.clone(), 60, 235);
        // the sky
        const sg = own(new THREE.SphereGeometry(420, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)), p = sg.attributes.position, col = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) { const y = Math.max(0, p.getY(i) / 420); C.copy(edge).lerp(top, Math.min(1, Math.pow(y * 1.5, 0.7))); col.set([C.r, C.g, C.b], i * 3); }
        sg.setAttribute("color", new THREE.BufferAttribute(col, 3)); const sky = new THREE.Mesh(sg, own(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }))); sky.renderOrder = -5; sky.frustumCulled = false; G.add(sky);
        this.mat = own(new THREE.MeshLambertMaterial({ vertexColors: true, color: tint }));
        // the ground, the two verges by the road, the road (a lane each way + the shoulder; the van is in the right-hand one, x = 0; oncoming at +x)
        const flat = (w, x, y, m) => { const o = new THREE.Mesh(own(new THREE.PlaneGeometry(w, 640)), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, 90); G.add(o); return o; };
        this.ground = own(new THREE.MeshLambertMaterial({ color: "#999" })); this.verge = own(new THREE.MeshLambertMaterial({ color: "#999" })); flat(640, 0, -0.06, this.ground); flat(30, 4, -0.03, this.verge);
        const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"), X = m => (m + 5) / 20 * 256;
        g.fillStyle = "#5B5D60"; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${this.R() < 0.5 ? "0,0,0" : "255,255,255"},.05)`; g.fillRect(this.R() * 256, this.R() * 128, 3, 9); }
        g.fillStyle = "#E9C84B"; g.fillRect(X(-2.35), 0, 2, 128); g.fillStyle = "#EFEFEA"; g.fillRect(X(12.4), 0, 2, 128); g.fillRect(X(1.8), 0, 2, 56); g.fillRect(X(8.9), 0, 2, 56); g.fillStyle = "#8E9094"; g.fillRect(X(5.0), 0, 8, 128); g.fillStyle = "#C6C8C6"; g.fillRect(X(5.2), 0, 3, 128);
        this.roadTex = own(new THREE.CanvasTexture(c)); this.roadTex.colorSpace = THREE.SRGBColorSpace; this.roadTex.wrapT = THREE.RepeatWrapping; this.roadTex.repeat.set(1, 640 / 12); this.roadTex.anisotropy = 4;
        // (the plane's +x is the canvas's right once it lies down facing up: mirrored so +x stays oncoming)
        const road = flat(20, 5, 0, own(new THREE.MeshLambertMaterial({ map: this.roadTex, color: tint }))); road.name = "SherutRoad";
        // the far hills: one draw, a colour each
        this.items = []; this.kinds = {};
        this.hills = this.many("hill", low ? 16 : 26, geo(A => { A.sphere(1, 0, 0, 0, "#FFFFFF", { sy: 1, seg: 9 }); }), (o, first) => { const s = this.R() < 0.5 ? -1 : 1; o.x = s * (105 + this.R() * 90); o.s = 26 + this.R() * 34; o.sy = 0.3 + this.R() * 0.32; o.y = -3; o.color = C.set(this.landAt(first ? o.z : null).hill).offsetHSL(0, 0, (this.R() - 0.5) * 0.05).getHex(); }, 340, -170);
        const used = new Set(lands.flatMap(l => Object.keys(LANDS[l].kinds)));
        for (const id of used) {
            const K = KINDS[id], n = Math.max(3, Math.round(K.n * (low ? 0.6 : 1)));
            let k0 = 0;
            this.many(id, n, geo(K.make), (o, first) => { const land = this.landAt(first ? o.z : null), use = land.kinds[id] || 0; o.on = this.R() < use; const s = K.even ? -1 : this.R() < 0.5 ? -1 : 1; o.x = s * (K.near + this.R() * (K.far - K.near)) + (s > 0 ? 9 : 0); o.ry = K.face ? s * -Math.PI / 2 : K.even ? Math.PI : this.R() * 6.28; o.s = K.even ? 1 : 0.8 + this.R() * 0.45; if (K.even && first) o.z = BACK + (k0++) * SPAN / n; if (id === "palm") o.s *= 1.1; }, SPAN, BACK);
            if (k > 0.45 && LIT[id]) { const m = own(new THREE.InstancedMesh(own(geo(LIT[id])), this.glow || (this.glow = own(new THREE.MeshBasicMaterial({ vertexColors: true }))), n)); m.frustumCulled = false; m.instanceMatrix = this.kinds[id].m.instanceMatrix; m.name = "SherutLit_" + id; G.add(m); }
        }
        // cars: the oncoming ones and the ones in a hurry; the last slot is for whatever Israel is doing now (event)
        const cars = this.cars = [], nc = low ? 6 : 9; this.carMesh = own(new THREE.InstancedMesh(own(carGeo()), this.mat, nc + 1)); this.carMesh.name = "SherutCars"; this.carMesh.frustumCulled = false; G.add(this.carMesh);
        for (let i = 0; i <= nc; i++) { const come = i % 3 !== 2; cars.push({ come, x: come ? 7.4 + (i % 2) * 3.4 : 3.6, z: BACK + this.R() * SPAN, v: come ? -(20 + this.R() * 7) : 27 + this.R() * 6, on: i < nc, ry: come ? Math.PI : 0 }); this.carMesh.setColorAt(i, C.set(PAINT[Math.floor(this.R() * PAINT.length)])); }
        this.odd = cars[nc]; this.odd.on = false;
        // the lamps at night: one mesh of little lights over the cars
        if (k > 0.45) { this.lampMesh = own(new THREE.InstancedMesh(own(geo(A => { for (const x of [-0.6, 0.6]) A.box(0.34, 0.2, 0.1, x, 0.75, 2.18, "#FFF4C4"); A.box(1.5, 0.12, 0.1, 0, 0.78, -2.18, "#FF4A38"); })), own(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })), nc + 1)); this.lampMesh.frustumCulled = false; G.add(this.lampMesh); }
        // the mattress that goes with one of them, and the camel
        const one = (gm, m = this.mat) => { const o = new THREE.Mesh(own(gm), m); o.visible = false; G.add(o); return o; };
        this.mattress = one(geo(A => { A.box(1.75, 0.3, 2.6, 0, 1.72, -0.2, "#F3E9F0"); A.box(1.77, 0.05, 2.62, 0, 1.72, -0.2, "#8FA8D8"); A.box(0.12, 0.5, 0.12, 0.95, 1.55, 0.2, "#D9A37A"); })); if (lands.includes("desert") || lands.includes("sea")) this.camel = one(camelGeo());
        // the green signs: one board, repainted as it comes round
        this.signs = []; const sp = own(new THREE.PlaneGeometry(4.6, 1.87)), post = own(geo(A => { for (const x of [-1.7, 1.7]) A.cyl(0.07, 0.07, 3.2, x, 1.6, -0.06, "#9A9C99", 6); A.box(4.7, 1.95, 0.05, 0, 3.2, -0.05, "#8E918D"); }));
        for (let i = 0; i < 2; i++) { const o = new THREE.Group(), m = own(new THREE.MeshLambertMaterial({ map: own(signPicture(Math.floor(this.R() * SIGNS.length))), color: tint })), b = new THREE.Mesh(sp, m); b.position.set(0, 3.2, 0); o.add(b, new THREE.Mesh(post, this.mat)); o.position.set(-6.4, 0, 60 + i * 130); o.rotation.y = Math.PI; G.add(o); this.signs.push(o); }
        this.at = 0; this.paintLand(1); this.tick(0, 0, 0);
    }
    /** The land at z metres ahead of the van at the start (null: what is coming up now). */
    landAt() { const L = this.lands, u = Math.min(0.999, Math.max(0, (this.u || 0) * 1.08 + 0.04)); return LANDS[L[Math.min(L.length - 1, Math.floor(u * L.length))]]; }
    get land() { const L = this.lands; return L[Math.min(L.length - 1, Math.floor(Math.min(0.999, this.u || 0) * L.length))]; }
    many(id, n, g, place, span, back) {
        const m = this.rt.own(new THREE.InstancedMesh(this.rt.own(g), this.mat, n)), list = []; m.name = "Sherut_" + id; m.frustumCulled = false; this.group.add(m);
        for (let i = 0; i < n; i++) { const o = { x: 0, y: 0, z: back + this.R() * span, s: 1, sy: 1, ry: 0, on: true, color: null }; place(o, true); list.push(o); if (o.color != null) m.setColorAt(i, C.setHex(o.color)); }
        const K = this.kinds[id] = { m, list, place, span, back }; this.items.push(K); return K;
    }
    paintLand(k) { const l = this.landAt(); this.ground.color.lerp(C.set(l.ground).multiply(this.tint), k); this.verge.color.lerp(C.set(l.verge).multiply(this.tint), k); }
    /** Something to look at. → true when it can happen here */
    event(ev) {
        const o = this.odd; if (o.on || (ev === "camel" && !this.camel)) return false;
        if (ev === "camel") { this.camel.position.set(-7.6, 0, 70); this.camel.rotation.y = Math.PI * 0.62; this.camel.visible = true; return true; }
        if (ev === "reverse") Object.assign(o, { x: -3.9, z: 75, v: -5, ry: 0, on: true, ev }); else if (ev === "mattress") Object.assign(o, { x: 3.6, z: -34, v: 24.5, ry: 0, on: true, ev }); else return true;
        return true;
    }
    tick(dt, v, u) {
        this.t += dt; this.u = u; const d = v * dt;
        this.roadTex.offset.y = (this.roadTex.offset.y + d / 12) % 1; this.paintLand(Math.min(1, dt * 0.35));
        for (const K of this.items) {
            let col = false;
            K.list.forEach((o, i) => {
                o.z -= d; if (o.z < K.back) { o.z += K.span; K.place(o, false); if (o.color != null) { K.m.setColorAt(i, C.setHex(o.color)); col = true; } }
                P.set(o.x, o.y, o.z); Q.setFromAxisAngle(UP, o.ry); const s = o.on ? o.s : 0; S.set(s, s * o.sy, s); K.m.setMatrixAt(i, M.compose(P, Q, S));
            });
            K.m.instanceMatrix.needsUpdate = true; if (col) K.m.instanceColor.needsUpdate = true;
        }
        this.cars.forEach((o, i) => {
            if (o.on) { o.z += (o.v - v) * dt; if (o !== this.odd) { if (o.z < BACK) o.z += SPAN + this.R() * 40; else if (o.z > BACK + SPAN + 45) o.z = BACK; } else if (o.z < -60 || o.z > 140) o.on = false; }
            P.set(o.x, 0, o.z); Q.setFromAxisAngle(UP, o.ry); S.setScalar(o.on ? 1 : 0); M.compose(P, Q, S); this.carMesh.setMatrixAt(i, M); if (this.lampMesh) this.lampMesh.setMatrixAt(i, M);
        });
        this.carMesh.instanceMatrix.needsUpdate = true; if (this.lampMesh) this.lampMesh.instanceMatrix.needsUpdate = true;
        this.mattress.visible = this.odd.on && this.odd.ev === "mattress"; if (this.mattress.visible) this.mattress.position.set(this.odd.x, Math.sin(this.t * 9) * 0.03, this.odd.z);
        if (this.camel && this.camel.visible) { this.camel.position.z -= d; if (this.camel.position.z < -50) this.camel.visible = false; }
        for (const s of this.signs) { s.position.z -= d; if (s.position.z < -40) { s.position.z += 250; const m = s.children[0].material, old = m.map; m.map = this.rt.own(signPicture(Math.floor(this.R() * SIGNS.length))); old.dispose(); } }
    }
}
