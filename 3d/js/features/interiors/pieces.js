// features/interiors/pieces.js — 🪑 A PIECE OF FURNITURE IS ONE DRAW (ci/glowup6). A neighbor's house was the dearest room there is: every chair, bookcase and
// window of the kit (homes_kit.glb) came as a mesh a color, ~120 of its 171 draws. Once the room stands, in its own colors, the plain-painted parts of each piece go
// into one mesh with their paint on the corners (core/onedraw.js › onePaint: the same picture), kept for the next house with that piece in those colors.
// One mesh A PIECE, not one a room: a piece in the camera's way still fades by itself — and whole now, not its seat without its legs.
// Only where nobody reaches into a piece later: no room she decorates herself, and never what moves or glows (doors, screens, lamps). ?pieces=0 = off.
import * as THREE from "three";
import { onePaint } from "../../core/onedraw.js";
import { keep } from "../../core/kept.js";

const ON = !(typeof location !== "undefined" && /[?&]pieces=0\b/.test(location.search)), ROOMS = new Set(["home"]), MOST = 90;
const KINDS = /^Kit_(Armchair|Bookcase|BunkBed|Chair|CoatRack|CoffeeTable|Couch|Counter|Crib|Desk|Fridge|HighChair|KitchenTable|Picture|Plant|Poster|Rug|ShabbosTable|Stove|ToyBox|Window)(\.?\d+)?$/;
const MADE = new Map(), MATS = new Map(), _i = new THREE.Matrix4();          // (what's made: the newest last)
const look = m => `${m.color.getHexString()},${m.roughness},${m.metalness},${m.emissive.getHexString()},${m.emissiveIntensity},${m.side}`;
export function onePieces(rt) {
    if (!ON || !ROOMS.has(rt.def.id) || !rt.root) return null;
    rt.set.scene.updateMatrixWorld(true); const P = []; let from = 0, to = 0;
    rt.set.scene.traverse(o => { if (KINDS.test(o.name || "")) P.push(o); });
    for (const g of P) {
        _i.copy(g.matrixWorld).invert(); const L = [];
        g.traverse(o => { if (o.isMesh && o.visible && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && o.material.isMeshStandardMaterial && !o.children.length) L.push(o); });
        if (L.length < 2) continue;
        const key = g.name.replace(/\.?\d+$/, "") + "|" + L.map(o => o.geometry.uuid + ":" + look(o.material) + (o.castShadow ? "c" : "") + (o.material.transparent ? "t" : "")).join("|");
        let e = MADE.get(key);
        if (e) MADE.delete(key); else {
            const Q = onePaint(L.map(o => ({ o, geometry: o.geometry, material: o.material, cast: o.castShadow, local: new THREE.Matrix4().multiplyMatrices(_i, o.matrixWorld) }))), rest = new Set(Q.rest.map(p => p.o));
            e = { ones: Q.ones, stay: L.map(o => rest.has(o)), users: 0 };
            for (const q of e.ones) { keep(q.geometry, "pieces"); const k = q.material.side + (q.material.flatShading ? "f" : ""); if (MATS.has(k)) { q.material.dispose(); q.material = MATS.get(k); } else MATS.set(k, keep(q.material, "pieces")); }
        }
        MADE.set(key, e); if (!e.ones.length) continue;
        const rs = L[0].receiveShadow; from += L.length; to += e.ones.length + e.stay.filter(Boolean).length;
        L.forEach((o, i) => { if (!e.stay[i]) o.removeFromParent(); });
        for (const q of e.ones) { const m = new THREE.Mesh(q.geometry, q.material); m.name = g.name + "_one"; m.castShadow = q.cast; m.receiveShadow = rs; g.add(m); }
    }
    for (const [k, e] of MADE) { if (MADE.size <= MOST) break; MADE.delete(k); for (const q of e.ones) { keep(q.geometry, null); q.geometry.dispose(); } }
    return (rt.piecesInfo = { pieces: P.length, from, to });
}
