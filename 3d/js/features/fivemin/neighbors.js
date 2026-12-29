// features/fivemin/neighbors.js — MIDWOOD'S PEOPLE IN STORY MODE, one function per person: { obj, update(dt, pose), up, say… } like any spawned person. Whoever builds somebody a figure
// of their own changes the inside of that one function and nothing else. The clothes sewn on here (a robe, slippers, a tablecloth over the head) are code, over the game's own figures.
import * as THREE from "three";
import { spawnPerson } from "../../core/people.js";
import { models, registerModels } from "../../models.js";
import { shared } from "../../core/save.js";
import * as P from "./props.js";
import * as PP from "./people.js";

registerModels({ smBubbe: "homes_bubbe", smBubby: "town_mw_bubby", smZaidy: "cameos_zaidy", smGrandpa: "cameos_grandpa" });
/** What has to be loaded before anybody here is made. */
export const NEED = ["smBubbe", "smBubby", "smGrandpa", "imaPerson", "npcWoman", "npcMan", "dinaPerson"];

const own = (set, o) => { o.traverse(q => { if (q.isMesh) set.own(q.geometry, ...[].concat(q.material)); }); return o; };
/** Slippers: a soft sole, a toe cap, now and then a pompon. They go where the feet go. */
function slippers(set, p, col, pom = null) {
    for (const k of ["Leg_L", "Leg_R"]) {
        const L = p.limbs[k]; if (!L) continue; const foot = new THREE.Group(), toe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), P.M(col, { roughness: 0.95 })), sole = P.box(0.13, 0.03, 0.27, "#d8cbb0", 0, 0.018, 0.035);
        toe.scale.set(0.95, 0.78, 1.5); toe.position.set(0, 0.05, 0.07); foot.add(toe, sole); if (pom) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.04, 1), P.M(pom, { roughness: 1 })); b.position.set(0, 0.115, 0.12); foot.add(b); }
        foot.position.set(0, -(L.userData.basePos ? L.userData.basePos.y : 0.7), 0); L.add(own(set, foot));
    }
}
/** A dressing gown over whatever they had on: a skirt of cloth down to the shins, a shawl collar, a cord. */
function robe(set, p, col, cord, len = 0.62) {
    const g = new THREE.Group(), m = P.M(col, { roughness: 0.95, side: THREE.DoubleSide }), sk = new THREE.CylinderGeometry(0.19, 0.3, len, 20, 4, true), a = sk.attributes.position;
    for (let i = 0; i < a.count; i++) { const k = 0.5 - a.getY(i) / len, w = Math.atan2(a.getX(i), a.getZ(i)); a.setX(i, a.getX(i) * (1 + Math.sin(w * 7) * 0.05 * k)); a.setZ(i, a.getZ(i) * (1 + Math.sin(w * 7) * 0.05 * k) + k * 0.02); } sk.computeVertexNormals();
    const s = new THREE.Mesh(sk, m); s.position.y = 0.8 - len / 2 + 0.06; const c = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.022, 6, 22), P.M(cord)); c.rotation.x = Math.PI / 2; c.position.y = 0.83; c.scale.set(1, 0.92, 1);
    const e1 = P.box(0.022, 0.2, 0.022, cord, 0.05, 0.72, 0.22), e2 = P.box(0.022, 0.15, 0.022, cord, -0.02, 0.745, 0.225); for (const q of [-1, 1]) { const l = P.box(0.055, 0.3, 0.03, m, q * 0.05, 1.0, 0.185); l.rotation.z = q * -0.3; g.add(l); }
    g.add(s, c, e1, e2); g.traverse(q => { q.castShadow = false; }); s.castShadow = true; p.obj.add(own(set, g)); return g;
}
/** A checked tablecloth over the head, held under the chin, heavy with water. */
function tablecloth(set, p) {
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#f4efe3"; x.fillRect(0, 0, 256, 256); x.fillStyle = "rgba(178,44,40,.5)"; for (let i = 0; i < 16; i += 2) { x.fillRect(i * 16, 0, 16, 256); x.fillRect(0, i * 16, 256, 16); } x.fillStyle = "#f4efe3"; x.fillRect(0, 244, 256, 12);
    const T = set.own(new THREE.CanvasTexture(c)); T.colorSpace = THREE.SRGBColorSpace; T.wrapS = THREE.RepeatWrapping; T.repeat.set(3, 1);
    // rings from the crown down to the hips, open in front of the face
    const R = [[0, 1.72], [0.12, 1.7], [0.205, 1.6], [0.235, 1.46], [0.24, 1.33], [0.3, 1.2], [0.36, 1.02], [0.4, 0.8], [0.43, 0.62]], N = 30, pos = [], uv = [], ix = [], open = 0.62;
    R.forEach(([r, y], j) => { for (let i = 0; i <= N; i++) { const k = i / N, gap = j < 2 ? open * 0.5 * j : j < 5 ? open : open * Math.max(0.12, 1 - (j - 4) * 0.28), w = gap + k * (Math.PI * 2 - 2 * gap), f = j > 3 ? 1 + Math.sin(w * 8 + j) * 0.035 * (j - 3) : 1; pos.push(Math.sin(w) * r * f, y - (j === 8 ? Math.abs(Math.sin(w * 2)) * 0.12 : 0), Math.cos(w) * r * f * 0.96 - 0.01); uv.push(k, 1 - j / (R.length - 1)); } });
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: T, side: THREE.DoubleSide, roughness: 0.55 })); m.castShadow = true; p.obj.add(own(set, m)); return m;
}
/** Water that runs off the hem: a few drops that fall and begin again. */
function drips(set, p, r, y, n = 9) {
    const g = new THREE.BufferGeometry(), a = new Float32Array(n * 6); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); const m = set.own(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#a9bfd6", transparent: true, opacity: 0.7 }))); m.frustumCulled = false; p.obj.add(m); set.own(g, m.material); let t = 0;
    return dt => { t += dt; for (let i = 0; i < n; i++) { const w = i * 2.4 + 0.7, k = (t * (1.1 + (i % 3) * 0.2) + i * 0.37) % 1, h = y * (1 - k * k); const x = Math.sin(w) * r, z = Math.cos(w) * r; a.set([x, h, z, x, h + 0.05 + k * 0.05, z], i * 6); } g.attributes.position.needsUpdate = true; };
}
/** Everybody out here does the same: stand, and look up. `up` 0…1: how far the head is back; `extra`: what moves on them. */
function finish(p, extra = null, up = 0.26) {
    p.up = up; const upd = p.update.bind(p); p.update = (dt, o = {}) => { upd(dt, Object.assign({ idle: false }, o)); const k = o.look == null ? 1 : o.look; if (p.vis) { p.vis[1] = p.vis[1] * (1 - k) - p.up * k; if (o.turn) p.vis[0] = o.turn; } else if (p.limbs.Head) p.limbs.Head.rotateX(-p.up * k); else if (p.limbs.Body) p.limbs.Body.rotateX(-p.up * 0.4 * k); if (extra) extra(dt, o); }; return p;
}
const small = (p, k) => { p.obj.scale.setScalar(k); return p; };

