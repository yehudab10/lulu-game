// features/animals/paper.js — 📄 PAPER, as a goat sees it. The LOST GOAT posters Yankel put up round town (one instanced draw, the same
// walls for everybody), the FOR LEASE and HELP WANTED signs that already hang there: `near()` gives the closest thing worth eating and
// `eat()` takes it off the wall (it's up again after a while: somebody always has another one). `Scraps`: the bits that fly.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { solidProps, offHer } from "../town/props.js";
import { needs } from "../../core/ahead.js";
import { POSTERS, L } from "./data.js";

const P = { town: "", mesh: null, at: [], eaten: new Map(), t: 0 };      // eaten: key → time it's back
const _o = new THREE.Object3D();
let TEX = null;
/** The poster: drawn, a goat looking at you. */
function poster() {
    if (TEX) return TEX;
    const c = document.createElement("canvas"); c.width = 256; c.height = 340;
    const g = c.getContext("2d"), f = (px, w = 900) => `${w} ${px}px Fredoka, 'Trebuchet MS', Arial, sans-serif`;
    g.fillStyle = "#FFFBEA"; g.fillRect(0, 0, 256, 340);
    g.strokeStyle = "#2b2726"; g.lineWidth = 6; g.strokeRect(9, 9, 238, 322);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#C62828"; g.font = f(66); g.fillText(L.lost.top, 128, 50);
    g.save(); g.translate(128, 152);
    const el = (x, y, a, b, col, r = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
    g.strokeStyle = "#B8A67F"; g.lineWidth = 11; g.lineCap = "round"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 17, -36); g.quadraticCurveTo(s * 26, -66, s * 46, -62); g.stroke(); }
    for (const s of [-1, 1]) el(s * 56, -14, 25, 11, "#C9B48F", s * 0.35);
    el(0, 0, 38, 46, "#EFE4CC"); el(0, 32, 25, 21, "#FFFFFF"); el(0, 60, 7, 15, "#DCCBA6");
    for (const s of [-1, 1]) { el(s * 19, -7, 11, 10, "#E0BE48"); g.fillStyle = "#201810"; g.fillRect(s * 19 - 8, -10, 16, 6); el(s * 8, 28, 3, 4, "#B98"); }
    g.strokeStyle = "#7a5c3c"; g.lineWidth = 3; g.beginPath(); g.moveTo(-13, 41); g.quadraticCurveTo(2, 48, 15, 38); g.stroke(); g.restore();
    g.fillStyle = "#2b2726"; g.font = f(46); g.fillText(L.lost.mid, 128, 246);
    g.font = f(17, 700); g.fillText(L.lost.a, 128, 279); g.fillText(L.lost.b, 128, 299); g.fillStyle = "#7a5c3c"; g.font = f(13, 700); g.fillText(L.lost.by, 128, 319);
    TEX = new THREE.CanvasTexture(c); TEX.colorSpace = THREE.SRGBColorSpace; TEX.anisotropy = 4;
    return TEX;
}
const paint = T => new THREE.MeshLambertMaterial({ map: T, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: 0.22 });
// (its shader is built while the title stands there, on a dot: the poster itself is drawn when it's wanted, with the page's own letters)
needs("play", () => { const c = document.createElement("canvas"); c.width = c.height = 2; const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(), paint(T), 1); m.setMatrixAt(0, _o.matrix); m.userData.once = [T]; return m; });
const place = (i, on) => { const a = P.at[i]; _o.position.set(a.x + a.nx * 0.03, POSTERS.y, a.z + a.nz * 0.03); _o.rotation.set(0, Math.atan2(a.nx, a.nz), a.tilt); _o.scale.setScalar(on ? 1 : 0.0001); _o.updateMatrix(); P.mesh.setMatrixAt(i, _o.matrix); P.mesh.instanceMatrix.needsUpdate = true; };
// (the shops' own walls are 1.7 m behind it, or a bay window sticks out there: each poster has a board of its own on two legs. It hung in the air, and she walked through it)
const wood = () => { const box = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; }, W = POSTERS.w + 0.1, H = POSTERS.h + 0.1, L0 = [box(W, H, 0.04, 0, POSTERS.y, -0.03), ...[-1, 1].map(k => box(0.07, POSTERS.y + H / 2 + 0.06, 0.07, k * W / 2, (POSTERS.y + H / 2 + 0.06) / 2, -0.04))], g = mergeGeometries(L0, false); L0.forEach(q => q.dispose()); return g; };
const STAND = solidProps(); let feet = [];
/** Solid for her feet: three small circles across each board (not while she stands in one that has just been put up). */
const solid = () => { if (P.town && feet.length && (STAND.list.length || offHer(feet))) STAND.set(P.town, feet); };
function drop() { STAND.clear(); feet = []; if (P.boards) { P.boards.removeFromParent(); P.boards.geometry.dispose(); P.boards.material.dispose(); P.boards.dispose(); P.boards = null; } if (P.mesh) { P.mesh.removeFromParent(); P.mesh.geometry.dispose(); P.mesh.material.dispose(); P.mesh.dispose(); } P.mesh = null; P.at = []; P.town = ""; P.eaten.clear(); }
/** Kept in step with the town she's in (a few times a second is plenty). */
export function tick(on) {
    const town = on && ctx.town && ctx.town.active ? ctx.town.id : "", st = town ? ctx.town.stores : [];
    const key = town && st.length ? town + ":" + st[0].x.toFixed(0) + "," + st[0].z.toFixed(0) : "";
    if (key !== P.town) {
        drop(); P.town = key;
        if (key) {
            const every = Math.max(1, Math.floor(st.length / POSTERS.n));
            for (let i = 3; i < st.length && P.at.length < POSTERS.n; i += every) { const s = st[i], side = i % 2 ? 1 : -1; P.at.push({ x: s.door.x + s.ux * 3.7 * side, z: s.door.z + s.uz * 3.7 * side, nx: s.nx, nz: s.nz, tilt: ((i * 37) % 9 - 4) * 0.014, i }); }
            P.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(POSTERS.w, POSTERS.h), paint(poster()), P.at.length);
            P.mesh.name = "LostGoatPosters"; ctx.scene.add(P.mesh);
            P.at.forEach((_, i) => place(i, true)); P.mesh.computeBoundingSphere();
            const B = P.boards = new THREE.InstancedMesh(wood(), new THREE.MeshLambertMaterial({ color: "#A47B4F" }), P.at.length); B.name = "LostGoatBoards"; B.castShadow = B.receiveShadow = true;
            P.at.forEach((a, i) => { _o.position.set(a.x, 0, a.z); _o.rotation.set(0, Math.atan2(a.nx, a.nz), 0); _o.scale.setScalar(1); _o.updateMatrix(); B.setMatrixAt(i, _o.matrix); }); B.computeBoundingSphere(); ctx.scene.add(B);
            feet = P.at.flatMap(a => [-0.3, 0, 0.3].map(u => [a.x + a.nz * u, a.z - a.nx * u, 0.12]));
        }
    }
    solid(); const now = ctx.time || 0;
    for (const [k, e] of P.eaten) if (now > e.back) { P.eaten.delete(k); e.undo(); }
}
export const posters = () => P.at;
/** Off the wall (by its key), on this screen; `quiet` = another player's goat did it. */
export function eat(s) {
    if (P.eaten.has(s.key)) return false;
    let undo;
    if (s.kind === "lost") { const i = s.idx; if (!P.mesh) return false; place(i, false); undo = () => { if (P.mesh && P.at[i]) place(i, true); }; }
    else { const o = s.obj; o.visible = false; undo = () => { o.visible = true; }; }
    P.eaten.set(s.key, { back: (ctx.time || 0) + POSTERS.back, undo });
    return true;
}
/** The nearest paper within r: { key, kind, x, y, z, nx, nz } | null. */
export function near(x, z, r) {
    let best = null, bd = r;
    const look = s => { const d = Math.hypot(s.x - x, s.z - z); if (d < bd && !P.eaten.has(s.key)) { bd = d; best = s; } };
    P.at.forEach((a, i) => look({ key: "lost:" + a.i, kind: "lost", idx: i, x: a.x, y: POSTERS.y, z: a.z, nx: a.nx, nz: a.nz }));
    const shops = ctx.scene.getObjectByName("PlayerShops");
    if (shops) for (const o of shops.children) if (o.scale.x < 3 && o.visible) look({ key: o.name, kind: "lease", obj: o, x: o.position.x, y: o.position.y, z: o.position.z, nx: Math.sin(o.rotation.y), nz: Math.cos(o.rotation.y) });
    for (const o of ctx.scene.children) if (o.name && o.name.startsWith("ShiftSign_") && o.visible) look({ key: o.name, kind: "help", obj: o, x: o.position.x, y: 0.7, z: o.position.z, nx: Math.sin(o.rotation.y), nz: Math.cos(o.rotation.y) });
    return best;
}
export const byKey = key => { const m = /^lost:(\d+)$/.exec(key); if (m) { const idx = P.at.findIndex(a => a.i === +m[1]); return idx < 0 ? null : { key, kind: "lost", idx }; } const o = ctx.scene.getObjectByName(key); return o && /^(PS_midwood|PS_lakewood|PS_|ShiftSign_)/.test(key) ? { key, kind: "x", obj: o } : null; };

