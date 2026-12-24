// features/sherut/nap.js — 😴 HER EYES SHUT (the coordinator, 2026-12-24: "she naps with her eyes wide open"). The new Lulu blinks by a timer (lulu/newlulu.js):
// it is held in the middle of a blink. Today's Lulu has eyes of her own shape: a lid in her own skin lies over each, with its lashes. Off = nothing left on her.
import * as THREE from "three";
import { models } from "../../models.js";

let EYES = null;
/** Where her two eyes are, in her body's own metres: [{ x, y, z, w, h }] (found once, off the model). */
function eyes() {
    if (EYES) return EYES; const M = models.luluPerson; if (!M) return []; M.updateMatrixWorld(true); let body = null; M.traverse(o => { if (!body && /^Body/.test(o.name)) body = o; }); const inv = (body || M).matrixWorld.clone().invert(), pts = [[], []], v = new THREE.Vector3(), all = [];
    M.traverse(o => { if (!o.isMesh || ![].concat(o.material).some(m => m && m.name === "Eye")) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); all.push(v.clone()); } });
    for (const p of all) pts[p.x < 0 ? 0 : 1].push(p); return (EYES = pts.filter(l => l.length).map(l => { const B = new THREE.Box3().setFromPoints(l), c = B.getCenter(new THREE.Vector3()), s = B.getSize(new THREE.Vector3()); return { x: c.x, y: c.y, z: B.max.z, w: s.x, h: s.y }; }));
}
/** Shut (true, every frame she sleeps) or open again. p: her Person, own: what disposes the lids with the room. */
export function shutEyes(p, on, own = o => o) {
    if (p.doll) { if (on) p.doll.eye = -0.055; return on; }
    if (!on) { if (p.lids) { p.lids.removeFromParent(); p.lids = null; } return false; } if (p.lids) return true;
    let body = null, skin = "#F1C9A5"; p.obj.traverse(o => { if (!body && /^Body/.test(o.name)) body = o; }); models.luluPerson.traverse(o => { for (const m of [].concat(o.material || [])) if (m && m.name === "Skin") skin = m.color; });
    const g = p.lids = new THREE.Group(); g.name = "Lids"; const sm = own(new THREE.MeshStandardMaterial({ color: skin, roughness: 0.75 })), lm = own(new THREE.MeshStandardMaterial({ color: "#2A1A14", roughness: 0.8 }));
    for (const e of eyes()) { const lid = new THREE.Mesh(own(new THREE.SphereGeometry(1, 14, 10)), sm); lid.scale.set(e.w * 0.62, e.h * 0.58, 0.02); lid.position.set(e.x, e.y, e.z + 0.004); const lash = new THREE.Mesh(own(new THREE.TorusGeometry(e.w * 0.42, 0.008, 5, 14, Math.PI * 0.8)), lm); lash.rotation.z = Math.PI * 1.1; lash.position.set(e.x, e.y + e.h * 0.02, e.z + 0.022); g.add(lid, lash); }
    (body || p.obj).add(g); return true;
}