/** Lulu (people.js, lulu.js), in what the player wears. `.reachOut()` puts a palm where `.hand` says from the next picture on (both hands, also in a car that moves);
 *  `.telephone(on)`: at her ear, standing or sitting; `.barefoot(on)`: socks. */
export const luluReady = () => PP.ready("lulu");
const HERE = new THREE.Vector3();
export function lulu() {
    const L = PP.lulu(), up = L.update.bind(L), held = {}; let mood = "calm", socks = false, tel = false; L.obj.rotation.order = "YXZ"; if (!L.def.acts.shoe) L.def.acts = { ...L.def.acts, shoe: { pose: "breath", secs: 1.7, in: 0.3 } };
    L.update = (dt, o = {}) => {
        const m = o.mood || "calm"; if (m !== mood) L.feel(mood = m); if (tel && !L.act_ && L.cur.name !== (o.sit ? "phoneSit" : "phone")) L.pose(o.sit ? "phoneSit" : "phone", 0.4);
        L.obj.updateWorldMatrix(true, false); L.hand = L.hand2 = null; for (const k of ["L", "R"]) if (held[k]) { const p = L.obj.localToWorld(HERE.copy(held[k].at)), h = { x: p.x, y: p.y, z: p.z, w: held[k].w, left: k === "L" }; if (L.hand) L.hand2 = h; else L.hand = h; delete held[k]; }
        const q = { walk: o.walk || 0, talk: !!o.talk, sit: !!o.sit }; if (o.wind !== undefined) q.wind = o.wind; up(dt, q); L.hand = L.hand2 = null; const pal = L.doll && L.doll.look && L.doll.look.pal, U = L.doll && L.doll.U && L.doll.U.luPal; if (pal && U && (socks || L.sock)) { U.value[6].set(socks ? "#efe2e6" : pal[5]); L.sock = socks; }
    };
    L.reachOut = () => { const h = L.hand; if (!h) return; L.obj.updateWorldMatrix(true, false); held[h.left ? "L" : "R"] = { at: L.obj.worldToLocal(new THREE.Vector3(h.x, h.y, h.z)), w: h.w }; };
    L.telephone = on => { if (tel && !on && !L.sitting) L.pose("stand", 0.5); tel = on; }; L.barefoot = on => { socks = on; }; L.shoeColor = () => (L.doll && L.doll.look ? L.doll.look.pal[5] : "#E91E63"); return L;
}
/** Behind the wheel of a car that's only standing there for the picture (a copy of the game's: its little driver isn't drawn). */
export function atWheel(L, car) {
    let d = null; car.traverse(o => { if (!d && o.name === "Driver") d = o; }); L.telephone(false); L.still_ = true; L.pose("drive", 0); L.obj.position.set(0, 0, 0); L.obj.rotation.set(0, 0, 0); L.obj.scale.setScalar(1); L.update(0, { sit: true }); const n = L.world().neck.p; L.obj.position.set(0.38 - n.x, 1.365 - n.y, -0.285 - n.z); if (d) L.obj.position.add(d.position); (d ? d.parent : car).add(L.obj);
}
/** Ima, asleep on her arm at the kitchen table. */
export function ima() { const p = spawnPerson("imaPerson"); p.idleRole = "sleep"; return p; }
/** Tante Fraidy: slippers, a tablecloth over her head, water running off it. */
export function fraidy(set) { const p = small(spawnPerson("smBubby", { colors: { Top: "#8c5a78", Bottom: "#5b4a63", Scarf: "#8c5a78" } }), 0.96); slippers(set, p, "#d98aa8", "#f6e3ea"); tablecloth(set, p); return finish(p, drips(set, p, 0.4, 0.62)); }
/** The man in the bathrobe. */
export function bathrobe(set) { const p = spawnPerson("smGrandpa", { colors: { Top: "#7d2f38", Bottom: "#d9d2c0" } }); robe(set, p, "#7d2f38", "#d8b45c"); slippers(set, p, "#5b4634"); return finish(p, drips(set, p, 0.27, 0.3, 5)); }
/** Leibish, 84: pajamas, a cardigan, and a leash with a collar at its end and nobody in it. */
export function leibish(set) {
    const p = small(spawnPerson("smGrandpa", { colors: { Top: "#6f8a5e", Bottom: "#9db4cf", Hair: "#f2f2ee" } }), 0.94); slippers(set, p, "#8a5a2c");
    const N = 14, g = new THREE.BufferGeometry(), a = new Float32Array((N + 1) * 3); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: "#c8452f" })), rope = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 5), P.M("#c8452f"), N), ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 18), P.M("#c8452f")), tag = P.box(0.03, 0.035, 0.008, "#e2c15a"); line.visible = false; rope.frustumCulled = false; rope.castShadow = false;
    ring.position.set(0.42, 0.08, 0.72); ring.rotation.set(0.5, 0.7, 0); tag.position.set(0.42, 0.03, 0.78); const h = new THREE.Group(); h.add(rope, ring, tag); p.obj.add(own(set, h)); const v = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), q = new THREE.Quaternion(), M = new THREE.Matrix4(), S = new THREE.Vector3(1, 1, 1), U = new THREE.Vector3(0, 1, 0), W = new THREE.Vector3();
    return finish(p, () => { p.obj.updateWorldMatrix(true, false); W.set(0.27, 0.8, 0.36); p.hand = { x: 0, y: 0, z: 0, w: 1, left: true }; p.obj.localToWorld(v.copy(W)); Object.assign(p.hand, { x: v.x, y: v.y, z: v.z }); p.reachOut(); p.hand = null; p.palm(v, true); p.obj.worldToLocal(v); for (let i = 0; i < N; i++) { const f = k => { const e = k / N; return S.set(v.x + (0.42 - v.x) * e, v.y + (0.14 - v.y) * e - Math.sin(e * Math.PI) * 0.16, v.z + (0.7 - v.z) * e); }; A.copy(f(i)); B.copy(f(i + 1)); S.copy(B).sub(A); const l = S.length(); q.setFromUnitVectors(U, S.divideScalar(l)); M.compose(A.add(B).multiplyScalar(0.5), q, S.set(1, l * 1.05, 1)); rope.setMatrixAt(i, M); } rope.instanceMatrix.needsUpdate = true; });
}
/** Neighbours nobody introduces: old, in what they sleep in. */
const REST = [["smBubby", { Top: "#a9b7c9", Bottom: "#8898ad", Scarf: "#c9c2b0" }, "#b88fa8"], ["smGrandpa", { Top: "#53606e", Bottom: "#b9b2a2" }, "#4a3a2c", "#53606e"], ["smBubbe", { Top: "#b98c6e", Bottom: "#94705a", Apron: "#94705a" }, "#7b8fb8"], ["smGrandpa", { Top: "#c8c0ae", Bottom: "#c8c0ae" }, "#6b5140"], ["smBubby", { Top: "#76906f", Bottom: "#5d7458", Scarf: "#e0d8c6" }, "#d9c27a"]];
export function neighbour(set, i) { const [k, colors, sl, rb] = REST[i % REST.length], p = small(spawnPerson(k, { colors }), 0.92 + (i * 7 % 5) * 0.02); slippers(set, p, sl); if (rb) robe(set, p, rb, "#c9b98a"); return finish(p, null, 0.2 + (i % 3) * 0.05); }
/** Dina, 5: { obj, update }. Whoever builds her a figure of her own changes this. */
export function dina() { return spawnPerson("dinaPerson"); }
/** Bubbe, at any hour (people.js made her; here are the three things only these scenes ask of her). Needs await bubbeReady(). */
export const bubbeReady = () => PP.ready("bubbe");
export function bubbe(set, o = {}) {
    const b = PP.bubbe(), P0 = b.def.poses, up = { ...P0.umbrella.R, h: [-0.235, 1.120, 0.285], e: [-0.8, -1, -0.2], f: [0.15, 0.55, 0.80] }; set.own(b.own);
    if (!P0.high) { P0.high = { ...P0.umbrella, R: up }; P0.haul = { ...P0.umbrella, spine: [0.16, 0, 0], chest: [0.10, 0, 0], R: up, L: { h: [0.14, 0.655, 0.38], e: [1, -0.5, -0.4], f: [0.35, -0.1, 0.95], p: [0, -0.95, 0], g: 0.35 } }; P0.tug = { ...P0.umbrella, spine: [0.10, 0.1, 0], R: up, L: { h: [0.19, 1.115, 0.33], e: [0.8, -0.9, -0.2], f: [0.2, 0.2, 0.95], p: [0.95, 0, -0.2], g: 0.95 }, live(S, t) { P0.umbrella.live(S, t); S.L.h[2] -= 0.05 * Math.max(0, Math.sin(t * 16)); S.hips[2] -= 0.02 * Math.max(0, Math.sin(t * 16)); } }; P0.earDish = { ...P0.ear, R: { h: [-0.095, 0.680, 0.330], e: [-1, -0.6, -0.4], f: [0.75, 0.05, 0.65], p: [0.1, 0.98, 0], g: 0.12 }, bag: [0.01, 0.725, 0.355] }; }
    if (o.night) b.outside(true); return b;
}
