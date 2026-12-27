// features/space/moon/shared-ships.js: 🛸 the others' ships. Everybody's own Kneidel stands in the middle on her own screen; the others' stand round it on the ring (shared-rules.js › berth), the same place on every screen.
// One draw for all of them, each in its owner's own paint (shared-kneidel.js › plainShip). The one she stands beside is drawn finely instead (› nearShip): it comes up out of the plain one like a picture out of its grain, and goes back into it.
import * as THREE from "three";
import { paint } from "../orbit/room.js";
import { decode, look, ready } from "../site/livery.js";
import { PAINT, SHIP } from "../data.js";
import { HIGH } from "./far-ship.js";
import { RING } from "./moon-data.js";
import { berth } from "./shared-rules.js";
import { Cut } from "./shared-shade.js";
import { GEM, GEM_Y, nearShip, plainShip } from "./shared-kneidel.js";

/** Metres to the one that is drawn finely, to let go of it again, and how much nearer another one must be; seconds the change takes */
const CLOSE = { on: 16, off: 19, more: 3, s: 0.45 };
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _r = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), _n = new THREE.Vector3(), _c = new THREE.Color(), R = SHIP.capsuleR, TAU = Math.PI * 2;
/** Each ship's own colors: four more words an instance (hull, lid, belt, nose) and how its nose is stretched */
function painted(m) {
    const was = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aMk; attribute vec3 iC, iT, iB, iN, iS;").replace("#include <color_vertex>", "#include <color_vertex>\nif (aMk > 0.5) vColor.rgb = aMk < 1.5 ? iC : aMk < 2.5 ? iT : aMk < 3.5 ? iB : iN;").replace("#include <begin_vertex>", `#include <begin_vertex>\nif (aMk > 3.5) transformed = vec3(0.0, ${GEM_Y.toFixed(2)}, 0.0) + (transformed - vec3(0.0, ${GEM_Y.toFixed(2)}, 0.0)) * iS;`); };
    m.customProgramCacheKey = () => key + "|painted"; return m;
}
/** What the wire says of somebody's paint (0: the company's; 1 + which paint + how many paints × which nose) → livery.js' hull, or null */
const ofWire = n => (n > 0 ? decode(n - 1) : null);
/** Its shadow, all of it, on the ground. M = where it stands */
function cut(G, S, M, tier) {
    const C = new Cut(), v = (x, y, z) => _p.set(x, y + HIGH, z).applyMatrix4(M).toArray(); C.disc(v(0, 0, 0), R, S, ...{ low: [10, 2], medium: [12, 3], high: [16, 4] }[tier]); C.disc(v(0, 4.5, 0), 0.62, S, tier === "high" ? 9 : 6, 1); C.strip(v(0, 3.2, 0), v(0, 4.2, 0), 0.8, S, 1); C.strip(v(0, -3.7, 0), v(0, -2.3, 0), 5.5, S, 2); C.strip(v(0, -4.5, 0), v(0, -3.7, 0), 1.6, S, 1);
    for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU, s = Math.sin(a), c = Math.cos(a); C.strip(v(s * 4.9, -4.85, c * 4.9), v(s * 2.35, -2.35, c * 2.35), 0.34, S, 1); C.strip(v(s * 4.15, -4.87, c * 4.15), v(s * 5.65, -4.87, c * 5.65), 1.3, S, 1); } return C.down(G, S);
}
/** → generator → { set([{ slot, k, paint }]) who has landed (k 0 up in the black … 1 down), step(me, dt), dispose } */
export function* shipSteps(G, tier, shade) {
    const geo = plainShip(tier === "low"), mat = painted(paint(G.L, { id: "ships" })), I = {}; for (const k of ["iC", "iT", "iB", "iN", "iS"]) geo.setAttribute(k, I[k] = new THREE.InstancedBufferAttribute(new Float32Array(RING.n * 3), 3)); const mesh = new THREE.InstancedMesh(geo, mat, RING.n), at = [], near = tier !== "low"; let last = []; Object.assign(mesh, { name: "Moon_ships", count: 0, frustumCulled: false, visible: false }); G.obj.add(mesh);
    // the fine one: always the same mesh, hidden till she stands beside one (its shader is made with all the others). dis: how much of it is there
    const dis = { value: 0 }, fmat = near ? paint(G.L, { id: "shipnear", uniforms: { uDis: dis }, head: "uniform float uDis;\n", body: "if (uDis < 1.0 && fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) >= uDis) discard;" }) : null, fine = near ? new THREE.Mesh(new THREE.BufferGeometry().copy(geo), fmat) : null, kept = new Map(); let first = fine && fine.geometry, job = null, which = -1, hull = 0; if (fine) { Object.assign(fine, { name: "Moon_ship_near", visible: false, matrixAutoUpdate: false }); G.obj.add(fine); } yield;
    // each stands with all four feet on its ground: the slope under them, not in the middle
    for (let i = 0; i < RING.n; i++) { const b = berth(i), r = 3.47, h = (x, z) => G.h(b.x + x, b.z + z), n = { x: (h(-r, 0) - h(r, 0)) / (2 * r), y: 1, z: (h(0, -r) - h(0, r)) / (2 * r) }, l = Math.hypot(n.x, 1, n.z); let y = -1e9; for (let k = 0; k < 4; k++) { const a = b.yaw + Math.PI / 4 + k * Math.PI / 2, x = Math.sin(a) * 4.9, z = Math.cos(a) * 4.9; y = Math.max(y, h(x, z) + n.x * x + n.z * z); } at.push({ x: b.x, y: y - 0.05, z: b.z, yaw: b.yaw, n: { x: n.x / l, y: 1 / l, z: n.z / l } }); }
    const place = (a, up, out) => { _q.setFromUnitVectors(UP, _n.copy(a.n)).multiply(_r.setFromEuler(_e.set(0, a.yaw, 0))); return out.compose(_p.set(a.x + a.n.x * up, a.y + up, a.z + a.n.z * up), _q, _s); }, M = at.map(a => place(a, 0, new THREE.Matrix4()));
    const wear = (i, n) => { const h = ofWire(n), P = Object.assign({}, PAINT, h ? h.paint : {}), [c, x, y, z] = GEM[h ? h.nose : ""] || GEM[""]; for (const [k, hex] of [["iC", P.cream], ["iT", P.tomato], ["iB", P.teal], ["iN", c]]) { _c.set(hex); I[k].setXYZ(i, _c.r, _c.g, _c.b); } I.iS.setXYZ(i, x, y, z); };
    const lay = () => { let c = 0; for (const { slot, k, paint: n } of last) { const a = at[slot]; if (!a || c >= RING.n || (slot === which && dis.value >= 1)) continue; const u = 1 - Math.max(0, Math.min(1, k)); wear(c, n || 0); mesh.setMatrixAt(c++, place(a, u * u * 160, _m)); } mesh.count = c; mesh.visible = c > 0; mesh.instanceMatrix.needsUpdate = true; for (const k in I) I[k].needsUpdate = true; };
    const off = q => Math.hypot(at[q.slot].x - _p.x, at[q.slot].z - _p.z), down = s => last.find(q => q.slot === s && q.k > 0.97);
    /** The fine one in that paint, made a little at a time; the last three are kept */
    const made = n => { if (kept.has(n)) return kept.get(n); const h = ofWire(n); if (!ready(h)) return null; if (!job || job.n !== n) job = { n, g: nearShip(tier, look(h)) }; const t = performance.now(); let r; do { r = job.g.next(); } while (!r.done && performance.now() - t < 2); if (!r.done) return null; job = null; if (kept.size > 2) { const k = [...kept.keys()].find(q => q !== hull); kept.get(k).dispose(); kept.delete(k); } kept.set(n, r.value); return r.value; };
    return { mesh, at, tris: geo.index.count / 3, get near() { return fine && fine.visible ? which : -1; }, get n() { return last.length; }, get dis() { return dis.value; }, made: () => [...kept].map(([n, g]) => [n, g.index.count / 3]),
        set(L) { last = L.filter((q, i) => at[q.slot] && L.findIndex(p => p.slot === q.slot) === i); lay(); shade.set("ships", last.filter(q => q.k > 0.97).map(q => ({ key: "s" + q.slot, make: () => cut(G, shade.S, M[q.slot], tier) }))); },
        /** Every frame: is she beside one of them? */
        step(me, dt = 0.016) {
            if (!near) return; _p.set(me.x, 0, me.z); const cur = down(which), dc = cur ? off(cur) : 1e9; let w = dc <= CLOSE.off ? cur : null; for (const q of last) if (q.k > 0.97 && q !== w) { const d = off(q); if (d < CLOSE.on && d < (w ? off(w) - (w === cur ? CLOSE.more : 0) : 1e9)) w = q; }
            const same = w && w.slot === which && (w.paint || 0) === hull, was = dis.value; if (which >= 0 && !same) { dis.value = cur ? Math.max(0, was - Math.max(0, dt) / CLOSE.s) : 0; if (was >= 1) lay(); if (dis.value > 0) return; which = -1; fine.visible = false; }          // (her ship has gone up: the plain one flies)
            if (!w) return; const g = made(w.paint || 0); if (!g) return; if (which < 0) { which = w.slot; hull = w.paint || 0; if (first) { first.dispose(); first = null; } fine.geometry = g; fine.matrix.copy(M[which]); fine.matrixWorldNeedsUpdate = true; fine.visible = true; } if (dis.value < 1) { dis.value = Math.min(1, dis.value + Math.max(0, dt) / CLOSE.s); if (dis.value >= 1) lay(); }
        },
        dispose() { mesh.removeFromParent(); geo.dispose(); mat.dispose(); mesh.dispose(); if (fine) { fine.removeFromParent(); if (first) first.dispose(); fmat.dispose(); for (const g of kept.values()) g.dispose(); kept.clear(); } } };
}