// ── the bits ──
const N = 14;
let GEO = null, MAT = null;
export class Scraps {
    constructor() { GEO = GEO || new THREE.PlaneGeometry(0.085, 0.06); MAT = MAT || new THREE.MeshBasicMaterial({ color: 0xfffbea, side: THREE.DoubleSide }); this.mesh = new THREE.InstancedMesh(GEO, MAT, N); this.mesh.name = "PaperScraps"; this.mesh.frustumCulled = false; this.mesh.visible = false; this.p = []; for (let i = 0; i < N; i++) this.p.push({ t: 9, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, w: 0, f: 0 }); this.n = 0; }
    puff(scene, x, y, z, k = 4) {
        if (this.mesh.parent !== scene) scene.add(this.mesh);
        for (let i = 0; i < k; i++) { const p = this.p[this.n++ % N], a = Math.random() * 6.28; Object.assign(p, { t: 0, x, y, z, f: Math.max(0, y - 1.6) + 0.02, vx: Math.cos(a) * 0.9, vz: Math.sin(a) * 0.9, vy: 0.8 + Math.random() * 1.1, r: a, w: 4 + Math.random() * 7 }); }
        this.mesh.visible = true;
    }
    update(dt) {
        if (!this.mesh.visible) return;
        let any = false;
        this.p.forEach((p, i) => {
            p.t += dt; const on = p.t < 3.4;
            if (on) { any = true; if (p.y > p.f) { p.vy = Math.max(-0.75, p.vy - 3.4 * dt); p.vx *= 1 - dt; p.vz *= 1 - dt; p.x += (p.vx + Math.sin(p.t * 6 + i) * 0.5) * dt; p.z += p.vz * dt; p.y = Math.max(p.f, p.y + p.vy * dt); p.r += p.w * dt; } }
            _o.position.set(p.x, p.y, p.z); _o.rotation.set(p.y > p.f ? p.r : -Math.PI / 2, p.r * 0.7, 0); _o.scale.setScalar(on ? Math.min(1, (3.4 - p.t) * 2) : 0.0001); _o.updateMatrix(); this.mesh.setMatrixAt(i, _o.matrix);
        });
        this.mesh.instanceMatrix.needsUpdate = true;
        if (!any) this.mesh.visible = false;
    }
}
/** The sheet in its mouth: on the jaw, smaller with every chew. */
export function mouthful(animal) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.25), new THREE.MeshLambertMaterial({ map: poster(), side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.15 }));
    const j = animal.bone("jaw") || animal.bone("head"); j.add(m); m.position.set(0.02, -0.03, 0.13); m.rotation.set(-0.5, 0.35, 0.25);
    return { set(k) { m.scale.set(Math.max(0.01, k), Math.max(0.01, k), 1); m.position.y = -0.03 - 0.05 * k; }, dispose() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } };
}
